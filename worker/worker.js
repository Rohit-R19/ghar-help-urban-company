// Ghar helper AI proxy: a Cloudflare Worker that keeps your Gemini API key secret.
// The web page sends the chat to this Worker; the Worker adds the key and forwards it to Gemini.
//
// Settings (Cloudflare dashboard > your Worker > Settings > Variables and Secrets):
//   GEMINI_API_KEY   (Secret)  your key from Google AI Studio
//   ALLOWED_ORIGINS  (Text)    comma-separated sites allowed to use this proxy,
//                              e.g. "https://yourname.github.io,http://localhost:8000"
//   MODEL            (Text)    optional, defaults to gemini-3.5-flash-lite

const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const MAX_BODY_BYTES = 80000;

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowed = (env.ALLOWED_ORIGINS || "").split(",").map(s => s.trim().replace(/\/$/, "")).filter(Boolean);
    const originOk = allowed.includes(origin);
    const cors = {
      "Access-Control-Allow-Origin": originOk ? origin : (allowed[0] || ""),
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
      "Vary": "Origin"
    };
    const reply = (status, obj) => new Response(JSON.stringify(obj), { status, headers: { ...cors, "Content-Type": "application/json" } });

    if (request.method === "OPTIONS") return new Response(null, { status: originOk ? 204 : 403, headers: cors });
    if (!originOk) return reply(403, { error: { message: "This site is not allowed to use the proxy. Add it to ALLOWED_ORIGINS." } });
    if (request.method !== "POST") return reply(405, { error: { message: "Use POST." } });
    if (!env.GEMINI_API_KEY) return reply(500, { error: { message: "GEMINI_API_KEY is not set on the Worker." } });

    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) return reply(413, { error: { message: "Request too large." } });
    let body;
    try { body = JSON.parse(raw); } catch (e) { return reply(400, { error: { message: "Invalid JSON." } }); }

    // Forward only the fields the page needs, so the proxy can't be used for anything else.
    const payload = {
      systemInstruction: body.systemInstruction,
      contents: Array.isArray(body.contents) ? body.contents.slice(-24) : [],
      tools: body.tools
    };
    if (body.generationConfig && body.generationConfig.responseMimeType === "application/json") {
      payload.generationConfig = { responseMimeType: "application/json" };
    }
    const model = env.MODEL || DEFAULT_MODEL;
    const upstream = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
      body: JSON.stringify(payload)
    });
    return new Response(await upstream.text(), { status: upstream.status, headers: { ...cors, "Content-Type": "application/json" } });
  }
};
