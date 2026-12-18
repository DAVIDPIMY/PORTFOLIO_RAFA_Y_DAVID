import { getStore } from "@netlify/blobs";

const response = (data, status = 200) =>
  Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store" },
  });

const publicGift = (gift) => ({
  id: gift.id,
  name: gift.name,
  note: gift.note,
});

const store = () => getStore("regalos");

async function saveGift(gift) {
  const gifts = store();
  const nonceKey = `nonce:${gift.nonce}`;
  let id = Date.now();
  while (true) {
    const saved = { ...gift, id };
    const giftResult = await gifts.set(`gift:${id}`, saved, {
      onlyIfNew: true,
    });
    if (giftResult.modified) {
      const nonceResult = await gifts.set(nonceKey, saved, {
        onlyIfNew: true,
      });
      if (nonceResult.modified) return saved;

      const existing = await gifts.get(nonceKey, { type: "json" });
      return existing;
    }
    id++;
  }
}

async function listGifts(from) {
  const gifts = store();
  const { blobs } = await gifts.list({ prefix: "gift:" });
  const rows = await Promise.all(
    blobs.map(({ key }) => gifts.get(key, { type: "json" })),
  );

  return rows
    .filter((gift) => gift && gift.id > from)
    .sort((a, b) => a.id - b.id)
    .slice(0, 100)
    .map(publicGift);
}

export default async (req) => {
  const url = new URL(req.url);

  if (req.method === "GET") {
    const from = Math.max(0, parseInt(url.searchParams.get("desde")) || 0);
    return response(await listGifts(from));
  }

  if (req.method !== "POST") return response({}, 405);
  if (
    req.headers.get("sec-fetch-site") === "cross-site" ||
    !req.headers.get("content-type")?.startsWith("application/json")
  )
    return response({}, 403);

  const raw = await req.text();
  if (raw.length > 5000) return response({}, 413);

  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return response({}, 400);
  }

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

  const gift = await saveGift({
    id: Date.now(),
    name,
    note,
    nonce: data.nonce,
  });

  return response(publicGift(gift), 201);
};

export const config = {
  path: "/api/regalos",
};
