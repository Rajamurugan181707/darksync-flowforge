"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { KeyRound, ShieldCheck, X, CheckCircle2, Trash2 } from "lucide-react";

interface GeminiKeyModalProps {
  open: boolean;
  onClose: () => void;
  apiKey: string;
  serverConfigured: boolean;
  onSaveKey: (key: string) => void;
}

export function GeminiKeyModal({
  open,
  onClose,
  apiKey,
  serverConfigured,
  onSaveKey,
}: GeminiKeyModalProps) {
  const [draft, setDraft] = useState(apiKey);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveKey(draft.trim());
    setSavedNotice(true);
    setTimeout(() => {
      setSavedNotice(false);
      onClose();
    }, 650);
  };

  const handleClear = () => {
    setDraft("");
    onSaveKey("");
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="gemini-key-title"
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-cyan-500/25 bg-[#0b1120] p-6 shadow-2xl shadow-cyan-950/50"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-400/30">
                  <KeyRound className="h-5 w-5" />
                </div>
                <div>
                  <h2
                    id="gemini-key-title"
                    className="font-display text-lg font-semibold text-white"
                  >
                    Gemini 2.5 Flash API Key
                  </h2>
                  <p className="text-xs text-slate-400">
                    Powers live DarkSync Ghost-Inventory & Replenishment AI Copilot
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Gemini API Key modal"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 rounded-xl border border-slate-800 bg-slate-900/70 p-3.5 text-xs text-slate-300">
              <div className="flex items-center gap-2 font-medium text-cyan-300">
                <ShieldCheck className="h-4 w-4" />
                <span>OWASP LLM06 Zero-Persistence Key Handling</span>
              </div>
              <p className="mt-1.5 leading-relaxed text-slate-400">
                Your key is kept only in browser <code className="text-slate-200">sessionStorage</code>{" "}
                and forwarded per-request over HTTPS to our Next.js server route—never committed to
                Git or logged. For permanent production use, set{" "}
                <code className="text-cyan-300">GEMINI_API_KEY</code> in Vercel Environment Variables.
              </p>
              {serverConfigured && (
                <p className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-emerald-500/15 px-2.5 py-1 text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Server <code className="font-mono-tech">GEMINI_API_KEY</code> is already active on
                  this deployment.
                </p>
              )}
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="gemini-api-key-input"
                  className="mb-1.5 block text-xs font-medium text-slate-300"
                >
                  Paste Google AI Studio Key (starts with <code className="text-cyan-300">AIza...</code>)
                </label>
                <input
                  id="gemini-api-key-input"
                  type="password"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="AIzaSy..."
                  autoComplete="off"
                  className="w-full rounded-xl border border-slate-700/80 bg-slate-950/90 px-3.5 py-2.5 font-mono-tech text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleClear}
                  className="t-btn-press inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 px-3.5 py-2 text-xs font-medium text-slate-300 hover:border-rose-500/40 hover:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear Key
                </button>
                <div className="flex items-center gap-2">
                  <a
                    href="https://aistudio.google.com/apikey"
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-xl px-3 py-2 text-xs text-cyan-300 hover:underline"
                  >
                    Get free key ↗
                  </a>
                  <button
                    type="submit"
                    className="t-btn-press inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-4 py-2 text-xs font-semibold text-slate-950 shadow-lg shadow-cyan-500/20"
                  >
                    {savedNotice ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" /> Saved
                      </>
                    ) : (
                      "Save & Activate"
                    )}
                  </button>
                </div>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
