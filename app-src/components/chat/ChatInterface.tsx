'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { MessageList } from './MessageList'
import { MessageInput } from './MessageInput'
import { useChat } from '@/lib/hooks/useChat'
import styles from './ChatInterface.module.css'

const models = [
  { id: 'gpt-4', name: 'GPT-4' },
  { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo' },
  { id: 'gpt-4o', name: 'GPT-4o' },
]

export function ChatInterface() {
  const [selectedModel, setSelectedModel] = useState('gpt-4')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  
  const {
    messages,
    isLoading,
    error,
    sendMessage,
    clearMessages,
    retry,
    stop
  } = useChat({
    model: selectedModel,
    onError: (error) => {
      console.error('Chat error:', error)
    }
  })
  
  const handleSendMessage = async (message: string) => {
    await sendMessage(message)
  }

  const handleClearChat = () => {
    if (window.confirm('Are you sure you want to clear all messages?')) {
      clearMessages()
    }
  }

  return (
    <div className={styles.container} data-testid="chat-interface">
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <button 
            className={styles.sidebarToggle}
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle sidebar"
          >
            ☰
          </button>
          <div className={styles.logo}>
            <span>🤖</span>
            <span>AI Chat</span>
          </div>
        </div>
        
        <div className={styles.headerCenter}>
          <select
            className={styles.modelSelector}
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            disabled={isLoading}
          >
            {models.map((model) => (
              <option key={model.id} value={model.id}>
                {model.name}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.headerRight}>
          {messages.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClearChat}
              disabled={isLoading}
            >
              Clear
            </Button>
          )}
          {isLoading && (
            <Button
              variant="ghost"
              size="sm"
              onClick={stop}
            >
              Stop
            </Button>
          )}
          <button aria-label="Settings" className={styles.iconButton}>⚙️</button>
          <button aria-label="Toggle theme" className={styles.iconButton}>🌙</button>
          <button aria-label="Profile" className={styles.iconButton}>👤</button>
        </div>
      </header>

      <div className={styles.main}>
        {/* Sidebar */}
        <aside className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : ''}`}>
          <div className={styles.sidebarContent}>
            <h3>Conversations</h3>
            <p className={styles.sidebarPlaceholder}>
              Coming soon...
            </p>
          </div>
        </aside>

        {/* Chat Area */}
        <main className={styles.chatArea}>
          <div className={styles.messagesContainer}>
            <MessageList messages={messages} />
          </div>

          {error && (
            <div className={styles.errorContainer}>
              <div className={styles.errorMessage}>
                <span>❌ {error}</span>
                <Button variant="ghost" size="sm" onClick={retry}>
                  Retry
                </Button>
              </div>
            </div>
          )}

          <div className={styles.inputContainer}>
            <MessageInput
              onSend={handleSendMessage}
              isLoading={isLoading}
              placeholder={`Message ${selectedModel}...`}
            />
          </div>
        </main>
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div 
          className={styles.sidebarOverlay}
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}
    </div>
  )
}