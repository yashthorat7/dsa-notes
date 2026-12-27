import { appState } from './state.js?v=5.1';
import { escapeHtml, normalizeStr, slugify } from './utils.js?v=5.1';
import { closeAllPopovers, showProblemsTable } from './tracker.js?v=5.1';
import { updateHeaderActiveState } from './nav.js?v=5.1';
import { enhanceLeetCodeLinks, wrapTables, wrapDiagrams } from './markdown.js?v=5.1';
import { initVisualizers, destroyVisualizers } from './visualizer.js?v=5.1';

const CHAPTER_FALLBACK_NAMES = {
    0: 'C++ STL & Complexity',
    1: 'Arrays & Math',
    2: 'Strings',
    3: 'Hashing',
    4: 'Prefix Sum & Kadane',
    5: 'Two Pointers',
    6: 'Sorting & Intervals',
    7: 'Matrix & Arrays',
    8: 'Sliding Window',
    9: 'Binary Search',
    10: 'Linked List',
    11: 'Stacks & Queues',
    12: 'Monotonic Stack',
    13: 'Recursion & Backtracking',
    14: 'Binary Trees',
    15: 'Heap / Priority Queue',
    16: 'Greedy & Design',
    17: 'Tries',
    18: 'Graphs',
    19: 'Dynamic Programming',
    20: 'Hard Capstone'
};

function getChapterLabel(num) {
    if (num === 0) return 'Ch 0: C++ STL & Complexity';
    const problems = appState.problems || [];
    const match = problems.find(p => Number(p.chapter) === num && p.pattern);
    const title = match ? match.pattern : (CHAPTER_FALLBACK_NAMES[num] || `Chapter ${num}`);
    return `Ch ${num}: ${title}`;
}

