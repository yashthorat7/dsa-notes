import { appState } from './state.js?v=5.1';
import { closeAllPopovers, showProblemsTable } from './tracker.js?v=5.1';

export function setupSmartScrollHeader() {
    const header = document.querySelector('.header-trigger-zone');
    if (!header) return;

    let ticking = false;

    const handleScrollUpdate = (currentY, lastY) => {
        if (document.body.classList.contains('is-home')) {
            header.classList.remove('header-hidden');
            return;
        }
        if (currentY > 70 && currentY > lastY + 8) {
            header.classList.add('header-hidden');
            closeAllPopovers();
        } else if (currentY < lastY - 8 || currentY <= 30) {
            header.classList.remove('header-hidden');
        }
    };

    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                const currentScrollY = window.scrollY;
                if (!appState.isRestoringScroll) {
                    handleScrollUpdate(currentScrollY, appState.lastScrollY);
                }
                appState.lastScrollY = Math.max(0, currentScrollY);
                ticking = false;
            });
            ticking = true;
        }
    }, { passive: true });

    document.addEventListener('mousemove', (e) => {
        if (e.clientY <= 50) {
            header.classList.remove('header-hidden');
        }
    });

    document.addEventListener('touchstart', (e) => {
        if (e.touches && e.touches[0] && e.touches[0].clientY <= 60) {
            header.classList.remove('header-hidden');
        }
    }, { passive: true });
}

export function setupHeaderButtons(isSolutionRoute, isChapterRoute) {
    const backBtn = document.getElementById('back-btn');
    if (backBtn) {
        backBtn.addEventListener('click', () => {
            const hash = (window.location.hash || '').toLowerCase();
            if (isSolutionRoute && isSolutionRoute(hash)) {
                window.location.hash = '#problems';
            } else if (isChapterRoute && isChapterRoute(hash)) {
                window.location.hash = '#notes';
            } else {
                window.location.hash = '#home';
            }
        });
    }

    const homeBtn = document.getElementById('home-btn');
    if (homeBtn) {
        homeBtn.addEventListener('click', () => {
            window.location.hash = '#notes';
        });
    }

    const csBtn = document.getElementById('cs-btn');
    if (csBtn) {
        csBtn.addEventListener('click', () => {
            window.location.hash = '#cheatsheet';
        });
    }

    const trackerBtn = document.getElementById('tracker-btn');
    if (trackerBtn) {
        trackerBtn.addEventListener('click', () => {
            if (window.location.hash === '#problems') {
                showProblemsTable();
            } else {
                window.location.hash = '#problems';
            }
        });
    }
}

export function updateHeaderActiveState(hash, isSolutionRoute, isChapterRoute) {
    const homeBtn = document.getElementById('home-btn');
    const trackerBtn = document.getElementById('tracker-btn');
    const csBtn = document.getElementById('cs-btn');
    const backBtn = document.getElementById('back-btn');
    const capsule = document.querySelector('.floating-capsule');

    const h = (hash || '').toLowerCase();
    const isHome = !h || h === '#' || h === '#home' || h === '#welcome';
    const isNotes = h === '#notes' || h === '#index' || h === '#note-index.md' || h === '#note-docs/index.md';
    const isProblemsTable = h === '#problems' || h === '#tracker' || h === '#note-problems.md' || h === '#note-docs/problems.md';
    const isCs = h === '#cheatsheet' || h === '#cheatsheets' || h === '#cheatsheet-index' || h === '#note-cheatsheet.md' || /^#cheatsheet-\d+/.test(h);
    const isCh = isChapterRoute ? isChapterRoute(h) : false;

    document.body.classList.toggle('is-home', isHome);

    if (capsule) capsule.style.display = isHome ? 'none' : 'flex';
    if (homeBtn) homeBtn.classList.toggle('active', isNotes || isCh);
    if (trackerBtn) trackerBtn.classList.toggle('active', isProblemsTable);
    if (csBtn) csBtn.classList.toggle('active', isCs);
    if (backBtn) backBtn.style.display = isHome ? 'none' : 'inline-flex';

    const header = document.querySelector('.header-trigger-zone');
    if (header) header.classList.remove('header-hidden');
}
