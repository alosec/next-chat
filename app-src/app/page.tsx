'use client'

import { redirect } from 'next/navigation'
import { useEffect } from 'react'

export default function Home() {
  useEffect(() => {
    // Redirect to chat page
    window.location.href = '/chat'
  }, [])

  return (
    <div style={{ 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center', 
      height: '100vh',
      color: 'var(--color-text-secondary)' 
    }}>
      <p>Redirecting to chat...</p>
    </div>
  )
}