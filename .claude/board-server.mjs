// Serves the boards page at http://127.0.0.1:4717 so a tick on the page saves into the .md board.
// lead.mjs starts it at every chat start and after every answer; if one already runs, this copy exits at once.
// It listens on this Mac only and changes nothing but the box ("- [ ]", "- [x]" done, "- [-]" skipped) on the line that was clicked.
import { createServer } from "node:http";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { BOARDS, PORT, hub, pageHtml, renderBoards, stamp } from "./board-page.mjs";

const self = `127.0.0.1:${PORT}`;
const send = (res, code, body = "", type = "text/plain") =>
  res.writeHead(code, { "Content-Type": `${type}; charset=utf-8`, "Cache-Control": "no-store" }).end(body);

const server = createServer((req, res) => {
  if (req.headers.host !== self) return send(res, 403); // other sites can't reach it through a renamed host
  if (req.method === "GET" && req.url === "/") return send(res, 200, pageHtml(true), "text/html");
  if (req.method === "GET" && req.url === "/stamp") return send(res, 200, stamp());
  if (req.method !== "POST" || req.url !== "/toggle") return send(res, 404);
  if (req.headers.origin !== `http://${self}`) return send(res, 403); // only the page itself may tick
  let body = "";
  req.on("data", (c) => { body += c; if (body.length > 4096) req.destroy(); });
  req.on("end", () => {
    try {
      const { file, line, text, done, state = done ? "x" : " " } = JSON.parse(body);
      if (![" ", "x", "-"].includes(state)) return send(res, 400);
      if (!BOARDS.includes(file)) return send(res, 400);
      const path = join(hub, file);
      const lines = readFileSync(path, "utf8").split("\n");
      const m = (lines[line] ?? "").match(/^(\s*- \[)( |x|X|-)(\] )(.*)$/);
      if (!m || m[4] !== text) return send(res, 409); // the board changed since the page loaded
      lines[line] = `${m[1]}${state}${m[3]}${m[4]}`;
      writeFileSync(path, lines.join("\n"));
      renderBoards();
      send(res, 200, "ok");
    } catch { send(res, 400); }
  });
});
server.on("error", () => process.exit(0)); // port taken: another copy already runs
server.listen(PORT, "127.0.0.1");
