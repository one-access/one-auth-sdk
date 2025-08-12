import { AuthProvider, SignedIn, SignedOut, SignInButton, UserButton, AuthModal, useAuth } from '@oneauth/react'

function AppContent() {
  const { isModalOpen, hideModal, user } = useAuth()
  const appName = "React Quickstart"
  
  return (
    <>
      <header style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', borderBottom: '1px solid #eee' }}>
        <h1>{appName}</h1>
        <SignedOut>
          <SignInButton className="button" />
        </SignedOut>
        <SignedIn>
          <UserButton />
        </SignedIn>
      </header>
      
      <main style={{ padding: '2rem', textAlign: 'center' }}>
        <SignedOut>
          <h2>Welcome! Please sign in to continue</h2>
          <h4>This is: {appName}</h4>
          <p>Choose your preferred authentication method:</p>
          <p>Or use the custom email/password authentication</p>
        </SignedOut>
        
        <SignedIn>
          <h2>🎉 Welcome {user?.fullName || user?.email}!</h2>
          <h4>This is: {appName}</h4>
          
          <div style={{ 
            margin: '2rem auto', 
            padding: '1.5rem', 
            border: '1px solid #ddd', 
            borderRadius: '12px', 
            maxWidth: '600px',
            backgroundColor: '#f9fafb'
          }}>
            <h3 style={{ marginTop: 0, marginBottom: '1rem', color: '#1f2937' }}>User Details:</h3>
            <div style={{ display: 'grid', gap: '0.75rem', fontSize: '14px' }}>
              <div><strong>Email:</strong> {user?.email}</div>
              <div><strong>Full Name:</strong> {user?.fullName || 'Not provided'}</div>
              <div><strong>Verified:</strong> {user?.userVerified ? '✅ Yes' : 'No'}</div>
              <div><strong>Provider:</strong> {user?.registeredProviderName || 'Unknown'}</div>
              <div><strong>Password-based:</strong> {user?.passwordBased ? '✅ Yes' : 'No'}</div>
              <div><strong>Roles:</strong> {user?.roles?.join(', ') || 'None'}</div>
              {user?.imageUrl && (
                <div style={{ marginTop: '0.5rem' }}>
                  <strong>Avatar:</strong>
                  <br />
                  <img 
                    src={user.imageUrl} 
                    alt="Profile" 
                    style={{ 
                      width: '60px', 
                      height: '60px', 
                      borderRadius: '50%', 
                      marginTop: '0.5rem',
                      border: '2px solid #e5e7eb'
                    }} 
                  />
                </div>
              )}
            </div>
          </div>
        </SignedIn>
      </main>
      
      {/* Auth modal for email/password authentication */}
      <AuthModal 
        isOpen={isModalOpen} 
        onClose={hideModal}
        onSuccess={hideModal}
        appName="OneAuth Quickstart"
      />
    </>
  )
}

export default function App() {
  return (
    <AuthProvider config={{ 
      apiUrl: import.meta.env.VITE_ONE_AUTH_SERVER_URL || 'http://localhost:8080',
      authMode: 'password',
      enableVerificationInput: false,
      alwaysFetchUser: false,
      providers: ['google', 'github'],
      ui: {
        showUserEmail: true,
        poweredByText: 'Example Auth UI',
      },
      advanced: {
        debug: true
      }
    }}>
      <AppContent />
    </AuthProvider>
  )
}