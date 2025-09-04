'use client'

import { useState } from 'react'
import { 
  ThreadPrimitive, 
  ComposerPrimitive, 
  useAssistantRuntime,
  useThread,
  useThreadComposer
} from '@assistant-ui/react'
import styles from './ChatInterface.module.css'
import { ToolDisplay } from './ToolDisplay'

const models = [
  { id: 'gpt-4', name: 'GPT-4' },
  { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo' },
  { id: 'gpt-4o', name: 'GPT-4o' },
]

export function ChatInterface() {
  const [selectedModel, setSelectedModel] = useState('gpt-4')
  const runtime = useAssistantRuntime()
  
  return (
    <div className={styles.container} data-testid="chat-interface">
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.logo}>
          <span>🤖</span>
          <span>AI Chat</span>
        </div>
        <div className={styles.controls}>
          <select
            className={styles.modelSelector}
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
          >
            {models.map((model) => (
              <option key={model.id} value={model.id}>
                {model.name}
              </option>
            ))}
          </select>
          <button aria-label="Settings">⚙️</button>
          <button aria-label="Toggle theme">🌙</button>
          <button aria-label="Profile">👤</button>
        </div>
      </header>

      <div className={styles.main}>
        {/* Sidebar */}
        <aside className={styles.sidebar}>
          <div style={{ padding: 'var(--spacing-md)' }}>
            <h3>Conversations</h3>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>
              Coming soon...
            </p>
          </div>
        </aside>

        {/* Chat Area */}
        <main className={styles.chatArea}>
          <ThreadPrimitive.Root>
            <div className={styles.messagesContainer}>
              <ThreadPrimitive.Viewport>
                <ThreadPrimitive.Messages />
              </ThreadPrimitive.Viewport>
            </div>

            {/* Composer */}
            <div className={styles.composerContainer}>
              <ComposerPrimitive.Root className={styles.composer}>
                <ComposerPrimitive.Input 
                  className={styles.messageInput}
                  placeholder="Type a message..."
                />
                <ComposerPrimitive.Send 
                  className={styles.sendButton}
                >
                  Send
                </ComposerPrimitive.Send>
              </ComposerPrimitive.Root>
            </div>
          </ThreadPrimitive.Root>
        </main>
      </div>
    </div>
  )
}