# OneAuth React SDK

Add secure authentication to your React app in minutes with just a few lines of code.

## Quick Start

Get authentication working in your React app with 3 simple steps:

### 1. Install

```bash
npm install oneauth-react
```

### 2. Wrap your app

```jsx
// src/App.jsx
import { AuthProvider, SignedIn, SignedOut, SignInButton, UserButton, useAuth } from 'oneauth-react'

function AppContent() {
  const { user } = useAuth()
  
  return (
    <>
      <header style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem' }}>
        <h1>My App</h1>
        <SignedOut>
          <SignInButton />
        </SignedOut>
        <SignedIn>
          <UserButton />
        </SignedIn>
      </header>
      
      <main style={{ padding: '2rem', textAlign: 'center' }}>
        <SignedOut>
          <h2>Welcome! Please sign in to continue</h2>
        </SignedOut>
        
        <SignedIn>
          <h2>🎉 Welcome {user?.fullName || user?.email}!</h2>
        </SignedIn>
      </main>
    </>
  )
}

export default function App() {
  return (
    <AuthProvider config={{ 
      apiUrl: 'http://localhost:8080',
      authMode: 'password',
      providers: ['google', 'github']
    }}>
      <AppContent />
    </AuthProvider>
  )
}
```

### 3. That's it!

Your React app now has:
- ✅ Google & GitHub OAuth
- ✅ Email/password authentication  
- ✅ User sessions
- ✅ Sign in/out components
- ✅ Automatic user management

## Features

- 🚀 **Drop-in Components** - Ready-to-use authentication UI
- 🔐 **Secure by Default** - Built-in security best practices
- 🌐 **OAuth Providers** - GitHub, Google, and more
- ⚡ **TypeScript Ready** - Full TypeScript support
- 📱 **Responsive** - Works on all devices

## Available Components

| Component | Description |
|-----------|-------------|
| `<SignInButton />` | Shows sign in button when user is signed out |
| `<UserButton />` | Shows user avatar and menu when signed in |
| `<SignedIn>` | Only shows children when user is signed in |
| `<SignedOut>` | Only shows children when user is signed out |
| `<AuthModal />` | Full authentication modal |

## Configuration Options

```jsx
<AuthProvider config={{
  apiUrl: 'http://localhost:8080',          // Your OneAuth server
  authMode: 'password',                     // 'password' | 'passwordless' | 'oauth'
  providers: ['google', 'github'],         // OAuth providers
  enableVerificationInput: false,           // Require email verification
  alwaysFetchUser: false,                   // Always fetch user on load
  ui: {
    showUserEmail: true,                    // Show email in UI
    showSecuredBy: true,                    // Show "Secured by" text
    poweredByText: 'Powered by MyApp',      // Custom branding text
    oauthDisplayMode: 'redirect'            // 'popup' | 'redirect'
  },
  advanced: {
    debug: false                            // Enable debug mode
  }
}}>
```

## Theme Support

Customize the look of authentication components to match your app's design:

### Basic Theme Configuration

```jsx
<AuthProvider 
  config={/* ... */}
  theme={{
    '--primary': '#6366f1',
    '--primary-foreground': '#ffffff',
    '--background': '#ffffff',
    '--foreground': '#1f2937',
    '--border': '#e5e7eb',
    '--muted': '#f3f4f6',
    '--muted-foreground': '#6b7280',
    '--input': '#ffffff',
    '--ring': '#6366f1',
    '--radius': '0.5rem',
    '--destructive': '#ef4444',
  }}
>
```

### Theme Modes

1. **Custom Theme** - Pass CSS variables to customize colors
2. **Inherit Theme** - Use `theme="inherit"` to use your app's root CSS variables
3. **Disable Theme** - Use `theme={false}` to use SDK defaults without any external styling
4. **Default** - Omit theme prop to use SDK defaults

### Supported CSS Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `--primary` | Primary brand color | #111827 |
| `--primary-foreground` | Text on primary color | #ffffff |
| `--background` | Background color | #ffffff |
| `--foreground` | Main text color | #1f2937 |
| `--border` | Border color | #d1d5db |
| `--muted` | Muted background | #f3f4f6 |
| `--muted-foreground` | Muted text | #6b7280 |
| `--input` | Input background | #ffffff |
| `--ring` | Focus ring color | #6366f1 |
| `--radius` | Border radius | 8px |
| `--destructive` | Error color | #ef4444 |

## Get User Information

Access user data anywhere with the `useAuth` hook:

```jsx
import { useAuth } from 'oneauth-react'

function MyComponent() {
  const { user, isAuthenticated } = useAuth()

  if (!isAuthenticated) {
    return <div>Please sign in</div>
  }

  return (
    <div>
      <h2>Welcome {user.fullName}!</h2>
      <p>Email: {user.email}</p>
      <p>Provider: {user.registeredProviderName}</p>
    </div>
  )
}
```

## Custom Authentication Modal

Use `AuthModal` for a custom sign-in experience:

```jsx
import { AuthModal, useAuth } from 'oneauth-react'

function MyApp() {
  const { isModalOpen, hideModal } = useAuth()
  
  return (
    <>
      <SignInButton />
      
      <AuthModal 
        isOpen={isModalOpen} 
        onClose={hideModal}
        onSuccess={hideModal}
        appName="My App"
      />
    </>
  )
}
```

## Environment Variables

Set up your environment variables:

```env
# .env
VITE_ONE_AUTH_SERVER_URL=http://localhost:8080
```

Then use in your config:

```jsx
<AuthProvider config={{ 
  apiUrl: import.meta.env.VITE_ONE_AUTH_SERVER_URL || 'http://localhost:8080',
  // ... other config
}}>
```

## TypeScript Support

Full TypeScript support out of the box:

```tsx
import { useAuth, User } from 'oneauth-react'

function UserProfile() {
  const { user, isAuthenticated }: {
    user: User | null
    isAuthenticated: boolean
  } = useAuth()

  return (
    <div>
      {user?.fullName && <h2>{user.fullName}</h2>}
      <p>{user?.email}</p>
    </div>
  )
}
```

## Examples

Check out complete examples:
- [React Quickstart Example](https://github.com/one-access/one-auth-ui/tree/main/auth-ui-sdk/examples/react-quickstart)
- [React with TypeScript](https://github.com/one-access/one-auth-ui/tree/main/auth-ui-sdk/examples/react-typescript)

## Need Help?

- 📖 [Full Documentation](https://docs.oneauth.com)
- 🐛 [Report Issues](https://github.com/one-access/one-auth-ui/issues)
- 💬 [Community Support](https://github.com/one-access/one-auth-ui/discussions)

---

*Made with ❤️ by the OneAuth team*