
This is an empty dir.

Please design and implement a tool equipped chat bot with next js and assistant ui and vercel ai sdk, including unit and integration playwright tests. Should include a chat as well as persistence runtime. The persistence should use a server side sqlite3 instance ready for migration to PostgreSQL via a database adapter to and from storage and app.The tools should render as UI items in chat thread ("Agent used to
ol X... result: Y" type UX). App should have model selection built in as an optional feature. App should track API usage tokens and $ cost in relevant storage mechanisms in a per user per action basis. 

Requirements

- Design is simple and elegant using CSS modules (No tailwind) -- Mobile compatible
- As few files as possible with as few lines as possible
- No useEffect. Only when absolutely necessary
- PWA basics
- Safari compatible

Hook up ready to plug in an API key, but have the assistant "respond" with a dummy msg saying "Message received! Plug in an API key to start chatting."

Tips

- Find and clone ai sdk source, and assistant ui source, and next js source to indepdenent & gitignored top level directories. Rely on analysis on these + also node_modules of app to inform designs and implementation.
- Design tests meaningfully, no reward hacking or bending tests to meet bad code. 