'use client';

import { Download as DownloadIcon } from 'lucide-react';
import { useState } from 'react';
import { Section } from '@/lib/hooks/useChat';

interface DownloadProps {
  initialMessage: string;
  section?: Section;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function inlineFormat(text: string): string {
  let result = escapeHtml(text);
  result = result.replace(/`([^`]+)`/g, '<code class="ic">$1</code>');
  result = result.replace(/\*\*\*(.+?)\*\*\*/g, '<b><i>$1</i></b>');
  result = result.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  result = result.replace(/\*(.+?)\*/g, '<i>$1</i>');
  result = result.replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>');
  return result;
}

function markdownToHTML(md: string, title?: string): string {
  const lines = md.split('\n');
  const html: string[] = [];
  let inCode = false;
  let codeLang = '';
  let codeBuf: string[] = [];
  let inUl = false;
  let inOl = false;
  let inTable = false;

  const closeList = () => {
    if (inUl) { html.push('</div>'); inUl = false; }
    if (inOl) { html.push('</div>'); inOl = false; }
    if (inTable) { html.push('</tbody></table></div>'); inTable = false; }
  };

  html.push(`
    <div class="brand">
      <span class="brand-text">vane</span>
    </div>
  `);

  if (title && title.trim()) {
    html.push(`<div class="doc-title">${escapeHtml(title.trim())}</div>`);
    html.push(`<div class="title-divider"></div>`);
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.trim().startsWith('```')) {
      if (inCode) {
        html.push(`<div class="codeblock"><div class="code-lang">${escapeHtml(codeLang)}</div><pre>${escapeHtml(codeBuf.join('\n'))}</pre></div>`);
        codeBuf = []; codeLang = ''; inCode = false;
      } else {
        closeList();
        codeLang = line.trim().replace('```', '').trim();
        inCode = true;
      }
      continue;
    }
    if (inCode) { codeBuf.push(line); continue; }

    if (line.trim() === '') { closeList(); html.push('<div class="spacer"></div>'); continue; }
    if (/^(\*\*\*|---|___)\s*$/.test(line.trim())) { closeList(); html.push('<hr/>'); continue; }

    const h4 = line.match(/^####\s+(.*)/);
    if (h4) { closeList(); html.push(`<div class="h4">${inlineFormat(h4[1])}</div>`); continue; }
    const h3 = line.match(/^###\s+(.*)/);
    if (h3) { closeList(); html.push(`<div class="h3">${inlineFormat(h3[1])}</div>`); continue; }
    const h2 = line.match(/^##\s+(.*)/);
    if (h2) { closeList(); html.push(`<div class="h2">${inlineFormat(h2[1])}</div>`); continue; }
    const h1 = line.match(/^#\s+(.*)/);
    if (h1) { closeList(); html.push(`<div class="h1">${inlineFormat(h1[1])}</div>`); continue; }

    const ulMatch = line.match(/^(\s*)[-*+]\s+(.*)/);
    if (ulMatch) {
      if (inOl) { html.push('</div>'); inOl = false; }
      if (!inUl) { html.push('<div class="ul-list">'); inUl = true; }
      const depth = Math.floor(ulMatch[1].length / 2);
      html.push(`<div class="li-row" style="padding-left:${depth * 18}px"><span class="bullet">•</span><span class="li-text">${inlineFormat(ulMatch[2])}</span></div>`);
      continue;
    }

    const olMatch = line.match(/^(\s*)(\d+)\.\s+(.*)/);
    if (olMatch) {
      if (inUl) { html.push('</div>'); inUl = false; }
      if (!inOl) { html.push('<div class="ol-list">'); inOl = true; }
      const depth = Math.floor(olMatch[1].length / 2);
      html.push(`<div class="li-row" style="padding-left:${depth * 18}px"><span class="ol-num">${olMatch[2]}.</span><span class="li-text">${inlineFormat(olMatch[3])}</span></div>`);
      continue;
    }

    const bqMatch = line.match(/^>\s+(.*)/);
    if (bqMatch) { closeList(); html.push(`<div class="blockquote">${inlineFormat(bqMatch[1])}</div>`); continue; }

    if (line.trim().startsWith('|') || (line.includes('|') && !inCode && !inUl && !inOl && !line.startsWith('>'))) {
      const cells = line.split('|').filter((_, idx, arr) => {
        if (idx === 0 && line.trim().startsWith('|')) return false;
        if (idx === arr.length - 1 && line.trim().endsWith('|')) return false;
        return true;
      });
      const isSeparator = cells.every(c => /^[-: ]+$/.test(c.trim()));

      if (!inTable) {
        if (isSeparator) continue;
        closeList();
        html.push('<div class="table-container"><table><thead><tr>');
        cells.forEach(c => html.push(`<th>${inlineFormat(c.trim())}</th>`));
        html.push('</tr></thead><tbody>');
        inTable = true;
        continue;
      } else {
        if (isSeparator) continue;
        html.push('<tr>');
        cells.forEach(c => html.push(`<td>${inlineFormat(c.trim())}</td>`));
        html.push('</tr>');
        continue;
      }
    }

    closeList();
    html.push(`<div class="para">${inlineFormat(line)}</div>`);
  }

  closeList();
  if (inCode && codeBuf.length > 0) {
    html.push(`<div class="codeblock"><div class="code-lang">${escapeHtml(codeLang)}</div><pre>${escapeHtml(codeBuf.join('\n'))}</pre></div>`);
  }

  return html.join('\n');
}

function findSafeCut(ctx: CanvasRenderingContext2D, canvasWidth: number, targetY: number, minY: number): number {
  const scanRange = Math.min(targetY - minY, 250);
  for (let y = targetY; y >= targetY - scanRange; y--) {
    const row = ctx.getImageData(0, y, canvasWidth, 1).data;
    let isWhite = true;
    for (let x = 0; x < canvasWidth * 4; x += 16) {
      if (row[x] < 245 || row[x + 1] < 245 || row[x + 2] < 245) { isWhite = false; break; }
    }
    if (isWhite) return y;
  }
  return targetY;
}

// ─────────────────────────────────────────────────────────────────────────────
// CSS variables and custom typography logic matching the request.
// ─────────────────────────────────────────────────────────────────────────────
const FONT = `"EditorialToday", sans-serif`;
const EDITORIAL_FONT = `"EditorialToday", serif`;

const PDF_STYLES = `
  @font-face {
    font-family: 'EditorialToday';
    src: url('/fonts/EditorialToday-Regular.ttf') format('truetype');
    font-weight: normal;
    font-style: normal;
  }

  * { margin: 0; padding: 0; box-sizing: border-box; }

  #pdf-box,
  #pdf-box * {
    overflow-wrap: break-word;
    word-wrap: break-word;
    word-break: break-word;
  }

  #pdf-box {
    --font-sans-drkm: 1;
    --font-slnt: 0;
    font-family: ${FONT};
    font-variation-settings: "DRKM" var(--font-sans-drkm), "slnt" var(--font-slnt) 0;
    font-size: 16px;
    line-height: 1.6;
    color: #1e293b;
    -webkit-font-smoothing: antialiased;
    background: #ffffff;
  }

  /* ── Brand ───────────────────────────────────────────────────── */
  .brand {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 32px;
  }
  .brand-text {
    font-family: ${FONT};
    font-size: 34px;
    font-weight: 500;
    color: #1a1a2e;
    letter-spacing: -0.3px;
  }

  /* ── Title ───────────────────────────────────────────────────── */
  .doc-title {
    font-family: ${FONT};
    font-size: 26px;
    font-weight: 600;
    color: #0f172a;
    line-height: 1.28;
    margin-bottom: 8px;
  }
  .title-divider {
    height: 1px;
    background: #e2e8f0;
    margin-bottom: 22px;
    margin-top: 2px;
  }
  .spacer { height: 5px; }

  /* ── Headings ────────────────────────────────────────────────── */
  .h1 {
    font-family: ${EDITORIAL_FONT};
    font-size: 28px;
    font-weight: 700;
    color: #0f172a;
    margin-top: 24px;
    margin-bottom: 8px;
    line-height: 1.4;
  }
  .h2 {
    font-family: ${EDITORIAL_FONT};
    font-size: 22px;
    font-weight: 700;
    color: #0f172a;
    margin-top: 20px;
    margin-bottom: 6px;
    line-height: 1.5;
  }
  .h3 {
    font-family: ${EDITORIAL_FONT};
    font-size: 18px;
    font-weight: 600;
    color: #1e293b;
    margin-top: 16px;
    margin-bottom: 4px;
    line-height: 1.5;
  }
  .h4 {
    font-family: ${EDITORIAL_FONT};
    font-size: 16px;
    font-weight: 600;
    color: #334155;
    margin-top: 14px;
    margin-bottom: 3px;
    line-height: 1.5;
  }

  /* ── Paragraph ───────────────────────────────────────────────── */
  .para {
    font-family: ${FONT};
    font-size: 16px;
    line-height: 1.7;
    color: #334155;
    margin-bottom: 12px;
  }
  b, strong { font-weight: 500; color: #0f172a; }
  i, em     { font-style: italic; }
  a         { color: #2563eb; text-decoration: underline; }

  /* ── Tables ──────────────────────────────────────────────────── */
  .table-container {
    width: 100%;
    margin: 16px 0;
    border-radius: 8px;
    border: 1px solid #e2e8f0;
    background-color: #f8fafc;
    overflow: hidden;
  }
  table {
    width: 100%;
    border-collapse: separate;
    border-spacing: 0;
    font-size: 14px;
    font-family: ${FONT};
  }
  th {
    text-align: left;
    padding: 10px 14px;
    background-color: #f1f5f9;
    font-weight: 600;
    color: #0f172a;
    border-bottom: 1px solid #e2e8f0;
    border-right: 1px solid #e2e8f0;
  }
  td {
    text-align: left;
    padding: 10px 14px;
    background-color: #ffffff;
    color: #334155;
    border-bottom: 1px solid #e2e8f0;
    border-right: 1px solid #e2e8f0;
  }
  th:last-child, td:last-child {
    border-right: none;
  }
  tr:last-child td {
    border-bottom: none;
  }

  /* ── Lists ───────────────────────────────────────────────────── */
  .ul-list, .ol-list { margin-top: 4px; margin-bottom: 12px; }

  .li-row {
    display: flex;
    align-items: flex-start;
    padding-top: 4px;
    padding-bottom: 4px;
    line-height: 1.6;
  }

  /* bullet uses sans to match */
  .bullet {
    flex-shrink: 0;
    width: 20px;
    min-width: 20px;
    text-align: center;
    color: #475569;
    font-size: 15px;
    line-height: 1.6;
    font-weight: 700;
    font-family: ${FONT};
    padding-top: 1px;
  }
  .ol-num {
    flex-shrink: 0;
    width: 28px;
    min-width: 28px;
    font-family: ${FONT};
    font-weight: 600;
    color: #475569;
    font-size: 15px;
    line-height: 1.6;
    padding-top: 1px;
  }
  .li-text {
    flex: 1;
    min-width: 0;
    font-family: ${FONT};
    font-size: 16px;
    line-height: 1.6;
    color: #334155;
  }

  /* ── Blockquote ──────────────────────────────────────────────── */
  .blockquote {
    font-family: ${FONT};
    border-left: 3px solid #cbd5e1;
    padding: 4px 0 4px 14px;
    color: #475569;
    font-style: italic;
    margin: 6px 0;
    font-size: 16px;
  }

  /* ── Code (monospace — NOT serif) ───────────────────────────── */
  .codeblock {
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    margin: 6px 0 8px 0;
    overflow: hidden;
  }
  .code-lang {
    background: #f1f5f9;
    border-bottom: 1px solid #e2e8f0;
    padding: 3px 12px;
    font-family: 'Consolas', 'Courier New', monospace;
    font-size: 12px;
    color: #64748b;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  .code-lang:empty { display: none; }
  .codeblock pre {
    margin: 0;
    padding: 10px 14px;
    font-family: 'Consolas', 'Courier New', monospace;
    font-size: 12.5px;
    line-height: 1.6;
    color: #334155;
    white-space: pre-wrap;
    word-break: break-all;
  }
  .ic {
    font-family: 'Consolas', 'Courier New', monospace;
    font-size: 11.5px;
    background: #f1f5f9;
    border: 1px solid #e2e8f0;
    border-radius: 3px;
    padding: 1px 4px;
    color: #dc2626;
  }

  hr { border: none; border-top: 1px solid #e2e8f0; margin: 12px 0; }
`;

async function generatePDF(markdownContent: string, section?: Section) {
  const [{ jsPDF }, html2canvasModule] = await Promise.all([
    import('jspdf'),
    import('html2canvas'),
  ]);
  const html2canvas = html2canvasModule.default;

  // Extract document title (which represents chat title) to be the PDF document title
  let chatTitle = 'vane-response';
  if (document.title && document.title.includes(' - Vane')) {
    chatTitle = document.title.replace(' - Vane', '').substring(0, 50);
  } else if (document.title) {
    chatTitle = document.title.substring(0, 50);
  }
  
  const title = chatTitle || section?.message?.query || '';
  
  // Clean up citations from text before rendering HTML for PDF
  // Removed <citation> tags which carry massive URL encoded JSONs in their data attributes
  let cleanContent = markdownContent.replace(/<citation[^>]*>.*?<\/citation>/g, '');
  cleanContent = cleanContent.replace(/\[\d+\]\([^)]+\)/g, ''); // Removes standard markdown [1](https://...)
  cleanContent = cleanContent.replace(/\[\d+\]/g, ''); // Removes standalone [1]
  
  const bodyHTML = markdownToHTML(cleanContent, title);

  // ── Ensure EditorialToday is fully loaded before capture ────────
  // document.fonts.load() triggers the font if it hasn't been used yet.
  // document.fonts.ready waits for all pending @font-face to settle.
  try {
    await document.fonts.load(`16px "EditorialToday"`);
    await document.fonts.ready;
  } catch {
    // If font not available, sans-serif fallback will be used — no crash.
  }

  const contentWidthPx = 650;

  const container = document.createElement('div');
  container.id = 'pdf-box';
  container.style.cssText = `
    position: fixed;
    left: -9999px;
    top: 0;
    width: ${contentWidthPx}px;
    max-width: ${contentWidthPx}px;
    background: #ffffff;
    padding: 50px 0;
    box-sizing: border-box;
    z-index: -1;
    overflow: hidden;
  `;

  const styleEl = document.createElement('style');
  styleEl.textContent = PDF_STYLES;
  container.appendChild(styleEl);

  const contentDiv = document.createElement('div');
  contentDiv.innerHTML = bodyHTML;
  container.appendChild(contentDiv);

  document.body.appendChild(container);
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

  try {
    const fullCanvas = await html2canvas(container, {
      scale: 4, // Greatly increased quality
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      logging: false,
      windowWidth: contentWidthPx,
      width: contentWidthPx,
    });

    const fullCtx = fullCanvas.getContext('2d');
    if (!fullCtx) throw new Error('Canvas context unavailable');

    const a4W = 210, a4H = 297;
    const ML = 20, MR = 20, MT = 22, MB = 24;
    const CW_MM = a4W - ML - MR;
    const CH_MM = a4H - MT - MB;
    const pxPerMM = fullCanvas.width / CW_MM;
    const pageHeightPx = Math.floor(CH_MM * pxPerMM);

    const cuts: number[] = [0];
    let cursor = 0;
    while (cursor + pageHeightPx < fullCanvas.height) {
      const ideal = cursor + pageHeightPx;
      const safe = findSafeCut(fullCtx, fullCanvas.width, ideal, cursor + Math.floor(pageHeightPx * 0.55));
      cuts.push(safe);
      cursor = safe;
    }
    cuts.push(fullCanvas.height);

    const total = cuts.length - 1;
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

    for (let p = 0; p < total; p++) {
      if (p > 0) pdf.addPage();

      const yS = cuts[p], yE = cuts[p + 1], sH = yE - yS;
      const pc = document.createElement('canvas');
      pc.width = fullCanvas.width; pc.height = sH;
      const pCtx = pc.getContext('2d')!;
      pCtx.fillStyle = '#fff';
      pCtx.fillRect(0, 0, pc.width, pc.height);
      pCtx.drawImage(fullCanvas, 0, yS, fullCanvas.width, sH, 0, 0, pc.width, sH);

      // High quality JPEG but compressed to save MBs
      const imgData = pc.toDataURL('image/jpeg', 0.65);
      pdf.addImage(imgData, 'JPEG', ML, MT, CW_MM, sH / pxPerMM);

      // Footer separator
      pdf.setDrawColor(226, 232, 240);
      pdf.setLineWidth(0.25);
      pdf.line(ML, a4H - MB + 4, a4W - MR, a4H - MB + 4);

      // Footer: date (left) | app name (center) | page (right)
      const dateStr = new Date().toLocaleDateString('en-IN', {
        day: '2-digit', month: 'long', year: 'numeric',
      });
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(7.5);
      pdf.setTextColor(148, 163, 184);
      pdf.text(dateStr, ML, a4H - 12);

      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(20, 184, 166);
      pdf.text('vane', a4W / 2, a4H - 12, { align: 'center' });

      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(148, 163, 184);
      pdf.text(`${p + 1} / ${total}`, a4W - MR, a4H - 12, { align: 'right' });
    }

    const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    
    let cleanTitle = chatTitle.replace(/[^a-z0-9_-]/gi, '_').replace(/_+/g, '_').toLowerCase();
    
    pdf.save(`${cleanTitle}-${ts}.pdf`);

  } finally {
    document.body.removeChild(container);
  }
}

const Download = ({ initialMessage, section }: DownloadProps) => {
  const [loading, setLoading] = useState(false);

  const handleDownload = async () => {
    if (loading) return;
    setLoading(true);
    try {
      await generatePDF(initialMessage, section);
    } catch (err) {
      console.error('PDF generation failed:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleDownload}
      disabled={loading}
      title="Download as PDF"
      className="p-2 text-black/70 dark:text-white/70 rounded-full hover:bg-light-secondary dark:hover:bg-dark-secondary transition duration-200 hover:text-black dark:hover:text-white disabled:opacity-50 disabled:cursor-wait"
    >
      {loading ? (
        <svg className="animate-spin" width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" opacity={0.25} />
          <path d="M21 12a9 9 0 0 1-9 9" />
        </svg>
      ) : (
        <DownloadIcon size={16} />
      )}
    </button>
  );
};

export default Download;
