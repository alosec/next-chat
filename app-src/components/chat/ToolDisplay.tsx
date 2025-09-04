import { useState } from 'react'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import styles from './ToolDisplay.module.css'

interface ToolDisplayProps {
  tool: {
    name: string
    input: unknown
    result?: unknown
    status: 'pending' | 'success' | 'error'
    error?: string
    executionTime?: number
  }
}

export function ToolDisplay({ tool }: ToolDisplayProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const { name, input, result, status, error, executionTime } = tool

  const getToolIcon = (toolName: string) => {
    switch (toolName) {
      case 'calculator':
        return '🔢'
      case 'webSearch':
        return '🔍'
      case 'codeRunner':
        return '💻'
      default:
        return '🔧'
    }
  }

  const getToolDisplayName = (toolName: string) => {
    switch (toolName) {
      case 'calculator':
        return 'Calculator'
      case 'webSearch':
        return 'Web Search'
      case 'codeRunner':
        return 'Code Runner'
      default:
        return toolName.charAt(0).toUpperCase() + toolName.slice(1)
    }
  }

  const formatInput = (data: unknown) => {
    if (typeof data === 'object') {
      return JSON.stringify(data, null, 2)
    }
    return String(data)
  }

  const formatResult = (data: unknown, toolName: string) => {
    if (data === null || data === undefined) return 'null'
    
    // Special formatting for specific tools
    if (toolName === 'calculator' && typeof data === 'object' && data !== null && 'result' in data) {
      const calcData = data as { result: unknown }
      return calcData.result !== undefined ? String(calcData.result) : JSON.stringify(data, null, 2)
    }
    
    if (toolName === 'webSearch' && typeof data === 'object' && data !== null && 'results' in data) {
      const searchData = data as { results: Array<{ title: string; snippet: string }> }
      return searchData.results.map((result, index: number) => 
        `${index + 1}. ${result.title}\n   ${result.snippet}`
      ).join('\n\n')
    }
    
    if (typeof data === 'object') {
      return JSON.stringify(data, null, 2)
    }
    return String(data)
  }

  const getStatusIcon = () => {
    switch (status) {
      case 'pending':
        return <span className={styles.spinner} />
      case 'success':
        return '✅'
      case 'error':
        return '❌'
      default:
        return null
    }
  }

  return (
    <Card 
      variant="outlined" 
      padding="none" 
      className={`${styles.toolCard} ${styles[status]}`}
    >
      <CardHeader className={styles.toolHeader}>
        <div className={styles.toolTitle}>
          <span className={styles.toolIcon}>{getToolIcon(name)}</span>
          <span>Agent used {getToolDisplayName(name)}</span>
          {getStatusIcon()}
        </div>
        {executionTime && (
          <span className={styles.executionTime}>{executionTime}ms</span>
        )}
      </CardHeader>

      <CardContent className={styles.toolContent}>
        {status === 'pending' && (
          <div className={styles.toolPending}>
            <span className={styles.spinner} />
            Executing tool...
          </div>
        )}

        {status === 'error' && error && (
          <div className={styles.toolError}>
            <strong>Error:</strong> {error}
          </div>
        )}

        {status === 'success' && result !== undefined && (
          <div className={styles.toolSuccess}>
            <div className={styles.resultPreview}>
              {formatResult(result, name)}
            </div>
            
            {(input || isExpanded) && (
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className={styles.expandButton}
                aria-expanded={isExpanded}
              >
                {isExpanded ? '▲ Hide details' : '▼ Show details'}
              </button>
            )}
            
            {isExpanded && input !== null && input !== undefined && (
              <div className={styles.toolDetails}>
                <div className={styles.inputSection}>
                  <strong>Input:</strong>
                  <pre className={styles.codeBlock}>
                    {formatInput(input)}
                  </pre>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}