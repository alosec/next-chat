import { useState, useCallback, useRef } from 'react'

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant' | 'system' | 'tool'
  content: string
  createdAt: Date
  toolInvocations?: Array<{
    toolName: string
    args: Record<string, unknown>
    result?: unknown
    state: 'partial-call' | 'result' | 'error'
  }>
}

export interface UseChatOptions {
  apiEndpoint?: string
  model?: string
  onError?: (error: Error) => void
  onFinish?: (message: ChatMessage) => void
}

export interface UseChatReturn {
  messages: ChatMessage[]
  input: string
  isLoading: boolean
  error: string | null
  setInput: (input: string) => void
  sendMessage: (message?: string) => Promise<void>
  clearMessages: () => void
  retry: () => Promise<void>
  stop: () => void
}

export function useChat({
  apiEndpoint = '/api/chat',
  model = 'gpt-4',
  onError,
  onFinish
}: UseChatOptions = {}): UseChatReturn {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const abortControllerRef = useRef<AbortController | null>(null)
  const lastMessageRef = useRef<string>('')

  const sendMessage = useCallback(async (messageText?: string) => {
    const textToSend = messageText ?? input.trim()
    if (!textToSend || isLoading) return

    // Clear any existing error
    setError(null)
    setIsLoading(true)

    // Store the message for retry functionality
    lastMessageRef.current = textToSend

    // Create user message
    const userMessage: ChatMessage = {
      id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      role: 'user',
      content: textToSend,
      createdAt: new Date()
    }

    // Add user message immediately
    setMessages(prev => [...prev, userMessage])
    
    // Clear input if we used it
    if (!messageText) {
      setInput('')
    }

    try {
      // Create abort controller for this request
      abortControllerRef.current = new AbortController()

      const response = await fetch(apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [...messages, userMessage].map(msg => ({
            role: msg.role,
            content: msg.content
          })),
          model
        }),
        signal: abortControllerRef.current.signal
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const reader = response.body?.getReader()
      if (!reader) {
        throw new Error('No response body')
      }

      // Create assistant message placeholder
      const assistantMessageId = `assistant_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      const assistantMessage: ChatMessage = {
        id: assistantMessageId,
        role: 'assistant',
        content: '',
        createdAt: new Date(),
        toolInvocations: []
      }

      setMessages(prev => [...prev, assistantMessage])

      // Read the stream
      const decoder = new TextDecoder()
      let buffer = ''

      try {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          buffer += decoder.decode(value, { stream: true })
          const lines = buffer.split('\n')
          buffer = lines.pop() || '' // Keep incomplete line in buffer

          for (const line of lines) {
            if (line.trim() === '') continue
            
            if (line.startsWith('data: ')) {
              const data = line.slice(6)
              if (data === '[DONE]') continue

              try {
                const parsed = JSON.parse(data)
                
                // Update assistant message based on the parsed data
                setMessages(prev => prev.map(msg => {
                  if (msg.id === assistantMessageId) {
                    return {
                      ...msg,
                      content: parsed.content || msg.content,
                      toolInvocations: parsed.toolInvocations || msg.toolInvocations
                    }
                  }
                  return msg
                }))
              } catch (parseError) {
                console.warn('Failed to parse SSE data:', data, parseError)
              }
            }
          }
        }
      } catch (streamError) {
        if (abortControllerRef.current?.signal.aborted) {
          // Request was cancelled
          return
        }
        throw streamError
      }

      // Call onFinish callback
      if (onFinish) {
        setMessages(prev => {
          const finalMessage = prev.find(msg => msg.id === assistantMessageId)
          if (finalMessage) {
            onFinish(finalMessage)
          }
          return prev
        })
      }

    } catch (err) {
      if (abortControllerRef.current?.signal.aborted) {
        // Request was cancelled, don't show error
        return
      }

      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred'
      setError(errorMessage)
      
      // Add error message to chat
      const errorMsg: ChatMessage = {
        id: `error_${Date.now()}`,
        role: 'system',
        content: `Error: ${errorMessage}`,
        createdAt: new Date()
      }
      
      setMessages(prev => [...prev, errorMsg])

      if (onError) {
        onError(err instanceof Error ? err : new Error(errorMessage))
      }
    } finally {
      setIsLoading(false)
      abortControllerRef.current = null
    }
  }, [input, isLoading, messages, apiEndpoint, model, onError, onFinish])

  const retry = useCallback(async () => {
    if (!lastMessageRef.current) return
    
    // Remove the last error message if it exists
    setMessages(prev => {
      const filtered = prev.filter(msg => msg.role !== 'system' || !msg.content.startsWith('Error:'))
      return filtered
    })

    await sendMessage(lastMessageRef.current)
  }, [sendMessage])

  const stop = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
    }
    setIsLoading(false)
  }, [])

  const clearMessages = useCallback(() => {
    setMessages([])
    setError(null)
    lastMessageRef.current = ''
  }, [])

  return {
    messages,
    input,
    isLoading,
    error,
    setInput,
    sendMessage,
    clearMessages,
    retry,
    stop
  }
}