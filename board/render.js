// Shared LaTeX-shorthand renderer: used by the preview page (/) and the live page (/live.html).
// Convert simple text-mode LaTeX (\textbf, \textit, \emph, \section, \\ paragraph breaks) to HTML,
// leaving math untouched for MathJax.
function esc(s) { return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
// numpy-style matrices inside math:  [[1,1,k],[3,4,2]]  ->  pmatrix
//   det[[...]] -> vmatrix (determinant bars),  bmat[[...]] -> bmatrix [ ],  vec[[...]] -> pmatrix
function splitTop(s) {            // split on commas that are not inside {...}
  const parts = []; let depth = 0, cur = '';
  for (const ch of s) {
    if (ch === '{') depth++; else if (ch === '}') depth--;
    if (ch === ',' && depth === 0) { parts.push(cur.trim()); cur = ''; } else cur += ch;
  }
  parts.push(cur.trim()); return parts;
}
function matrices(m) {
  return m.replace(/(det|bmat|vec)?\[\s*(\[[^\[\]]*\](?:\s*,\s*\[[^\[\]]*\])*)\s*\]/g, (all, kind, body) => {
    const rows = [...body.matchAll(/\[([^\[\]]*)\]/g)].map(r => splitTop(r[1]).join(' & '));
    const env = kind === 'det' ? 'vmatrix' : kind === 'bmat' ? 'bmatrix' : 'pmatrix';
    return `\\begin{${env}} ${rows.join(' \\\\ ')} \\end{${env}}`;
  });
}
// ---- shorthand blocks: a line that is just  sys / align / cases  starts a block that runs to the next blank line ----
const REL_START = /^(=(?!>)|<=|>=|<(?!=)|>(?!=)|!=)/;
function blocks(t) {
  const L = t.split('\n'), out = [];
  for (let i = 0; i < L.length; i++) {
    // headers:  "cases"   "cases f(x) ="   "f(x) = cases"   (same for sys / align)
    let h = L[i].trim().match(/^(sys|align|cases):?\s*(.*=)?$/), kind, prefix = '';
    if (h) { kind = h[1]; prefix = h[2] || ''; }
    else if ((h = L[i].trim().match(/^(.*=)\s*(sys|align|cases):?$/))) { kind = h[2]; prefix = h[1]; }
    if (!h) { out.push(L[i]); continue; }
    const lines = [];
    while (i + 1 < L.length && L[i + 1].trim()) lines.push(L[++i].trim());
    if (!lines.length) { out.push(L[i]); continue; }
    let tex;
    if (kind === 'sys') {
      tex = `\\left\\{\\begin{array}{l} ${lines.join(' \\\\ ')} \\end{array}\\right.`;
    } else if (kind === 'cases') {
      const rows = lines.map(l => {
        const m = l.match(/^(.*?)\s+if\s+(.*)$/);
        if (m) return `${m[1]} & \\text{if } ${m[2]}`;
        const o = l.match(/^(.*?)\s+otherwise$/);
        return o ? `${o[1]} & \\text{otherwise}` : l;
      });
      tex = `\\begin{cases} ${rows.join(' \\\\ ')} \\end{cases}`;
    } else {   // align: "=" at the start of a line continues the chain; otherwise align on the first "="
      const rows = lines.map(l => {
        if (l.includes('&')) return l;
        if (REL_START.test(l)) return '&' + l;
        return l.replace(/(?<![<>!:=])=(?![>=])/, '&=');
      });
      tex = `\\begin{align*} ${rows.join(' \\\\ ')} \\end{align*}`;
    }
    out.push(`\\[ ${prefix ? prefix + ' ' : ''}${tex} \\]`);
  }
  return out.join('\n');
}
// ---- shorthand inside math ----
function shorthand(m) {
  m = m
    .replace(/(?<![\\A-Za-z])(RR|NN|ZZ|QQ|CC)(?![A-Za-z])/g, (_, s) => `\\mathbb{${s[0]}}`)
    .replace(/<->/g, ' \\leftrightarrow ').replace(/<=>/g, ' \\iff ').replace(/=>/g, ' \\implies ')
    .replace(/->/g, ' \\to ').replace(/<=/g, ' \\le ').replace(/>=/g, ' \\ge ').replace(/!=/g, ' \\ne ')
    .replace(/sqrt\(([^()]*)\)/g, '\\sqrt{$1}')
    .replace(/(?<![\\A-Za-z])(sin|cos|tan|cot|sec|csc|sinh|cosh|tanh|arcsin|arccos|arctan|log|ln|exp|det|lim|max|min|gcd|dim|ker)(?![A-Za-z])/g, '\\$1');
  // fractions: a/b, 1/2, x^2/y, (a+b)/(c), (a+b)/2, 1/(x+1), \alpha/2 ...  (works inside $...$ or \[...\])
  const OP = String.raw`(?:\((?:[^()]|\([^()]*\))*\)|\\[A-Za-z]+(?:\{[^{}]*\})*|[A-Za-z0-9]+(?:\.[0-9]+)?(?:[\^_](?:\{[^{}]*\}|[A-Za-z0-9]+))*)`;
  const FR = new RegExp(`(${OP})/(?!/)(${OP})`, 'g');
  const strip = x => x.startsWith('(') && x.endsWith(')') ? x.slice(1, -1) : x;
  let prev;
  do { prev = m; m = m.replace(FR, (_, a, b) => `\\frac{${strip(a)}}{${strip(b)}}`); } while (m !== prev);
  return m;
}
// \begin{enumerate}/\begin{itemize} + \item are not MathJax environments: turn them into plain numbered / bulleted lines.
function lists(t) {
  const st = [], fmt = {};
  const roman = n => { let r = '', v = [[10,'x'],[9,'ix'],[5,'v'],[4,'iv'],[1,'i']]; for (const [k, c] of v) while (n >= k) { r += c; n -= k; } return r; };
  const count = (kind, n) => kind === 'Alph' ? String.fromCharCode(64 + ((n - 1) % 26) + 1) : kind === 'alph' ? String.fromCharCode(96 + ((n - 1) % 26) + 1) : kind === 'Roman' ? roman(n).toUpperCase() : kind === 'roman' ? roman(n) : String(n);
  // \renewcommand{\labelenumii}{(\Alph{enumii})} sets how that depth is numbered; the command itself is not shown
  t = t.replace(/\\renewcommand\{\\labelenum(i{1,3})\}\{((?:[^{}]|\{[^{}]*\})*)\}[ \t]*\n?/g, (m, d, f) => { fmt[d.length] = f; return ''; });
  t = t.replace(/\\(?:noindent|hspace\*?\{[^{}]*\})[ \t]*/g, '');
  t = t.replace(/\s*\\(begin|end)\{(?:enumerate|itemize)\}(?:\[[^\]]*\])?|\s*\\item(\[[^\]]*\])?/g, (m, be, lab) => {
    if (be === 'begin') { st.push({ ul: /itemize/.test(m), n: 0 }); return '\n'; }
    if (be === 'end') { st.pop(); return st.length ? '' : '\n'; }
    const top = st[st.length - 1]; if (!top) return m;
    top.n++;
    const d = st.length;
    let mark;
    if (lab) mark = lab.slice(1, -1);
    else if (top.ul) mark = '•';
    else if (fmt[d]) mark = fmt[d].replace(/\\(Alph|alph|Roman|roman|arabic)\{enum[i]+\}/g, (_, k) => count(k, top.n));
    else mark = d === 1 ? top.n + '.' : '(' + count('alph', top.n) + ')';
    return '\n' + '    '.repeat(d - 1) + mark + ' ';
  });
  return t.replace(/\\(?:begin|end)\{(?:center|table)\}/g, '').replace(/\\includegraphics(?:\[[^\]]*\])?\{([^{}]*)\}/g, '[figure $1]');
}
function toHTML(t) {
  t = lists(t);
  t = blocks(t);
  const math = [];
  // protect math so escaping/text commands don't touch it
  t = t.replace(/\\begin\{([a-z*]+)\}[\s\S]*?\\end\{\1\}|\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|\$(?:\\.|[^$\\])+\$/g,
    m => { math.push(shorthand(matrices(m))); return `\u0000${math.length-1}\u0000`; });
  // matrices typed in plain text (outside $...$): "M = [[1,2],[3,4]]" becomes math automatically.
  // a line that is only the matrix is shown as a display equation, otherwise it is inline.
  const MAT = String.raw`(?:[A-Za-z](?:_\{?\w+\}?)?\s*=\s*)?(?:det|bmat|vec)?\[\s*\[[^\[\]]*\](?:\s*,\s*\[[^\[\]]*\])*\s*\]`;
  const stash = (tex, display) => { math.push(display ? `\\[ ${tex} \\]` : `$${tex}$`); return `\u0000${math.length - 1}\u0000`; };
  // lines that look like pure math need no $ $: "x + y = 2", "I^2 = 1/2 + sqrt(2)", "\int_0^1 x dx = 1/2".
  // A line counts as prose (left alone) if it has a real word. Start a line with " to force text.
  const FUN = new Set(['sin','cos','tan','cot','sec','csc','log','ln','exp','det','lim','max','min','sup','inf','gcd','lcm','mod','ker','dim','rank','tr','arg','sqrt','sinh','cosh','tanh','arcsin','arccos','arctan','Var','Cov','Pr','Re','Im','rref','det']);
  const STOP = new Set(['so','is','of','to','in','if','by','or','an','as','at','be','we','it','no','on','do','he','me','my','up','us','am','are','and','the','for','not','but','let','set','all','any','has','one','two']);
  t = t.split('\n').map(line => {
    const s = line.trim();
    if (!s) return line;
    if (s.startsWith('"')) return line.replace('"', '');
    if (/^(#|\*\*)|\\(textbf|textit|emph|section|subsection|underline|text|begin|end)\b|\u0000/.test(s)) return line;
    if (!/[=<>^_+\/]|->|!=|\\[A-Za-z]/.test(s)) return line;
    const words = s.replace(/\\[A-Za-z]+/g, ' ').match(/[A-Za-z]{2,}/g) || [];
    if (words.some(w => !FUN.has(w) && (w.length >= 3 || STOP.has(w.toLowerCase())))) return line;
    return stash(shorthand(matrices(s)), true);
  }).join('\n');
  t = t.replace(new RegExp(`^[ \\t]*(${MAT})[ \\t]*$`, 'gm'), (_, m) => stash(shorthand(matrices(m)), true))
       .replace(new RegExp(MAT, 'g'), m => stash(shorthand(matrices(m)), false));
  t = esc(t)
    .replace(/\\textbf\{([^{}]*)\}/g, '<b>$1</b>')
    .replace(/\\(?:textit|emph)\{([^{}]*)\}/g, '<i>$1</i>')
    .replace(/\\underline\{([^{}]*)\}/g, '<u>$1</u>')
    .replace(/\\section\*?\{([^{}]*)\}/g, '<h2>$1</h2>')
    .replace(/\\subsection\*?\{([^{}]*)\}/g, '<h3>$1</h3>')
    .replace(/^### (.*)$/gm, '<h3>$1</h3>').replace(/^## (.*)$/gm, '<h3>$1</h3>').replace(/^# (.*)$/gm, '<h2>$1</h2>')
    .replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>')
    .replace(/(?<![\w*])\*([^*\n]+)\*(?![\w*])/g, '<i>$1</i>')
    .replace(/^(Claim|Theorem|Lemma|Problem|Solution|Proof|Answer|Remark|Note|Example)([.:])/gm, '<b>$1$2</b>')
    .replace(/^(QED|∎)[ \t]*$/gm, '<div style="text-align:right">∎</div>');
  t = t.replace(/\u0000(\d+)\u0000/g, (_, i) => esc(math[i]));
  return t;
}


// The live file decides how it is shown: .py/.js/... as highlighted code, anything else as LaTeX.
const CODE_LANG = { py: 'python', js: 'javascript', ts: 'typescript', c: 'c', cpp: 'cpp', java: 'java', rs: 'rust', go: 'go', sh: 'bash', r: 'r', jl: 'julia', sql: 'sql', json: 'json', html: 'xml', css: 'css' };
function liveHTML(text, file) {
  const lang = CODE_LANG[(file || '').split('.').pop().toLowerCase()];
  if (!lang) return toHTML(text);
  let body;
  try { body = window.hljs ? window.hljs.highlight(text, { language: lang }).value : esc(text); } catch (e) { body = esc(text); }
  return '<pre class="code"><code>' + body + '</code></pre>';
}
