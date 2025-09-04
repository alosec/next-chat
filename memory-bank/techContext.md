# Technical Context

## Technology Stack

### Frontend
- **Next.js 15.5.2**: App Router with React 19
- **TypeScript 5**: Full type safety
- **CSS Modules**: Scoped styling with design system variables
- **React Hooks**: Custom hooks for chat functionality

### Backend
- **Next.js API Routes**: Server-side endpoints
- **Vercel AI SDK 5**: Streaming AI responses and tool integration
- **SQLite (better-sqlite3)**: Local database with WAL mode
- **Zod**: Schema validation and type inference

### AI Integration
- **OpenAI SDK**: GPT-4, GPT-3.5 Turbo, GPT-4o support
- **Streaming Responses**: Real-time message delivery
- **Tool System**: Calculator, web search, code runner (currently disabled due to SDK compatibility)

### Development Tools
- **ESLint**: Code linting with Next.js config
- **Vitest**: Unit testing framework
- **Playwright**: End-to-end testing
- **TypeScript**: Strict mode enabled

## Key Dependencies

### Production
```json
{
  "@ai-sdk/openai": "^2.0.23",
  "@assistant-ui/react": "^0.10.47", 
  "ai": "^5.0.30",
  "better-sqlite3": "^12.2.0",
  "next": "15.5.2",
  "react": "19.1.0",
  "zod": "^4.1.5"
}
```

### Development
```json
{
  "@playwright/test": "^1.55.0",
  "@testing-library/react": "^16.3.0",
  "@types/better-sqlite3": "^7.6.13",
  "eslint": "^9",
  "typescript": "^5",
  "vitest": "^3.2.4"
}
```

## Database Schema
SQLite database with 5 tables:
- `users`: User management and identification
- `conversations`: Chat thread organization
- `messages`: Individual chat messages with tool data
- `usage_logs`: Token consumption and cost tracking
- `tool_executions`: Tool invocation history

## Environment Configuration
- `OPENAI_API_KEY`: Required for AI functionality
- `NODE_ENV`: Development/production mode
- `DATABASE_URL`: SQLite file path (optional)

## Build Configuration
- **Output**: Standalone mode for deployment
- **Compression**: Enabled for performance
- **Static Optimization**: Disabled for chat routes
- **PWA**: Service worker and manifest configured

## Testing Strategy
- **Unit Tests**: Component and hook testing with Vitest
- **Integration Tests**: API route testing
- **E2E Tests**: User flow testing with Playwright
- **Type Checking**: Strict TypeScript compilation

## Development Constraints
- **No External APIs**: Everything runs locally except OpenAI
- **Minimal Setup**: Single `npm install && npm run dev`
- **Type Safety**: Zero TypeScript errors in build
- **Performance**: Sub-2 second AI response times
- **Mobile First**: Responsive design priority