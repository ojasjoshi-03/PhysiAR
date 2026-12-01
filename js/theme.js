(() => {
    const storageKey = 'physiar-theme';
    const root = document.documentElement;
    try {
        root.dataset.theme = localStorage.getItem(storageKey) === 'dark' ? 'dark' : 'light';
    } catch {
        root.dataset.theme = 'light';
    }
    document.addEventListener('DOMContentLoaded', () => {
        const buttons = document.querySelectorAll('[data-theme-toggle]');
        function updateButtons() {
            const dark = root.dataset.theme === 'dark';
            for (const button of buttons) {
                button.setAttribute('aria-pressed', String(dark));
                button.textContent = dark ? 'Light Mode' : 'Dark Mode';
            }
        }
        for (const button of buttons) {
            button.addEventListener('click', () => {
                root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
                try { localStorage.setItem(storageKey, root.dataset.theme); } catch { /* Keep the current page usable. */ }
                updateButtons();
            });
        }
        updateButtons();
    });
})();
