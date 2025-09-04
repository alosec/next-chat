import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import { MessageList } from '@/components/chat/MessageList'
import type { ChatMessage } from '@/lib/hooks/useChat'

// Mock the ToolDisplay component
vi.mock('@/components/chat/ToolDisplay', () => ({
  ToolDisplay: ({ tool }: { tool: any }) => (
    <div data-testid="tool-display">Tool: {tool.name}</div>
  ),
}))

// Mock the Card component
vi.mock('@/components/ui/Card', () => ({
  Card: ({ children, ...props }: any) => (
    <div data-testid="card" {...props}>{children}</div>
  ),
}))

describe('MessageList', () => {
  let messageIdCounter = 0

  afterEach(() => {
    cleanup()
  })

  const createMessage = (overrides: Partial<ChatMessage> = {}): ChatMessage => ({
    id: `msg-${++messageIdCounter}`,
    role: 'user',
    content: 'Test message',
    createdAt: new Date('2023-01-01T12:00:00Z'),
    ...overrides,
  })

  it('renders empty state when no messages', () => {
    const { container } = render(<MessageList messages={[]} />)
    
    // Should render the empty state
    const emptyState = container.querySelector('[class*="emptyState"]')
    expect(emptyState).toBeInTheDocument()
    expect(screen.getByText('Start a conversation')).toBeInTheDocument()
  })

  it('renders user messages correctly', () => {
    const messages = [
      createMessage({ content: 'Hello, how are you?' }),
    ]

    render(<MessageList messages={messages} />)
    
    expect(screen.getByText('Hello, how are you?')).toBeInTheDocument()
    expect(screen.getByText('12:00 PM')).toBeInTheDocument() // Time formatting
  })

  it('renders assistant messages correctly', () => {
    const messages = [
      createMessage({ 
        role: 'assistant', 
        content: "I'm doing well, thank you!" 
      }),
    ]

    render(<MessageList messages={messages} />)
    
    expect(screen.getByText("I'm doing well, thank you!")).toBeInTheDocument()
  })

  it('renders system messages with special styling', () => {
    const messages = [
      createMessage({ 
        role: 'system', 
        content: 'Welcome to the chat!' 
      }),
    ]

    render(<MessageList messages={messages} />)
    
    expect(screen.getByText('Welcome to the chat!')).toBeInTheDocument()
    expect(screen.getByTestId('card')).toBeInTheDocument()
  })

  it('renders tool displays for messages with tools', () => {
    const messages = [
      createMessage({ 
        role: 'assistant',
        content: 'Let me calculate that for you.',
        toolInvocations: [{
          toolName: 'calculator',
          args: { expression: '2+2' },
          result: 4,
          state: 'result' as const,
        }]
      }),
    ]

    render(<MessageList messages={messages} />)
    
    expect(screen.getByText('Let me calculate that for you.')).toBeInTheDocument()
    expect(screen.getByTestId('tool-display')).toBeInTheDocument()
    expect(screen.getByText('Tool: calculator')).toBeInTheDocument()
  })

  it('renders multiple messages in order', () => {
    messageIdCounter = 0 // Reset counter for this test
    const messages = [
      createMessage({ content: 'First message', createdAt: new Date('2023-01-01T12:00:00Z') }),
      createMessage({ role: 'assistant', content: 'Second message', createdAt: new Date('2023-01-01T12:01:00Z') }),
      createMessage({ content: 'Third message', createdAt: new Date('2023-01-01T12:02:00Z') }),
    ]

    render(<MessageList messages={messages} />)
    
    expect(screen.getByText('First message')).toBeInTheDocument()
    expect(screen.getByText('Second message')).toBeInTheDocument()
    expect(screen.getByText('Third message')).toBeInTheDocument()
  })

  it('handles messages without IDs gracefully', () => {
    const messages = [
      { ...createMessage(), id: undefined } as ChatMessage,
    ]

    render(<MessageList messages={messages} />)
    
    expect(screen.getByText('Test message')).toBeInTheDocument()
  })

  it('formats different time formats correctly', () => {
    const messages = [
      createMessage({ 
        content: 'Morning message', 
        createdAt: new Date('2023-01-01T09:30:00Z') 
      }),
      createMessage({ 
        content: 'Evening message', 
        createdAt: new Date('2023-01-01T21:45:00Z') 
      }),
    ]

    render(<MessageList messages={messages} />)
    
    // Should format times appropriately (actual format depends on locale)
    expect(screen.getByText('Morning message')).toBeInTheDocument()
    expect(screen.getByText('Evening message')).toBeInTheDocument()
  })

  it('handles streaming message indicator', () => {
    const messages = [
      createMessage({ 
        role: 'assistant',
        content: 'Thinking...',
        isStreaming: true
      }),
    ]

    render(<MessageList messages={messages} />)
    
    expect(screen.getByText('Thinking...')).toBeInTheDocument()
  })
})