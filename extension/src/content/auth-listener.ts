// Listen for auth events from the Wordstash web app
window.addEventListener('wordstash-auth', ((event: CustomEvent) => {
    const { userId, email } = event.detail;
    if (userId) {
        chrome.storage.local.set({ userId, email }, () => {
            console.log('Wordstash: User authenticated', email);
        });
    }
}) as EventListener);

// Listen for logout
window.addEventListener('wordstash-logout', () => {
    chrome.storage.local.remove(['userId', 'email'], () => {
        console.log('Wordstash: User logged out');
    });
});

// Check for existing user data (in case page loaded before this script)
function checkExistingAuth() {
    const dataEl = document.getElementById('wordstash-user-data');
    if (dataEl) {
        const userId = dataEl.getAttribute('data-user-id');
        const email = dataEl.getAttribute('data-email');
        if (userId) {
            // User is logged in - update storage
            chrome.storage.local.set({ userId, email }, () => {
                console.log('Wordstash: Found existing auth', email);
            });
        } else {
            // User is logged out (element exists but no user data) - clear storage
            chrome.storage.local.remove(['userId', 'email'], () => {
                console.log('Wordstash: No user found, cleared storage');
            });
        }
    }
}

// Check immediately and also after delays for React rendering
checkExistingAuth();
setTimeout(checkExistingAuth, 500);
setTimeout(checkExistingAuth, 1500);

// Also watch for DOM changes in case the user data element gets updated
const observer = new MutationObserver(() => {
    checkExistingAuth();
});

// Start observing once body is ready
if (document.body) {
    observer.observe(document.body, { childList: true, subtree: true, attributes: true });
} else {
    document.addEventListener('DOMContentLoaded', () => {
        observer.observe(document.body, { childList: true, subtree: true, attributes: true });
    });
}

console.log('Wordstash: Auth listener ready');
