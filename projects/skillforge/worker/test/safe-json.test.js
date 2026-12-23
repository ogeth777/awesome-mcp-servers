import test from "node:test";
import assert from "node:assert/strict";
import { readJsonBody } from "../src/safe-json.js";

test("accepts valid JSON within the body limit", async () => {
  const request = new Request("https://example.test/api", {
    method: "POST",
    body: JSON.stringify({ ok: true, count: 3 })
  });
  assert.deepEqual(await readJsonBody(request, 128), {
    ok: true,
    value: { ok: true, count: 3 }
  });
});

test("rejects malformed JSON with 400", async () => {
  const request = new Request("https://example.test/api", {
    method: "POST",
    body: '{"broken":'
  });
  assert.deepEqual(await readJsonBody(request, 128), {
    ok: false,
    status: 400,
    error: "Invalid JSON"
  });
});

test("rejects invalid UTF-8 with 400", async () => {
  const request = new Request("https://example.test/api", {
    method: "POST",
    body: new Uint8Array([0xff, 0xfe, 0xfd])
  });
  assert.deepEqual(await readJsonBody(request, 128), {
    ok: false,
    status: 400,
    error: "Invalid JSON"
  });
});

test("rejects a declared oversized body before reading it", async () => {
  const request = new Request("https://example.test/api", {
    method: "POST",
    headers: { "content-length": "500" },
    body: "{}"
  });
  assert.deepEqual(await readJsonBody(request, 64), {
    ok: false,
    status: 413,
    error: "Request too large"
  });
});

test("rejects oversized streamed bodies without Content-Length", async () => {
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode('{"payload":"' + "x".repeat(256) + '"}'));
      controller.close();
    }
  });
  const request = new Request("https://example.test/api", {
    method: "POST",
    body: stream,
    duplex: "half"
  });
  assert.deepEqual(await readJsonBody(request, 64), {
    ok: false,
    status: 413,
    error: "Request too large"
  });
});

test("rejects requests without a body with 400", async () => {
  const request = new Request("https://example.test/api", { method: "POST" });
  assert.deepEqual(await readJsonBody(request, 64), {
    ok: false,
    status: 400,
    error: "Invalid JSON"
  });
});
