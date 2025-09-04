# Product Context

## Project Vision
Build the simplest possible, fully functional Next.js chat application using modern AI SDK integration with tool execution and usage tracking capabilities.

## Target User Experience
- **Immediate Accessibility**: Users can start chatting without complex setup
- **Professional Interface**: Clean, responsive design suitable for desktop and mobile
- **Tool Integration**: AI assistant can execute tools (calculator, web search, code runner) with visual feedback
- **Conversation Persistence**: Chat history saved locally with SQLite
- **Usage Awareness**: Track token usage and costs for transparency
- **PWA Ready**: Installable as a web app with offline capabilities

## Core Problems Solved
1. **Complex AI Integration**: Simplifies streaming AI responses with visual tool execution
2. **Data Persistence**: Local SQLite storage without external dependencies
3. **Cost Transparency**: Built-in usage tracking and cost calculation
4. **Mobile Experience**: Responsive design with PWA capabilities
5. **Development Simplicity**: Minimal dependencies, clear architecture

## User Workflows

### Primary Flow: Chat Interaction
1. User opens application (auto-redirects to chat)
2. Selects AI model (GPT-4, GPT-3.5, GPT-4o)
3. Types message and sends
4. Receives streaming AI response with tool execution visualized
5. Continues conversation with persistent history

### Secondary Flows
- **Model Switching**: Change AI models mid-conversation
- **Chat Management**: Clear conversation history
- **Tool Usage**: Watch AI execute calculations, searches, code
- **Usage Monitoring**: View token consumption and costs

## Success Metrics
- Clean TypeScript compilation without errors
- Sub-2 second response times for AI interactions
- Mobile-responsive design (works on phones)
- Zero-configuration local development
- Offline-capable PWA functionality

## Technical Principles
- **Minimal Dependencies**: Only essential packages
- **Local-First**: SQLite database, no external services required
- **Type Safety**: Full TypeScript coverage
- **Modern Stack**: Next.js 15, React 19, CSS Modules
- **Progressive Enhancement**: Works without JavaScript, enhanced with it