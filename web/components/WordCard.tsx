'use client';

import { Word } from '@/types/database';
import { motion } from 'framer-motion';

interface WordCardProps {
    word: Word;
    index: number;
}

export function WordCard({ word, index }: WordCardProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.05, ease: "easeOut" }}
            className="group relative flex flex-col justify-between p-6 bg-[var(--card)] border border-[var(--border)] rounded-xl hover:shadow-lg hover:border-[var(--accent)] transition-all duration-300"
        >
            <div>
                <div className="flex justify-between items-start mb-2">
                    <h3 className="text-3xl font-serif text-[var(--foreground)] capitalize group-hover:text-[var(--accent-foreground)] transition-colors">
                        {word.term}
                    </h3>
                    <span className="text-xs font-mono uppercase tracking-wider text-[var(--muted-foreground)] border border-[var(--border)] px-2 py-1 rounded-full">
                        {word.srs_stage}
                    </span>
                </div>

                <p className="text-[var(--foreground)] leading-relaxed text-lg mb-4 font-sans">
                    {word.definition}
                </p>
            </div>

            <div className="mt-4 pt-4 border-t border-[var(--border)]">
                <p className="font-serif italic text-[var(--muted-foreground)] text-sm leading-6">
                    "{word.example}"
                </p>
            </div>
        </motion.div>
    );
}
