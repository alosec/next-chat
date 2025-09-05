import { NextResponse } from 'next/server'
import { getAvailableModelsWithStatus } from '@/lib/ai/providers'

export async function GET() {
  try {
    const models = await getAvailableModelsWithStatus()
    
    return NextResponse.json({
      success: true,
      data: { models }
    })
  } catch (error) {
    console.error('Error getting provider status:', error)
    
    return NextResponse.json({
      success: false,
      error: {
        code: 'PROVIDER_ERROR',
        message: error instanceof Error ? error.message : 'Failed to get provider status'
      }
    }, { status: 500 })
  }
}

export async function OPTIONS() {
  return new Response(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    }
  })
}