# Layout and UI Design

## Master Layout Structure

```
┌─────────────────────────────────────────────────────────────────────┐
│  Header Bar                                                    [60px]│
│ ┌───────────────────────────────────────────────────────────────┐  │
│ │ 🤖 AI Chat │ [Model: GPT-4 ▼] │         │ ⚙️ 🌙 👤 │          │  │
│ └───────────────────────────────────────────────────────────────┘  │
├─────────────────────────────────────────────────────────────────────┤
│ Sidebar [280px] │                Main Content Area                  │
│ ┌──────────────┐│┌─────────────────────────────────────────────────┤
│ │              │││                                                  │
│ │              │││                                                  │
│ │              │││                                                  │
│ │              │││                                                  │
│ │              │││                                                  │
│ │              │││                                                  │
│ │              │││                                                  │
│ └──────────────┘│└─────────────────────────────────────────────────┤
├─────────────────────────────────────────────────────────────────────┤
│  Status Bar                                                    [40px]│
│ ┌───────────────────────────────────────────────────────────────┐  │
│ │ 🟢 Connected │ Tokens: 1,234 │ Cost: $0.05 │ Model: GPT-4     │  │
│ └───────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
```

## Page Layouts

### 1. Landing Page (/)

```
┌─────────────────────────────────────────────────────────────────────┐
│                           AI Chat Assistant                         │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│                                                                     │
│                        ┌─────────────────┐                         │
│                        │   🤖            │                         │
│                        │                 │                         │
│                        │  Welcome to     │                         │
│                        │  AI Assistant   │                         │
│                        └─────────────────┘                         │
│                                                                     │
│                    ┌─────────────────────────┐                     │
│                    │   Start Chatting →      │                     │
│                    └─────────────────────────┘                     │
│                                                                     │
│                    Already have an account?                         │
│                    [ Sign In ] [ Learn More ]                       │
│                                                                     │
│                                                                     │
├─────────────────────────────────────────────────────────────────────┤
│                 Fast • Intelligent • Private                        │
└─────────────────────────────────────────────────────────────────────┘
```

### 2. Main Chat Interface (/chat)

```
┌─────────────────────────────────────────────────────────────────────┐
│ 🤖 AI Chat │ [Model: GPT-4 ▼] │         │ ⚙️ 🌙 👤 │              │
├──────────────────┬──────────────────────────────────────────────────┤
│ Conversations    │                Chat Area                         │
│ ┌──────────────┐ │ ┌──────────────────────────────────────────────┐│
│ │ [+ New Chat] │ │ │  Today's Chat                               ││
│ ├──────────────┤ │ ├──────────────────────────────────────────────┤│
│ │              │ │ │                                              ││
│ │ ▶ Today      │ │ │  👤 Hello, can you help me?                 ││
│ │   Chat 1     │ │ │                                              ││
│ │   Chat 2 ●   │ │ │  🤖 Of course! I'd be happy to help.       ││
│ │              │ │ │     What do you need assistance with?       ││
│ │ ▼ Yesterday  │ │ │                                              ││
│ │   Chat 3     │ │ │  👤 Calculate 15% tip on $84.50            ││
│ │   Chat 4     │ │ │                                              ││
│ │              │ │ │  ┌────────────────────────────────────┐     ││
│ │ ▼ This Week  │ │ │  │ 🔧 Agent used calculator...        │     ││
│ │   Chat 5     │ │ │  │ Input: 84.50 * 0.15                │     ││
│ │   Chat 6     │ │ │  │ Result: $12.68                     │     ││
│ │              │ │ │  └────────────────────────────────────┘     ││
│ │              │ │ │                                              ││
│ │ [Search...]  │ │ │  🤖 The 15% tip on $84.50 is $12.68        ││
│ │              │ │ │                                              ││
│ └──────────────┘ │ ├──────────────────────────────────────────────┤│
│                  │ │ ┌──────────────────────────────────────┐    ││
│                  │ │ │ Type a message...              [📎][➤]│    ││
│                  │ │ └──────────────────────────────────────┘    ││
│                  │ └──────────────────────────────────────────────┘│
├──────────────────┴──────────────────────────────────────────────────┤
│ 🟢 Connected │ Tokens: 1,234 │ Cost: $0.05 │ GPT-4                 │
└─────────────────────────────────────────────────────────────────────┘
```

### 3. Settings Dashboard (/settings)

