import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ChatInterface } from '@/components/chat/ChatInterface'

// Mock @assistant-ui/react
vi.mock('@assistant-ui/react', () => ({
  ThreadPrimitive: {
    Root: ({ children }: { children: React.ReactNode }) => <div data-testid="thread-root">{children}</div>,
    Viewport: ({ children }: { children: React.ReactNode }) => <div data-testid="thread-viewport">{children}</div>,
    Messages: () => <div data-testid="thread-messages">Messages</div>,
  },
  ComposerPrimitive: {
    Root: ({ children, className }: { children: React.ReactNode; className?: string }) => (
      <div data-testid="composer-root" className={className}>{children}</div>
    ),
    Input: ({ className, placeholder, ...props }: any) => (
      <input data-testid="message-input" className={className} placeholder={placeholder} {...props} />
    ),
    Send: ({ children, className, ...props }: any) => (
      <button data-testid="send-button" className={className} {...props}>{children}</button>
    ),
  },
  useAssistantRuntime: vi.fn(() => ({
    messages: [],
    isRunning: false,
    append: vi.fn(),
  })),
  useThread: vi.fn(() => ({
    messages: [],
    isRunning: false,
  })),
  useThreadComposer: vi.fn(() => ({
    value: '',
    setValue: vi.fn(),
    send: vi.fn(),
  })),
}))

describe('ChatInterface', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should render chat interface', () => {
    render(<ChatInterface />)
    
    expect(screen.getByTestId('chat-interface')).toBeInTheDocument()
    expect(screen.getByTestId('thread-root')).toBeInTheDocument()
    expect(screen.getByTestId('thread-viewport')).toBeInTheDocument() 
    expect(screen.getByTestId('thread-messages')).toBeInTheDocument()
    expect(screen.getByTestId('composer-root')).toBeInTheDocument()
    expect(screen.getByTestId('message-input')).toBeInTheDocument()
    expect(screen.getByTestId('send-button')).toBeInTheDocument()
  })

  it('should display model selector', () => {
    render(<ChatInterface />)
    
    const modelSelector = screen.getByRole('combobox')
    expect(modelSelector).toBeInTheDocument()
    expect(modelSelector).toHaveValue('gpt-4')
  })

  it('should handle model selection', async () => {
    const user = userEvent.setup()
    render(<ChatInterface />)
    
    const modelSelector = screen.getByRole('combobox')
    await user.selectOptions(modelSelector, 'gpt-3.5-turbo')
    
    expect(modelSelector).toHaveValue('gpt-3.5-turbo')
  })

  it('should render header with logo and controls', () => {
    render(<ChatInterface />)
    
    expect(screen.getByText('AI Chat')).toBeInTheDocument()
    expect(screen.getByText('🤖')).toBeInTheDocument()
    expect(screen.getByLabelText('Settings')).toBeInTheDocument()
    expect(screen.getByLabelText('Toggle theme')).toBeInTheDocument()
    expect(screen.getByLabelText('Profile')).toBeInTheDocument()
  })

  it('should render sidebar', () => {
    render(<ChatInterface />)
    
    expect(screen.getByText('Conversations')).toBeInTheDocument()
    expect(screen.getByText('Coming soon...')).toBeInTheDocument()
  })

  it('should render message input with placeholder', () => {
    render(<ChatInterface />)
    
    const input = screen.getByPlaceholderText('Type a message...')
    expect(input).toBeInTheDocument()
  })

  it('should render send button', () => {
    render(<ChatInterface />)
    
    const sendButton = screen.getByRole('button', { name: 'Send' })
    expect(sendButton).toBeInTheDocument()
  })

  it('should be accessible', () => {
    render(<ChatInterface />)
    
    const input = screen.getByTestId('message-input')
    const sendButton = screen.getByTestId('send-button')
    const modelSelector = screen.getByRole('combobox')
    
    expect(input).toBeInTheDocument()
    expect(sendButton).toBeInTheDocument()
    expect(modelSelector).toBeInTheDocument()
    
    // Check ARIA labels
    expect(screen.getByLabelText('Settings')).toBeInTheDocument()
    expect(screen.getByLabelText('Toggle theme')).toBeInTheDocument()
    expect(screen.getByLabelText('Profile')).toBeInTheDocument()
  })

  it('should use assistant runtime', () => {
    render(<ChatInterface />)
    
    // Component should render successfully with useAssistantRuntime
    expect(screen.getByTestId('chat-interface')).toBeInTheDocument()
  })
})