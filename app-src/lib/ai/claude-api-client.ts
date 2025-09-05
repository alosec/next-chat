import { z } from 'zod'

// Types for claude-api communication
export interface ClaudeApiMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

export interface ClaudeApiChatRequest {
  message: string
  sessionId?: string
  project?: string
  stream?: boolean
  model?: string
  flags?: string[]
  outputFormat?: 'text' | 'json' | 'stream-json'
  inputFormat?: 'text' | 'stream-json'
  resume?: boolean
  verbose?: boolean
}

export interface ClaudeApiChatResponse {
  success: boolean
  data?: {
    response?: string
    sessionId?: string
    executionTimeMs?: number
    processId?: string
  }
  error?: {
    code: string
    message: string
  }
}

// Streaming response types
export interface ClaudeApiStreamMessage {
  type: 'data' | 'end' | 'error' | 'complete'
  content?: string
  error?: string
  executionTimeMs?: number
  timestamp: string
}

const streamMessageSchema = z.object({
  type: z.enum(['data', 'end', 'error', 'complete']),
  content: z.string().optional(),
  error: z.string().optional(),
  executionTimeMs: z.number().optional(),
  timestamp: z.string(),
})

export class ClaudeApiClient {
  private baseUrl: string
  private timeout: number

  constructor(baseUrl: string = 'http://localhost:3000', timeout: number = 120000) {
    this.baseUrl = baseUrl.replace(/\/$/, '') // Remove trailing slash
    this.timeout = timeout
  }

  /**
   * Test if claude-api is available
   */
  async isAvailable(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/health`, {
        method: 'GET',
        signal: AbortSignal.timeout(5000), // 5 second timeout for health check
      })
      return response.ok
    } catch {
      return false
    }
  }

  /**
   * Send a chat message to claude-api
   */
  async chat(request: ClaudeApiChatRequest): Promise<ClaudeApiChatResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/api/v1/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
        signal: AbortSignal.timeout(this.timeout),
      })

      if (!response.ok) {
        throw new Error(`Claude API error: ${response.status} ${response.statusText}`)
      }

      return await response.json() as ClaudeApiChatResponse
    } catch (error) {
      return {
        success: false,
        error: {
          code: 'CLAUDE_API_ERROR',
          message: error instanceof Error ? error.message : 'Unknown error'
        }
      }
    }
  }

  /**
   * Create a streaming chat request
   */
  async *chatStream(request: ClaudeApiChatRequest): AsyncGenerator<ClaudeApiStreamMessage, void, unknown> {
    try {
      const response = await fetch(`${this.baseUrl}/api/v1/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ...request, stream: true }),
        signal: AbortSignal.timeout(this.timeout),
      })

      if (!response.ok) {
        throw new Error(`Claude API error: ${response.status} ${response.statusText}`)
      }

      if (!response.body) {
        throw new Error('No response body received')
      }

      const reader = response.body.getReader()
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

            try {
              const parsed = JSON.parse(line)
              const validated = streamMessageSchema.parse(parsed)
              yield validated
            } catch (parseError) {
              console.warn('Failed to parse claude-api stream line:', line, parseError)
            }
          }
        }

        // Process any remaining buffer
        if (buffer.trim()) {
          try {
            const parsed = JSON.parse(buffer)
            const validated = streamMessageSchema.parse(parsed)
            yield validated
          } catch (parseError) {
            console.warn('Failed to parse final claude-api stream line:', buffer, parseError)
          }
        }
      } finally {
        reader.releaseLock()
      }
    } catch (error) {
      yield {
        type: 'error',
        error: error instanceof Error ? error.message : 'Unknown streaming error',
        timestamp: new Date().toISOString()
      }
    }
  }

  /**
   * Convert messages array to claude-api format
   */
  convertMessagesToClaudeFormat(messages: Array<{ role: string; content: string }>): string {
    // For claude-api, we typically send the latest user message
    // The session context is managed by Claude Code itself
    const userMessages = messages.filter(msg => msg.role === 'user')
    const lastUserMessage = userMessages[userMessages.length - 1]
    return lastUserMessage?.content || ''
  }

  /**
   * Get chat status from claude-api
   */
  async getStatus(): Promise<{
    claudeCliAvailable: boolean
    activeProcesses: number
    maxConcurrentProcesses: number
  } | null> {
    try {
      const response = await fetch(`${this.baseUrl}/api/v1/chat/status`, {
        method: 'GET',
        signal: AbortSignal.timeout(5000),
      })

      if (!response.ok) {
        return null
      }

      const result = await response.json()
      return result.data || null
    } catch {
      return null
    }
  }
}

// Default client instance
export const claudeApiClient = new ClaudeApiClient(
  process.env.CLAUDE_API_URL || 'http://localhost:3002'
)