'use client';

import { supabase } from '@/lib/supabase';
import { Word } from '@/types/database';
import { useEffect, useState } from 'react';

export default function Home() {
  const [user, setUser] = useState<any>(null);
  const [words, setWords] = useState<Word[]>([]);
  const [extensionConnected, setExtensionConnected] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchWords(session.user.id);
        notifyExtension(session.user);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchWords(session.user.id);
        notifyExtension(session.user);
      } else {
        // User logged out - clear extension data
        const dataEl = document.getElementById('wordstash-user-data');
        if (dataEl) {
          dataEl.removeAttribute('data-user-id');
          dataEl.removeAttribute('data-email');
        }
        window.dispatchEvent(new CustomEvent('wordstash-logout'));
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const notifyExtension = (userData: any) => {
    // Store user data in a hidden element for content script to read
    let dataEl = document.getElementById('wordstash-user-data');
    if (!dataEl) {
      dataEl = document.createElement('div');
      dataEl.id = 'wordstash-user-data';
      dataEl.style.display = 'none';
      document.body.appendChild(dataEl);
    }
    dataEl.setAttribute('data-user-id', userData.id);
    dataEl.setAttribute('data-email', userData.email);

    // Also dispatch event for any listeners
    window.dispatchEvent(new CustomEvent('wordstash-auth', {
      detail: {
        userId: userData.id,
        email: userData.email
      }
    }));
    setExtensionConnected(true);
    setTimeout(() => setExtensionConnected(false), 3000);
  };

  const fetchWords = async (userId: string) => {
    const { data } = await supabase
      .from('words')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (data) setWords(data as Word[]);
  };

  const handleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin }
    });
  };

  return (
    <div className="min-h-screen p-8 font-[family-name:var(--font-geist-sans)]">
      <header className="flex justify-between items-center mb-10">
        <h1 className="text-2xl font-bold">Wordstash</h1>
        {!user ? (
          <button onClick={handleLogin} className="bg-blue-600 text-white px-4 py-2 rounded">
            Login with Google
          </button>
        ) : (
          <div className="flex items-center gap-4">
            <span>{user.email}</span>
            <button onClick={() => supabase.auth.signOut()} className="text-red-500">Logout</button>
          </div>
        )}
      </header>

      {extensionConnected && (
        <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
          <p className="text-sm text-green-800 dark:text-green-200">
            Extension connected! You can now save words from any webpage.
          </p>
        </div>
      )}

      <main>
        {!user ? (
          <div className="text-center mt-20">
            <h2 className="text-xl">Please login to view your words.</h2>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {words.map(word => (
              <div key={word.id} className="border p-4 rounded shadow bg-white dark:bg-zinc-900">
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-lg capitalize">{word.term}</h3>
                  <span className="text-xs bg-gray-200 dark:bg-gray-800 px-2 py-1 rounded">
                    SRS: {word.srs_stage}
                  </span>
                </div>
                <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">{word.definition}</p>
                <p className="mt-2 text-xs italic text-gray-500">"{word.example}"</p>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
