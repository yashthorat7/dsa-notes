import { appState, loadProblems } from './state.js?v=3.1';
import { initTheme } from './theme.js?v=3.1';
import { initMarkdownRenderer } from './markdown.js?v=3.1';
import { setupSmartScrollHeader, setupHeaderButtons } from './nav.js?v=3.1';
import { setupSearch, setupTrackerFilters, setupGlobalClickListeners } from './tracker.js?v=3.1';
import { handleRoute, onMarkdownClick, isSolutionRoute } from './router.js?v=3.1';

document.addEventListener('DOMContentLoaded', async () => {
    initTheme();
    initMarkdownRenderer();
    setupHeaderButtons(isSolutionRoute);
    setupSmartScrollHeader();
    setupSearch();
    setupTrackerFilters();
    setupGlobalClickListeners();

    await loadProblems();

    window.addEventListener('hashchange', () => handleRoute(window.location.hash));

    const markdownContainer = document.getElementById('markdown-container');
    if (markdownContainer) {
        markdownContainer.addEventListener('click', onMarkdownClick);
    }

    if ('scrollRestoration' in history) {
        history.scrollRestoration = 'manual';
    }

    window.addEventListener('scroll', () => {
        if (!appState.isRestoringScroll && !appState.shouldRestoreScroll) {
            localStorage.setItem('cpp_dsa_last_scroll', window.scrollY);
        }
    }, { passive: true });

    // restore last visited route or load default
    const savedHash = localStorage.getItem('cpp_dsa_last_hash');
    let initialHash = window.location.hash;
    if (!initialHash || initialHash === '#' || initialHash === '#index') {
        if (savedHash && savedHash !== '#index' && savedHash !== '#') {
            initialHash = savedHash;
            window.location.hash = savedHash;
        }
    }

    if (initialHash) {
        appState.shouldRestoreScroll = true;
    }
    handleRoute(initialHash);
});
