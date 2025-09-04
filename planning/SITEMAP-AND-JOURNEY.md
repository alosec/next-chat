# Sitemap and User Journeys

## Application Sitemap

```
/                                 # Landing/Home (redirects to /chat if authenticated)
├── /chat                        # Main chat interface
│   ├── /chat/[conversationId]  # Specific conversation thread
│   └── /chat/new               # Start new conversation
├── /settings                   # User settings
│   ├── /settings/profile      # Profile management
│   ├── /settings/api-keys     # API key configuration
│   ├── /settings/usage        # Usage statistics & billing
│   └── /settings/preferences  # App preferences (theme, model defaults)
├── /auth                       # Authentication pages
│   ├── /auth/signin           # Sign in page
│   ├── /auth/signup           # Sign up page
│   └── /auth/signout          # Sign out confirmation
├── /api                        # API Routes
│   ├── /api/chat              # Chat streaming endpoint
│   ├── /api/conversations     # Conversation CRUD
│   ├── /api/messages          # Message operations
│   ├── /api/tools             # Tool execution endpoints
│   ├── /api/usage             # Usage tracking
│   └── /api/auth              # Authentication endpoints
└── /help                       # Help & documentation
    ├── /help/getting-started  # Quick start guide
    ├── /help/tools           # Available tools documentation
    └── /help/api             # API documentation
```

## User Journeys

### Journey 1: First-Time User Onboarding

```mermaid
graph LR
    A[Land on /] --> B{Authenticated?}
    B -->|No| C[Redirect to /auth/signin]
    C --> D[Click "Sign Up"]
    D --> E[/auth/signup]
    E --> F[Create Account]
    F --> G[Redirect to /settings/api-keys]
    G --> H[Prompt to Add API Key]
    H --> I{API Key Added?}
    I -->|Yes| J[Redirect to /chat]
    I -->|No| K[Show Dummy Mode]
    K --> L[/chat with limited features]
    J --> M[Start First Conversation]
```

**Steps:**
1. User visits application root
2. System checks authentication status
3. Redirects to sign-in page
4. User opts to create new account
5. After signup, prompted to configure API keys
6. If API key added: Full chat access
7. If skipped: Dummy mode with "Add API key to start" message
8. User begins chatting

### Journey 2: Returning User Chat Session

```mermaid
graph LR
    A[Visit /] --> B{Authenticated?}
    B -->|Yes| C[Redirect to /chat]
    C --> D[Load Recent Conversations]
    D --> E{Continue or New?}
    E -->|Continue| F[Select Conversation]
    F --> G[/chat/conversationId]
    G --> H[Load Message History]
    E -->|New| I[Click New Chat]
    I --> J[/chat/new]
    J --> K[Enter Message]
    K --> L[Stream Response]
    L --> M{Tool Used?}
    M -->|Yes| N[Display Tool UI]
    M -->|No| O[Display Text]
    N --> O
    O --> P[Continue Conversation]
```

**Steps:**
1. Authenticated user visits app
2. Automatically redirected to chat interface
3. Sidebar shows recent conversations
4. User either continues existing thread or starts new
5. Types message and sends
6. Receives streaming response
7. If tools are used, sees visual representation
8. Continues conversation flow

### Journey 3: Model Selection and Tool Usage

```mermaid
graph LR
    A[In Chat Interface] --> B[Click Model Selector]
    B --> C[Choose Model]
    C --> D[Model Updated]
    D --> E[Type Query]
    E --> F{Requires Tool?}
    F -->|Yes| G[AI Invokes Tool]
    G --> H[Show Tool Card]
    H --> I["🔧 Agent used X..."]
    I --> J[Show Tool Result]
    J --> K[Continue Response]
    F -->|No| L[Stream Text Response]
    K --> L
    L --> M[Complete Message]
```

**Steps:**
1. User in active chat session
2. Selects different AI model from dropdown
3. Enters query that requires tool usage
4. System detects tool requirement
5. Executes tool server-side
6. Displays tool usage card in chat
7. Shows tool result
8. Continues with text response
9. Message complete with tool context

### Journey 4: Settings and Usage Management

```mermaid
graph LR
    A[Click Settings Icon] --> B[/settings]
    B --> C{Select Section}
    C -->|Profile| D[/settings/profile]
    C -->|API Keys| E[/settings/api-keys]
    C -->|Usage| F[/settings/usage]
    C -->|Preferences| G[/settings/preferences]
    E --> H[Manage API Keys]
    H --> I[Add/Remove Keys]
    F --> J[View Usage Stats]
    J --> K[See Token Count]
    K --> L[View Costs]
    G --> M[Set Theme]
    M --> N[Default Model]
    N --> O[Save Preferences]
```

