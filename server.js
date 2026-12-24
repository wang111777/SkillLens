import http from "node:http";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
export async function serve(read, port) {
  const key = "/" + randomUUID() + "/";
  const server = http.createServer((req, res) => {
    const origin = "http://127.0.0.1:" + server.address().port;
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'",
    );
    function fail(code) {
      res.writeHead(code);
      res.end();
    }
    if (
      req.method !== "GET" ||
      "http://" + req.headers.host !== origin ||
      (req.headers.origin && req.headers.origin !== origin) ||
      req.headers["sec-fetch-site"] === "cross-site"
    )
      return fail(403);
    if (!req.url.startsWith(key)) return fail(404);
    const file = req.url.slice(key.length) || "index.html";
    if (
      !["index.html", "app.js", "style.css", "data.js", "logo.svg"].includes(
        file,
      )
    )
      return fail(404);
    try {
      const body =
        file === "data.js"
          ? "window.snapshot=" + JSON.stringify(read())
          : fs.readFileSync(new URL("./web/" + file, import.meta.url));
      res.setHeader(
        "Content-Type",
        (file === "logo.svg"
          ? "image/svg+xml"
          : file.endsWith("js")
            ? "text/javascript"
            : file.endsWith("css")
              ? "text/css"
              : "text/html") + "; charset=utf-8",
      );
      res.end(body);
    } catch {
      fail(500);
    }
  });
  await new Promise((resolve, reject) =>
    server.once("error", reject).listen(port, "127.0.0.1", resolve),
  );
  return { server, url: "http://127.0.0.1:" + server.address().port + key };
}
