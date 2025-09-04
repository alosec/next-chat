import styles from './ToolDisplay.module.css'

interface ToolDisplayProps {
  tool: {
    name: string
    input: any
    result?: any
    status: 'pending' | 'success' | 'error'
    error?: string
    executionTime?: number
  }
}

export function ToolDisplay({ tool }: ToolDisplayProps) {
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

  const formatResult = (data: any) => {
    if (data === null || data === undefined) return 'null'
    if (typeof data === 'object') {
      return JSON.stringify(data, null, 2)
    }
    return String(data)
  }

  return (
    <article
      className={`${styles.toolCard} ${
        status === 'error' ? styles.toolError : styles.toolSuccess
      }`}
      role="article"
      aria-label={`Tool execution: ${name}`}
    >
      <div className={styles.toolHeader}>
        <span className={styles.toolIcon}>{getToolIcon(name)}</span>
        <span>Agent used {name}</span>
      </div>

      {status === 'pending' && (
        <div className={styles.toolPending}>Processing...</div>
      )}

      {status === 'error' && error && (
        <div className={styles.toolResult}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {status === 'success' && result !== undefined && (
        <div className={styles.toolResult}>
          <strong>Result:</strong> {formatResult(result)}
        </div>
      )}

      {executionTime && (
        <div className={styles.toolTime}>{executionTime}ms</div>
      )}
    </article>
  )
}