'use client'

import { AssistantRuntimeProvider, useLocalRuntime } from '@assistant-ui/react'
import { ChatInterface } from '@/components/chat/ChatInterface'

export default function ChatPage() {
  const runtime = useLocalRuntime({
    adapters: {
      speech: false, // Disable speech for now
    },
  })

  return (
    <AssistantRuntimeProvider runtime={runtime}>
      <ChatInterface />
    </AssistantRuntimeProvider>
  )
}