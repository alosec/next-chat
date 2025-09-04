import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MessageInput } from '@/components/chat/MessageInput'

// Mock the Button component  
vi.mock('@/components/ui/Button', () => ({
  Button: ({ children, onClick, disabled, loading, ...props }: any) => (
    <button 
      onClick={onClick} 
      disabled={disabled || loading} 
      data-loading={loading} 
      {...props}
    >
      {loading ? '⏳' : children}
    </button>
  ),
}))

describe('MessageInput', () => {
  const mockOnSend = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    cleanup()
  })

  it('renders with default placeholder', () => {
    render(<MessageInput onSend={mockOnSend} />)
    
    expect(screen.getByPlaceholderText('Type a message...')).toBeInTheDocument()
    expect(screen.getByRole('button')).toBeInTheDocument()
  })

  it('renders with custom placeholder', () => {
    render(<MessageInput onSend={mockOnSend} placeholder="Ask me anything..." />)
    
    expect(screen.getByPlaceholderText('Ask me anything...')).toBeInTheDocument()
  })

  it('calls onSend when user types and clicks send', async () => {
    const user = userEvent.setup()
    const { container } = render(<MessageInput onSend={mockOnSend} />)
    
    const textarea = container.querySelector('textarea')!
    const sendButton = container.querySelector('button')!
    
    await user.type(textarea, 'Hello, world!')
    await user.click(sendButton)
    
    expect(mockOnSend).toHaveBeenCalledWith('Hello, world!')
  })

  it('calls onSend when user presses Enter', async () => {
    const user = userEvent.setup()
    const { container } = render(<MessageInput onSend={mockOnSend} />)
    
    const textarea = container.querySelector('textarea')!
    
    await user.type(textarea, 'Hello, world!')
    await user.keyboard('{Enter}')
    
    expect(mockOnSend).toHaveBeenCalledWith('Hello, world!')
  })

  it('clears input after sending message', async () => {
    const user = userEvent.setup()
    const { container } = render(<MessageInput onSend={mockOnSend} />)
    
    const textarea = container.querySelector('textarea')! as HTMLTextAreaElement
    const sendButton = container.querySelector('button')!
    
    await user.type(textarea, 'Test message')
    expect(textarea.value).toBe('Test message')
    
    await user.click(sendButton)
    expect(textarea.value).toBe('')
  })

  it('trims whitespace from messages', async () => {
    const user = userEvent.setup()
    const { container } = render(<MessageInput onSend={mockOnSend} />)
    
    const textarea = container.querySelector('textarea')!
    const sendButton = container.querySelector('button')!
    
    await user.type(textarea, '  Hello world  ')
    await user.click(sendButton)
    
    expect(mockOnSend).toHaveBeenCalledWith('Hello world')
  })

  it('does not send empty messages', async () => {
    const user = userEvent.setup()
    const { container } = render(<MessageInput onSend={mockOnSend} />)
    
    const sendButton = container.querySelector('button')!
    
    // Try to send empty message
    await user.click(sendButton)
    expect(mockOnSend).not.toHaveBeenCalled()
  })

  it('disables input when loading', () => {
    const { container } = render(<MessageInput onSend={mockOnSend} isLoading={true} />)
    
    const textarea = container.querySelector('textarea')!
    const sendButton = container.querySelector('button')!
    
    expect(textarea).toBeDisabled()
    expect(sendButton).toBeDisabled()
  })

  it('disables input when disabled prop is true', () => {
    const { container } = render(<MessageInput onSend={mockOnSend} disabled={true} />)
    
    const textarea = container.querySelector('textarea')!
    const sendButton = container.querySelector('button')!
    
    expect(textarea).toBeDisabled()
    expect(sendButton).toBeDisabled()
  })

  it('shows loading emoji when sending', () => {
    const { container } = render(<MessageInput onSend={mockOnSend} isLoading={true} />)
    
    expect(container.textContent).toContain('⏳')
  })
})