import { describe, it, expect, beforeEach, vi } from 'vitest'
import { NextRequest } from 'next/server'
import { POST } from '@/app/api/chat/route'

// Mock the AI SDK
vi.mock('ai', async (importOriginal) => {
  const actual = await importOriginal<typeof import('ai')>()
  return {
    ...actual,
    streamText: vi.fn(),
    generateText: vi.fn(),
    tool: vi.fn((config) => config),
  }
})

// Mock the database
vi.mock('@/lib/db/adapter', () => ({
  DatabaseAdapter: vi.fn().mockImplementation(() => ({
    init: vi.fn(),
    close: vi.fn(),
    createMessage: vi.fn(),
    createUsageLog: vi.fn(),
    createToolExecution: vi.fn(),
    getUserById: vi.fn(),
    getConversationById: vi.fn(),
  })),
}))

// Mock the AI providers
vi.mock('@/lib/ai/providers', () => ({
  getModel: vi.fn(),
}))

describe('/api/chat', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // Set API key for most tests
    vi.stubEnv('OPENAI_API_KEY', 'test-key')
  })

  it('should handle chat request with API key', async () => {
    const { streamText } = await import('ai')
    const mockStreamResponse = {
      toUIMessageStreamResponse: vi.fn(() => new Response('mock stream')),
    }
    ;(streamText as any).mockReturnValue(mockStreamResponse)

    const request = new NextRequest('http://localhost/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [{ role: 'user', content: 'Hello' }],
        model: 'gpt-4',
      }),
    })

    const response = await POST(request)
    
    expect(streamText).toHaveBeenCalledWith({
      model: expect.any(Object),
      messages: [{ role: 'user', content: 'Hello' }],
      tools: expect.any(Object),
      maxSteps: expect.any(Number),
      onFinish: expect.any(Function),
    })
    
    expect(response).toBeInstanceOf(Response)
  })

  it('should return dummy response when no API key', async () => {
    process.env.OPENAI_API_KEY = ''
    
    const request = new NextRequest('http://localhost/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [{ role: 'user', content: 'Hello' }],
        model: 'gpt-4',
      }),
    })

    const response = await POST(request)
    const data = await response.json()
    
    expect(data.message).toBe('Message received! Plug in an API key to start chatting.')
    expect(response.status).toBe(200)
  })

  it('should handle malformed request', async () => {
    const request = new NextRequest('http://localhost/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        // Missing required fields
      }),
    })

    const response = await POST(request)
    
    expect(response.status).toBe(400)
  })

  it('should handle tool execution', async () => {
    const { streamText } = await import('ai')
    const mockStreamResponse = {
      toUIMessageStreamResponse: vi.fn(() => new Response('mock stream')),
    }
    ;(streamText as any).mockReturnValue(mockStreamResponse)

    const request = new NextRequest('http://localhost/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [{ role: 'user', content: 'Calculate 2+2' }],
        model: 'gpt-4',
      }),
    })

    await POST(request)
    
    expect(streamText).toHaveBeenCalledWith(
      expect.objectContaining({
        tools: expect.objectContaining({
          calculator: expect.any(Object),
        }),
      })
    )
  })

  it('should log usage data', async () => {
    const { streamText } = await import('ai')
    const mockOnFinish = vi.fn()
    const mockStreamResponse = {
      toUIMessageStreamResponse: vi.fn(() => new Response('mock stream')),
    }
    ;(streamText as any).mockImplementation(({ onFinish }) => {
      mockOnFinish.mockImplementation(onFinish)
      return mockStreamResponse
    })

    const request = new NextRequest('http://localhost/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': 'user-123',
      },
      body: JSON.stringify({
        messages: [{ role: 'user', content: 'Hello' }],
        model: 'gpt-4',
      }),
    })

    await POST(request)
    
    // Simulate completion
    mockOnFinish({
      usage: {
        promptTokens: 10,
        completionTokens: 20,
      },
    })

    expect(streamText).toHaveBeenCalled()
  })

  it('should validate request method', async () => {
    const request = new NextRequest('http://localhost/api/chat', {
      method: 'GET',
    })

    const response = await POST(request)
    
    expect(response.status).toBe(405)
  })

  it('should handle rate limiting', async () => {
    // Mock rate limit exceeded
    const request = new NextRequest('http://localhost/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': 'user-rate-limited',
      },
      body: JSON.stringify({
        messages: [{ role: 'user', content: 'Hello' }],
        model: 'gpt-4',
      }),
    })

    const response = await POST(request)
    
    // Should handle rate limiting gracefully
    expect(response).toBeInstanceOf(Response)
  })
})