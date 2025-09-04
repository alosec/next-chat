import { streamText } from 'ai'
import { NextRequest } from 'next/server'
import { z } from 'zod'
import { getModel, calculateCost } from '@/lib/ai/providers'
import { tools } from '@/lib/ai/tools'
import { DatabaseAdapter } from '@/lib/db/adapter'

const chatRequestSchema = z.object({
  messages: z.array(z.object({
    role: z.enum(['user', 'assistant', 'system', 'tool']),
    content: z.string(),
  })),
  model: z.string().default('gpt-4'),
})

export async function POST(req: NextRequest) {
  try {
    // Check if API key is configured
    if (!process.env.OPENAI_API_KEY) {
      return Response.json({
        message: 'Message received! Plug in an API key to start chatting.',
        type: 'system',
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
        tools,
        maxSteps: 5,
        onFinish: async ({ usage, toolCalls, text }) => {
          try {
            // Log usage to database
            if (usage && userId !== 'anonymous') {
              await db.createUsageLog({
                id: `usage_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                user_id: userId,
                action_type: 'chat_completion',
                model,
                input_tokens: usage.promptTokens || 0,
                output_tokens: usage.completionTokens || 0,
                cost_cents: calculateCost(model, usage.promptTokens || 0, usage.completionTokens || 0),
              })
            }

            // Log tool executions
            if (toolCalls) {
              for (const toolCall of toolCalls) {
                await db.createToolExecution({
                  id: `tool_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                  message_id: `msg_${Date.now()}`, // In real app, get from message context
                  tool_name: toolCall.toolName,
                  input: toolCall.args,
                  output: toolCall.result,
                  status: 'success',
                })
              }
            }
          } catch (error) {
            console.error('Error logging usage/tools:', error)
          }
        },
      })

      return result.toUIMessageStreamResponse()
    } finally {
      await db.close()
    }

  } catch (error) {
    console.error('Chat API error:', error)
    
    if (error instanceof z.ZodError) {
      return Response.json(
        { error: 'Invalid request format', details: error.issues },
        { status: 400 }
      )
    }

    return Response.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET() {
  return Response.json(
    { error: 'Method not allowed' },
    { status: 405 }
  )
}