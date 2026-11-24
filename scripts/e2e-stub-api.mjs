#!/usr/bin/env node
/**
 * Hermetic stub API for Playwright E2E tests (#10).
 * Serves the recorded JSON fixtures from tests/fixtures/api/ so E2E runs need no live backend.
 */
import { readFileSync } from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PORT = Number(process.env.STUB_API_PORT ?? 3199);
const FIXTURES_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../tests/fixtures/api");

function loadFixture(name) {
  return JSON.parse(readFileSync(path.join(FIXTURES_DIR, `${name}.json`), "utf8"));
}

const ROUTES = new Map([
  ["GET /api/tracks", loadFixture("tracks")],
  ["GET /api/public-fee", loadFixture("public-fee")],
]);

const server = http.createServer((req, res) => {
  const url = new URL(req.url ?? "/", `http://127.0.0.1:${PORT}`);

  if (req.method === "GET" && url.pathname === "/api/health") {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ ok: true }));
    return;
  }

  if (req.method === "GET" && (url.pathname === "/api/applications/countries" || url.pathname === "/api/public-applicant-countries")) {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ ok: true, countries: [{ country: "Nigeria", count: 120 }] }));
    return;
  }

  const fixture = ROUTES.get(`${req.method} ${url.pathname}`);
  if (fixture) {
    res.writeHead(fixture.status ?? 200, { "content-type": "application/json" });
    res.end(JSON.stringify(fixture.body));
    return;
  }

  res.writeHead(404, { "content-type": "application/json" });
  res.end(JSON.stringify({ ok: false, error: `Unstubbed E2E route: ${req.method} ${url.pathname}` }));
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`E2E stub API listening on http://127.0.0.1:${PORT}`);
});