```
┌─────────────────────────────────────────────────────────────────────┐
│ 🤖 AI Chat │ Settings                    │ ← Back to Chat          │
├──────────────────┬──────────────────────────────────────────────────┤
│ Settings Menu    │                Settings Content                   │
│ ┌──────────────┐ │ ┌──────────────────────────────────────────────┐│
│ │              │ │ │  Profile Settings                            ││
│ │ ▶ Profile    │ │ ├──────────────────────────────────────────────┤│
│ │ ▶ API Keys   │ │ │                                              ││
│ │ ▶ Usage      │ │ │  Email:     [user@example.com        ]      ││
│ │ ▶ Preferences│ │ │                                              ││
│ │ ▶ Billing    │ │ │  Name:      [John Doe                ]      ││
│ │              │ │ │                                              ││
│ │              │ │ │  Avatar:    [ Choose File ]                  ││
│ │              │ │ │                                              ││
│ │              │ │ │  Created:   January 1, 2024                  ││
│ │              │ │ │                                              ││
│ │              │ │ │  ┌─────────────┐  ┌──────────────┐          ││
│ │              │ │ │  │ Save Changes│  │    Cancel    │          ││
│ │              │ │ │  └─────────────┘  └──────────────┘          ││
│ │              │ │ │                                              ││
│ └──────────────┘ │ └──────────────────────────────────────────────┘│
└──────────────────┴──────────────────────────────────────────────────┘
```

### 4. API Keys Configuration (/settings/api-keys)

```
┌─────────────────────────────────────────────────────────────────────┐
│ 🤖 AI Chat │ Settings > API Keys         │ ← Back                  │
├──────────────────┬──────────────────────────────────────────────────┤
│ Settings Menu    │                API Keys Management                │
│ ┌──────────────┐ │ ┌──────────────────────────────────────────────┐│
│ │              │ │ │  Configure Your AI Providers                 ││
│ │   Profile    │ │ ├──────────────────────────────────────────────┤│
│ │ ● API Keys   │ │ │                                              ││
│ │   Usage      │ │ │  OpenAI API Key:                            ││
│ │   Preferences│ │ │  [sk-..............................]  [Test] ││
│ │   Billing    │ │ │  ✅ Valid                                    ││
│ │              │ │ │                                              ││
│ │              │ │ │  Anthropic API Key:                         ││
│ │              │ │ │  [.................................]  [Test] ││
│ │              │ │ │  ⚠️ Not configured                           ││
│ │              │ │ │                                              ││
│ │              │ │ │  Google AI API Key:                         ││
│ │              │ │ │  [.................................]  [Test] ││
│ │              │ │ │  ⚠️ Not configured                           ││
│ │              │ │ │                                              ││
│ │              │ │ │  [ + Add Custom Provider ]                   ││
│ │              │ │ │                                              ││
│ └──────────────┘ │ └──────────────────────────────────────────────┘│
└──────────────────┴──────────────────────────────────────────────────┘
```

### 5. Usage Analytics (/settings/usage)

```
┌─────────────────────────────────────────────────────────────────────┐
│ 🤖 AI Chat │ Settings > Usage            │ ← Back                  │
├──────────────────┬──────────────────────────────────────────────────┤
│ Settings Menu    │                Usage Statistics                   │
│ ┌──────────────┐ │ ┌──────────────────────────────────────────────┐│
│ │              │ │ │  This Month's Usage                          ││
│ │   Profile    │ │ ├──────────────────────────────────────────────┤│
│ │   API Keys   │ │ │                                              ││
│ │ ● Usage      │ │ │  ┌─────────────────────────────────────┐    ││
│ │   Preferences│ │ │  │     Token Usage (Daily)            │    ││
│ │   Billing    │ │ │  │     ▂▄▃▆█▄▂▅▃▄▆▃▂▄▅▇█▅▃▂▄        │    ││
│ │              │ │ │  └─────────────────────────────────────┘    ││
│ │              │ │ │                                              ││
│ │              │ │ │  Summary:                                    ││
│ │              │ │ │  ├─ Total Tokens:    45,678                  ││
│ │              │ │ │  ├─ Input Tokens:    23,456                  ││
│ │              │ │ │  ├─ Output Tokens:   22,222                  ││
│ │              │ │ │  ├─ Total Cost:      $2.34                   ││
│ │              │ │ │  └─ Tool Executions: 127                     ││
│ │              │ │ │                                              ││
│ │              │ │ │  By Model:                                   ││
│ │              │ │ │  • GPT-4:      $1.85 (79%)                  ││
│ │              │ │ │  • Claude-3:   $0.49 (21%)                  ││
│ └──────────────┘ │ └──────────────────────────────────────────────┘│
└──────────────────┴──────────────────────────────────────────────────┘
```

### 6. Authentication Pages (/auth/signin)

