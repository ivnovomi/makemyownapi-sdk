# MakeMyOwnAPI SDK 🛠️
> *The bridge between your code and our magic.*

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![npm version](https://badge.fury.io/js/makemyownapi-sdk.svg)](https://badge.fury.io/js/makemyownapi-sdk)

Welcome to the **MakeMyOwnAPI SDK**. This is the official TypeScript/JavaScript client that lets you interact with the MakeMyOwnAPI platform. It abstracts away the HTTP calls, handles authentication state, and provides a type-safe interface for your data.

## 📦 Installation

```bash
npm install makemyownapi-sdk
# or
yarn add makemyownapi-sdk
# or
pnpm add makemyownapi-sdk
```

## 🚀 Initialization

To start using the SDK, you need to initialize the `Make` client with your API Key.

```typescript
import { Make } from 'makemyownapi-sdk';

const make = new Make({
    apiKey: 'pk_test_123456789', // Your Public/Private API Key
    baseUrl: 'https://api.makemyownapi.com', // Optional: Defaults to production
    auth: {
        autoPersistSession: true, // Default: true (Uses localStorage in browser)
        storageKey: 'myapp:session' // Optional: Custom storage key
    }
});
```

---

## 🔐 Authentication

The `auth` module handles user sessions, sign-ups, and token management automatically.

### Sign Up
Create a new user account.

```typescript
const { user, session } = await make.auth.signUp({
    email: 'kafka@existential.com',
    password: 'metamorphosis',
    data: { // Custom user data
        role: 'writer',
        mood: 'angst'
    }
});
```

### Sign In
Authenticate an existing user.

```typescript
const { user, session } = await make.auth.signIn({
    email: 'kafka@existential.com',
    password: 'metamorphosis'
});

console.log(`Welcome back, ${user.email}`);
```

### Get Current User
Access the currently authenticated user synchronously.

```typescript
const user = make.auth.user;
if (user) {
    console.log('User ID:', user.id);
}
```

### Sign Out
Ends the session and clears local storage.

```typescript
await make.auth.signOut();
```

---

## 💾 Database

The `database` module provides a fluent interface to query your collections. It supports filtering, sorting, pagination, and projection.

### Accessing a Resource
Use the `resource<T>(name)` method to target a specific collection.

```typescript
interface Post {
    id: string;
    title: string;
    views: number;
    published: boolean;
}

const posts = make.database.resource<Post>('posts');
```

### Creating Records
```typescript
const newPost = await posts.create({
    title: 'The Art of API Design',
    views: 0,
    published: true
});
```

### Querying (Find)
We support a powerful filtering syntax similar to Prisma or MongoDB.

```typescript
const results = await posts.find(
    {
        // Filter
        published: true,
        views: { gte: 100 }, // Greater than or equal to 100
        title: { contains: 'API' }
    },
    {
        // Options
        limit: 10,
        sort: { views: 'desc' },
        select: ['id', 'title'] // Only fetch these fields
    }
);

console.log(results.data); // Array of posts
console.log(results.meta); // Pagination info { total, hasMore, ... }
```

### Get by ID
```typescript
const post = await posts.get('post_123');
```

### Update
```typescript
const updated = await posts.update('post_123', {
    views: 101
});
```

### Delete
```typescript
await posts.delete('post_123');
```

---

## ☁️ Storage

The `storage` module handles file uploads and management.

### Upload a File
Works with `File`, `Blob` (Browser) or `Buffer` (Node.js).

```typescript
// Browser example with input[type="file"]
const file = fileInput.files[0];

const uploadedFile = await make.storage.upload(file, {
    path: 'avatars/user_123.png', // Optional: Custom path
    public: true // Optional: Make it publicly accessible
});

console.log(uploadedFile.url);
```

### List Files
```typescript
const files = await make.storage.list('avatars/');
```

### Delete File
```typescript
await make.storage.delete('avatars/user_123.png');
```

---

## ⚡ Realtime

The `realtime` module allows you to subscribe to events via WebSockets. It handles reconnection and authentication automatically.

### Subscribe to a Channel
```typescript
make.realtime.subscribe('chat:general', (message) => {
    console.log('New message:', message.payload);
});
```

### Emit an Event
```typescript
make.realtime.emit('chat:general', 'message', {
    text: 'Hello World!',
    timestamp: Date.now()
});
```

---

## ⚙️ Advanced: Architecture

This SDK follows a **Hexagonal Architecture** (Ports and Adapters). The core logic is decoupled from the network layer via the `Transport` interface.

### HttpTransport (Default)
Uses `fetch` to communicate with the API. Used by default in client-side applications.

### LocalTransport (Server-Side / SSR)
If you are running this SDK on the same server as the API (e.g., in a Next.js API route or a microservice), you can bypass HTTP calls entirely for maximum performance.

```typescript
import { Make, LocalTransport } from 'makemyownapi-sdk';
import { internalApiHandler } from '@/api/handler'; // Your internal handler

const make = new Make({
    apiKey: '...',
    transport: new LocalTransport(internalApiHandler)
});
```

This allows your code to look exactly the same whether it runs on the client or the server, but with optimized performance on the backend.

---

## 🤝 Contributing

We welcome contributions! Please read our [CONTRIBUTING.md](CONTRIBUTING.md) for details on our code of conduct, and the process for submitting pull requests.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
