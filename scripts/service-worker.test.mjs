import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import { test } from "node:test";
import assert from "node:assert/strict";

const code = await readFile(new URL("../dist/sw.js", import.meta.url), "utf8");
function runtime(offline = false) {
  const handlers = new Map();
  const cached = { public: true };
  const network = { network: true };
  const deleted = [];
  let added = [];
  const cache = {
    addAll: async (files) => {
      added = files;
    },
    match: async () => cached,
  };
  runInNewContext(code, {
    URL,
    self: {
      location: { origin: "https://demo.example" },
      addEventListener: (type, handler) => handlers.set(type, handler),
    },
    caches: {
      open: async () => cache,
      keys: async () => ["other-app-cache", "core-ai-assets-obsolete"],
      delete: async (key) => {
        deleted.push(key);
      },
    },
    fetch: async () => {
      if (offline) throw new Error("offline");
      return network;
    },
  });
  return {
    handlers,
    cached,
    network,
    deleted,
    get added() {
      return added;
    },
  };
}
function fetchEvent(url, { method = "GET", mode = "cors" } = {}) {
  return {
    request: { url: `https://demo.example${url}`, method, mode },
    response: null,
    respondWith(promise) {
      this.response = promise;
    },
  };
}

test("installation caches only the explicit public asset list", async () => {
  const worker = runtime();
  let pending;
  worker.handlers.get("install")({
    waitUntil: (promise) => {
      pending = promise;
    },
  });
  await pending;
  assert(worker.added.includes("/offline.html"));
  assert(worker.added.some((path) => path.startsWith("/assets/")));
  assert(!worker.added.includes("/"));
  assert(!worker.added.includes("/index.html"));
  assert(
    worker.added.every(
      (path) => !path.startsWith("/api/") && !path.includes("auth"),
    ),
  );
});

test("API, documents, auth, query strings and writes are never served from cache", () => {
  const worker = runtime();
  for (const path of [
    "/api/cases",
    "/documents/private.pdf",
    "/auth/callback",
    "/offline.html?token=private",
  ]) {
    const event = fetchEvent(path);
    worker.handlers.get("fetch")(event);
    assert.equal(event.response, null);
  }
  const write = fetchEvent("/offline.html", { method: "POST" });
  worker.handlers.get("fetch")(write);
  assert.equal(write.response, null);
});

test("navigation uses the network online and a generic offline screen on failure", async () => {
  const online = runtime();
  const first = fetchEvent("/private-route", { mode: "navigate" });
  online.handlers.get("fetch")(first);
  assert.equal(await first.response, online.network);
  const offline = runtime(true);
  const second = fetchEvent("/private-route", { mode: "navigate" });
  offline.handlers.get("fetch")(second);
  assert.equal(await second.response, offline.cached);
});

test("activation only deletes obsolete CORE AI asset caches", async () => {
  const worker = runtime();
  let pending;
  worker.handlers.get("activate")({
    waitUntil: (promise) => {
      pending = promise;
    },
  });
  await pending;
  assert.deepEqual(worker.deleted, ["core-ai-assets-obsolete"]);
});
