import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ChatInterface } from '@/components/chat/ChatInterface'
import { useChat } from '@/lib/hooks/useChat'

// Mock the useChat hook
const mockSendMessage = vi.fn()
const mockClearMessages = vi.fn()
const mockRetry = vi.fn()
const mockStop = vi.fn()
const mockSetInput = vi.fn()

vi.mock('@/lib/hooks/useChat', () => ({
  useChat: vi.fn(() => ({
    messages: [],
    input: '',
    isLoading: false,
    error: null,
    sendMessage: mockSendMessage,
    clearMessages: mockClearMessages,
    retry: mockRetry,
    stop: mockStop,
    setInput: mockSetInput,
  })),
}))

// Mock child components with simpler implementations
vi.mock('@/components/chat/MessageList', () => ({
  MessageList: ({ messages }: { messages: any[] }) => (
    <div data-testid="message-list">
      Messages: {messages.length}
    </div>
  ),
}))

vi.mock('@/components/chat/MessageInput', () => ({
  MessageInput: ({ onSend, isLoading }: { onSend: (msg: string) => void, isLoading: boolean }) => (
    <div data-testid="message-input">
      <button 
        data-testid="send-button" 
        disabled={isLoading}
        onClick={() => onSend('test message')}
      >
        Send
      </button>
    </div>
  ),
}))

vi.mock('@/components/ui/Button', () => ({
  Button: ({ children, onClick, disabled, ...props }: any) => (
    <button onClick={onClick} disabled={disabled} {...props}>
      {children}
    </button>
  ),
}))

describe('ChatInterface', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    cleanup()
  })

  it('renders the main chat interface', () => {
    render(<ChatInterface />)
    
    expect(screen.getByTestId('chat-interface')).toBeInTheDocument()
    expect(screen.getByText('🤖')).toBeInTheDocument()
    expect(screen.getByText('AI Chat')).toBeInTheDocument()
  })

  it('displays model selector with options', () => {
    const { container } = render(<ChatInterface />)
    
    const modelSelector = container.querySelector('select')
    expect(modelSelector).toHaveValue('gpt-4')
    expect(container.textContent).toContain('GPT-4')
    expect(container.textContent).toContain('GPT-3.5 Turbo')
  })

  it('changes model when user selects different option', async () => {
    const user = userEvent.setup()
    const { container } = render(<ChatInterface />)
    
    const modelSelector = container.querySelector('select')!
    await user.selectOptions(modelSelector, 'gpt-3.5-turbo')
    
    expect(modelSelector).toHaveValue('gpt-3.5-turbo')
  })

  it('displays message list and input components', () => {
    render(<ChatInterface />)
    
    expect(screen.getByTestId('message-list')).toBeInTheDocument()
    expect(screen.getByTestId('message-input')).toBeInTheDocument()
  })

  it('shows clear button when messages exist', () => {
    vi.mocked(useChat).mockReturnValue({
      messages: [{ id: '1', role: 'user', content: 'Hello', createdAt: new Date() }],
      input: '',
      isLoading: false,
      error: null,
      sendMessage: mockSendMessage,
      clearMessages: mockClearMessages,
      retry: mockRetry,
      stop: mockStop,
      setInput: mockSetInput,
    })

    render(<ChatInterface />)
    
    expect(screen.getByText('Clear')).toBeInTheDocument()
  })

  it('shows stop button when loading', () => {
    vi.mocked(useChat).mockReturnValue({
      messages: [],
      input: '',
      isLoading: true,
      error: null,
      sendMessage: mockSendMessage,
      clearMessages: mockClearMessages,
      retry: mockRetry,
      stop: mockStop,
      setInput: mockSetInput,
    })

    render(<ChatInterface />)
    
    expect(screen.getByText('Stop')).toBeInTheDocument()
  })

  it('calls clearMessages after user confirms', async () => {
    const user = userEvent.setup()
    vi.mocked(useChat).mockReturnValue({
      messages: [{ id: '1', role: 'user', content: 'Hello', createdAt: new Date() }],
      input: '',
      isLoading: false,
      error: null,
      sendMessage: mockSendMessage,
      clearMessages: mockClearMessages,
      retry: mockRetry,
      stop: mockStop,
      setInput: mockSetInput,
    })
    
    vi.stubGlobal('confirm', vi.fn(() => true))
    render(<ChatInterface />)
    
    const clearButton = screen.getByText('Clear')
    await user.click(clearButton)
    
    expect(mockClearMessages).toHaveBeenCalled()
  })

  it('does not clear messages when user cancels', async () => {
    const user = userEvent.setup()
    vi.mocked(useChat).mockReturnValue({
      messages: [{ id: '1', role: 'user', content: 'Hello', createdAt: new Date() }],
      input: '',
      isLoading: false,
      error: null,
      sendMessage: mockSendMessage,
      clearMessages: mockClearMessages,
      retry: mockRetry,
      stop: mockStop,
      setInput: mockSetInput,
    })
    
    vi.stubGlobal('confirm', vi.fn(() => false))
    render(<ChatInterface />)
    
    const clearButton = screen.getByText('Clear')
    await user.click(clearButton)
    
    expect(mockClearMessages).not.toHaveBeenCalled()
  })

  it('toggles sidebar visibility', async () => {
    const user = userEvent.setup()
    render(<ChatInterface />)
    
    const sidebarToggle = screen.getByLabelText('Toggle sidebar')
    
    // Should be able to click sidebar toggle
    await user.click(sidebarToggle)
    
    // Should show overlay when sidebar is open on mobile
    expect(document.querySelector('[class*="sidebarOverlay"]')).toBeInTheDocument()
  })
})