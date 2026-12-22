const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const request = require("supertest");
const { createApp } = require("../src/app");

const webDir = fs.mkdtempSync(path.join(os.tmpdir(), "dm-web-"));
fs.writeFileSync(path.join(webDir, "index.html"), "<title>DiploMate</title>");
test.after(() => fs.rmSync(webDir, { recursive: true }));

test("webDir: serves the web build without shadowing the API", async () => {
  const app = createApp({ webDir });
  const home = await request(app).get("/");
  assert.strictEqual(home.status, 200);
  assert.match(home.text, /DiploMate/);

  assert.deepStrictEqual((await request(app).get("/health")).body, { ok: true });
  assert.strictEqual((await request(app).get("/manifest")).status, 401);
  const missing = await request(app).get("/nope");
  assert.strictEqual(missing.status, 404);
  assert.deepStrictEqual(missing.body, { error: "not_found" });
});

test("webDir: forwarded http redirects to https", async () => {
  const res = await request(createApp({ webDir }))
    .get("/?a=1")
    .set("Host", "web.example.com")
    .set("X-Forwarded-Proto", "http");
  assert.strictEqual(res.status, 301);
  assert.strictEqual(res.headers.location, "https://web.example.com/?a=1");
});

test("no webDir: / stays 404 (API-only deploy)", async () => {
  assert.strictEqual((await request(createApp()).get("/")).status, 404);
});
