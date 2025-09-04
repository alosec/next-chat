#!/usr/bin/env node

/**
 * Database initialization script
 * Run with: node scripts/init-db.js
 */

import { DatabaseAdapter } from '../lib/db/adapter.js'
import { readFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

async function initDatabase() {
  console.log('Initializing database...')
  
  try {
    const db = new DatabaseAdapter('chat.db')
    await db.init()
    
    console.log('✅ Database initialized successfully!')
    console.log('📁 Database file: chat.db')
    
    // Test the database by creating a sample user
    const testUser = await db.createUser({
      id: 'test-user-123',
      email: 'test@example.com'
    })
    
    console.log('✅ Test user created:', testUser)
    
    await db.close()
    console.log('✅ Database connection closed')
    
  } catch (error) {
    console.error('❌ Database initialization failed:', error)
    process.exit(1)
  }
}

initDatabase()