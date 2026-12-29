const activeInstances = new Set();
let vizInstanceSeq = 0;

export function destroyVisualizers() {
    for (const inst of activeInstances) {
        inst.destroy();
    }
    activeInstances.clear();
}

export function initVisualizers(container) {
    if (!container) return;
    const widgets = container.querySelectorAll('.viz-widget[data-viz]');
    widgets.forEach(el => {
        const id = (el.getAttribute('data-viz') || '').trim();
        const factory = VISUALIZERS[id];
        if (!factory || el.dataset.vizMounted === '1') return;
        el.dataset.vizMounted = '1';
        const uid = `viz-${++vizInstanceSeq}`;
        const params = readVizParams(el);
        const spec = factory(params);
        const inst = mountVisualizer(el, spec, uid, params);
        activeInstances.add(inst);
    });
}

function parseList(raw, asNumbers = false) {
    if (raw == null || raw === '') return null;
    const trimmed = raw.trim();
    try {
        if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
            const parsed = JSON.parse(trimmed);
            if (Array.isArray(parsed)) {
                return asNumbers ? parsed.map(Number) : parsed;
            }
        }
    } catch {}
    const items = trimmed.split(',').map(s => s.trim()).filter(Boolean);
    return asNumbers ? items.map(Number) : items;
}

function parseJson(raw) {
    if (raw == null || raw === '') return null;
    try {
        return JSON.parse(raw.trim());
    } catch {
        return null;
    }
}

function parseIntAttr(raw) {
    if (raw == null || raw === '') return null;
    const n = parseInt(raw.trim(), 10);
    return Number.isNaN(n) ? null : n;
}

function readVizParams(el) {
    const get = (name) => el.getAttribute(name);
    const nodesRaw = get('data-nodes');
    let nodes = null;
    if (nodesRaw != null && nodesRaw.trim() !== '') {
        const t = nodesRaw.trim();
        if (!t.startsWith('[') && !t.includes(',') && /^\d+$/.test(t)) {
            const count = Math.max(2, Math.min(8, parseInt(t, 10)));
            nodes = Array.from({ length: count }, (_, i) => i);
        } else {
            nodes = parseList(t, false);
        }
    }

    const queriesRaw = get('data-queries');
    let queries = null;
    if (queriesRaw != null && queriesRaw.trim() !== '') {
        const t = queriesRaw.trim();
        if (t.startsWith('[')) {
            queries = parseJson(t);
        } else {
            queries = parseList(t, false);
        }
    }

    return {
        preset: (get('data-preset') || '').trim().toLowerCase(),
        mode: (get('data-mode') || '').trim().toLowerCase(),
        variant: (get('data-variant') || '').trim().toLowerCase(),
        nums: parseList(get('data-nums'), true),
        coins: parseList(get('data-coins'), true),
        words: parseList(get('data-words'), false),
        queries,
        nodes,
        intervals: parseJson(get('data-intervals')),
        newInterval: parseJson(get('data-new')),
        grid: parseJson(get('data-grid')),
        ops: parseJson(get('data-ops')),
        target: parseIntAttr(get('data-target')),
        k: parseIntAttr(get('data-k')),
        amount: parseIntAttr(get('data-amount')),
        cap: parseIntAttr(get('data-cap')),
        cycleAt: parseIntAttr(get('data-cycle-at')),
        s: get('data-s') != null ? get('data-s').trim() : '',
        s1: get('data-s1') != null ? get('data-s1').trim() : '',
        s2: get('data-s2') != null ? get('data-s2').trim() : '',
        caption: get('data-caption') != null ? get('data-caption').trim() : ''
    };
}

function mountVisualizer(root, spec, uid, params) {
    const modeKeys = spec.modes ? Object.keys(spec.modes) : [];
    let modeKey = modeKeys.length
        ? (params.mode && spec.modes[params.mode] ? params.mode : (spec.defaultMode && spec.modes[spec.defaultMode] ? spec.defaultMode : modeKeys[0]))
        : null;
    let stepIdx = 0;

    const getSteps = () => (modeKey ? spec.modes[modeKey].steps : spec.steps);

    const showModes = spec.modes && modeKeys.length > 1 && !(params.mode && spec.modes[params.mode]);

    root.setAttribute('tabindex', '0');
    root.setAttribute('role', 'region');
    root.setAttribute('aria-label', spec.title || 'Interactive figure');

    root.innerHTML = `
        <div class="viz-stage" data-role="stage"></div>
        <div class="viz-footer">
            <span class="viz-caption" data-role="caption"></span>
            <span class="viz-controls">
                ${showModes ? `<span class="viz-modes">${Object.entries(spec.modes).map(([k, m], idx) =>
                    `<button type="button" class="viz-mode-link ${k === modeKey ? 'active' : ''}" data-mode="${k}" aria-label="${m.label}" aria-pressed="${k === modeKey ? 'true' : 'false'}">${m.short}</button>`
                ).join('<span class="viz-mode-dot" aria-hidden="true">·</span>')}</span><span class="viz-ctl-sep" aria-hidden="true"></span>` : ''}
                <button type="button" class="viz-step-btn" data-action="prev" aria-label="Previous step">‹</button>
                <button type="button" class="viz-step-btn" data-action="next" aria-label="Next step">›</button>
            </span>
        </div>
    `;

    const stageEl = root.querySelector('[data-role="stage"]');
    const captionEl = root.querySelector('[data-role="caption"]');
    const prevBtn = root.querySelector('[data-action="prev"]');
    const nextBtn = root.querySelector('[data-action="next"]');
    const modeBtns = Array.from(root.querySelectorAll('.viz-mode-link'));

    function render() {
        const steps = getSteps();
        const total = steps.length;
        if (stepIdx >= total) stepIdx = Math.max(0, total - 1);
        const step = steps[stepIdx];
        stageEl.innerHTML = spec.render(step, modeKey, uid, params);
        captionEl.innerHTML = step.caption || params.caption || '';
        prevBtn.disabled = stepIdx === 0;
        nextBtn.disabled = stepIdx >= total - 1;
    }

    function stepForward() {
        const total = getSteps().length;
        if (stepIdx < total - 1) {
            stepIdx++;
            render();
        }
    }

    function stepBackward() {
        if (stepIdx > 0) {
            stepIdx--;
            render();
        }
    }

    const onStageClick = (e) => {
        if (e.target.closest('button, a')) return;
        stepForward();
    };

    const onPrevClick = (e) => {
        e.stopPropagation();
        stepBackward();
    };

    const onNextClick = (e) => {
        e.stopPropagation();
        stepForward();
    };

    const onKeyDown = (e) => {
        const total = getSteps().length;
        if (e.key === 'ArrowRight') {
            e.preventDefault();
            stepForward();
        } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            stepBackward();
        } else if (e.key === 'Home') {
            e.preventDefault();
            stepIdx = 0;
            render();
        } else if (e.key === 'End') {
            e.preventDefault();
            stepIdx = Math.max(0, total - 1);
            render();
        }
    };

    const modeHandlers = modeBtns.map(btn => {
        const handler = (e) => {
            e.stopPropagation();
            const nextMode = btn.getAttribute('data-mode');
            if (!nextMode || nextMode === modeKey) return;
            modeKey = nextMode;
            stepIdx = 0;
            modeBtns.forEach(b => {
                const active = b === btn;
                b.classList.toggle('active', active);
                b.setAttribute('aria-pressed', active ? 'true' : 'false');
            });
            render();
        };
        btn.addEventListener('click', handler);
        return [btn, handler];
    });

    stageEl.addEventListener('click', onStageClick);
    prevBtn.addEventListener('click', onPrevClick);
    nextBtn.addEventListener('click', onNextClick);
    root.addEventListener('keydown', onKeyDown);

    render();

    return {
        destroy() {
            stageEl.removeEventListener('click', onStageClick);
            prevBtn.removeEventListener('click', onPrevClick);
            nextBtn.removeEventListener('click', onNextClick);
            root.removeEventListener('keydown', onKeyDown);
            modeHandlers.forEach(([btn, handler]) => btn.removeEventListener('click', handler));
            root.removeAttribute('tabindex');
            root.removeAttribute('role');
            root.removeAttribute('aria-label');
            delete root.dataset.vizMounted;
        }
    };
}

