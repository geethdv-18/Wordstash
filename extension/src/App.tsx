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
      <div style={{ padding: '24px', width: '300px' }}>
        <p style={{ opacity: 0.5 }}>Loading...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px', width: '300px' }}>
      <header style={{ marginBottom: '24px', display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <h1 style={{ fontSize: '24px', margin: 0 }}>wordstash.</h1>
        <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: userId ? 'var(--accent)' : 'var(--muted-foreground)' }}></div>
      </header>

      {userId ? (
        <div>
          <div style={{
            backgroundColor: 'var(--muted)',
            borderRadius: '12px',
            padding: '16px',
            marginBottom: '20px'
          }}>
            <p style={{ fontSize: '13px', color: 'var(--foreground)', margin: 0, fontWeight: 500 }}>
              Connected as
            </p>
            {email && (
              <p style={{ fontSize: '13px', opacity: 0.7, margin: '4px 0 0 0', fontFamily: 'monospace' }}>
                {email}
              </p>
            )}
          </div>

          <p style={{ fontSize: '14px', lineHeight: '1.6', marginBottom: '24px', opacity: 0.8 }}>
            Highlight any word to capture it.
          </p>

          <div style={{ display: 'flex', gap: '8px', flexDirection: 'column' }}>
            <button
              onClick={openWebApp}
              className="primary"
              style={{ width: '100%' }}
            >
              View Stash
            </button>

            <button
              onClick={handleLogout}
              style={{ width: '100%', opacity: 0.6 }}
            >
              Disconnect
            </button>
          </div>
        </div>
      ) : (
        <div>
          <p style={{ fontSize: '15px', lineHeight: '1.5', marginBottom: '24px' }}>
            Capture and retain new vocabulary as you browse.
          </p>

          <button
            onClick={openWebApp}
            className="primary"
            style={{ width: '100%' }}
          >
            Sign In to Wordstash
          </button>
        </div>
      )}
    </div>
  )
}

export default App
