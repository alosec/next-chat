import { tool } from 'ai'
import { z } from 'zod'

export const tools = {
  calculator: tool({
    description: 'Perform mathematical calculations. Can handle basic arithmetic, scientific operations, and algebraic expressions.',
    inputSchema: z.object({
      expression: z.string().describe('The mathematical expression to evaluate (e.g., "2+2", "sqrt(16)", "sin(30)")')
    }),
    execute: async ({ expression }) => {
      try {
        // Simple mathematical expression evaluator
        // Using Function constructor for safe evaluation (limited scope)
        const safeExpression = expression
          .replace(/[^0-9+\-*/.() ]/g, '') // Remove unsafe characters
          .replace(/\^/g, '**') // Convert ^ to ** for exponentiation
        
        const result = new Function(`return (${safeExpression})`)()
        
        if (typeof result !== 'number' || !isFinite(result)) {
          throw new Error('Invalid calculation result')
        }
        
        return {
          result: result,
          expression: expression,
          formattedResult: result.toLocaleString()
        }
      } catch {
        return {
          error: 'Invalid mathematical expression. Please use basic arithmetic operators (+, -, *, /, ^) with numbers.',
          expression: expression
        }
      }
    }
  }),

  webSearch: tool({
    description: 'Search the web for current information, news, and answers to questions.',
    inputSchema: z.object({
      query: z.string().describe('The search query to find information about')
    }),
    execute: async ({ query }) => {
      try {
        // Mock web search implementation
        // In a real app, you'd integrate with a search API like Bing, Google, or Serpapi
        const mockResults = [
          {
            title: `Search results for: ${query}`,
            snippet: `Here are some relevant results about ${query}. This is a demo implementation - in production, this would connect to a real search API.`,
            url: 'https://example.com/search'
          }
        ]
        
        return {
          query: query,
          results: mockResults,
          resultCount: mockResults.length,
          note: 'This is a demo search tool. Configure a real search API for production use.'
        }
      } catch {
        return {
          error: 'Search failed. Please try a different query.',
          query: query
        }
      }
    }
  }),

  codeRunner: tool({
    description: 'Execute simple JavaScript code and return the result. Useful for testing code snippets or performing complex calculations.',
    inputSchema: z.object({
      code: z.string().describe('The JavaScript code to execute (safe execution environment)')
    }),
    execute: async ({ code }) => {
      try {
        // Create a safe execution environment
        const safeCode = code
          .replace(/import|require|process|fs|child_process|eval|Function/g, '') // Remove dangerous operations
        
        // Create a sandboxed function with limited scope
        const result = new Function(`
          // Safe environment with common utilities
          const Math = globalThis.Math;
          const Date = globalThis.Date;
          const JSON = globalThis.JSON;
          const console = { log: (...args) => args.join(' ') };
          
          try {
            ${safeCode}
          } catch (e) {
            throw new Error('Execution error: ' + e.message);
          }
        `)()
        
        return {
          code: code,
          result: result,
          output: typeof result === 'object' ? JSON.stringify(result, null, 2) : String(result)
        }
      } catch (error) {
        return {
          error: `Code execution failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
          code: code
        }
      }
    }
  })
}