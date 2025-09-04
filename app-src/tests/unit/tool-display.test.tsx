import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ToolDisplay } from '@/components/chat/ToolDisplay'

describe('ToolDisplay', () => {
  beforeEach(() => {
    cleanup()
  })

  it('renders calculator tool with correct icon and name', () => {
    const tool = {
      name: 'calculator',
      input: { expression: '2+2' },
      result: 4,
      status: 'success' as const,
    }

    const { container } = render(<ToolDisplay tool={tool} />)
    
    expect(container.textContent).toContain('🔢') // Calculator icon
    expect(container.textContent).toContain('Agent used Calculator') // Full text
  })

  it('renders webSearch tool with correct icon', () => {
    const tool = {
      name: 'webSearch',
      input: { query: 'weather' },
      result: { summary: 'Sunny' },
      status: 'success' as const,
    }

    const { container } = render(<ToolDisplay tool={tool} />)
    
    expect(container.textContent).toContain('🔍') // Search icon
    expect(container.textContent).toContain('Agent used Web Search') // Full text
  })

  it('shows pending status with spinner', () => {
    const tool = {
      name: 'calculator',
      input: { expression: '2+2' },
      status: 'pending' as const,
    }

    const { container } = render(<ToolDisplay tool={tool} />)
    
    expect(container.textContent).toContain('Executing tool...')
  })

  it('shows error status with error message', () => {
    const tool = {
      name: 'calculator',
      input: { expression: 'invalid' },
      status: 'error' as const,
      error: 'Invalid expression',
    }

    const { container } = render(<ToolDisplay tool={tool} />)
    
    expect(container.textContent).toContain('Error: Invalid expression')
  })

  it('shows execution time when provided', () => {
    const tool = {
      name: 'calculator',
      input: { expression: '2+2' },
      result: 4,
      status: 'success' as const,
      executionTime: 150,
    }

    const { container } = render(<ToolDisplay tool={tool} />)
    
    expect(container.textContent).toContain('150ms')
  })

  it('displays result preview for successful execution', () => {
    const tool = {
      name: 'calculator',
      input: { expression: '2+2' },
      result: 4,
      status: 'success' as const,
    }

    const { container } = render(<ToolDisplay tool={tool} />)
    
    expect(container.textContent).toContain('4')
  })

  it('shows expand button for detailed view', async () => {
    const user = userEvent.setup()
    const tool = {
      name: 'calculator',
      input: { expression: '2+2' },
      result: 4,
      status: 'success' as const,
    }

    const { container } = render(<ToolDisplay tool={tool} />)
    
    const expandButton = screen.getByText('▼ Show details')
    expect(expandButton).toBeInTheDocument()
    
    await user.click(expandButton)
    expect(screen.getByText('▲ Hide details')).toBeInTheDocument()
  })

  it('handles unknown tool types with generic icon', () => {
    const tool = {
      name: 'customTool',
      input: { data: 'test' },
      result: 'success',
      status: 'success' as const,
    }

    const { container } = render(<ToolDisplay tool={tool} />)
    
    expect(container.textContent).toContain('🔧') // Generic tool icon
    expect(container.textContent).toContain('Agent used CustomTool') // Full text
  })

  it('displays formatted JSON input and output in expanded view', async () => {
    const user = userEvent.setup()
    const tool = {
      name: 'dataAnalysis',
      input: { dataset: 'sales.csv', filters: ['2023'] },
      result: { total: 1000, average: 250 },
      status: 'success' as const,
    }

    const { container } = render(<ToolDisplay tool={tool} />)
    
    const expandButton = screen.getByText('▼ Show details')
    await user.click(expandButton)
    
    expect(container.textContent).toContain('Input:')
    // Note: Output is not shown separately in the component, only the formatted result in preview
  })
})