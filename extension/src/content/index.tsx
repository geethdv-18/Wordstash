
import { createRoot } from 'react-dom/client';
import Tooltip from './Tooltip';

let root: any = null;
let host: HTMLDivElement | null = null;

function cleanup() {
    if (root) {
        console.log("Unmounting previous root");
        root.unmount();
        root = null;
    }
    if (host) {
        host.remove();
        host = null;
    }
}

document.addEventListener('mouseup', (event) => {
    const selection = window.getSelection();
    console.log("MouseUp detected", selection?.toString());

    // Check if the click was inside our tooltip - if so, don't do anything
    if (host && host.contains(event.target as Node)) {
        console.log("Click inside tooltip, ignoring");
        return;
    }

    // Also check if click was inside shadow DOM (the actual tooltip content)
    if (host?.shadowRoot?.contains(event.target as Node)) {
        console.log("Click inside shadow DOM tooltip, ignoring");
        return;
    }

    const text = selection?.toString().trim() || '';

    // If no text selected, cleanup and return
    if (text.length === 0) {
        cleanup();
        return;
    }

    // Don't process selections that are too long or contain spaces (multiple words)
    // Using regex \s to catch any whitespace characters (spaces, tabs, newlines, non-breaking spaces)
    if (text.length > 50 || /\s/.test(text)) {
        console.log("Ignoring selection (too long or multiple words):", text);
        cleanup(); // Ensure previous tooltip is removed
        return;
    }

    console.log("Processing new selection (single word):", text);

    // Cleanup previous tooltip before creating new one
    cleanup();

    // Create fresh container
    const range = selection!.getRangeAt(0);
    const rect = range.getBoundingClientRect();

    host = document.createElement('div');
    host.id = 'vocab-host';
    document.body.appendChild(host);

    const shadow = host.attachShadow({ mode: 'open' });
    root = createRoot(shadow);

    root.render(
        <Tooltip
            key={text}
            text={text}
            position={{ x: rect.left + window.scrollX, y: rect.bottom + window.scrollY }}
            onClose={cleanup}
        />
    );
});
