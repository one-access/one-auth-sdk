import { AuthProvider } from '@oneauth/nextjs'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Theme Options:
  // 1. Pass CSS variables to match your app's design
  const theme = {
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
  }
  
  // 2. Or use theme="inherit" to read from your app's CSS
  // 3. Or use theme={false} to disable theming completely
  // 4. Or omit theme prop to use SDK defaults

  return (
    <html lang="en">
      <body>
        <AuthProvider 
          config={{ 
            apiUrl: process.env.ONE_AUTH_SERVER_URL || 'http://localhost:8080',
            appName: "NeuroQAI",
            authMode: 'password',
            enableVerificationInput: false,
            alwaysFetchUser: false,
            providers: ['google', 'github'],
            ui: {
                poweredByText: "Secured By OneAccess"
            },
            advanced: {
              debug: true
            }
          }}
          theme={theme}
        >
          {children}
        </AuthProvider>
      </body>
    </html>
  )
}