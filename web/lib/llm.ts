import { ExplainResponseSchema } from '@/types/database'; // We'll need to define this strict schema again or use simple parsing
import { z } from 'zod';

// We'll use a local mock if no key is present, but for now we assume key exists.
const GROQ_API_KEY = process.env.GROQ_API_KEY;

export type DefinitionResult = {
    term: string;
    definition: string;
    example: string;
    pronunciation: string | null;
}

export async function explainText(text: string): Promise<DefinitionResult> {
    if (!GROQ_API_KEY) {
        throw new Error("GROQ_API_KEY is missing");
    }

    try {
        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${GROQ_API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: "llama-3.1-8b-instant",
                messages: [{
                    role: "user",
                    content: `You are a dictionary assistant. Return valid JSON only.
                    Word: "${text}"
                    Format: { "term": string, "definition": string, "pronunciation": string, "example": string }
                    
                    Example:
                    {
                        "term": "Serendipity",
                        "definition": "The occurrence of events by chance in a happy or beneficial way.",
                        "pronunciation": "/ˌser.ənˈdɪp.ə.t̬i/",
                        "example": "It was pure serendipity that we met."
                    }`
                }],
                response_format: { type: "json_object" }
            })
        });

        if (!response.ok) {
            const err = await response.text();
            throw new Error(`Groq API Error: ${err}`);
        }

        const data = await response.json();
        const content = data.choices[0].message.content;
        const parsed = JSON.parse(content);

        return {
            term: parsed.term || text,
            definition: parsed.definition || "No definition found.",
            pronunciation: parsed.pronunciation || null,
            example: parsed.example || `The word "${text}" is used in context.`
        };

    } catch (e) {
        console.error("LLM Error:", e);
        // Fallback for demo
        return {
            term: text,
            definition: "Could not fetch definition (Check API Key).",
            pronunciation: null,
            example: "Error connecting to AI service."
        };
    }
}
