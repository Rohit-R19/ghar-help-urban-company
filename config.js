// Ghar helper settings. This file is public on GitHub Pages:
// NEVER put your Gemini API key here. The key lives in the Cloudflare Worker (see README).
window.GHAR_CONFIG = {
  // Your Cloudflare Worker URL, for example "https://ghar-helper-proxy.yourname.workers.dev".
  // Leave it "" and the page runs in keyword mode (or with a tester's own key, below).
  proxyUrl: "https://ghar-helper-proxy.thisisrohit-r.workers.dev/",

  // Model used when a tester pastes their own key. With a proxy, the Worker's MODEL setting decides instead.
  model: "gemini-3.5-flash-lite",

  // Show "AI settings" in the menu so someone can paste their own Gemini key (kept only in their browser).
  allowOwnKey: true
};
