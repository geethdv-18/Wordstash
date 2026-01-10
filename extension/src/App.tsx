import { useEffect, useState } from 'react'
import './App.css'

const API_BASE = 'https://wordstash-web-geeths-projects-3b56fd43.vercel.app';

function App() {
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load saved user from chrome.storage
    chrome.storage.local.get(['userId', 'email'], (result: { userId?: string; email?: string }) => {
      if (result.userId) {
        setUserId(result.userId);
        setEmail(result.email || null);
      }
      setLoading(false);
    });

    // Listen for storage changes (when user logs in on web app)
    const handleStorageChange = (changes: { [key: string]: chrome.storage.StorageChange }) => {
      if (changes.userId) {
        setUserId(changes.userId.newValue as string | null);
      }
      if (changes.email) {
        setEmail(changes.email.newValue as string | null);
      }
    };

    chrome.storage.local.onChanged.addListener(handleStorageChange);
    return () => chrome.storage.local.onChanged.removeListener(handleStorageChange);
  }, []);

  const handleLogout = () => {
    chrome.storage.local.remove(['userId', 'email'], () => {
      setUserId(null);
      setEmail(null);
    });
  };

  const openWebApp = () => {
    window.open(API_BASE, '_blank');
  };

  if (loading) {
    return (
      <div style={{ padding: '20px', width: '280px', fontFamily: 'system-ui, sans-serif' }}>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px', width: '280px', fontFamily: 'system-ui, sans-serif' }}>
      <h1 style={{ fontSize: '20px', marginBottom: '16px', color: '#111827' }}>Wordstash</h1>

      {userId ? (
        <div>
          <div style={{
            backgroundColor: '#f0fdf4',
            border: '1px solid #86efac',
            borderRadius: '8px',
            padding: '12px',
            marginBottom: '16px'
          }}>
            <p style={{ fontSize: '14px', color: '#166534', margin: 0 }}>
              Connected
            </p>
            {email && (
              <p style={{ fontSize: '12px', color: '#15803d', margin: '4px 0 0 0' }}>
                {email}
              </p>
            )}
          </div>

          <p style={{ fontSize: '13px', color: '#6b7280', marginBottom: '12px' }}>
            Highlight any word on a webpage to get its definition and save it.
          </p>

          <button
            onClick={openWebApp}
            style={{
              width: '100%',
              backgroundColor: '#2563eb',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              padding: '10px',
              fontSize: '14px',
              fontWeight: 500,
              cursor: 'pointer',
              marginBottom: '8px'
            }}
          >
            View My Words
          </button>

          <button
            onClick={handleLogout}
            style={{
              width: '100%',
              backgroundColor: 'transparent',
              color: '#6b7280',
              border: '1px solid #d1d5db',
              borderRadius: '6px',
              padding: '10px',
              fontSize: '14px',
              fontWeight: 500,
              cursor: 'pointer'
            }}
          >
            Disconnect
          </button>
        </div>
      ) : (
        <div>
          <p style={{ fontSize: '14px', color: '#374151', marginBottom: '16px' }}>
            Log in to Wordstash to start saving words.
          </p>

          <button
            onClick={openWebApp}
            style={{
              width: '100%',
              backgroundColor: '#2563eb',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              padding: '10px',
              fontSize: '14px',
              fontWeight: 500,
              cursor: 'pointer'
            }}
          >
            Login to Wordstash
          </button>

          <p style={{ fontSize: '12px', color: '#9ca3af', marginTop: '12px', textAlign: 'center' }}>
            Your account will connect automatically after login.
          </p>
        </div>
      )}
    </div>
  )
}

export default App
