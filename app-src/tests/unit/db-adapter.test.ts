import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { DatabaseAdapter } from '@/lib/db/adapter'
import type { User, Conversation, Message, UsageLog, ToolExecution } from '@/lib/db/types'

describe('DatabaseAdapter', () => {
  let db: DatabaseAdapter

  beforeEach(async () => {
    db = new DatabaseAdapter(':memory:')
    await db.init()
  })

  afterEach(async () => {
    await db.close()
  })

  describe('Users', () => {
    it('should create a user', async () => {
      const user: Omit<User, 'created_at'> = {
        id: 'user-123',
        email: 'test@example.com',
      }

      const result = await db.createUser(user)
      expect(result).toMatchObject(user)
      expect(result.created_at).toBeDefined()
    })

    it('should get a user by id', async () => {
      const user = { id: 'user-123', email: 'test@example.com' }
      await db.createUser(user)

      const result = await db.getUserById('user-123')
      expect(result).toMatchObject(user)
    })

    it('should return null for non-existent user', async () => {
      const result = await db.getUserById('non-existent')
      expect(result).toBeNull()
    })

    it('should update a user', async () => {
      const user = { id: 'user-123', email: 'test@example.com' }
      await db.createUser(user)

      const updated = await db.updateUser('user-123', { email: 'updated@example.com' })
      expect(updated?.email).toBe('updated@example.com')
    })

    it('should delete a user', async () => {
      const user = { id: 'user-123', email: 'test@example.com' }
      await db.createUser(user)

      const deleted = await db.deleteUser('user-123')
      expect(deleted).toBe(true)

      const result = await db.getUserById('user-123')
      expect(result).toBeNull()
    })
  })

  describe('Conversations', () => {
    beforeEach(async () => {
      await db.createUser({ id: 'user-123', email: 'test@example.com' })
    })

    it('should create a conversation', async () => {
      const conversation: Omit<Conversation, 'created_at' | 'updated_at'> = {
        id: 'conv-123',
        user_id: 'user-123',
        title: 'Test Chat',
      }

      const result = await db.createConversation(conversation)
      expect(result).toMatchObject(conversation)
      expect(result.created_at).toBeDefined()
      expect(result.updated_at).toBeDefined()
    })

    it('should get conversations by user', async () => {
      await db.createConversation({ id: 'conv-1', user_id: 'user-123', title: 'Chat 1' })
      await db.createConversation({ id: 'conv-2', user_id: 'user-123', title: 'Chat 2' })

      const conversations = await db.getConversationsByUser('user-123')
      expect(conversations).toHaveLength(2)
    })

    it('should get a conversation by id', async () => {
      const conv = { id: 'conv-123', user_id: 'user-123', title: 'Test Chat' }
      await db.createConversation(conv)

      const result = await db.getConversationById('conv-123')
      expect(result).toMatchObject(conv)
    })

    it('should update conversation title', async () => {
      await db.createConversation({ id: 'conv-123', user_id: 'user-123', title: 'Old Title' })

      const updated = await db.updateConversation('conv-123', { title: 'New Title' })
      expect(updated?.title).toBe('New Title')
      expect(updated?.updated_at).toBeDefined()
    })

    it('should delete a conversation and its messages', async () => {
      await db.createConversation({ id: 'conv-123', user_id: 'user-123', title: 'Test' })
      await db.createMessage({
        id: 'msg-123',
        conversation_id: 'conv-123',
        role: 'user',
        content: 'Hello'
      })

      const deleted = await db.deleteConversation('conv-123')
      expect(deleted).toBe(true)

      const conv = await db.getConversationById('conv-123')
      expect(conv).toBeNull()

      const messages = await db.getMessagesByConversation('conv-123')
      expect(messages).toHaveLength(0)
    })
  })

  describe('Messages', () => {
    beforeEach(async () => {
      await db.createUser({ id: 'user-123', email: 'test@example.com' })
      await db.createConversation({ id: 'conv-123', user_id: 'user-123', title: 'Test' })
    })

    it('should create a message', async () => {
      const message: Omit<Message, 'created_at'> = {
        id: 'msg-123',
        conversation_id: 'conv-123',
        role: 'user',
        content: 'Hello world',
      }

      const result = await db.createMessage(message)
      expect(result).toMatchObject(message)
      expect(result.created_at).toBeDefined()
    })

    it('should get messages by conversation', async () => {
      await db.createMessage({
        id: 'msg-1',
        conversation_id: 'conv-123',
        role: 'user',
        content: 'Hello'
      })
      await db.createMessage({
        id: 'msg-2',
        conversation_id: 'conv-123',
        role: 'assistant',
        content: 'Hi there!'
      })

      const messages = await db.getMessagesByConversation('conv-123')
      expect(messages).toHaveLength(2)
      expect(messages[0].role).toBe('user')
      expect(messages[1].role).toBe('assistant')
    })

    it('should handle messages with parts/tool data', async () => {
      const toolMessage = {
        id: 'msg-tool',
        conversation_id: 'conv-123',
        role: 'tool' as const,
        content: 'Tool result',
        parts: { tool: 'calculator', result: 42 }
      }

      const result = await db.createMessage(toolMessage)
      expect(result.parts).toEqual(toolMessage.parts)
    })
  })

  describe('Usage Logs', () => {
    beforeEach(async () => {
      await db.createUser({ id: 'user-123', email: 'test@example.com' })
    })

    it('should create a usage log entry', async () => {
      const usage: Omit<UsageLog, 'created_at'> = {
        id: 'usage-123',
        user_id: 'user-123',
        action_type: 'chat_completion',
        model: 'gpt-4',
        input_tokens: 100,
        output_tokens: 50,
        cost_cents: 15,
      }

      const result = await db.createUsageLog(usage)
      expect(result).toMatchObject(usage)
      expect(result.created_at).toBeDefined()
    })

    it('should get usage logs by user', async () => {
      await db.createUsageLog({
        id: 'usage-1',
        user_id: 'user-123',
        action_type: 'chat',
        model: 'gpt-4',
        input_tokens: 100,
        output_tokens: 50,
        cost_cents: 15
      })
      await db.createUsageLog({
        id: 'usage-2',
        user_id: 'user-123',
        action_type: 'tool',
        model: 'gpt-4',
        input_tokens: 50,
        output_tokens: 25,
        cost_cents: 8
      })

      const logs = await db.getUsageLogsByUser('user-123')
      expect(logs).toHaveLength(2)
    })

    it('should calculate total usage cost for user', async () => {
      await db.createUsageLog({
        id: 'usage-1',
        user_id: 'user-123',
        action_type: 'chat',
        model: 'gpt-4',
        input_tokens: 100,
        output_tokens: 50,
        cost_cents: 15
      })
      await db.createUsageLog({
        id: 'usage-2',
        user_id: 'user-123',
        action_type: 'tool',
        model: 'gpt-4',
        input_tokens: 50,
        output_tokens: 25,
        cost_cents: 10
      })

      const totalCost = await db.getTotalCostForUser('user-123')
      expect(totalCost).toBe(25)
    })
  })

  describe('Tool Executions', () => {
    beforeEach(async () => {
      await db.createUser({ id: 'user-123', email: 'test@example.com' })
      await db.createConversation({ id: 'conv-123', user_id: 'user-123', title: 'Test' })
      await db.createMessage({
        id: 'msg-123',
        conversation_id: 'conv-123',
        role: 'assistant',
        content: 'Using calculator...'
      })
    })

    it('should create a tool execution record', async () => {
      const toolExecution: Omit<ToolExecution, 'created_at'> = {
        id: 'tool-123',
        message_id: 'msg-123',
        tool_name: 'calculator',
        input: { expression: '2+2' },
        output: { result: 4 },
        status: 'success',
      }

      const result = await db.createToolExecution(toolExecution)
      expect(result).toMatchObject(toolExecution)
      expect(result.created_at).toBeDefined()
    })

    it('should get tool executions by message', async () => {
      await db.createToolExecution({
        id: 'tool-1',
        message_id: 'msg-123',
        tool_name: 'calculator',
        input: { expression: '2+2' },
        output: { result: 4 },
        status: 'success'
      })

      const executions = await db.getToolExecutionsByMessage('msg-123')
      expect(executions).toHaveLength(1)
      expect(executions[0].tool_name).toBe('calculator')
    })
  })

  describe('Database Initialization', () => {
    it('should initialize tables correctly', async () => {
      const freshDb = new DatabaseAdapter(':memory:')
      await freshDb.init()

      // Should be able to create records in all tables
      await freshDb.createUser({ id: 'test', email: 'test@test.com' })
      const user = await freshDb.getUserById('test')
      expect(user).toBeDefined()

      await freshDb.close()
    })

    it('should handle migrations', async () => {
      const freshDb = new DatabaseAdapter(':memory:')
      await freshDb.init()
      await freshDb.runMigrations()

      // Database should still function after migrations
      await freshDb.createUser({ id: 'test', email: 'test@test.com' })
      const user = await freshDb.getUserById('test')
      expect(user).toBeDefined()

      await freshDb.close()
    })
  })
})