export function getDocNavNeighbors(filepath) {
    const clean = String(filepath || '').replace(/^\/+/, '').replace(/^(notes|docs)\//i, '');
    if (clean === 'index.md') {
        return {
            prev: null,
            next: { label: getChapterLabel(0), href: '#chapter-0' }
        };
    }
    if (clean === 'roadmap.md') {
        return {
            prev: { label: 'Home', href: '#home' },
            next: { label: 'Notes', href: '#notes' }
        };
    }
    if (clean === 'cheatsheet.md') {
        return {
            prev: { label: getChapterLabel(20), href: '#chapter-20' },
            next: null
        };
    }

    const chMatch = clean.match(/^chapters\/chapter-(\d+)\.md$/i);
    if (chMatch) {
        const num = parseInt(chMatch[1], 10);
        const prev = num === 0
            ? { label: 'Notes', href: '#notes' }
            : { label: getChapterLabel(num - 1), href: `#chapter-${num - 1}` };
        const next = num === 20
            ? { label: 'Cheat Sheet', href: '#cheatsheet' }
            : { label: getChapterLabel(num + 1), href: `#chapter-${num + 1}` };
        return { prev, next };
    }

    const solMatch = clean.match(/^solutions\/lc-0*(\d+)\.md$/i);
    if (solMatch) {
        const probId = parseInt(solMatch[1], 10);
        const sorted = [...(appState.problems || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        const idx = sorted.findIndex(p => Number(p.id) === probId);
        if (idx >= 0) {
            const prev = idx === 0
                ? { label: getChapterLabel(1), href: '#chapter-1' }
                : {
                    label: `${sorted[idx - 1].id}. ${sorted[idx - 1].name}`,
                    href: `#note-${sorted[idx - 1].markdown.replace(/^(notes|docs)\//i, '')}`
                };
            const next = idx === sorted.length - 1
                ? { label: 'Cheat Sheet', href: '#cheatsheet' }
                : {
                    label: `${sorted[idx + 1].id}. ${sorted[idx + 1].name}`,
                    href: `#note-${sorted[idx + 1].markdown.replace(/^(notes|docs)\//i, '')}`
                };
            return { prev, next };
        }
    }

    return { prev: null, next: null };
}

export function renderDocFooter(filepath, container) {
    if (!container) return;
    const existing = container.querySelector('nav.doc-footer');
    if (existing) existing.remove();

    const { prev, next } = getDocNavNeighbors(filepath);
    if (!prev && !next) return;

    const nav = document.createElement('nav');
    nav.className = 'doc-footer';
    nav.setAttribute('aria-label', 'Document navigation');

    if (prev) {
        const a = document.createElement('a');
        a.className = 'doc-footer-link prev';
        a.href = prev.href;
        a.innerHTML = `<span aria-hidden="true">‹</span><span>${escapeHtml(prev.label)}</span>`;
        nav.appendChild(a);
    }

    if (next) {
        const a = document.createElement('a');
        a.className = 'doc-footer-link next';
        a.href = next.href;
        a.innerHTML = `<span>${escapeHtml(next.label)}</span><span aria-hidden="true">›</span>`;
        nav.appendChild(a);
    }

    container.appendChild(nav);
}

function isSpaRouteHash(hash) {
    if (!hash || hash === '#') return true;
    const h = hash.toLowerCase();
    return h === '#home'
        || h === '#notes'
        || h === '#problems'
        || h === '#tracker'
        || h === '#index'
        || h === '#welcome'
        || h === '#roadmap'
        || h === '#cheatsheet'
        || h === '#cheatsheets'
        || h === '#cheatsheet-index'
        || /^#chapter-\d+/.test(h)
        || /^#cheatsheet-\d+/.test(h)
        || /^#problem-\d+/.test(h)
        || h.startsWith('#note-');
}

export function isChapterRoute(hash) {
    if (!hash) return false;
    const h = hash.toLowerCase();
    return /^#chapter-\d+/i.test(h)
        || h.startsWith('#note-chapters/')
        || h.startsWith('#note-chapter-')
        || h.startsWith('#note-docs/chapters/');
}

export function isSolutionRoute(hash) {
    if (!hash) return false;
    const h = hash.toLowerCase();
    if (
        /^#problem-\d+/i.test(h) ||
        h.startsWith('#note-solutions/') ||
        h.startsWith('#note-docs/solutions/') ||
        h.startsWith('#note-lc-')
    ) {
        return true;
    }
    const slug = h.replace(/^#note-/, '').replace(/\.md$/, '').replace(/:.*$/, '');
    const problems = appState.problems || [];
    return problems.some(p => {
        const pSlug = slugify(p.name);
        return pSlug === slug || `lc-${String(p.id).padStart(4, '0')}` === slug;
    });
}

// client-side route dispatcher
export function handleRoute(hash) {
    closeAllPopovers();
    destroyVisualizers();

    const modal = document.getElementById('tracker-modal');
    const mdContainer = document.getElementById('markdown-container');
    const homeView = document.getElementById('home-view');
    const h = (hash || '').toLowerCase();
    const isHome = !h || h === '#' || h === '#home' || h === '#welcome';
    const isNotes = h === '#notes' || h === '#index' || h === '#note-index.md' || h === '#note-docs/index.md';
    const isProblemsTable = h === '#problems' || h === '#tracker' || h === '#note-problems.md' || h === '#note-docs/problems.md';

    updateHeaderActiveState(hash, isSolutionRoute, isChapterRoute);

    if (homeView) homeView.style.display = isHome ? 'flex' : 'none';
    if (isHome) {
        if (modal) modal.style.display = 'none';
        if (mdContainer) mdContainer.style.display = 'none';
    } else if (isProblemsTable) {
        if (mdContainer) mdContainer.style.display = 'none';
    } else {
        if (modal) modal.style.display = 'none';
        if (mdContainer) mdContainer.style.display = 'block';
    }

    const cleanHash = isHome ? '#home' : hash;
    localStorage.setItem('cpp_dsa_last_hash', cleanHash);

    if (!appState.navHistory.length || appState.navHistory[appState.navHistory.length - 1] !== hash) {
        appState.navHistory.push(hash);
    }

    if (isHome) {
        appState.currentFile = null;
        window.scrollTo(0, 0);
        appState.lastScrollY = 0;
        appState.isRestoringScroll = false;
        appState.shouldRestoreScroll = false;
        return;
    }
    if (isNotes) return loadMarkdown('docs/index.md');
    if (h === '#cheatsheet' || h === '#cheatsheets' || h === '#cheatsheet-index') return loadMarkdown('docs/cheatsheet.md');
    if (isProblemsTable) return showProblemsTable();
    if (h === '#roadmap') return loadMarkdown('docs/roadmap.md');

    const cm = hash.match(/^#chapter-(\d+)$/);
    if (cm) return loadMarkdown(`docs/chapters/chapter-${cm[1]}.md`);

    const csm = hash.match(/^#cheatsheet-(\d+)$/);
    if (csm) return loadMarkdown('docs/cheatsheet.md', `${csm[1]}-chapter-${csm[1]}`);

    if (hash.startsWith('#note-')) {
        let route = hash.slice(6);
        let anchor = '';
        if (route.includes(':')) [route, anchor] = route.split(':');
        if (route.startsWith('chapters/') || route.startsWith('solutions/')) {
            return loadMarkdown(`docs/${route}`, anchor);
        }
        if (route.startsWith('notes/') || route.startsWith('docs/') || route.startsWith('index/') || route.startsWith('assets/')) {
            return loadMarkdown(route, anchor);
        }
        if (route.startsWith('chapter-')) {
            return loadMarkdown(`docs/chapters/${route}`, anchor);
        }
        if (route.startsWith('cheatsheet')) {
            return loadMarkdown('docs/cheatsheet.md', anchor);
        }
        return loadMarkdown(`docs/${route}`, anchor);
    }

    const pm = hash.match(/^#problem-(\d+)$/);
    if (pm) {
        const problems = appState.problems || [];
        const p = problems.find(x => String(x.id) === pm[1]);
        if (p) return loadMarkdown(p.markdown || `docs/solutions/lc-${String(p.id).padStart(4, '0')}.md`);
    }
}

export function onMarkdownClick(e) {
    const link = e.target.closest('a');
    if (!link) return;
    const href = link.getAttribute('href') || '';
    if (!href) return;

    if (href.startsWith('#')) {
        if (isSpaRouteHash(href)) return;
        e.preventDefault();
        const container = document.getElementById('markdown-container');
        scrollToAnchor(href.slice(1), container);
        return;
    }

    if (!href.includes('.md') || /^(https?:|mailto:|tel:)/i.test(href)) return;

    e.preventDefault();
    const [rawPath, anchor] = href.split('#');
    const baseFile = appState.currentFile || 'docs/index.md';
    const baseDir = baseFile.includes('/') ? baseFile.slice(0, baseFile.lastIndexOf('/') + 1) : 'docs/';

    let resolvedPath;
    if (/^(notes|docs)\//i.test(rawPath)) {
        resolvedPath = rawPath.replace(/^(notes|docs)\//i, '');
    } else {
        try {
            const u = new URL(rawPath, `https://dunno.local/${baseDir}`);
            resolvedPath = u.pathname.replace(/^\/+/, '').replace(/^(notes|docs)\//i, '');
        } catch {
            resolvedPath = rawPath.replace(/^(notes|docs)\//i, '');
        }
    }

    let hash;
    if (!anchor && resolvedPath.toLowerCase() === 'index.md') {
        hash = '#notes';
    } else if (!anchor && resolvedPath.toLowerCase() === 'roadmap.md') {
        hash = '#roadmap';
    } else if (!anchor && resolvedPath.toLowerCase() === 'cheatsheet.md') {
        hash = '#cheatsheet';
    } else if (!anchor && resolvedPath.toLowerCase() === 'problems.md') {
        hash = '#problems';
    } else {
        const chNoAnchor = !anchor && resolvedPath.match(/^chapters\/chapter-(\d+)\.md$/i);
        hash = chNoAnchor
            ? `#chapter-${chNoAnchor[1]}`
            : (anchor ? `#note-${resolvedPath}:${anchor}` : `#note-${resolvedPath}`);
    }
    window.location.hash = hash;
}

export function loadMarkdown(filepath, anchor = '') {
    destroyVisualizers();
    const container = document.getElementById('markdown-container');
    if (!container) return;
    appState.currentFile = filepath;
    container.innerHTML = '';

    fetch(filepath, { cache: 'no-cache' })
        .then(r => {
            if (!r.ok) throw new Error('Document not found');
            return r.text();
        })
        .then(text => {
            const normalized = text.replace(/\r\n/g, '\n');
            container.innerHTML = marked.parse(normalized);

            const isIndex = filepath.toLowerCase().endsWith('index.md');
            container.classList.toggle('is-index', isIndex);

            if (window.Prism) {
                Prism.highlightAllUnder(container);
            }

            enhanceLeetCodeLinks(filepath, container);
            wrapTables(container);
            wrapDiagrams(container);
            initVisualizers(container);
            renderDocFooter(filepath, container);

            // scroll restoration
            appState.isRestoringScroll = true;
            if (appState.shouldRestoreScroll) {
                appState.shouldRestoreScroll = false;
                const savedScroll = parseInt(localStorage.getItem('cpp_dsa_last_scroll') || '0', 10);
                if (savedScroll > 0) {
                    setTimeout(() => {
                        window.scrollTo(0, savedScroll);
                        appState.lastScrollY = Math.max(0, window.scrollY);
                        const header = document.querySelector('.header-trigger-zone');
                        if (header) header.classList.remove('header-hidden');
                        appState.isRestoringScroll = false;
                    }, 100);
                } else if (anchor) {
                    scrollToAnchor(anchor, container);
                } else {
                    window.scrollTo(0, 0);
                    appState.lastScrollY = 0;
                    const header = document.querySelector('.header-trigger-zone');
                    if (header) header.classList.remove('header-hidden');
                    appState.isRestoringScroll = false;
                }
            } else if (anchor) {
                scrollToAnchor(anchor, container);
            } else {
                window.scrollTo(0, 0);
                appState.lastScrollY = 0;
                const header = document.querySelector('.header-trigger-zone');
                if (header) header.classList.remove('header-hidden');
                setTimeout(() => {
                    appState.isRestoringScroll = false;
                }, 100);
            }
        })
        .catch(() => {
            container.innerHTML = `<div style="padding:3rem 1rem;text-align:center;color:var(--text-secondary)">Content not found.</div>`;
        });
}

export function scrollToAnchor(anchor, container) {
    appState.isRestoringScroll = true;
    setTimeout(() => {
        const targetId = normalizeStr(anchor);
        let el = document.getElementById(anchor) || document.getElementById(targetId);

        if (!el && container) {
            for (const h of container.querySelectorAll('h1,h2,h3,h4')) {
                const slug = normalizeStr(h.innerText);
                if (slug === targetId || (targetId && (slug.includes(targetId) || targetId.includes(slug)))) {
                    el = h;
                    break;
                }
            }
        }
        if (el) {
            window.scrollTo({
                top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - 70),
                behavior: 'smooth'
            });
        }
        setTimeout(() => {
            appState.lastScrollY = Math.max(0, window.scrollY);
            const header = document.querySelector('.header-trigger-zone');
            if (header) header.classList.remove('header-hidden');
            appState.isRestoringScroll = false;
        }, 350);
    }, 120);
}
