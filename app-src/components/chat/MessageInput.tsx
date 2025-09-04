import { useState, useRef, KeyboardEvent } from 'react'
import { Button } from '@/components/ui/Button'
import styles from './MessageInput.module.css'

interface MessageInputProps {
  onSend: (message: string) => void
  isLoading?: boolean
  disabled?: boolean
  placeholder?: string
}

export function MessageInput({ 
  onSend, 
  isLoading = false, 
  disabled = false, 
  placeholder = "Type a message..." 
}: MessageInputProps) {
  const [message, setMessage] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const handleSend = () => {
    const trimmedMessage = message.trim()
    if (!trimmedMessage || isLoading || disabled) return
    
    onSend(trimmedMessage)
    setMessage('')
    
    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const textarea = e.target
    setMessage(textarea.value)
    
    // Auto-resize textarea
    textarea.style.height = 'auto'
    const scrollHeight = textarea.scrollHeight
    const maxHeight = 120 // Max height in pixels
    textarea.style.height = `${Math.min(scrollHeight, maxHeight)}px`
    
    // Show scrollbar if content exceeds max height
    textarea.style.overflowY = scrollHeight > maxHeight ? 'auto' : 'hidden'
  }

  const canSend = message.trim().length > 0 && !isLoading && !disabled

  return (
    <div className={styles.inputContainer}>
      <div className={styles.inputWrapper}>
        <textarea
          ref={textareaRef}
          value={message}
          onChange={handleTextareaChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled || isLoading}
          className={styles.textarea}
          rows={1}
          aria-label="Message input"
        />
        
        <div className={styles.inputActions}>
          <Button
            onClick={handleSend}
            disabled={!canSend}
            loading={isLoading}
            size="sm"
            variant="primary"
            aria-label="Send message"
          >
            {isLoading ? '⏳' : '➤'}
          </Button>
        </div>
      </div>
      
      <div className={styles.inputHint}>
        <span className={styles.shortcut}>
          Press <kbd>Enter</kbd> to send, <kbd>Shift + Enter</kbd> for new line
        </span>
      </div>
    </div>
  )
}