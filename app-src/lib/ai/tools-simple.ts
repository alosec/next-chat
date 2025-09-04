// Simplified tools for now due to AI SDK type issues
// TODO: Revisit when AI SDK types are resolved

export const tools = {
  calculator: {
    description: 'Perform mathematical calculations',
    parameters: {
      type: 'object',
      properties: {
        expression: {
          type: 'string',
          description: 'The mathematical expression to evaluate'
        }
      },
      required: ['expression']
    },
    execute: async ({ expression }: { expression: string }) => {
      try {
        // Basic math evaluation
        const sanitized = expression.replace(/[^0-9+\-*/().\s]/g, '')
        const result = Function(`"use strict"; return (${sanitized})`)()
        return { result: Number(result), expression }
      } catch (error) {
        return { error: String(error), expression }
      }
    }
  }
}