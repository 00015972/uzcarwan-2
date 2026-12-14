import "server-only";

import { after } from "next/server";

import { kvStore } from "./shared-cache";
import { createSwrCache } from "./swr-cache";
import type {
  CatalogResponse,
  Customer,
  CustomerAccountResponse,
  OrderPayload,
  OrderResponse,
  StoreInfo,
} from "./types";

/**
 * Every dukonline storefront talks to the same host. The tenant is chosen
 * only by the `X-Storefront-Key` header, so only the key changes per store.
 */
export const API_URL =
  process.env.DUKONLINE_API_URL?.replace(/\/$/, "") ??
  "https://api.dukonline.uz/api";

const STOREFRONT_KEY = process.env.DUKONLINE_STOREFRONT_KEY ?? "";

/**
 * api.dukonline.uz sits behind a filter that answers a bare 403 to requests
 * without a User-Agent, which is what server-side `fetch` sends by default.
 * Naming the storefront honestly is enough to pass.
 */
const USER_AGENT = "dukonline-storefront/1.0 (uzcarwan)";

/** Media paths come back either absolute (CDN) or relative to the API host. */
export function media(url: string | null | undefined): string {
  if (!url) return "";
  if (url.startsWith("/assets/")) return url;
  if (/^(https?:|data:|blob:)/.test(url)) return url;
  return API_URL.replace(/\/api\/?$/, "") + url;
}

export class StorefrontError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "StorefrontError";
  }
}

interface RequestOptions {
  method?: "GET" | "POST";
  body?: unknown;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  if (!STOREFRONT_KEY) {
    throw new StorefrontError(
      "DUKONLINE_STOREFRONT_KEY is not set. Copy it from the ERP SuperAdmin panel (organization -> Online Store) into .env.local.",
      500,
    );
  }

  const { method = "GET", body } = options;

  const res = await fetch(API_URL + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      "X-Storefront-Key": STOREFRONT_KEY,
      "User-Agent": USER_AGENT,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    // Caching is ours (see `cached`), not the framework's.
    cache: "no-store",
  });

  if (!res.ok) {
    const detail = await res.json().catch(() => ({}) as { error?: string });
    // A non-JSON failure (a proxy error page) still says which status it was.
    throw new StorefrontError(detail?.error || `Xatolik (${res.status})`, res.status);
  }

  return res.json() as Promise<T>;
}

const cache = createSwrCache();

/** Runs work after the response is sent, so no page waits on it. */
function inBackground(task: () => Promise<unknown>) {
  try {
    after(task);
  } catch {
    // Outside a request (a build step): just start it.
    void task();
  }
}

/**
 * A shop-wide GET served from memory or KV, refreshed in the background once
 * older than `freshSeconds`, so the ERP gets about one call a minute per
 * Worker instance however many visitors (or crawlers) there are. After a quiet
 * spell the first visitor gets the old copy, up to 6 hours old, and the next
 * gets the new one.
 */
function cached<T>(path: string, freshSeconds: number) {
  return cache.get<T>(path, () => request<T>(path), {
    fresh: freshSeconds * 1000,
    maxStale: 6 * 60 * 60 * 1000,
    schedule: inBackground,
    shared: kvStore,
    // Often enough that a new instance finds a fresh copy and skips the ERP.
    shareEvery: 60 * 1000,
  });
}

/** Store name and display currency. */
export function getStoreInfo() {
  return cached<StoreInfo>("/storefront/info/", 300);
}

/**
 * The entire catalog in one response: the API has no pagination, search or
 * per-product endpoint. A `customerCode` applies that customer's prices,
 * which makes the response personal and therefore uncached.
 */
export function getCatalog(customerCode?: string) {
  if (customerCode) return request<CatalogResponse>(`/storefront/products/?customer_code=${encodeURIComponent(customerCode)}`);
  return cached<CatalogResponse>("/storefront/products/", 60);
}

/** The catalog as the ERP has it right now, for checking an order against real stock. */
export function getLiveCatalog() {
  return request<CatalogResponse>("/storefront/products/");
}

/** Exchanges a customer code printed in-store for the customer record. */
export function login(code: string) {
  return request<Customer>("/storefront/login/", { method: "POST", body: { code } });
}

/** Debt, balance and purchase history for a signed-in customer. */
export function getCustomer(code: string) {
  return request<CustomerAccountResponse>(`/storefront/customer/?code=${encodeURIComponent(code)}`);
}

export function createOrder(payload: OrderPayload) {
  return request<OrderResponse>("/storefront/orders/", { method: "POST", body: payload });
}
