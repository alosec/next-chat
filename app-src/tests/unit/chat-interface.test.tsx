import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ChatInterface } from '@/components/chat/ChatInterface'

// Mock the useChat hook
vi.mock('@/lib/hooks/useChat', () => ({
  useChat: vi.fn(() => ({
    messages: [],
    isLoading: false,
    error: null,
    sendMessage: vi.fn(),
    clearMessages: vi.fn(),
    retry: vi.fn(),
    stop: vi.fn(),
  })),
}))

// Mock child components
vi.mock('@/components/chat/MessageList', () => ({
  MessageList: ({ messages }: { messages: any[] }) => (
    <div data-testid="message-list">
      {messages.length} messages
    </div>
  ),
}))

vi.mock('@/components/chat/MessageInput', () => ({
  MessageInput: ({ onSend }: { onSend: (message: string) => void }) => (
    <div data-testid="message-input">
      <input data-testid="input-field" />
      <button 
        data-testid="send-button" 
        onClick={() => onSend('test message')}
      >
        Send
      </button>
    </div>
  ),
}))

vi.mock('@/components/ui/Button', () => ({
  Button: ({ children, onClick, ...props }: any) => (
    <button onClick={onClick} {...props}>
      {children}
    </button>
  ),
}))

describe('ChatInterface', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should render chat interface', () => {
    render(<ChatInterface />)
    
    expect(screen.getByTestId('chat-interface')).toBeInTheDocument()
  })

  it('should display model selector', () => {
    render(<ChatInterface />)
    
    const modelSelector = screen.getByRole('combobox')
    expect(modelSelector).toBeInTheDocument()
    
    // Check for GPT-4 option
    expect(screen.getByDisplayValue('GPT-4')).toBeInTheDocument()
  })

  it('should render message list', () => {
    render(<ChatInterface />)
    
    expect(screen.getByTestId('message-list')).toBeInTheDocument()
  })

  it('should render message input', () => {
    render(<ChatInterface />)
    
    expect(screen.getByTestId('message-input')).toBeInTheDocument()
  })

  it('should have sidebar toggle', () => {
    render(<ChatInterface />)
    
    const sidebarToggle = screen.getByLabelText('Toggle sidebar')
    expect(sidebarToggle).toBeInTheDocument()
  })

  it('should have clear chat button', () => {
    render(<ChatInterface />)
    
    const clearButton = screen.getByText('Clear Chat')
    expect(clearButton).toBeInTheDocument()
  })

  it('should show loading state', async () => {
    const mockUseChat = vi.mocked(require('@/lib/hooks/useChat').useChat)
    mockUseChat.mockReturnValue({
      messages: [],
      isLoading: true,
      error: null,
      sendMessage: vi.fn(),
      clearMessages: vi.fn(),
      retry: vi.fn(),
      stop: vi.fn(),
    })

    render(<ChatInterface />)
    
    expect(screen.getByText('Stop')).toBeInTheDocument()
  })

  it('should handle model change', async () => {
    const user = userEvent.setup()
    render(<ChatInterface />)
    
    const modelSelector = screen.getByRole('combobox')
    await user.selectOptions(modelSelector, 'gpt-3.5-turbo')
    
    expect(modelSelector).toHaveValue('gpt-3.5-turbo')
  })

  it('should handle clear chat with confirmation', async () => {
    const user = userEvent.setup()
    const mockClearMessages = vi.fn()
    const mockUseChat = vi.mocked(require('@/lib/hooks/useChat').useChat)
    
    mockUseChat.mockReturnValue({
      messages: [{ id: '1', role: 'user', content: 'test', createdAt: new Date() }],
      isLoading: false,
      error: null,
      sendMessage: vi.fn(),
      clearMessages: mockClearMessages,
      retry: vi.fn(),
      stop: vi.fn(),
    })

    // Mock window.confirm
    vi.stubGlobal('confirm', vi.fn(() => true))

    render(<ChatInterface />)
    
    const clearButton = screen.getByText('Clear Chat')
    await user.click(clearButton)
    
    expect(window.confirm).toHaveBeenCalledWith('Are you sure you want to clear all messages?')
    expect(mockClearMessages).toHaveBeenCalled()
  })
})