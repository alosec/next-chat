import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useChat } from '@/lib/hooks/useChat'

// Mock fetch for API calls
global.fetch = vi.fn()

// Mock AbortController globally
const mockController = {
  abort: vi.fn(),
  signal: { aborted: false }
}
vi.stubGlobal('AbortController', vi.fn(() => mockController))

describe('useChat', () => {
  const mockFetch = vi.mocked(fetch)

  beforeEach(() => {
    vi.clearAllMocks()
    mockController.abort.mockClear()
    mockController.signal.aborted = false
  })

  it('initializes with empty state', () => {
    const { result } = renderHook(() => useChat())

    expect(result.current.messages).toEqual([])
    expect(result.current.isLoading).toBe(false)
    expect(result.current.error).toBeNull()
  })

  it('sends message and updates state', async () => {
    // Mock successful API response
    const mockReader = {
      read: vi.fn()
        .mockResolvedValueOnce({ done: false, value: new TextEncoder().encode('data: {"content": "Hello"}\n\n') })
        .mockResolvedValueOnce({ done: true, value: undefined })
    }
    
    mockFetch.mockResolvedValue({
      ok: true,
      body: {
        getReader: () => mockReader
      },
      headers: new Headers({ 'content-type': 'text/event-stream' })
    } as any)

    const { result } = renderHook(() => useChat())

    await act(async () => {
      await result.current.sendMessage('Test message')
    })

    // Should have both user and assistant messages
    expect(result.current.messages).toHaveLength(2)
    expect(result.current.messages[0].content).toBe('Test message')
    expect(result.current.messages[0].role).toBe('user')
    expect(result.current.messages[1].role).toBe('assistant')
  })

  it('handles API errors gracefully', async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 500,
    } as any)

    const { result } = renderHook(() => useChat())

    await act(async () => {
      await result.current.sendMessage('Test message')
    })

    expect(result.current.error).toBeTruthy()
    expect(result.current.isLoading).toBe(false)
  })

  it('prevents sending when already loading', async () => {
    let resolveFirst: (value: any) => void
    mockFetch.mockImplementation(() => new Promise(resolve => {
      resolveFirst = resolve
    }))

    const { result } = renderHook(() => useChat())

    // Start first request (don't await)
    act(() => {
      result.current.sendMessage('First message')
    })

    // Wait for loading state
    expect(result.current.isLoading).toBe(true)

    // Try second request while first is pending - should be ignored
    act(() => {
      result.current.sendMessage('Second message')
    })

    // Should only have one message (the first one)
    expect(result.current.messages).toHaveLength(1)
    expect(result.current.messages[0].content).toBe('First message')
  })

  it('clears messages correctly', async () => {
    const { result } = renderHook(() => useChat())

    // First add some messages
    mockFetch.mockResolvedValue({
      ok: true,
      body: {
        getReader: () => ({
          read: vi.fn()
            .mockResolvedValueOnce({ done: true, value: undefined })
        })
      },
      headers: new Headers({ 'content-type': 'text/event-stream' })
    } as any)

    await act(async () => {
      await result.current.sendMessage('Test message')
    })

    expect(result.current.messages.length).toBeGreaterThan(0)

    act(() => {
      result.current.clearMessages()
    })

    expect(result.current.messages).toEqual([])
  })

  it('stops streaming correctly', async () => {
    mockFetch.mockImplementation(() => new Promise(() => {
      // Never resolve to simulate ongoing stream
    }))

    const { result } = renderHook(() => useChat())

    // Start streaming
    act(() => {
      result.current.sendMessage('Test message')
    })

    // Stop streaming
    act(() => {
      result.current.stop()
    })

    expect(mockController.abort).toHaveBeenCalled()
    expect(result.current.isLoading).toBe(false)
  })

  it('retries last request', async () => {
    const { result } = renderHook(() => useChat())
    
    // First call fails
    mockFetch.mockRejectedValueOnce(new Error('Network error'))

    // First attempt
    await act(async () => {
      await result.current.sendMessage('Test message')
    })

    expect(result.current.error).toBeTruthy()

    // Second call succeeds
    const mockReader = {
      read: vi.fn()
        .mockResolvedValueOnce({ done: false, value: new TextEncoder().encode('data: {"content": "Retry success"}\n\n') })
        .mockResolvedValueOnce({ done: true, value: undefined })
    }
    
    mockFetch.mockResolvedValueOnce({
      ok: true,
      body: {
        getReader: () => mockReader
      },
      headers: new Headers({ 'content-type': 'text/event-stream' })
    } as any)

    // Retry
    await act(async () => {
      await result.current.retry()
    })

    // Should clear error and work
    expect(result.current.error).toBeNull()
  })

  it('configures with custom model and options', () => {
    const onError = vi.fn()
    const { result } = renderHook(() => 
      useChat({ 
        model: 'gpt-3.5-turbo',
        onError 
      })
    )

    expect(result.current.messages).toEqual([])
    // The hook should be initialized with the custom config
    expect(mockFetch).not.toHaveBeenCalled() // No API call yet
  })

  it('handles malformed streaming responses', async () => {
    const mockReader = {
      read: vi.fn()
        .mockResolvedValueOnce({ done: false, value: new TextEncoder().encode('invalid json\n\n') })
        .mockResolvedValueOnce({ done: true, value: undefined })
    }
    
    mockFetch.mockResolvedValue({
      ok: true,
      body: {
        getReader: () => mockReader
      },
      headers: new Headers({ 'content-type': 'text/event-stream' })
    } as any)

    const { result } = renderHook(() => useChat())

    await act(async () => {
      await result.current.sendMessage('Test message')
    })

    // Should have user and assistant message (malformed data is just ignored)
    expect(result.current.messages).toHaveLength(2) 
    expect(result.current.messages[0].content).toBe('Test message')
    expect(result.current.messages[0].role).toBe('user')
    expect(result.current.messages[1].role).toBe('assistant')
  })
})