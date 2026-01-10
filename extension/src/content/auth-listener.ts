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

console.log('Wordstash: Auth listener ready');
