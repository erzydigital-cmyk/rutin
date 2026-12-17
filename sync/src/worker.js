/**
 * rutin-sync — Cloudflare Worker + KV
 * Tek anahtarlı durum deposu: GET/PUT /state
 * İstemci tarafında birleşik (merge) yapılır; worker sadece saklar.
 */
const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET,PUT,OPTIONS",
  "access-control-allow-headers": "content-type,x-sync-key",
  "access-control-max-age": "86400",
};

function json(body, init = {}) {
  return new Response(JSON.stringify(body), {
    ...init,
    headers: { ...CORS, "content-type": "application/json" },
  });
}

export default {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });

    const url = new URL(req.url);
    if (url.pathname !== "/state") return json({ error: "not found" }, { status: 404 });

    if (req.method === "GET") {
      const v = await env.RUTIN.get("state");
      if (!v) return json({ error: "empty state" }, { status: 404 });
      return new Response(v, { headers: { ...CORS, "content-type": "application/json", "cache-control": "no-store" } });
    }

    if (req.method === "PUT") {
      const key = req.headers.get("x-sync-key");
      if (env.SYNC_KEY && key !== env.SYNC_KEY) return json({ error: "bad key" }, { status: 401 });
      const body = await req.text();
      if (body.length > 2_000_000) return json({ error: "too large" }, { status: 413 });
      try { JSON.parse(body); } catch { return json({ error: "bad json" }, { status: 400 }); }
      await env.RUTIN.put("state", body);
      return json({ ok: true, at: Date.now() });
    }

    return json({ error: "method not allowed" }, { status: 405 });
  },
};