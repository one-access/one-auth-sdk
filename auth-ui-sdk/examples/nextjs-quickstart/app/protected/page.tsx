'use client'

import { ProtectedRoute } from '@oneauth/nextjs'

export default function ProtectedPage() {
  return (
    <ProtectedRoute
      fallback={<div>Loading...</div>}
    >
      <div style={{ padding: '2rem' }}>
        <h1>Protected Page</h1>
        <p>You can only see this page if you're authenticated!</p>
        <p>If you weren't authenticated, you would have been redirected to login.</p>
      </div>
    </ProtectedRoute>
  )
}