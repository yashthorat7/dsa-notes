import { appState, loadProblems } from './state.js?v=5.1';
import { initTheme } from './theme.js?v=5.1';
import { initMarkdownRenderer } from './markdown.js?v=5.1';
import { setupSmartScrollHeader, setupHeaderButtons } from './nav.js?v=5.1';
import { setupSearch, setupTrackerFilters, setupGlobalClickListeners } from './tracker.js?v=5.1';
import { handleRoute, onMarkdownClick, isSolutionRoute, isChapterRoute } from './router.js?v=5.1';

document.addEventListener('DOMContentLoaded', async () => {
    initTheme();
    initMarkdownRenderer();
    setupHeaderButtons(isSolutionRoute, isChapterRoute);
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
        if (!document.body.classList.contains('is-home') && !appState.isRestoringScroll && !appState.shouldRestoreScroll) {
            localStorage.setItem('cpp_dsa_last_scroll', window.scrollY);
        }
    }, { passive: true });

    const initialHash = window.location.hash || '#home';
    const isInitialHome = !initialHash || initialHash === '#' || initialHash.toLowerCase() === '#home' || initialHash.toLowerCase() === '#welcome';
    if (!isInitialHome) {
        appState.shouldRestoreScroll = true;
    }
    handleRoute(initialHash);
});
