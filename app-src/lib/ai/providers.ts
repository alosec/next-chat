import { createOpenAI } from '@ai-sdk/openai'

export const providers = {
  openai: createOpenAI({
    apiKey: process.env.OPENAI_API_KEY || '',
  }),
}

export function getModel(modelId: string) {
  // Default model mapping
  const modelMap: Record<string, ReturnType<typeof providers.openai>> = {
    'gpt-4': providers.openai('gpt-4-turbo-preview'),
    'gpt-3.5-turbo': providers.openai('gpt-3.5-turbo'),
    'gpt-4o': providers.openai('gpt-4o'),
  }

  return modelMap[modelId] || providers.openai('gpt-4-turbo-preview')
}

export function getModelCost(modelId: string): { input: number; output: number } {
  // Cost in cents per 1K tokens
  const costs: Record<string, { input: number; output: number }> = {
    'gpt-4': { input: 3.0, output: 6.0 },
    'gpt-3.5-turbo': { input: 0.15, output: 0.20 },
    'gpt-4o': { input: 0.50, output: 1.50 },
  }

  return costs[modelId] || costs['gpt-4']
}

export function calculateCost(modelId: string, inputTokens: number, outputTokens: number): number {
  const costs = getModelCost(modelId)
  return Math.round((inputTokens / 1000) * costs.input + (outputTokens / 1000) * costs.output)
}