```
┌─────────────────────────────────────────────────────────────────────┐
│                           AI Chat Assistant                         │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│                                                                     │
│                    ┌───────────────────────────┐                    │
│                    │       Sign In             │                    │
│                    ├───────────────────────────┤                    │
│                    │                           │                    │
│                    │ Email:                    │                    │
│                    │ [........................]│                    │
│                    │                           │                    │
│                    │ Password:                 │                    │
│                    │ [........................]│                    │
│                    │                           │                    │
│                    │ [ ] Remember me           │                    │
│                    │                           │                    │
│                    │ ┌───────────────────────┐ │                    │
│                    │ │      Sign In →       │ │                    │
│                    │ └───────────────────────┘ │                    │
│                    │                           │                    │
│                    │ ─────── OR ──────        │                    │
│                    │                           │                    │
│                    │ [  Continue with Google ] │                    │
│                    │ [  Continue with GitHub ] │                    │
│                    │                           │                    │
│                    │ New user? [Sign Up]       │                    │
│                    └───────────────────────────┘                    │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

## Mobile Responsive Layouts

### Mobile Chat View (< 768px)

```
┌─────────────────────┐
│ ☰ AI Chat    👤     │
├─────────────────────┤
│  Today's Chat       │
├─────────────────────┤
│                     │
│ 👤 Hello!           │
│                     │
│ 🤖 Hi! How can I    │
│    help you today?  │
│                     │
│ 👤 Calculate tip    │
│                     │
│ ┌─────────────────┐ │
│ │🔧 Calculator... │ │
│ │Result: $12.68   │ │
│ └─────────────────┘ │
│                     │
│ 🤖 The tip is       │
│    $12.68           │
│                     │
│                     │
│                     │
├─────────────────────┤
│ [Type message...] ➤ │
├─────────────────────┤
│ 💬 Chats│⚙️│📊 Usage│
└─────────────────────┘
```

### Mobile Menu Drawer

```
┌─────────────────────┐
│ ← AI Chat           │
├─────────────────────┤
│                     │
│ Conversations       │
│ ─────────────      │
│ • Today's Chat      │
│ • Yesterday's Chat  │
│ • Project Planning  │
│ • Code Review       │
│                     │
│ ─────────────      │
│                     │
│ Settings            │
│ • Profile           │
│ • API Keys          │
│ • Usage             │
│ • Preferences       │
│                     │
│ ─────────────      │
│                     │
│ Help & Support      │
│ Sign Out            │
│                     │
└─────────────────────┘
```

## Component Designs

### Message Bubble (User)

```
                              ┌─────────────────────┐
                              │ Can you help me     │
                              │ with Python?        │
                              └─────────────────────┘
                                            12:34 PM
```

### Message Bubble (Assistant)

```
┌─────────────────────────────┐
│ Of course! I'd be happy to  │
│ help you with Python. What  │
│ would you like to know?     │
└─────────────────────────────┘
12:35 PM
```

### Tool Execution Card

```
┌──────────────────────────────────────────┐
│ 🔧 Agent used web_search                │
│ ────────────────────────────────────    │
│ Query: "Python async await tutorial"     │
│                                          │
│ ▼ Result (click to expand)              │
│ ┌────────────────────────────────────┐  │
│ │ Found 5 relevant articles...       │  │
│ │ 1. Python Async/Await Guide       │  │
│ │ 2. Understanding Coroutines...     │  │
│ └────────────────────────────────────┘  │
└──────────────────────────────────────────┘
```

### Model Selector Dropdown

```
┌─────────────────┐
│ GPT-4         ▼ │
├─────────────────┤
│ • GPT-4         │
│ • GPT-3.5       │
│ • Claude-3      │
│ • Claude-2      │
│ • Gemini Pro    │
│ • Llama 2       │
└─────────────────┘
```

### Status Indicators

```
🟢 Connected     - Real-time connection active
🟡 Connecting... - Establishing connection
🔴 Offline       - No connection
⏱️ Rate Limited  - Temporary restriction
```

## Color Scheme (CSS Custom Properties)

```css
/* Light Mode */
--bg-primary: #ffffff;
--bg-secondary: #f5f5f5;
--text-primary: #1a1a1a;
--text-secondary: #666666;
--accent: #0066cc;
--border: #e0e0e0;
--success: #00aa00;
--warning: #ff9900;
--error: #cc0000;

/* Dark Mode */
--bg-primary: #1a1a1a;
--bg-secondary: #2a2a2a;
--text-primary: #ffffff;
--text-secondary: #aaaaaa;
--accent: #4499ff;
--border: #3a3a3a;
```

## Responsive Breakpoints

- **Mobile**: < 768px (Single column, bottom navigation)
- **Tablet**: 768px - 1024px (Collapsible sidebar)
- **Desktop**: > 1024px (Full layout with sidebar)

## Interaction States

### Button States
```
Default:  [ Button Text ]
Hover:    [ Button Text ] (slight elevation)
Active:   [ Button Text ] (pressed appearance)
Disabled: [ Button Text ] (grayed out)
Loading:  [ ⟳ Loading... ]
```

### Input States
```
Empty:    [placeholder text...........]
Focused:  [|.........................]  (blue border)
Filled:   [User input text............]
Error:    [Invalid input..............]  (red border)
Disabled: [...........................]  (grayed out)
```

This comprehensive layout and UI documentation provides clear visual representations of all major interfaces and components in the application.