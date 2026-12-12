import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Check,
  Copy,
  Loader2,
  Send,
  Sparkles,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { getStarterPromptsForLens } from '../utils/presets.js';

/**
 * Lightweight, safe markdown renderer for AI Assistant messages (no raw HTML injection).
 */
function FormattedMarkdown({ content }) {
  const blocks = String(content || '').split(/```([\s\S]*?)```/g);

  const renderInline = (text) => {
    const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g);
    return tokens.map((tok, i) => {
      if (tok.startsWith('`') && tok.endsWith('`') && tok.length > 2) {
        return (
          <code
            key={i}
            className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[0.85em] text-sky-300"
          >
            {tok.slice(1, -1)}
          </code>
        );
      }
      if (tok.startsWith('**') && tok.endsWith('**') && tok.length > 4) {
        return (
          <strong key={i} className="font-semibold text-white">
            {tok.slice(2, -2)}
          </strong>
        );
      }
      if (tok.startsWith('*') && tok.endsWith('*') && tok.length > 2) {
        return (
          <em key={i} className="italic text-slate-200">
            {tok.slice(1, -1)}
          </em>
        );
      }
      return <React.Fragment key={i}>{tok}</React.Fragment>;
    });
  };

  return (
    <div className="space-y-2.5 text-sm leading-relaxed text-slate-200">
      {blocks.map((block, idx) => {
        if (idx % 2 === 1) {
          const firstNewline = block.indexOf('\n');
          const codeBody = firstNewline >= 0 ? block.slice(firstNewline + 1) : block;
          return (
            <pre
              key={idx}
              className="overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-sky-200"
            >
              <code>{codeBody.trim()}</code>
            </pre>
          );
        }

        const lines = block.split('\n');
        return (
          <div key={idx} className="space-y-1.5">
            {lines.map((line, lIdx) => {
              const trimmed = line.trim();
              if (!trimmed) return <div key={lIdx} className="h-1" />;

              if (trimmed.startsWith('### ')) {
                return (
                  <h4 key={lIdx} className="pt-1 text-sm font-semibold text-sky-300">
                    {renderInline(trimmed.slice(4))}
                  </h4>
                );
              }
              if (trimmed.startsWith('## ')) {
                return (
                  <h3 key={lIdx} className="pt-1 text-base font-semibold text-white">
                    {renderInline(trimmed.slice(3))}
                  </h3>
                );
              }
              if (/^[-*]\s+/.test(trimmed)) {
                return (
                  <div key={lIdx} className="flex items-start gap-2 pl-1">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
                    <span>{renderInline(trimmed.replace(/^[-*]\s+/, ''))}</span>
                  </div>
                );
              }
              if (/^\d+\.\s+/.test(trimmed)) {
                const match = trimmed.match(/^(\d+\.)\s+(.*)$/);
                return (
                  <div key={lIdx} className="flex items-start gap-2 pl-1">
                    <span className="shrink-0 font-semibold text-sky-400">{match[1]}</span>
                    <span>{renderInline(match[2])}</span>
                  </div>
                );
              }
              return <p key={lIdx}>{renderInline(trimmed)}</p>;
            })}
          </div>
        );
      })}
    </div>
  );
}

