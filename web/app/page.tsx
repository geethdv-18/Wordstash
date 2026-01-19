'use client';

import { supabase } from '@/lib/supabase';
import { Word } from '@/types/database';
import { useEffect, useState } from 'react';
import { WordCard } from '@/components/WordCard';
import { motion, AnimatePresence } from 'framer-motion';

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
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] selection:bg-[var(--accent)] selection:text-[var(--accent-foreground)]">

      {/* Header / Masthead */}
      <header className="border-b border-[var(--border)] sticky top-0 z-10 bg-[var(--background)]/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-serif font-bold tracking-tight">wordstash.</h1>
          </div>

          <div>
            {!user ? (
              <button
                onClick={handleLogin}
                className="bg-[var(--foreground)] text-[var(--background)] px-5 py-2 rounded-full font-medium text-sm hover:scale-105 transition-transform"
              >
                Sign In
              </button>
            ) : (
              <div className="flex items-center gap-6">
                <span className="text-sm font-mono text-[var(--muted-foreground)] hidden sm:inline-block">
                  {user.email}
                </span>
                <button
                  onClick={() => supabase.auth.signOut()}
                  className="text-sm font-medium hover:text-[var(--muted-foreground)] transition-colors"
                >
                  Log Out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Extension Notification */}
      <AnimatePresence>
        {extensionConnected && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="max-w-md mx-auto mt-6 p-4 bg-[var(--accent)] text-[var(--accent-foreground)] rounded-xl text-center shadow-lg"
          >
            <p className="text-sm font-medium">
              Extension connected! You can now save words.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="max-w-6xl mx-auto px-6 py-12">
        {!user ? (
          <div className="flex flex-col items-center justify-center py-20 text-center space-y-6">
            <h2 className="text-5xl md:text-7xl font-serif font-bold text-[var(--foreground)] max-w-3xl leading-[1.1]">
              Capture your vocabulary.
            </h2>
            <p className="text-xl text-[var(--muted-foreground)] max-w-lg leading-relaxed">
              The simplest way to collect, understand, and retain new words from around the web.
            </p>
            <button
              onClick={handleLogin}
              className="mt-8 bg-[var(--foreground)] text-[var(--background)] px-8 py-4 rounded-full font-medium text-lg hover:shadow-xl hover:-translate-y-1 transition-all"
            >
              Get Started with Google
            </button>
          </div>
        ) : (
          <div>
            {words.length === 0 ? (
              <div className="text-center py-20 border-2 border-dashed border-[var(--border)] rounded-3xl">
                <p className="text-xl font-serif text-[var(--muted-foreground)]">
                  Your stash is empty. Go read something.
                </p>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {words.map((word, i) => (
                  <WordCard key={word.id} word={word} index={i} />
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="py-12 text-center text-[var(--muted-foreground)] text-sm font-mono">
        <p>&copy; {new Date().getFullYear()} Wordstash. Keep reading.</p>
      </footer>
    </div>
  );
}
