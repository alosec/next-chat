import { NextRequest } from 'next/server'
import { z } from 'zod'
import { DatabaseAdapter } from '@/lib/db/adapter'

const createConversationSchema = z.object({
  title: z.string().min(1, 'Title is required'),
})

const updateConversationSchema = z.object({
  title: z.string().min(1).optional(),
})

function getUserId(req: NextRequest): string | null {
  return req.headers.get('x-user-id')
}

function requireAuth(userId: string | null) {
  if (!userId) {
    throw new Error('Unauthorized')
  }
}

export async function GET(req: NextRequest) {
  try {
    const userId = getUserId(req)
    requireAuth(userId)

    const db = new DatabaseAdapter()
    await db.init()

    try {
      const conversations = await db.getConversationsByUser(userId!)
      
      return Response.json({
        conversations,
        count: conversations.length,
      })
    } finally {
      await db.close()
    }
  } catch (error) {
    console.error('GET /api/conversations error:', error)
    
    if (error instanceof Error && error.message === 'Unauthorized') {
      return Response.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    return Response.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const userId = getUserId(req)
    requireAuth(userId)

    const body = await req.json()
    const { title } = createConversationSchema.parse(body)

    const db = new DatabaseAdapter()
    await db.init()

    try {
      const conversation = await db.createConversation({
        id: `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        user_id: userId!,
        title,
      })

      return Response.json(
        { conversation },
        { status: 201 }
      )
    } finally {
      await db.close()
    }
  } catch (error) {
    console.error('POST /api/conversations error:', error)
    
    if (error instanceof Error && error.message === 'Unauthorized') {
      return Response.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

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

export async function PUT(req: NextRequest) {
  try {
    const userId = getUserId(req)
    requireAuth(userId)

    const url = new URL(req.url)
    const conversationId = url.searchParams.get('id')
    
    if (!conversationId) {
      return Response.json(
        { error: 'Conversation ID is required' },
        { status: 400 }
      )
    }

    const body = await req.json()
    const updates = updateConversationSchema.parse(body)

    const db = new DatabaseAdapter()
    await db.init()

    try {
      // Check if conversation exists and belongs to user
      const existing = await db.getConversationById(conversationId)
      if (!existing || existing.user_id !== userId) {
        return Response.json(
          { error: 'Conversation not found' },
          { status: 404 }
        )
      }

      const conversation = await db.updateConversation(conversationId, updates)
      
      return Response.json({ conversation })
    } finally {
      await db.close()
    }
  } catch (error) {
    console.error('PUT /api/conversations error:', error)
    
    if (error instanceof Error && error.message === 'Unauthorized') {
      return Response.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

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

export async function DELETE(req: NextRequest) {
  try {
    const userId = getUserId(req)
    requireAuth(userId)

    const url = new URL(req.url)
    const conversationId = url.searchParams.get('id')
    
    if (!conversationId) {
      return Response.json(
        { error: 'Conversation ID is required' },
        { status: 400 }
      )
    }

    const db = new DatabaseAdapter()
    await db.init()

    try {
      // Check if conversation exists and belongs to user
      const existing = await db.getConversationById(conversationId)
      if (!existing || existing.user_id !== userId) {
        return Response.json(
          { error: 'Conversation not found' },
          { status: 404 }
        )
      }

      const deleted = await db.deleteConversation(conversationId)
      
      if (deleted) {
        return new Response(null, { status: 204 })
      } else {
        return Response.json(
          { error: 'Failed to delete conversation' },
          { status: 500 }
        )
      }
    } finally {
      await db.close()
    }
  } catch (error) {
    console.error('DELETE /api/conversations error:', error)
    
    if (error instanceof Error && error.message === 'Unauthorized') {
      return Response.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    return Response.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}