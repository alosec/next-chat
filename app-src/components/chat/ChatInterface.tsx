'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/Button'
import { MessageList } from './MessageList'
import { MessageInput } from './MessageInput'
import { useChat } from '@/lib/hooks/useChat'
import { availableModels, getAvailableModelsWithStatus, type ProviderModel } from '@/lib/ai/providers'
import styles from './ChatInterface.module.css'

export function ChatInterface() {
  const [selectedModel, setSelectedModel] = useState('gpt-4')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [models, setModels] = useState<ProviderModel[]>(availableModels)
  const [isLoadingModels, setIsLoadingModels] = useState(true)
  
  // Load model availability on component mount
  useEffect(() => {
    const loadModels = async () => {
      try {
        const modelsWithStatus = await getAvailableModelsWithStatus()
        setModels(modelsWithStatus)
      } catch (error) {
        console.error('Failed to load model status:', error)
        // Use default models if loading fails
        setModels(availableModels.map(model => ({ ...model, available: false })))
      } finally {
        setIsLoadingModels(false)
      }
    }
    
    loadModels()
  }, [])
  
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
            disabled={isLoading || isLoadingModels}
            title={isLoadingModels ? 'Loading models...' : 'Select AI model'}
          >
            {isLoadingModels ? (
              <option value="">Loading models...</option>
            ) : (
              <>
                {/* Group OpenAI models */}
                <optgroup label="OpenAI">
                  {models
                    .filter(model => model.provider === 'openai')
                    .map((model) => (
                      <option 
                        key={model.id} 
                        value={model.id}
                        disabled={model.available === false}
                        title={model.available === false ? 'Model not available - check API key configuration' : model.description}
                      >
                        {model.name} {model.available === false ? '(unavailable)' : ''}
                      </option>
                    ))}
                </optgroup>
                
                {/* Group Claude API models */}
                <optgroup label="Claude Code">
                  {models
                    .filter(model => model.provider === 'claude-api')
                    .map((model) => (
                      <option 
                        key={model.id} 
                        value={model.id}
                        disabled={model.available === false}
                        title={model.available === false ? 'Claude API not available - ensure claude-api server is running' : model.description}
                      >
                        {model.name} {model.available === false ? '(unavailable)' : ''}
                      </option>
                    ))}
                </optgroup>
              </>
            )}
          </select>
          
          {/* Provider indicator */}
          <div className={styles.providerIndicator}>
            {selectedModel.startsWith('claude-code-') ? (
              <span className={styles.claudeIndicator} title="Using Claude Code via local API">
                🔗 Claude Code
              </span>
            ) : (
              <span className={styles.openaiIndicator} title="Using OpenAI API">
                ⚡ OpenAI
              </span>
            )}
          </div>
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