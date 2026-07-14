// Tiny markdown -> HTML renderer, styled for the light theme.
// Supports: # headings, **bold**, *italic*, `code`, ```fenced blocks```,
// - / 1. lists, > blockquote, tables, --- rules, [links](url),
// and custom callouts:  :::tip / :::warn / :::say / :::avoid ... :::

function esc(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function inline(s) {
  // escape first, then apply inline formatting on the escaped text
  s = esc(s);
  s = s.replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 rounded bg-slate-100 text-indigo-700 text-[0.85em] font-mono">$1</code>');
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong class="font-semibold text-slate-800">$1</strong>');
  s = s.replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-indigo-600 hover:underline" target="_blank" rel="noopener">$1</a>');
  return s;
}


const DIAGRAMS = {
  "request-flow": `
    <svg viewBox="0 0 760 190" role="img" aria-label="Request flow through gateway, services and data systems" class="w-full h-auto">
      <defs><marker id="arrow-request" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="currentColor"/></marker></defs>
      <g class="text-slate-300" fill="none" stroke="currentColor" stroke-width="2" marker-end="url(#arrow-request)">
        <path class="sd-flow-line" d="M120 70 H225"/><path class="sd-flow-line" d="M335 70 H440"/><path class="sd-flow-line" d="M550 70 H660"/>
        <path class="sd-flow-line" d="M495 105 V150 H620"/>
      </g>
      <g font-family="ui-sans-serif,system-ui" font-size="13" text-anchor="middle">
        <g class="sd-node"><rect x="20" y="42" width="100" height="56" rx="12" fill="#eef2ff" stroke="#c7d2fe"/><text x="70" y="66" fill="#4338ca" font-weight="600">Client</text><text x="70" y="84" fill="#64748b">request</text></g>
        <g class="sd-node sd-delay-1"><rect x="225" y="42" width="110" height="56" rx="12" fill="#f8fafc" stroke="#cbd5e1"/><text x="280" y="66" fill="#334155" font-weight="600">Gateway</text><text x="280" y="84" fill="#64748b">auth · route</text></g>
        <g class="sd-node sd-delay-2"><rect x="440" y="42" width="110" height="56" rx="12" fill="#ecfdf5" stroke="#a7f3d0"/><text x="495" y="66" fill="#047857" font-weight="600">Service</text><text x="495" y="84" fill="#64748b">business logic</text></g>
        <g class="sd-node sd-delay-3"><rect x="660" y="42" width="80" height="56" rx="12" fill="#fff7ed" stroke="#fed7aa"/><text x="700" y="66" fill="#c2410c" font-weight="600">Model</text><text x="700" y="84" fill="#64748b">serve</text></g>
        <g class="sd-node sd-delay-3"><rect x="620" y="125" width="100" height="50" rx="12" fill="#f8fafc" stroke="#cbd5e1"/><text x="670" y="149" fill="#334155" font-weight="600">Data / Queue</text><text x="670" y="165" fill="#64748b">state · events</text></g>
      </g>
      <circle class="sd-packet" r="5" fill="#4f46e5"><animateMotion dur="3.6s" repeatCount="indefinite" path="M70 70 H280 H495 H700"/></circle>
    </svg>`,
  "lld": `
    <svg viewBox="0 0 760 210" role="img" aria-label="Low-level design layers and replaceable adapters" class="w-full h-auto">
      <defs><marker id="arrow-lld" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="currentColor"/></marker></defs>
      <g class="text-slate-300" fill="none" stroke="currentColor" stroke-width="2" marker-end="url(#arrow-lld)">
        <path class="sd-flow-line" d="M150 70 H245"/><path class="sd-flow-line" d="M365 70 H460"/><path class="sd-flow-line" d="M580 70 H660"/>
        <path class="sd-flow-line" d="M305 110 V165 H460"/><path class="sd-flow-line" d="M520 110 V165 H620"/>
      </g>
      <g font-family="ui-sans-serif,system-ui" font-size="13" text-anchor="middle">
        <g class="sd-node"><rect x="30" y="42" width="120" height="56" rx="12" fill="#eef2ff" stroke="#c7d2fe"/><text x="90" y="66" fill="#4338ca" font-weight="600">API / Handler</text><text x="90" y="84" fill="#64748b">validate input</text></g>
        <g class="sd-node sd-delay-1"><rect x="245" y="42" width="120" height="56" rx="12" fill="#ecfdf5" stroke="#a7f3d0"/><text x="305" y="66" fill="#047857" font-weight="600">Service</text><text x="305" y="84" fill="#64748b">use-case logic</text></g>
        <g class="sd-node sd-delay-2"><rect x="460" y="42" width="120" height="56" rx="12" fill="#f8fafc" stroke="#cbd5e1"/><text x="520" y="66" fill="#334155" font-weight="600">Interface</text><text x="520" y="84" fill="#64748b">stable contract</text></g>
        <g class="sd-node sd-delay-3"><rect x="660" y="42" width="80" height="56" rx="12" fill="#fff7ed" stroke="#fed7aa"/><text x="700" y="66" fill="#c2410c" font-weight="600">Adapter</text><text x="700" y="84" fill="#64748b">vendor</text></g>
        <g class="sd-node sd-delay-2"><rect x="460" y="140" width="120" height="50" rx="12" fill="#fdf2f8" stroke="#fbcfe8"/><text x="520" y="165" fill="#be185d" font-weight="600">Policy / Strategy</text><text x="520" y="181" fill="#64748b">change safely</text></g>
        <g class="sd-node sd-delay-3"><rect x="620" y="140" width="120" height="50" rx="12" fill="#f8fafc" stroke="#cbd5e1"/><text x="680" y="165" fill="#334155" font-weight="600">Repository</text><text x="680" y="181" fill="#64748b">persistence</text></g>
      </g>
    </svg>`,
  "rag": `
    <svg viewBox="0 0 800 250" role="img" aria-label="RAG ingestion and query flow" class="w-full h-auto">
      <defs><marker id="arrow-rag" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="currentColor"/></marker></defs>
      <g class="text-slate-300" fill="none" stroke="currentColor" stroke-width="2" marker-end="url(#arrow-rag)">
        <path class="sd-flow-line" d="M130 58 H230 H350 H475"/><path class="sd-flow-line" d="M130 180 H250 H350 V105 H475"/><path class="sd-flow-line" d="M575 82 H675"/>
      </g>
      <g font-family="ui-sans-serif,system-ui" font-size="13" text-anchor="middle">
        <text x="30" y="26" fill="#64748b" font-size="11" text-anchor="start" font-weight="600">OFFLINE INGESTION</text>
        <g class="sd-node"><rect x="30" y="35" width="100" height="46" rx="11" fill="#f8fafc" stroke="#cbd5e1"/><text x="80" y="63" fill="#334155" font-weight="600">Documents</text></g>
        <g class="sd-node sd-delay-1"><rect x="230" y="35" width="120" height="46" rx="11" fill="#eef2ff" stroke="#c7d2fe"/><text x="290" y="55" fill="#4338ca" font-weight="600">Parse + Chunk</text><text x="290" y="70" fill="#64748b">metadata · ACL</text></g>
        <g class="sd-node sd-delay-2"><rect x="475" y="35" width="100" height="70" rx="12" fill="#ecfdf5" stroke="#a7f3d0"/><text x="525" y="63" fill="#047857" font-weight="600">Indexes</text><text x="525" y="80" fill="#64748b">vector + keyword</text><text x="525" y="95" fill="#64748b">versioned</text></g>
        <text x="30" y="145" fill="#64748b" font-size="11" text-anchor="start" font-weight="600">QUERY PATH</text>
        <g class="sd-node"><rect x="30" y="157" width="100" height="46" rx="11" fill="#eef2ff" stroke="#c7d2fe"/><text x="80" y="185" fill="#4338ca" font-weight="600">Question</text></g>
        <g class="sd-node sd-delay-1"><rect x="250" y="157" width="100" height="46" rx="11" fill="#fff7ed" stroke="#fed7aa"/><text x="300" y="177" fill="#c2410c" font-weight="600">Retrieve</text><text x="300" y="192" fill="#64748b">filter · rerank</text></g>
        <g class="sd-node sd-delay-3"><rect x="675" y="48" width="100" height="70" rx="12" fill="#fdf2f8" stroke="#fbcfe8"/><text x="725" y="76" fill="#be185d" font-weight="600">LLM</text><text x="725" y="93" fill="#64748b">grounded answer</text><text x="725" y="108" fill="#64748b">+ citations</text></g>
      </g>
      <circle class="sd-packet" r="5" fill="#4f46e5"><animateMotion dur="4s" repeatCount="indefinite" path="M80 180 H300 H525 H725"/></circle>
    </svg>`,
  "agent-loop": `
    <svg viewBox="0 0 720 270" role="img" aria-label="Agent plan, policy, tool and observation loop" class="w-full h-auto">
      <defs><marker id="arrow-agent" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="currentColor"/></marker></defs>
      <g class="text-slate-300" fill="none" stroke="currentColor" stroke-width="2" marker-end="url(#arrow-agent)">
        <path class="sd-flow-line" d="M150 70 H285"/><path class="sd-flow-line" d="M405 70 H545"/><path class="sd-flow-line" d="M600 105 V185 H420"/><path class="sd-flow-line" d="M300 185 H145 V105"/>
      </g>
      <g font-family="ui-sans-serif,system-ui" font-size="13" text-anchor="middle">
        <g class="sd-node"><rect x="30" y="42" width="120" height="62" rx="13" fill="#eef2ff" stroke="#c7d2fe"/><text x="90" y="68" fill="#4338ca" font-weight="600">Plan</text><text x="90" y="87" fill="#64748b">next action</text></g>
        <g class="sd-node sd-delay-1"><rect x="285" y="42" width="120" height="62" rx="13" fill="#fff7ed" stroke="#fed7aa"/><text x="345" y="65" fill="#c2410c" font-weight="600">Policy</text><text x="345" y="83" fill="#64748b">validate · approve</text><text x="345" y="97" fill="#64748b">budget</text></g>
        <g class="sd-node sd-delay-2"><rect x="545" y="42" width="120" height="62" rx="13" fill="#ecfdf5" stroke="#a7f3d0"/><text x="605" y="68" fill="#047857" font-weight="600">Tool</text><text x="605" y="87" fill="#64748b">execute safely</text></g>
        <g class="sd-node sd-delay-3"><rect x="300" y="158" width="120" height="62" rx="13" fill="#fdf2f8" stroke="#fbcfe8"/><text x="360" y="184" fill="#be185d" font-weight="600">Observe</text><text x="360" y="203" fill="#64748b">result or error</text></g>
        <text x="360" y="254" fill="#64748b" font-size="12">stop on success, policy block, budget or human handoff</text>
      </g>
      <circle class="sd-packet" r="5" fill="#4f46e5"><animateMotion dur="4.4s" repeatCount="indefinite" path="M90 73 H345 H605 V189 H360 H90 V73"/></circle>
    </svg>`,
  "ml-lifecycle": `
    <svg viewBox="0 0 800 220" role="img" aria-label="Continuous ML lifecycle from data to monitoring and feedback" class="w-full h-auto">
      <defs><marker id="arrow-ml" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="currentColor"/></marker></defs>
      <g class="text-slate-300" fill="none" stroke="currentColor" stroke-width="2" marker-end="url(#arrow-ml)">
        <path class="sd-flow-line" d="M125 75 H210 H325 H440 H555 H670"/><path class="sd-flow-line" d="M720 110 V175 H75 V110"/>
      </g>
      <g font-family="ui-sans-serif,system-ui" font-size="12" text-anchor="middle">
        <g class="sd-node"><rect x="25" y="48" width="100" height="54" rx="12" fill="#f8fafc" stroke="#cbd5e1"/><text x="75" y="71" fill="#334155" font-weight="600">Data</text><text x="75" y="88" fill="#64748b">quality · labels</text></g>
        <g class="sd-node sd-delay-1"><rect x="210" y="48" width="115" height="54" rx="12" fill="#eef2ff" stroke="#c7d2fe"/><text x="267" y="71" fill="#4338ca" font-weight="600">Train</text><text x="267" y="88" fill="#64748b">features · model</text></g>
        <g class="sd-node sd-delay-2"><rect x="440" y="48" width="115" height="54" rx="12" fill="#fff7ed" stroke="#fed7aa"/><text x="497" y="71" fill="#c2410c" font-weight="600">Evaluate</text><text x="497" y="88" fill="#64748b">quality · risk</text></g>
        <g class="sd-node sd-delay-3"><rect x="670" y="48" width="105" height="54" rx="12" fill="#ecfdf5" stroke="#a7f3d0"/><text x="722" y="71" fill="#047857" font-weight="600">Serve</text><text x="722" y="88" fill="#64748b">canary · scale</text></g>
        <g class="sd-node sd-delay-2"><rect x="335" y="150" width="130" height="48" rx="12" fill="#fdf2f8" stroke="#fbcfe8"/><text x="400" y="171" fill="#be185d" font-weight="600">Monitor + Feedback</text><text x="400" y="188" fill="#64748b">drift · outcome · cost</text></g>
      </g>
      <circle class="sd-packet" r="5" fill="#4f46e5"><animateMotion dur="5s" repeatCount="indefinite" path="M75 75 H267 H497 H722 V175 H400 H75 V75"/></circle>
    </svg>`,
  "bank-ai": `
    <svg viewBox="0 0 800 220" role="img" aria-label="Bank AI control flow with policy, model, approval and audit" class="w-full h-auto">
      <defs><marker id="arrow-bank" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="currentColor"/></marker></defs>
      <g class="text-slate-300" fill="none" stroke="currentColor" stroke-width="2" marker-end="url(#arrow-bank)">
        <path class="sd-flow-line" d="M130 70 H225 H345 H465 H585 H680"/><path class="sd-flow-line" d="M525 105 V165 H665"/>
      </g>
      <g font-family="ui-sans-serif,system-ui" font-size="12" text-anchor="middle">
        <g class="sd-node"><rect x="25" y="45" width="105" height="52" rx="12" fill="#eef2ff" stroke="#c7d2fe"/><text x="77" y="68" fill="#4338ca" font-weight="600">Identity</text><text x="77" y="85" fill="#64748b">user · purpose</text></g>
        <g class="sd-node sd-delay-1"><rect x="225" y="45" width="120" height="52" rx="12" fill="#fff7ed" stroke="#fed7aa"/><text x="285" y="68" fill="#c2410c" font-weight="600">Policy Gate</text><text x="285" y="85" fill="#64748b">risk · access</text></g>
        <g class="sd-node sd-delay-2"><rect x="465" y="45" width="120" height="52" rx="12" fill="#ecfdf5" stroke="#a7f3d0"/><text x="525" y="68" fill="#047857" font-weight="600">AI / Model</text><text x="525" y="85" fill="#64748b">assist · propose</text></g>
        <g class="sd-node sd-delay-3"><rect x="680" y="45" width="95" height="52" rx="12" fill="#fdf2f8" stroke="#fbcfe8"/><text x="727" y="68" fill="#be185d" font-weight="600">Approval</text><text x="727" y="85" fill="#64748b">human / user</text></g>
        <g class="sd-node sd-delay-3"><rect x="665" y="140" width="110" height="52" rx="12" fill="#f8fafc" stroke="#cbd5e1"/><text x="720" y="164" fill="#334155" font-weight="600">Audit + Trace</text><text x="720" y="181" fill="#64748b">immutable record</text></g>
      </g>
      <circle class="sd-packet" r="5" fill="#4f46e5"><animateMotion dur="4.2s" repeatCount="indefinite" path="M77 71 H285 H525 H727"/></circle>
    </svg>`,
};

function renderDiagram(name) {
  const svg = DIAGRAMS[name];
  if (!svg) return "";
  return `<figure class="my-4 rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 overflow-hidden shadow-sm">${svg}</figure>`;
}

const CALLOUT = {
  tip: { cls: "border-indigo-200 bg-indigo-50/60", label: "💡 Interview tip", labelCls: "text-indigo-600" },
  warn: { cls: "border-amber-200 bg-amber-50/60", label: "⚠️ Common mistake", labelCls: "text-amber-700" },
  say: { cls: "border-emerald-200 bg-emerald-50/60", label: "✅ Say this", labelCls: "text-emerald-700" },
  avoid: { cls: "border-rose-200 bg-rose-50/60", label: "🚫 Avoid this", labelCls: "text-rose-700" },
  note: { cls: "border-slate-200 bg-slate-50", label: "📌 Note", labelCls: "text-slate-600" },
};

export function render(md) {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  let html = "";
  let i = 0;

  while (i < lines.length) {
    let line = lines[i];

    // fenced code block
    if (line.trim().startsWith("```")) {
      const lang = line.trim().slice(3).trim();
      const buf = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) buf.push(lines[i++]);
      i++;
      html += `<pre class="my-3 text-[13px] font-mono bg-slate-900 text-slate-100 rounded-xl p-4 overflow-x-auto"><code data-lang="${lang}">${esc(buf.join("\n"))}</code></pre>`;
      continue;
    }

    // built-in animated SVG diagram
    const diagram = line.match(/^:::diagram\s+([a-z-]+)\s*$/);
    if (diagram) {
      html += renderDiagram(diagram[1]);
      i++;
      continue;
    }

    // callout
    const co = line.match(/^:::(tip|warn|say|avoid|note)\s*$/);
    if (co) {
      const kind = CALLOUT[co[1]];
      const buf = [];
      i++;
      while (i < lines.length && lines[i].trim() !== ":::") buf.push(lines[i++]);
      i++;
      html += `<div class="my-3 rounded-xl border ${kind.cls} px-4 py-3">
        <div class="text-[11px] font-semibold uppercase tracking-wide ${kind.labelCls} mb-1">${kind.label}</div>
        <div class="text-sm text-slate-700 space-y-2">${render(buf.join("\n"))}</div></div>`;
      continue;
    }

    // table
    if (line.includes("|") && i + 1 < lines.length && /^\s*\|?[\s:|-]+\|?\s*$/.test(lines[i + 1]) && lines[i + 1].includes("-")) {
      const parseRow = (r) => r.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const headers = parseRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].includes("|")) rows.push(parseRow(lines[i++]));
      html += `<div class="my-3 overflow-x-auto"><table class="w-full text-sm border border-slate-200 rounded-lg overflow-hidden">
        <thead class="bg-slate-50"><tr>${headers.map((h) => `<th class="text-left font-semibold text-slate-600 px-3 py-2 border-b border-slate-200">${inline(h)}</th>`).join("")}</tr></thead>
        <tbody>${rows.map((r) => `<tr class="border-b border-slate-100 last:border-0">${r.map((c) => `<td class="px-3 py-2 align-top text-slate-700">${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody>
      </table></div>`;
      continue;
    }

    // headings
    const h = line.match(/^(#{1,4})\s+(.*)$/);
    if (h) {
      const lvl = h[1].length;
      const sizes = { 1: "text-xl font-semibold mt-2 mb-2", 2: "text-lg font-semibold mt-5 mb-2", 3: "text-[15px] font-semibold mt-4 mb-1.5 text-slate-800", 4: "text-sm font-semibold mt-3 mb-1 text-slate-600 uppercase tracking-wide" };
      html += `<h${lvl} class="${sizes[lvl]}">${inline(h[2])}</h${lvl}>`;
      i++;
      continue;
    }

    // horizontal rule
    if (/^---+$/.test(line.trim())) {
      html += `<hr class="my-4 border-slate-100" />`;
      i++;
      continue;
    }

    // blockquote
    if (line.startsWith(">")) {
      const buf = [];
      while (i < lines.length && lines[i].startsWith(">")) buf.push(lines[i++].replace(/^>\s?/, ""));
      html += `<blockquote class="my-3 border-l-4 border-indigo-200 pl-4 text-slate-600 italic">${inline(buf.join(" "))}</blockquote>`;
      continue;
    }

    // unordered list
    if (/^\s*[-*]\s+/.test(line)) {
      const buf = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) buf.push(lines[i++].replace(/^\s*[-*]\s+/, ""));
      html += `<ul class="my-2 space-y-1 list-disc pl-5 text-sm text-slate-700">${buf.map((b) => `<li>${inline(b)}</li>`).join("")}</ul>`;
      continue;
    }

    // ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const buf = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) buf.push(lines[i++].replace(/^\s*\d+\.\s+/, ""));
      html += `<ol class="my-2 space-y-1 list-decimal pl-5 text-sm text-slate-700">${buf.map((b) => `<li>${inline(b)}</li>`).join("")}</ol>`;
      continue;
    }

    // blank line
    if (line.trim() === "") {
      i++;
      continue;
    }

    // paragraph (gather until blank / block start)
    const buf = [line];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !/^(#{1,4}\s|>|\s*[-*]\s|\s*\d+\.\s|```|:::)/.test(lines[i])
    ) {
      buf.push(lines[i++]);
    }
    html += `<p class="my-2 text-sm text-slate-700 leading-relaxed">${inline(buf.join(" "))}</p>`;
  }

  return html;
}
