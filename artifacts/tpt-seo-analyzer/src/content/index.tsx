import { createRoot } from "react-dom/client";
import Sidebar from "./Sidebar";
import { scrapeProduct } from "./scraper";
import { fetchCompetitors } from "./competitors";
import sidebarStyles from "./sidebar.css?inline";

// ─── Selectors to find a good injection point on TPT product pages ────────────

const ACTION_BTN_ANCHOR_SELECTORS = [
  '[data-testid="add-to-cart-button"]',
  '[data-testid="buy-now-button"]',
  '[class*="AddToCart"]',
  '[class*="add-to-cart"]',
  '[class*="BuyButton"]',
  '[class*="buy-button"]',
  '[class*="CartButton"]',
  '[class*="ProductActions"]',
  '[class*="product-actions"]',
  '[class*="ResourceActions"]',
  'button[class*="checkout" i]',
  'button[class*="purchase" i]',
];

const INJECT_AFTER_SELECTORS = [
  '[data-testid="resource-price"]',
  '[data-testid="product-price"]',
  '[class*="PriceDisplay"]',
  '[class*="ResourcePrice"]',
  'h1',
];

// ─── Inject the green "Analyze SEO" action button into the TPT page DOM ───────

function createActionButton(onClick: () => void): HTMLElement {
  const btn = document.createElement("button");
  btn.id = "tpt-seo-action-btn";
  btn.innerHTML = `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
    </svg>
    <span>Analyze SEO</span>
  `;
  btn.style.cssText = [
    "display: inline-flex",
    "align-items: center",
    "gap: 6px",
    "background: #16a34a",
    "color: #ffffff",
    "border: none",
    "border-radius: 8px",
    "padding: 10px 16px",
    "font-size: 13px",
    "font-weight: 700",
    "font-family: Inter, system-ui, sans-serif",
    "cursor: pointer",
    "box-shadow: 0 2px 12px rgba(22,163,74,0.4)",
    "transition: background 0.15s, transform 0.1s, box-shadow 0.15s",
    "z-index: 10000",
    "white-space: nowrap",
    "letter-spacing: 0.01em",
    "margin-top: 10px",
    "width: 100%",
    "justify-content: center",
  ].join(";");

  btn.addEventListener("mouseenter", () => {
    btn.style.background = "#15803d";
    btn.style.boxShadow = "0 4px 20px rgba(22,163,74,0.5)";
    btn.style.transform = "translateY(-1px)";
  });
  btn.addEventListener("mouseleave", () => {
    btn.style.background = "#16a34a";
    btn.style.boxShadow = "0 2px 12px rgba(22,163,74,0.4)";
    btn.style.transform = "translateY(0)";
  });
  btn.addEventListener("click", onClick);
  return btn;
}

// ─── Inject sidebar into a Shadow DOM ─────────────────────────────────────────

function buildSidebar() {
  let isOpen = false;
  const host = document.createElement("div");
  host.id = "tpt-seo-analyzer-host";
  host.style.cssText = [
    "position: fixed",
    "top: 0",
    "right: 0",
    "width: 300px",
    "height: 100vh",
    "z-index: 2147483647",
    "pointer-events: none",
    "overflow: hidden",
  ].join(";");
  document.body.appendChild(host);

  const shadow = host.attachShadow({ mode: "open" });
  const styleEl = document.createElement("style");
  styleEl.textContent = sidebarStyles;
  shadow.appendChild(styleEl);

  const container = document.createElement("div");
  container.style.cssText = [
    "width: 100%",
    "height: 100%",
    "pointer-events: auto",
    "box-shadow: -4px 0 24px rgba(0,0,0,0.4)",
    "overflow: hidden",
    "display: flex",
    "flex-direction: column",
  ].join(";");
  shadow.appendChild(container);

  const open = () => {
    host.style.pointerEvents = "none";
    container.style.pointerEvents = "auto";
    // React re-render via callback
    isOpen = true;
    rerender();
  };

  const close = () => {
    isOpen = false;
    rerender();
    // After slide-out, hide host pointer events
    setTimeout(() => { if (!isOpen) host.style.pointerEvents = "none"; }, 350);
  };

  const root = createRoot(container);

  function rerender() {
    root.render(
      <Sidebar
        isOpen={isOpen}
        onClose={close}
        onAnalyze={async () => scrapeProduct()}
        onFetchCompetitors={(title, score, kw) => fetchCompetitors(title, score, kw)}
      />
    );
  }

  rerender();
  return { open, close };
}

// ─── Main injection logic ─────────────────────────────────────────────────────

function injectExtension() {
  if (document.getElementById("tpt-seo-action-btn")) return;

  const { open } = buildSidebar();

  const actionBtn = createActionButton(() => {
    open();
  });

  // Try to insert near a meaningful anchor element
  let inserted = false;

  for (const sel of ACTION_BTN_ANCHOR_SELECTORS) {
    const el = document.querySelector(sel);
    if (el?.parentElement) {
      el.parentElement.insertBefore(actionBtn, el.nextSibling);
      inserted = true;
      break;
    }
  }

  if (!inserted) {
    for (const sel of INJECT_AFTER_SELECTORS) {
      const el = document.querySelector(sel);
      if (el?.parentElement) {
        el.parentElement.insertBefore(actionBtn, el.nextSibling);
        inserted = true;
        break;
      }
    }
  }

  if (!inserted) {
    // Fallback: floating pill in bottom-right corner (not covering the sidebar)
    actionBtn.style.cssText = actionBtn.style.cssText.replace("width: 100%;", "width: auto;");
    actionBtn.style.position = "fixed";
    actionBtn.style.bottom = "24px";
    actionBtn.style.right = "316px";
    actionBtn.style.zIndex = "2147483646";
    actionBtn.style.marginTop = "0";
    document.body.appendChild(actionBtn);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", injectExtension);
} else {
  injectExtension();
}