**Steps:**
1. User clicks settings from any page
2. Navigates to settings dashboard
3. Can manage:
   - Profile information
   - API keys (add/remove/update)
   - View usage statistics and costs
   - Set preferences (theme, default model)
4. Changes save automatically
5. Returns to chat

### Journey 5: Mobile PWA Experience

```mermaid
graph LR
    A[Visit on Mobile] --> B[Prompt to Install]
    B --> C{Install?}
    C -->|Yes| D[Add to Home Screen]
    D --> E[Launch as App]
    C -->|No| F[Continue in Browser]
    E --> G[Full Screen Experience]
    F --> H[Mobile Web Experience]
    G --> I[Use Chat Offline]
    I --> J[Queue Messages]
    J --> K[Sync When Online]
    H --> L[Standard Chat]
```

**Steps:**
1. User visits site on mobile device
2. Browser prompts PWA installation
3. If installed: Launches as standalone app
4. If not: Continues as mobile web
5. PWA users get:
   - Full screen experience
   - Offline message queuing
   - Background sync
   - Push notifications
6. Mobile web users get responsive interface

### Journey 6: Error Recovery Flow

```mermaid
graph LR
    A[Sending Message] --> B{Error Occurs}
    B -->|Network| C[Show Offline Banner]
    B -->|API Error| D[Show Error Message]
    B -->|Rate Limit| E[Show Rate Limit Warning]
    C --> F[Queue Message]
    F --> G[Auto-Retry]
    D --> H[Display Retry Button]
    E --> I[Show Cooldown Timer]
    H --> J{Retry?}
    J -->|Yes| K[Resend Message]
    J -->|No| L[Edit Message]
    I --> M[Wait Period]
    M --> N[Enable Send]
```

**Steps:**
1. User sends message
2. Error occurs (network/API/rate limit)
3. System shows appropriate error state
4. For network: Queues and auto-retries
5. For API errors: Manual retry option
6. For rate limits: Shows cooldown
7. User can retry or modify message
8. System recovers gracefully

## Key User Flows

### Primary Flow: Chat Conversation
1. **Entry**: Sign in → Chat interface
2. **Core Loop**: Type → Send → Receive → Read
3. **Exit**: Save conversation → Sign out

### Secondary Flow: Configuration
1. **Entry**: Settings menu
2. **Core Actions**: Configure API → Set preferences → View usage
3. **Exit**: Return to chat

### Tertiary Flow: Help & Discovery
1. **Entry**: Help menu or first-time tooltips
2. **Core Actions**: Read docs → Understand tools → Learn shortcuts
3. **Exit**: Return to productive use

## Navigation Patterns

### Global Navigation
- **Header**: Logo, Model selector, Settings, Help, Profile
- **Sidebar**: Conversation list, New chat button, Search
- **Main Area**: Active conversation or settings panel
- **Footer**: Connection status, Usage indicator

### Mobile Navigation
- **Bottom Tab Bar**: Chat, History, Settings
- **Swipe Gestures**: Navigate between conversations
- **Pull to Refresh**: Sync latest messages

## State Transitions

### Authentication States
```
Unauthenticated → Signing In → Authenticated → Active Session → Signing Out → Unauthenticated
```

### Chat States
```
Idle → Composing → Sending → Waiting → Receiving → Processing Tools → Complete → Idle
```

### Connection States
```
Connected → Disconnected → Reconnecting → Connected
Online → Offline → Queuing → Syncing → Online
```

## Accessibility Paths

### Keyboard Navigation
- **Tab**: Navigate through interface elements
- **Enter**: Send message
- **Escape**: Cancel operations
- **Arrow Keys**: Navigate conversation history
- **Ctrl/Cmd + K**: Quick model switch
- **Ctrl/Cmd + /**: Toggle help

### Screen Reader Flow
1. Announce page changes
2. Read conversation updates
3. Describe tool executions
4. Convey status changes
5. Navigate by headings

## Performance Considerations

### Critical User Paths (Optimized)
1. **Landing → First Message**: < 3 seconds
2. **Message Send → First Token**: < 1 second
3. **Tool Execution**: < 2 seconds
4. **Page Navigation**: < 500ms

### Progressive Enhancement
1. **Initial**: Basic HTML form
2. **Enhanced**: Real-time streaming
3. **Full**: Tool visualizations, offline support

This sitemap and user journey map ensures a coherent, intuitive experience that guides users naturally through the application while providing clear paths for both novice and power users.