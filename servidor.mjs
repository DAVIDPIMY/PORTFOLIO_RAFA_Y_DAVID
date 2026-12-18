import worker from "./worker.js";
import { DatabaseSync } from "node:sqlite";
import { createServer } from "node:http";
import fs from "node:fs";
import path from "node:path";
const dir = process.env.DATA_DIR || "datos";
fs.mkdirSync(dir, { recursive: true });
const db = new DatabaseSync(path.join(dir, "regalos.sqlite"));
db.exec(
  "CREATE TABLE IF NOT EXISTS gifts (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, note TEXT NOT NULL, nonce TEXT NOT NULL UNIQUE)",
);
const DB = {
  prepare(sql) {
    return {
      bind(...args) {
        const s = db.prepare(sql);
        return {
          run: () => s.run(...args),
          first: () => s.get(...args),
          all: () => ({ results: s.all(...args) }),
        };
      },
    };
  },
};
const port =
  Number(process.argv[process.argv.indexOf("--port") + 1]) ||
  Number(process.env.PORT) ||
  4173;
createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    if (url.pathname === "/api/regalos") {
      let data = "";
      req.setEncoding("utf8");
      for await (const b of req) {
        data += b;
        if (data.length > 5000) {
          res.writeHead(413);
          res.end();
          return;
        }
      }
      const r = await worker.fetch(
        new Request(url, {
          method: req.method,
          headers: req.headers,
          body: data || undefined,
        }),
        { DB },
      );
      res.writeHead(r.status, Object.fromEntries(r.headers));
      res.end(await r.text());
      return;
    }
    const f = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
    if (!/^[a-zA-Z0-9_-]+[.](html|js|css|png|webp|gif|mp4|txt)$/.test(f)) {
      res.writeHead(404);
      res.end();
      return;
    }
    if (!fs.existsSync("public/" + f) || !fs.statSync("public/" + f).isFile()) {
      res.writeHead(404);
      res.end();
      return;
    }
    res.setHeader(
      "Content-Type",
      {
        ".html": "text/html; charset=utf-8",
        ".js": "text/javascript",
        ".css": "text/css",
        ".png": "image/png",
        ".webp": "image/webp",
        ".gif": "image/gif",
        ".mp4": "video/mp4",
      }[path.extname(f)] || "text/plain",
    );
    const file = "public/" + f,
      size = fs.statSync(file).size;
    const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || "");
    let start = 0,
      end = size - 1;
    res.setHeader("Accept-Ranges", "bytes");
    if (range) {
      start = Number(range[1]);
      if (range[2]) end = Math.min(end, Number(range[2]));
      if (start > end) {
        res.writeHead(416, { "Content-Range": "bytes */" + size });
        res.end();
        return;
      }
      res.statusCode = 206;
      res.setHeader("Content-Range", "bytes " + start + "-" + end + "/" + size);
    }
    res.setHeader("Content-Length", end - start + 1);
    if (req.method === "HEAD") return res.end();
    fs.createReadStream(file, { start, end })
      .on("error", () => res.destroy())
      .pipe(res);
  } catch {
    res.writeHead(500);
    res.end();
  }
}).listen(port, "0.0.0.0");
