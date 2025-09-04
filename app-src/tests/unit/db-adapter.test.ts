import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { DatabaseAdapter } from '@/lib/db/adapter'
import type { User, Conversation, Message } from '@/lib/db/types'

describe('DatabaseAdapter', () => {
  let db: DatabaseAdapter

  beforeEach(async () => {
    db = new DatabaseAdapter(':memory:')
    await db.init()
  })

  afterEach(async () => {
    await db.close()
  })

  describe('User Operations', () => {
    it('creates and retrieves users correctly', async () => {
      const user: Omit<User, 'created_at'> = {
        id: 'user-123',
        email: 'test@example.com',
      }

      const created = await db.createUser(user)
      expect(created).toMatchObject(user)
      expect(created.created_at).toBeDefined()

      const retrieved = await db.getUserById('user-123')
      expect(retrieved).toMatchObject(user)
    })

    it('returns null for non-existent user', async () => {
      const result = await db.getUserById('non-existent')
      expect(result).toBeNull()
    })

    it('updates user information', async () => {
      await db.createUser({ id: 'user-123', email: 'old@example.com' })

      const updated = await db.updateUser('user-123', { email: 'new@example.com' })
      expect(updated?.email).toBe('new@example.com')
    })
  })

  describe('Conversation Operations', () => {
    beforeEach(async () => {
      await db.createUser({ id: 'user-123', email: 'test@example.com' })
    })

    it('creates and manages conversations', async () => {
      const conversation: Omit<Conversation, 'created_at' | 'updated_at'> = {
        id: 'conv-123',
        user_id: 'user-123',
        title: 'Test Chat',
      }

      const created = await db.createConversation(conversation)
      expect(created).toMatchObject(conversation)
      expect(created.created_at).toBeDefined()

      const retrieved = await db.getConversationById('conv-123')
      expect(retrieved).toMatchObject(conversation)
    })

    it('retrieves conversations by user', async () => {
      await db.createConversation({ id: 'conv-1', user_id: 'user-123', title: 'Chat 1' })
      await db.createConversation({ id: 'conv-2', user_id: 'user-123', title: 'Chat 2' })

      const conversations = await db.getConversationsByUser('user-123')
      expect(conversations).toHaveLength(2)
      expect(conversations.map(c => c.title)).toContain('Chat 1')
      expect(conversations.map(c => c.title)).toContain('Chat 2')
    })

    it('updates conversation metadata', async () => {
      await db.createConversation({ id: 'conv-123', user_id: 'user-123', title: 'Old Title' })

      const updated = await db.updateConversation('conv-123', { title: 'New Title' })
      expect(updated?.title).toBe('New Title')
    })
  })

  describe('Message Operations', () => {
    beforeEach(async () => {
      await db.createUser({ id: 'user-123', email: 'test@example.com' })
      await db.createConversation({ id: 'conv-123', user_id: 'user-123', title: 'Test' })
    })

    it('creates and retrieves messages', async () => {
      const message: Omit<Message, 'created_at'> = {
        id: 'msg-123',
        conversation_id: 'conv-123',
        role: 'user',
        content: 'Hello world',
      }

      const created = await db.createMessage(message)
      expect(created).toMatchObject(message)
      expect(created.created_at).toBeDefined()

      const messages = await db.getMessagesByConversation('conv-123')
      expect(messages).toHaveLength(1)
      expect(messages[0]).toMatchObject(message)
    })

    it('maintains message order in conversations', async () => {
      await db.createMessage({
        id: 'msg-1',
        conversation_id: 'conv-123',
        role: 'user',
        content: 'First message'
      })
      await db.createMessage({
        id: 'msg-2',
        conversation_id: 'conv-123',
        role: 'assistant',
        content: 'Second message'
      })

      const messages = await db.getMessagesByConversation('conv-123')
      expect(messages).toHaveLength(2)
      expect(messages[0].content).toBe('First message')
      expect(messages[1].content).toBe('Second message')
    })

    it('stores complex message data', async () => {
      const complexMessage = {
        id: 'msg-complex',
        conversation_id: 'conv-123',
        role: 'assistant' as const,
        content: 'Tool result',
        parts: { tool: 'calculator', result: 42 }
      }

      const created = await db.createMessage(complexMessage)
      expect(created.parts).toEqual(complexMessage.parts)
    })
  })

  describe('Usage Tracking', () => {
    beforeEach(async () => {
      await db.createUser({ id: 'user-123', email: 'test@example.com' })
    })

    it('logs usage and calculates costs', async () => {
      const usage = {
        id: 'usage-123',
        user_id: 'user-123',
        action_type: 'chat_completion',
        model: 'gpt-4',
        input_tokens: 100,
        output_tokens: 50,
        cost_cents: 15,
      }

      const created = await db.createUsageLog(usage)
      expect(created).toMatchObject(usage)
      expect(created.created_at).toBeDefined()

      const logs = await db.getUsageLogsByUser('user-123')
      expect(logs).toHaveLength(1)
      expect(logs[0]).toMatchObject(usage)
    })

    it('calculates total costs correctly', async () => {
      await db.createUsageLog({
        id: 'usage-1',
        user_id: 'user-123',
        action_type: 'chat_completion',
        model: 'gpt-4',
        input_tokens: 100,
        output_tokens: 50,
        cost_cents: 15
      })
      await db.createUsageLog({
        id: 'usage-2',
        user_id: 'user-123',
        action_type: 'chat_completion',
        model: 'gpt-4',
        input_tokens: 50,
        output_tokens: 25,
        cost_cents: 10
      })

      const totalCost = await db.getTotalCostForUser('user-123')
      expect(totalCost).toBe(25)
    })
  })

  describe('Tool Execution Tracking', () => {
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

    it('records tool executions', async () => {
      const toolExecution = {
        id: 'tool-123',
        message_id: 'msg-123',
        tool_name: 'calculator',
        input: { expression: '2+2' },
        output: { result: 4 },
        status: 'success' as const,
      }

      const created = await db.createToolExecution(toolExecution)
      expect(created).toMatchObject(toolExecution)
      expect(created.created_at).toBeDefined()

      const executions = await db.getToolExecutionsByMessage('msg-123')
      expect(executions).toHaveLength(1)
      expect(executions[0].tool_name).toBe('calculator')
      expect(executions[0].output).toEqual({ result: 4 })
    })
  })

  describe('Database Initialization', () => {
    it('initializes with proper schema', async () => {
      const freshDb = new DatabaseAdapter(':memory:')
      await freshDb.init()

      // Should be able to perform basic operations
      await freshDb.createUser({ id: 'test', email: 'test@example.com' })
      const user = await freshDb.getUserById('test')
      expect(user).toBeDefined()
      expect(user?.email).toBe('test@example.com')

      await freshDb.close()
    })
  })
})