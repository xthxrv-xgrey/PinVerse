import { readFileSync } from "node:fs";
import path from "node:path";
import {
  buildPinMeta,
  buildProfileMeta,
  injectMeta,
  isValidPinId,
  isValidUsername,
  type PinPreviewData,
  type ProfilePreviewData,
} from "./_meta.js";

interface VercelRequest {
  query?: Record<string, string | string[] | undefined>;
}

interface VercelResponse {
  status(code: number): VercelResponse;
  setHeader(name: string, value: string): void;
  send(body: string): void;
}

const SITE_ORIGIN = (process.env.SITE_URL || "https://pinverse.in").replace(
  /\/$/,
  "",
);
const API_ORIGIN = (process.env.VITE_API_URL || "https://api.pinverse.in").replace(
  /\/$/,
  "",
);
const FALLBACK_IMAGE = `${SITE_ORIGIN}/icons/icon-512.png`;
const FETCH_TIMEOUT_MS = 3000;

let cachedHtml: string | null = null;

const getIndexHtml = (): string => {
  if (cachedHtml) return cachedHtml;
  const htmlPath = path.resolve(process.cwd(), "dist/index.html");
  cachedHtml = readFileSync(htmlPath, "utf-8");
  return cachedHtml;
};

const readParam = (value: string | string[] | undefined): string => {
  if (Array.isArray(value)) return value[0]?.trim() ?? "";
  return value?.trim() ?? "";
};

const fetchJsonWithTimeout = async (url: string): Promise<unknown | null> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
};

export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
): Promise<void> {
  const html = getIndexHtml();
  const type = readParam(req.query?.type);
  const id = readParam(req.query?.id);

  res.setHeader("Content-Type", "text/html; charset=utf-8");

  if (type === "pin" && isValidPinId(id)) {
    const payload = (await fetchJsonWithTimeout(
      `${API_ORIGIN}/api/v1/pins/${encodeURIComponent(id)}`,
    )) as { data?: { pin?: PinPreviewData } } | null;

    const pin = payload?.data?.pin;
    if (pin) {
      const meta = buildPinMeta(pin, id, SITE_ORIGIN, FALLBACK_IMAGE);
      res.setHeader(
        "Cache-Control",
        "public, s-maxage=300, stale-while-revalidate=600",
      );
      res.status(200).send(injectMeta(html, meta));
      return;
    }
  } else if (type === "profile" && isValidUsername(id)) {
    const username = id.toLowerCase();
    const payload = (await fetchJsonWithTimeout(
      `${API_ORIGIN}/api/v1/users/${encodeURIComponent(username)}`,
    )) as { data?: { user?: ProfilePreviewData } } | null;

    const user = payload?.data?.user;
    if (user) {
      const meta = buildProfileMeta(user, username, SITE_ORIGIN, FALLBACK_IMAGE);
      res.setHeader(
        "Cache-Control",
        "public, s-maxage=300, stale-while-revalidate=600",
      );
      res.status(200).send(injectMeta(html, meta));
      return;
    }
  }

  // Fallback on invalid params, timeout, 404, 429, or any API error.
  res.setHeader("Cache-Control", "public, s-maxage=30");
  res.status(200).send(html);
}
