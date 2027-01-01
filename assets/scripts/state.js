import { slugify } from './utils.js?v=5.1';

export const STORAGE_KEY = 'cpp_dsa_tracker_v2';
const META_STORAGE_KEY = 'cpp_dsa_tracker_meta_v1';

function extractProblemSlug(p) {
    const url = p.leetcode_url || p.leetcode || '';
    const m = url.match(/\/problems\/([^/?#]+)/i);
    return (m ? m[1] : slugify(p.name)).toLowerCase();
}

export const appState = {
    problems: [],
    tracker: {},
    navHistory: [],
    currentFile: '',
    activeStatusFilters: ['solved', 'progress', 'todo'],
    activeDiffFilters: ['Easy', 'Medium', 'Hard'],
    activePopover: null,
    lastScrollY: 0,
    shouldRestoreScroll: false,
    isRestoringScroll: false
};

try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
        appState.tracker = JSON.parse(saved);
    }
} catch (err) {
    console.warn('failed to parse tracker state:', err);
}

export function saveTracker() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(appState.tracker));
    } catch (err) {
        console.warn('failed to save tracker state:', err);
    }
}

export async function loadProblems() {
    try {
        const res = await fetch('docs/problems.json');
        if (res.ok) {
            const data = await res.json();
            let savedMeta = {};
            try {
                const rawMeta = localStorage.getItem(META_STORAGE_KEY);
                if (rawMeta) savedMeta = JSON.parse(rawMeta) || {};
            } catch (err) {
                console.warn('failed to parse tracker meta:', err);
            }
            const nextMeta = {};

            for (const p of data) {
                const slug = extractProblemSlug(p);
                p.leetcode = p.leetcode_url || `https://leetcode.com/problems/${slugify(p.name)}/`;
                p.markdown = `docs/solutions/lc-${String(p.id).padStart(4, '0')}.md`;
                p.pattern = p.pattern || p.topic || `Chapter ${p.chapter || ''}`;
                p.topic = p.topic || p.pattern;
                p.chapter = p.chapter ?? null;
                p.subpattern = p.subpattern || '';
                p.has_solution = p.has_solution !== false;
                p.popularity = [1, 2, 3].includes(Number(p.popularity)) ? Number(p.popularity) : 2;

                if (savedMeta[p.id] && savedMeta[p.id] !== slug) {
                    appState.tracker[p.id] = { status: 'todo' };
                } else if (!appState.tracker[p.id]) {
                    appState.tracker[p.id] = { status: 'todo' };
                }
                nextMeta[p.id] = slug;
            }
            try {
                localStorage.setItem(META_STORAGE_KEY, JSON.stringify(nextMeta));
            } catch (err) {
                console.warn('failed to save tracker meta:', err);
            }
            appState.problems = data;
            saveTracker();
            return appState.problems;
        }
    } catch (err) {
        console.error('failed to load problems:', err);
    }
    return [];
}
