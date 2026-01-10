import { supabase } from '@/lib/supabase';
import { NextResponse } from 'next/server';

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export async function OPTIONS() {
    return NextResponse.json({}, { headers: corsHeaders });
}

export async function POST(req: Request) {
    try {
        if (req.method === 'OPTIONS') {
            return NextResponse.json({}, { headers: corsHeaders });
        }

        const body = await req.json();
        const { userId, term, definition, example } = body;

        if (!userId || !term || !definition) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400, headers: corsHeaders });
        }

        const { data, error } = await supabase.from('words').insert({
            user_id: userId,
            term: term,
            definition: definition,
            example: example || "",
            srs_stage: 0,
            next_review: new Date().toISOString()
        }).select();

        if (error) {
            console.error("DB Save Error:", error);
            return NextResponse.json({ error: error.message }, { status: 500, headers: corsHeaders });
        }

        return NextResponse.json(data[0], { headers: corsHeaders });

    } catch (e) {
        console.error("Save Word API Error:", e);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500, headers: corsHeaders });
    }
}
