import { escapeHtml, slugify } from './utils.js?v=5.1';
import { appState } from './state.js?v=5.1';

function sanitizeLatex(latex) {
    if (!latex) return '';
    return latex.replace(/\\text\{([^}]+)\}/g, (m, content) => {
        let clean = content.replace(/(?<!\\)_/g, '\\_');
        clean = clean.replace(/(?<!\\)\^/g, '\\textasciicircum{}');
        return '\\text{' + clean + '}';
    });
}

export function initMarkdownRenderer() {
    if (typeof marked === 'undefined') return;

    const renderer = new marked.Renderer();

    renderer.blockquote = function (token) {
        const text = typeof token === 'object' ? this.parser.parse(token.tokens) : token;
        const match = text.match(/\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]/i);
        if (match) {
            const type = match[1].toUpperCase();
            const body = text.replace(/\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]/i, '').trim();
            const titles = {
                NOTE: 'Note',
                TIP: 'Tip',
                IMPORTANT: 'Important',
                WARNING: 'Warning',
                CAUTION: 'Caution'
            };
            return `<div class="alert-box alert-${type.toLowerCase()}">
                <div class="alert-header">${titles[type] || 'Note'}</div>
                ${body}
            </div>`;
        }
        return `<blockquote>${text}</blockquote>`;
    };

    renderer.code = function (codeObj) {
        const text = typeof codeObj === 'object' ? codeObj.text : codeObj;
        const rawLang = typeof codeObj === 'object' ? (codeObj.lang || '') : '';
        const lang = rawLang.trim().toLowerCase();
        const escaped = escapeHtml(text);
        if (!lang) {
            return `<pre><code>${escaped}</code></pre>`;
        }
        return `<pre><code class="language-${escapeHtml(lang)}">${escaped}</code></pre>`;
    };

    const mathExtension = {
        extensions: [
            {
                name: 'mathBlock',
                level: 'block',
                start(src) {
                    return src.indexOf('$$');
                },
                tokenizer(src) {
                    const match = /^(?: {0,3})\$\$([\s\S]+?)\$\$(?:[ \t\r]*(?:\n|$))/.exec(src);
                    if (match) {
                        return {
                            type: 'mathBlock',
                            raw: match[0],
                            text: match[1].trim()
                        };
                    }
                },
                renderer(token) {
                    if (typeof katex === 'undefined') {
                        return `<pre class="katex-raw">$$\n${escapeHtml(token.text)}\n$$</pre>\n`;
                    }
                    const cleanText = sanitizeLatex(token.text);
                    try {
                        return katex.renderToString(cleanText, {
                            displayMode: true,
                            output: 'htmlAndMathml',
                            throwOnError: false
                        }) + '\n';
                    } catch (e) {
                        return `<pre class="katex-raw">$$\n${escapeHtml(token.text)}\n$$</pre>\n`;
                    }
                }
            },
            {
                name: 'mathInline',
                level: 'inline',
                start(src) {
                    return src.indexOf('$');
                },
                tokenizer(src) {
                    const match = /^\$([^\s\$](?:[^\$\r\n]*?[^\s\$])?)\$/.exec(src);
                    if (match) {
                        return {
                            type: 'mathInline',
                            raw: match[0],
                            text: match[1].trim()
                        };
                    }
                },
                renderer(token) {
                    if (typeof katex === 'undefined') {
                        return `$${escapeHtml(token.text)}$`;
                    }
                    const cleanText = sanitizeLatex(token.text);
                    try {
                        return katex.renderToString(cleanText, {
                            displayMode: false,
                            output: 'htmlAndMathml',
                            throwOnError: false
                        });
                    } catch (e) {
                        return `$${escapeHtml(token.text)}$`;
                    }
                }
            }
        ]
    };

    marked.use({ renderer }, mathExtension);
}

export function wrapTables(container) {
    if (!container) return;
    container.querySelectorAll('table').forEach(t => {
        if (t.parentElement?.classList.contains('table-scroll-wrap')) return;
        const w = document.createElement('div');
        w.className = 'table-scroll-wrap';
        t.parentNode.insertBefore(w, t);
        w.appendChild(t);
    });
}

