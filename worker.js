const response = (data, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname != "/api/regalos")
      return env.ASSETS
        ? env.ASSETS.fetch(req)
        : new Response("No encontrado", { status: 404 });
    if (req.method === "GET") {
      const from = Math.max(0, parseInt(url.searchParams.get("desde")) || 0);
      const rows = await env.DB.prepare(
        "SELECT id,name,note FROM gifts WHERE id>? ORDER BY id LIMIT 100",
      )
        .bind(from)
        .all();
      return response(rows.results);
    }
    if (req.method !== "POST") return response({}, 405);
    if (
      req.headers.get("sec-fetch-site") === "cross-site" ||
      !req.headers.get("content-type")?.startsWith("application/json")
    )
      return response({}, 403);
    if (Number(req.headers.get("content-length")) > 5000)
      return response({}, 413);
    const data = await req.json().catch(() => null);
    if (
      !data ||
      typeof data.note !== "string" ||
      typeof data.name !== "string" ||
      typeof data.nonce !== "string" ||
      !/^[-a-z0-9]{16,64}$/i.test(data.nonce)
    )
      return response({}, 400);
    const note = data.note.trim(),
      name = data.name.trim() || "Anónimo";
    if (!note || note.length > 400 || name.length > 45 || data.bot)
      return response({}, 400);
    await env.DB.prepare(
      "INSERT INTO gifts(name,note,nonce) VALUES(?,?,?) ON CONFLICT(nonce) DO NOTHING",
    )
      .bind(name, note, data.nonce)
      .run();
    return response(
      await env.DB.prepare("SELECT id,name,note FROM gifts WHERE nonce=?")
        .bind(data.nonce)
        .first(),
      201,
    );
  },
};
