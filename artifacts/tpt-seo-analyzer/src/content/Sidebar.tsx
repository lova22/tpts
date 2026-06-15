import { useState, useRef } from "react";
import type { ProductData } from "./scraper";
import type { CompetitorResult } from "./competitors";

// ─── Icons ────────────────────────────────────────────────────────────────────

function Spinner({ size = 5 }: { size?: number }) {
  return (
    <svg className={`animate-spin w-${size} h-${size} text-white`} fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
    </svg>
  );
}

function TrendUpIcon() {
  return (
    <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" />
    </svg>
  );
}

// ─── Analysis sub-components ──────────────────────────────────────────────────

function CircularProgress({ value, max }: { value: number; max: number }) {
  const pct = value / max;
  const r = 36;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - pct);
  const color = pct >= 0.8 ? "#22c55e" : pct >= 0.6 ? "#f59e0b" : "#ef4444";
  const label = pct >= 0.8 ? "Great" : pct >= 0.6 ? "Fair" : "Needs Work";
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative w-24 h-24">
        <svg className="w-24 h-24 -rotate-90" viewBox="0 0 88 88">
          <circle cx="44" cy="44" r={r} fill="none" stroke="#1e293b" strokeWidth="8" />
          <circle cx="44" cy="44" r={r} fill="none" stroke={color} strokeWidth="8"
            strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
            style={{ transition: "stroke-dashoffset 1s ease" }} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-white">{value}</span>
          <span className="text-xs text-slate-400">/{max}</span>
        </div>
      </div>
      <span className="text-xs font-medium" style={{ color }}>{label}</span>
    </div>
  );
}

function ScoreBar({ score, max, label }: { score: number; max: number; label: string }) {
  const pct = Math.round((score / max) * 100);
  const color = pct >= 80 ? "bg-emerald-500" : pct >= 60 ? "bg-amber-500" : "bg-rose-500";
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-400">{label}</span>
        <span className="text-xs font-semibold text-white">{score}/{max}</span>
      </div>
      <div className="w-full h-1.5 rounded-full bg-slate-700">
        <div className={`h-1.5 rounded-full ${color}`}
          style={{ width: `${pct}%`, transition: "width 0.8s ease" }} />
      </div>
    </div>
  );
}

// ─── Paywall overlay ──────────────────────────────────────────────────────────

const PRO_FEATURES = [
  "AI Title & Description Optimization",
  "Product Rank Checker",
  "Unlimited Keyword Searches",
  "Store Audit",
];

