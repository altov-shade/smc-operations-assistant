"use client";

import {
  FormEvent,
  KeyboardEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { SMCLogo } from "./Logo";
import { analyzeAnswer } from "../_lib/response";
import { ZONES, ZONE_BY_CODE, displayTitle, type SourceDoc, type ZoneCode } from "../_lib/zones";
import { AnswerCard, type Exchange, type OpenSection } from "./AnswerCard";
import { SourcesView, type SourcesFocus } from "./SourcesView";
import {
  ConfidenceMix,
  ManualsChart,
  SessionView,
  computeStats,
  type SessionRow,
  type SessionStats,
} from "./SessionView";
import { ZoneSwatch } from "./ZoneParts";
import {
  AlertIcon,
  ChevronRight,
  ResetIcon,
  SearchIcon,
  SessionIcon,
  SourcesIcon,
  Spinner,
  WorkspaceIcon,
} from "./Icons";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: number;
  completedAt?: number;
};

type View = "workspace" | "sources" | "session";
const VIEWS: View[] = ["workspace", "sources", "session"];

// Each common situation is printed with the zone (manual) that covers it.
const QUICK_QUERIES: { label: string; query: string; zone: ZoneCode }[] = [
  { label: "Lightning protocol", query: "What is the lightning protocol during a championship event?", zone: "WX" },
  { label: "Lost credential", query: "What is the procedure if an event credential is lost?", zone: "CRD" },
  { label: "Weather authority", query: "Who has final authority on weather delays and venue evacuation?", zone: "OPS" },
  { label: "Staff check-in", query: "When must event staff check in before gate opening?", zone: "OPS" },
];

function newId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Keyboard-and-mouse devices get the query field focused; touch devices keep their keyboard down. */
function finePointer() {
  return typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches;
}

