import { createOpenAI } from '@ai-sdk/openai'
import { claudeApiClient } from './claude-api-client'

// Provider types
export type ProviderType = 'openai' | 'claude-api'

export interface ProviderModel {
  id: string
  name: string
  provider: ProviderType
  description?: string
  available?: boolean
}

export const providers = {
  openai: createOpenAI({
    apiKey: process.env.OPENAI_API_KEY || '',
  }),
}

// Available models by provider
export const availableModels: ProviderModel[] = [
  // OpenAI models
  { id: 'gpt-4', name: 'GPT-4', provider: 'openai', description: 'Most capable OpenAI model' },
  { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo', provider: 'openai', description: 'Fast and efficient' },
  { id: 'gpt-4o', name: 'GPT-4o', provider: 'openai', description: 'Optimized GPT-4 model' },
  
  // Claude API models (via claude-api service)
  { id: 'claude-code-opus', name: 'Claude Code (Opus)', provider: 'claude-api', description: 'Claude via local Claude Code CLI' },
  { id: 'claude-code-sonnet', name: 'Claude Code (Sonnet)', provider: 'claude-api', description: 'Claude via local Claude Code CLI' },
]

export function getProviderType(modelId: string): ProviderType {
  if (modelId.startsWith('claude-code-')) {
    return 'claude-api'
  }
  return 'openai'
}

export function getModel(modelId: string) {
  // For claude-api models, return a placeholder since we handle them differently
  if (getProviderType(modelId) === 'claude-api') {
    // Return a mock model object that won't be used for actual AI SDK calls
    return null
  }

  // OpenAI model mapping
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
    // OpenAI costs
    'gpt-4': { input: 3.0, output: 6.0 },
    'gpt-3.5-turbo': { input: 0.15, output: 0.20 },
    'gpt-4o': { input: 0.50, output: 1.50 },
    
    // Claude API costs (estimated, since it goes through local Claude Code)
    'claude-code-opus': { input: 1.5, output: 7.5 },
    'claude-code-sonnet': { input: 0.3, output: 1.5 },
  }

  return costs[modelId] || costs['gpt-4']
}

export function calculateCost(modelId: string, inputTokens: number, outputTokens: number): number {
  const costs = getModelCost(modelId)
  return Math.round((inputTokens / 1000) * costs.input + (outputTokens / 1000) * costs.output)
}

/**
 * Check if claude-api is available
 */
export async function checkClaudeApiAvailability(): Promise<boolean> {
  try {
    return await claudeApiClient.isAvailable()
  } catch {
    return false
  }
}

/**
 * Get available models with their current status
 */
export async function getAvailableModelsWithStatus(): Promise<ProviderModel[]> {
  const models = [...availableModels]
  
  // Check OpenAI availability
  const hasOpenAiKey = !!process.env.OPENAI_API_KEY
  
  // Check claude-api availability
  const isClaudeApiAvailable = await checkClaudeApiAvailability()
  
  return models.map(model => ({
    ...model,
    available: model.provider === 'openai' ? hasOpenAiKey : isClaudeApiAvailable
  }))
}

/**
 * Convert claude-api model to Claude Code CLI model parameter
 */
export function getClaudeCliModel(modelId: string): string | undefined {
  const modelMap: Record<string, string> = {
    'claude-code-opus': 'claude-3-opus-20240229',
    'claude-code-sonnet': 'claude-3-sonnet-20240229',
  }
  
  return modelMap[modelId]
}