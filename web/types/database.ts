export type Word = {
    id: string;
    user_id: string;
    term: string;
    definition: string;
    example: string;
    srs_stage: number; // 0-5
    next_review: string; // ISO Date
    created_at: string;
}

export type Database = {
    public: {
        Tables: {
            words: {
                Row: Word;
                Insert: Omit<Word, 'id' | 'created_at'>;
                Update: Partial<Omit<Word, 'id' | 'created_at'>>;
            }
        }
    }
}
