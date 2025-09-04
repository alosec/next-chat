import { describe, it, expect, beforeEach, vi } from 'vitest'
import { NextRequest } from 'next/server'
import { POST } from '@/app/api/chat/route'

// Mock the AI SDK
vi.mock('ai', () => ({
  streamText: vi.fn(),
  tool: vi.fn((config) => config), // Mock the tool function to return the config
}))

// Mock the database
vi.mock('@/lib/db/adapter', () => ({
  DatabaseAdapter: vi.fn().mockImplementation(() => ({
    init: vi.fn(),
    close: vi.fn(),
    createUsageLog: vi.fn(),
    createToolExecution: vi.fn(),
  })),
}))

// Mock the AI providers
vi.mock('@/lib/ai/providers', () => ({
  getModel: vi.fn(() => ({ modelId: 'gpt-4' })),
  calculateCost: vi.fn(() => 10),
}))

describe('/api/chat POST', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubEnv('OPENAI_API_KEY', 'sk-test-key')
  })

  const createRequest = (body: any, headers: Record<string, string> = {}) => {
    return new NextRequest('http://localhost/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      body: JSON.stringify(body),
    })
  }

  it('returns streaming response when API key is configured', async () => {
    const { streamText } = await import('ai')
    const mockStream = new ReadableStream()
    ;(streamText as any).mockReturnValue({
      toTextStreamResponse: () => new Response(mockStream, {
        headers: { 'Content-Type': 'text/event-stream' }
      })
    })

    const request = createRequest({
      messages: [{ role: 'user', content: 'Hello' }],
      model: 'gpt-4',
    })

    const response = await POST(request)
    
    expect(response).toBeInstanceOf(Response)
    expect(response.headers.get('Content-Type')).toBe('text/event-stream')
    expect(streamText).toHaveBeenCalledWith({
      model: expect.any(Object),
      messages: [{ role: 'user', content: 'Hello' }],
      tools: expect.any(Object),
      onFinish: expect.any(Function),
    })
  })

  it('returns system message when no API key configured', async () => {
    vi.stubEnv('OPENAI_API_KEY', '')
    
    const request = createRequest({
      messages: [{ role: 'user', content: 'Hello' }],
      model: 'gpt-4',
    })

    const response = await POST(request)
    
    expect(response).toBeInstanceOf(Response)
    expect(response.headers.get('Content-Type')).toBe('text/event-stream')
    
    // Should return streaming response with system message
    const reader = response.body?.getReader()
    expect(reader).toBeDefined()
  })

  it('handles invalid request data', async () => {
    const request = createRequest({
      messages: 'invalid', // Should be array
      model: 'gpt-4',
    })

    const response = await POST(request)
    
    expect(response.status).toBe(400)
    expect(response.headers.get('Content-Type')).toBe('text/event-stream')
  })

  it('handles server errors gracefully', async () => {
    const { streamText } = await import('ai')
    ;(streamText as any).mockImplementation(() => {
      throw new Error('API Error')
    })

    const request = createRequest({
      messages: [{ role: 'user', content: 'Hello' }],
      model: 'gpt-4',
    })

    const response = await POST(request)
    
    expect(response.status).toBe(500)
    expect(response.headers.get('Content-Type')).toBe('text/event-stream')
  })

  it('processes different models correctly', async () => {
    const { streamText } = await import('ai')
    const mockStream = new ReadableStream()
    ;(streamText as any).mockReturnValue({
      toTextStreamResponse: () => new Response(mockStream)
    })

    const request = createRequest({
      messages: [{ role: 'user', content: 'Hello' }],
      model: 'gpt-3.5-turbo',
    })

    await POST(request)
    
    expect(streamText).toHaveBeenCalledWith(
      expect.objectContaining({
        model: expect.any(Object)
      })
    )
  })
})