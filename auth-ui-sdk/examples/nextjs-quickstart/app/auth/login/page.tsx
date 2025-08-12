'use client'

import { AuthInline } from '@oneauth/nextjs'

export default function LoginPage() {
  return (
    <div style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      backgroundColor: '#f9fafb'
    }}>
      <AuthInline appName="NextJS Quickstart" />
    </div>
  )
}