export function OpsApp({ docs }: { docs: SourceDoc[] }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedQuick, setSelectedQuick] = useState<string | null>(null);
  const [view, setViewState] = useState<View>("workspace");
  const [sourceCode, setSourceCode] = useState<ZoneCode>(docs[0]?.code ?? "OPS");
  const [sourceFocus, setSourceFocus] = useState<SourcesFocus | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const pendingAnswerScroll = useRef<string | null>(null);

  /* ---------- View routing (hash, so Back works) ---------- */

  useEffect(() => {
    const read = () => {
      const h = window.location.hash.replace("#", "") as View;
      setViewState(VIEWS.includes(h) ? h : "workspace");
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  const setView = useCallback((v: View) => {
    setViewState(v);
    const target = v === "workspace" ? window.location.pathname + window.location.search : `#${v}`;
    if (v === "workspace") window.history.pushState(null, "", target);
    else if (window.location.hash !== `#${v}`) window.history.pushState(null, "", target);
  }, []);

  useLayoutEffect(() => {
    if (pendingAnswerScroll.current) return;
    if (!sourceFocus?.sectionId || view !== "sources") window.scrollTo({ top: 0 });
  }, [view, sourceFocus]);

  /* ---------- Focus behavior (unchanged on desktop) ---------- */

  useEffect(() => {
    if (finePointer()) inputRef.current?.focus();
  }, []);

  // Return focus to the query field once a request finishes (success, error,
  // or reset-triggered abort). The textarea is disabled mid-request, so we
  // wait for the streaming→idle transition when it becomes focusable again.
  const wasStreaming = useRef(false);
  useEffect(() => {
    if (wasStreaming.current && !isStreaming && finePointer() && view === "workspace") {
      inputRef.current?.focus();
    }
    wasStreaming.current = isStreaming;
  }, [isStreaming, view]);

  // "/" jumps to the query field from anywhere.
  useEffect(() => {
    function onKey(e: globalThis.KeyboardEvent) {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "TEXTAREA" || t.tagName === "INPUT" || t.isContentEditable)) return;
      e.preventDefault();
      setView("workspace");
      requestAnimationFrame(() => inputRef.current?.focus());
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setView]);

  // Grow the query field with its content, up to its max height.
  useLayoutEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [input, view]);

  const canSend = input.trim().length > 0 && !isStreaming;

  /* ---------- Request flow (unchanged) ---------- */

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || isStreaming) return;

      setError(null);
      const now = Date.now();
      const userMsg: ChatMessage = { id: newId(), role: "user", content: trimmed, createdAt: now };
      const assistantId = newId();
      const assistantMsg: ChatMessage = { id: assistantId, role: "assistant", content: "", createdAt: now };

      const nextHistory = [...messages, userMsg];
      setMessages([...nextHistory, assistantMsg]);
      setInput("");
      setIsStreaming(true);
      // The newest answer renders directly under the query bar.
      window.scrollTo({ top: 0, behavior: "smooth" });

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: nextHistory.map((m) => ({ role: m.role, content: m.content })),
          }),
          signal: controller.signal,
        });

        if (!response.ok || !response.body) {
          let detail = `Request failed (${response.status}).`;
          try {
            const data = await response.json();
            if (data?.error) detail = data.error;
          } catch {
            /* ignore */
          }
          throw new Error(detail);
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let accumulated = "";

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          accumulated += decoder.decode(value, { stream: true });
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, content: accumulated } : m)),
          );
        }
        accumulated += decoder.decode();
        const finished = Date.now();
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId ? { ...m, content: accumulated, completedAt: finished } : m,
          ),
        );
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          // Aborts only happen via Reset, which clears everything itself —
          // stay silent so no stale error flashes on a cleared form.
        } else {
          const raw = err instanceof Error ? err.message : String(err);
          const message = /[.!?]$/.test(raw.trim()) ? raw.trim() : `${raw.trim()}.`;
          // Restore the form: drop the failed exchange and bring the user's
          // query back into the field so they can retry without retyping.
          setMessages(nextHistory.slice(0, -1));
          setInput(trimmed);
          setError(`${message} Please try again.`);
        }
      } finally {
        setIsStreaming(false);
        abortRef.current = null;
      }
    },
    [isStreaming, messages],
  );

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (canSend) sendMessage(input);
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (canSend) sendMessage(input);
    }
  }

  function onInputChange(value: string) {
    setInput(value);
    // Typing detaches from a previously picked quick prompt.
    if (selectedQuick) setSelectedQuick(null);
  }

  function onPickQuick(q: { label: string; query: string }) {
    if (isStreaming) return;
    setSelectedQuick(q.label);
    sendMessage(q.query);
  }

  function onReset() {
    // Cancel any in-flight request, then clear query, response, errors,
    // loading state, and the selected quick prompt — no full page reload.
    abortRef.current?.abort();
    abortRef.current = null;
    setMessages([]);
    setError(null);
    setInput("");
    setSelectedQuick(null);
    setIsStreaming(false);
    inputRef.current?.focus();
  }

  const canReset =
    input.trim().length > 0 ||
    messages.length > 0 ||
    isStreaming ||
    error !== null ||
    selectedQuick !== null;

  /* ---------- Derived session data ---------- */

  const rows: SessionRow[] = useMemo(() => {
    const out: SessionRow[] = [];
    let n = 0;
    messages.forEach((m, idx) => {
      if (m.role !== "user") return;
      n += 1;
      const a = messages[idx + 1];
      const content = a?.role === "assistant" ? a.content : "";
      const streaming = isStreaming && idx + 1 === messages.length - 1;
      const exchange: Exchange = {
        id: m.id,
        number: n,
        question: m.content,
        content,
        askedAt: m.createdAt,
        completedAt: a?.completedAt ?? null,
        streaming,
      };
      out.push({ exchange, analysis: analyzeAnswer(content, docs) });
    });
    return out;
  }, [messages, isStreaming, docs]);

  const stats = useMemo(() => computeStats(rows, docs), [rows, docs]);

  /* ---------- Cross-view navigation ---------- */

  const openSection: OpenSection = useCallback(
    ({ code, sectionId }) => {
      setSourceCode(code);
      setSourceFocus({ code, sectionId: sectionId ?? null, nonce: Date.now() });
      setView("sources");
    },
    [setView],
  );

  const openAnswer = useCallback(
    (id: string) => {
      pendingAnswerScroll.current = id;
      setView("workspace");
    },
    [setView],
  );

  useEffect(() => {
    if (view !== "workspace" || !pendingAnswerScroll.current) return;
    const id = pendingAnswerScroll.current;
    pendingAnswerScroll.current = null;
    requestAnimationFrame(() => {
      const el = document.getElementById(`answer-${id}`);
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, [view]);

  const askFromSource = useCallback(
    (prompt: string) => {
      setSelectedQuick(null);
      setInput(prompt);
      setView("workspace");
      requestAnimationFrame(() => {
        const el = inputRef.current;
        if (!el) return;
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
      });
    },
    [setView],
  );

  const status = isStreaming ? "Retrieving answer" : "System active";

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[264px_minmax(0,1fr)]">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-white px-3 py-2 text-[15px] font-semibold text-navy-900 focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Skip to content
      </a>

      <Rail view={view} onNavigate={setView} status={status} streaming={isStreaming} queryCount={rows.length} onZone={(code) => openSection({ code })} />

      <div className="min-w-0">
        <TopBar status={status} streaming={isStreaming} />

        <main id="main" className="pb-[calc(88px+env(safe-area-inset-bottom))] lg:pb-10">
          {view === "workspace" ? (
            <Workspace
              docs={docs}
              rows={rows}
              stats={stats}
              input={input}
              inputRef={inputRef}
              isStreaming={isStreaming}
              canSend={canSend}
              canReset={canReset}
              error={error}
              selectedQuick={selectedQuick}
              onSubmit={onSubmit}
              onKeyDown={onKeyDown}
              onInputChange={onInputChange}
              onPickQuick={onPickQuick}
              onReset={onReset}
              onOpenSection={openSection}
              onOpenSession={() => setView("session")}
            />
          ) : (
            <div className="mx-auto w-full max-w-[1120px] px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
              {view === "sources" ? (
                <SourcesView
                  docs={docs}
                  activeCode={sourceCode}
                  focus={sourceFocus}
                  onSelect={(c) => {
                    setSourceCode(c);
                    setSourceFocus(null);
                  }}
                  sectionCites={stats.sectionCites}
                  onAsk={askFromSource}
                />
              ) : (
                <SessionView
                  stats={stats}
                  docs={docs}
                  onOpenAnswer={openAnswer}
                  onOpenSection={openSection}
                  onGoWorkspace={() => setView("workspace")}
                />
              )}
            </div>
          )}
        </main>

        <TabBar view={view} onNavigate={setView} queryCount={rows.length} />
      </div>
    </div>
  );
}

/* ---------------- Shell ---------------- */

const NAV: { view: View; label: string; Icon: (p: { className?: string }) => React.ReactElement }[] = [
  { view: "workspace", label: "Workspace", Icon: WorkspaceIcon },
  { view: "sources", label: "Sources", Icon: SourcesIcon },
  { view: "session", label: "Session", Icon: SessionIcon },
];

function StatusDot({ streaming }: { streaming: boolean }) {
  return (
    <span className="relative inline-flex h-2.5 w-2.5">
      {streaming ? <span className="absolute inset-0 animate-ping rounded-full bg-gold opacity-60 motion-reduce:hidden" /> : null}
      <span className={["relative h-2.5 w-2.5 rounded-full", streaming ? "bg-gold" : "bg-[#4CC38A]"].join(" ")} />
    </span>
  );
}

function Rail({
  view,
  onNavigate,
  status,
  streaming,
  queryCount,
  onZone,
}: {
  view: View;
  onNavigate: (v: View) => void;
  status: string;
  streaming: boolean;
  queryCount: number;
  onZone: (code: ZoneCode) => void;
}) {
  return (
    <aside className="on-navy sticky top-0 hidden h-dvh flex-col overflow-y-auto bg-navy-900 text-shell-text lg:flex">
      <div className="flex items-center gap-3 px-5 pb-6 pt-6">
        <SMCLogo className="h-[46px] w-[40px] shrink-0" />
        <div className="leading-none">
          <p className="font-cond text-[21px] font-bold tracking-[0.04em] text-gold">SMC</p>
          <p className="mt-1 text-[14px] font-semibold text-white">Operations Assistant</p>
        </div>
      </div>

      <nav aria-label="Primary" className="px-3">
        <ul className="space-y-1">
          {NAV.map(({ view: v, label, Icon }) => {
            const active = view === v;
            return (
              <li key={v}>
                <button
                  type="button"
                  onClick={() => onNavigate(v)}
                  aria-current={active ? "page" : undefined}
                  className={[
                    "flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 text-[15.5px] font-semibold transition-colors duration-200 ease-out",
                    active ? "bg-[rgba(224,183,94,0.16)] text-gold-bright" : "text-shell-soft hover:bg-navy-800 hover:text-white",
                  ].join(" ")}
                >
                  <Icon className={["h-5 w-5", active ? "text-gold" : ""].join(" ")} />
                  {label}
                  {v === "session" && queryCount > 0 ? (
                    <span className="ml-auto rounded-md bg-navy-600 px-1.5 py-0.5 text-[13.5px] font-semibold leading-none text-white">
                      {queryCount}
                    </span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-8 px-5">
        <p className="font-cond text-[14px] font-semibold uppercase tracking-[0.08em] text-shell-mute">Access zones</p>
        <ul className="mt-2.5 space-y-0.5">
          {ZONES.map((z) => (
            <li key={z.code}>
              <button
                type="button"
                onClick={() => onZone(z.code)}
                className="-mx-2 flex min-h-[36px] w-[calc(100%+16px)] items-center gap-2.5 rounded-md px-2 text-left text-[14px] text-shell-soft transition-colors duration-200 ease-out hover:bg-navy-800 hover:text-white"
              >
                <ZoneSwatch code={z.code} className="h-3 w-3" />
                <span className="w-9 font-cond text-[15px] font-bold tracking-[0.03em] text-white">{z.code}</span>
                <span className="truncate">{z.short}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-auto space-y-3 border-t border-shell-line px-5 py-5 text-[13px] leading-snug text-shell-mute">
        <p className="flex items-center gap-2.5 text-[14px] font-semibold text-white" role="status">
          <StatusDot streaming={streaming} />
          {status}
        </p>
        <p className="text-shell-soft">Event staff retain final operational authority.</p>
        <p>Fictional SMC materials · Demo build v1.0</p>
      </div>
    </aside>
  );
}

function TopBar({ status, streaming }: { status: string; streaming: boolean }) {
  return (
    <header className="on-navy flex items-center gap-3 bg-navy-900 px-4 py-3 text-white lg:hidden">
      <SMCLogo className="h-[36px] w-[31px] shrink-0" />
      <div className="leading-none">
        <p className="font-cond text-[19px] font-bold tracking-[0.04em] text-gold">SMC</p>
        <p className="mt-0.5 text-[13px] font-semibold">Operations Assistant</p>
      </div>
      <p className="ml-auto flex items-center gap-2 text-[13px] font-semibold text-shell-soft" role="status">
        <StatusDot streaming={streaming} />
        {status}
      </p>
    </header>
  );
}

function TabBar({ view, onNavigate, queryCount }: { view: View; onNavigate: (v: View) => void; queryCount: number }) {
  return (
    <nav
      aria-label="Primary"
      className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-line bg-panel shadow-bar lg:hidden"
    >
      <ul className="mx-auto grid max-w-[560px] grid-cols-3">
        {NAV.map(({ view: v, label, Icon }) => {
          const active = view === v;
          return (
            <li key={v}>
              <button
                type="button"
                onClick={() => onNavigate(v)}
                aria-current={active ? "page" : undefined}
                className={[
                  "relative flex h-[64px] w-full flex-col items-center justify-center gap-1 text-[13.5px] font-semibold transition-colors duration-200 ease-out",
                  active ? "text-navy-900" : "text-ink-3 hover:text-ink",
                ].join(" ")}
              >
                {active ? <span aria-hidden className="absolute inset-x-6 top-0 h-[3px] rounded-b bg-gold" /> : null}
                <span className="relative">
                  <Icon className="h-[22px] w-[22px]" />
                  {v === "session" && queryCount > 0 ? (
                    <span className="absolute -right-3 -top-1.5 min-w-[20px] rounded-full bg-navy-900 px-1 text-center text-[13.5px] font-bold leading-[20px] text-white">
                      {queryCount}
                    </span>
                  ) : null}
                </span>
                {label}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/* ---------------- Workspace ---------------- */

function Workspace({
  docs,
  rows,
  stats,
  input,
  inputRef,
  isStreaming,
  canSend,
  canReset,
  error,
  selectedQuick,
  onSubmit,
  onKeyDown,
  onInputChange,
  onPickQuick,
  onReset,
  onOpenSection,
  onOpenSession,
}: {
  docs: SourceDoc[];
  rows: SessionRow[];
  stats: SessionStats;
  input: string;
  inputRef: React.MutableRefObject<HTMLTextAreaElement | null>;
  isStreaming: boolean;
  canSend: boolean;
  canReset: boolean;
  error: string | null;
  selectedQuick: string | null;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  onKeyDown: (e: KeyboardEvent<HTMLTextAreaElement>) => void;
  onInputChange: (v: string) => void;
  onPickQuick: (q: { label: string; query: string }) => void;
  onReset: () => void;
  onOpenSection: OpenSection;
  onOpenSession: () => void;
}) {
  const newestFirst = useMemo(() => [...rows].reverse(), [rows]);
  return (
    <>
      <section
        aria-label="Ask"
        className="border-b border-line bg-panel lg:sticky lg:top-0 lg:z-20 lg:shadow-[0_1px_0_rgba(11,31,58,0.04),0_10px_24px_-20px_rgba(11,31,58,0.4)]"
      >
        <div className="mx-auto w-full max-w-[1120px] px-4 py-4 sm:px-6 lg:px-10 lg:py-5">
          <form onSubmit={onSubmit} className="flex flex-col gap-2.5 sm:flex-row sm:items-start">
            <label className="relative flex-1">
              <span className="sr-only">Operational query</span>
              <SearchIcon className="pointer-events-none absolute left-3.5 top-[15px] h-5 w-5 text-ink-3" />
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => onInputChange(e.target.value)}
                onKeyDown={onKeyDown}
                rows={1}
                placeholder="Ask about weather, credentials, venue access, fan services…"
                className="block min-h-[50px] w-full resize-none rounded-lg border-2 border-line-strong bg-white py-[12px] pl-11 pr-3.5 text-[16px] leading-[1.4] text-ink placeholder:text-ink-3 transition-colors duration-200 ease-out hover:border-[#9AA7BA] focus:border-navy-900 focus:outline-none focus-visible:outline-none disabled:bg-tint disabled:text-ink-2"
                disabled={isStreaming}
                aria-label="Operational query"
              />
            </label>
            <div className="grid grid-cols-[1fr_auto] gap-2.5 sm:flex">
              <button
                type="submit"
                disabled={!canSend}
                aria-busy={isStreaming}
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-lg bg-navy-900 px-6 text-[16px] font-semibold text-white transition-colors duration-200 ease-out hover:bg-navy-700 disabled:cursor-not-allowed disabled:border-2 disabled:border-navy-900/25 disabled:bg-white disabled:text-navy-900/55 sm:min-w-[132px]"
              >
                {isStreaming ? (
                  <>
                    <Spinner className="h-4 w-4" />
                    Retrieving…
                  </>
                ) : (
                  <>
                    Ask
                    <span aria-hidden className="hidden rounded border border-current px-1.5 text-[13.5px] font-medium leading-[1.3] opacity-70 lg:inline">
                      ↵
                    </span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={onReset}
                disabled={!canReset}
                aria-label="Reset session"
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-lg border-2 border-line-strong bg-white px-4 text-[15px] font-semibold text-ink transition-colors duration-200 ease-out hover:border-navy-900 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <ResetIcon className="h-[18px] w-[18px]" />
                Reset
              </button>
            </div>
          </form>

          <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none] sm:flex-wrap sm:overflow-visible">
            <span className="shrink-0 pr-1 text-[13.5px] font-semibold text-ink-2">Common:</span>
            {QUICK_QUERIES.map((q) => {
              const active = selectedQuick === q.label;
              return (
                <button
                  key={q.label}
                  type="button"
                  onClick={() => onPickQuick(q)}
                  disabled={isStreaming}
                  aria-pressed={active}
                  className={[
                    "inline-flex min-h-[38px] shrink-0 items-center gap-2 whitespace-nowrap rounded-full border pl-3 pr-3.5 text-[14px] font-semibold transition-colors duration-200 ease-out disabled:cursor-not-allowed disabled:opacity-50",
                    active
                      ? "border-navy-900 bg-navy-900 text-white"
                      : "border-line-strong bg-white text-ink hover:border-navy-900",
                  ].join(" ")}
                >
                  <ZoneSwatch code={q.zone} className="h-2.5 w-2.5" />
                  {q.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="mx-auto grid w-full max-w-[1120px] gap-6 px-4 py-5 sm:px-6 lg:px-10 lg:py-7 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0 space-y-4">
          {error ? (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl bg-conf-escWash px-4 py-3.5 text-[15px] leading-relaxed text-ink"
            >
              <AlertIcon className="mt-0.5 h-5 w-5 shrink-0 text-conf-esc" />
              <p>
                <span className="font-semibold text-conf-esc">Request failed.</span> {error}
              </p>
            </div>
          ) : null}

          <div aria-live="polite" className="space-y-4">
            {newestFirst.map(({ exchange, analysis }) => (
              <AnswerCard
                key={exchange.id}
                exchange={exchange}
                analysis={analysis}
                docs={docs}
                onOpenSection={onOpenSection}
              />
            ))}
          </div>

          {rows.length === 0 ? <EmptyWorkspace docs={docs} onOpenSection={onOpenSection} /> : null}
        </div>

        <aside className="hidden xl:block" aria-label="Session summary">
          <div className="sticky top-[168px] space-y-4 rounded-xl border border-line bg-panel p-5 shadow-card">
            <div className="flex items-baseline justify-between">
              <h2 className="font-cond text-[19px] font-bold uppercase tracking-[0.03em] text-navy-900">This session</h2>
              <span className="text-[13.5px] font-medium text-ink-3">
                {rows.length} {rows.length === 1 ? "query" : "queries"}
              </span>
            </div>
            {rows.length === 0 ? (
              <p className="text-[14px] leading-relaxed text-ink-2">
                Confidence and the manuals each answer cites will tally here as you ask.
              </p>
            ) : (
              <>
                <div>
                  <p className="mb-2 text-[13.5px] font-semibold text-ink-2">Confidence</p>
                  <ConfidenceMix stats={stats} compact />
                </div>
                <div>
                  <p className="mb-2 text-[13.5px] font-semibold text-ink-2">Manuals cited</p>
                  <ManualsChart stats={stats} docs={docs} compact />
                </div>
                <button
                  type="button"
                  onClick={onOpenSession}
                  className="inline-flex min-h-[40px] items-center gap-1 rounded-md -ml-2 px-2 text-[14px] font-semibold text-navy-700 hover:bg-tint"
                >
                  Open session view
                  <ChevronRight className="h-4 w-4" />
                </button>
              </>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}

function EmptyWorkspace({ docs, onOpenSection }: { docs: SourceDoc[]; onOpenSection: OpenSection }) {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-cond text-[30px] font-bold uppercase leading-none tracking-[0.01em] text-navy-900">
          Ask an operational question
        </h1>
        <p className="mt-2.5 max-w-[60ch] text-[15.5px] leading-relaxed text-ink-2">
          Answers come only from the four SMC manuals. Each one leads with the actions to take, shows
          which manuals and sections it relies on, and rates its own confidence.
        </p>
      </div>

      <section aria-labelledby="zones-heading" className="overflow-hidden rounded-xl border border-line bg-panel shadow-card">
        <h2 id="zones-heading" className="border-b border-line-soft px-4 py-3 font-cond text-[17px] font-bold uppercase tracking-[0.04em] text-navy-900 sm:px-5">
          Access zones
        </h2>
        <ul>
          {docs.map((d) => (
            <li key={d.code} className="border-t border-line-soft first:border-t-0">
              <button
                type="button"
                onClick={() => onOpenSection({ code: d.code })}
                className="group grid w-full grid-cols-[52px_1fr_auto] items-center gap-3 px-4 py-3.5 text-left transition-colors duration-200 ease-out hover:bg-tint sm:px-5"
              >
                <span
                  className="grid h-[34px] w-[52px] place-items-center rounded-[5px] font-cond text-[19px] font-bold leading-none tracking-[0.02em]"
                  style={{ backgroundColor: ZONE_BY_CODE[d.code].color, color: ZONE_BY_CODE[d.code].on }}
                >
                  {d.code}
                </span>
                <span className="min-w-0">
                  <span className="block text-[15.5px] font-semibold text-ink">
                    {displayTitle(d.title)}
                    {d.tier ? <span className="ml-2 text-[13px] font-medium text-ink-3">{d.tier}</span> : null}
                  </span>
                  <span className="mt-0.5 block truncate text-[13.5px] text-ink-2">
                    {d.sections.map((s) => s.title).join(" · ")}
                  </span>
                </span>
                <ChevronRight className="h-5 w-5 text-ink-3 transition-transform duration-200 ease-out group-hover:translate-x-0.5" />
              </button>
            </li>
          ))}
        </ul>
      </section>

      <p className="hidden flex-wrap items-center gap-x-4 gap-y-2 text-[13.5px] text-ink-2 lg:flex">
        <span><Kbd>↵</Kbd> Ask</span>
        <span><Kbd>⇧</Kbd><Kbd>↵</Kbd> New line</span>
        <span><Kbd>/</Kbd> Jump to the query field</span>
        <span className="ml-auto text-ink-3">Event staff retain final operational authority.</span>
      </p>
    </div>
  );
}

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="mr-1 inline-grid h-[22px] min-w-[22px] place-items-center rounded border border-line-strong bg-white px-1 font-sans text-[13.5px] font-semibold text-ink">
      {children}
    </kbd>
  );
}
