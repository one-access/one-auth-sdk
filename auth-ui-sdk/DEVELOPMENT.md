# OneAuth SDK Development Guide

## 🚀 Quick Start - Run Examples in 30 Seconds

```bash
# Clone, and navigate to auth-ui-sdk
git clone https://github.com/one-access/one-auth-ui.git && cd one-auth-ui && cd auth-ui-sdk
```

```bash
# Build the React and NextJs SDK
npm install && npm run build
```

```bash
# Run React Example (port 3000)
(lsof -t -i:3000 | xargs kill -9 2>/dev/null || true) && cd examples/react-quickstart && npm install && npm run dev -- --port 3000
```

```bash
# Run Next.js Example (port 3001)  
(lsof -t -i:3001 | xargs kill -9 2>/dev/null || true) && cd examples/nextjs-quickstart && npm install && PORT=3001 npm run dev
```

**That's it!** Visit:

- React: http://localhost:3000
- Next.js: http://localhost:3001

```bash
# If you are testing... And need to clean up, dist, node_modules, and build artifacts
npm run clean
```

## 🛠️ Development Setup

### Prerequisites

- Node.js >= 22.11.0
- npm or yarn
- Git

### Initial Setup

```bash
# Install dependencies for all packages
npm install

# Build all packages
npm run build

# Run tests
npm test
```

### Development Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Watch mode for all packages |
| `npm run build` | Build all packages |
| `npm run test` | Run all tests |
| `npm run lint` | Lint all packages |
| `npm run clean` | Clean all build artifacts |

## 🏗️ Project Structure

```ini
auth-ui-sdk/
├── packages/
│   ├── shared/          # Core authentication logic
│   │   ├── src/
│   │   │   ├── core/    # OneAuthClient, services
│   │   │   ├── ui/      # UI components & styles
│   │   │   └── types/   # TypeScript definitions
│   │   └── package.json
│   │
│   ├── react/           # React integration
│   │   ├── src/
│   │   │   ├── components/  # React components
│   │   │   ├── hooks/       # React hooks
│   │   │   └── providers/   # Context providers
│   │   └── package.json
│   │
│   └── nextjs/          # Next.js integration
│       ├── src/
│       │   ├── components/  # Next.js components
│       │   ├── middleware/  # Auth middleware
│       │   └── server/      # Server-side utilities
│       └── package.json
│
├── examples/
│   ├── react-quickstart/    # React example app
│   └── nextjs-quickstart/   # Next.js example app
│
└── package.json            # Workspace root
```

## 🔄 Framework Switching

### React → Next.js Migration

```diff
- import { AuthProvider } from '@oneauth/react'
+ import { AuthProvider } from '@oneauth/nextjs' // Just change the import.

// Components work the same way!
<AuthProvider config={authConfig}>
  <SignInButton />
  <UserButton />
</AuthProvider>
```

### Next.js Specific Features

```typescript
// middleware.ts - Protect routes
import { authMiddleware } from '@oneauth/nextjs/server'

export default authMiddleware({
  publicRoutes: ['/'],
  redirectUrl: '/login'
})

// Server components
import { currentUser } from '@oneauth/nextjs/server'

export default async function Page() {
  const user = await currentUser()
  return <h1>Welcome {user?.name}</h1>
}
```

## 🧪 Testing Your Integration

### 1. Unit Tests

```bash
# Run tests for specific package
npm test --workspace=packages/react

# Run all tests with coverage
npm test -- --coverage
```

### 2. Integration Testing

```bash
# Start test server (in another terminal)
cd ../one-auth/one-auth-app
./mvnw spring-boot:run

# Run integration tests
npm run test:integration
```

### 3. Manual Testing Checklist

- [✅] Login with email/password
- [✅] OAuth login (Google, GitHub)
- [ ] Email verification flow
- [ ] Password reset flow
- [ ] Token refresh
- [ ] Logout

## 🎨 Customizing Components

### Theme Customization

```typescript
const config = {
  apiUrl: process.env.ONE_AUTH_SERVER_URL || 'http://localhost:8080',
  ui: {
    theme: {
      primaryColor: '#007bff',
      fontFamily: 'Inter, sans-serif',
      borderRadius: '8px'
    }
  }
}
```

### Custom Components

```tsx
// Use hooks for custom UI
import { useAuth } from '@oneauth/react'

function CustomLoginForm() {
  const { login, isLoading } = useAuth()
  
  const handleSubmit = async (e) => {
    e.preventDefault()
    await login({ email, password })
  }
  
  return (
    <form onSubmit={handleSubmit}>
      {/* Your custom UI */}
    </form>
  )
}
```

## 🔧 Advanced Configuration

### Storage Adapters

```typescript
// Custom storage adapter
const customStorage = {
  getItem: async (key) => /* your implementation */,
  setItem: async (key, value) => /* your implementation */,
  removeItem: async (key) => /* your implementation */
}

const config = {
  advanced: {
    storage: customStorage
  }
}
```

### Security Options

```typescript
const config = {
  advanced: {
    security: {
      encryptTokens: true,      // Encrypt tokens in storage
    }
  }
}
```

## 📦 Adding New Features

### 1. Add to Shared Package

```typescript
// packages/shared/src/core/NewFeature.ts
export class NewFeature {
  // Implementation
}
```

### 2. Export from Package

```typescript
// packages/shared/src/index.ts
export { NewFeature } from './core/NewFeature'
```

### 3. Add React Integration

```typescript
// packages/react/src/hooks/useNewFeature.ts
export function useNewFeature() {
  // React-specific implementation
}
```

### 4. Add Next.js Integration

```typescript
// packages/nextjs/src/server/newFeature.ts
export function serverNewFeature() {
  // Next.js server-side implementation
}
```

## 🐛 Debugging

### Enable Debug Mode

```typescript
const config = {
  advanced: {
    debug: true  // Enables console logging
  }
}
```

### Common Issues

1. **CORS Errors**

   - Ensure API URL is correct
   - Check server CORS configuration

2. **Token Not Persisting**

   - Check storage permissions
   - Verify storage adapter

3. **OAuth Redirect Issues**

   - Verify redirect URI matches server config
   - Check allowed origins

## 📝 Code Style

- TypeScript for all source code
- ESLint + Prettier for formatting
- Conventional commits
- 100% type coverage

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing`)
3. Commit changes (`git commit -m 'feat: add amazing feature'`)
4. Push branch (`git push origin feature/amazing`)
5. Open Pull Request

## 📚 Resources

- [API Documentation](https://oneauth.dev/docs)
- [Example Apps](./examples)
- [Backend Setup](../one-auth/README.md)
- [Security Best Practices](./SECURITY.md)