export default function AiAssistantDrawer({
  isOpen,
  onClose,
  repoData,
  lens,
  messages,
  isSending,
  hasApiKey,
  onSendMessage,
  onClearHistory,
  onOpenApiKeyModal,
}) {
  const [input, setInput] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  const starterPrompts = getStarterPromptsForLens(lens);

  useEffect(() => {
    if (isOpen) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [isOpen, messages.length, isSending]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isSending) return;
    setInput('');
    onSendMessage(trimmed);
  };

  const handleCopy = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // ignore
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Slide-over panel */}
      <aside className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-zinc-800 bg-zinc-950/95 backdrop-blur-xl shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800/80 bg-zinc-900/90 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30 shadow-lg shadow-emerald-500/10">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold text-white">Ask RepoPilot</h2>
                <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-300 ring-1 ring-amber-500/30">
                  {lens.emoji ? `${lens.emoji} ` : ''}
                  {lens.shortLabel || lens.label}
                </span>
              </div>
              <p className="text-xs text-zinc-400">
                Grounded in <span className="font-mono text-zinc-200">{repoData?.fullName}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={onClearHistory}
                title="Clear conversation"
                className="rounded-lg p-2 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-200"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              title="Close assistant"
              className="rounded-lg p-2 text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Optional API key nudge */}
        {!hasApiKey && (
          <div className="flex items-center justify-between gap-3 border-b border-amber-500/20 bg-amber-500/10 px-5 py-2.5 text-xs text-amber-200">
            <span>
              Running in <strong>Grounded Preview Mode</strong>. Add a Gemini API key for live AI chat.
            </span>
            <button
              type="button"
              onClick={onOpenApiKeyModal}
              className="shrink-0 rounded-md bg-amber-500/20 px-2.5 py-1 font-medium text-amber-100 transition hover:bg-amber-500/30"
            >
              Add Key
            </button>
          </div>
        )}

        {/* Messages area */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
          {messages.length === 0 ? (
            <div className="space-y-5 pt-4">
              <div className="glass-card rounded-2xl p-4">
                <div className="mb-1.5 flex items-center gap-2 text-sm font-medium text-emerald-400">
                  <Sparkles className="h-4 w-4" />
                  <span>Tailored to your "{lens.label}" perspective</span>
                </div>
                <p className="text-sm leading-relaxed text-zinc-300">
                  Ask anything about <span className="font-mono text-white">{repoData?.fullName}</span>—from
                  plain-English explanations to commit authenticity, setup steps, or specific files in the tree.
                </p>
              </div>

              <div>
                <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Starter Questions for {lens.shortLabel || lens.label}
                </p>
                <div className="flex flex-col gap-2">
                  {starterPrompts.map((prompt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => onSendMessage(prompt)}
                      className="rounded-xl border border-zinc-800 bg-zinc-900/75 px-3.5 py-2.5 text-left text-sm text-zinc-200 transition hover:border-emerald-500/45 hover:bg-zinc-900 hover:text-white"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    {!isUser && (
                      <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
                        <Bot className="h-4 w-4" />
                      </div>
                    )}

                    <div
                      className={`group relative max-w-[85%] rounded-2xl px-4 py-3 shadow-md ${
                        isUser
                          ? 'bg-emerald-500 text-zinc-950 font-medium shadow-emerald-500/15'
                          : 'glass-card text-zinc-200'
                      }`}
                    >
                      {isUser ? (
                        <p className="text-sm leading-relaxed">{msg.content}</p>
                      ) : (
                        <FormattedMarkdown content={msg.content} />
                      )}

                      <div className="mt-2 flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopy(msg.id, msg.content)}
                          className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] transition ${
                            isUser
                              ? 'text-emerald-950/80 hover:bg-emerald-400/50 hover:text-zinc-950'
                              : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
                          }`}
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-400" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {isUser && (
                      <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-800 text-zinc-300">
                        <User className="h-4 w-4" />
                      </div>
                    )}
                  </div>
                );
              })}

              {isSending && (
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
                    <Bot className="h-4 w-4" />
                  </div>
                  <div className="inline-flex items-center gap-2 rounded-2xl border border-zinc-800 bg-zinc-900/80 px-4 py-3 text-sm text-zinc-300">
                    <Loader2 className="h-4 w-4 animate-spin text-emerald-400" />
                    <span>Thinking through {repoData?.repo}...</span>
                  </div>
                </div>
              )}

              {/* Quick chips below active chat */}
              {!isSending && (
                <div className="pt-2">
                  <div className="flex flex-wrap gap-1.5">
                    {starterPrompts.slice(0, 2).map((prompt, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => onSendMessage(prompt)}
                        className="rounded-full border border-zinc-800 bg-zinc-900/60 px-3 py-1 text-xs text-zinc-300 transition hover:border-emerald-500/40 hover:text-white"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input form */}
        <form
          onSubmit={handleSubmit}
          className="border-t border-zinc-800/80 bg-zinc-900/90 p-4 backdrop-blur-md"
        >
          <div className="glass-inset flex items-center gap-2 rounded-xl px-3.5 py-2 focus-within:border-emerald-400/70 focus-within:ring-2 focus-within:ring-emerald-500/20">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask RepoPilot about ${repoData?.repo || 'this repo'}...`}
              className="flex-1 bg-transparent text-sm text-white placeholder-zinc-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || isSending}
              className="btn-primary-glow inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Send</span>
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}
