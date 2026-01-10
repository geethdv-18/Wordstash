// Listen for auth events from the Wordstash web app
window.addEventListener('wordstash-auth', ((event: CustomEvent) => {
    const { userId, email } = event.detail;
    if (userId) {
        chrome.storage.local.set({ userId, email }, () => {
            console.log('Wordstash: User authenticated', email);
        });
    }
}) as EventListener);

// Also listen for logout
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
            chrome.storage.local.set({ userId, email }, () => {
                console.log('Wordstash: Found existing auth', email);
            });
        }
    }
}

// Check immediately and also after a short delay (React may not have rendered yet)
checkExistingAuth();
setTimeout(checkExistingAuth, 500);
setTimeout(checkExistingAuth, 1500);

console.log('Wordstash: Auth listener ready');
