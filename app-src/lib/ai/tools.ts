import { tool } from 'ai'
import { z } from 'zod'

export const calculator = tool({
  description: 'Perform mathematical calculations. Can handle basic arithmetic, algebraic expressions, and mathematical functions.',
  parameters: z.object({
    expression: z.string().describe('The mathematical expression to evaluate (e.g., "2+2", "sqrt(16)", "sin(30)")'),
  }),
  execute: async ({ expression }) => {
    try {
      // Simple mathematical expression evaluator
      // In a real app, you'd use a safer math parser like math.js
      const sanitized = expression.replace(/[^0-9+\-*/().\s]/g, '')
      if (!sanitized) {
        throw new Error('Invalid expression')
      }
      
      // Basic evaluation (unsafe - use math.js in production)
      const result = Function(`"use strict"; return (${sanitized})`)()
      
      if (typeof result !== 'number' || !isFinite(result)) {
        throw new Error('Invalid result')
      }
      
      return {
        result,
        expression: sanitized,
      }
    } catch (error) {
      return {
        error: `Could not calculate: ${error}`,
        expression,
      }
    }
  },
})

export const webSearch = tool({
  description: 'Search the web for current information. Use this when you need up-to-date information.',
  parameters: z.object({
    query: z.string().describe('The search query'),
    limit: z.number().optional().describe('Maximum number of results (default: 3)'),
  }),
  execute: async ({ query, limit = 3 }) => {
    // Mock web search for now - in real app, integrate with search API
    return {
      query,
      results: [
        {
          title: `Search result for: ${query}`,
          url: 'https://example.com',
          snippet: `This is a mock search result for the query "${query}". In a real implementation, this would connect to a search API.`,
        },
      ],
      timestamp: new Date().toISOString(),
    }
  },
})

export const codeRunner = tool({
  description: 'Execute simple code snippets in various languages. Supports JavaScript, Python, and SQL.',
  parameters: z.object({
    code: z.string().describe('The code to execute'),
    language: z.enum(['javascript', 'python', 'sql']).describe('The programming language'),
  }),
  execute: async ({ code, language }) => {
    // Mock code execution - in real app, use sandboxed environment
    return {
      language,
      code,
      output: `Mock output for ${language} code execution. In a real implementation, this would execute in a secure sandbox.`,
      executed_at: new Date().toISOString(),
    }
  },
})

export const tools = {
  calculator,
  webSearch,
  codeRunner,
}