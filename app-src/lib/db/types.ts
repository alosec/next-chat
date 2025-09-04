export interface User {
  id: string;
  email?: string;
  created_at: string;
}

export interface Conversation {
  id: string;
  user_id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant' | 'system' | 'tool';
  content: string;
  parts?: any;
  created_at: string;
}

export interface UsageLog {
  id: string;
  user_id: string;
  action_type: string;
  model: string;
  input_tokens: number;
  output_tokens: number;
  cost_cents: number;
  created_at: string;
}

export interface ToolExecution {
  id: string;
  message_id: string;
  tool_name: string;
  input: any;
  output: any;
  status: string;
  created_at: string;
}