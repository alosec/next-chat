import { ChatMessage } from '@/lib/hooks/useChat'
import { ToolDisplay } from './ToolDisplay'
import { Card } from '@/components/ui/Card'
import styles from './MessageList.module.css'

interface MessageListProps {
  messages: ChatMessage[]
}

export function MessageList({ messages }: MessageListProps) {
  const formatTime = (timestamp: string | Date) => {
    const date = new Date(timestamp)
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  const renderMessage = (message: ChatMessage, index: number) => {
    const isUser = message.role === 'user'
    const isSystem = message.role === 'system'

    if (isSystem) {
      return (
        <div key={message.id || index} className={styles.systemMessage}>
          <Card variant="outlined" padding="sm">
            {message.content}
          </Card>
        </div>
      )
    }

    return (
      <div 
        key={message.id || index} 
        className={`${styles.messageContainer} ${isUser ? styles.userMessage : styles.assistantMessage}`}
      >
        <div className={styles.messageGroup}>
          <div className={styles.avatar}>
            {isUser ? '👤' : '🤖'}
          </div>
          
          <div className={styles.messageContent}>
            <div className={styles.messageBubble}>
              {message.content}
            </div>
            
            {message.createdAt && (
              <div className={styles.timestamp}>
                {formatTime(message.createdAt)}
              </div>
            )}
            
            {/* Render tool calls if they exist */}
            {message.toolInvocations && message.toolInvocations.length > 0 && (
              <div className={styles.toolCalls}>
                {message.toolInvocations.map((tool, toolIndex) => (
                  <ToolDisplay 
                    key={`${message.id}-tool-${toolIndex}`}
                    tool={{
                      name: tool.toolName,
                      input: tool.args,
                      result: tool.result,
                      status: tool.state === 'result' ? 'success' : tool.state === 'partial-call' ? 'pending' : 'error',
                      error: tool.state === 'error' ? 'Tool execution failed' : undefined,
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  if (messages.length === 0) {
    return (
      <div className={styles.emptyState}>
        <div className={styles.emptyContent}>
          <span className={styles.emptyIcon}>💬</span>
          <h3>Start a conversation</h3>
          <p>Ask me anything! I can help with calculations, web searches, and more.</p>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.messageList}>
      {messages.map((message, index) => renderMessage(message, index))}
    </div>
  )
}