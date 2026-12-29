import axios, {
  AxiosHeaders,
  type AxiosError,
  type InternalAxiosRequestConfig,
} from "axios";
import { queryClient } from "./queryClient";

declare module "axios" {
  export interface AxiosRequestConfig {
    skipAuthRefresh?: boolean;
    _retry?: boolean;
  }
}

export interface AuthStore {
  getState: () => { auth: { accessToken: string | null } };
  dispatch: (
    action:
      | { type: "auth/setAccessToken"; payload: string }
      | { type: "auth/clearAuth" },
  ) => unknown;
}

const REFRESH_ENDPOINT = "/api/v1/auth/refresh";

interface RefreshResponse {
  data?: {
    accessToken?: unknown;
  };
}

export class StaleAuthError extends Error {
  constructor() {
    super("Authentication state changed during token refresh.");
    this.name = "StaleAuthError";
  }
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  timeout: 10000,
});

let store: AuthStore | null = null;
let authEpoch = 0;
let refreshPromise: Promise<string> | null = null;

export const injectStore = (s: AuthStore): void => {
  store = s;
};

export const getAuthEpoch = (): number => authEpoch;

export const advanceAuthEpoch = (): number => {
  authEpoch += 1;
  return authEpoch;
};

const extractBearerToken = (
  headers: InternalAxiosRequestConfig["headers"],
): string | null => {
  const headerValue = AxiosHeaders.from(headers).get("Authorization");
  if (typeof headerValue !== "string") return null;
  if (!headerValue.startsWith("Bearer ")) return null;
  const token = headerValue.slice(7).trim();
  return token.length > 0 ? token : null;
};

const isRefreshRequest = (url?: string): boolean =>
  typeof url === "string" && url.includes(REFRESH_ENDPOINT);

api.interceptors.request.use((config) => {
  const headers = AxiosHeaders.from(config.headers);
  const token = store?.getState().auth.accessToken ?? null;

  if (!isRefreshRequest(config.url)) {
    if (config._retry) {
      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      } else {
        headers.delete("Authorization");
      }
    } else if (token && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  config.headers = headers;
  return config;
});

export const refreshAccessToken = (): Promise<string> => {
  if (refreshPromise) return refreshPromise;

  const requestEpoch = authEpoch;

  refreshPromise = api
    .post<RefreshResponse>(REFRESH_ENDPOINT, null, { skipAuthRefresh: true })
    .then((res) => {
      const token = res.data?.data?.accessToken;
      if (typeof token !== "string" || token.length === 0) {
        throw new Error("Invalid refresh response: missing accessToken.");
      }

      if (requestEpoch !== authEpoch) {
        throw new StaleAuthError();
      }

      store?.dispatch({ type: "auth/setAccessToken", payload: token });
      return token;
    })
    .catch((err: unknown) => {
      if (!(err instanceof StaleAuthError) && requestEpoch === authEpoch) {
        const hadSession = Boolean(store?.getState().auth.accessToken);
        advanceAuthEpoch();
        store?.dispatch({ type: "auth/clearAuth" });
        // Only wipe cached data if a user was actually signed in.
        // resetQueries also refetches what's on screen.
        if (hadSession) void queryClient.resetQueries();
      }
      throw err;
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
};

api.interceptors.response.use(undefined, async (error: unknown) => {
  if (!axios.isAxiosError(error)) {
    return Promise.reject(error);
  }

  const axiosError = error as AxiosError;
  const config = axiosError.config;
  const skip =
    !config ||
    config._retry ||
    config.skipAuthRefresh ||
    isRefreshRequest(config.url);

  if (axiosError.response?.status !== 401 || skip) {
    return Promise.reject(axiosError);
  }

  config._retry = true;
  const requestEpoch = authEpoch;
  const failedToken = extractBearerToken(config.headers);
  const currentToken = store?.getState().auth.accessToken ?? null;

  // If another request already refreshed the token after this request was sent,
  // retry once with the newer token instead of rotating the refresh token again.
  if (currentToken && failedToken && currentToken !== failedToken) {
    return api(config);
  }

  try {
    await refreshAccessToken();

    if (requestEpoch !== authEpoch) {
      return Promise.reject(axiosError);
    }

    return api(config);
  } catch {
    return Promise.reject(axiosError);
  }
});
