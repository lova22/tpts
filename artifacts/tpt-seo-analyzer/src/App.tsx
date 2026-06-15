import { useState } from "react";
import Sidebar from "./content/Sidebar";
import type { ProductData } from "./content/scraper";
import type { CompetitorResult } from "./content/competitors";

const MOCK_PRODUCT: ProductData = {
  title: "3rd Grade Multiplication Worksheets | Math Centers Activities Bundle",
  titleFound: true,
  description: "This comprehensive bundle includes 24 multiplication worksheets designed specifically for 3rd grade students aligned with Common Core Standards.",
  descriptionWordCount: 86,
  price: "$6.50",
  tags: ["Math", "Grade 3", "Multiplication", "Worksheets", "Common Core", "Math Centers", "Activities"],
  estimatedSales: 98,
  estimatedRevenue: 637,
  seoScore: 72,
  breakdown: {
    titleScore: 30, titleMax: 30, titleNote: "Great length (67 chars)",
    descScore: 18, descMax: 40, descNote: "Too short — aim for 150+ words (86)",
    tagsScore: 15, tagsMax: 20, tagsNote: "7 tags — good, try to add more",
    priceScore: 9, priceMax: 10, priceNote: "Price set: $6.50",
  },
  suggestions: [
    "Grow your description to at least 150 words (currently 86).",
    "Add more grade-level and subject tags. Aim for at least 5–8 tags.",
  ],
};

function buildMockCompetitors(keyword: string): CompetitorResult {
  const kw = keyword || "Multiplication Worksheets";
  return {
    keyword: kw,
    currentRank: 3,
    products: [
      { rank: 1, title: `${kw} | 100+ Printable Practice Pages for Grades 2–4`, price: "$5.00", estimatedScore: 88 },
      { rank: 2, title: `Differentiated ${kw} Activities | 3 Levels Print and Digital`, price: "$7.25", estimatedScore: 81 },
      { rank: 3, title: "3rd Grade Multiplication Worksheets | Math Centers Activities Bundle", price: "$6.50", estimatedScore: 72, isCurrent: true },
      { rank: 4, title: `${kw} Fluency Games and Centers | No Prep Resource Pack`, price: "$4.50", estimatedScore: 67 },
      { rank: 5, title: `${kw} Word Problems | Real World Math Application`, price: "$4.25", estimatedScore: 61 },
      { rank: 6, title: `${kw} Interactive Notebook Foldables`, price: "$3.75", estimatedScore: 54 },
    ],
  };
}

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f7f7f7] font-sans">
      {/* Fake TPT-style product page */}
      <div className="max-w-4xl mx-auto px-4 py-8 pr-[316px]">

        {/* Fake breadcrumb */}
        <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-4">
          <span className="text-green-600 hover:underline cursor-pointer">Math</span>
          <span>›</span>
          <span className="text-green-600 hover:underline cursor-pointer">Basic Operations</span>
          <span>›</span>
          <span>Multiplication</span>
        </div>

        <div className="flex gap-6">
          {/* Fake product thumbnail */}
          <div className="w-40 h-52 rounded-lg bg-gradient-to-br from-indigo-100 to-purple-100 border border-slate-200 flex items-center justify-center shrink-0">
            <div className="text-center p-3">
              <div className="text-3xl mb-1">📚</div>
              <div className="text-xs font-bold text-indigo-700 leading-tight">3rd Grade Multiplication Bundle</div>
            </div>
          </div>

          {/* Fake product info */}
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold text-slate-800 leading-snug mb-2">
              3rd Grade Multiplication Worksheets | Math Centers Activities Bundle
            </h1>
            <div className="flex items-center gap-1.5 mb-2">
              {[1,2,3,4,5].map(i=><span key={i} className="text-yellow-400 text-sm">★</span>)}
              <span className="text-xs text-slate-500 ml-1">(247 ratings)</span>
            </div>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xl font-bold text-slate-800">$6.50</span>
              <span className="text-xs text-slate-400 line-through">$9.00</span>
              <span className="text-xs text-green-600 font-semibold bg-green-50 px-1.5 py-0.5 rounded">28% off</span>
            </div>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {["Math","Grade 3","Multiplication","Worksheets"].map(t=>(
                <span key={t} className="px-2 py-0.5 rounded-full text-xs bg-slate-100 text-slate-600 border border-slate-200">{t}</span>
              ))}
            </div>

            {/* ↓ This is where the extension injects the green button on real TPT pages ↓ */}
            <div className="flex flex-col gap-2">
              <button className="w-full py-2.5 px-4 rounded-lg bg-green-700 text-white text-sm font-bold cursor-pointer">
                Add to Cart
              </button>
              {/* Injected action button */}
              {!sidebarOpen ? (
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-white text-sm font-bold cursor-pointer transition-all"
                  style={{ background: "#16a34a", boxShadow: "0 2px 12px rgba(22,163,74,0.4)" }}
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                  </svg>
                  Analyze SEO
                </button>
              ) : (
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold cursor-pointer transition-all bg-slate-700 text-white"
                >
                  Close Analyzer
                </button>
              )}
            </div>

            {/* Preview hint */}
            <div className="mt-3 p-2.5 rounded-lg bg-indigo-50 border border-indigo-100">
              <p className="text-xs text-indigo-600 leading-relaxed">
                <strong>Preview mode:</strong> This simulates the TPT product page. On the real site, the green "Analyze SEO" button is injected directly into the page DOM next to the cart button.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Sidebar panel */}
      <div className="fixed top-0 right-0 w-[300px] h-screen shadow-2xl border-l border-slate-700/50">
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          onAnalyze={async () => MOCK_PRODUCT}
          onFetchCompetitors={async (_title, _score, kw) => buildMockCompetitors(kw ?? "")}
        />
      </div>
    </div>
  );
}
