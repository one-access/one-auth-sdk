# OneAuth SDK

**Add secure authentication to your React and Next.js apps in minutes**

Authentication shouldn't be complicated. OneAuth provides drop-in components that handle everything from sign-in to user management with just a few lines of code.

<div align="center">
    <img src="https://img.shields.io/npm/v/oneauth-react?label=React" alt="React Version" />
    <img src="https://img.shields.io/npm/dm/oneauth-react" alt="Downloads" />
    <img src="https://img.shields.io/npm/v/oneauth-nextjs?label=Next.js" alt="Next.js Version" />
    <img src="https://img.shields.io/npm/dm/oneauth-nextjs" alt="Downloads" />
    <img src="https://img.shields.io/github/license/one-access/one-auth-ui" alt="License" />
</div>

<div align="center">
  <table>
    <tr>
      <td><img src="./docs/Screenshot-1.png" alt="OneAuth Screenshot 1" width="400"/></td>
      <td><img src="./docs/Screenshot-2.png" alt="OneAuth Screenshot 2" width="400"/></td>
    </tr>
    <tr>
      <td><img src="./docs/Screenshot-3.png" alt="OneAuth Screenshot 3" width="400"/></td>
      <td><img src="./docs/Screenshot-4.png" alt="OneAuth Screenshot 4" width="400"/></td>
    </tr>
  </table>
</div>

## Why OneAuth?

**✅ Simple** - 3 lines of code to add authentication  
**✅ Secure** - Built-in security best practices  
**✅ Beautiful** - Pre-designed UI components  
**✅ Complete** - OAuth, email/password, user management  
**✅ Framework Support** - React and Next.js packages

## Quick Start - React

**1. Install**
```bash
npm install oneauth-react
```

**2. Add to your app**
```jsx
import { AuthProvider, SignedIn, SignedOut, SignInButton, UserButton } from 'oneauth-react'

export default function App() {
  return (
    <AuthProvider config={{
      apiUrl: 'http://localhost:8080',
      authMode: 'password',
      providers: ['google', 'github']
    }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem' }}>
        <h1>My App</h1>
        <SignedOut><SignInButton /></SignedOut>
        <SignedIn><UserButton /></SignedIn>
      </header>
      
      <main style={{ padding: '2rem', textAlign: 'center' }}>
        <SignedOut><h2>Welcome! Please sign in</h2></SignedOut>
        <SignedIn><h2>🎉 You're signed in!</h2></SignedIn>
      </main>
    </AuthProvider>
  )
}
```

**That's it!** Your app now has Google & GitHub OAuth + email/password authentication.

## Quick Start - Next.js

**1. Install**
```bash
npm install oneauth-nextjs
```

**2. Wrap your app**
```jsx
// app/layout.tsx
import { AuthProvider } from 'oneauth-nextjs'

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider config={{
          apiUrl: process.env.ONE_AUTH_SERVER_URL || 'http://localhost:8080',
          authMode: 'password',
          providers: ['google', 'github']
        }}>
          {children}
        </AuthProvider>
      </body>
    </html>
  )
}
```

**3. Use in any page**
```jsx
// app/page.tsx
'use client'
import { SignedIn, SignedOut, SignInButton, UserButton } from 'oneauth-nextjs'

export default function Home() {
  return (
    <>
      <header>
        <SignedOut><SignInButton /></SignedOut>
        <SignedIn><UserButton /></SignedIn>
      </header>
      <main>
        <SignedOut><h2>Please sign in</h2></SignedOut>
        <SignedIn><h2>Welcome back!</h2></SignedIn>
      </main>
    </>
  )
}
```

## What You Get

✅ **Pre-built Components** - `SignInButton`, `UserButton`, `SignedIn/Out`  
✅ **OAuth Providers** - Google, GitHub, and more  
✅ **Email/Password** - Traditional authentication  
✅ **User Management** - Profile, settings, sign out  
✅ **Session Handling** - Automatic token refresh  
✅ **TypeScript** - Full type safety  
✅ **Mobile Ready** - Responsive design

## Complete Examples

See OneAuth in action:

- **[React Example](./examples/react-quickstart)** - Complete React app setup
- **[Next.js Example](./examples/nextjs-quickstart)** - Next.js with App Router

Run an example:
```bash
cd examples/react-quickstart
npm install
npm run dev
```

## Available Packages

| Package | Description | Install |
|---------|-------------|---------|
| [`oneauth-react`](./packages/react) | React hooks and components | `npm install oneauth-react` |
| [`oneauth-nextjs`](./packages/nextjs) | Next.js with SSR support | `npm install oneauth-nextjs` |

## Get User Data

Access user information anywhere in your app:

```jsx
import { useAuth } from 'oneauth-react' // or 'oneauth-nextjs'

function UserProfile() {
  const { user, isAuthenticated } = useAuth()

  if (!isAuthenticated) return <div>Please sign in</div>

  return (
    <div>
      <h2>Welcome {user.fullName}!</h2>
      <p>Email: {user.email}</p>
      <p>Verified: {user.userVerified ? '✅ Yes' : 'No'}</p>
      <p>Provider: {user.registeredProviderName}</p>
    </div>
  )
}
```

## Configuration

Customize OneAuth for your needs:

```jsx
<AuthProvider config={{
  apiUrl: 'http://localhost:8080',          // Your OneAuth server
  authMode: 'password',                     // 'password' | 'passwordless' | 'oauth'
  providers: ['google', 'github'],         // OAuth providers
  enableVerificationInput: false,           // Require email verification
  alwaysFetchUser: false,                   // Always fetch user on load
  advanced: {
    debug: false                            // Enable debug mode
  }
}}>
```

## Environment Setup

```env
# .env (React) or .env.local (Next.js)
VITE_ONE_AUTH_SERVER_URL=http://localhost:8080    # For React
ONE_AUTH_SERVER_URL=http://localhost:8080         # For Next.js
```

## Documentation

- **[React Guide](./packages/react/README.md)** - Complete React documentation
- **[Next.js Guide](./packages/nextjs/README.md)** - Complete Next.js documentation

## Support

- 📖 [Documentation](https://docs.oneauth.com)
- 🐛 [Report Issues](https://github.com/one-access/one-auth-ui/issues)
- 💬 [Community Support](https://github.com/one-access/one-auth-ui/discussions)

---

*Made with ❤️ by the OneAuth team*