function ProPaywall({ data }: { data: ProductData }) {
  return (
    <div className="flex flex-col gap-3">
      {/* Blurred preview of hidden content */}
      <div className="relative rounded-xl overflow-hidden">
        <div className="pro-blur flex flex-col gap-3 p-3 bg-slate-800/40">
          {/* Fake score bars */}
          <div className="flex flex-col gap-2.5">
            {["Title","Description","Tags","Price"].map((l,i)=>(
              <div key={l} className="flex flex-col gap-1">
                <div className="flex justify-between">
                  <span className="text-xs text-slate-400">{l}</span>
                  <span className="text-xs text-white">—</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-700">
                  <div className="h-1.5 rounded-full bg-indigo-500" style={{ width: `${[88,55,70,100][i]}%` }} />
                </div>
              </div>
            ))}
          </div>
          {/* Fake metric cards */}
          <div className="grid grid-cols-2 gap-2">
            {["Description","Price"].map((l,i)=>(
              <div key={l} className="rounded-xl bg-slate-800 border border-slate-700/50 p-3">
                <span className="text-xs text-slate-400 block mb-1">{l}</span>
                <span className="text-2xl font-bold text-white">{["•••","$•.••"][i]}</span>
              </div>
            ))}
          </div>
          {/* Fake sales */}
          <div className="rounded-xl bg-slate-800 border border-slate-700/50 p-3">
            <span className="text-xs text-slate-400 block mb-2">Est. Monthly Sales</span>
            <div className="text-3xl font-bold text-white">•••</div>
          </div>
          {/* Fake tags */}
          <div className="rounded-xl bg-slate-800 border border-slate-700/50 p-3">
            <span className="text-xs text-slate-400 block mb-2">Detected Tags</span>
            <div className="flex flex-wrap gap-1.5">
              {["• • •","• • •","• • •","• • •"].map((t,i)=>(
                <span key={i} className="px-2.5 py-1 rounded-full text-xs bg-indigo-500/15 text-indigo-300 border border-indigo-500/25">{t}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Lock overlay */}
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/75 backdrop-blur-[2px] rounded-xl px-4 py-5 gap-3">
          <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center">
            <LockIcon />
          </div>
          <div className="text-center">
            <p className="text-sm font-bold text-white">Unlock Pro Features</p>
            <p className="text-xs text-slate-400 mt-0.5">See what's holding your listing back</p>
          </div>
          <ul className="w-full flex flex-col gap-1.5">
            {PRO_FEATURES.map((feat) => (
              <li key={feat} className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center shrink-0">
                  <svg className="w-2.5 h-2.5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75" />
                  </svg>
                </div>
                <span className="text-xs text-slate-300">{feat}</span>
              </li>
            ))}
          </ul>
          <button className="w-full py-2.5 px-4 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-sm font-bold transition-all cursor-pointer shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            Upgrade to Pro
          </button>
          <p className="text-[10px] text-slate-600">Cancel anytime · Billed monthly</p>
        </div>
      </div>
    </div>
  );
}

// ─── Competitor row ───────────────────────────────────────────────────────────

function scoreColor(s: number) {
  return s >= 80 ? "#22c55e" : s >= 60 ? "#f59e0b" : "#ef4444";
}

function CompetitorRow({ product }: { product: CompetitorResult["products"][0] }) {
  const color = scoreColor(product.estimatedScore);
  const isCurrent = product.isCurrent;
  return (
    <div className={`rounded-lg p-2.5 border ${isCurrent ? "border-indigo-500/60 bg-indigo-500/10" : "border-slate-700/50 bg-slate-800/60"}`}>
      <div className="flex items-start gap-2 mb-1.5">
        <span className={`text-xs font-bold shrink-0 w-4 text-right ${isCurrent ? "text-indigo-400" : "text-slate-500"}`}>#{product.rank}</span>
        <p className={`text-xs leading-snug line-clamp-2 flex-1 min-w-0 ${isCurrent ? "text-indigo-200 font-medium" : "text-slate-300"}`}>
          {product.title}{isCurrent && <span className="ml-1 text-indigo-400 font-semibold">(You)</span>}
        </p>
      </div>
      <div className="flex items-center gap-2 pl-6">
        <div className="flex-1 h-1.5 rounded-full bg-slate-700 overflow-hidden">
          <div className="h-1.5 rounded-full" style={{ width: `${product.estimatedScore}%`, backgroundColor: color, transition: "width 1s ease" }} />
        </div>
        <span className="text-xs font-bold shrink-0" style={{ color }}>{product.estimatedScore}</span>
        {product.price && <span className="text-xs text-slate-500 shrink-0">{product.price}</span>}
      </div>
    </div>
  );
}

function RankBadge({ rank, total }: { rank: number; total: number }) {
  const top = rank / total;
  const cls = top <= 0.33 ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
            : top <= 0.66 ? "bg-amber-500/15 border-amber-500/30 text-amber-400"
                          : "bg-rose-500/15 border-rose-500/30 text-rose-400";
  const label = top <= 0.33 ? "Top performer" : top <= 0.66 ? "Mid field" : "Needs improvement";
  return (
    <div className={`flex items-center justify-between px-3 py-2 rounded-lg border ${cls}`}>
      <span className="text-xs font-medium">{label}</span>
      <span className="text-sm font-bold">#{rank} <span className="text-xs font-normal opacity-70">of {total}</span></span>
    </div>
  );
}

// ─── Pro placeholder tab content ──────────────────────────────────────────────

function ProTabPlaceholder({ icon, title, desc, bullets }: {
  icon: React.ReactNode; title: string; desc: string; bullets: string[];
}) {
  return (
    <div className="flex flex-col items-center gap-4 py-8 px-2">
      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-violet-500/20 border border-indigo-500/30 flex items-center justify-center">
        {icon}
      </div>
      <div className="text-center">
        <p className="text-sm font-bold text-white">{title}</p>
        <p className="text-xs text-slate-400 mt-1 leading-relaxed">{desc}</p>
      </div>
      <ul className="w-full flex flex-col gap-2">
        {bullets.map((b) => (
          <li key={b} className="flex items-center gap-2 text-xs text-slate-300">
            <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
            {b}
          </li>
        ))}
      </ul>
      <button className="w-full py-2.5 px-4 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-sm font-bold transition-all cursor-pointer shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
        Upgrade to Pro
      </button>
    </div>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────

type Tab = "analysis" | "competitors" | "keywords" | "conversion";
type AnalysisState = "idle" | "loading" | "done";
type CompState = "idle" | "loading" | "done";

interface SidebarProps {
  onClose: () => void;
  isOpen: boolean;
  onAnalyze: () => Promise<ProductData>;
  onFetchCompetitors: (title: string, score: number, keyword?: string) => Promise<CompetitorResult>;
}

export default function Sidebar({ onClose, isOpen, onAnalyze, onFetchCompetitors }: SidebarProps) {
  const [tab, setTab] = useState<Tab>("analysis");
  const [analysisState, setAnalysisState] = useState<AnalysisState>("idle");
  const [compState, setCompState] = useState<CompState>("idle");
  const [data, setData] = useState<ProductData | null>(null);
  const [competitors, setCompetitors] = useState<CompetitorResult | null>(null);
  const [kwInput, setKwInput] = useState("");
  const kwRef = useRef<HTMLInputElement>(null);

  const handleAnalyze = async () => {
    if (analysisState === "loading") return;
    setAnalysisState("loading");
    setCompState("idle");
    setCompetitors(null);
    try {
      const [result] = await Promise.all([onAnalyze(), new Promise((r) => setTimeout(r, 800))]);
      setData(result);
      setAnalysisState("done");
      setKwInput(result.title);
    } catch { setAnalysisState("idle"); }
  };

  const doFetchCompetitors = async (customKw?: string) => {
    if (!data || compState === "loading") return;
    setCompState("loading");
    try {
      const result = await onFetchCompetitors(data.title, data.seoScore, customKw);
      setCompetitors(result);
      setCompState("done");
      setKwInput(result.keyword);
    } catch { setCompState("idle"); }
  };

  const handleTabClick = (t: Tab) => {
    setTab(t);
    if (t === "competitors" && compState === "idle" && data) doFetchCompetitors();
  };

  const handleKwSearch = () => {
    if (kwInput.trim()) doFetchCompetitors(kwInput.trim());
  };

  const TABS: { id: Tab; label: string; pro?: boolean }[] = [
    { id: "analysis",    label: "Analysis" },
    { id: "competitors", label: "Competitors" },
    { id: "keywords",    label: "Keywords",   pro: true },
    { id: "conversion",  label: "Conversion", pro: true },
  ];

  return (
    <div className={`sidebar-panel flex flex-col h-full w-full bg-slate-900 text-white ${isOpen ? "is-open" : ""}`}
      style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700/60 bg-slate-800/80 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded bg-indigo-500 flex items-center justify-center shrink-0">
            <SearchIcon />
          </div>
          <span className="text-sm font-semibold text-white tracking-tight">TPT SEO Analyzer</span>
          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-gradient-to-r from-indigo-500 to-violet-500 text-white uppercase tracking-wide">Pro</span>
        </div>
        <button onClick={onClose} className="w-7 h-7 rounded-md flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-700 transition-colors cursor-pointer" aria-label="Close">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Tabs — always visible */}
      <div className="flex border-b border-slate-700/60 shrink-0">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => handleTabClick(t.id)}
            className={`flex-1 py-2 text-[10px] font-semibold transition-colors cursor-pointer border-b-2 relative ${
              tab === t.id ? "border-indigo-500 text-indigo-400" : "border-transparent text-slate-500 hover:text-slate-300"
            }`}
          >
            {t.label}
            {t.pro && (
              <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-violet-500" />
            )}
          </button>
        ))}
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">

        {/* ── ANALYSIS TAB ── */}
        {tab === "analysis" && (
          <>
            <button
              onClick={handleAnalyze}
              disabled={analysisState === "loading"}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-70"
            >
              {analysisState === "loading" ? (
                <><Spinner /><span>Analyzing page...</span></>
              ) : analysisState === "done" ? (
                <><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg><span>Re-analyze</span></>
              ) : (
                <><SearchIcon /><span>Analyze Product</span></>
              )}
            </button>

            {analysisState === "done" && data && (
              <div className="flex flex-col gap-3 animate-in fade-in slide-in-from-bottom-2 duration-400">
                {/* Title card */}
                <div className="rounded-xl bg-slate-800 border border-slate-700/50 p-3">
                  <span className="text-xs text-slate-400 uppercase tracking-wider block mb-1.5">Detected Title</span>
                  <p className={`text-xs leading-relaxed line-clamp-3 ${data.titleFound ? "text-slate-200" : "text-slate-500 italic"}`}>{data.title}</p>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-700/50">
                    <span className="text-xs text-slate-500">{data.title.length} chars</span>
                    <span className={`text-xs font-medium ${data.title.length >= 40 && data.title.length <= 80 ? "text-emerald-400" : "text-amber-400"}`}>
                      {data.title.length >= 40 && data.title.length <= 80 ? "✓ Optimal" : "Aim 40–80 chars"}
                    </span>
                  </div>
                </div>

                {/* SEO score — free */}
                <div className="rounded-xl bg-slate-800 border border-slate-700/50 p-4 flex flex-col items-center gap-2">
                  <CircularProgress value={data.seoScore} max={100} />
                  <div className="w-full flex flex-col gap-1.5 mt-1">
                    {[
                      { label: "Title quality",    pct: Math.round((data.breakdown.titleScore / data.breakdown.titleMax) * 100) },
                      { label: "Content depth",   pct: Math.round((data.breakdown.descScore  / data.breakdown.descMax)  * 100) },
                    ].map(({ label, pct }) => (
                      <div key={label} className="flex items-center gap-2">
                        <span className="text-xs text-slate-500 w-24 shrink-0">{label}</span>
                        <div className="flex-1 h-1 rounded-full bg-slate-700">
                          <div className={`h-1 rounded-full ${pct >= 80 ? "bg-emerald-500" : pct >= 60 ? "bg-amber-500" : "bg-rose-500"}`}
                            style={{ width: `${pct}%`, transition: "width 0.8s ease" }} />
                        </div>
                        <span className="text-xs text-slate-400 shrink-0 w-8 text-right">{pct}%</span>
                      </div>
                    ))}
                  </div>
                  {/* Hint */}
                  <p className="text-xs text-slate-500 text-center mt-1">
                    {data.seoScore < 60 ? "3 critical issues found" : data.seoScore < 80 ? "2 areas need improvement" : "Your listing is well-optimized"}
                    {" "}— <span className="text-indigo-400 cursor-pointer">see details ↓</span>
                  </p>
                </div>

                {/* Pro paywall */}
                <ProPaywall data={data} />
              </div>
            )}

            {analysisState === "idle" && (
              <div className="flex-1 flex flex-col items-center justify-center py-10 gap-3">
                <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center">
                  <svg className="w-6 h-6 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
                  </svg>
                </div>
                <p className="text-sm text-slate-500 text-center max-w-[160px] leading-relaxed">Click Analyze Product to scan this listing</p>
              </div>
            )}
          </>
        )}

        {/* ── COMPETITORS TAB ── */}
        {tab === "competitors" && (
          <div className="flex flex-col gap-3">
            {/* Keyword search input */}
            <div className="flex gap-2">
              <input
                ref={kwRef}
                className="kw-input flex-1"
                value={kwInput}
                onChange={(e) => setKwInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleKwSearch()}
                placeholder="Enter keyword to search…"
                disabled={compState === "loading"}
              />
              <button
                onClick={handleKwSearch}
                disabled={compState === "loading" || !kwInput.trim()}
                className="w-9 h-9 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center text-white transition-colors cursor-pointer shrink-0"
                title="Search"
              >
                {compState === "loading" ? <Spinner size={4} /> : <SearchIcon />}
              </button>
            </div>

            {!data && compState === "idle" && (
              <div className="text-center py-8">
                <p className="text-xs text-slate-500">Run Analysis first to compare with competitors.</p>
              </div>
            )}

            {compState === "loading" && (
              <div className="flex flex-col items-center justify-center py-12 gap-4">
                <Spinner size={8} />
                <div className="text-center">
                  <p className="text-sm text-slate-300 font-medium">Finding competitors...</p>
                  <p className="text-xs text-slate-500 mt-1">Searching TPT for "{kwInput}"</p>
                </div>
              </div>
            )}

            {compState === "done" && competitors && (
              <div className="flex flex-col gap-3 animate-in fade-in slide-in-from-bottom-2 duration-400">
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800 border border-slate-700/50">
                  <SearchIcon />
                  <span className="text-xs text-slate-400">Results for: </span>
                  <span className="text-xs text-white font-medium truncate">"{competitors.keyword}"</span>
                </div>

                <RankBadge rank={competitors.currentRank} total={competitors.products.length} />

                <div className="flex items-center justify-end gap-3 px-1">
                  {[["#22c55e","≥80"],["#f59e0b","60–79"],["#ef4444","<60"]].map(([c,l])=>(
                    <div key={l} className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full" style={{ background: c }} />
                      <span className="text-[10px] text-slate-500">{l}</span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col gap-2">
                  {competitors.products.map((p) => <CompetitorRow key={p.rank} product={p} />)}
                </div>

                {(() => {
                  const topScore = competitors.products[0]?.estimatedScore ?? 0;
                  const myScore = data?.seoScore ?? 0;
                  const gap = topScore - myScore;
                  if (gap <= 0) return (
                    <div className="rounded-xl bg-emerald-500/8 border border-emerald-500/20 p-3">
                      <p className="text-xs text-emerald-300 leading-relaxed">🏆 Your product leads this keyword!</p>
                    </div>
                  );
                  return (
                    <div className="rounded-xl bg-slate-800 border border-slate-700/50 p-3">
                      <p className="text-xs text-slate-300 leading-relaxed">
                        <span className="text-white font-semibold">{gap} point gap</span> to #1. Expand your description and add {Math.max(0, 8 - (data?.tags.length ?? 0))} more keyword tags to close it.
                      </p>
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
        )}

        {/* ── KEYWORD TOOL TAB (Pro) ── */}
        {tab === "keywords" && (
          <ProTabPlaceholder
            icon={<svg className="w-7 h-7 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.249 2.998 2.846 3.143L5.25 20.25l5.25-3h6a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0016.5 4.5h-9a2.25 2.25 0 00-2.25 2.25v6z" /></svg>}
            title="Keyword Tool"
            desc="Discover high-traffic, low-competition keywords for your TPT listings to maximize organic reach."
            bullets={["Search volume estimates for any keyword","Keyword difficulty scores","Trending & seasonal keyword suggestions","Competitor keyword gaps"]}
          />
        )}

        {/* ── CONVERSION ANALYSIS TAB (Pro) ── */}
        {tab === "conversion" && (
          <ProTabPlaceholder
            icon={<svg className="w-7 h-7 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" /></svg>}
            title="Conversion Analysis"
            desc="Analyze your product preview image, cover design, and pricing against top sellers to boost your conversion rate."
            bullets={["Cover image quality score","Price positioning vs. competitors","Review velocity analysis","Click-through rate estimator"]}
          />
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-2.5 border-t border-slate-700/60 flex items-center justify-between shrink-0">
        <span className="text-[10px] text-slate-600">TPT SEO Analyzer v1.1</span>
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span className="text-[10px] text-slate-600">Active</span>
        </div>
      </div>
    </div>
  );
}
