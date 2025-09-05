import { streamText } from 'ai'
import { NextRequest } from 'next/server'
import { z } from 'zod'
import { getModel, calculateCost, getProviderType, getClaudeCliModel, checkClaudeApiAvailability } from '@/lib/ai/providers'
import { tools } from '@/lib/ai/tools'
import { DatabaseAdapter } from '@/lib/db/adapter'
import { claudeApiClient } from '@/lib/ai/claude-api-client'
import { createClaudeStreamResponse } from '@/lib/ai/claude-stream'

const chatRequestSchema = z.object({
  messages: z.array(z.object({
    role: z.enum(['user', 'assistant', 'system']),
    content: z.string(),
  })),
  model: z.string().default('gpt-4'),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { messages, model } = chatRequestSchema.parse(body)

    // Get user ID from headers (in real app, from session)
    const userId = req.headers.get('x-user-id') || 'anonymous'

    // Determine provider based on model
    const providerType = getProviderType(model)

    // Route to appropriate provider
    if (providerType === 'claude-api') {
      return await handleClaudeApiRequest(messages, model, userId)
    } else {
      return await handleOpenAiRequest(messages, model, userId)
    }

  } catch (error) {
    console.error('Chat API error:', error)
    return createErrorStream(error)
  }
}

async function handleOpenAiRequest(
  messages: Array<{ role: string; content: string }>, 
  model: string, 
  userId: string
) {
  // Check if OpenAI API key is configured
  if (!process.env.OPENAI_API_KEY) {
    return createErrorStream(new Error('Please configure your OpenAI API key in the environment variables to use OpenAI models.'))
  }

  // Initialize database
  const db = new DatabaseAdapter()
  await db.init()

  try {
    const aiModel = getModel(model)
    
    if (!aiModel) {
      return createErrorStream(new Error(`Model ${model} not supported`))
    }
    
    const result = streamText({
      model: aiModel,
      messages,
      tools,
      onFinish: async ({ usage, toolCalls }) => {
        await logUsageAndTools(db, userId, model, usage, toolCalls)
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
}

async function handleClaudeApiRequest(
  messages: Array<{ role: string; content: string }>, 
  model: string, 
  userId: string
) {
  // Check if claude-api is available
  const isClaudeApiAvailable = await checkClaudeApiAvailability()
  
  if (!isClaudeApiAvailable) {
    return createErrorStream(new Error('Claude API service is not available. Please ensure the claude-api server is running.'))
  }

  // Validate claudeApiClient
  if (!claudeApiClient) {
    return createErrorStream(new Error('Claude API client is not properly initialized. Please check your configuration.'))
  }

  // Initialize database for logging
  const db = new DatabaseAdapter()
  await db.init()

  try {
    // Get the Claude CLI model parameter
    const cliModel = getClaudeCliModel(model)
    const flags = cliModel ? ['--model', cliModel] : []

    // Create streaming response using claude-api
    const response = createClaudeStreamResponse(messages, claudeApiClient, {
      model: cliModel,
      flags
    })

    // Log usage after stream completion (simplified for now)
    // In a real implementation, you'd need to capture token usage from claude-api
    setTimeout(async () => {
      try {
        await logUsageAndTools(db, userId, model, null, null)
      } catch (error) {
        console.error('Error logging claude-api usage:', error)
      } finally {
        await db.close()
      }
    }, 100)

    return response

  } catch (error) {
    await db.close()
    return createErrorStream(error)
  }
}

async function logUsageAndTools(
  db: DatabaseAdapter,
  userId: string,
  model: string,
  usage: any,
  toolCalls: any
) {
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
    } else if (userId !== 'anonymous') {
      // For claude-api, create a basic usage log without token details
      await db.createUsageLog({
        id: `usage_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        user_id: userId,
        action_type: 'chat_completion',
        model,
        input_tokens: 0, // claude-api doesn't provide token counts
        output_tokens: 0,
        cost_cents: 0,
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
}

function createErrorStream(error: unknown): Response {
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