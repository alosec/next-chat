import { streamText } from 'ai'
import { NextRequest } from 'next/server'
import { z } from 'zod'
import { getModel, calculateCost } from '@/lib/ai/providers'
// import { tools } from '@/lib/ai/tools' // Temporarily disabled due to type issues
import { DatabaseAdapter } from '@/lib/db/adapter'

const chatRequestSchema = z.object({
  messages: z.array(z.object({
    role: z.enum(['user', 'assistant', 'system']),
    content: z.string(),
  })),
  model: z.string().default('gpt-4'),
})

export async function POST(req: NextRequest) {
  try {
    // Check if API key is configured
    if (!process.env.OPENAI_API_KEY) {
      // Return a streaming response with system message
      const encoder = new TextEncoder()
      const stream = new ReadableStream({
        start(controller) {
          const systemMessage = {
            content: 'Message received! Please configure your OpenAI API key in the environment variables to start chatting.',
            role: 'system',
            createdAt: new Date().toISOString()
          }
          
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(systemMessage)}\n\n`))
          controller.enqueue(encoder.encode('data: [DONE]\n\n'))
          controller.close()
        }
      })
      
      return new Response(stream, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
        }
      })
    }

    const body = await req.json()
    const { messages, model } = chatRequestSchema.parse(body)

    // Get user ID from headers (in real app, from session)
    const userId = req.headers.get('x-user-id') || 'anonymous'

    // Initialize database
    const db = new DatabaseAdapter()
    await db.init()

    try {
      const aiModel = getModel(model)
      
      const result = streamText({
        model: aiModel,
        messages,
        // tools, // Temporarily disabled due to type issues
        onFinish: async ({ usage, toolCalls }) => {
          try {
            // Log usage to database
            if (usage && userId !== 'anonymous') {
              await db.createUsageLog({
                id: `usage_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                user_id: userId,
                action_type: 'chat_completion',
                model,
                input_tokens: Math.round((usage.totalTokens || 0) * 0.7), // Estimate 70% input
                output_tokens: Math.round((usage.totalTokens || 0) * 0.3), // Estimate 30% output
                cost_cents: calculateCost(
                  model, 
                  Math.round((usage.totalTokens || 0) * 0.7), 
                  Math.round((usage.totalTokens || 0) * 0.3)
                ),
              })
            }

            // Log tool executions
            if (toolCalls) {
              for (const toolCall of toolCalls) {
                await db.createToolExecution({
                  id: `tool_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                  message_id: `msg_${Date.now()}`, // In real app, get from message context
                  tool_name: toolCall.toolName,
                  input: ((toolCall as Record<string, unknown>).args as Record<string, unknown>) || ({} as Record<string, unknown>),
                  output: ((toolCall as Record<string, unknown>).result as Record<string, unknown>) || ({} as Record<string, unknown>),
                  status: 'success',
                })
              }
            }
          } catch (error) {
            console.error('Error logging usage/tools:', error)
          }
        },
      })

      // Convert to a custom streaming response that works with our frontend
      const stream = result.toTextStreamResponse()
      
      return new Response(stream.body, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        }
      })
      
    } finally {
      await db.close()
    }

  } catch (error) {
    console.error('Chat API error:', error)
    
    const encoder = new TextEncoder()
    const errorStream = new ReadableStream({
      start(controller) {
        const errorMessage = {
          content: `Error: ${error instanceof Error ? error.message : 'An unexpected error occurred'}`,
          role: 'system',
          createdAt: new Date().toISOString()
        }
        
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(errorMessage)}\n\n`))
        controller.enqueue(encoder.encode('data: [DONE]\n\n'))
        controller.close()
      }
    })
    
    return new Response(errorStream, {
      status: error instanceof z.ZodError ? 400 : 500,
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      }
    })
  }
}

export async function OPTIONS() {
  return new Response(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    }
  })
}

export async function GET() {
  return Response.json(
    { error: 'Method not allowed. Use POST to send chat messages.' },
    { status: 405 }
  )
}