export function wrapDiagrams(container) {
    if (!container) return;
    container.querySelectorAll('figure.diagram-figure > svg, svg.diagram-svg').forEach(svg => {
        if (!svg.classList.contains('diagram-svg')) {
            svg.classList.add('diagram-svg');
        }
        const vb = svg.getAttribute('viewBox');
        if (vb) {
            const parts = vb.trim().split(/[\s,]+/);
            const vbW = parseFloat(parts[2]);
            const vbH = parseFloat(parts[3]);
            const curW = (svg.getAttribute('width') || '').trim();
            const curH = (svg.getAttribute('height') || '').trim();
            if (vbW > 0 && (!curW || curW.includes('%'))) {
                svg.setAttribute('width', String(vbW));
            }
            if (vbH > 0 && (!curH || curH.includes('%'))) {
                svg.setAttribute('height', String(vbH));
            }
        }
        if (svg.parentElement?.classList.contains('diagram-scroll')) return;
        const scrollWrap = document.createElement('div');
        scrollWrap.className = 'diagram-scroll';
        svg.parentNode.insertBefore(scrollWrap, svg);
        scrollWrap.appendChild(svg);
    });
}

export function enhanceLeetCodeLinks(filepath = '', targetContainer = null) {
    const container = targetContainer || document.getElementById('markdown-container');
    if (!container) return;

    const problems = appState.problems || [];
    const sorted = [...problems].sort((a, b) => b.name.length - a.name.length);
    const isProblemFile = filepath.includes('problems/') || filepath.includes('solutions/');

    container.querySelectorAll('a').forEach(link => {
        if (
            link.classList.contains('lc-problem-capsule') ||
            link.closest('.lc-problem-capsule') ||
            link.closest('.alert-box') ||
            link.closest('blockquote') ||
            link.closest('td') ||
            link.closest('th')
        ) return;

        const href = link.getAttribute('href') || '';
        if (
            href.startsWith('#') ||
            href.includes('chapters/') ||
            href.includes('chapter-') ||
            href.includes('index.md') ||
            href.includes('cheatsheet.md')
        ) return;

        const text = link.innerText.trim();
        let prob = null;

        const lcMatch = text.match(/LC\s*#?(\d+)/i) || href.match(/lc-?0*(\d+)\.md/i);
        if (lcMatch) prob = problems.find(p => String(p.id) === parseInt(lcMatch[1], 10).toString());

        if (!prob) {
            const lower = text.toLowerCase();
            prob = sorted.find(p => p.name.toLowerCase() === lower) || sorted.find(p => lower.startsWith(p.name.toLowerCase()));
        }

        if (!prob && href.includes('leetcode.com/problems/')) {
            const m = href.match(/problems\/([^\/\?#]+)/i);
            if (m) {
                const slug = m[1].toLowerCase();
                prob = sorted.find(p => {
                    const pSlugMatch = p.leetcode.match(/problems\/([^\/\?#]+)/i);
                    const pSlug = pSlugMatch ? pSlugMatch[1].toLowerCase() : '';
                    const nameSlug = slugify(p.name);
                    return slug === pSlug || slug === nameSlug;
                });
            }
        }

        if (!prob) return;

        const capsule = document.createElement('a');
        capsule.className = 'lc-problem-capsule';

        if (isProblemFile) {
            capsule.href = prob.leetcode || href;
            capsule.target = '_blank';
            capsule.rel = 'noopener noreferrer';
        } else {
            capsule.href = prob.markdown ? `#note-${prob.markdown.replace(/^(notes|docs)\//, '')}` : `#problem-${prob.id}`;
        }

        capsule.innerHTML = `
            <div class="lc-capsule-left">
                <span class="lc-icon" aria-hidden="true"></span>
                <span>${prob.id}. ${escapeHtml(prob.name)}</span>
            </div>
            <div class="lc-capsule-right">
                <span class="lc-diff ${prob.difficulty.toLowerCase()}">${prob.difficulty}</span>
            </div>`;

        link.replaceWith(capsule);
    });
}
