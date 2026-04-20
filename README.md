# one-auth-ui

Client SDK for the `one-auth` server. Three npm packages — headless React hooks, a Next.js wrapper with middleware, and a shared core — published from one monorepo.

---

## Where it fits

```
 ┌────────────────────────────┐
 │  app layer                 │
 │  ┌──────────────────────┐  │       ┌──────────────┐
 │  │ landing-page-web     │──┼──┐    │              │
 │  │ platform-dashboard   │──┼──┤    │   one-auth   │
 │  └──────────────────────┘  │  │    │  (Java API)  │
 │  ┌──────────────────────┐  │  │    │              │
 │  │ one-auth-ui ◀── you  │◀─┼──┘    │              │
 │  │            are here  │──┼──────▶│              │
 │  └──────────────────────┘  │       └──────────────┘
 └────────────────────────────┘
```

Every UI in one-access imports this SDK. It owns session storage, login/logout flows, and the component surface; it never re-implements auth.

---

## What it does

- Ships three packages — `oneauth-shared` (core), `oneauth-react` (hooks + components), `oneauth-nextjs` (middleware + SSR).
- Exports headless components: `<SignInButton/>`, `<UserButton/>`, `<SignedIn/>`, `<SignedOut/>`, `<AuthInline/>`, plus an `<AuthProvider/>` root and a `useAuth()` hook.
- For Next.js: ships a `middleware` entry that gates routes via the `oneauth_token` cookie before the request reaches the app.

---

## Architecture

```
auth-ui-sdk/
├── package.json              # npm workspaces root
├── pnpm-workspace.yaml       # also pnpm-compatible
├── packages/
│   ├── shared/               # @oneauth/shared — token/API/URL primitives
│   │   └── src/{core,ui}     # framework-agnostic
│   ├── react/                # @oneauth/react — hooks + components
│   │   └── src/{providers,hooks,components,guards}
│   └── nextjs/               # @oneauth/nextjs — SSR + middleware
│       └── src/{providers,hooks,components,guards,middleware,server}
└── examples/
    ├── react-quickstart/     # Vite + React
    └── nextjs-quickstart/    # Next.js App Router
```

```mermaid
flowchart LR
    shared[oneauth-shared<br/>tokens · API client · types]
    react[oneauth-react<br/>hooks · context · components]
    nextjs[oneauth-nextjs<br/>+ middleware<br/>+ server helpers]
    reactApp[examples/react-quickstart]
    nextApp[examples/nextjs-quickstart]
    shared --> react --> nextjs
    react --> reactApp
    nextjs --> nextApp
```

Each package builds with `tsup` (ESM + CJS + `.d.ts`). Peer deps keep React out of the bundle.

---

## Core concepts

- **Three packages, one core.** `oneauth-shared` owns the API client, token types, and URL helpers — no React. `oneauth-react` adds hooks and context. `oneauth-nextjs` wraps the React package and adds middleware + server-side session helpers. Each package imports only what's below it.
- **Storage differs by runtime.** Plain React stores the session in `localStorage`. Next.js stores it in an `oneauth_token` cookie so middleware and SSR can see it on the first request — no hydration round-trip, no flash of unauthenticated UI.
- **Middleware as a separate entry.** `oneauth-nextjs/middleware` is imported directly from `middleware.ts` to gate routes before React runs. Keeping it out of the main entry means the middleware bundle stays small and runtime-compatible with the Edge runtime.
- **Headless components.** Nothing imports a UI framework. `<SignInButton/>` renders a `<button>`; styling is the host app's problem. The SDK never collides with Shadcn, MUI, or Tailwind.
- **Peer-dep React, bundled everything else.** `react` and `react-dom` are peer dependencies (`>=16.8`). The core API client and JWT parsing ship inside the package so consumers don't pick a fetch client.

---

## Run it

```bash
cd auth-ui-sdk

# Install + build every package (shared first, then react, then nextjs)
npm install
npm run build

# Run an example
npm run dev:examples:setup
npm run dev:nextjs        # http://localhost:3000
npm run dev:react         # http://localhost:5173
```

`ONE_AUTH_SERVER_URL` (or `NEXT_PUBLIC_ONE_AUTH_SERVER_URL` in Next.js) points each example at a running `one-auth` backend. Defaults to `http://localhost:8080`.

---

## Use it in a host app

### React
```tsx
import { AuthProvider, SignInButton, SignedIn, SignedOut, UserButton } from 'oneauth-react';

<AuthProvider serverUrl={import.meta.env.VITE_ONE_AUTH_SERVER_URL}>
  <SignedOut><SignInButton/></SignedOut>
  <SignedIn><UserButton/></SignedIn>
</AuthProvider>
```

### Next.js
```tsx
// app/layout.tsx
import { AuthProvider } from 'oneauth-nextjs';
<AuthProvider serverUrl={process.env.NEXT_PUBLIC_ONE_AUTH_SERVER_URL!}>{children}</AuthProvider>
```
```ts
// middleware.ts
export { authMiddleware as middleware } from 'oneauth-nextjs/middleware';
export const config = { matcher: ['/dashboard/:path*'] };
```

---

## Extend it

- **Add a social provider on the client:** add its identifier to the provider list in the `<SignInButton providers={...}/>` prop; the backend must have the OAuth2 registration for it in `one-auth`.
- **Change session storage:** pass a `storage` adapter to `<AuthProvider/>` (implements `getItem`/`setItem`/`removeItem`) — lets you swap localStorage for IndexedDB or a custom cookie.
- **Add a new consumer example:** drop a folder into `examples/` and add an npm script to the root `package.json`.

---

## Links

- Development guide: [auth-ui-sdk/DEVELOPMENT.md](auth-ui-sdk/DEVELOPMENT.md)
- Release process: [auth-ui-sdk/RELEASE.md](auth-ui-sdk/RELEASE.md)
- Auth server: [../one-auth/](../one-auth/)
- Example consumers: [../landing-page-web/](../landing-page-web/) · [../platform-dashboard-ui/](../platform-dashboard-ui/)
