import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ToolDisplay } from '@/components/chat/ToolDisplay'

describe('ToolDisplay', () => {
  it('should render tool execution with name and result', () => {
    const toolData = {
      name: 'calculator',
      input: { expression: '2+2' },
      result: 4,
      status: 'success',
    }

    render(<ToolDisplay tool={toolData} />)
    
    expect(screen.getByText(/Agent used calculator/)).toBeInTheDocument()
    expect(screen.getByText(/Result:/)).toBeInTheDocument()
    expect(screen.getByText('4')).toBeInTheDocument()
  })

  it('should handle different tool types', () => {
    const webSearchTool = {
      name: 'webSearch',
      input: { query: 'weather today' },
      result: { summary: 'Sunny, 75°F' },
      status: 'success',
    }

    render(<ToolDisplay tool={webSearchTool} />)
    
    expect(screen.getByText(/Agent used webSearch/)).toBeInTheDocument()
    expect(screen.getByText(/Sunny, 75°F/)).toBeInTheDocument()
  })

  it('should show loading state for pending tools', () => {
    const pendingTool = {
      name: 'calculator',
      input: { expression: '2+2' },
      result: null,
      status: 'pending',
    }

    render(<ToolDisplay tool={pendingTool} />)
    
    expect(screen.getByText(/Agent used calculator/)).toBeInTheDocument()
    expect(screen.getByText(/Processing.../)).toBeInTheDocument()
  })

  it('should handle tool errors', () => {
    const errorTool = {
      name: 'calculator',
      input: { expression: 'invalid' },
      result: null,
      status: 'error',
      error: 'Invalid expression',
    }

    render(<ToolDisplay tool={errorTool} />)
    
    expect(screen.getByText(/Agent used calculator/)).toBeInTheDocument()
    expect(screen.getByText(/Error:/)).toBeInTheDocument()
    expect(screen.getByText(/Invalid expression/)).toBeInTheDocument()
  })

  it('should format complex results', () => {
    const complexTool = {
      name: 'dataAnalysis',
      input: { dataset: 'sales.csv' },
      result: {
        total: 1000,
        average: 250,
        trends: ['increasing', 'seasonal'],
      },
      status: 'success',
    }

    render(<ToolDisplay tool={complexTool} />)
    
    expect(screen.getByText(/Agent used dataAnalysis/)).toBeInTheDocument()
    expect(screen.getByText(/total.*1000/)).toBeInTheDocument()
  })

  it('should be accessible', () => {
    const toolData = {
      name: 'calculator',
      input: { expression: '2+2' },
      result: 4,
      status: 'success',
    }

    render(<ToolDisplay tool={toolData} />)
    
    const toolCard = screen.getByRole('article', { name: /tool execution/i })
    expect(toolCard).toBeInTheDocument()
    expect(toolCard).toHaveAttribute('aria-label', expect.stringContaining('calculator'))
  })

  it('should handle missing tool data gracefully', () => {
    const incompleteTool = {
      name: 'unknown',
      input: {},
      result: undefined,
      status: 'unknown',
    }

    render(<ToolDisplay tool={incompleteTool} />)
    
    expect(screen.getByText(/Agent used unknown/)).toBeInTheDocument()
  })

  it('should show appropriate icons for different tool types', () => {
    const calculatorTool = {
      name: 'calculator',
      input: {},
      result: 42,
      status: 'success',
    }

    render(<ToolDisplay tool={calculatorTool} />)
    
    expect(screen.getByText('🔧')).toBeInTheDocument() // Generic tool icon
  })

  it('should handle tool execution time', () => {
    const timedTool = {
      name: 'calculator',
      input: { expression: '2+2' },
      result: 4,
      status: 'success',
      executionTime: 150,
    }

    render(<ToolDisplay tool={timedTool} />)
    
    expect(screen.getByText(/150ms/)).toBeInTheDocument()
  })
})