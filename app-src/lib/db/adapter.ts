import Database from 'better-sqlite3'
import { readFileSync } from 'fs'
import { join } from 'path'
import type { User, Conversation, Message, UsageLog, ToolExecution } from './types'

export class DatabaseAdapter {
  private db: Database.Database

  constructor(dbPath: string = 'chat.db') {
    this.db = new Database(dbPath)
    this.db.pragma('journal_mode = WAL')
    this.db.pragma('foreign_keys = ON')
  }

  async init(): Promise<void> {
    const schemaPath = join(process.cwd(), 'lib', 'db', 'schema.sql')
    const schema = readFileSync(schemaPath, 'utf8')
    this.db.exec(schema)
  }

  async close(): Promise<void> {
    this.db.close()
  }

  // User operations
  async createUser(user: Omit<User, 'created_at'>): Promise<User> {
    const stmt = this.db.prepare(`
      INSERT INTO users (id, email)
      VALUES (?, ?)
      RETURNING id, email, created_at
    `)
    
    const result = stmt.get(user.id, user.email) as User
    return result
  }

  async getUserById(id: string): Promise<User | null> {
    const stmt = this.db.prepare('SELECT * FROM users WHERE id = ?')
    const result = stmt.get(id) as User | undefined
    return result || null
  }

  async updateUser(id: string, updates: Partial<Omit<User, 'id' | 'created_at'>>): Promise<User | null> {
    const fields = Object.keys(updates).map(key => `${key} = ?`).join(', ')
    const values = Object.values(updates)
    
    const stmt = this.db.prepare(`
      UPDATE users SET ${fields}
      WHERE id = ?
      RETURNING id, email, created_at
    `)
    
    const result = stmt.get(...values, id) as User | undefined
    return result || null
  }

  async deleteUser(id: string): Promise<boolean> {
    const stmt = this.db.prepare('DELETE FROM users WHERE id = ?')
    const result = stmt.run(id)
    return result.changes > 0
  }

  // Conversation operations
  async createConversation(conversation: Omit<Conversation, 'created_at' | 'updated_at'>): Promise<Conversation> {
    const stmt = this.db.prepare(`
      INSERT INTO conversations (id, user_id, title)
      VALUES (?, ?, ?)
      RETURNING id, user_id, title, created_at, updated_at
    `)
    
    const result = stmt.get(conversation.id, conversation.user_id, conversation.title) as Conversation
    return result
  }

  async getConversationsByUser(userId: string): Promise<Conversation[]> {
    const stmt = this.db.prepare(`
      SELECT * FROM conversations 
      WHERE user_id = ? 
      ORDER BY updated_at DESC
    `)
    
    return stmt.all(userId) as Conversation[]
  }

  async getConversationById(id: string): Promise<Conversation | null> {
    const stmt = this.db.prepare('SELECT * FROM conversations WHERE id = ?')
    const result = stmt.get(id) as Conversation | undefined
    return result || null
  }

  async updateConversation(id: string, updates: Partial<Omit<Conversation, 'id' | 'user_id' | 'created_at'>>): Promise<Conversation | null> {
    const fields = ['updated_at = CURRENT_TIMESTAMP']
    const values: unknown[] = []
    
    Object.entries(updates).forEach(([key, value]) => {
      if (key !== 'updated_at') {
        fields.push(`${key} = ?`)
        values.push(value)
      }
    })
    
    const stmt = this.db.prepare(`
      UPDATE conversations SET ${fields.join(', ')}
      WHERE id = ?
      RETURNING id, user_id, title, created_at, updated_at
    `)
    
    const result = stmt.get(...values, id) as Conversation | undefined
    return result || null
  }

  async deleteConversation(id: string): Promise<boolean> {
    const stmt = this.db.prepare('DELETE FROM conversations WHERE id = ?')
    const result = stmt.run(id)
    return result.changes > 0
  }

  // Message operations
  async createMessage(message: Omit<Message, 'created_at'>): Promise<Message> {
    const stmt = this.db.prepare(`
      INSERT INTO messages (id, conversation_id, role, content, parts)
      VALUES (?, ?, ?, ?, ?)
      RETURNING id, conversation_id, role, content, parts, created_at
    `)
    
    const result = stmt.get(
      message.id,
      message.conversation_id,
      message.role,
      message.content,
      message.parts ? JSON.stringify(message.parts) : null
    ) as Message & { parts: string | null }
    
    return {
      ...result,
      parts: result.parts ? JSON.parse(result.parts) : undefined
    }
  }

  async getMessagesByConversation(conversationId: string): Promise<Message[]> {
    const stmt = this.db.prepare(`
      SELECT * FROM messages 
      WHERE conversation_id = ? 
      ORDER BY created_at ASC
    `)
    
    const messages = stmt.all(conversationId) as (Message & { parts: string | null })[]
    
    return messages.map(msg => ({
      ...msg,
      parts: msg.parts ? JSON.parse(msg.parts) : undefined
    }))
  }

  // Usage log operations
  async createUsageLog(usage: Omit<UsageLog, 'created_at'>): Promise<UsageLog> {
    const stmt = this.db.prepare(`
      INSERT INTO usage_logs (id, user_id, action_type, model, input_tokens, output_tokens, cost_cents)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      RETURNING id, user_id, action_type, model, input_tokens, output_tokens, cost_cents, created_at
    `)
    
    const result = stmt.get(
      usage.id,
      usage.user_id,
      usage.action_type,
      usage.model,
      usage.input_tokens,
      usage.output_tokens,
      usage.cost_cents
    ) as UsageLog
    
    return result
  }

  async getUsageLogsByUser(userId: string): Promise<UsageLog[]> {
    const stmt = this.db.prepare(`
      SELECT * FROM usage_logs 
      WHERE user_id = ? 
      ORDER BY created_at DESC
    `)
    
    return stmt.all(userId) as UsageLog[]
  }

  async getTotalCostForUser(userId: string): Promise<number> {
    const stmt = this.db.prepare(`
      SELECT SUM(cost_cents) as total_cost 
      FROM usage_logs 
      WHERE user_id = ?
    `)
    
    const result = stmt.get(userId) as { total_cost: number | null }
    return result.total_cost || 0
  }

  // Tool execution operations
  async createToolExecution(execution: Omit<ToolExecution, 'created_at'>): Promise<ToolExecution> {
    const stmt = this.db.prepare(`
      INSERT INTO tool_executions (id, message_id, tool_name, input, output, status)
      VALUES (?, ?, ?, ?, ?, ?)
      RETURNING id, message_id, tool_name, input, output, status, created_at
    `)
    
    const result = stmt.get(
      execution.id,
      execution.message_id,
      execution.tool_name,
      JSON.stringify(execution.input),
      JSON.stringify(execution.output),
      execution.status
    ) as ToolExecution & { input: string; output: string }
    
    return {
      ...result,
      input: JSON.parse(result.input),
      output: JSON.parse(result.output)
    }
  }

  async getToolExecutionsByMessage(messageId: string): Promise<ToolExecution[]> {
    const stmt = this.db.prepare(`
      SELECT * FROM tool_executions 
      WHERE message_id = ? 
      ORDER BY created_at ASC
    `)
    
    const executions = stmt.all(messageId) as (ToolExecution & { input: string; output: string })[]
    
    return executions.map(exec => ({
      ...exec,
      input: JSON.parse(exec.input),
      output: JSON.parse(exec.output)
    }))
  }

  // Migration support
  async runMigrations(): Promise<void> {
    // For now, migrations are handled by re-running the schema
    // In a real app, you'd implement proper migration versioning
    await this.init()
  }
}