import { ClaudeApiClient, ClaudeApiStreamMessage } from './claude-api-client'

/**
 * Converts claude-api streaming responses to a format compatible with AI SDK streaming
 */
export class ClaudeStreamConverter {
  private client: ClaudeApiClient

  constructor(client: ClaudeApiClient) {
    if (!client) {
      throw new Error('ClaudeApiClient is required but was undefined')
    }
    this.client = client
  }

  /**
   * Create a ReadableStream from claude-api that's compatible with AI SDK streaming format
   */
  createStream(
    messages: Array<{ role: string; content: string }>,
    options: {
      model?: string
      sessionId?: string
      flags?: string[]
    } = {}
  ): ReadableStream<Uint8Array> {
    const encoder = new TextEncoder()
    const { model, sessionId, flags } = options

    return new ReadableStream({
      async start(controller) {
        try {
          if (!this.client || typeof this.client.convertMessagesToClaudeFormat !== 'function') {
            controller.enqueue(encoder.encode('data: ' + JSON.stringify({
              content: 'Error: Claude API client is not properly initialized',
              role: 'system',
              createdAt: new Date().toISOString()
            }) + '\n\n'))
            controller.enqueue(encoder.encode('data: [DONE]\n\n'))
            controller.close()
            return
          }
          
          const userMessage = this.client.convertMessagesToClaudeFormat(messages)
          
          if (!userMessage) {
            controller.enqueue(encoder.encode('data: ' + JSON.stringify({
              content: 'No user message found',
              role: 'system',
              createdAt: new Date().toISOString()
            }) + '\n\n'))
            controller.enqueue(encoder.encode('data: [DONE]\n\n'))
            controller.close()
            return
          }

          const streamGenerator = this.client.chatStream({
            message: userMessage,
            sessionId,
            model,
            flags,
            stream: true,
            outputFormat: 'stream-json',
            verbose: true
          })

          let accumulatedContent = ''
          let hasStarted = false

          for await (const chunk of streamGenerator) {
            switch (chunk.type) {
              case 'data':
                if (chunk.content) {
                  if (!hasStarted) {
                    // Send initial message structure
                    controller.enqueue(encoder.encode('data: ' + JSON.stringify({
                      content: '',
                      role: 'assistant',
                      createdAt: new Date().toISOString()
                    }) + '\n\n'))
                    hasStarted = true
                  }

                  accumulatedContent += chunk.content
                  
                  // Send incremental content update
                  controller.enqueue(encoder.encode('data: ' + JSON.stringify({
                    content: accumulatedContent,
                    role: 'assistant',
                    createdAt: new Date().toISOString()
                  }) + '\n\n'))
                }
                break

              case 'complete':
                // Handle complete response (non-streaming fallback)
                if (!hasStarted) {
                  controller.enqueue(encoder.encode('data: ' + JSON.stringify({
                    content: chunk.content || '',
                    role: 'assistant',
                    createdAt: new Date().toISOString()
                  }) + '\n\n'))
                }
                break

              case 'end':
                // Stream completed successfully
                controller.enqueue(encoder.encode('data: [DONE]\n\n'))
                controller.close()
                return

              case 'error':
                // Handle error
                controller.enqueue(encoder.encode('data: ' + JSON.stringify({
                  content: `Error: ${chunk.error || 'Unknown error occurred'}`,
                  role: 'system',
                  createdAt: new Date().toISOString()
                }) + '\n\n'))
                controller.enqueue(encoder.encode('data: [DONE]\n\n'))
                controller.close()
                return
            }
          }

          // Fallback if stream ended without explicit end signal
          if (hasStarted) {
            controller.enqueue(encoder.encode('data: [DONE]\n\n'))
          }
          controller.close()

        } catch (error) {
          // Handle connection or processing errors
          controller.enqueue(encoder.encode('data: ' + JSON.stringify({
            content: `Error connecting to Claude API: ${error instanceof Error ? error.message : 'Unknown error'}`,
            role: 'system',
            createdAt: new Date().toISOString()
          }) + '\n\n'))
          controller.enqueue(encoder.encode('data: [DONE]\n\n'))
          controller.close()
        }
      },

      cancel() {
        // Handle stream cancellation if needed
      }
    })
  }

  /**
   * Convert a single claude-api response to AI SDK format
   */
  async convertSingleResponse(
    messages: Array<{ role: string; content: string }>,
    options: {
      model?: string
      sessionId?: string
      flags?: string[]
    } = {}
  ): Promise<{
    content: string
    role: 'assistant' | 'system'
    createdAt: string
  }> {
    try {
      if (!this.client || typeof this.client.convertMessagesToClaudeFormat !== 'function') {
        return {
          content: 'Error: Claude API client is not properly initialized',
          role: 'system',
          createdAt: new Date().toISOString()
        }
      }
      
      const userMessage = this.client.convertMessagesToClaudeFormat(messages)
      
      if (!userMessage) {
        return {
          content: 'No user message found',
          role: 'system',
          createdAt: new Date().toISOString()
        }
      }

      const response = await this.client.chat({
        message: userMessage,
        sessionId: options.sessionId,
        model: options.model,
        flags: options.flags,
        stream: false,
        outputFormat: 'json'
      })

      if (!response.success || !response.data?.response) {
        return {
          content: `Error: ${response.error?.message || 'Unknown error occurred'}`,
          role: 'system',
          createdAt: new Date().toISOString()
        }
      }

      return {
        content: response.data.response,
        role: 'assistant',
        createdAt: new Date().toISOString()
      }
    } catch (error) {
      return {
        content: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        role: 'system',
        createdAt: new Date().toISOString()
      }
    }
  }
}

/**
 * Create a streaming response compatible with Next.js API routes
 */
export function createClaudeStreamResponse(
  messages: Array<{ role: string; content: string }>,
  client: ClaudeApiClient,
  options: {
    model?: string
    sessionId?: string
    flags?: string[]
  } = {}
): Response {
  if (!client) {
    const encoder = new TextEncoder()
    const errorStream = new ReadableStream({
      start(controller) {
        controller.enqueue(encoder.encode('data: ' + JSON.stringify({
          content: 'Error: Claude API client is not available',
          role: 'system',
          createdAt: new Date().toISOString()
        }) + '\n\n'))
        controller.enqueue(encoder.encode('data: [DONE]\n\n'))
        controller.close()
      }
    })
    
    return new Response(errorStream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      }
    })
  }
  
  const converter = new ClaudeStreamConverter(client)
  const stream = converter.createStream(messages, options)

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    }
  })
}