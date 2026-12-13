// Ghar helper: the Gemini connection.
// Two ways to reach Gemini, chosen in config.js:
//   1. proxyUrl set   -> requests go to your Cloudflare Worker, which holds the API key (recommended for the public link)
//   2. no proxyUrl    -> a tester can paste their own key in the menu (AI settings); it is kept only in their browser
// If neither is set, or Gemini fails, app.js falls back to simple keyword rules, so the page always works.
window.GharAI = (() => {
  const cfg = Object.assign({ proxyUrl: "", model: "gemini-3.5-flash-lite", allowOwnKey: true }, window.GHAR_CONFIG || {});
  const KEY_STORE = "ghar-gemini-key";

  function ownKey() { try { return localStorage.getItem(KEY_STORE) || ""; } catch (e) { return ""; } }
  function setKey(k) { try { k ? localStorage.setItem(KEY_STORE, k.trim()) : localStorage.removeItem(KEY_STORE); } catch (e) {} }
  function mode() { return cfg.proxyUrl ? "proxy" : (cfg.allowOwnKey && ownKey() ? "key" : "off"); }

  async function call(body) {
    const m = mode();
    let url, headers = { "Content-Type": "application/json" };
    if (m === "proxy") url = cfg.proxyUrl;
    else if (m === "key") {
      url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cfg.model)}:generateContent`;
      headers["x-goog-api-key"] = ownKey();
    } else throw Object.assign(new Error("AI is off"), { status: 0 });

    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 25000);
    let r;
    try { r = await fetch(url, { method: "POST", headers, body: JSON.stringify(body), signal: ctl.signal }); }
    finally { clearTimeout(timer); }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error((j.error && j.error.message) || `HTTP ${r.status}`), { status: r.status });
    return j;
  }

  // Runs one user turn with function calling. tools: [{name, description, parameters?, execute(args)}]
  // history: Gemini "contents" turns of plain text, oldest first, starting with a user turn.
  async function run({ system, history, tools }) {
    const contents = history.map(t => ({ role: t.role, parts: t.parts.map(p => ({ ...p })) }));
    const functionDeclarations = tools.map(t => {
      const d = { name: t.name, description: t.description };
      if (t.parameters) d.parameters = t.parameters; // no-argument tools leave parameters out
      return d;
    });
    for (let step = 0; step < 4; step++) {
      const j = await call({
        systemInstruction: { parts: [{ text: system }] },
        contents,
        tools: [{ functionDeclarations }]
      });
      const content = j.candidates && j.candidates[0] && j.candidates[0].content;
      if (!content || !content.parts) throw Object.assign(new Error("Empty reply from Gemini"), { status: 502 });
      const calls = content.parts.filter(p => p.functionCall);
      if (!calls.length) return content.parts.filter(p => p.text && !p.thought).map(p => p.text).join("").trim();
      contents.push(content); // the model turn goes back unchanged, which keeps any thought signatures
      contents.push({
        role: "user",
        parts: calls.map(p => {
          const fc = p.functionCall, tool = tools.find(t => t.name === fc.name);
          let res;
          try { res = tool ? tool.execute(fc.args || {}) : { error: "unknown tool" }; }
          catch (e) { res = { error: String((e && e.message) || e) }; }
          const functionResponse = { name: fc.name, response: res && typeof res === "object" && !Array.isArray(res) ? res : { result: res } };
          if (fc.id) functionResponse.id = fc.id;
          return { functionResponse };
        })
      });
    }
    return "";
  }

  // One-shot JSON answer (used by the Discovery engine's AI coder).
  async function json(prompt) {
    const j = await call({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json" }
    });
    const parts = (j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || [];
    const text = parts.filter(p => p.text && !p.thought).map(p => p.text).join("").trim().replace(/^```(json)?|```$/g, "");
    return JSON.parse(text);
  }

  return { cfg, mode, run, json, ownKey, setKey };
})();
