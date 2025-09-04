# System Patterns

## Architecture
- **App Router**: Next.js 14+ with TypeScript
- **Component Structure**: UI components in `/components`, business logic in `/lib`
- **Styling**: CSS Modules with design system variables
- **State Management**: Custom React hooks (useChat)

## Key Patterns
- **Streaming API**: Server-sent events for real-time AI responses
- **Tool Integration**: Vercel AI SDK tools with visual execution feedback
- **Database Layer**: SQLite adapter with usage/conversation tracking
- **Error Handling**: Graceful degradation with retry functionality
- **Progressive Enhancement**: PWA with offline support

## Design System
- CSS custom properties for theming (light/dark mode ready)
- Mobile-first responsive design
- Consistent spacing/typography scale
- Reusable UI components (Button, Card)

## File Organization
```
app-src/
├── app/           # Routes and API endpoints
├── components/    # React components
├── lib/           # Business logic and utilities
├── public/        # Static assets and PWA files
└── tests/         # Test suites
```