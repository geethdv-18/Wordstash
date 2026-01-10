import { useEffect, useState } from 'react'
import './App.css'

const API_BASE = 'https://wordstash-web-geeths-projects-3b56fd43.vercel.app';

function App() {
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [inputUserId, setInputUserId] = useState('');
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
  }, []);

  const handleSaveUserId = () => {
    if (!inputUserId.trim()) return;

    chrome.storage.local.set({ userId: inputUserId.trim() }, () => {
      setUserId(inputUserId.trim());
      setInputUserId('');
    });
  };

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
      <div style={{ padding: '20px', width: '300px', fontFamily: 'system-ui, sans-serif' }}>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px', width: '300px', fontFamily: 'system-ui, sans-serif' }}>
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
              Logged in
            </p>
            {email && (
              <p style={{ fontSize: '12px', color: '#15803d', margin: '4px 0 0 0' }}>
                {email}
              </p>
            )}
          </div>

          <p style={{ fontSize: '13px', color: '#6b7280', marginBottom: '12px' }}>
            You can now save words! Just highlight any word on a webpage.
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
              color: '#dc2626',
              border: '1px solid #dc2626',
              borderRadius: '6px',
              padding: '10px',
              fontSize: '14px',
              fontWeight: 500,
              cursor: 'pointer'
            }}
          >
            Logout
          </button>
        </div>
      ) : (
        <div>
          <p style={{ fontSize: '14px', color: '#374151', marginBottom: '16px' }}>
            To save words, you need to connect your Wordstash account.
          </p>

          <div style={{ marginBottom: '16px' }}>
            <p style={{ fontSize: '13px', color: '#6b7280', marginBottom: '8px' }}>
              1. First, log in to Wordstash:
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
              Open Wordstash
            </button>
          </div>

          <div>
            <p style={{ fontSize: '13px', color: '#6b7280', marginBottom: '8px' }}>
              2. Then paste your User ID here:
            </p>
            <input
              type="text"
              value={inputUserId}
              onChange={(e) => setInputUserId(e.target.value)}
              placeholder="Paste your User ID"
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                fontSize: '14px',
                marginBottom: '8px',
                boxSizing: 'border-box'
              }}
            />
            <button
              onClick={handleSaveUserId}
              disabled={!inputUserId.trim()}
              style={{
                width: '100%',
                backgroundColor: inputUserId.trim() ? '#059669' : '#9ca3af',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                padding: '10px',
                fontSize: '14px',
                fontWeight: 500,
                cursor: inputUserId.trim() ? 'pointer' : 'not-allowed'
              }}
            >
              Connect Account
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
