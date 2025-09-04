import { describe, it, expect, beforeEach, vi } from 'vitest'
import { NextRequest } from 'next/server'
import { GET, POST, PUT, DELETE } from '@/app/api/conversations/route'

// Mock the database
vi.mock('@/lib/db/adapter', () => ({
  DatabaseAdapter: vi.fn().mockImplementation(() => ({
    getConversationsByUser: vi.fn(),
    createConversation: vi.fn(),
    updateConversation: vi.fn(),
    deleteConversation: vi.fn(),
    getConversationById: vi.fn(),
  })),
}))

describe('/api/conversations', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('GET /api/conversations', () => {
    it('should get conversations for authenticated user', async () => {
      const request = new NextRequest('http://localhost/api/conversations', {
        method: 'GET',
        headers: {
          'x-user-id': 'user-123',
        },
      })

      const { DatabaseAdapter } = await import('@/lib/db/adapter')
      const mockDb = new DatabaseAdapter(':memory:')
      ;(mockDb.getConversationsByUser as any).mockResolvedValue([
        {
          id: 'conv-1',
          user_id: 'user-123',
          title: 'Chat 1',
          created_at: '2023-01-01T00:00:00Z',
          updated_at: '2023-01-01T00:00:00Z',
        },
      ])

      const response = await GET(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.conversations).toHaveLength(1)
    })

    it('should require authentication', async () => {
      const request = new NextRequest('http://localhost/api/conversations', {
        method: 'GET',
      })

      const response = await GET(request)

      expect(response.status).toBe(401)
    })
  })

  describe('POST /api/conversations', () => {
    it('should create a new conversation', async () => {
      const request = new NextRequest('http://localhost/api/conversations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': 'user-123',
        },
        body: JSON.stringify({
          title: 'New Chat',
        }),
      })

      const { DatabaseAdapter } = await import('@/lib/db/adapter')
      const mockDb = new DatabaseAdapter(':memory:')
      ;(mockDb.createConversation as any).mockResolvedValue({
        id: 'conv-new',
        user_id: 'user-123',
        title: 'New Chat',
        created_at: '2023-01-01T00:00:00Z',
        updated_at: '2023-01-01T00:00:00Z',
      })

      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(201)
      expect(data.conversation.title).toBe('New Chat')
    })

    it('should validate required fields', async () => {
      const request = new NextRequest('http://localhost/api/conversations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': 'user-123',
        },
        body: JSON.stringify({}),
      })

      const response = await POST(request)

      expect(response.status).toBe(400)
    })
  })

  describe('PUT /api/conversations', () => {
    it('should update conversation title', async () => {
      const request = new NextRequest('http://localhost/api/conversations?id=conv-123', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': 'user-123',
        },
        body: JSON.stringify({
          title: 'Updated Title',
        }),
      })

      const { DatabaseAdapter } = await import('@/lib/db/adapter')
      const mockDb = new DatabaseAdapter(':memory:')
      ;(mockDb.updateConversation as any).mockResolvedValue({
        id: 'conv-123',
        user_id: 'user-123',
        title: 'Updated Title',
        created_at: '2023-01-01T00:00:00Z',
        updated_at: '2023-01-01T01:00:00Z',
      })

      const response = await PUT(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.conversation.title).toBe('Updated Title')
    })

    it('should require conversation ID', async () => {
      const request = new NextRequest('http://localhost/api/conversations', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': 'user-123',
        },
        body: JSON.stringify({
          title: 'Updated Title',
        }),
      })

      const response = await PUT(request)

      expect(response.status).toBe(400)
    })
  })

  describe('DELETE /api/conversations', () => {
    it('should delete a conversation', async () => {
      const request = new NextRequest('http://localhost/api/conversations?id=conv-123', {
        method: 'DELETE',
        headers: {
          'x-user-id': 'user-123',
        },
      })

      const { DatabaseAdapter } = await import('@/lib/db/adapter')
      const mockDb = new DatabaseAdapter(':memory:')
      ;(mockDb.deleteConversation as any).mockResolvedValue(true)

      const response = await DELETE(request)

      expect(response.status).toBe(204)
    })

    it('should handle non-existent conversation', async () => {
      const request = new NextRequest('http://localhost/api/conversations?id=non-existent', {
        method: 'DELETE',
        headers: {
          'x-user-id': 'user-123',
        },
      })

      const { DatabaseAdapter } = await import('@/lib/db/adapter')
      const mockDb = new DatabaseAdapter(':memory:')
      ;(mockDb.deleteConversation as any).mockResolvedValue(false)

      const response = await DELETE(request)

      expect(response.status).toBe(404)
    })
  })
})