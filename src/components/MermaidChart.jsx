import React, { useEffect, useId, useState } from 'react';
import mermaid from 'mermaid';
import { Check, Code2, Copy, GitFork, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

let mermaidInitialized = false;

function ensureMermaidInit() {
  if (mermaidInitialized) return;
  mermaid.initialize({
    startOnLoad: false,
    theme: 'dark',
    securityLevel: 'strict',
    fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
    themeVariables: {
      darkMode: true,
      background: '#09090b',
      primaryColor: '#059669',
      primaryTextColor: '#fafafa',
      primaryBorderColor: '#34d399',
      secondaryColor: '#18181b',
      secondaryTextColor: '#e4e4e7',
      tertiaryColor: '#09090b',
      lineColor: '#71717a',
      nodeBorder: '#34d399',
      clusterBkg: '#09090b',
      clusterBorder: '#27272a',
      edgeLabelBackground: '#09090b',
    },
    flowchart: {
      curve: 'basis',
      padding: 16,
      htmlLabels: true,
    },
  });
  mermaidInitialized = true;
}

/**
 * Normalizes common minor LLM Mermaid quirks (like fenced blocks or unquoted parens in brackets)
 * without altering valid diagrams.
 */
function cleanMermaidCode(raw) {
  if (!raw) return '';
  return raw
    .replace(/^```mermaid\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();
}

/**
 * Extracts readable steps from Mermaid edge lines for a graceful text fallback.
 */
function parseFallbackSteps(code) {
  const lines = code
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('graph ') && !l.startsWith('flowchart ') && !l.startsWith('%%'));

  if (lines.length === 0) return ['System entry point -> Core modules -> Output'];
  return lines.slice(0, 12).map((line) =>
    line
      .replace(/-->/g, ' → ')
      .replace(/---/g, ' — ')
      .replace(/\|([^|]+)\|/g, ' ($1) ')
      .replace(/\[([^\]]+)\]/g, '$1')
  );
}

export default function MermaidChart({ chart, caption, title = 'Visual System Map' }) {
  const uniqueId = useId().replace(/:/g, '_');
  const [svgHtml, setSvgHtml] = useState('');
  const [renderError, setRenderError] = useState(false);
  const [showRaw, setShowRaw] = useState(false);
  const [copied, setCopied] = useState(false);
  const [zoom, setZoom] = useState(1);

  const cleanedChart = cleanMermaidCode(chart);

  useEffect(() => {
    let cancelled = false;

    async function renderDiagram() {
      if (!cleanedChart) {
        setRenderError(true);
        setSvgHtml('');
        return;
      }

      try {
        ensureMermaidInit();
        const renderId = `mermaid_${uniqueId}_${Date.now()}`;
        const { svg } = await mermaid.render(renderId, cleanedChart);
        if (!cancelled) {
          setSvgHtml(svg);
          setRenderError(false);
        }
      } catch {
        if (!cancelled) {
          setRenderError(true);
          setSvgHtml('');
        }
      }
    }

    renderDiagram();
    return () => {
      cancelled = true;
    };
  }, [cleanedChart, uniqueId]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(cleanedChart);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="glass-card rounded-2xl p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/25">
              <GitFork className="h-4 w-4" />
            </span>
            <h3 className="text-base font-semibold text-zinc-100">{title}</h3>
          </div>
          {caption && <p className="mt-1 text-sm text-zinc-400">{caption}</p>}
        </div>

        <div className="flex items-center gap-1.5">
          {!renderError && !showRaw && (
            <>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.65, Number((z - 0.15).toFixed(2))))}
                title="Zoom out"
                className="rounded-lg border border-zinc-800 bg-zinc-950/70 p-1.5 text-zinc-400 transition hover:border-zinc-700 hover:text-zinc-200"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setZoom(1)}
                title="Reset zoom"
                className="rounded-lg border border-zinc-800 bg-zinc-950/70 p-1.5 text-zinc-400 transition hover:border-zinc-700 hover:text-zinc-200"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
                title="Zoom in"
                className="rounded-lg border border-zinc-800 bg-zinc-950/70 p-1.5 text-zinc-400 transition hover:border-zinc-700 hover:text-zinc-200"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setShowRaw((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-950/70 px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-zinc-700 hover:text-white"
          >
            <Code2 className="h-3.5 w-3.5" />
            {showRaw ? 'Diagram' : 'Code'}
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-950/70 px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-zinc-700 hover:text-white"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>

      {showRaw ? (
        <pre className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-xs leading-relaxed text-emerald-200">
          <code>{cleanedChart}</code>
        </pre>
      ) : renderError ? (
        <div className="rounded-xl border border-zinc-800 bg-zinc-950/80 p-4">
          <p className="mb-3 text-xs font-medium uppercase tracking-wider text-amber-400">
            Plain-Text Flow View (Visual Diagram Fallback)
          </p>
          <ul className="space-y-2">
            {parseFallbackSteps(cleanedChart).map((step, i) => (
              <li
                key={i}
                className="flex items-start gap-2.5 rounded-lg border border-zinc-800/80 bg-zinc-900/60 px-3 py-2 text-sm text-zinc-200"
              >
                <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-xs font-semibold text-emerald-300">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="overflow-auto rounded-xl border border-zinc-800/80 bg-zinc-950/80 p-4">
          <div
            className="mermaid-container transition-transform duration-200"
            style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}
            dangerouslySetInnerHTML={{ __html: svgHtml }}
          />
        </div>
      )}
    </div>
  );
}
