import { describe, it, expect, beforeEach, vi } from 'vitest'
import { ClaudeApiClient } from '../../lib/ai/claude-api-client'

// Mock fetch globally
global.fetch = vi.fn()

describe('ClaudeApiClient', () => {
  let client: ClaudeApiClient
  
  beforeEach(() => {
    client = new ClaudeApiClient('http://test-api:3000')
    vi.clearAllMocks()
  })

  describe('isAvailable', () => {
    it('should return true when health check succeeds', async () => {
      const mockFetch = vi.mocked(fetch)
      mockFetch.mockResolvedValueOnce({
        ok: true,
      } as Response)

      const result = await client.isAvailable()
      
      expect(result).toBe(true)
      expect(mockFetch).toHaveBeenCalledWith(
        'http://test-api:3000/health',
        expect.objectContaining({
          method: 'GET',
        })
      )
    })

    it('should return false when health check fails', async () => {
      const mockFetch = vi.mocked(fetch)
      mockFetch.mockRejectedValueOnce(new Error('Network error'))

      const result = await client.isAvailable()
      
      expect(result).toBe(false)
    })

    it('should return false when health check returns non-ok status', async () => {
      const mockFetch = vi.mocked(fetch)
      mockFetch.mockResolvedValueOnce({
        ok: false,
      } as Response)

      const result = await client.isAvailable()
      
      expect(result).toBe(false)
    })
  })

  describe('chat', () => {
    it('should send chat request and return response', async () => {
      const mockFetch = vi.mocked(fetch)
      const mockResponse = {
        success: true,
        data: {
          response: 'Hello from Claude!',
          sessionId: 'test-session',
          executionTimeMs: 1000,
          processId: 'test-process'
        }
      }

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: vi.fn().mockResolvedValue(mockResponse)
      } as any)

      const result = await client.chat({
        message: 'Hello',
        stream: false
      })

      expect(result).toEqual(mockResponse)
      expect(mockFetch).toHaveBeenCalledWith(
        'http://test-api:3000/api/v1/chat',
        expect.objectContaining({
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: 'Hello',
            stream: false
          })
        })
      )
    })

    it('should handle API errors', async () => {
      const mockFetch = vi.mocked(fetch)
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error'
      } as Response)

      const result = await client.chat({
        message: 'Hello',
        stream: false
      })

      expect(result.success).toBe(false)
      expect(result.error).toEqual({
        code: 'CLAUDE_API_ERROR',
        message: 'Claude API error: 500 Internal Server Error'
      })
    })

    it('should handle network errors', async () => {
      const mockFetch = vi.mocked(fetch)
      mockFetch.mockRejectedValueOnce(new Error('Network failure'))

      const result = await client.chat({
        message: 'Hello',
        stream: false
      })

      expect(result.success).toBe(false)
      expect(result.error?.code).toBe('CLAUDE_API_ERROR')
      expect(result.error?.message).toContain('Network failure')
    })
  })

  describe('convertMessagesToClaudeFormat', () => {
    it('should extract the last user message', () => {
      const messages = [
        { role: 'system', content: 'You are a helpful assistant' },
        { role: 'user', content: 'First question' },
        { role: 'assistant', content: 'First answer' },
        { role: 'user', content: 'Second question' }
      ]

      const result = client.convertMessagesToClaudeFormat(messages)
      
      expect(result).toBe('Second question')
    })

    it('should return empty string when no user messages exist', () => {
      const messages = [
        { role: 'system', content: 'You are a helpful assistant' },
        { role: 'assistant', content: 'Hello there!' }
      ]

      const result = client.convertMessagesToClaudeFormat(messages)
      
      expect(result).toBe('')
    })
  })

  describe('getStatus', () => {
    it('should return status when API is available', async () => {
      const mockFetch = vi.mocked(fetch)
      const mockStatus = {
        data: {
          claudeCliAvailable: true,
          activeProcesses: 2,
          maxConcurrentProcesses: 10
        }
      }

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: vi.fn().mockResolvedValue(mockStatus)
      } as any)

      const result = await client.getStatus()
      
      expect(result).toEqual(mockStatus.data)
    })

    it('should return null when API is unavailable', async () => {
      const mockFetch = vi.mocked(fetch)
      mockFetch.mockRejectedValueOnce(new Error('Connection failed'))

      const result = await client.getStatus()
      
      expect(result).toBeNull()
    })
  })

  describe('chatStream', () => {
    it('should handle streaming responses', async () => {
      const mockFetch = vi.mocked(fetch)
      const streamData = [
        '{"type":"data","content":"Hello","timestamp":"2024-01-01T00:00:00Z"}\n',
        '{"type":"data","content":" there","timestamp":"2024-01-01T00:00:01Z"}\n',
        '{"type":"end","timestamp":"2024-01-01T00:00:02Z"}\n'
      ]

      const mockReader = {
        read: vi.fn()
          .mockResolvedValueOnce({ done: false, value: new TextEncoder().encode(streamData[0]) })
          .mockResolvedValueOnce({ done: false, value: new TextEncoder().encode(streamData[1]) })
          .mockResolvedValueOnce({ done: false, value: new TextEncoder().encode(streamData[2]) })
          .mockResolvedValueOnce({ done: true, value: undefined }),
        releaseLock: vi.fn()
      }

      const mockBody = {
        getReader: vi.fn().mockReturnValue(mockReader)
      }

      mockFetch.mockResolvedValueOnce({
        ok: true,
        body: mockBody
      } as any)

      const messages = []
      const streamGenerator = client.chatStream({
        message: 'Hello',
        stream: true
      })

      for await (const chunk of streamGenerator) {
        messages.push(chunk)
      }

      expect(messages).toHaveLength(3)
      expect(messages[0]).toEqual({
        type: 'data',
        content: 'Hello',
        timestamp: '2024-01-01T00:00:00Z'
      })
      expect(messages[2]).toEqual({
        type: 'end',
        timestamp: '2024-01-01T00:00:02Z'
      })
    })

    it('should handle stream errors', async () => {
      const mockFetch = vi.mocked(fetch)
      mockFetch.mockRejectedValueOnce(new Error('Stream failed'))

      const messages = []
      const streamGenerator = client.chatStream({
        message: 'Hello',
        stream: true
      })

      for await (const chunk of streamGenerator) {
        messages.push(chunk)
      }

      expect(messages).toHaveLength(1)
      expect(messages[0].type).toBe('error')
      expect(messages[0].error).toContain('Stream failed')
    })
  })
})