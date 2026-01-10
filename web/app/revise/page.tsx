'use client';

import { supabase } from '@/lib/supabase';
import { Word } from '@/types/database';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function Revise() {
    const [queue, setQueue] = useState<Word[]>([]);
    const [current, setCurrent] = useState<Word | null>(null);
    const [revealed, setRevealed] = useState(false);
    const [finished, setFinished] = useState(false);

    useEffect(() => {
        fetchDueWords();
    }, []);

    const fetchDueWords = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        // Fetch words where next_review < now
        const now = new Date().toISOString();
        const { data } = await supabase
            .from('words')
            .select('*')
            .eq('user_id', user.id)
            .lte('next_review', now)
            .limit(10);

        if (data && data.length > 0) {
            setQueue(data as Word[]);
            setCurrent(data[0] as Word);
        } else {
            setFinished(true);
        }
    };

    const handleRate = async (rating: 'hard' | 'good' | 'easy') => {
        if (!current) return;

        // Simple SRS Logic
        let nextStage = current.srs_stage;
        let daysToAdd = 1;

        if (rating === 'easy') {
            nextStage = Math.min(5, current.srs_stage + 1);
            daysToAdd = Math.pow(2, nextStage); // 1, 2, 4, 8, 16, 32
        } else if (rating === 'hard') {
            nextStage = 0;
            daysToAdd = 0; // Review again today
        } else {
            // Good
            nextStage = current.srs_stage; // Stay
            daysToAdd = Math.pow(1.5, nextStage);
        }

        const nextDate = new Date();
        nextDate.setDate(nextDate.getDate() + daysToAdd);

        // Update DB
        await supabase
            .from('words')
            .update({ srs_stage: nextStage, next_review: nextDate.toISOString() })
            .eq('id', current.id);

        // Next card
        const nextQueue = queue.slice(1);
        if (nextQueue.length > 0) {
            setQueue(nextQueue);
            setCurrent(nextQueue[0]);
            setRevealed(false);
        } else {
            setCurrent(null);
            setFinished(true);
        }
    };

    if (finished) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center p-8">
                <h2 className="text-3xl font-bold mb-4">🎉 All caught up!</h2>
                <Link href="/" className="text-blue-600 underline">Back to Dashboard</Link>
            </div>
        );
    }

    if (!current) return <div className="p-8">Loading...</div>;

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-8 bg-gray-50 dark:bg-black">
            <div className="max-w-md w-full bg-white dark:bg-zinc-900 border rounded-xl shadow-lg p-10 text-center min-h-[300px] flex flex-col justify-between">
                <div>
                    <h2 className="text-4xl font-bold mb-8 capitalize">{current.term}</h2>

                    {revealed ? (
                        <div className="animate-in fade-in zoom-in duration-300">
                            <p className="text-lg text-gray-800 dark:text-gray-200 mb-4">{current.definition}</p>
                            <p className="text-sm italic text-gray-500">"{current.example}"</p>
                        </div>
                    ) : (
                        <p className="text-gray-400">Tap to reveal definition</p>
                    )}
                </div>

                <div className="mt-8">
                    {!revealed ? (
                        <button
                            onClick={() => setRevealed(true)}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition"
                        >
                            Reveal
                        </button>
                    ) : (
                        <div className="grid grid-cols-3 gap-3">
                            <button onClick={() => handleRate('hard')} className="bg-red-100 text-red-700 hover:bg-red-200 py-3 rounded font-medium">Again</button>
                            <button onClick={() => handleRate('good')} className="bg-blue-100 text-blue-700 hover:bg-blue-200 py-3 rounded font-medium">Good</button>
                            <button onClick={() => handleRate('easy')} className="bg-green-100 text-green-700 hover:bg-green-200 py-3 rounded font-medium">Easy</button>
                        </div>
                    )}
                </div>
            </div>
            <Link href="/" className="mt-8 text-sm text-gray-500 hover:underline">Exit Review</Link>
        </div>
    );
}
