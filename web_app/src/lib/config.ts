// Runtime configuration. Only VITE_* variables reach the browser, so never put a secret here.
const raw = (import.meta.env.VITE_API_BASE as string | undefined)?.trim() ?? "";

/** Optional address of the Python demo backend. Empty (the default on Vercel) means: stay fully offline. */
export const API_BASE = raw.replace(/\/+$/, "");
export const BACKEND_ENABLED = API_BASE.length > 0;