function escapeText(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

function svgWrap(W, H, inner) {
    return `<div class="viz-svg-scroll"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="viz-svg">${inner}</svg></div>`;
}

/* ============================================================================
 * 20 Parameterized Minimal Monochrome Interactive Figures
 * ============================================================================ */

const VISUALIZERS = {
    /* 1. PREFIX SUM */
    'prefix-sum'(params) {
        const nums = (params.nums && params.nums.length) ? params.nums : [3, 1, 4, 2, 5];
        const variant = params.variant === 'brute' ? 'brute' : 'optimal';
        const hasTarget = params.target !== null;

        if (hasTarget) {
            const k = params.target;
            const steps = [];
            if (variant === 'brute') {
                let count = 0;
                steps.push({ active: -1, range: null, sum: 0, count: 0, caption: `Brute force: check every subarray sum against <code>k = ${k}</code>.` });
                for (let i = 0; i < nums.length; i++) {
                    let s = 0;
                    for (let j = i; j < nums.length; j++) {
                        s += nums[j];
                        const hit = s === k;
                        if (hit) count++;
                        steps.push({
                            active: j,
                            range: [i, j],
                            sum: s,
                            count,
                            hit,
                            caption: `Subarray <code>[${i}..${j}]</code> sum = <code>${s}</code>${hit ? ` == <code>${k}</code> (count = ${count})` : ` != ${k}`}.`
                        });
                    }
                }
                return {
                    title: 'Subarray Sum Brute Force',
                    steps,
                    render(s) {
                        return `
                            <div class="viz-array-wrap">
                                <div class="viz-idx-row"><span class="viz-row-label"></span>${nums.map((_, i) => `<span class="viz-idx">${i}</span>`).join('')}</div>
                                <div class="viz-row">
                                    <span class="viz-row-label">nums</span>
                                    ${nums.map((v, i) => {
                                        let cls = '';
                                        if (s.range && i >= s.range[0] && i <= s.range[1]) cls = s.hit ? 'active' : 'range';
                                        return `<span class="viz-cell ${cls}">${v}</span>`;
                                    }).join('')}
                                </div>
                            </div>
                            <div class="viz-metrics">
                                <span class="viz-metric">k: <strong>${k}</strong></span>
                                <span class="viz-metric">sum: <strong>${s.sum}</strong></span>
                                <span class="viz-metric">count: <strong>${s.count}</strong></span>
                            </div>
                        `;
                    }
                };
            }

            const map = { 0: 1 };
            let sum = 0;
            let count = 0;
            steps.push({ active: -1, sum: 0, need: null, count: 0, mapSnap: { ...map }, caption: `Start with <code>map = {0: 1}</code>, <code>k = ${k}</code>.` });
            nums.forEach((v, i) => {
                sum += v;
                const need = sum - k;
                const hits = map[need] || 0;
                count += hits;
                map[sum] = (map[sum] || 0) + 1;
                steps.push({
                    active: i,
                    sum,
                    need,
                    hits,
                    count,
                    mapSnap: { ...map },
                    caption: `<code>i=${i}</code>: <code>sum=${sum}</code>, need <code>${need}</code> (${hits} hit${hits === 1 ? '' : 's'}), <code>count=${count}</code>.`
                });
            });
            return {
                title: 'Prefix Sum + HashMap',
                steps,
                render(s) {
                    const entries = Object.entries(s.mapSnap).map(([key, val]) => `${key}:${val}`).join(', ');
                    return `
                        <div class="viz-array-wrap">
                            <div class="viz-idx-row"><span class="viz-row-label"></span>${nums.map((_, i) => `<span class="viz-idx">${i}</span>`).join('')}</div>
                            <div class="viz-row">
                                <span class="viz-row-label">nums</span>
                                ${nums.map((v, i) => {
                                    const cls = s.active === i ? (s.hits > 0 ? 'active' : 'marked') : (i < s.active ? 'range' : '');
                                    return `<span class="viz-cell ${cls}">${v}</span>`;
                                }).join('')}
                            </div>
                        </div>
                        <div class="viz-metrics">
                            <span class="viz-metric">sum: <strong>${s.sum}</strong></span>
                            ${s.need !== null ? `<span class="viz-metric">need: <strong>${s.need}</strong></span>` : ''}
                            <span class="viz-metric">count: <strong>${s.count}</strong></span>
                            <span class="viz-metric">map: <strong>{${escapeText(entries)}}</strong></span>
                        </div>
                    `;
                }
            };
        }

        // Running sum / range queries mode
        const queries = Array.isArray(params.queries) && Array.isArray(params.queries[0])
            ? params.queries
            : (nums.length >= 5 ? [[1, 3], [2, 4]] : []);

        if (variant === 'brute') {
            const steps = [];
            const prefix = nums.map(() => '?');
            steps.push({ active: -1, range: null, prefix: [...prefix], metric: 'Scan O(n) per prefix/query', caption: 'Brute force recomputes sums from index 0.' });
            for (let i = 0; i < nums.length; i++) {
                let acc = 0;
                for (let j = 0; j <= i; j++) acc += nums[j];
                prefix[i] = acc;
                steps.push({
                    active: i,
                    range: [0, i],
                    prefix: [...prefix],
                    metric: `sum(0..${i}) = ${acc}`,
                    caption: `Re-scan <code>0..${i}</code> gives <code>${acc}</code>.`
                });
            }
            return {
                title: 'Prefix Sum Brute Force',
                steps,
                render(s) {
                    return `
                        <div class="viz-array-wrap">
                            <div class="viz-idx-row"><span class="viz-row-label"></span>${nums.map((_, i) => `<span class="viz-idx">${i}</span>`).join('')}</div>
                            <div class="viz-row">
                                <span class="viz-row-label">nums</span>
                                ${nums.map((v, i) => `<span class="viz-cell ${s.range && i >= s.range[0] && i <= s.range[1] ? (i === s.active ? 'active' : 'range') : ''}">${v}</span>`).join('')}
                            </div>
                            <div class="viz-row">
                                <span class="viz-row-label">res</span>
                                ${s.prefix.map((v, i) => `<span class="viz-cell ${v === '?' ? 'dim' : (i === s.active ? 'marked' : '')}">${v}</span>`).join('')}
                            </div>
                        </div>
                        <div class="viz-metrics"><span class="viz-metric"><strong>${escapeText(s.metric)}</strong></span></div>
                    `;
                }
            };
        }

        const prefix = nums.map(() => '?');
        const steps = [
            { active: -1, prefix: [...prefix], query: null, caption: `Start with <code>nums = [${nums.join(', ')}]</code>. Build <code>prefix[i] = prefix[i-1] + nums[i]</code>.` }
        ];
        let run = 0;
        nums.forEach((v, i) => {
            run += v;
            prefix[i] = run;
            const prevTxt = i === 0 ? `nums[0]` : `${prefix[i - 1]} + ${v}`;
            steps.push({
                active: i,
                prefix: [...prefix],
                query: null,
                caption: `<code>prefix[${i}] = ${prevTxt} = ${run}</code>.`
            });
        });
        queries.forEach(([l, r]) => {
            if (l >= 0 && r < nums.length && l <= r) {
                const sub = l > 0 ? prefix[r] - prefix[l - 1] : prefix[r];
                const expr = l > 0
                    ? `prefix[${r}] - prefix[${l - 1}] = ${prefix[r]} - ${prefix[l - 1]} = ${sub}`
                    : `prefix[${r}] = ${sub}`;
                steps.push({
                    active: -1,
                    prefix: [...prefix],
                    query: [l, r, expr],
                    caption: `O(1) query <code>sum(${l}..${r}) = ${sub}</code>.`
                });
            }
        });
        return {
            title: 'Prefix Sum',
            steps,
            render(s) {
                return `
                    <div class="viz-array-wrap">
                        <div class="viz-idx-row"><span class="viz-row-label"></span>${nums.map((_, i) => `<span class="viz-idx">${i}</span>`).join('')}</div>
                        <div class="viz-row">
                            <span class="viz-row-label">nums</span>
                            ${nums.map((v, i) => {
                                let cls = '';
                                if (s.active === i) cls = 'active';
                                else if (s.query && i >= s.query[0] && i <= s.query[1]) cls = 'range';
                                return `<span class="viz-cell ${cls}">${v}</span>`;
                            }).join('')}
                        </div>
                        <div class="viz-row">
                            <span class="viz-row-label">prefix</span>
                            ${s.prefix.map((v, i) => {
                                let cls = v === '?' ? 'dim' : '';
                                if (s.active === i) cls = 'marked';
                                else if (s.query && (i === s.query[1] || i === s.query[0] - 1)) cls = 'marked';
                                return `<span class="viz-cell ${cls}">${v}</span>`;
                            }).join('')}
                        </div>
                    </div>
                    <div class="viz-metrics">
                        ${s.query
                            ? `<span class="viz-metric"><strong>${escapeText(s.query[2])}</strong></span>`
                            : `<span class="viz-metric">formula: <strong>prefix[i] = prefix[i-1] + nums[i]</strong></span>`}
                    </div>
                `;
            }
        };
    },

    /* 2. KADANE'S ALGORITHM */
    'kadane'(params) {
        const arr = (params.nums && params.nums.length) ? params.nums : [-2, 1, -3, 4, -1, 2, 1, -5, 4];
        const variant = params.variant === 'brute' ? 'brute' : 'optimal';
        const steps = [];

        if (variant === 'brute') {
            let best = -Infinity;
            let bestRange = [0, 0];
            for (let i = 0; i < arr.length; i++) {
                let s = 0;
                let localBest = -Infinity;
                let localEnd = i;
                for (let j = i; j < arr.length; j++) {
                    s += arr[j];
                    if (s > localBest) {
                        localBest = s;
                        localEnd = j;
                    }
                    if (s > best) {
                        best = s;
                        bestRange = [i, j];
                    }
                }
                steps.push({
                    i,
                    cur: localBest,
                    best,
                    curRange: [i, localEnd],
                    bestRange: [...bestRange],
                    action: 'scan',
                    caption: `Start at <code>i=${i}</code>: best subarray <code>[${i}..${localEnd}]</code> sums to <code>${localBest}</code>. Global best = <code>${best}</code>.`
                });
            }
        } else {
            let cur = arr[0];
            let best = arr[0];
            let curStart = 0;
            let bestRange = [0, 0];
            steps.push({
                i: 0,
                cur,
                best,
                curRange: [0, 0],
                bestRange: [0, 0],
                action: 'init',
                caption: `At <code>i=0 (${arr[0]})</code>: <code>cur = ${cur}</code>, <code>best = ${best}</code>.`
            });
            for (let i = 1; i < arr.length; i++) {
                const v = arr[i];
                const reset = v > cur + v;
                if (reset) {
                    cur = v;
                    curStart = i;
                } else {
                    cur += v;
                }
                if (cur > best) {
                    best = cur;
                    bestRange = [curStart, i];
                }
                steps.push({
                    i,
                    cur,
                    best,
                    curRange: [curStart, i],
                    bestRange: [...bestRange],
                    action: reset ? 'reset' : 'extend',
                    caption: reset
                        ? `<code>${v} &gt; cur + ${v}</code>: reset at <code>${v}</code>. Best = <code>${best}</code>.`
                        : `Extend to <code>cur = ${cur}</code>. Best = <code>${best}</code>.`
                });
            }
        }

        return {
            title: "Kadane's Algorithm",
            steps,
            render(s) {
                return `
                    <div class="viz-array-wrap">
                        <div class="viz-idx-row">${arr.map((_, i) => `<span class="viz-idx">${i}</span>`).join('')}</div>
                        <div class="viz-row">
                            ${arr.map((v, i) => {
                                let cls = '';
                                if (i === s.i) cls = 'active';
                                else if (i >= s.bestRange[0] && i <= s.bestRange[1] && s.i === arr.length - 1) cls = 'marked';
                                else if (i >= s.curRange[0] && i <= s.curRange[1]) cls = 'range';
                                else if (variant === 'optimal' && i > s.i) cls = 'dim';
                                return `<span class="viz-cell ${cls}">${v}</span>`;
                            }).join('')}
                        </div>
                        <div class="viz-ptr-row">
                            ${arr.map((_, i) => `<span class="viz-ptr">${i === s.i ? '▲' : ''}</span>`).join('')}
                        </div>
                    </div>
                    <div class="viz-metrics">
                        <span class="viz-metric">cur: <strong>${s.cur}</strong></span>
                        <span class="viz-metric">best: <strong>${s.best}</strong> [${s.bestRange[0]}..${s.bestRange[1]}]</span>
                        <span class="viz-metric">step: <strong>${s.action.toUpperCase()}</strong></span>
                    </div>
                `;
            }
        };
    },

    /* 3. TWO POINTERS */
    'two-pointers'(params) {
        const preset = params.preset || 'water';
        const variant = params.variant === 'brute' ? 'brute' : 'optimal';

        if (preset === 'pair-sum') {
            const nums = (params.nums && params.nums.length) ? params.nums : [2, 7, 11, 15];
            const target = params.target !== null ? params.target : 9;
            const steps = [];
            if (variant === 'brute') {
                let found = false;
                for (let i = 0; i < nums.length && !found; i++) {
                    for (let j = i + 1; j < nums.length && !found; j++) {
                        const sum = nums[i] + nums[j];
                        found = sum === target;
                        steps.push({
                            l: i, r: j, sum, found,
                            caption: `Pair <code>(${nums[i]}, ${nums[j]})</code> = <code>${sum}</code>${found ? ` == <code>${target}</code>` : ` != ${target}`}.`
                        });
                    }
                }
            } else {
                let l = 0, r = nums.length - 1;
                while (l < r) {
                    const sum = nums[l] + nums[r];
                    const found = sum === target;
                    steps.push({
                        l, r, sum, found,
                        caption: found
                            ? `<code>nums[${l}] + nums[${r}] = ${sum} == ${target}</code>. Found pair.`
                            : sum < target
                                ? `<code>${sum} &lt; ${target}</code>: advance <code>L++</code>.`
                                : `<code>${sum} &gt; ${target}</code>: shrink <code>R--</code>.`
                    });
                    if (found) break;
                    if (sum < target) l++;
                    else r--;
                }
            }
            return {
                title: 'Two Pointers Pair Sum',
                steps,
                render(s) {
                    return `
                        <div class="viz-array-wrap">
                            <div class="viz-idx-row">${nums.map((_, i) => `<span class="viz-idx">${i}</span>`).join('')}</div>
                            <div class="viz-row">
                                ${nums.map((v, i) => {
                                    const isEdge = i === s.l || i === s.r;
                                    const cls = isEdge ? (s.found ? 'active' : 'marked') : (i > s.l && i < s.r ? 'range' : 'dim');
                                    return `<span class="viz-cell ${cls}">${v}</span>`;
                                }).join('')}
                            </div>
                            <div class="viz-ptr-row">
                                ${nums.map((_, i) => `<span class="viz-ptr">${i === s.l ? 'L' : i === s.r ? 'R' : ''}</span>`).join('')}
                            </div>
                        </div>
                        <div class="viz-metrics">
                            <span class="viz-metric">target: <strong>${target}</strong></span>
                            <span class="viz-metric">sum: <strong>${s.sum}</strong></span>
                        </div>
                    `;
                }
            };
        }

        if (preset === '3sum') {
            const raw = (params.nums && params.nums.length) ? [...params.nums] : [-1, 0, 1, 2, -1, -4];
            const nums = raw.sort((a, b) => a - b);
            const steps = [];
            const found = [];
            if (variant === 'brute') {
                const seen = new Set();
                for (let i = 0; i < nums.length && steps.length < 10; i++) {
                    for (let j = i + 1; j < nums.length && steps.length < 10; j++) {
                        for (let k = j + 1; k < nums.length && steps.length < 10; k++) {
                            const s = nums[i] + nums[j] + nums[k];
                            const key = `${nums[i]},${nums[j]},${nums[k]}`;
                            const hit = s === 0 && !seen.has(key);
                            if (hit) {
                                seen.add(key);
                                found.push([nums[i], nums[j], nums[k]]);
                            }
                            steps.push({
                                a: i, l: j, r: k, sum: s, hit, found: found.map(x => [...x]),
                                caption: `Check <code>(${nums[i]}, ${nums[j]}, ${nums[k]})</code> = <code>${s}</code>${hit ? ' (match)' : ''}.`
                            });
                        }
                    }
                }
            } else {
                for (let i = 0; i < nums.length - 2; i++) {
                    if (i > 0 && nums[i] === nums[i - 1]) continue;
                    let l = i + 1, r = nums.length - 1;
                    while (l < r) {
                        const s = nums[i] + nums[l] + nums[r];
                        const hit = s === 0;
                        if (hit) found.push([nums[i], nums[l], nums[r]]);
                        steps.push({
                            a: i, l, r, sum: s, hit, found: found.map(x => [...x]),
                            caption: hit
                                ? `Found triplet <code>[${nums[i]}, ${nums[l]}, ${nums[r]}]</code>. Skip dupes &amp; move inward.`
                                : s < 0
                                    ? `Anchor <code>i=${i}</code>: <code>sum=${s} &lt; 0</code> -> <code>L++</code>.`
                                    : `Anchor <code>i=${i}</code>: <code>sum=${s} &gt; 0</code> -> <code>R--</code>.`
                        });
                        if (hit) {
                            while (l < r && nums[l] === nums[l + 1]) l++;
                            while (l < r && nums[r] === nums[r - 1]) r--;
                            l++;
                            r--;
                        } else if (s < 0) {
                            l++;
                        } else {
                            r--;
                        }
                    }
                }
            }
            return {
                title: '3Sum Sorted Two Pointers',
                steps: steps.length ? steps : [{ a: 0, l: 1, r: nums.length - 1, sum: 0, hit: false, found: [], caption: 'Sorted array ready for 3Sum.' }],
                render(s) {
                    return `
                        <div class="viz-array-wrap">
                            <div class="viz-idx-row">${nums.map((_, i) => `<span class="viz-idx">${i}</span>`).join('')}</div>
                            <div class="viz-row">
                                ${nums.map((v, i) => {
                                    let cls = '';
                                    if (i === s.a) cls = 'active';
                                    else if (i === s.l || i === s.r) cls = 'marked';
                                    else if (i > s.l && i < s.r) cls = 'range';
                                    else cls = 'dim';
                                    return `<span class="viz-cell ${cls}">${v}</span>`;
                                }).join('')}
                            </div>
                            <div class="viz-ptr-row">
                                ${nums.map((_, i) => {
                                    const tags = [];
                                    if (i === s.a) tags.push('i');
                                    if (i === s.l) tags.push('L');
                                    if (i === s.r) tags.push('R');
                                    return `<span class="viz-ptr">${tags.join('/')}</span>`;
                                }).join('')}
                            </div>
                        </div>
                        <div class="viz-metrics">
                            <span class="viz-metric">sum: <strong>${s.sum}</strong></span>
                            <span class="viz-metric">triplets: <strong>[${s.found.map(t => `[${t.join(',')}]`).join(', ')}]</strong></span>
                        </div>
                    `;
                }
            };
        }

        if (preset === 'sort-colors') {
            const init = (params.nums && params.nums.length) ? [...params.nums] : [2, 0, 2, 1, 1, 0];
            const steps = [];
            if (variant === 'brute') {
                const counts = [0, 0, 0];
                init.forEach(v => { if (v >= 0 && v <= 2) counts[v]++; });
                const arr = [...init];
                steps.push({ arr: [...arr], lo: 0, mid: -1, hi: arr.length - 1, caption: `Count colors: <code>0:${counts[0]}, 1:${counts[1]}, 2:${counts[2]}</code>.` });
                let idx = 0;
                [0, 1, 2].forEach(c => {
                    for (let k = 0; k < counts[c]; k++) {
                        arr[idx] = c;
                        steps.push({ arr: [...arr], lo: idx, mid: idx, hi: arr.length - 1, caption: `Overwrite <code>arr[${idx}] = ${c}</code>.` });
                        idx++;
                    }
                });
            } else {
                const arr = [...init];
                let lo = 0, mid = 0, hi = arr.length - 1;
                steps.push({ arr: [...arr], lo, mid, hi, caption: 'Dutch National Flag: <code>lo=0, mid=0, hi=n-1</code>.' });
                while (mid <= hi) {
                    if (arr[mid] === 0) {
                        [arr[lo], arr[mid]] = [arr[mid], arr[lo]];
                        steps.push({ arr: [...arr], lo: lo + 1, mid: mid + 1, hi, caption: `<code>arr[${mid}] == 0</code>: swap with <code>lo</code>, <code>lo++, mid++</code>.` });
                        lo++;
                        mid++;
                    } else if (arr[mid] === 1) {
                        steps.push({ arr: [...arr], lo, mid: mid + 1, hi, caption: `<code>arr[${mid}] == 1</code>: keep in middle, <code>mid++</code>.` });
                        mid++;
                    } else {
                        [arr[mid], arr[hi]] = [arr[hi], arr[mid]];
                        steps.push({ arr: [...arr], lo, mid, hi: hi - 1, caption: `<code>arr[${mid}] == 2</code>: swap with <code>hi</code>, <code>hi--</code>.` });
                        hi--;
                    }
                }
            }
            return {
                title: 'Sort Colors (3-Way Partition)',
                steps,
                render(s) {
                    return `
                        <div class="viz-array-wrap">
                            <div class="viz-idx-row">${s.arr.map((_, i) => `<span class="viz-idx">${i}</span>`).join('')}</div>
                            <div class="viz-row">
                                ${s.arr.map((v, i) => {
                                    const cls = i === s.mid ? 'active' : (i === s.lo || i === s.hi ? 'marked' : '');
                                    return `<span class="viz-cell ${cls}">${v}</span>`;
                                }).join('')}
                            </div>
                            <div class="viz-ptr-row">
                                ${s.arr.map((_, i) => {
                                    const tags = [];
                                    if (i === s.lo) tags.push('lo');
                                    if (i === s.mid) tags.push('m');
                                    if (i === s.hi) tags.push('hi');
                                    return `<span class="viz-ptr">${tags.join('/')}</span>`;
                                }).join('')}
                            </div>
                        </div>
                        <div class="viz-metrics">
                            <span class="viz-metric">lo: <strong>${s.lo}</strong></span>
                            <span class="viz-metric">mid: <strong>${s.mid}</strong></span>
                            <span class="viz-metric">hi: <strong>${s.hi}</strong></span>
                        </div>
                    `;
                }
            };
        }

        // Default preset: water (Container With Most Water)
        const h = (params.nums && params.nums.length) ? params.nums : [1, 8, 6, 2, 5, 4, 8, 3, 7];
        const steps = [];
        if (variant === 'brute') {
            let best = 0;
            let bestPair = [0, 1];
            for (let i = 0; i < h.length && steps.length < 10; i++) {
                let rowBest = 0, rowJ = i + 1;
                for (let j = i + 1; j < h.length; j++) {
                    const area = Math.min(h[i], h[j]) * (j - i);
                    if (area > rowBest) { rowBest = area; rowJ = j; }
                    if (area > best) { best = area; bestPair = [i, j]; }
                }
                if (rowJ < h.length) {
                    steps.push({
                        l: i, r: rowJ, area: rowBest, best, bestPair: [...bestPair],
                        caption: `From <code>L=${i}</code>, best right wall <code>R=${rowJ}</code> gives area <code>${rowBest}</code>. Best = <code>${best}</code>.`
                    });
                }
            }
        } else {
            let l = 0, r = h.length - 1, best = 0, bestPair = [0, r];
            while (l < r) {
                const area = Math.min(h[l], h[r]) * (r - l);
                if (area > best) { best = area; bestPair = [l, r]; }
                const moveL = h[l] <= h[r];
                steps.push({
                    l, r, area, best, bestPair: [...bestPair],
                    caption: l + 1 === r
                        ? `<code>L=${l} (${h[l]}), R=${r} (${h[r]})</code>: area <code>${area}</code>. Done, max = <code>${best}</code>.`
                        : `<code>L=${l} (${h[l]}), R=${r} (${h[r]})</code>: area <code>${area}</code>. ${moveL ? 'Move <code>L++</code>' : 'Move <code>R--</code>'}.`
                });
                if (moveL) l++;
                else r--;
            }
        }

        const maxH = Math.max(1, ...h);
        const slot = 56;
        const padX = 28, padB = 34, padT = 30;
        const W = padX * 2 + h.length * slot;
        const H = 200;
        const barW = 30;
        const scaleY = (val) => (val / maxH) * (H - padB - padT);
        const xCenter = (i) => padX + i * slot + slot / 2;

        return {
            title: 'Two Pointers Container With Most Water',
            steps,
            render(s) {
                const waterH = Math.min(h[s.l], h[s.r]);
                const wy = H - padB - scaleY(waterH);
                const wx = xCenter(s.l);
                const ww = xCenter(s.r) - xCenter(s.l);
                return svgWrap(W, H, `
                    <rect class="viz-anim" x="${wx}" y="${wy}" width="${ww}" height="${scaleY(waterH)}" fill="var(--bg-secondary)" stroke="var(--text-primary)" stroke-width="1.5" opacity="0.75"/>
                    <line x1="${padX - 6}" y1="${H - padB}" x2="${W - padX + 6}" y2="${H - padB}" stroke="var(--border-color)" stroke-width="1.5"/>
                    ${h.map((val, i) => {
                        const bh = scaleY(val);
                        const bx = xCenter(i) - barW / 2;
                        const by = H - padB - bh;
                        const isEdge = i === s.l || i === s.r;
                        const fill = isEdge ? 'var(--text-primary)' : 'var(--bg-primary)';
                        const stroke = isEdge ? 'var(--text-primary)' : 'var(--border-color-hover)';
                        const ptr = i === s.l ? 'L' : i === s.r ? 'R' : String(i);
                        return `
                            <rect class="viz-anim" x="${bx}" y="${by}" width="${barW}" height="${bh}" fill="${fill}" stroke="${stroke}" stroke-width="1.5" rx="3"/>
                            <text x="${xCenter(i)}" y="${by - 8}" text-anchor="middle" font-size="15" fill="${isEdge ? 'var(--text-primary)' : 'var(--text-secondary)'}" font-weight="${isEdge ? 700 : 500}">${val}</text>
                            <text x="${xCenter(i)}" y="${H - 10}" text-anchor="middle" font-size="15" font-weight="${isEdge ? 700 : 500}" fill="${isEdge ? 'var(--text-primary)' : 'var(--text-tertiary)'}">${ptr}</text>
                        `;
                    }).join('')}
                `) + `
                    <div class="viz-metrics">
                        <span class="viz-metric">area: <strong>min(${h[s.l]}, ${h[s.r]}) * ${s.r - s.l} = ${s.area}</strong></span>
                        <span class="viz-metric">best: <strong>${s.best}</strong></span>
                    </div>
                `;
            }
        };
    },

    /* 4. MERGE INTERVALS */
    'merge-intervals'(params) {
        const preset = params.preset === 'insert' ? 'insert' : 'merge';
        const rawIntervals = Array.isArray(params.intervals) && params.intervals.length
            ? params.intervals.map(x => [...x])
            : (preset === 'insert' ? [[1, 3], [6, 9]] : [[1, 3], [2, 6], [8, 10], [15, 18]]);
        const newIv = Array.isArray(params.newInterval) && params.newInterval.length === 2
            ? [...params.newInterval]
            : [2, 5];

        const steps = [];
        let displayInput = [];

        if (preset === 'insert') {
            displayInput = [...rawIntervals, newIv];
            let i = 0;
            const res = [];
            let cur = [...newIv];
            steps.push({ active: rawIntervals.length, merged: [], caption: `Insert <code>[${cur[0]}, ${cur[1]}]</code> into sorted intervals.` });
            while (i < rawIntervals.length && rawIntervals[i][1] < cur[0]) {
                res.push([...rawIntervals[i]]);
                steps.push({ active: i, merged: res.map(x => [...x]), caption: `Phase 1: <code>[${rawIntervals[i]}]</code> ends before <code>${cur[0]}</code>.` });
                i++;
            }
            while (i < rawIntervals.length && rawIntervals[i][0] <= cur[1]) {
                cur = [Math.min(cur[0], rawIntervals[i][0]), Math.max(cur[1], rawIntervals[i][1])];
                steps.push({ active: i, merged: [...res.map(x => [...x]), [...cur]], caption: `Phase 2: merge overlapping <code>[${rawIntervals[i]}]</code> into <code>[${cur}]</code>.` });
                i++;
            }
            if (steps.length === 1 || res.length + 1 !== steps[steps.length - 1].merged.length) {
                res.push([...cur]);
                steps.push({ active: rawIntervals.length, merged: res.map(x => [...x]), caption: `Push merged interval <code>[${cur}]</code>.` });
            } else {
                res.push([...cur]);
            }
            while (i < rawIntervals.length) {
                res.push([...rawIntervals[i]]);
                steps.push({ active: i, merged: res.map(x => [...x]), caption: `Phase 3: append trailing <code>[${rawIntervals[i]}]</code>.` });
                i++;
            }
        } else {
            displayInput = [...rawIntervals].sort((a, b) => a[0] - b[0]);
            steps.push({ active: -1, merged: [], caption: `Sorted intervals: <code>${JSON.stringify(displayInput)}</code>.` });
            const merged = [[...displayInput[0]]];
            steps.push({ active: 0, merged: merged.map(x => [...x]), caption: `Seed output with <code>[${displayInput[0]}]</code>.` });
            for (let i = 1; i < displayInput.length; i++) {
                const [a, b] = displayInput[i];
                const last = merged[merged.length - 1];
                if (a <= last[1]) {
                    last[1] = Math.max(last[1], b);
                    steps.push({ active: i, merged: merged.map(x => [...x]), caption: `<code>[${a},${b}]</code> overlaps (<code>${a} &le; ${last[1]}</code>): extend to <code>[${last}]</code>.` });
                } else {
                    merged.push([a, b]);
                    steps.push({ active: i, merged: merged.map(x => [...x]), caption: `<code>[${a},${b}]</code> starts after <code>${last[1]}</code>: append.` });
                }
            }
        }

        const maxT = Math.max(10, ...displayInput.map(iv => iv[1])) + 2;
        const W = 680, H = 196, padX = 36;
        const tx = (t) => padX + (t / maxT) * (W - padX * 2);
        const stepTick = maxT <= 12 ? 2 : 3;
        const ticks = [];
        for (let t = 0; t <= maxT; t += stepTick) ticks.push(t);

        return {
            title: preset === 'insert' ? 'Insert Interval' : 'Merge Intervals',
            steps,
            render(s) {
                return svgWrap(W, H, `
                    <text x="${padX}" y="22" font-size="15" fill="var(--text-tertiary)" class="viz-label-sans" font-weight="600">INPUT</text>
                    <line x1="${padX}" y1="88" x2="${W - padX}" y2="88" stroke="var(--border-color)" stroke-width="1.5"/>
                    ${displayInput.map(([a, b], i) => {
                        const x1 = tx(a), w = Math.max(54, tx(b) - tx(a));
                        const y = (i % 2 === 1) ? 56 : 30;
                        const active = i === s.active;
                        return `
                            <rect class="viz-anim" x="${x1}" y="${y}" width="${w}" height="24" rx="4"
                                fill="${active ? 'var(--bg-secondary)' : 'transparent'}"
                                stroke="${active ? 'var(--text-primary)' : 'var(--border-color-hover)'}"
                                stroke-width="${active ? 2 : 1.2}"/>
                            <text x="${x1 + w / 2}" y="${y + 17}" text-anchor="middle" font-size="15" font-weight="${active ? 700 : 500}" fill="${active ? 'var(--text-primary)' : 'var(--text-secondary)'}">[${a},${b}]</text>
                        `;
                    }).join('')}

                    <text x="${padX}" y="116" font-size="15" fill="var(--text-tertiary)" class="viz-label-sans" font-weight="600">MERGED</text>
                    <line x1="${padX}" y1="162" x2="${W - padX}" y2="162" stroke="var(--border-color)" stroke-width="1.5"/>
                    ${s.merged.map(([a, b]) => {
                        const x1 = tx(a), w = Math.max(58, tx(b) - tx(a));
                        return `
                            <rect class="viz-anim" x="${x1}" y="126" width="${w}" height="28" rx="4"
                                fill="var(--text-primary)" stroke="var(--text-primary)" stroke-width="1.2"/>
                            <text x="${x1 + w / 2}" y="145" text-anchor="middle" font-size="15" font-weight="600" fill="var(--bg-primary)">[${a},${b}]</text>
                        `;
                    }).join('')}

                    ${ticks.map(t => `
                        <line x1="${tx(t)}" y1="158" x2="${tx(t)}" y2="166" stroke="var(--border-color)"/>
                        <text x="${tx(t)}" y="186" text-anchor="middle" font-size="15" fill="var(--text-tertiary)">${t}</text>
                    `).join('')}
                `);
            }
        };
    },

    /* 5. SLIDING WINDOW */
    'sliding-window'(params) {
        const preset = params.preset || 'unique';
        const variant = params.variant === 'brute' ? 'brute' : 'optimal';

        if (preset === 'min-subarray') {
            const nums = (params.nums && params.nums.length) ? params.nums : [2, 3, 1, 2, 4, 3];
            const target = params.target !== null ? params.target : 7;
            const steps = [];
            if (variant === 'brute') {
                let bestLen = Infinity;
                for (let i = 0; i < nums.length && steps.length < 10; i++) {
                    let s = 0;
                    for (let j = i; j < nums.length; j++) {
                        s += nums[j];
                        if (s >= target) {
                            bestLen = Math.min(bestLen, j - i + 1);
                            steps.push({ l: i, r: j, sum: s, best: bestLen, caption: `From <code>L=${i}</code>, reach <code>${s} &ge; ${target}</code> at <code>R=${j}</code> (len ${j - i + 1}).` });
                            break;
                        }
                    }
                }
            } else {
                let l = 0, sum = 0, best = Infinity;
                for (let r = 0; r < nums.length; r++) {
                    sum += nums[r];
                    steps.push({ l, r, sum, best: best === Infinity ? 0 : best, caption: `Expand <code>R=${r}</code> (<code>+${nums[r]}</code>): <code>sum = ${sum}</code>.` });
                    while (sum >= target) {
                        best = Math.min(best, r - l + 1);
                        steps.push({ l, r, sum, best, shrink: true, caption: `<code>sum=${sum} &ge; ${target}</code>: best = <code>${best}</code>, shrink <code>L++</code>.` });
                        sum -= nums[l];
                        l++;
                    }
                }
            }
            return {
                title: 'Minimum Size Subarray Sum',
                steps: steps.length ? steps : [{ l: 0, r: 0, sum: nums[0], best: 0, caption: 'Initial window.' }],
                render(s) {
                    return `
                        <div class="viz-array-wrap">
                            <div class="viz-idx-row">${nums.map((_, i) => `<span class="viz-idx">${i}</span>`).join('')}</div>
                            <div class="viz-row">
                                ${nums.map((v, i) => {
                                    let cls = (i >= s.l && i <= s.r) ? (s.shrink ? 'marked' : 'range') : 'dim';
                                    if (i === s.r && !s.shrink) cls = 'active';
                                    return `<span class="viz-cell ${cls}">${v}</span>`;
                                }).join('')}
                            </div>
                            <div class="viz-ptr-row">
                                ${nums.map((_, i) => {
                                    const tags = [];
                                    if (i === s.l) tags.push('L');
                                    if (i === s.r) tags.push('R');
                                    return `<span class="viz-ptr">${tags.join('/')}</span>`;
                                }).join('')}
                            </div>
                        </div>
                        <div class="viz-metrics">
                            <span class="viz-metric">target: <strong>${target}</strong></span>
                            <span class="viz-metric">sum: <strong>${s.sum}</strong></span>
                            <span class="viz-metric">minLen: <strong>${s.best || '∞'}</strong></span>
                        </div>
                    `;
                }
            };
        }

        if (preset === 'char-replace') {
            const sStr = params.s || 'AABABBA';
            const k = params.k !== null ? params.k : 1;
            const chars = sStr.split('');
            const freq = {};
            let l = 0, maxFreq = 0, best = 0, bestRange = [0, 0];
            const steps = [];
            for (let r = 0; r < chars.length; r++) {
                const ch = chars[r];
                freq[ch] = (freq[ch] || 0) + 1;
                maxFreq = Math.max(maxFreq, freq[ch]);
                const need = (r - l + 1) - maxFreq;
                if (need > k) {
                    freq[chars[l]]--;
                    l++;
                }
                if (r - l + 1 > best) {
                    best = r - l + 1;
                    bestRange = [l, r];
                }
                steps.push({
                    l, r, maxFreq, best, bestRange: [...bestRange],
                    caption: `Window <code>[${l}..${r}]</code> (len ${r - l + 1}): <code>maxFreq=${maxFreq}</code>, changes=${(r - l + 1) - maxFreq}. Best=${best}.`
                });
            }
            return {
                title: 'Longest Repeating Character Replacement',
                steps,
                render(s) {
                    return `
                        <div class="viz-array-wrap">
                            <div class="viz-idx-row">${chars.map((_, i) => `<span class="viz-idx viz-char-cell" style="height:auto;border:none;background:none">${i}</span>`).join('')}</div>
                            <div class="viz-row">
                                ${chars.map((ch, i) => {
                                    let cls = 'viz-char-cell';
                                    cls += (i >= s.l && i <= s.r) ? ' in-window' : ' dim';
                                    if (i >= s.bestRange[0] && i <= s.bestRange[1] && s.r === chars.length - 1) cls += ' best';
                                    return `<span class="viz-cell ${cls}">${escapeText(ch)}</span>`;
                                }).join('')}
                            </div>
                            <div class="viz-ptr-row">
                                ${chars.map((_, i) => {
                                    const tags = [];
                                    if (i === s.l) tags.push('L');
                                    if (i === s.r) tags.push('R');
                                    return `<span class="viz-ptr viz-char-cell" style="height:auto;border:none;background:none">${tags.join('/')}</span>`;
                                }).join('')}
                            </div>
                        </div>
                        <div class="viz-metrics">
                            <span class="viz-metric">k: <strong>${k}</strong></span>
                            <span class="viz-metric">maxFreq: <strong>${s.maxFreq}</strong></span>
                            <span class="viz-metric">best: <strong>${s.best}</strong></span>
                        </div>
                    `;
                }
            };
        }

        // Default preset: unique (Longest Substring Without Repeating Characters)
        const str = params.s || 'abcabcbb';
        const chars = str.split('');
        const steps = [];
        if (variant === 'brute') {
            let bestRange = [0, 0];
            for (let i = 0; i < chars.length && steps.length < 10; i++) {
                const seen = new Set();
                let j = i;
                while (j < chars.length && !seen.has(chars[j])) {
                    seen.add(chars[j]);
                    j++;
                }
                const end = j - 1;
                if (end - i + 1 > bestRange[1] - bestRange[0] + 1) bestRange = [i, end];
                steps.push({
                    l: i, r: end, set: [...seen], dup: j < chars.length ? chars[j] : null, best: [...bestRange],
                    caption: `Start at <code>${i}</code>: unique span <code>"${chars.slice(i, j).join('')}"</code> (len ${end - i + 1}).`
                });
            }
        } else {
            let l = 0, bestRange = [0, 0];
            const set = new Set();
            for (let r = 0; r < chars.length; r++) {
                const ch = chars[r];
                const hadDup = set.has(ch);
                const prevL = l;
                while (set.has(ch)) {
                    set.delete(chars[l]);
                    l++;
                }
                set.add(ch);
                if (r - l + 1 > bestRange[1] - bestRange[0] + 1) {
                    bestRange = [l, r];
                }
                steps.push({
                    l, r, set: [...set], dup: hadDup ? ch : null, best: [...bestRange],
                    caption: hadDup
                        ? `Duplicate <code>${escapeText(ch)}</code>: shrink <code>L: ${prevL}→${l}</code>, window <code>"${escapeText(chars.slice(l, r + 1).join(''))}"</code>.`
                        : `Add <code>${escapeText(ch)}</code>: window <code>"${escapeText(chars.slice(l, r + 1).join(''))}"</code> (len ${r - l + 1}).`
                });
            }
        }
        return {
            title: 'Sliding Window',
            steps,
            render(s) {
                return `
                    <div class="viz-array-wrap">
                        <div class="viz-idx-row">${chars.map((_, i) => `<span class="viz-idx viz-char-cell" style="height:auto;border:none;background:none">${i}</span>`).join('')}</div>
                        <div class="viz-row">
                            ${chars.map((ch, i) => {
                                let cls = 'viz-char-cell';
                                if (i >= s.l && i <= s.r) cls += ' in-window';
                                else cls += ' dim';
                                if (i === s.r && s.dup) cls += ' dup';
                                if (i >= s.best[0] && i <= s.best[1] && s.r === chars.length - 1) cls += ' best';
                                return `<span class="viz-cell ${cls}">${escapeText(ch)}</span>`;
                            }).join('')}
                        </div>
                        <div class="viz-ptr-row">
                            ${chars.map((_, i) => {
                                const tags = [];
                                if (i === s.l) tags.push('L');
                                if (i === s.r) tags.push('R');
                                return `<span class="viz-ptr viz-char-cell" style="height:auto;border:none;background:none">${tags.join('/')}</span>`;
                            }).join('')}
                        </div>
                    </div>
                    <div class="viz-metrics">
                        <span class="viz-metric">set: <strong>{${escapeText(s.set.join(', '))}}</strong></span>
                        <span class="viz-metric">len: <strong>${s.r - s.l + 1}</strong></span>
                        <span class="viz-metric">best: <strong>${s.best[1] - s.best[0] + 1}</strong></span>
                    </div>
                `;
            }
        };
    },

    /* 6. BINARY SEARCH */
    'binary-search'(params) {
        const preset = params.preset || 'standard';
        const variant = params.variant === 'brute' ? 'brute' : 'optimal';

        if (preset === 'koko') {
            const piles = (params.nums && params.nums.length) ? params.nums : [3, 6, 7, 11];
            const h = params.target !== null ? params.target : (params.k !== null ? params.k : 8);
            const maxP = Math.max(...piles);
            let lo = 1, hi = maxP, ans = maxP;
            const steps = [{ lo, hi, mid: -1, hrs: null, ans, caption: `Search speed <code>k</code> in <code>[1..${maxP}]</code> for <code>h = ${h}</code> hours.` }];
            while (lo <= hi && steps.length < 10) {
                const mid = (lo + hi) >> 1;
                const hrs = piles.reduce((acc, p) => acc + Math.ceil(p / mid), 0);
                const ok = hrs <= h;
                if (ok) ans = mid;
                steps.push({
                    lo, hi, mid, hrs, ans, ok,
                    caption: `<code>k=${mid}</code> needs <code>${hrs}</code> hrs (${ok ? `&le; ${h}, try slower` : `&gt; ${h}, go faster`}).`
                });
                if (ok) hi = mid - 1;
                else lo = mid + 1;
            }
            return {
                title: 'Binary Search on Answer Space',
                steps,
                render(s) {
                    return `
                        <div class="viz-array-wrap">
                            <div class="viz-row">
                                <span class="viz-row-label">piles</span>
                                ${piles.map(p => `<span class="viz-cell range">${p}</span>`).join('')}
                            </div>
                        </div>
                        <div class="viz-metrics">
                            <span class="viz-metric">range: <strong>[${s.lo}..${s.hi}]</strong></span>
                            ${s.mid > 0 ? `<span class="viz-metric">mid k: <strong>${s.mid}</strong> (${s.hrs}h)</span>` : ''}
                            <span class="viz-metric">best k: <strong>${s.ans}</strong></span>
                        </div>
                    `;
                }
            };
        }

        const defaultArr = preset === 'rotated' ? [4, 5, 6, 7, 0, 1, 2] : [2, 5, 8, 12, 16, 23, 38, 56, 72, 91];
        const arr = (params.nums && params.nums.length) ? params.nums : defaultArr;
        const target = params.target !== null ? params.target : (preset === 'rotated' ? 0 : 23);
        const steps = [];

        if (variant === 'brute') {
            for (let i = 0; i < arr.length; i++) {
                const found = arr[i] === target;
                steps.push({
                    lo: i, hi: i, mid: i, found,
                    caption: found ? `Linear scan hit <code>arr[${i}] == ${target}</code>.` : `Scan <code>arr[${i}] = ${arr[i]} != ${target}</code>.`
                });
                if (found) break;
            }
        } else if (preset === 'rotated') {
            let lo = 0, hi = arr.length - 1;
            steps.push({ lo, hi, mid: -1, found: false, caption: `Search rotated array <code>[0..${hi}]</code> for <code>${target}</code>.` });
            while (lo <= hi) {
                const mid = (lo + hi) >> 1;
                if (arr[mid] === target) {
                    steps.push({ lo, hi, mid, found: true, caption: `<code>mid=${mid}</code>: <code>arr[${mid}] == ${target}</code>. Found.` });
                    break;
                }
                const leftSorted = arr[lo] <= arr[mid];
                if (leftSorted) {
                    const inLeft = target >= arr[lo] && target < arr[mid];
                    steps.push({ lo, hi, mid, found: false, caption: `Left <code>[${lo}..${mid}]</code> sorted: go ${inLeft ? 'left' : 'right'}.` });
                    if (inLeft) hi = mid - 1;
                    else lo = mid + 1;
                } else {
                    const inRight = target > arr[mid] && target <= arr[hi];
                    steps.push({ lo, hi, mid, found: false, caption: `Right <code>[${mid}..${hi}]</code> sorted: go ${inRight ? 'right' : 'left'}.` });
                    if (inRight) lo = mid + 1;
                    else hi = mid - 1;
                }
            }
        } else {
            let lo = 0, hi = arr.length - 1;
            steps.push({ lo, hi, mid: -1, found: false, caption: `Search range covers <code>[0..${hi}]</code>.` });
            while (lo <= hi) {
                const mid = (lo + hi) >> 1;
                if (arr[mid] === target) {
                    steps.push({ lo, hi, mid, found: true, caption: `<code>mid = ${mid}</code>: <code>arr[${mid}] = ${target}</code>. Found.` });
                    break;
                }
                if (arr[mid] < target) {
                    steps.push({ lo, hi, mid, found: false, caption: `<code>mid = ${mid}</code>: <code>${arr[mid]} &lt; ${target}</code>. Discard left half.` });
                    lo = mid + 1;
                } else {
                    steps.push({ lo, hi, mid, found: false, caption: `<code>mid = ${mid}</code>: <code>${arr[mid]} &gt; ${target}</code>. Discard right half.` });
                    hi = mid - 1;
                }
            }
        }

        return {
            title: 'Binary Search',
            steps,
            render(s) {
                return `
                    <div class="viz-array-wrap">
                        <div class="viz-idx-row">${arr.map((_, i) => `<span class="viz-idx">${i}</span>`).join('')}</div>
                        <div class="viz-row">
                            ${arr.map((v, i) => {
                                let cls = '';
                                if (i < s.lo || i > s.hi) cls = 'dim';
                                else if (i === s.mid) cls = s.found ? 'active' : 'marked';
                                else cls = 'range';
                                return `<span class="viz-cell ${cls}">${v}</span>`;
                            }).join('')}
                        </div>
                        <div class="viz-ptr-row">
                            ${arr.map((_, i) => {
                                const tags = [];
                                if (i === s.lo) tags.push('lo');
                                if (i === s.mid) tags.push('m');
                                if (i === s.hi) tags.push('hi');
                                return `<span class="viz-ptr">${tags.join('/')}</span>`;
                            }).join('')}
                        </div>
                    </div>
                    <div class="viz-metrics">
                        <span class="viz-metric">target: <strong>${target}</strong></span>
                        <span class="viz-metric">range: <strong>[${s.lo}..${s.hi}]</strong></span>
                        ${s.found ? `<span class="viz-metric">status: <strong>found @ ${s.mid}</strong></span>` : ''}
                    </div>
                `;
            }
        };
    },

    /* 7. LINKED LIST REVERSE */
    'linked-list-reverse'(params) {
        const vals = (params.nums && params.nums.length) ? params.nums.slice(0, 6) : [1, 2, 3, 4];
        const variant = params.variant === 'recursive' ? 'recursive' : 'iterative';
        const n = vals.length;
        const initEdges = vals.map((_, i) => i + 1);
        const steps = [];

        if (variant === 'recursive') {
            const edges = [...initEdges];
            for (let i = 0; i < n; i++) {
                steps.push({
                    edges: [...edges],
                    prev: -1,
                    curr: i,
                    next: -1,
                    caption: i === n - 1
                        ? `Base case: <code>reverse(${vals[i]})</code> returns head <code>${vals[i]}</code>.`
                        : `Descend: call <code>reverse(${vals[i + 1]})</code> from <code>${vals[i]}</code>.`
                });
            }
            for (let i = n - 2; i >= 0; i--) {
                edges[i + 1] = i;
                edges[i] = -1;
                steps.push({
                    edges: [...edges],
                    prev: n - 1,
                    curr: i,
                    next: i + 1,
                    caption: `Unwind at <code>${vals[i]}</code>: set <code>${vals[i + 1]}.next = ${vals[i]}</code>, <code>${vals[i]}.next = null</code>.`
                });
            }
        } else {
            const edges = [...initEdges];
            steps.push({ edges: [...edges], prev: -1, curr: 0, next: -1, caption: `Initial: <code>prev = null</code>, <code>curr = ${vals[0]}</code>.` });
            for (let i = 0; i < n; i++) {
                const nxt = i + 1;
                edges[i] = i - 1;
                steps.push({
                    edges: [...edges],
                    prev: i - 1,
                    curr: i,
                    next: nxt < n ? nxt : -1,
                    caption: `Flip <code>${vals[i]}.next = ${i === 0 ? 'null' : vals[i - 1]}</code>.`
                });
                if (i < n - 1) {
                    steps.push({
                        edges: [...edges],
                        prev: i,
                        curr: nxt,
                        next: -1,
                        caption: `Advance <code>prev = ${vals[i]}</code>, <code>curr = ${vals[nxt]}</code>.`
                    });
                }
            }
        }

        const spacing = 108;
        const startX = 128;
        const xs = vals.map((_, i) => startX + i * spacing);
        const cy = 74;
        const W = startX + (n - 1) * spacing + 128;
        const H = 148;
        const r = 22;

        return {
            title: 'Linked List Reversal',
            steps,
            render(s, _mode, uid) {
                const revId = `${uid}-ll-rev`;
                const fwdId = `${uid}-ll-fwd`;
                const renderArrow = (x1, x2, reversed) => (
                    `<line x1="${x1}" y1="${cy}" x2="${x2}" y2="${cy}" stroke="${reversed ? 'var(--text-primary)' : 'var(--text-tertiary)'}" stroke-width="${reversed ? 2 : 1.4}" marker-end="url(#${reversed ? revId : fwdId})"/>`
                );
                const arrows = s.edges.map((target, i) => {
                    if (target === -1) return renderArrow(xs[i] - r - 2, 66, true);
                    if (target < i) return renderArrow(xs[i] - r - 2, xs[target] + r + 4, true);
                    if (target === n) return renderArrow(xs[i] + r + 2, W - 66, false);
                    return renderArrow(xs[i] + r + 2, xs[target] - r - 4, false);
                }).join('');

                const ptrLabel = (label, idx, yOffset) => {
                    let px = 38;
                    if (idx >= 0 && idx < n) px = xs[idx];
                    else if (idx === n) px = W - 38;
                    return `<text x="${px}" y="${yOffset}" text-anchor="middle" font-size="15" font-weight="600" fill="var(--text-primary)">${label}</text>`;
                };

                return svgWrap(W, H, `
                    <defs>
                        <marker id="${revId}" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
                            <path d="M0,0 L7,3.5 L0,7 z" fill="var(--text-primary)"/>
                        </marker>
                        <marker id="${fwdId}" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
                            <path d="M0,0 L7,3.5 L0,7 z" fill="var(--text-tertiary)"/>
                        </marker>
                    </defs>
                    <text x="38" y="${cy + 5}" text-anchor="middle" font-size="15" fill="var(--text-tertiary)">null</text>
                    <text x="${W - 38}" y="${cy + 5}" text-anchor="middle" font-size="15" fill="var(--text-tertiary)">null</text>
                    ${arrows}
                    ${vals.map((v, i) => {
                        const isPrev = i === s.prev;
                        const isCurr = i === s.curr;
                        const fill = isCurr ? 'var(--text-primary)' : 'transparent';
                        const stroke = isCurr || isPrev ? 'var(--text-primary)' : 'var(--border-color-hover)';
                        const txt = isCurr ? 'var(--bg-primary)' : 'var(--text-primary)';
                        return `
                            <circle class="viz-anim" cx="${xs[i]}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${isCurr || isPrev ? 2.2 : 1.4}"/>
                            <text x="${xs[i]}" y="${cy + 5}" text-anchor="middle" font-size="15" font-weight="${isCurr || isPrev ? 700 : 500}" fill="${txt}">${escapeText(v)}</text>
                        `;
                    }).join('')}
                    ${ptrLabel('prev', s.prev, 32)}
                    ${ptrLabel('curr', s.curr, 124)}
                    ${s.next >= 0 ? ptrLabel('next', s.next, 32) : ''}
                `);
            }
        };
    },

    /* 8. FAST & SLOW POINTERS (Detect / Entry / Middle) */
    'fast-slow-cycle'(params) {
        const preset = params.preset || 'detect';
        const defaultNodes = preset === 'middle' ? [1, 2, 3, 4, 5] : [0, 1, 2, 3, 4, 5];
        const nodes = (params.nodes && params.nodes.length >= 3) ? params.nodes.slice(0, 7) : defaultNodes;
        const n = nodes.length;
        const cycleAt = preset === 'middle'
            ? -1
            : (params.cycleAt !== null ? params.cycleAt : (n >= 4 ? 2 : 0));

        const nextOf = (idx) => {
            if (idx < 0 || idx >= n) return -1;
            if (idx + 1 < n) return idx + 1;
            return cycleAt >= 0 && cycleAt < n ? cycleAt : -1;
        };

        const steps = [];
        let slow = 0, fast = 0;

        if (preset === 'middle' || cycleAt < 0) {
            steps.push({ slow, fast, phase: 'Middle / Acyclic', meet: false, caption: `Start <code>slow = ${nodes[0]}</code>, <code>fast = ${nodes[0]}</code>.` });
            while (fast >= 0 && nextOf(fast) >= 0) {
                slow = nextOf(slow);
                fast = nextOf(nextOf(fast));
                const done = fast < 0 || nextOf(fast) < 0;
                steps.push({
                    slow,
                    fast: fast >= 0 ? fast : -1,
                    phase: 'Middle / Acyclic',
                    meet: done,
                    caption: done
                        ? `<code>fast</code> reached end: <code>slow</code> sits at middle node <code>${nodes[slow]}</code>.`
                        : `<code>slow +1</code> (<code>${nodes[slow]}</code>), <code>fast +2</code> (<code>${nodes[fast]}</code>).`
                });
            }
        } else {
            steps.push({ slow: 0, fast: 0, phase: 'Phase 1: detect', meet: false, caption: `Both start at head <code>${nodes[0]}</code>. Cycle enters at <code>${nodes[cycleAt]}</code>.` });
            let guard = 0;
            while (guard++ < n * 2) {
                slow = nextOf(slow);
                fast = nextOf(nextOf(fast));
                const meet = slow === fast;
                steps.push({
                    slow,
                    fast,
                    phase: 'Phase 1: detect',
                    meet,
                    caption: meet
                        ? `Meet at node <code>${nodes[slow]}</code>: cycle confirmed.`
                        : `<code>slow</code> @ <code>${nodes[slow]}</code>, <code>fast</code> @ <code>${nodes[fast]}</code>.`
                });
                if (meet) break;
            }
            if (preset === 'entry') {
                slow = 0;
                steps.push({ slow, fast, phase: 'Phase 2: entry', meet: slow === fast, caption: `Reset <code>slow = ${nodes[0]}</code>; keep <code>fast = ${nodes[fast]}</code>.` });
                let g2 = 0;
                while (slow !== fast && g2++ < n * 2) {
                    slow = nextOf(slow);
                    fast = nextOf(fast);
                    const meet = slow === fast;
                    steps.push({
                        slow,
                        fast,
                        phase: 'Phase 2: entry',
                        meet,
                        caption: meet
                            ? `Meet at <code>${nodes[slow]}</code>: cycle entry found.`
                            : `Both +1: <code>slow = ${nodes[slow]}</code>, <code>fast = ${nodes[fast]}</code>.`
                    });
                }
            }
        }

        // Layout coordinates
        let pos, edges, W, H;
        if (cycleAt < 0 || n !== 6 || cycleAt !== 2) {
            W = Math.max(460, n * 92 + 60);
            H = cycleAt >= 0 ? 200 : 150;
            pos = nodes.map((_, i) => [60 + i * 88, 92]);
            edges = nodes.map((_, i) => [i, nextOf(i)]).filter(([, v]) => v >= 0);
        } else {
            W = 540;
            H = 216;
            pos = [
                [66, 108],
                [166, 108],
                [276, 108],
                [366, 46],
                [456, 108],
                [366, 170]
            ];
            edges = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 2]];
        }

        const r = 21;
        return {
            title: "Floyd's Fast & Slow Pointers",
            steps,
            render(s, _m, uid) {
                const arrId = `${uid}-floyd-arr`;
                return svgWrap(W, H, `
                    <defs>
                        <marker id="${arrId}" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
                            <path d="M0,0 L7,3.5 L0,7 z" fill="var(--text-tertiary)"/>
                        </marker>
                    </defs>
                    ${edges.map(([u, v]) => {
                        const [x1, y1] = pos[u], [x2, y2] = pos[v];
                        if (v < u && y1 === y2) {
                            const midX = (x1 + x2) / 2;
                            const arcY = y1 + 66;
                            return `<path d="M ${x1} ${y1 + r} Q ${midX} ${arcY} ${x2} ${y2 + r + 3}" fill="none" stroke="var(--text-secondary)" stroke-width="1.5" marker-end="url(#${arrId})"/>`;
                        }
                        const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
                        const ux = dx / len, uy = dy / len;
                        const isCycle = cycleAt >= 0 && u >= cycleAt;
                        return `<line x1="${x1 + ux * (r + 2)}" y1="${y1 + uy * (r + 2)}" x2="${x2 - ux * (r + 4)}" y2="${y2 - uy * (r + 4)}" stroke="${isCycle ? 'var(--text-secondary)' : 'var(--border-color-hover)'}" stroke-width="${isCycle ? 1.6 : 1.3}" marker-end="url(#${arrId})"/>`;
                    }).join('')}
                    ${pos.map(([x, y], i) => {
                        const isS = i === s.slow, isF = i === s.fast;
                        const both = isS && isF;
                        const fill = both ? 'var(--text-primary)' : (isS ? 'var(--bg-secondary)' : 'transparent');
                        const stroke = both || isS || isF ? 'var(--text-primary)' : 'var(--border-color-hover)';
                        const txt = both ? 'var(--bg-primary)' : 'var(--text-primary)';
                        const tag = both ? 'S,F' : isS ? 'S' : isF ? 'F' : '';
                        return `
                            <circle class="viz-anim" cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${tag ? 2.2 : 1.3}"/>
                            <text x="${x}" y="${y + 5}" text-anchor="middle" font-size="15" font-weight="${tag ? 700 : 500}" fill="${txt}">${escapeText(nodes[i])}</text>
                            ${tag ? `<text x="${x}" y="${y - r - 8}" text-anchor="middle" font-size="15" font-weight="700" fill="var(--text-primary)">${tag}</text>` : ''}
                        `;
                    }).join('')}
                `) + `
                    <div class="viz-metrics">
                        <span class="viz-metric">${escapeText(s.phase)}</span>
                        <span class="viz-metric">S: <strong>${s.slow >= 0 ? escapeText(nodes[s.slow]) : 'null'}</strong></span>
                        <span class="viz-metric">F: <strong>${s.fast >= 0 ? escapeText(nodes[s.fast]) : 'null'}</strong></span>
                        ${s.meet ? '<span class="viz-metric"><strong>done</strong></span>' : ''}
                    </div>
                `;
            }
        };
    },

    /* 9. MONOTONIC STACK */
    'monotonic-stack'(params) {
        const preset = params.preset || 'temps';
        const variant = params.variant === 'brute' ? 'brute' : 'optimal';

        if (preset === 'histogram') {
            const heights = (params.nums && params.nums.length) ? params.nums : [2, 1, 5, 6, 2, 3];
            const steps = [];
            const stack = [];
            let maxArea = 0;
            if (variant === 'brute') {
                for (let i = 0; i < heights.length; i++) {
                    let l = i, r = i;
                    while (l > 0 && heights[l - 1] >= heights[i]) l--;
                    while (r + 1 < heights.length && heights[r + 1] >= heights[i]) r++;
                    const area = heights[i] * (r - l + 1);
                    maxArea = Math.max(maxArea, area);
                    steps.push({ i, stack: [i], popped: [], maxArea, curArea: area, caption: `Bar <code>${i} (h=${heights[i]})</code> spans <code>[${l}..${r}]</code> -> area <code>${area}</code>. Max=${maxArea}.` });
                }
            } else {
                const ext = [...heights, 0];
                for (let i = 0; i < ext.length; i++) {
                    const popped = [];
                    while (stack.length && ext[stack[stack.length - 1]] > ext[i]) {
                        const idx = stack.pop();
                        popped.push(idx);
                        const w = stack.length ? i - stack[stack.length - 1] - 1 : i;
                        const area = ext[idx] * w;
                        maxArea = Math.max(maxArea, area);
                    }
                    if (i < heights.length) stack.push(i);
                    steps.push({
                        i: Math.min(i, heights.length - 1),
                        stack: [...stack],
                        popped,
                        maxArea,
                        caption: popped.length
                            ? `At <code>i=${i} (${ext[i]})</code>: pop <code>[${popped.join(',')}]</code>, update <code>maxArea = ${maxArea}</code>.`
                            : `At <code>i=${i} (${ext[i]})</code>: push <code>${i}</code> onto increasing stack.`
                    });
                }
            }
            return {
                title: 'Largest Rectangle in Histogram',
                steps,
                render(s) {
                    return `
                        <div class="viz-mono-layout">
                            <div class="viz-array-wrap" style="flex:1;min-width:240px">
                                <div class="viz-idx-row"><span class="viz-row-label">idx</span>${heights.map((_, i) => `<span class="viz-idx">${i}</span>`).join('')}</div>
                                <div class="viz-row">
                                    <span class="viz-row-label">height</span>
                                    ${heights.map((h, i) => {
                                        let cls = i === s.i ? 'active' : (s.popped.includes(i) ? 'marked' : (s.stack.includes(i) ? 'range' : ''));
                                        return `<span class="viz-cell ${cls}">${h}</span>`;
                                    }).join('')}
                                </div>
                            </div>
                            <div class="viz-stack-box">
                                <span class="viz-stack-title">stack</span>
                                <div class="viz-stack-well">
                                    ${s.stack.length
                                        ? s.stack.map((idx, pos) => `<div class="viz-stack-item ${pos === s.stack.length - 1 ? 'top' : ''}">${idx}: h=${heights[idx]}</div>`).join('')
                                        : '<div class="viz-stack-item empty">empty</div>'}
                                </div>
                            </div>
                        </div>
                        <div class="viz-metrics"><span class="viz-metric">maxArea: <strong>${s.maxArea}</strong></span></div>
                    `;
                }
            };
        }

        const defaultNums = preset === 'nge1' ? [2, 1, 2, 4, 3] : [73, 74, 75, 71, 69, 72, 76, 73];
        const arr = (params.nums && params.nums.length) ? params.nums : defaultNums;
        const isNge = preset === 'nge1';
        const ans = arr.map(() => (isNge ? -1 : 0));
        const steps = [];

        if (variant === 'brute') {
            for (let i = 0; i < arr.length; i++) {
                let found = isNge ? -1 : 0;
                for (let j = i + 1; j < arr.length; j++) {
                    if (arr[j] > arr[i]) {
                        found = isNge ? arr[j] : (j - i);
                        break;
                    }
                }
                ans[i] = found;
                steps.push({ i, stack: [], ans: [...ans], popped: [i], caption: `Scan right from <code>i=${i} (${arr[i]})</code> -> <code>ans[${i}] = ${found}</code>.` });
            }
        } else {
            const stack = [];
            for (let i = 0; i < arr.length; i++) {
                const popped = [];
                while (stack.length && arr[stack[stack.length - 1]] < arr[i]) {
                    const top = stack.pop();
                    popped.push(top);
                    ans[top] = isNge ? arr[i] : (i - top);
                }
                stack.push(i);
                steps.push({
                    i,
                    stack: [...stack],
                    ans: [...ans],
                    popped,
                    caption: popped.length
                        ? `<code>${arr[i]}</code> beats <code>[${popped.join(',')}]</code>: pop &amp; record, push <code>${i}</code>.`
                        : `<code>${arr[i]}</code> fits decreasing stack: push <code>${i}</code>.`
                });
            }
        }

        return {
            title: isNge ? 'Next Greater Element' : 'Monotonic Stack (Daily Temperatures)',
            steps,
            render(s) {
                return `
                    <div class="viz-mono-layout">
                        <div class="viz-array-wrap" style="flex:1;min-width:240px">
                            <div class="viz-idx-row"><span class="viz-row-label">idx</span>${arr.map((_, i) => `<span class="viz-idx">${i}</span>`).join('')}</div>
                            <div class="viz-row">
                                <span class="viz-row-label">${isNge ? 'nums' : 'temp'}</span>
                                ${arr.map((t, i) => {
                                    let cls = '';
                                    if (i === s.i) cls = 'active';
                                    else if (s.popped.includes(i)) cls = 'marked';
                                    else if (s.stack.includes(i)) cls = 'range';
                                    else if (i > s.i) cls = 'dim';
                                    return `<span class="viz-cell ${cls}">${t}</span>`;
                                }).join('')}
                            </div>
                            <div class="viz-row">
                                <span class="viz-row-label">ans</span>
                                ${s.ans.map((a, i) => {
                                    const cls = s.popped.includes(i) ? 'marked' : ((isNge ? a !== -1 : a > 0) ? 'range' : 'dim');
                                    return `<span class="viz-cell ${cls}">${a}</span>`;
                                }).join('')}
                            </div>
                        </div>
                        <div class="viz-stack-box">
                            <span class="viz-stack-title">stack</span>
                            <div class="viz-stack-well">
                                ${s.stack.length
                                    ? s.stack.map((idx, pos) => `<div class="viz-stack-item ${pos === s.stack.length - 1 ? 'top' : ''}">${idx}: ${arr[idx]}</div>`).join('')
                                    : '<div class="viz-stack-item empty">empty</div>'}
                            </div>
                        </div>
                    </div>
                `;
            }
        };
    },

    /* 10. TREE TRAVERSALS */
    'tree-traversals'(params) {
        const preset = params.preset || 'bst';
        if (preset === 'validate') {
            const nodes = {
                n5: [240, 34, 5],
                n1: [130, 102, 1],
                n6: [350, 102, 6],
                n3: [275, 170, 3],
                n7: [425, 170, 7]
            };
            const edges = [['n5', 'n1'], ['n5', 'n6'], ['n6', 'n3'], ['n6', 'n7']];
            const steps = [
                { active: 'n5', visited: [], aux: ['(-∞,+∞)'], auxLabel: 'bounds', bad: false, caption: 'Root <code>5</code> in <code>(-∞, +∞)</code> -> valid.' },
                { active: 'n1', visited: ['n5'], aux: ['(-∞,5)'], auxLabel: 'bounds', bad: false, caption: 'Left child <code>1</code> in <code>(-∞, 5)</code> -> valid.' },
                { active: 'n6', visited: ['n5', 'n1'], aux: ['(5,+∞)'], auxLabel: 'bounds', bad: false, caption: 'Right child <code>6</code> in <code>(5, +∞)</code> -> valid locally.' },
                { active: 'n3', visited: ['n5', 'n1', 'n6'], aux: ['(5,6)'], auxLabel: 'bounds', bad: true, caption: 'Left child <code>3</code> fails <code>5 &lt; 3 &lt; 6</code>: invalid BST.' }
            ];
            return {
                title: 'Validate BST Bounds',
                steps,
                render(s) {
                    return svgWrap(520, 210, `
                        ${edges.map(([u, v]) => {
                            const [x1, y1] = nodes[u], [x2, y2] = nodes[v];
                            return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--border-color-hover)" stroke-width="1.5"/>`;
                        }).join('')}
                        ${Object.entries(nodes).map(([k, [x, y, val]]) => {
                            const isActive = s.active === k;
                            const isVis = s.visited.includes(k);
                            const fill = isActive ? 'var(--text-primary)' : isVis ? 'var(--bg-secondary)' : 'transparent';
                            const stroke = isActive || isVis ? 'var(--text-primary)' : 'var(--border-color-hover)';
                            const txt = isActive ? 'var(--bg-primary)' : 'var(--text-primary)';
                            return `
                                <circle class="viz-anim" cx="${x}" cy="${y}" r="22" fill="${fill}" stroke="${stroke}" stroke-width="${isActive || isVis ? 2.2 : 1.4}"/>
                                <text x="${x}" y="${y + 5}" text-anchor="middle" font-size="15" font-weight="${isActive || isVis ? 700 : 500}" fill="${txt}">${val}</text>
                            `;
                        }).join('')}
                    `) + `
                        <div class="viz-metrics">
                            <span class="viz-metric">${s.auxLabel}: <strong>${s.aux[0]}</strong></span>
                            <span class="viz-metric">status: <strong>${s.bad ? 'INVALID' : 'OK'}</strong></span>
                        </div>
                    `;
                }
            };
        }

        const defaultMode = preset === 'level-order' ? 'bfs' : 'inorder';
        const nodes = {
            4: [260, 34],
            2: [140, 102], 6: [380, 102],
            1: [80, 170], 3: [200, 170], 5: [320, 170], 7: [440, 170]
        };
        const edges = [[4, 2], [4, 6], [2, 1], [2, 3], [6, 5], [6, 7]];
        return {
            title: 'Tree Traversals (DFS / BFS)',
            defaultMode,
            modes: {
                inorder: {
                    short: 'DFS',
                    label: 'Inorder DFS',
                    steps: [
                        { active: 4, visited: [], aux: [4], auxLabel: 'stack', caption: 'Root <code>4</code>: push <code>4</code>, descend left.' },
                        { active: 2, visited: [], aux: [4, 2], auxLabel: 'stack', caption: 'Node <code>2</code>: push <code>2</code>, descend left.' },
                        { active: 1, visited: [1], aux: [4, 2], auxLabel: 'stack', caption: 'Leaf <code>1</code>: visit <code>1</code>.' },
                        { active: 2, visited: [1, 2], aux: [4], auxLabel: 'stack', caption: 'Pop &amp; visit <code>2</code>, step right to <code>3</code>.' },
                        { active: 3, visited: [1, 2, 3], aux: [4], auxLabel: 'stack', caption: 'Visit <code>3</code>. Left subtree done.' },
                        { active: 4, visited: [1, 2, 3, 4], aux: [], auxLabel: 'stack', caption: 'Pop &amp; visit <code>4</code>, step right to <code>6</code>.' },
                        { active: 6, visited: [1, 2, 3, 4], aux: [6], auxLabel: 'stack', caption: 'Node <code>6</code>: push <code>6</code>, descend left to <code>5</code>.' },
                        { active: 5, visited: [1, 2, 3, 4, 5], aux: [6], auxLabel: 'stack', caption: 'Visit <code>5</code>.' },
                        { active: 6, visited: [1, 2, 3, 4, 5, 6], aux: [], auxLabel: 'stack', caption: 'Pop &amp; visit <code>6</code>, step right to <code>7</code>.' },
                        { active: 7, visited: [1, 2, 3, 4, 5, 6, 7], aux: [], auxLabel: 'stack', caption: 'Visit <code>7</code>: sorted inorder <code>[1,2,3,4,5,6,7]</code>.' }
                    ]
                },
                bfs: {
                    short: 'BFS',
                    label: 'Level-Order BFS',
                    steps: [
                        { active: null, visited: [], aux: [4], auxLabel: 'queue', caption: 'Enqueue root <code>4</code> (level 0).' },
                        { active: 4, visited: [4], aux: [2, 6], auxLabel: 'queue', caption: 'Dequeue <code>4</code>, enqueue <code>2, 6</code>.' },
                        { active: 2, visited: [4, 2], aux: [6, 1, 3], auxLabel: 'queue', caption: 'Dequeue <code>2</code>, enqueue <code>1, 3</code>.' },
                        { active: 6, visited: [4, 2, 6], aux: [1, 3, 5, 7], auxLabel: 'queue', caption: 'Dequeue <code>6</code>, enqueue <code>5, 7</code>.' },
                        { active: 1, visited: [4, 2, 6, 1], aux: [3, 5, 7], auxLabel: 'queue', caption: 'Dequeue leaf <code>1</code>.' },
                        { active: 3, visited: [4, 2, 6, 1, 3], aux: [5, 7], auxLabel: 'queue', caption: 'Dequeue leaf <code>3</code>.' },
                        { active: 5, visited: [4, 2, 6, 1, 3, 5], aux: [7], auxLabel: 'queue', caption: 'Dequeue leaf <code>5</code>.' },
                        { active: 7, visited: [4, 2, 6, 1, 3, 5, 7], aux: [], auxLabel: 'queue', caption: 'Dequeue <code>7</code>: level-order <code>[4,2,6,1,3,5,7]</code>.' }
                    ]
                }
            },
            render(s) {
                return svgWrap(520, 210, `
                    ${edges.map(([u, v]) => {
                        const [x1, y1] = nodes[u], [x2, y2] = nodes[v];
                        return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--border-color-hover)" stroke-width="1.5"/>`;
                    }).join('')}
                    ${Object.entries(nodes).map(([k, [x, y]]) => {
                        const val = Number(k);
                        const isActive = s.active === val;
                        const isVis = s.visited.includes(val);
                        const fill = isActive ? 'var(--text-primary)' : isVis ? 'var(--bg-secondary)' : 'transparent';
                        const stroke = isActive || isVis ? 'var(--text-primary)' : 'var(--border-color-hover)';
                        const txt = isActive ? 'var(--bg-primary)' : 'var(--text-primary)';
                        return `
                            <circle class="viz-anim" cx="${x}" cy="${y}" r="22" fill="${fill}" stroke="${stroke}" stroke-width="${isActive || isVis ? 2.2 : 1.4}"/>
                            <text x="${x}" y="${y + 5}" text-anchor="middle" font-size="15" font-weight="${isActive || isVis ? 700 : 500}" fill="${txt}">${val}</text>
                        `;
                    }).join('')}
                `) + `
                    <div class="viz-metrics">
                        <span class="viz-metric">${s.auxLabel}: <strong>[${s.aux.join(', ')}]</strong></span>
                        <span class="viz-metric">order: <strong>[${s.visited.join(', ')}]</strong></span>
                    </div>
                `;
            }
        };
    },

    /* 11. HEAP SIFT-UP / KTH LARGEST / TWO-HEAP MEDIAN */
    'heap-sift'(params) {
        const preset = params.preset || 'sift';
        const variant = params.variant === 'better' ? 'better' : 'optimal';

        if (preset === 'kth-largest') {
            const nums = (params.nums && params.nums.length) ? params.nums : [3, 2, 1, 5, 6, 4];
            const k = params.k !== null ? Math.max(1, params.k) : 2;
            const steps = [];
            if (variant === 'better') {
                const sorted = [...nums].sort((a, b) => b - a);
                steps.push({ arr: [...nums], heap: [], active: -1, ans: null, caption: `Sort full array of ${nums.length} items in O(n log n).` });
                steps.push({ arr: sorted, heap: sorted.slice(0, k), active: k - 1, ans: sorted[k - 1], caption: `Sorted descending: <code>${k}-th</code> largest is <code>${sorted[k - 1]}</code>.` });
            } else {
                const heap = [];
                nums.forEach((v, idx) => {
                    heap.push(v);
                    heap.sort((a, b) => a - b);
                    let evicted = null;
                    if (heap.length > k) evicted = heap.shift();
                    steps.push({
                        arr: nums,
                        heap: [...heap],
                        active: idx,
                        ans: heap.length === k ? heap[0] : null,
                        caption: evicted !== null
                            ? `Push <code>${v}</code>, pop min <code>${evicted}</code>: size-${k} min-heap top = <code>${heap[0]}</code>.`
                            : `Push <code>${v}</code> into min-heap (size ${heap.length}/${k}).`
                    });
                });
            }
            return {
                title: 'Kth Largest Element (Min-Heap)',
                steps,
                render(s) {
                    return `
                        <div class="viz-array-wrap">
                            <div class="viz-row">
                                <span class="viz-row-label">nums</span>
                                ${s.arr.map((v, i) => `<span class="viz-cell ${i === s.active ? 'active' : (i < s.active ? 'range' : '')}">${v}</span>`).join('')}
                            </div>
                            <div class="viz-row">
                                <span class="viz-row-label">heap</span>
                                ${s.heap.length
                                    ? s.heap.map((v, i) => `<span class="viz-cell ${i === 0 ? 'marked' : ''}">${v}</span>`).join('')
                                    : '<span class="viz-cell dim">empty</span>'}
                            </div>
                        </div>
                        <div class="viz-metrics">
                            <span class="viz-metric">k: <strong>${k}</strong></span>
                            <span class="viz-metric">k-th largest: <strong>${s.ans !== null ? s.ans : '?'}</strong></span>
                        </div>
                    `;
                }
            };
        }

        if (preset === 'median') {
            const stream = (params.nums && params.nums.length) ? params.nums : [5, 2, 10, 3, 8];
            const lo = [], hi = [];
            const steps = [];
            stream.forEach((v, idx) => {
                if (!lo.length || v <= lo[lo.length - 1]) lo.push(v);
                else hi.push(v);
                lo.sort((a, b) => a - b);
                hi.sort((a, b) => a - b);
                if (lo.length > hi.length + 1) hi.push(lo.pop());
                else if (hi.length > lo.length) lo.push(hi.shift());
                lo.sort((a, b) => a - b);
                hi.sort((a, b) => a - b);
                const med = lo.length > hi.length ? lo[lo.length - 1] : (lo[lo.length - 1] + hi[0]) / 2;
                steps.push({
                    idx, v, lo: [...lo], hi: [...hi], med,
                    caption: `Add <code>${v}</code> and rebalance: median = <code>${med}</code>.`
                });
            });
            return {
                title: 'Two-Heap Median Stream',
                steps,
                render(s) {
                    return `
                        <div class="viz-array-wrap">
                            <div class="viz-row">
                                <span class="viz-row-label">stream</span>
                                ${stream.map((v, i) => `<span class="viz-cell ${i === s.idx ? 'active' : (i < s.idx ? 'range' : 'dim')}">${v}</span>`).join('')}
                            </div>
                            <div class="viz-row">
                                <span class="viz-row-label">maxH</span>
                                ${s.lo.map((v, i) => `<span class="viz-cell ${i === s.lo.length - 1 ? 'marked' : ''}">${v}</span>`).join('')}
                            </div>
                            <div class="viz-row">
                                <span class="viz-row-label">minH</span>
                                ${s.hi.length
                                    ? s.hi.map((v, i) => `<span class="viz-cell ${i === 0 ? 'marked' : ''}">${v}</span>`).join('')
                                    : '<span class="viz-cell dim">empty</span>'}
                            </div>
                        </div>
                        <div class="viz-metrics">
                            <span class="viz-metric">median: <strong>${s.med}</strong></span>
                        </div>
                    `;
                }
            };
        }

        // Default preset: sift
        const coords = [[260, 34], [140, 102], [380, 102], [80, 170], [200, 170], [320, 170]];
        const edges = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5]];
        const steps = [
            { arr: [4, 9, 7, 15, 12], hi: [], swap: null, caption: 'Min-heap <code>[4, 9, 7, 15, 12]</code>. Parent of <code>i</code> is <code>floor((i-1)/2)</code>.' },
            { arr: [4, 9, 7, 15, 12, 2], hi: [5], swap: null, caption: 'Insert <code>2</code> at index <code>5</code>. Parent is index <code>2</code> (<code>7</code>).' },
            { arr: [4, 9, 7, 15, 12, 2], hi: [5, 2], swap: [5, 2], caption: '<code>2 &lt; 7</code>: swap index <code>5</code> and <code>2</code>.' },
            { arr: [4, 9, 2, 15, 12, 7], hi: [2, 0], swap: [2, 0], caption: '<code>2 &lt; 4</code>: swap index <code>2</code> and root <code>0</code>.' },
            { arr: [2, 9, 4, 15, 12, 7], hi: [0], swap: null, caption: '<code>2</code> at root: min-heap restored in O(log n).' }
        ];
        return {
            title: 'Heap Sift-Up',
            steps,
            render(s) {
                return svgWrap(520, 210, `
                    ${edges.map(([u, v]) => {
                        if (v >= s.arr.length) return '';
                        const [x1, y1] = coords[u], [x2, y2] = coords[v];
                        const isSwapEdge = s.swap && ((s.swap[0] === v && s.swap[1] === u) || (s.swap[0] === u && s.swap[1] === v));
                        return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${isSwapEdge ? 'var(--text-primary)' : 'var(--border-color-hover)'}" stroke-width="${isSwapEdge ? 2.4 : 1.4}"/>`;
                    }).join('')}
                    ${s.arr.map((v, i) => {
                        const [x, y] = coords[i];
                        const isHi = s.hi.includes(i);
                        const fill = isHi && !s.swap ? 'var(--text-primary)' : (isHi && s.swap ? 'var(--bg-secondary)' : 'transparent');
                        const stroke = isHi ? 'var(--text-primary)' : 'var(--border-color-hover)';
                        const txt = isHi && !s.swap ? 'var(--bg-primary)' : 'var(--text-primary)';
                        return `
                            <circle class="viz-anim" cx="${x}" cy="${y}" r="22" fill="${fill}" stroke="${stroke}" stroke-width="${isHi ? 2.2 : 1.4}"/>
                            <text x="${x}" y="${y + 5}" text-anchor="middle" font-size="15" font-weight="${isHi ? 700 : 500}" fill="${txt}">${v}</text>
                            <text x="${x + 32}" y="${y - 10}" text-anchor="start" font-size="15" fill="var(--text-tertiary)">[${i}]</text>
                        `;
                    }).join('')}
                `) + `
                    <div class="viz-array-wrap">
                        <div class="viz-idx-row">${s.arr.map((_, i) => `<span class="viz-idx">${i}</span>`).join('')}</div>
                        <div class="viz-row">
                            ${s.arr.map((v, i) => {
                                const cls = s.hi.includes(i) ? (s.swap ? 'marked' : 'active') : '';
                                return `<span class="viz-cell ${cls}">${v}</span>`;
                            }).join('')}
                        </div>
                    </div>
                `;
            }
        };
    },

    /* 12. LRU CACHE */
    'lru-cache'(params) {
        const cap = params.cap !== null ? Math.max(1, params.cap) : 2;
        const variant = params.variant === 'naive' ? 'naive' : 'optimal';
        const ops = Array.isArray(params.ops) && params.ops.length
            ? params.ops
            : [['put', 1, 'A'], ['put', 2, 'B'], ['get', 1], ['put', 3, 'C'], ['get', 2], ['put', 4, 'D']];

        const steps = [{
            op: 'init',
            list: [],
            evicted: null,
            active: null,
            caption: variant === 'naive'
                ? `Empty capacity-${cap} naive vector cache (O(cap) scan).`
                : `Empty capacity-${cap} cache: HashMap + Doubly Linked List.`
        }];

        let list = [];
        ops.forEach(raw => {
            const kind = String(raw[0]).toLowerCase();
            const key = raw[1];
            if (kind === 'put') {
                const val = raw[2];
                const idx = list.findIndex(([k]) => k === key);
                let evicted = null;
                if (idx >= 0) {
                    list.splice(idx, 1);
                } else if (list.length >= cap) {
                    evicted = list.pop();
                }
                list.unshift([key, val]);
                steps.push({
                    op: `put(${key}, ${val})`,
                    list: list.map(x => [...x]),
                    evicted,
                    active: key,
                    caption: evicted
                        ? `Evict LRU <code>${evicted[0]}:${evicted[1]}</code>, insert <code>${key}:${val}</code> at MRU.`
                        : `Insert <code>${key}:${val}</code> at MRU head.`
                });
            } else if (kind === 'get') {
                const idx = list.findIndex(([k]) => k === key);
                if (idx >= 0) {
                    const entry = list.splice(idx, 1)[0];
                    list.unshift(entry);
                    steps.push({
                        op: `get(${key}) → ${entry[1]}`,
                        list: list.map(x => [...x]),
                        evicted: null,
                        active: key,
                        caption: `Hit <code>${key}</code>: promote <code>${key}:${entry[1]}</code> to MRU.`
                    });
                } else {
                    steps.push({
                        op: `get(${key}) → -1`,
                        list: list.map(x => [...x]),
                        evicted: null,
                        active: null,
                        caption: `Key <code>${key}</code> absent: return <code>-1</code>.`
                    });
                }
            }
        });

        return {
            title: 'LRU Cache',
            steps,
            render(s) {
                if (variant === 'naive') {
                    return `
                        <div class="viz-metrics">
                            <span class="viz-metric">op: <strong>${escapeText(s.op)}</strong></span>
                            <span class="viz-metric">size: <strong>${s.list.length}/${cap}</strong></span>
                        </div>
                        <div class="viz-array-wrap">
                            <div class="viz-row">
                                <span class="viz-row-label">vector</span>
                                ${s.list.length
                                    ? s.list.map(([k, v]) => `<span class="viz-cell ${s.active === k ? 'active' : 'range'}">${escapeText(k)}:${escapeText(v)}</span>`).join('')
                                    : '<span class="viz-cell dim">empty</span>'}
                            </div>
                        </div>
                    `;
                }
                return `
                    <div class="viz-metrics">
                        <span class="viz-metric">op: <strong>${escapeText(s.op)}</strong></span>
                        <span class="viz-metric">size: <strong>${s.list.length}/${cap}</strong></span>
                    </div>
                    <div class="viz-lru-layout">
                        <div class="viz-subpanel">
                            <div class="viz-subpanel-title"><span>HashMap</span><span>O(1)</span></div>
                            <div class="viz-map-entries">
                                ${s.list.length
                                    ? s.list.map(([k, v]) => `<div class="viz-map-row ${s.active === k ? 'active' : ''}"><span>${escapeText(k)}</span><span>→ (${escapeText(k)}:${escapeText(v)})</span></div>`).join('')
                                    : '<span style="font-size:1rem;color:var(--text-tertiary);text-align:center;padding:0.35rem 0">empty</span>'}
                            </div>
                        </div>
                        <div class="viz-subpanel">
                            <div class="viz-subpanel-title"><span>Doubly Linked List</span><span>MRU → LRU</span></div>
                            <div class="viz-dll-track">
                                ${s.list.length
                                    ? `
                                        <span class="viz-dll-end">HEAD</span>
                                        ${s.list.map(([k, v], idx) => `
                                            ${idx > 0 ? '<span class="viz-dll-arrow">↔</span>' : ''}
                                            <div class="viz-dll-node ${s.active === k ? 'active' : (idx === 0 ? 'mru' : '')}">${escapeText(k)}:${escapeText(v)}</div>
                                        `).join('')}
                                        <span class="viz-dll-end">TAIL</span>
                                    `
                                    : '<span class="viz-dll-end">HEAD</span><span class="viz-dll-arrow">↔</span><span class="viz-dll-end">TAIL</span>'}
                                ${s.evicted ? `<span class="viz-dll-arrow">×</span><div class="viz-dll-node evicted">${escapeText(s.evicted[0])}:${escapeText(s.evicted[1])}</div>` : ''}
                            </div>
                        </div>
                    </div>
                `;
            }
        };
    },

    /* 13. TRIE INSERT & PREFIX SEARCH */
    'trie-insert'(params) {
        const words = (params.words && params.words.length) ? params.words.map(String) : ['cat', 'car', 'dog'];
        const queries = Array.isArray(params.queries) && params.queries.length
            ? params.queries.map(String)
            : [words[0].slice(0, Math.min(2, words[0].length))];
        const variant = params.variant === 'naive' ? 'naive' : 'optimal';

        if (variant === 'naive') {
            const list = [];
            const steps = [{ list: [], active: -1, caption: 'Naive store: keep words in a list; scan all words per query.' }];
            words.forEach(w => {
                list.push(w);
                steps.push({ list: [...list], active: list.length - 1, caption: `Append <code>"${escapeText(w)}"</code> to word list.` });
            });
            queries.forEach(q => {
                const hits = list.filter(w => w.startsWith(q));
                steps.push({ list: [...list], active: -1, q, hits, caption: `Scan all ${list.length} words for prefix <code>"${escapeText(q)}"</code> -> <code>${hits.length}</code> match(es).` });
            });
            return {
                title: 'Naive Word List Prefix Search',
                steps,
                render(s) {
                    return `
                        <div class="viz-array-wrap">
                            <div class="viz-row">
                                <span class="viz-row-label">words</span>
                                ${s.list.length
                                    ? s.list.map((w, i) => `<span class="viz-cell ${i === s.active ? 'active' : (s.hits && s.hits.includes(w) ? 'marked' : '')}">${escapeText(w)}</span>`).join('')
                                    : '<span class="viz-cell dim">empty</span>'}
                            </div>
                        </div>
                    `;
                }
            };
        }

        // Build dynamic Trie structure + clean SVG layout
        const root = { id: 'r', ch: 'root', children: {}, depth: 0, leaves: 0, x: 0, y: 34 };
        const allNodes = [root];
        const allEdges = [];

        words.forEach(w => {
            let cur = root;
            for (let d = 0; d < w.length; d++) {
                const ch = w[d];
                if (!cur.children[ch]) {
                    const id = `${cur.id}_${ch}_${d}`;
                    const node = { id, ch, children: {}, depth: d + 1, leaves: 0, x: 0, y: 34 + (d + 1) * 56 };
                    cur.children[ch] = node;
                    allNodes.push(node);
                    allEdges.push([cur.id, node.id]);
                }
                cur = cur.children[ch];
            }
        });

        let leafCursor = 0;
        const slotW = 74;
        function assignX(node) {
            const kids = Object.values(node.children);
            if (!kids.length) {
                node.x = 56 + leafCursor * slotW;
                leafCursor++;
                return node.x;
            }
            const xs = kids.map(assignX);
            node.x = (xs[0] + xs[xs.length - 1]) / 2;
            return node.x;
        }
        assignX(root);

        const maxDepth = Math.max(...allNodes.map(nd => nd.depth));
        const W = Math.max(400, 112 + Math.max(1, leafCursor - 1) * slotW);
        const H = 74 + maxDepth * 56;
        const byId = Object.fromEntries(allNodes.map(nd => [nd.id, nd]));

        const insertedNodes = new Set(['r']);
        const ends = new Set();
        const steps = [{ nodes: ['r'], ends: [], path: [], found: [], caption: 'Start with empty <code>root</code>.' }];

        words.forEach(w => {
            let cur = root;
            const path = ['r'];
            for (let d = 0; d < w.length; d++) {
                cur = cur.children[w[d]];
                insertedNodes.add(cur.id);
                path.push(cur.id);
            }
            ends.add(cur.id);
            steps.push({
                nodes: [...insertedNodes],
                ends: [...ends],
                path,
                found: [],
                caption: `Insert <code>"${escapeText(w)}"</code>: mark end node <code>${escapeText(w[w.length - 1])}*</code>.`
            });
        });

        queries.forEach(q => {
            let cur = root;
            const path = ['r'];
            let ok = true;
            for (let d = 0; d < q.length; d++) {
                if (!cur.children[q[d]]) { ok = false; break; }
                cur = cur.children[q[d]];
                path.push(cur.id);
            }
            const isWord = ok && ends.has(cur.id);
            steps.push({
                nodes: [...insertedNodes],
                ends: [...ends],
                path,
                found: ok ? [cur.id] : [],
                caption: ok
                    ? `<code>startsWith("${escapeText(q)}")</code> -> <code>true</code>; <code>search</code> -> <code>${isWord}</code>.`
                    : `Query <code>"${escapeText(q)}"</code> misses edge -> <code>false</code>.`
            });
        });

        return {
            title: 'Trie Insert & Prefix Search',
            steps,
            render(s) {
                return svgWrap(W, H, `
                    ${allEdges.map(([u, v]) => {
                        if (!s.nodes.includes(v)) return '';
                        const n1 = byId[u], n2 = byId[v];
                        const onPath = s.path.includes(u) && s.path.includes(v);
                        return `<line x1="${n1.x}" y1="${n1.y}" x2="${n2.x}" y2="${n2.y}" stroke="${onPath ? 'var(--text-primary)' : 'var(--border-color-hover)'}" stroke-width="${onPath ? 2.2 : 1.3}"/>`;
                    }).join('')}
                    ${s.nodes.map(id => {
                        const nd = byId[id];
                        const isEnd = s.ends.includes(id);
                        const isPath = s.path.includes(id);
                        const isFound = s.found.includes(id);
                        const fill = isFound ? 'var(--text-primary)' : (isPath || isEnd ? 'var(--bg-secondary)' : 'transparent');
                        const stroke = isFound || isPath || isEnd ? 'var(--text-primary)' : 'var(--border-color-hover)';
                        const txt = isFound ? 'var(--bg-primary)' : 'var(--text-primary)';
                        const r = id === 'r' ? 26 : 21;
                        const labelText = isEnd ? `${nd.ch}*` : nd.ch;
                        return `
                            <circle class="viz-anim" cx="${nd.x}" cy="${nd.y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${isPath || isFound || isEnd ? 2.2 : 1.3}"/>
                            <text x="${nd.x}" y="${nd.y + 5}" text-anchor="middle" font-size="15" font-weight="${isPath || isFound || isEnd ? 700 : 500}" fill="${txt}">${escapeText(labelText)}</text>
                        `;
                    }).join('')}
                `) + `
                    <div class="viz-legend">
                        <span class="viz-legend-item"><span class="viz-swatch ring"></span>end / active</span>
                        <span class="viz-legend-item"><span class="viz-swatch solid"></span>match</span>
                    </div>
                `;
            }
        };
    },

    /* 14. GRAPH BFS */
    'graph-bfs'(params) {
        const preset = params.preset || 'rotting';

        if (preset === 'matrix-01') {
            const grid = Array.isArray(params.grid) && params.grid.length
                ? params.grid.map(r => [...r])
                : [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, 1], [1, 1, 1, 0]];
            const R = grid.length, C = grid[0].length;
            const dist = grid.map(r => r.map(v => v === 0 ? 0 : '∞'));
            const q = [];
            for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (grid[r][c] === 0) q.push([r, c]);
            const steps = [{ min: 0, newly: [], dist: dist.map(r => [...r]), caption: 'Seed queue with all <code>0</code> cells at distance <code>0</code>.' }];
            let frontier = q;
            let wave = 1;
            const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
            while (frontier.length && steps.length < 8) {
                const next = [];
                const newly = [];
                for (const [r, c] of frontier) {
                    for (const [dr, dc] of dirs) {
                        const nr = r + dr, nc = c + dc;
                        if (nr >= 0 && nr < R && nc >= 0 && nc < C && dist[nr][nc] === '∞') {
                            dist[nr][nc] = wave;
                            next.push([nr, nc]);
                            newly.push(`${nr},${nc}`);
                        }
                    }
                }
                if (!next.length) break;
                steps.push({ min: wave, newly, dist: dist.map(r => [...r]), caption: `Wave ${wave}: ${next.length} cell(s) get distance <code>${wave}</code>.` });
                frontier = next;
                wave++;
            }
            return {
                title: '01 Matrix Multi-Source BFS',
                steps,
                render(s) {
                    return `
                        <div class="viz-grid-layout">
                            <div class="viz-grid" style="grid-template-columns: repeat(${C}, 52px)">
                                ${s.dist.map((row, r) => row.map((v, c) => {
                                    const isNew = s.newly.includes(`${r},${c}`);
                                    const cls = v === 0 ? 'rotten' : (isNew ? 'rotten-new' : (v === '∞' ? 'empty' : 'fresh'));
                                    return `<div class="viz-grid-cell ${cls}">${v}</div>`;
                                }).join('')).join('')}
                            </div>
                            <div class="viz-grid-side">
                                <span class="viz-metric">wave: <strong>${s.min}</strong></span>
                                <div class="viz-legend">
                                    <span class="viz-legend-item"><span class="viz-swatch solid"></span>0 source</span>
                                    <span class="viz-legend-item"><span class="viz-swatch ring"></span>new wave</span>
                                </div>
                            </div>
                        </div>
                    `;
                }
            };
        }

        if (preset === 'islands') {
            const grid = Array.isArray(params.grid) && params.grid.length
                ? params.grid.map(r => [...r])
                : [[1, 1, 0, 0], [1, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]];
            const R = grid.length, C = grid[0].length;
            const vis = grid.map(r => r.map(() => false));
            const steps = [{ count: 0, newly: [], grid: grid.map(r => [...r]), vis: vis.map(r => [...r]), caption: 'Scan grid for unvisited land (<code>1</code>) cells.' }];
            let count = 0;
            const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
            for (let r = 0; r < R; r++) {
                for (let c = 0; c < C; c++) {
                    if (grid[r][c] === 1 && !vis[r][c]) {
                        count++;
                        const q = [[r, c]];
                        vis[r][c] = true;
                        const newly = [`${r},${c}`];
                        while (q.length) {
                            const [cr, cc] = q.shift();
                            for (const [dr, dc] of dirs) {
                                const nr = cr + dr, nc = cc + dc;
                                if (nr >= 0 && nr < R && nc >= 0 && nc < C && grid[nr][nc] === 1 && !vis[nr][nc]) {
                                    vis[nr][nc] = true;
                                    q.push([nr, nc]);
                                    newly.push(`${nr},${nc}`);
                                }
                            }
                        }
                        steps.push({
                            count,
                            newly,
                            grid: grid.map(x => [...x]),
                            vis: vis.map(x => [...x]),
                            caption: `Flood-fill from <code>(${r},${c})</code>: island <code>#${count}</code> (${newly.length} cells).`
                        });
                    }
                }
            }
            return {
                title: 'Number of Islands BFS',
                steps,
                render(s) {
                    return `
                        <div class="viz-grid-layout">
                            <div class="viz-grid" style="grid-template-columns: repeat(${C}, 52px)">
                                ${s.grid.map((row, r) => row.map((v, c) => {
                                    const isNew = s.newly.includes(`${r},${c}`);
                                    const cls = v === 0 ? 'empty' : (isNew ? 'rotten-new' : (s.vis[r][c] ? 'rotten' : 'fresh'));
                                    return `<div class="viz-grid-cell ${cls}">${v === 0 ? '·' : v}</div>`;
                                }).join('')).join('')}
                            </div>
                            <div class="viz-grid-side">
                                <span class="viz-metric">islands: <strong>${s.count}</strong></span>
                                <div class="viz-legend">
                                    <span class="viz-legend-item"><span class="viz-swatch ring"></span>active island</span>
                                    <span class="viz-legend-item"><span class="viz-swatch solid"></span>visited</span>
                                    <span class="viz-legend-item"><span class="viz-swatch muted"></span>water</span>
                                </div>
                            </div>
                        </div>
                    `;
                }
            };
        }

        // Default preset: rotting oranges
        const initGrid = Array.isArray(params.grid) && params.grid.length
            ? params.grid.map(r => [...r])
            : [[2, 1, 1, 0], [1, 1, 0, 1], [0, 1, 1, 1], [0, 0, 1, 2]];
        const R = initGrid.length, C = initGrid[0].length;
        const g = initGrid.map(r => [...r]);
        let frontier = [];
        let fresh = 0;
        for (let r = 0; r < R; r++) {
            for (let c = 0; c < C; c++) {
                if (g[r][c] === 2) frontier.push([r, c]);
                else if (g[r][c] === 1) fresh++;
            }
        }
        const steps = [{ min: 0, fresh, newly: [], grid: g.map(r => [...r]), caption: `Minute 0: enqueue initial rotten sources. Fresh left: <code>${fresh}</code>.` }];
        let min = 0;
        const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
        while (frontier.length && fresh > 0 && steps.length < 10) {
            const next = [];
            const newly = [];
            for (const [r, c] of frontier) {
                for (const [dr, dc] of dirs) {
                    const nr = r + dr, nc = c + dc;
                    if (nr >= 0 && nr < R && nc >= 0 && nc < C && g[nr][nc] === 1) {
                        g[nr][nc] = 2;
                        fresh--;
                        next.push([nr, nc]);
                        newly.push(`${nr},${nc}`);
                    }
                }
            }
            if (!next.length) break;
            min++;
            steps.push({
                min,
                fresh,
                newly,
                grid: g.map(r => [...r]),
                caption: `Minute ${min}: ${next.length} orange(s) rot. Fresh left: <code>${fresh}</code>.`
            });
            frontier = next;
        }
        return {
            title: 'Multi-Source BFS (Rotting Oranges)',
            steps,
            render(s) {
                return `
                    <div class="viz-grid-layout">
                        <div class="viz-grid" style="grid-template-columns: repeat(${C}, 52px)">
                            ${s.grid.map((row, r) => row.map((v, c) => {
                                const isNew = s.newly.includes(`${r},${c}`);
                                const cls = v === 0 ? 'empty' : v === 1 ? 'fresh' : (isNew ? 'rotten-new' : 'rotten');
                                return `<div class="viz-grid-cell ${cls}">${v === 0 ? '·' : v}</div>`;
                            }).join('')).join('')}
                        </div>
                        <div class="viz-grid-side">
                            <span class="viz-metric">min: <strong>${s.min}</strong></span>
                            <span class="viz-metric">fresh: <strong>${s.fresh}</strong></span>
                            <div class="viz-legend">
                                <span class="viz-legend-item"><span class="viz-swatch solid"></span>2 rotten</span>
                                <span class="viz-legend-item"><span class="viz-swatch ring"></span>new wave</span>
                                <span class="viz-legend-item"><span class="viz-swatch"></span>1 fresh</span>
                                <span class="viz-legend-item"><span class="viz-swatch muted"></span>· empty</span>
                            </div>
                        </div>
                    </div>
                `;
            }
        };
    },

    /* 15. 1D DP TABLE */
    'dp-table'(params) {
        const preset = params.preset || 'coin-change';
        const variant = params.variant || 'tabulation';

        if (preset === 'house-robber') {
            const nums = (params.nums && params.nums.length) ? params.nums : [2, 7, 9, 3, 1];
            const dp = nums.map(() => '?');
            const steps = [];
            dp[0] = nums[0];
            steps.push({ dp: [...dp], i: 0, from: -1, caption: `Base: <code>dp[0] = ${nums[0]}</code>.` });
            if (nums.length > 1) {
                dp[1] = Math.max(nums[0], nums[1]);
                steps.push({ dp: [...dp], i: 1, from: dp[1] === nums[0] ? 0 : -1, caption: `Base: <code>dp[1] = max(${nums[0]}, ${nums[1]}) = ${dp[1]}</code>.` });
            }
            for (let i = 2; i < nums.length; i++) {
                const take = dp[i - 2] + nums[i];
                const skip = dp[i - 1];
                dp[i] = Math.max(take, skip);
                steps.push({
                    dp: [...dp],
                    i,
                    from: take >= skip ? i - 2 : i - 1,
                    caption: `<code>dp[${i}] = max(dp[${i - 1}]=${skip}, dp[${i - 2}]+${nums[i]}=${take}) = ${dp[i]}</code>.`
                });
            }
            return {
                title: '1D DP House Robber',
                steps,
                render(s) {
                    return `
                        <div class="viz-array-wrap">
                            <div class="viz-idx-row"><span class="viz-row-label"></span>${nums.map((_, i) => `<span class="viz-idx">${i}</span>`).join('')}</div>
                            <div class="viz-row"><span class="viz-row-label">nums</span>${nums.map((v, i) => `<span class="viz-cell ${i === s.i ? 'range' : ''}">${v}</span>`).join('')}</div>
                            <div class="viz-row"><span class="viz-row-label">dp</span>${s.dp.map((v, i) => `<span class="viz-cell ${v === '?' ? 'dim' : (i === s.i ? 'active' : (i === s.from ? 'marked' : ''))}">${v}</span>`).join('')}</div>
                        </div>
                        <div class="viz-metrics"><span class="viz-metric">rule: <strong>${variant === 'space-opt' ? 'prev2, prev1 rolling' : 'max(dp[i-1], dp[i-2]+nums[i])'}</strong></span></div>
                    `;
                }
            };
        }

        if (preset === 'climb-stairs') {
            const n = params.amount !== null ? Math.min(8, Math.max(2, params.amount)) : 5;
            const dp = Array.from({ length: n + 1 }, () => '?');
            dp[0] = 1;
            dp[1] = 1;
            const steps = [{ dp: [...dp], i: 1, from: 0, caption: 'Base: <code>dp[0] = 1, dp[1] = 1</code>.' }];
            for (let i = 2; i <= n; i++) {
                dp[i] = dp[i - 1] + dp[i - 2];
                steps.push({ dp: [...dp], i, from: i - 1, caption: `<code>dp[${i}] = dp[${i - 1}] + dp[${i - 2}] = ${dp[i]}</code>.` });
            }
            return {
                title: '1D DP Climbing Stairs',
                steps,
                render(s) {
                    return `
                        <div class="viz-array-wrap">
                            <div class="viz-idx-row"><span class="viz-row-label"></span>${s.dp.map((_, i) => `<span class="viz-idx">${i}</span>`).join('')}</div>
                            <div class="viz-row"><span class="viz-row-label">ways</span>${s.dp.map((v, i) => `<span class="viz-cell ${v === '?' ? 'dim' : (i === s.i ? 'active' : (i === s.i - 1 || i === s.i - 2 ? 'marked' : ''))}">${v}</span>`).join('')}</div>
                        </div>
                        <div class="viz-metrics"><span class="viz-metric">mode: <strong>${escapeText(variant)}</strong></span></div>
                    `;
                }
            };
        }

        // Default preset: coin-change
        const coins = (params.coins && params.coins.length) ? params.coins : [1, 3, 4];
        const amount = params.amount !== null ? Math.min(8, Math.max(1, params.amount)) : 6;
        const dp = Array.from({ length: amount + 1 }, () => Infinity);
        dp[0] = 0;
        const formatDp = (arr) => arr.map(v => v === Infinity ? '∞' : v);
        const steps = [{ dp: formatDp(dp), i: 0, from: -1, coin: null, caption: 'Base case: <code>dp[0] = 0</code>.' }];
        for (let a = 1; a <= amount; a++) {
            let bestCoin = null;
            let bestFrom = -1;
            for (const c of coins) {
                if (a - c >= 0 && dp[a - c] + 1 < dp[a]) {
                    dp[a] = dp[a - c] + 1;
                    bestCoin = c;
                    bestFrom = a - c;
                }
            }
            steps.push({
                dp: formatDp(dp),
                i: a,
                from: bestFrom,
                coin: bestCoin,
                caption: bestFrom >= 0
                    ? `<code>dp[${a}] = dp[${bestFrom}] + 1 = ${dp[a]}</code> (coin <code>${bestCoin}</code>).`
                    : `<code>dp[${a}] = ∞</code> (unreachable).`
            });
        }

        const stepX = 68;
        const boxW = 48, boxH = 42, by = 58;
        const xs = Array.from({ length: amount + 1 }, (_, i) => 44 + i * stepX);
        const W = xs[amount] + 44;
        const H = 136;

        return {
            title: '1D DP Table (Coin Change)',
            steps,
            render(s, _m, uid) {
                const arrId = `${uid}-dp-arr`;
                const arrow = s.from >= 0 ? (() => {
                    const x1 = xs[s.from], x2 = xs[s.i];
                    const midX = (x1 + x2) / 2;
                    const arcH = Math.min(40, 18 + (s.i - s.from) * 5);
                    return `
                        <path d="M ${x1} ${by - 2} Q ${midX} ${by - arcH - 6} ${x2} ${by - 5}" fill="none" stroke="var(--text-primary)" stroke-width="1.6" marker-end="url(#${arrId})"/>
                        <text x="${midX}" y="${by - arcH + 4}" text-anchor="middle" font-size="15" font-weight="600" fill="var(--text-primary)">+${s.coin}</text>
                    `;
                })() : '';
                return svgWrap(W, H, `
                    <defs>
                        <marker id="${arrId}" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
                            <path d="M0,0 L7,3.5 L0,7 z" fill="var(--text-primary)"/>
                        </marker>
                    </defs>
                    ${arrow}
                    ${s.dp.map((v, i) => {
                        const isCur = i === s.i;
                        const isSrc = i === s.from;
                        const fill = isCur ? 'var(--text-primary)' : (isSrc ? 'var(--bg-secondary)' : 'transparent');
                        const stroke = isCur || isSrc ? 'var(--text-primary)' : 'var(--border-color-hover)';
                        const opacity = v === '∞' ? 0.42 : 1;
                        return `
                            <rect class="viz-anim" x="${xs[i] - boxW / 2}" y="${by}" width="${boxW}" height="${boxH}" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="${isCur || isSrc ? 2 : 1.2}" opacity="${opacity}"/>
                            <text x="${xs[i]}" y="${by + 27}" text-anchor="middle" font-size="16" font-weight="${isCur || isSrc ? 700 : 500}" fill="${isCur ? 'var(--bg-primary)' : 'var(--text-primary)'}" opacity="${opacity}">${v}</text>
                            <text x="${xs[i]}" y="${by + boxH + 22}" text-anchor="middle" font-size="15" fill="var(--text-tertiary)">dp[${i}]</text>
                        `;
                    }).join('')}
                `) + `
                    <div class="viz-metrics">
                        <span class="viz-metric">coins: <strong>[${coins.join(', ')}]</strong></span>
                        <span class="viz-metric">mode: <strong>${escapeText(variant)}</strong></span>
                    </div>
                `;
            }
        };
    },

    /* 16. TRAPPING RAIN WATER */
    'trapping-rain-water'(params) {
        const h = (params.nums && params.nums.length) ? params.nums : [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1];
        const variant = params.variant === 'prefix' ? 'prefix' : 'two-pointers';
        const steps = [];

        if (variant === 'prefix') {
            const n = h.length;
            const leftMax = Array(n).fill(0);
            const rightMax = Array(n).fill(0);
            leftMax[0] = h[0];
            for (let i = 1; i < n; i++) leftMax[i] = Math.max(leftMax[i - 1], h[i]);
            rightMax[n - 1] = h[n - 1];
            for (let i = n - 2; i >= 0; i--) rightMax[i] = Math.max(rightMax[i + 1], h[i]);
            const water = Array(n).fill(0);
            let total = 0;
            steps.push({ l: 0, r: n - 1, lMax: leftMax[0], rMax: rightMax[n - 1], water: [...water], total: 0, caption: 'Precomputed <code>leftMax[]</code> and <code>rightMax[]</code>.' });
            for (let i = 0; i < n; i++) {
                const w = Math.max(0, Math.min(leftMax[i], rightMax[i]) - h[i]);
                water[i] = w;
                total += w;
                steps.push({
                    l: i, r: i, lMax: leftMax[i], rMax: rightMax[i], water: [...water], total,
                    caption: `<code>i=${i}</code>: <code>min(${leftMax[i]}, ${rightMax[i]}) - ${h[i]} = ${w}</code>. Total = <code>${total}</code>.`
                });
            }
        } else {
            let l = 0, r = h.length - 1, lMax = 0, rMax = 0, total = 0;
            const water = h.map(() => 0);
            steps.push({ l, r, lMax, rMax, water: [...water], total, caption: `Start <code>l=0, r=${r}</code>. Track <code>leftMax</code> &amp; <code>rightMax</code> inward.` });
            while (l < r) {
                if (h[l] <= h[r]) {
                    lMax = Math.max(lMax, h[l]);
                    const add = lMax - h[l];
                    water[l] = add;
                    total += add;
                    const curL = l;
                    l++;
                    steps.push({ l, r, lMax, rMax, water: [...water], total, caption: `<code>h[${curL}]=${h[curL]} &le; h[${r}]=${h[r]}</code>: trap <code>+${add}</code>, <code>l++</code>.` });
                } else {
                    rMax = Math.max(rMax, h[r]);
                    const add = rMax - h[r];
                    water[r] = add;
                    total += add;
                    const curR = r;
                    r--;
                    steps.push({ l, r, lMax, rMax, water: [...water], total, caption: `<code>h[${l}]=${h[l]} &gt; h[${curR}]=${h[curR]}</code>: trap <code>+${add}</code>, <code>r--</code>.` });
                }
            }
        }

        const slot = 46;
        const padX = 24, padB = 34, padT = 22;
        const W = padX * 2 + h.length * slot;
        const H = 192;
        const barW = 30;
        const maxH = Math.max(1, ...h);
        const scaleY = (v) => (v / maxH) * (H - padB - padT);

        return {
            title: 'Trapping Rain Water',
            steps,
            render(s) {
                return svgWrap(W, H, `
                    <line x1="${padX - 4}" y1="${H - padB}" x2="${W - padX + 4}" y2="${H - padB}" stroke="var(--border-color)" stroke-width="1.5"/>
                    ${h.map((val, i) => {
                        const x = padX + i * slot + (slot - barW) / 2;
                        const bh = scaleY(val);
                        const wh = scaleY(s.water[i]);
                        const by = H - padB - bh;
                        const wy = by - wh;
                        const isPtr = i === s.l || i === s.r;
                        const ptrLabel = i === s.l && i === s.r ? (variant === 'prefix' ? 'i' : 'L,R') : i === s.l ? 'L' : i === s.r ? 'R' : '';
                        return `
                            ${s.water[i] > 0 ? `<rect class="viz-anim" x="${x}" y="${wy}" width="${barW}" height="${wh}" fill="var(--bg-secondary)" stroke="var(--text-primary)" stroke-width="1.3"/>` : ''}
                            ${val > 0 ? `<rect class="viz-anim" x="${x}" y="${by}" width="${barW}" height="${bh}" fill="${isPtr ? 'var(--text-primary)' : 'var(--bg-primary)'}" stroke="${isPtr ? 'var(--text-primary)' : 'var(--border-color-hover)'}" stroke-width="1.5" rx="2"/>` : ''}
                            <text x="${x + barW / 2}" y="${H - 10}" text-anchor="middle" font-size="15" font-weight="${isPtr ? 700 : 500}" fill="${isPtr ? 'var(--text-primary)' : 'var(--text-tertiary)'}">${ptrLabel || i}</text>
                        `;
                    }).join('')}
                `) + `
                    <div class="viz-metrics">
                        <span class="viz-metric">leftMax: <strong>${s.lMax}</strong></span>
                        <span class="viz-metric">rightMax: <strong>${s.rMax}</strong></span>
                        <span class="viz-metric">trapped: <strong>${s.total}</strong></span>
                    </div>
                `;
            }
        };
    },

    /* 17. BACKTRACKING DECISION TREE */
    'backtracking-tree'(params) {
        const preset = params.preset || 'subsets';

        if (preset === 'combination-sum') {
            const cands = (params.nums && params.nums.length) ? params.nums.slice(0, 4) : [2, 3, 6, 7];
            const target = params.target !== null ? params.target : 7;
            const steps = [];
            const found = [];

            const treeNodes = [];
            const treeEdges = [];
            let nextId = 0;

            function build(idx, rem, path, parentId, depth) {
                const id = `n${nextId++}`;
                const label = `[${path.join(',')}]`;
                const status = rem === 0 ? 'hit' : (rem < 0 || depth >= 4 ? 'prune' : 'open');
                treeNodes.push({ id, label, rem, status, depth, x: 0, y: 30 + depth * 52 });
                if (parentId) treeEdges.push([parentId, id, `+${path[path.length - 1]}`]);
                if (status !== 'open') return id;
                for (let i = idx; i < cands.length; i++) {
                    if (treeNodes.length >= 15) break;
                    build(i, rem - cands[i], [...path, cands[i]], id, depth + 1);
                }
                return id;
            }
            build(0, target, [], null, 0);

            const byId = Object.fromEntries(treeNodes.map(nd => [nd.id, nd]));
            const childrenMap = Object.fromEntries(treeNodes.map(nd => [nd.id, []]));
            treeEdges.forEach(([u, v]) => childrenMap[u].push(v));
            let lx = 0;
            function placeX(id) {
                const kids = childrenMap[id];
                if (!kids.length) {
                    byId[id].x = 56 + lx * 84;
                    lx++;
                    return byId[id].x;
                }
                const xs = kids.map(placeX);
                byId[id].x = (xs[0] + xs[xs.length - 1]) / 2;
                return byId[id].x;
            }
            placeX(treeNodes[0].id);
            const W = Math.max(460, 112 + Math.max(1, lx - 1) * 84);
            const maxD = Math.max(...treeNodes.map(n => n.depth));
            const H = 64 + maxD * 52;

            const pathStack = [];
            function walk(id) {
                const nd = byId[id];
                pathStack.push(id);
                if (nd.status === 'hit') found.push(nd.label);
                steps.push({
                    active: id,
                    path: [...pathStack],
                    hits: [...found],
                    caption: nd.status === 'hit'
                        ? `<code>rem = 0</code>: record <code>${nd.label}</code>.`
                        : nd.status === 'prune'
                            ? `<code>rem = ${nd.rem}</code>: prune &amp; backtrack.`
                            : `Path <code>${nd.label}</code>, remaining <code>${nd.rem}</code>.`
                });
                childrenMap[id].forEach(walk);
                pathStack.pop();
            }
            walk(treeNodes[0].id);

            return {
                title: 'Backtracking Combination Sum',
                steps,
                render(s) {
                    return svgWrap(W, H, `
                        ${treeEdges.map(([u, v]) => {
                            const n1 = byId[u], n2 = byId[v];
                            const onPath = s.path.includes(u) && s.path.includes(v);
                            return `<line x1="${n1.x}" y1="${n1.y + 14}" x2="${n2.x}" y2="${n2.y - 14}" stroke="${onPath ? 'var(--text-primary)' : 'var(--border-color)'}" stroke-width="${onPath ? 2 : 1.2}"/>`;
                        }).join('')}
                        ${treeNodes.map(nd => {
                            const isActive = s.active === nd.id;
                            const onPath = s.path.includes(nd.id);
                            const w = Math.max(52, nd.label.length * 10 + 16);
                            const fill = isActive ? 'var(--text-primary)' : (nd.status === 'hit' ? 'var(--bg-secondary)' : 'var(--bg-primary)');
                            const stroke = isActive || onPath ? 'var(--text-primary)' : 'var(--border-color-hover)';
                            const txt = isActive ? 'var(--bg-primary)' : 'var(--text-primary)';
                            return `
                                <rect class="viz-anim" x="${nd.x - w / 2}" y="${nd.y - 14}" width="${w}" height="28" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="${isActive || onPath ? 2 : 1.2}"/>
                                <text x="${nd.x}" y="${nd.y + 5}" text-anchor="middle" font-size="15" font-weight="${isActive || onPath ? 700 : 500}" fill="${txt}">${escapeText(nd.label)}</text>
                            `;
                        }).join('')}
                    `) + `
                        <div class="viz-metrics">
                            <span class="viz-metric">target: <strong>${target}</strong></span>
                            <span class="viz-metric">found: <strong>${s.hits.length ? s.hits.join(', ') : 'none'}</strong></span>
                        </div>
                    `;
                }
            };
        }

        // Default preset: subsets of 3 elements
        const vals = (params.nums && params.nums.length >= 3) ? params.nums.slice(0, 3) : [1, 2, 3];
        const [a, b, c] = vals;
        const nodes = {
            r:  [376, 30, '[]'],
            a0: [204, 90, '[]'],      a1: [548, 90, `[${a}]`],
            b0: [120, 150, '[]'],     b1: [288, 150, `[${b}]`],
            b2: [464, 150, `[${a}]`], b3: [632, 150, `[${a},${b}]`],
            s0: [78, 212, '[]'],      s1: [162, 212, `[${c}]`],
            s2: [246, 212, `[${b}]`], s3: [330, 212, `[${b},${c}]`],
            s4: [422, 212, `[${a}]`], s5: [506, 212, `[${a},${c}]`],
            s6: [590, 212, `[${a},${b}]`], s7: [678, 212, `[${a},${b},${c}]`]
        };
        const edges = [
            ['r', 'a0', '-'], ['r', 'a1', '+'],
            ['a0', 'b0', '-'], ['a0', 'b1', '+'],
            ['a1', 'b2', '-'], ['a1', 'b3', '+'],
            ['b0', 's0', '-'], ['b0', 's1', '+'],
            ['b1', 's2', '-'], ['b1', 's3', '+'],
            ['b2', 's4', '-'], ['b2', 's5', '+'],
            ['b3', 's6', '-'], ['b3', 's7', '+']
        ];
        const steps = [
            { active: 'r', path: ['r'], leaves: [], caption: 'Start at root <code>[]</code>. Branch left to skip, right to include.' },
            { active: 's0', path: ['r', 'a0', 'b0', 's0'], leaves: ['s0'], caption: `Skip <code>${a}, ${b}, ${c}</code>: record <code>[]</code>.` },
            { active: 's1', path: ['r', 'a0', 'b0', 's1'], leaves: ['s0', 's1'], caption: `Take <code>${c}</code> -> record <code>[${c}]</code>.` },
            { active: 's2', path: ['r', 'a0', 'b1', 's2'], leaves: ['s0', 's1', 's2'], caption: `Take <code>${b}</code>, skip <code>${c}</code> -> record <code>[${b}]</code>.` },
            { active: 's3', path: ['r', 'a0', 'b1', 's3'], leaves: ['s0', 's1', 's2', 's3'], caption: `Take <code>${b}, ${c}</code> -> record <code>[${b},${c}]</code>.` },
            { active: 's4', path: ['r', 'a1', 'b2', 's4'], leaves: ['s0', 's1', 's2', 's3', 's4'], caption: `Take <code>${a}</code>, skip <code>${b}, ${c}</code> -> record <code>[${a}]</code>.` },
            { active: 's5', path: ['r', 'a1', 'b2', 's5'], leaves: ['s0', 's1', 's2', 's3', 's4', 's5'], caption: `Take <code>${a}, ${c}</code> -> record <code>[${a},${c}]</code>.` },
            { active: 's6', path: ['r', 'a1', 'b3', 's6'], leaves: ['s0', 's1', 's2', 's3', 's4', 's5', 's6'], caption: `Take <code>${a}, ${b}</code> -> record <code>[${a},${b}]</code>.` },
            { active: 's7', path: ['r', 'a1', 'b3', 's7'], leaves: ['s0', 's1', 's2', 's3', 's4', 's5', 's6', 's7'], caption: `Take <code>${c}</code> -> record <code>[${a},${b},${c}]</code>. All 8 subsets visited.` }
        ];
        return {
            title: 'Backtracking Subsets Tree',
            steps,
            render(s) {
                return svgWrap(736, 246, `
                    <text x="16" y="64" font-size="15" fill="var(--text-tertiary)">${a}?</text>
                    <text x="16" y="124" font-size="15" fill="var(--text-tertiary)">${b}?</text>
                    <text x="16" y="186" font-size="15" fill="var(--text-tertiary)">${c}?</text>
                    ${edges.map(([u, v, sign]) => {
                        const [x1, y1] = nodes[u], [x2, y2] = nodes[v];
                        const onPath = s.path.includes(u) && s.path.includes(v);
                        const mx = (x1 + x2) / 2 + (sign === '-' ? -10 : 10);
                        const my = (y1 + y2) / 2 + 4;
                        return `
                            <line x1="${x1}" y1="${y1 + 14}" x2="${x2}" y2="${y2 - 14}"
                                stroke="${onPath ? 'var(--text-primary)' : 'var(--border-color)'}"
                                stroke-width="${onPath ? 2.2 : 1.2}"/>
                            <text x="${mx}" y="${my}" text-anchor="middle" font-size="15" fill="${onPath ? 'var(--text-primary)' : 'var(--text-tertiary)'}" font-weight="${onPath ? 700 : 400}">${sign}</text>
                        `;
                    }).join('')}
                    ${Object.entries(nodes).map(([id, [x, y, label]]) => {
                        const isActive = s.active === id;
                        const onPath = s.path.includes(id);
                        const isLeaf = id.startsWith('s');
                        const collected = s.leaves.includes(id);
                        const w = Math.max(40, label.length * 10 + 16);
                        const fill = isActive ? 'var(--text-primary)' : (collected ? 'var(--bg-secondary)' : 'var(--bg-primary)');
                        const stroke = isActive || onPath || collected ? 'var(--text-primary)' : 'var(--border-color-hover)';
                        const txt = isActive ? 'var(--bg-primary)' : (onPath || collected ? 'var(--text-primary)' : 'var(--text-secondary)');
                        return `
                            <rect class="viz-anim" x="${x - w / 2}" y="${y - 14}" width="${w}" height="28" rx="4"
                                fill="${fill}" stroke="${stroke}"
                                stroke-width="${isActive || onPath ? 2 : (isLeaf && collected ? 1.5 : 1)}"/>
                            <text x="${x}" y="${y + 5}" text-anchor="middle" font-size="15"
                                font-weight="${isActive || onPath || collected ? 600 : 400}" fill="${txt}">${label}</text>
                        `;
                    }).join('')}
                `) + `
                    <div class="viz-metrics">
                        <span class="viz-metric">path: <strong>${nodes[s.active][2]}</strong></span>
                        <span class="viz-metric">found: <strong>${s.leaves.length}/8</strong></span>
                    </div>
                `;
            }
        };
    },

    /* 18. TOPOLOGICAL SORT */
    'topo-sort'(params) {
        const preset = params.preset === 'cycle' ? 'cycle' : 'kahn';

        if (preset === 'cycle') {
            const pos = [[80, 108], [210, 108], [340, 48], [340, 168]];
            const edges = [[0, 1], [1, 2], [2, 3], [3, 1]];
            const steps = [
                { active: null, done: [], queue: [0], indeg: [0, 2, 1, 1], gone: [], caption: 'Compute indegrees. Only node <code>0</code> has <code>in=0</code>.' },
                { active: 0, done: [0], queue: [], indeg: [0, 1, 1, 1], gone: ['0-1'], caption: 'Pop <code>0</code> -> decrement <code>1</code> to <code>in=1</code>. Queue is now empty.' },
                { active: null, done: [0], queue: [], indeg: [0, 1, 1, 1], gone: ['0-1'], caption: '<code>done.length (1) &lt; 4</code>: remaining nodes <code>1,2,3</code> form a cycle.' }
            ];
            return {
                title: "Topological Sort Cycle Detection",
                steps,
                render(s, _m, uid) {
                    const arrId = `${uid}-topo-arr`;
                    const dimId = `${uid}-topo-arr-dim`;
                    return svgWrap(440, 224, `
                        <defs>
                            <marker id="${arrId}" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
                                <path d="M0,0 L7,3.5 L0,7 z" fill="var(--text-secondary)"/>
                            </marker>
                            <marker id="${dimId}" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
                                <path d="M0,0 L7,3.5 L0,7 z" fill="var(--border-color)"/>
                            </marker>
                        </defs>
                        ${edges.map(([u, v]) => {
                            const [x1, y1] = pos[u], [x2, y2] = pos[v];
                            const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
                            const ux = dx / len, uy = dy / len;
                            const removed = s.gone.includes(`${u}-${v}`);
                            return `<line x1="${x1 + ux * 24}" y1="${y1 + uy * 24}" x2="${x2 - ux * 26}" y2="${y2 - uy * 26}"
                                stroke="${removed ? 'var(--border-color)' : 'var(--text-secondary)'}"
                                stroke-width="${removed ? 1.2 : 1.6}"
                                marker-end="url(#${removed ? dimId : arrId})"/>`;
                        }).join('')}
                        ${pos.map(([x, y], i) => {
                            const isActive = s.active === i;
                            const isDone = s.done.includes(i);
                            const inQ = s.queue.includes(i);
                            const fill = isActive ? 'var(--text-primary)' : (isDone ? 'var(--bg-secondary)' : 'transparent');
                            const stroke = isActive || inQ ? 'var(--text-primary)' : 'var(--border-color-hover)';
                            const txt = isActive ? 'var(--bg-primary)' : (isDone ? 'var(--text-tertiary)' : 'var(--text-primary)');
                            const degY = i === 3 ? y + 40 : y - 30;
                            return `
                                <circle class="viz-anim" cx="${x}" cy="${y}" r="22" fill="${fill}" stroke="${stroke}" stroke-width="${isActive || inQ ? 2.2 : 1.3}"/>
                                <text x="${x}" y="${y + 5}" text-anchor="middle" font-size="15" font-weight="${isActive || inQ ? 700 : 500}" fill="${txt}">${i}</text>
                                <text x="${x}" y="${degY}" text-anchor="middle" font-size="15" fill="${inQ ? 'var(--text-primary)' : 'var(--text-tertiary)'}">in=${s.indeg[i]}</text>
                            `;
                        }).join('')}
                    `) + `
                        <div class="viz-metrics">
                            <span class="viz-metric">queue: <strong>[${s.queue.join(', ')}]</strong></span>
                            <span class="viz-metric">emitted: <strong>${s.done.length}/4 (cycle)</strong></span>
                        </div>
                    `;
                }
            };
        }

        // Default preset: Kahn's DAG sort
        const pos = [[78, 60], [78, 158], [228, 60], [228, 158], [378, 108], [508, 108]];
        const edges = [[0, 2], [0, 3], [1, 3], [2, 4], [3, 4], [4, 5]];
        const steps = [
            { active: null, done: [], queue: [0, 1], indeg: [0, 0, 1, 2, 2, 1], gone: [], caption: 'Compute indegrees. Enqueue zero-indegree sources <code>0</code> and <code>1</code>.' },
            { active: 0, done: [0], queue: [1, 2], indeg: [0, 0, 0, 1, 2, 1], gone: ['0-2', '0-3'], caption: 'Pop <code>0</code> -> decrement <code>2</code> (-><code>0</code>, enqueue) and <code>3</code> (-><code>1</code>).' },
            { active: 1, done: [0, 1], queue: [2, 3], indeg: [0, 0, 0, 0, 2, 1], gone: ['0-2', '0-3', '1-3'], caption: 'Pop <code>1</code> -> decrement <code>3</code> (-><code>0</code>, enqueue).' },
            { active: 2, done: [0, 1, 2], queue: [3], indeg: [0, 0, 0, 0, 1, 1], gone: ['0-2', '0-3', '1-3', '2-4'], caption: 'Pop <code>2</code> -> decrement <code>4</code> (-><code>1</code>; waits on <code>3</code>).' },
            { active: 3, done: [0, 1, 2, 3], queue: [4], indeg: [0, 0, 0, 0, 0, 1], gone: ['0-2', '0-3', '1-3', '2-4', '3-4'], caption: 'Pop <code>3</code> -> decrement <code>4</code> (-><code>0</code>, enqueue).' },
            { active: 4, done: [0, 1, 2, 3, 4], queue: [5], indeg: [0, 0, 0, 0, 0, 0], gone: ['0-2', '0-3', '1-3', '2-4', '3-4', '4-5'], caption: 'Pop <code>4</code> -> decrement <code>5</code> (-><code>0</code>, enqueue).' },
            { active: 5, done: [0, 1, 2, 3, 4, 5], queue: [], indeg: [0, 0, 0, 0, 0, 0], gone: ['0-2', '0-3', '1-3', '2-4', '3-4', '4-5'], caption: 'Pop <code>5</code>. All 6 nodes emitted: valid DAG order.' }
        ];
        return {
            title: "Topological Sort (Kahn's BFS)",
            steps,
            render(s, _m, uid) {
                const arrId = `${uid}-topo-arr`;
                const dimId = `${uid}-topo-arr-dim`;
                return svgWrap(586, 224, `
                    <defs>
                        <marker id="${arrId}" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
                            <path d="M0,0 L7,3.5 L0,7 z" fill="var(--text-secondary)"/>
                        </marker>
                        <marker id="${dimId}" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
                            <path d="M0,0 L7,3.5 L0,7 z" fill="var(--border-color)"/>
                        </marker>
                    </defs>
                    ${edges.map(([u, v]) => {
                        const [x1, y1] = pos[u], [x2, y2] = pos[v];
                        const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
                        const ux = dx / len, uy = dy / len;
                        const removed = s.gone.includes(`${u}-${v}`);
                        return `<line x1="${x1 + ux * 24}" y1="${y1 + uy * 24}" x2="${x2 - ux * 26}" y2="${y2 - uy * 26}"
                            stroke="${removed ? 'var(--border-color)' : 'var(--text-secondary)'}"
                            stroke-width="${removed ? 1.2 : 1.6}"
                            marker-end="url(#${removed ? dimId : arrId})"/>`;
                    }).join('')}
                    ${pos.map(([x, y], i) => {
                        const isActive = s.active === i;
                        const isDone = s.done.includes(i);
                        const inQ = s.queue.includes(i);
                        const fill = isActive ? 'var(--text-primary)' : (isDone ? 'var(--bg-secondary)' : 'transparent');
                        const stroke = isActive || inQ ? 'var(--text-primary)' : (isDone ? 'var(--border-color)' : 'var(--border-color-hover)');
                        const txt = isActive ? 'var(--bg-primary)' : (isDone ? 'var(--text-tertiary)' : 'var(--text-primary)');
                        const degY = i === 1 || i === 3 ? y + 40 : y - 30;
                        return `
                            <circle class="viz-anim" cx="${x}" cy="${y}" r="22" fill="${fill}" stroke="${stroke}" stroke-width="${isActive || inQ ? 2.2 : 1.3}"/>
                            <text x="${x}" y="${y + 5}" text-anchor="middle" font-size="15" font-weight="${isActive || inQ ? 700 : 500}" fill="${txt}">${i}</text>
                            <text x="${x}" y="${degY}" text-anchor="middle" font-size="15" fill="${inQ ? 'var(--text-primary)' : 'var(--text-tertiary)'}">in=${s.indeg[i]}</text>
                        `;
                    }).join('')}
                `) + `
                    <div class="viz-metrics">
                        <span class="viz-metric">queue: <strong>[${s.queue.join(', ')}]</strong></span>
                        <span class="viz-metric">order: <strong>[${s.done.join(', ')}]</strong></span>
                    </div>
                `;
            }
        };
    },

    /* 19. 2D DP TABLE (LCS / Edit Distance) */
    'dp-2d-lcs'(params) {
        const preset = params.preset === 'edit-distance' ? 'edit-distance' : 'lcs';
        const variant = params.variant || 'tabulation';
        const s1 = params.s1 || (preset === 'edit-distance' ? 'horse' : 'ace');
        const s2 = params.s2 || (preset === 'edit-distance' ? 'ros' : 'abcde');
        const R = s1.length, C = s2.length;
        const table = Array.from({ length: R + 1 }, () => Array(C + 1).fill(0));

        if (preset === 'edit-distance') {
            for (let r = 0; r <= R; r++) table[r][0] = r;
            for (let c = 0; c <= C; c++) table[0][c] = c;
            for (let r = 1; r <= R; r++) {
                for (let c = 1; c <= C; c++) {
                    if (s1[r - 1] === s2[c - 1]) table[r][c] = table[r - 1][c - 1];
                    else table[r][c] = 1 + Math.min(table[r - 1][c], table[r][c - 1], table[r - 1][c - 1]);
                }
            }
        } else {
            for (let r = 1; r <= R; r++) {
                for (let c = 1; c <= C; c++) {
                    if (s1[r - 1] === s2[c - 1]) table[r][c] = table[r - 1][c - 1] + 1;
                    else table[r][c] = Math.max(table[r - 1][c], table[r][c - 1]);
                }
            }
        }

        const steps = [{
            r: 0, c: 0, cells: [], match: [], from: [],
            caption: preset === 'edit-distance'
                ? 'Base row/col hold delete/insert counts from empty prefix.'
                : 'Base row 0 and col 0 are <code>0</code> (empty prefix has LCS length 0).'
        }];

        for (let r = 1; r <= R; r++) {
            for (let c = 1; c <= C; c++) {
                const eq = s1[r - 1] === s2[c - 1];
                steps.push({
                    r, c,
                    cells: [[r, c]],
                    match: eq ? [[r, c]] : [],
                    from: eq ? [[r - 1, c - 1]] : [[r - 1, c], [r, c - 1]],
                    caption: preset === 'edit-distance'
                        ? (eq
                            ? `<code>${escapeText(s1[r - 1])} == ${escapeText(s2[c - 1])}</code>: copy diagonal <code>${table[r][c]}</code>.`
                            : `<code>${escapeText(s1[r - 1])} != ${escapeText(s2[c - 1])}</code>: <code>1 + min</code> = <code>${table[r][c]}</code>.`)
                        : (eq
                            ? `<code>${escapeText(s1[r - 1])} == ${escapeText(s2[c - 1])}</code>: diagonal <code>dp[${r - 1}][${c - 1}] + 1 = ${table[r][c]}</code>.`
                            : `<code>${escapeText(s1[r - 1])} != ${escapeText(s2[c - 1])}</code>: <code>max(top, left) = ${table[r][c]}</code>.`)
                });
            }
        }

        const cw = 54, ch = 40, ox = 72, oy = 42;
        const W = ox + (C + 1) * cw + 20;
        const H = oy + (R + 1) * ch + 16;

        return {
            title: preset === 'edit-distance' ? '2D DP Edit Distance' : '2D DP Longest Common Subsequence',
            steps,
            render(s) {
                const isShown = (r, c) => r === 0 || c === 0 || r < s.r || (r === s.r && c <= s.c);
                const inList = (list, r, c) => list.some(([lr, lc]) => lr === r && lc === c);
                return svgWrap(W, H, `
                    ${['∅', ...s2].map((chLabel, c) => `
                        <text x="${ox + c * cw + cw / 2}" y="${oy - 12}" text-anchor="middle" font-size="15" font-weight="${c > 0 && c === s.c ? 700 : 500}" fill="${c === 0 ? 'var(--text-tertiary)' : 'var(--text-secondary)'}">${escapeText(chLabel)}</text>
                    `).join('')}
                    ${['∅', ...s1].map((chLabel, r) => `
                        <text x="${ox - 20}" y="${oy + r * ch + ch / 2 + 5}" text-anchor="middle" font-size="15" font-weight="${r > 0 && r === s.r ? 700 : 500}" fill="${r === 0 ? 'var(--text-tertiary)' : 'var(--text-secondary)'}">${escapeText(chLabel)}</text>
                    `).join('')}
                    ${table.map((row, r) => row.map((val, c) => {
                        const shown = isShown(r, c);
                        const isCur = inList(s.cells, r, c);
                        const isMatch = inList(s.match, r, c);
                        const isSrc = inList(s.from, r, c);
                        const x = ox + c * cw, y = oy + r * ch;
                        const fill = isMatch ? 'var(--text-primary)' : (isCur ? 'var(--bg-secondary)' : 'transparent');
                        const stroke = isCur || isSrc || isMatch ? 'var(--text-primary)' : 'var(--border-color)';
                        const txt = isMatch ? 'var(--bg-primary)' : (shown ? 'var(--text-primary)' : 'var(--text-tertiary)');
                        return `
                            <rect class="viz-anim" x="${x + 2}" y="${y + 2}" width="${cw - 4}" height="${ch - 4}" rx="4"
                                fill="${fill}" stroke="${stroke}"
                                stroke-width="${isMatch || isCur || isSrc ? 2 : 1}"
                                opacity="${shown ? (r === 0 || c === 0 ? 0.72 : 1) : 0.28}"/>
                            <text x="${x + cw / 2}" y="${y + ch / 2 + 5}" text-anchor="middle" font-size="15"
                                font-weight="${isMatch || isCur || isSrc ? 700 : 500}" fill="${txt}"
                                opacity="${shown ? 1 : 0.35}">${shown ? val : '·'}</text>
                        `;
                    }).join('')).join('')}
                `) + `
                    <div class="viz-metrics">
                        <span class="viz-metric">ans: <strong>${s.r === R && s.c === C ? table[R][C] : '?'}</strong></span>
                        <span class="viz-metric">mode: <strong>${escapeText(variant)}</strong></span>
                    </div>
                `;
            }
        };
    },

    /* 20. MONOTONIC DEQUE */
    'monotonic-deque'(params) {
        const nums = (params.nums && params.nums.length) ? params.nums : [1, 3, -1, -3, 5, 3, 6, 7];
        const k = params.k !== null ? Math.max(1, Math.min(nums.length, params.k)) : 3;
        const variant = params.variant === 'better' ? 'better' : 'optimal';
        const steps = [];

        if (variant === 'better') {
            const out = [];
            for (let i = k - 1; i < nums.length; i++) {
                const start = i - k + 1;
                let maxIdx = start;
                for (let j = start + 1; j <= i; j++) {
                    if (nums[j] > nums[maxIdx]) maxIdx = j;
                }
                out.push(nums[maxIdx]);
                steps.push({
                    i,
                    dq: [maxIdx],
                    out: [...out],
                    dropped: [],
                    caption: `Window <code>[${start}..${i}]</code>: max is <code>${nums[maxIdx]}</code>.`
                });
            }
        } else {
            const dq = [];
            const out = [];
            for (let i = 0; i < nums.length; i++) {
                const dropped = [];
                if (dq.length && dq[0] <= i - k) {
                    dropped.push(dq.shift());
                }
                while (dq.length && nums[dq[dq.length - 1]] <= nums[i]) {
                    dropped.push(dq.pop());
                }
                dq.push(i);
                if (i >= k - 1) out.push(nums[dq[0]]);
                steps.push({
                    i,
                    dq: [...dq],
                    out: [...out],
                    dropped,
                    caption: i >= k - 1
                        ? `<code>i=${i} (${nums[i]})</code>: window <code>[${i - k + 1}..${i}]</code> -> front max = <code>${nums[dq[0]]}</code>.`
                        : `<code>i=${i} (${nums[i]})</code>: push <code>${i}</code> into decreasing deque.`
                });
            }
        }

        return {
            title: 'Monotonic Deque (Sliding Window Maximum)',
            steps,
            render(s) {
                const winStart = Math.max(0, s.i - k + 1);
                const winEnd = s.i;
                return `
                    <div class="viz-array-wrap">
                        <div class="viz-idx-row"><span class="viz-row-label">idx</span>${nums.map((_, i) => `<span class="viz-idx">${i}</span>`).join('')}</div>
                        <div class="viz-row">
                            <span class="viz-row-label">nums</span>
                            ${nums.map((v, i) => {
                                let cls = '';
                                if (i === s.i) cls = 'active';
                                else if (i === s.dq[0] && s.i >= k - 1) cls = 'marked';
                                else if (i >= winStart && i <= winEnd) cls = 'range';
                                else if (s.dropped.includes(i)) cls = 'strike';
                                else if (i > s.i) cls = 'dim';
                                return `<span class="viz-cell ${cls}">${v}</span>`;
                            }).join('')}
                        </div>
                        <div class="viz-ptr-row">
                            <span class="viz-row-label"></span>
                            ${nums.map((_, i) => `<span class="viz-ptr">${i === s.dq[0] && s.i >= k - 1 ? 'max' : (i === s.i ? 'i' : '')}</span>`).join('')}
                        </div>
                    </div>
                    <div class="viz-deque-strip">
                        <span class="viz-deque-label">deque</span>
                        <span class="viz-dll-end">front</span>
                        ${s.dq.map((idx, pos) => `<span class="viz-deque-item ${pos === 0 ? 'front' : ''}">${idx}:${nums[idx]}</span>`).join('<span class="viz-dll-arrow">→</span>')}
                        <span class="viz-dll-end">back</span>
                    </div>
                    <div class="viz-metrics">
                        <span class="viz-metric">k = <strong>${k}</strong></span>
                        <span class="viz-metric">out: <strong>[${s.out.join(', ')}]</strong></span>
                    </div>
                `;
            }
        };
    },

    /* 21. SORTING (Bubble, Selection, Insertion, Merge, Quick, Heap) */
    'sorting'() {
        function buildBubbleSteps(input) {
            const a = [...input];
            const n = a.length;
            const steps = [{ arr: [...a], active: [], marked: [], sorted: [], caption: `Start with <code>[${a.join(', ')}]</code>.` }];
            for (let i = 0; i < n - 1; i++) {
                const sortedTail = Array.from({ length: i }, (_, k) => n - 1 - k);
                for (let j = 0; j < n - 1 - i; j++) {
                    if (a[j] > a[j + 1]) {
                        const x = a[j], y = a[j + 1];
                        [a[j], a[j + 1]] = [a[j + 1], a[j]];
                        steps.push({ arr: [...a], active: [j, j + 1], marked: [], sorted: sortedTail, caption: `<code>${x} &gt; ${y}</code>: swap indices <code>${j}</code> and <code>${j + 1}</code>.` });
                    } else {
                        steps.push({ arr: [...a], active: [], marked: [j, j + 1], sorted: sortedTail, caption: `<code>${a[j]} &lt;= ${a[j + 1]}</code>: keep order.` });
                    }
                }
            }
            steps.push({ arr: [...a], active: [], marked: [], sorted: Array.from({ length: n }, (_, k) => k), caption: `Sorted: <code>[${a.join(', ')}]</code>.` });
            return steps;
        }

        function buildSelectionSteps(input) {
            const a = [...input];
            const n = a.length;
            const steps = [{ arr: [...a], active: [], marked: [], sorted: [], caption: `Start with <code>[${a.join(', ')}]</code>.` }];
            for (let i = 0; i < n - 1; i++) {
                const sorted = Array.from({ length: i }, (_, k) => k);
                let minIdx = i;
                for (let j = i + 1; j < n; j++) {
                    if (a[j] < a[minIdx]) minIdx = j;
                }
                if (minIdx !== i) {
                    const oldVal = a[i], minVal = a[minIdx];
                    steps.push({ arr: [...a], active: [minIdx], marked: [i], sorted, caption: `Pass <code>${i}</code>: min in <code>[${i}..${n - 1}]</code> is <code>${minVal}</code> at index <code>${minIdx}</code>.` });
                    [a[i], a[minIdx]] = [a[minIdx], a[i]];
                    steps.push({ arr: [...a], active: [i], marked: [minIdx], sorted: [...sorted, i], caption: `Swap <code>${oldVal}</code> and <code>${minVal}</code> into index <code>${i}</code>.` });
                } else {
                    steps.push({ arr: [...a], active: [i], marked: [], sorted: [...sorted, i], caption: `Pass <code>${i}</code>: <code>${a[i]}</code> is already minimum.` });
                }
            }
            steps.push({ arr: [...a], active: [], marked: [], sorted: Array.from({ length: n }, (_, k) => k), caption: `Sorted: <code>[${a.join(', ')}]</code>.` });
            return steps;
        }

        function buildInsertionSteps(input) {
            const a = [...input];
            const n = a.length;
            const steps = [{ arr: [...a], active: [], marked: [], sorted: [0], caption: `Index <code>0</code> (<code>${a[0]}</code>) is trivially sorted.` }];
            for (let i = 1; i < n; i++) {
                const key = a[i];
                let j = i - 1;
                steps.push({ arr: [...a], active: [i], marked: [], sorted: Array.from({ length: i }, (_, k) => k), caption: `Lift key <code>${key}</code> at index <code>${i}</code>.` });
                while (j >= 0 && a[j] > key) {
                    a[j + 1] = a[j];
                    j--;
                }
                a[j + 1] = key;
                steps.push({ arr: [...a], active: [j + 1], marked: [], sorted: Array.from({ length: i + 1 }, (_, k) => k), caption: `Insert <code>${key}</code> at index <code>${j + 1}</code>.` });
            }
            steps.push({ arr: [...a], active: [], marked: [], sorted: Array.from({ length: n }, (_, k) => k), caption: `Sorted: <code>[${a.join(', ')}]</code>.` });
            return steps;
        }

        function buildMergeSteps(input) {
            const a = [...input];
            const n = a.length;
            const steps = [{ arr: [...a], active: [], marked: [], sorted: [], caption: `Start with <code>[${a.join(', ')}]</code>. Split until size 1.` }];
            function mergeSort(l, r) {
                if (l >= r) return;
                const m = (l + r) >> 1;
                mergeSort(l, m);
                mergeSort(m + 1, r);
                const left = a.slice(l, m + 1);
                const right = a.slice(m + 1, r + 1);
                let i = 0, j = 0, k = l;
                while (i < left.length && j < right.length) {
                    a[k++] = left[i] <= right[j] ? left[i++] : right[j++];
                }
                while (i < left.length) a[k++] = left[i++];
                while (j < right.length) a[k++] = right[j++];
                const range = Array.from({ length: r - l + 1 }, (_, idx) => l + idx);
                steps.push({
                    arr: [...a],
                    active: range,
                    marked: [],
                    sorted: l === 0 && r === n - 1 ? range : [],
                    caption: `Merge <code>[${left.join(',')}]</code> and <code>[${right.join(',')}]</code> -> <code>[${a.slice(l, r + 1).join(',')}]</code>.`
                });
            }
            mergeSort(0, n - 1);
            return steps;
        }

        function buildQuickSteps(input) {
            const a = [...input];
            const n = a.length;
            const placed = new Set();
            const steps = [{ arr: [...a], active: [], marked: [], sorted: [], caption: `Start with <code>[${a.join(', ')}]</code>. Lomuto pivot is last item.` }];
            function partition(lo, hi) {
                const pivot = a[hi];
                let i = lo;
                steps.push({ arr: [...a], active: [hi], marked: Array.from({ length: hi - lo + 1 }, (_, k) => lo + k), sorted: [...placed], caption: `Partition <code>[${lo}..${hi}]</code> with pivot <code>${pivot}</code>.` });
                for (let j = lo; j < hi; j++) {
                    if (a[j] < pivot) {
                        [a[i], a[j]] = [a[j], a[i]];
                        i++;
                    }
                }
                [a[i], a[hi]] = [a[hi], a[i]];
                placed.add(i);
                steps.push({ arr: [...a], active: [i], marked: [], sorted: [...placed], caption: `Pivot <code>${pivot}</code> settles at index <code>${i}</code>.` });
                return i;
            }
            function qs(lo, hi) {
                if (lo > hi) return;
                if (lo === hi) {
                    placed.add(lo);
                    return;
                }
                const p = partition(lo, hi);
                qs(lo, p - 1);
                qs(p + 1, hi);
            }
            qs(0, n - 1);
            steps.push({ arr: [...a], active: [], marked: [], sorted: Array.from({ length: n }, (_, k) => k), caption: `Sorted: <code>[${a.join(', ')}]</code>.` });
            return steps;
        }

        function buildHeapSteps(input) {
            const a = [...input];
            const n = a.length;
            const steps = [{ arr: [...a], heapSize: n, active: [], marked: [], sorted: [], caption: `Initial array <code>[${a.join(', ')}]</code> as binary tree.` }];
            function siftDown(i, size, phase) {
                while (true) {
                    let largest = i;
                    const l = 2 * i + 1, r = 2 * i + 2;
                    if (l < size && a[l] > a[largest]) largest = l;
                    if (r < size && a[r] > a[largest]) largest = r;
                    if (largest === i) break;
                    const parentVal = a[i], childVal = a[largest];
                    [a[i], a[largest]] = [a[largest], a[i]];
                    const sorted = Array.from({ length: n - size }, (_, k) => size + k);
                    steps.push({
                        arr: [...a],
                        heapSize: size,
                        active: [i, largest],
                        marked: [],
                        sorted,
                        caption: `${phase}: sift-down swap <code>${parentVal}</code> and <code>${childVal}</code>.`
                    });
                    i = largest;
                }
            }
            for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
                siftDown(i, n, 'Build');
            }
            steps.push({ arr: [...a], heapSize: n, active: [0], marked: [], sorted: [], caption: `Max-heap ready: root <code>${a[0]}</code> is maximum.` });
            for (let end = n - 1; end > 0; end--) {
                const maxVal = a[0];
                [a[0], a[end]] = [a[end], a[0]];
                const sorted = Array.from({ length: n - end }, (_, k) => end + k);
                steps.push({
                    arr: [...a],
                    heapSize: end,
                    active: [0, end],
                    marked: [],
                    sorted,
                    caption: `Extract max <code>${maxVal}</code> to index <code>${end}</code>, shrink heap.`
                });
                siftDown(0, end, 'Heapify');
            }
            steps.push({ arr: [...a], heapSize: 0, active: [], marked: [], sorted: Array.from({ length: n }, (_, k) => k), caption: `Sorted: <code>[${a.join(', ')}]</code>.` });
            return steps;
        }

        function renderHeapSvg(arr, heapSize, active, sorted) {
            const coords = [[180, 34], [100, 96], [260, 96], [56, 158], [144, 158]];
            const edges = [[0, 1], [0, 2], [1, 3], [1, 4]];
            return svgWrap(360, 190, `
                ${edges.map(([u, v]) => {
                    const [x1, y1] = coords[u], [x2, y2] = coords[v];
                    const inHeap = v < heapSize && u < heapSize;
                    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${inHeap ? 'var(--border-color-hover)' : 'var(--border-color)'}" stroke-width="${inHeap ? 1.8 : 1}" opacity="${inHeap ? 1 : 0.28}"/>`;
                }).join('')}
                ${arr.map((val, i) => {
                    const [x, y] = coords[i];
                    const isAct = active.includes(i);
                    const isSorted = sorted.includes(i);
                    const inHeap = i < heapSize;
                    const fill = isAct ? 'var(--text-primary)' : (isSorted ? 'var(--bg-secondary)' : 'transparent');
                    const stroke = isAct ? 'var(--text-primary)' : (inHeap ? 'var(--border-color-hover)' : 'var(--border-color)');
                    const txt = isAct ? 'var(--bg-primary)' : (isSorted ? 'var(--text-tertiary)' : 'var(--text-primary)');
                    return `
                        <circle class="viz-anim" cx="${x}" cy="${y}" r="20" fill="${fill}" stroke="${stroke}" stroke-width="${isAct ? 2.2 : 1.5}" opacity="${inHeap || isSorted ? 1 : 0.35}"/>
                        <text x="${x}" y="${y + 5}" text-anchor="middle" font-size="15" font-weight="${isAct ? 700 : 500}" fill="${txt}">${val}</text>
                    `;
                }).join('')}
            `);
        }

        function renderSortArray(s) {
            return `
                <div class="viz-array-wrap">
                    <div class="viz-idx-row">${s.arr.map((_, i) => `<span class="viz-idx">${i}</span>`).join('')}</div>
                    <div class="viz-row">
                        ${s.arr.map((v, i) => {
                            let cls = '';
                            if (s.active.includes(i)) cls = 'active';
                            else if (s.marked.includes(i)) cls = 'marked';
                            else if (s.sorted.includes(i)) cls = 'range';
                            return `<span class="viz-cell ${cls}">${v}</span>`;
                        }).join('')}
                    </div>
                </div>
            `;
        }

        return {
            title: 'Sorting Algorithms',
            defaultMode: 'bubble',
            modes: {
                bubble: { label: 'Bubble Sort', short: 'bubble', steps: buildBubbleSteps([5, 1, 4, 2, 8]) },
                selection: { label: 'Selection Sort', short: 'selection', steps: buildSelectionSteps([64, 25, 12, 22, 11]) },
                insertion: { label: 'Insertion Sort', short: 'insertion', steps: buildInsertionSteps([5, 2, 4, 6, 1, 3]) },
                merge: { label: 'Merge Sort', short: 'merge', steps: buildMergeSteps([38, 27, 43, 3, 9, 82, 10]) },
                quick: { label: 'Quick Sort', short: 'quick', steps: buildQuickSteps([8, 3, 7, 4, 9, 2, 6, 5]) },
                heap: { label: 'Heap Sort', short: 'heap', steps: buildHeapSteps([4, 10, 3, 5, 1]) }
            },
            render(s, modeKey) {
                if (modeKey === 'heap') {
                    return renderHeapSvg(s.arr, s.heapSize, s.active, s.sorted) + renderSortArray(s) + `
                        <div class="viz-metrics">
                            <span class="viz-metric">heapSize: <strong>${s.heapSize}</strong></span>
                            <span class="viz-metric">sorted: <strong>${s.sorted.length}/${s.arr.length}</strong></span>
                        </div>
                    `;
                }
                return renderSortArray(s);
            }
        };
    },

    /* 22. COUNTING & RADIX SORT */
    'counting-radix'() {
        const countInput = [4, 2, 2, 8, 3, 3, 1];
        const countFreq = Array(9).fill(0);
        countInput.forEach(v => { countFreq[v]++; });
        const countPrefix = [...countFreq];
        for (let i = 1; i < countPrefix.length; i++) countPrefix[i] += countPrefix[i - 1];
        const countOut = Array(countInput.length).fill('?');
        const countingSteps = [
            { inp: [...countInput], cnt: Array(9).fill(0), out: [...countOut], actCnt: -1, actOut: -1, caption: 'Initialize frequency array <code>count[0..8]</code> to zeros.' },
            { inp: [...countInput], cnt: [...countFreq], out: [...countOut], actCnt: -1, actOut: -1, caption: 'Count occurrences of each value in input.' },
            { inp: [...countInput], cnt: [...countPrefix], out: [...countOut], actCnt: -1, actOut: -1, caption: 'Prefix sum converts counts into output positions.' }
        ];
        const workPrefix = [...countPrefix];
        for (let i = countInput.length - 1; i >= 0; i--) {
            const v = countInput[i];
            const pos = --workPrefix[v];
            countOut[pos] = v;
            countingSteps.push({
                inp: [...countInput],
                cnt: [...workPrefix],
                out: [...countOut],
                actCnt: v,
                actOut: pos,
                caption: `Place <code>${v}</code> at <code>out[${pos}]</code> (decrement <code>count[${v}]</code>).`
            });
        }

        const radixStart = [170, 45, 75, 90, 802, 24, 2, 66];
        function radixPass(arr, exp) {
            const buckets = Array.from({ length: 10 }, () => []);
            arr.forEach(v => buckets[Math.floor(v / exp) % 10].push(v));
            return buckets.flat();
        }
        const r1 = radixPass(radixStart, 1);
        const r10 = radixPass(r1, 10);
        const r100 = radixPass(r10, 100);
        const radixSteps = [
            { arr: radixStart, pass: 'init', exp: 0, caption: 'Start with unsorted integers (max 3 digits).' },
            { arr: r1, pass: 'ones', exp: 1, caption: 'Sort stably by ones digit (<code>exp = 1</code>).' },
            { arr: r10, pass: 'tens', exp: 10, caption: 'Sort stably by tens digit (<code>exp = 10</code>).' },
            { arr: r100, pass: 'hundreds', exp: 100, caption: 'Sort stably by hundreds digit (<code>exp = 100</code>). Done.' }
        ];

        return {
            title: 'Counting and Radix Sort',
            defaultMode: 'counting',
            modes: {
                counting: { label: 'Counting Sort', short: 'counting', steps: countingSteps },
                radix: { label: 'Radix Sort', short: 'radix', steps: radixSteps }
            },
            render(s, modeKey) {
                if (modeKey === 'radix') {
                    return `
                        <div class="viz-array-wrap">
                            <div class="viz-idx-row">${s.arr.map((_, i) => `<span class="viz-idx">${i}</span>`).join('')}</div>
                            <div class="viz-row">
                                ${s.arr.map(v => `<span class="viz-cell ${s.pass === 'hundreds' ? 'range' : (s.pass === 'init' ? '' : 'marked')}">${v}</span>`).join('')}
                            </div>
                        </div>
                        <div class="viz-metrics">
                            <span class="viz-metric">pass: <strong>${s.pass}</strong></span>
                            ${s.exp ? `<span class="viz-metric">digit: <strong>(x / ${s.exp}) % 10</strong></span>` : ''}
                        </div>
                    `;
                }
                return `
                    <div class="viz-array-wrap">
                        <div class="viz-row">
                            <span class="viz-row-label">in</span>
                            ${s.inp.map(v => `<span class="viz-cell">${v}</span>`).join('')}
                        </div>
                        <div class="viz-idx-row"><span class="viz-row-label">val</span>${s.cnt.map((_, i) => `<span class="viz-idx">${i}</span>`).join('')}</div>
                        <div class="viz-row">
                            <span class="viz-row-label">count</span>
                            ${s.cnt.map((v, i) => `<span class="viz-cell ${s.actCnt === i ? 'active' : ''}">${v}</span>`).join('')}
                        </div>
                        <div class="viz-row">
                            <span class="viz-row-label">out</span>
                            ${s.out.map((v, i) => `<span class="viz-cell ${s.actOut === i ? 'active' : (v === '?' ? 'dim' : 'range')}">${v}</span>`).join('')}
                        </div>
                    </div>
                `;
            }
        };
    },

    /* 23. DIJKSTRA'S SHORTEST PATH */
    'dijkstra'() {
        const pos = [[70, 108], [200, 46], [200, 170], [340, 46], [450, 108]];
        const edges = [
            [0, 1, 4], [0, 2, 1], [2, 1, 2],
            [1, 3, 1], [2, 3, 5], [3, 4, 3]
        ];
        const steps = [
            { cur: null, settled: [], dist: [0, Infinity, Infinity, Infinity, Infinity], edge: null, caption: 'Start at node <code>0</code> with <code>dist[0] = 0</code>.' },
            { cur: 0, settled: [0], dist: [0, 4, Infinity, Infinity, Infinity], edge: [0, 1], caption: 'Pop <code>0</code>: relax <code>0-1</code> -> <code>dist[1] = 4</code>.' },
            { cur: 0, settled: [0], dist: [0, 4, 1, Infinity, Infinity], edge: [0, 2], caption: 'Relax <code>0-2</code> -> <code>dist[2] = 1</code>.' },
            { cur: 2, settled: [0, 2], dist: [0, 3, 1, Infinity, Infinity], edge: [2, 1], caption: 'Pop <code>2</code> (min): relax <code>2-1</code> improves <code>dist[1]: 4 -> 3</code>.' },
            { cur: 2, settled: [0, 2], dist: [0, 3, 1, 6, Infinity], edge: [2, 3], caption: 'Relax <code>2-3</code> -> <code>dist[3] = 6</code>.' },
            { cur: 1, settled: [0, 2, 1], dist: [0, 3, 1, 4, Infinity], edge: [1, 3], caption: 'Pop <code>1</code> (min): relax <code>1-3</code> improves <code>dist[3]: 6 -> 4</code>.' },
            { cur: 3, settled: [0, 2, 1, 3], dist: [0, 3, 1, 4, 7], edge: [3, 4], caption: 'Pop <code>3</code> (min): relax <code>3-4</code> -> <code>dist[4] = 7</code>.' },
            { cur: 4, settled: [0, 2, 1, 3, 4], dist: [0, 3, 1, 4, 7], edge: null, caption: 'All nodes settled. Final distances: <code>[0, 3, 1, 4, 7]</code>.' }
        ];
        return {
            title: "Dijkstra's Shortest Path",
            steps,
            render(s) {
                return svgWrap(520, 216, `
                    ${edges.map(([u, v, w]) => {
                        const [x1, y1] = pos[u], [x2, y2] = pos[v];
                        const isRel = s.edge && ((s.edge[0] === u && s.edge[1] === v) || (s.edge[0] === v && s.edge[1] === u));
                        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - 8;
                        return `
                            <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${isRel ? 'var(--text-primary)' : 'var(--border-color-hover)'}" stroke-width="${isRel ? 3 : 1.5}"/>
                            <rect x="${mx - 10}" y="${my - 12}" width="20" height="18" fill="var(--bg-primary)"/>
                            <text x="${mx}" y="${my + 2}" text-anchor="middle" font-size="15" font-weight="${isRel ? 700 : 500}" fill="${isRel ? 'var(--text-primary)' : 'var(--text-secondary)'}">${w}</text>
                        `;
                    }).join('')}
                    ${pos.map(([x, y], i) => {
                        const isCur = s.cur === i;
                        const isSet = s.settled.includes(i);
                        const fill = isCur ? 'var(--text-primary)' : (isSet ? 'var(--bg-secondary)' : 'var(--bg-primary)');
                        const stroke = isCur || isSet ? 'var(--text-primary)' : 'var(--border-color-hover)';
                        const txt = isCur ? 'var(--bg-primary)' : 'var(--text-primary)';
                        return `
                            <circle class="viz-anim" cx="${x}" cy="${y}" r="22" fill="${fill}" stroke="${stroke}" stroke-width="${isCur || isSet ? 2.2 : 1.4}"/>
                            <text x="${x}" y="${y + 5}" text-anchor="middle" font-size="15" font-weight="${isCur ? 700 : 500}" fill="${txt}">${i}</text>
                        `;
                    }).join('')}
                `) + `
                    <div class="viz-array-wrap">
                        <div class="viz-idx-row"><span class="viz-row-label">node</span>${s.dist.map((_, i) => `<span class="viz-idx">${i}</span>`).join('')}</div>
                        <div class="viz-row">
                            <span class="viz-row-label">dist</span>
                            ${s.dist.map((d, i) => `<span class="viz-cell ${s.cur === i ? 'active' : (s.settled.includes(i) ? 'range' : '')}">${d === Infinity ? '∞' : d}</span>`).join('')}
                        </div>
                    </div>
                `;
            }
        };
    },

    /* 24. KRUSKAL & PRIM MST */
    'kruskal-prim'() {
        const pos = [[70, 56], [220, 56], [370, 56], [140, 174], [300, 174]];
        const edges = [
            [0, 1, 2], [0, 3, 6], [1, 2, 3],
            [1, 3, 8], [1, 4, 5], [2, 4, 7], [3, 4, 9]
        ];
        const edgeKey = (u, v) => `${Math.min(u, v)}-${Math.max(u, v)}`;
        const kruskalSteps = [
            { mst: [], pick: null, rej: null, weight: 0, caption: 'Sort edges by weight: 2, 3, 5, 6, 7, 8, 9.' },
            { mst: ['0-1'], pick: [0, 1], rej: null, weight: 2, caption: 'Take <code>0-1 (w=2)</code>: different components.' },
            { mst: ['0-1', '1-2'], pick: [1, 2], rej: null, weight: 5, caption: 'Take <code>1-2 (w=3)</code>: no cycle.' },
            { mst: ['0-1', '1-2', '1-4'], pick: [1, 4], rej: null, weight: 10, caption: 'Take <code>1-4 (w=5)</code>: no cycle.' },
            { mst: ['0-1', '1-2', '1-4', '0-3'], pick: [0, 3], rej: null, weight: 16, caption: 'Take <code>0-3 (w=6)</code>: 4 edges connect all 5 nodes.' },
            { mst: ['0-1', '1-2', '1-4', '0-3'], pick: null, rej: [2, 4], weight: 16, caption: 'Skip <code>2-4 (w=7)</code>: forms cycle. MST total = <code>16</code>.' }
        ];
        const primSteps = [
            { mst: [], visited: [0], pick: null, weight: 0, caption: 'Start tree at node <code>0</code>.' },
            { mst: ['0-1'], visited: [0, 1], pick: [0, 1], weight: 2, caption: 'Min crossing edge is <code>0-1 (w=2)</code>.' },
            { mst: ['0-1', '1-2'], visited: [0, 1, 2], pick: [1, 2], weight: 5, caption: 'Min crossing edge is <code>1-2 (w=3)</code>.' },
            { mst: ['0-1', '1-2', '1-4'], visited: [0, 1, 2, 4], pick: [1, 4], weight: 10, caption: 'Min crossing edge is <code>1-4 (w=5)</code>.' },
            { mst: ['0-1', '1-2', '1-4', '0-3'], visited: [0, 1, 2, 4, 3], pick: [0, 3], weight: 16, caption: 'Min crossing edge is <code>0-3 (w=6)</code>. MST total = <code>16</code>.' }
        ];

        return {
            title: 'Minimum Spanning Tree (Kruskal and Prim)',
            defaultMode: 'kruskal',
            modes: {
                kruskal: { label: "Kruskal's MST", short: 'kruskal', steps: kruskalSteps },
                prim: { label: "Prim's MST", short: 'prim', steps: primSteps }
            },
            render(s, modeKey) {
                return svgWrap(440, 224, `
                    ${edges.map(([u, v, w]) => {
                        const [x1, y1] = pos[u], [x2, y2] = pos[v];
                        const k = edgeKey(u, v);
                        const inMst = s.mst.includes(k);
                        const isPick = s.pick && edgeKey(s.pick[0], s.pick[1]) === k;
                        const isRej = s.rej && edgeKey(s.rej[0], s.rej[1]) === k;
                        const stroke = isPick || inMst ? 'var(--text-primary)' : 'var(--border-color)';
                        const sw = isPick ? 3.4 : (inMst ? 2.6 : 1.2);
                        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
                        return `
                            <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${sw}" opacity="${isRej ? 0.35 : 1}"/>
                            <rect x="${mx - 10}" y="${my - 10}" width="20" height="20" fill="var(--bg-primary)"/>
                            <text x="${mx}" y="${my + 5}" text-anchor="middle" font-size="15" font-weight="${inMst || isPick ? 700 : 400}" fill="${inMst || isPick ? 'var(--text-primary)' : 'var(--text-tertiary)'}">${w}</text>
                        `;
                    }).join('')}
                    ${pos.map(([x, y], i) => {
                        const vis = modeKey === 'prim' && s.visited && s.visited.includes(i);
                        return `
                            <circle cx="${x}" cy="${y}" r="20" fill="${vis ? 'var(--text-primary)' : 'var(--bg-primary)'}" stroke="${vis ? 'var(--text-primary)' : 'var(--border-color-hover)'}" stroke-width="${vis ? 2.2 : 1.5}"/>
                            <text x="${x}" y="${y + 5}" text-anchor="middle" font-size="15" font-weight="600" fill="${vis ? 'var(--bg-primary)' : 'var(--text-primary)'}">${i}</text>
                        `;
                    }).join('')}
                `) + `
                    <div class="viz-metrics">
                        <span class="viz-metric">edges: <strong>${s.mst.length}/4</strong></span>
                        <span class="viz-metric">total weight: <strong>${s.weight}</strong></span>
                    </div>
                `;
            }
        };
    },

    /* 25. BELLMAN-FORD */
    'bellman-ford'() {
        const pos = [[70, 108], [210, 46], [210, 170], [360, 108]];
        const edges = [
            [0, 1, 4], [0, 2, 5], [1, 2, -3], [2, 3, 4], [1, 3, 6]
        ];
        const steps = [
            { round: 'init', dist: [0, Infinity, Infinity, Infinity], edge: null, caption: 'Start at node <code>0</code>. Negative edge <code>1 -> 2 (-3)</code> present.' },
            { round: '1', dist: [0, 4, 5, Infinity], edge: [0, 2], caption: 'Round 1: relax <code>0->1 (4)</code> and <code>0->2 (5)</code>.' },
            { round: '1', dist: [0, 4, 1, 10], edge: [1, 2], caption: 'Round 1: <code>1->2 (-3)</code> improves <code>dist[2]: 5 -> 1</code>.' },
            { round: '2', dist: [0, 4, 1, 5], edge: [2, 3], caption: 'Round 2: <code>2->3 (4)</code> improves <code>dist[3]: 10 -> 5</code>.' },
            { round: '3', dist: [0, 4, 1, 5], edge: null, caption: 'Round 3: no changes. Shortest distances locked.' },
            { round: 'check', dist: [0, 4, 1, 5], edge: null, caption: 'Extra pass relaxes nothing: no negative cycle reachable.' }
        ];
        return {
            title: 'Bellman-Ford Shortest Paths',
            steps,
            render(s, _m, uid) {
                const arrId = `${uid}-bf-arr`;
                const actId = `${uid}-bf-act`;
                return svgWrap(430, 216, `
                    <defs>
                        <marker id="${arrId}" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
                            <path d="M0,0 L7,3.5 L0,7 z" fill="var(--text-tertiary)"/>
                        </marker>
                        <marker id="${actId}" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
                            <path d="M0,0 L7,3.5 L0,7 z" fill="var(--text-primary)"/>
                        </marker>
                    </defs>
                    ${edges.map(([u, v, w]) => {
                        const [x1, y1] = pos[u], [x2, y2] = pos[v];
                        const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
                        const ux = dx / len, uy = dy / len;
                        const isAct = s.edge && s.edge[0] === u && s.edge[1] === v;
                        const mx = (x1 + x2) / 2 + (u === 1 && v === 2 ? 22 : 0);
                        const my = (y1 + y2) / 2 + (u === 1 && v === 2 ? 4 : -10);
                        return `
                            <line x1="${x1 + ux * 22}" y1="${y1 + uy * 22}" x2="${x2 - ux * 26}" y2="${y2 - uy * 26}" stroke="${isAct ? 'var(--text-primary)' : 'var(--border-color-hover)'}" stroke-width="${isAct ? 2.6 : 1.5}" marker-end="url(#${isAct ? actId : arrId})"/>
                            <text x="${mx}" y="${my}" text-anchor="middle" font-size="15" font-weight="${isAct || w < 0 ? 700 : 500}" fill="${isAct || w < 0 ? 'var(--text-primary)' : 'var(--text-secondary)'}">${w}</text>
                        `;
                    }).join('')}
                    ${pos.map(([x, y], i) => `
                        <circle cx="${x}" cy="${y}" r="20" fill="${i === 0 ? 'var(--text-primary)' : 'var(--bg-primary)'}" stroke="${i === 0 ? 'var(--text-primary)' : 'var(--border-color-hover)'}" stroke-width="1.6"/>
                        <text x="${x}" y="${y + 5}" text-anchor="middle" font-size="15" font-weight="600" fill="${i === 0 ? 'var(--bg-primary)' : 'var(--text-primary)'}">${i}</text>
                    `).join('')}
                `) + `
                    <div class="viz-array-wrap">
                        <div class="viz-idx-row"><span class="viz-row-label">node</span>${s.dist.map((_, i) => `<span class="viz-idx">${i}</span>`).join('')}</div>
                        <div class="viz-row">
                            <span class="viz-row-label">dist</span>
                            ${s.dist.map((d, i) => `<span class="viz-cell ${s.edge && s.edge[1] === i ? 'active' : 'range'}">${d === Infinity ? '∞' : d}</span>`).join('')}
                        </div>
                    </div>
                    <div class="viz-metrics">
                        <span class="viz-metric">round: <strong>${s.round}</strong></span>
                    </div>
                `;
            }
        };
    },

    /* 26. GRAPH TYPES */
    'graph-types'() {
        const pos = [[75, 108], [195, 48], [195, 168], [325, 108]];
        const modes = {
            undirected: {
                label: 'Undirected Graph',
                short: 'undirected',
                steps: [
                    { focus: 0, edges: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3]], caption: 'Node <code>0</code>: symmetric edges to 1 and 2 (<code>deg = 2</code>).' },
                    { focus: 1, edges: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3]], caption: 'Node <code>1</code>: edges to 0, 2, 3 (<code>deg = 3</code>).' },
                    { focus: 3, edges: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3]], caption: 'Handshaking lemma: sum of degrees equals <code>2 * |E| = 10</code>.' }
                ]
            },
            directed: {
                label: 'Directed Graph',
                short: 'directed',
                steps: [
                    { focus: 0, edges: [[0, 1], [0, 2], [1, 3], [2, 3]], caption: 'Node <code>0</code>: source with <code>in = 0</code>, <code>out = 2</code>.' },
                    { focus: 1, edges: [[0, 1], [0, 2], [1, 3], [2, 3]], caption: 'Node <code>1</code>: one-way arrows give <code>in = 1</code>, <code>out = 1</code>.' },
                    { focus: 3, edges: [[0, 1], [0, 2], [1, 3], [2, 3]], caption: 'Node <code>3</code>: sink with <code>in = 2</code>, <code>out = 0</code>. No cycles (DAG).' }
                ]
            },
            weighted: {
                label: 'Weighted Graph',
                short: 'weighted',
                steps: [
                    { focus: null, edges: [[0, 1, 5], [1, 3, 3], [0, 2, 2], [2, 3, 2]], path: [0, 1, 3], caption: 'Upper path <code>0-1-3</code> costs <code>5 + 3 = 8</code>.' },
                    { focus: null, edges: [[0, 1, 5], [1, 3, 3], [0, 2, 2], [2, 3, 2]], path: [0, 2, 3], caption: 'Lower path <code>0-2-3</code> costs <code>2 + 2 = 4</code> (cheaper).' }
                ]
            },
            cyclic: {
                label: 'Cyclic Graph',
                short: 'cyclic',
                steps: [
                    { focus: 1, edges: [[0, 1], [1, 2], [2, 3], [3, 1]], cycle: [[1, 2]], caption: 'Enter cycle at <code>1 -> 2</code>.' },
                    { focus: 2, edges: [[0, 1], [1, 2], [2, 3], [3, 1]], cycle: [[1, 2], [2, 3]], caption: 'Continue <code>2 -> 3</code>.' },
                    { focus: 3, edges: [[0, 1], [1, 2], [2, 3], [3, 1]], cycle: [[1, 2], [2, 3], [3, 1]], caption: 'Back-edge <code>3 -> 1</code> closes the cycle.' }
                ]
            }
        };
        return {
            title: 'Graph Types',
            defaultMode: 'undirected',
            modes,
            render(s, modeKey, uid) {
                const isDir = modeKey === 'directed' || modeKey === 'cyclic';
                const arrId = `${uid}-gt-arr`;
                const actId = `${uid}-gt-act`;
                return svgWrap(400, 216, `
                    ${isDir ? `
                    <defs>
                        <marker id="${arrId}" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
                            <path d="M0,0 L7,3.5 L0,7 z" fill="var(--text-tertiary)"/>
                        </marker>
                        <marker id="${actId}" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
                            <path d="M0,0 L7,3.5 L0,7 z" fill="var(--text-primary)"/>
                        </marker>
                    </defs>` : ''}
                    ${s.edges.map(e => {
                        const [u, v, w] = e;
                        const [x1, y1] = pos[u], [x2, y2] = pos[v];
                        const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
                        const ux = dx / len, uy = dy / len;
                        const inCycle = s.cycle && s.cycle.some(([a, b]) => a === u && b === v);
                        const inPath = s.path && s.path.includes(u) && s.path.includes(v);
                        const lit = inCycle || inPath || s.focus === u || (modeKey === 'undirected' && s.focus === v);
                        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - 8;
                        return `
                            <line x1="${isDir ? x1 + ux * 22 : x1}" y1="${isDir ? y1 + uy * 22 : y1}" x2="${isDir ? x2 - ux * 26 : x2}" y2="${isDir ? y2 - uy * 26 : y2}" stroke="${lit ? 'var(--text-primary)' : 'var(--border-color-hover)'}" stroke-width="${lit ? 2.6 : 1.5}" ${isDir ? `marker-end="url(#${lit ? actId : arrId})"` : ''}/>
                            ${w !== undefined ? `<text x="${mx}" y="${my}" text-anchor="middle" font-size="15" font-weight="${lit ? 700 : 500}" fill="${lit ? 'var(--text-primary)' : 'var(--text-secondary)'}">${w}</text>` : ''}
                        `;
                    }).join('')}
                    ${pos.map(([x, y], i) => {
                        const isFocus = s.focus === i || (s.path && s.path.includes(i));
                        return `
                            <circle cx="${x}" cy="${y}" r="20" fill="${isFocus ? 'var(--text-primary)' : 'var(--bg-primary)'}" stroke="${isFocus ? 'var(--text-primary)' : 'var(--border-color-hover)'}" stroke-width="${isFocus ? 2.2 : 1.5}"/>
                            <text x="${x}" y="${y + 5}" text-anchor="middle" font-size="15" font-weight="600" fill="${isFocus ? 'var(--bg-primary)' : 'var(--text-primary)'}">${i}</text>
                        `;
                    }).join('')}
                `);
            }
        };
    },

    /* 27. STACK, QUEUE, CIRCULAR QUEUE & DEQUE */
    'stack-queue'() {
        const modes = {
            stack: {
                label: 'Stack LIFO',
                short: 'stack',
                steps: [
                    { items: [], caption: 'Empty stack (LIFO: Last In, First Out).' },
                    { items: [10], caption: '<code>push(10)</code>' },
                    { items: [10, 20], caption: '<code>push(20)</code>' },
                    { items: [10, 20, 30], caption: '<code>push(30)</code> -> top is <code>30</code>.' },
                    { items: [10, 20], caption: '<code>pop()</code> removes <code>30</code>.' },
                    { items: [10, 20, 40], caption: '<code>push(40)</code> -> top is <code>40</code>.' }
                ]
            },
            queue: {
                label: 'Queue FIFO',
                short: 'queue',
                steps: [
                    { items: [], caption: 'Empty queue (FIFO: First In, First Out).' },
                    { items: [10], caption: '<code>enqueue(10)</code>' },
                    { items: [10, 20], caption: '<code>enqueue(20)</code>' },
                    { items: [10, 20, 30], caption: '<code>enqueue(30)</code> -> front is <code>10</code>.' },
                    { items: [20, 30], caption: '<code>dequeue()</code> removes <code>10</code>.' },
                    { items: [20, 30, 40], caption: '<code>enqueue(40)</code> at back.' }
                ]
            },
            circular: {
                label: 'Circular Queue',
                short: 'circular',
                steps: [
                    { buf: [null, null, null, null, null], head: 0, tail: 0, size: 0, caption: 'Ring buffer <code>cap = 5</code>, <code>head = 0, tail = 0</code>.' },
                    { buf: [10, 20, 30, null, null], head: 0, tail: 3, size: 3, caption: 'Enqueue <code>10, 20, 30</code> -> <code>tail = 3</code>.' },
                    { buf: [null, 20, 30, null, null], head: 1, tail: 3, size: 2, caption: 'Dequeue <code>10</code> -> <code>head = 1</code>.' },
                    { buf: [null, 20, 30, 40, 50], head: 1, tail: 0, size: 4, caption: 'Enqueue <code>40, 50</code> -> <code>tail = (3+2) % 5 = 0</code> (wraps).' },
                    { buf: [60, 20, 30, 40, 50], head: 1, tail: 1, size: 5, caption: 'Enqueue <code>60</code> at index <code>0</code>. Buffer full.' }
                ]
            },
            deque: {
                label: 'Deque',
                short: 'deque',
                steps: [
                    { items: [], caption: 'Empty double-ended queue (push/pop both ends).' },
                    { items: [10], caption: '<code>push_back(10)</code>' },
                    { items: [20, 10], caption: '<code>push_front(20)</code>' },
                    { items: [20, 10, 30], caption: '<code>push_back(30)</code>' },
                    { items: [10, 30], caption: '<code>pop_front()</code> removes <code>20</code>.' },
                    { items: [10], caption: '<code>pop_back()</code> removes <code>30</code>.' }
                ]
            }
        };
        return {
            title: 'Stack, Queue, Circular Queue, and Deque',
            defaultMode: 'stack',
            modes,
            render(s, modeKey) {
                if (modeKey === 'stack') {
                    return `
                        <div class="viz-mono-layout">
                            <div class="viz-stack-box">
                                <span class="viz-stack-title">stack</span>
                                <div class="viz-stack-well">
                                    ${s.items.length ? s.items.map((v, i) => `<div class="viz-stack-item ${i === s.items.length - 1 ? 'top' : ''}">${v}</div>`).join('') : '<div class="viz-stack-item empty">empty</div>'}
                                </div>
                            </div>
                        </div>
                    `;
                }
                if (modeKey === 'circular') {
                    return `
                        <div class="viz-array-wrap">
                            <div class="viz-idx-row">${s.buf.map((_, i) => `<span class="viz-idx">${i}</span>`).join('')}</div>
                            <div class="viz-row">
                                ${s.buf.map((v, i) => `<span class="viz-cell ${i === s.head && s.size > 0 ? 'active' : (v !== null ? 'range' : 'dim')}">${v === null ? '·' : v}</span>`).join('')}
                            </div>
                            <div class="viz-ptr-row">
                                ${s.buf.map((_, i) => {
                                    const tags = [];
                                    if (i === s.head) tags.push('H');
                                    if (i === s.tail) tags.push('T');
                                    return `<span class="viz-ptr">${tags.join('/')}</span>`;
                                }).join('')}
                            </div>
                        </div>
                        <div class="viz-metrics">
                            <span class="viz-metric">size: <strong>${s.size}/5</strong></span>
                            <span class="viz-metric">head: <strong>${s.head}</strong></span>
                            <span class="viz-metric">tail: <strong>${s.tail}</strong></span>
                        </div>
                    `;
                }
                return `
                    <div class="viz-deque-strip">
                        <span class="viz-deque-label">${modeKey}</span>
                        <span class="viz-dll-end">front</span>
                        ${s.items.length ? s.items.map((v, i) => `<span class="viz-deque-item ${i === 0 ? 'front' : ''}">${v}</span>`).join('<span class="viz-dll-arrow">→</span>') : '<span class="viz-deque-item">empty</span>'}
                        <span class="viz-dll-end">back</span>
                    </div>
                `;
            }
        };
    },

    /* 28. MATRIX OPS (Spiral & Rotate 90) */
    'matrix-ops'() {
        const base = [[1, 2, 3], [4, 5, 6], [7, 8, 9]];
        const spiralOrder = [[0,0],[0,1],[0,2],[1,2],[2,2],[2,1],[2,0],[1,0],[1,1]];
        const spiralSteps = [{ mat: base, cur: null, vis: [], out: [], caption: '3x3 matrix. Traverse right, down, left, up.' }];
        const vis = [];
        const out = [];
        spiralOrder.forEach(([r, c]) => {
            vis.push(`${r},${c}`);
            out.push(base[r][c]);
            spiralSteps.push({
                mat: base,
                cur: `${r},${c}`,
                vis: [...vis],
                out: [...out],
                caption: `Visit <code>(${r},${c}) = ${base[r][c]}</code>.`
            });
        });

        const rotateSteps = [
            { mat: [[1,2,3],[4,5,6],[7,8,9]], mark: [], caption: 'Start with 3x3 matrix. Step 1: transpose across main diagonal.' },
            { mat: [[1,4,3],[2,5,6],[7,8,9]], mark: ['0,1','1,0'], caption: 'Transpose swap <code>(0,1)</code> and <code>(1,0)</code>.' },
            { mat: [[1,4,7],[2,5,6],[3,8,9]], mark: ['0,2','2,0'], caption: 'Transpose swap <code>(0,2)</code> and <code>(2,0)</code>.' },
            { mat: [[1,4,7],[2,5,8],[3,6,9]], mark: ['1,2','2,1'], caption: 'Transpose swap <code>(1,2)</code> and <code>(2,1)</code>.' },
            { mat: [[7,4,1],[8,5,2],[9,6,3]], mark: ['0,0','0,2','1,0','1,2','2,0','2,2'], caption: 'Reverse every row: rotated 90 degrees clockwise.' }
        ];

        return {
            title: 'Matrix Operations',
            defaultMode: 'spiral',
            modes: {
                spiral: { label: 'Spiral Order', short: 'spiral', steps: spiralSteps },
                rotate: { label: 'Rotate 90', short: 'rotate', steps: rotateSteps }
            },
            render(s, modeKey) {
                return `
                    <div class="viz-matrix-grid">
                        ${s.mat.map((row, r) => row.map((v, c) => {
                            const key = `${r},${c}`;
                            let cls = '';
                            if (modeKey === 'spiral') {
                                if (s.cur === key) cls = 'active';
                                else if (s.vis.includes(key)) cls = 'range';
                            } else {
                                if (s.mark.includes(key)) cls = 'marked';
                            }
                            return `<div class="viz-matrix-cell ${cls}">${v}</div>`;
                        }).join('')).join('')}
                    </div>
                    ${modeKey === 'spiral' ? `
                    <div class="viz-metrics">
                        <span class="viz-metric">out: <strong>[${s.out.join(', ')}]</strong></span>
                    </div>` : ''}
                `;
            }
        };
    },

    /* 29. HASHING (Chaining & Linear Probing) */
    'hashing'() {
        const cap = 5;
        const chainKeys = [12, 7, 15, 22, 9, 10];
        const buckets = Array.from({ length: cap }, () => []);
        const chainSteps = [{ buckets: buckets.map(b => [...b]), actB: -1, actK: null, caption: 'Hash table size <code>5</code> with <code>h(k) = k % 5</code>.' }];
        chainKeys.forEach(k => {
            const b = k % cap;
            const col = buckets[b].length > 0;
            buckets[b].push(k);
            chainSteps.push({
                buckets: buckets.map(x => [...x]),
                actB: b,
                actK: k,
                caption: `Insert <code>${k}</code> -> bucket <code>${b}</code>${col ? ' (collision chained)' : ''}.`
            });
        });

        const probeKeys = [12, 7, 15, 22, 9];
        const slots = Array(cap).fill(null);
        const probeSteps = [{ slots: [...slots], act: -1, caption: 'Linear probing: <code>(k % 5 + i) % 5</code>.' }];
        probeKeys.forEach(k => {
            const start = k % cap;
            let idx = start;
            let probes = 0;
            while (slots[idx] !== null) {
                idx = (idx + 1) % cap;
                probes++;
            }
            slots[idx] = k;
            probeSteps.push({
                slots: [...slots],
                act: idx,
                caption: `Insert <code>${k}</code> (hash <code>${start}</code>) -> slot <code>${idx}</code>${probes ? ` after ${probes} probe${probes === 1 ? '' : 's'}` : ''}.`
            });
        });

        return {
            title: 'Hashing: Chaining and Linear Probing',
            defaultMode: 'chaining',
            modes: {
                chaining: { label: 'Chaining', short: 'chaining', steps: chainSteps },
                probing: { label: 'Linear Probing', short: 'probing', steps: probeSteps }
            },
            render(s, modeKey) {
                if (modeKey === 'probing') {
                    return `
                        <div class="viz-array-wrap">
                            <div class="viz-idx-row">${s.slots.map((_, i) => `<span class="viz-idx">${i}</span>`).join('')}</div>
                            <div class="viz-row">
                                ${s.slots.map((v, i) => `<span class="viz-cell ${s.act === i ? 'active' : (v !== null ? 'range' : 'dim')}">${v === null ? '·' : v}</span>`).join('')}
                            </div>
                        </div>
                    `;
                }
                return `
                    <div class="viz-hash-table">
                        ${s.buckets.map((chain, b) => `
                            <div class="viz-hash-row">
                                <span class="viz-hash-bucket ${s.actB === b ? 'active' : ''}">${b}</span>
                                <span class="viz-hash-chain">
                                    ${chain.length
                                        ? chain.map(k => `<span class="viz-hash-node ${s.actK === k ? 'active' : ''}">${k}</span>`).join('<span class="viz-dll-arrow">→</span>')
                                        : '<span class="viz-hash-empty">empty</span>'}
                                </span>
                            </div>
                        `).join('')}
                    </div>
                `;
            }
        };
    }
};
