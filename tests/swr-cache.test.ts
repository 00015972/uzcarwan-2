import assert from "node:assert/strict";
import test from "node:test";

import { createSwrCache, type CacheEntry } from "../src/lib/storefront/swr-cache.ts";

function clock(start = 0) {
  let t = start;
  return { now: () => t, advance: (ms: number) => (t += ms) };
}

/** Background work the cache asked for, run when the test says so. */
function queue() {
  const tasks: (() => Promise<unknown>)[] = [];
  return {
    tasks,
    schedule: (task: () => Promise<unknown>) => void tasks.push(task),
    drain: async () => {
      while (tasks.length) await tasks.shift()!();
    },
  };
}

test("a fresh value is served without asking the ERP again", async () => {
  const cache = createSwrCache();
  const time = clock();
  let calls = 0;
  const loader = async () => ++calls;
  const options = { fresh: 1000, maxStale: 10_000, now: time.now };
  assert.equal(await cache.get("k", loader, options), 1);
  time.advance(500);
  assert.equal(await cache.get("k", loader, options), 1);
  assert.equal(calls, 1);
});

test("a stale value is served at once while a refresh runs in the background", async () => {
  const cache = createSwrCache();
  const time = clock();
  const work = queue();
  let calls = 0;
  const loader = async () => ++calls;
  const options = { fresh: 1000, maxStale: 10_000, now: time.now, schedule: work.schedule };
  await cache.get("k", loader, options);
  time.advance(2000);
  assert.equal(await cache.get("k", loader, options), 1, "the old value, without waiting");
  assert.equal(calls, 1, "the refresh waits for the background");
  await work.drain();
  assert.equal(await cache.get("k", loader, options), 2, "the refreshed value next time");
});

test("a value older than maxStale waits for the ERP instead", async () => {
  const cache = createSwrCache();
  const time = clock();
  let calls = 0;
  const loader = async () => ++calls;
  const options = { fresh: 1000, maxStale: 5000, now: time.now };
  await cache.get("k", loader, options);
  time.advance(6000);
  assert.equal(await cache.get("k", loader, options), 2);
});

test("when the ERP fails, the last good value is served", async () => {
  const cache = createSwrCache();
  const time = clock();
  const options = { fresh: 1000, maxStale: 5000, now: time.now };
  await cache.get("k", async () => "good", options);
  time.advance(60_000);
  assert.equal(await cache.get("k", async () => Promise.reject(new Error("504")), options), "good");
  await assert.rejects(cache.get("other", async () => Promise.reject(new Error("504")), options), /504/, "nothing to fall back on");
});

test("stale readers start one refresh, not one each", async () => {
  const cache = createSwrCache();
  const time = clock();
  const work = queue();
  let calls = 0;
  const loader = async () => ++calls;
  const options = { fresh: 1000, maxStale: 100_000, now: time.now, schedule: work.schedule };
  await cache.get("k", loader, options);
  time.advance(2000);
  await cache.get("k", loader, options);
  await cache.get("k", loader, options);
  assert.equal(work.tasks.length, 1);
});

/*
 * On Workers a request's promises die with it, so an in-flight load is never
 * shared between requests: one left behind by a cancelled request would never
 * settle, and everyone waiting on it would hang.
 */
test("a refresh that never finishes doesn't stop later ones", async () => {
  const cache = createSwrCache();
  const time = clock();
  const work = queue();
  let calls = 0;
  const options = { fresh: 1000, maxStale: 10_000_000, now: time.now, schedule: work.schedule };
  await cache.get("k", async () => ++calls, options);
  time.advance(2000);
  await cache.get("k", () => new Promise<number>(() => {}), options);
  void work.tasks.shift()!(); // The request running it was cancelled: it never settles.
  time.advance(120_000);
  assert.equal(await cache.get("k", async () => ++calls, options), 1, "still serves the last good value");
  await work.drain();
  assert.equal(await cache.get("k", async () => ++calls, options), 2, "and a new refresh got through");
});

test("a load that never finishes doesn't stop the next request's", async () => {
  const cache = createSwrCache();
  void cache.get("k", () => new Promise<string>(() => {}), { fresh: 1000, maxStale: 10_000 });
  assert.equal(await cache.get("k", async () => "loaded", { fresh: 1000, maxStale: 10_000 }), "loaded");
});

test("a fresh instance starts from the shared store instead of the ERP", async () => {
  const store = new Map<string, CacheEntry>([["k", { value: "from kv", at: 1000 }]]);
  const shared = { get: async (k: string) => store.get(k) ?? null, put: async (k: string, e: CacheEntry) => void store.set(k, e) };
  const time = clock(1500);
  const work = queue();
  let calls = 0;
  const loader = async () => `erp ${++calls}`;
  const options = { fresh: 1000, maxStale: 10_000_000, now: time.now, shared, shareEvery: 5000, schedule: work.schedule };
  const cache = createSwrCache();
  assert.equal(await cache.get("k", loader, options), "from kv");
  assert.equal(calls, 0);

  time.advance(1000); // Now stale: served, refreshed in the background.
  assert.equal(await cache.get("k", loader, options), "from kv");
  await work.drain();
  assert.equal(calls, 1);
  assert.equal(store.get("k")?.value, "from kv", "written back no sooner than shareEvery after the KV copy");

  time.advance(60_000);
  assert.equal(await cache.get("k", loader, options), "erp 1");
  await work.drain();
  assert.equal(store.get("k")?.value, "erp 2", "a later refresh is shared");
});

test("a shared store that fails is ignored", async () => {
  const shared = { get: async () => Promise.reject(new Error("kv down")), put: async () => Promise.reject(new Error("kv down")) };
  const work = queue();
  const cache = createSwrCache();
  assert.equal(await cache.get("k", async () => "erp", { fresh: 1000, maxStale: 10_000, shared, schedule: work.schedule }), "erp");
  await work.drain();
});
