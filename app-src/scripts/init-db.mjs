#!/usr/bin/env node

/**
 * Database initialization script
 * Run with: node scripts/init-db.mjs
 */

import Database from 'better-sqlite3'
import { readFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

async function initDatabase() {
  console.log('🚀 Initializing SQLite database...')
  
  try {
    // Create database connection
    const db = new Database('chat.db')
    
    // Set WAL mode for better concurrency
    db.pragma('journal_mode = WAL')
    db.pragma('foreign_keys = ON')
    
    // Read and execute schema
    const schemaPath = join(dirname(__dirname), 'lib', 'db', 'schema.sql')
    const schema = readFileSync(schemaPath, 'utf8')
    
    console.log('📄 Executing database schema...')
    db.exec(schema)
    
    console.log('✅ Database schema created successfully!')
    
    // Test the database with a sample record
    const testUserStmt = db.prepare(`
      INSERT OR IGNORE INTO users (id, email) VALUES (?, ?)
    `)
    
    testUserStmt.run('test-user-123', 'test@example.com')
    console.log('✅ Test user created')
    
    // Check if tables exist
    const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all()
    console.log('📋 Database tables:')
    tables.forEach(table => console.log(`  - ${table.name}`))
    
    db.close()
    console.log('✅ Database initialized successfully!')
    console.log('📁 Database file: chat.db')
    
  } catch (error) {
    console.error('❌ Database initialization failed:', error)
    process.exit(1)
  }
}

initDatabase()