import { useEffect, useState } from 'react';

export default function Tooltip({ text, position, onClose }: { text: string, position: { x: number, y: number }, onClose: () => void }) {
    const [def, setDef] = useState<{ definition: string, example: string } | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        // Call API to Explain (No Save)
        fetch('http://localhost:3000/api/explain', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text })
        })
            .then(res => res.json())
            .then(data => {
                setDef(data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, [text]);

    const handleSave = () => {
        if (!def) return;
        setSaving(true);

        fetch('http://localhost:3000/api/words', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                term: text,  // API expects "term", not "text"
                definition: def.definition,
                example: def.example,
                userId: 'cce013ad-1e38-42e6-bd6d-29b8999cbee7' // Using hardcoded ID for loop testing
            })
        })
            .then(res => {
                if (res.ok) {
                    setSaved(true);
                }
                setSaving(false);
            })
            .catch(err => {
                console.error(err);
                setSaving(false);
            });
    };

    return (
        <div style={{
            position: 'absolute',
            top: position.y + 10,
            left: position.x,
            background: 'white',
            border: '1px solid #e5e7eb',
            padding: '16px',
            borderRadius: '12px',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
            zIndex: 2147483647, // Max z-index
            maxWidth: '320px',
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol"',
            color: '#1f2937'
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '8px' }}>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 600, color: '#111827' }}>{text}</h3>
                <button
                    onClick={onClose}
                    style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#9ca3af', padding: '4px' }}
                >✕</button>
            </div>

            {loading ? (
                <div style={{ color: '#6b7280', fontSize: '14px' }}>Defining...</div>
            ) : def ? (
                <>
                    <p style={{ fontSize: '14px', lineHeight: '1.5', margin: '0 0 12px 0', color: '#374151' }}>{def.definition}</p>
                    <div style={{ fontSize: '13px', color: '#6b7280', fontStyle: 'italic', marginBottom: '16px', borderLeft: '2px solid #e5e7eb', paddingLeft: '8px' }}>
                        "{def.example}"
                    </div>

                    {!saved ? (
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            style={{
                                width: '100%',
                                backgroundColor: '#2563eb', // Blue-600
                                color: 'white',
                                border: 'none',
                                borderRadius: '6px',
                                padding: '8px 12px',
                                fontSize: '14px',
                                fontWeight: 500,
                                cursor: saving ? 'wait' : 'pointer',
                                transition: 'background-color 0.2s'
                            }}
                        >
                            {saving ? 'Saving...' : 'Save Word'}
                        </button>
                    ) : (
                        <div style={{
                            width: '100%',
                            textAlign: 'center',
                            color: '#059669', // Green-600
                            fontSize: '14px',
                            fontWeight: 500,
                            padding: '8px'
                        }}>
                            ✓ Saved!
                        </div>
                    )}
                </>
            ) : (
                <p style={{ color: '#ef4444', fontSize: '14px' }}>Failed to load definition.</p>
            )}
        </div>
    );
}
