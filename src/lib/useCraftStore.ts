"use client";

import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";
import {
  CRAFT_LISTINGS_KEY,
  CRAFT_SAVED_KEY,
  CRAFT_USER_KEY,
  type CraftListing,
  type CraftUser,
  INITIAL_CRAFT_LISTINGS,
} from "./craftData";

const CRAFT_TOKEN_KEY = "buildmates_craft_token";
const API_BASE =
  process.env.NEXT_PUBLIC_CRAFT_API_URL?.replace(/\/$/, "") ?? "";
const API_URL = API_BASE ? `${API_BASE}/api` : "/api/backend";
const STORE_EVENT = "buildmates-craft-store-change";

let remoteListingsCache: CraftListing[] | null = null;
let remoteSavedCache: string[] | null = null;
let remoteLoaded = false;

function subscribe(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (
      e.key === CRAFT_USER_KEY ||
      e.key === CRAFT_LISTINGS_KEY ||
      e.key === CRAFT_SAVED_KEY ||
      e.key === CRAFT_TOKEN_KEY
    ) {
      callback();
    }
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(STORE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(STORE_EVENT, callback);
  };
}

function notifyStore() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(STORE_EVENT));
  }
}

function readRaw(key: string): string {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

async function syncFromApi() {
  if (!API_URL || typeof window === "undefined") return;
  const token = readRaw(CRAFT_TOKEN_KEY);
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  try {
    const res = await fetch(`${API_URL}/listings`, { headers });
    if (res.ok) {
      const data = (await res.json()) as { listings?: CraftListing[] };
      if (Array.isArray(data.listings)) {
        remoteListingsCache = data.listings;
      }
    }
  } catch {
    // Keep fallback listings if API is temporarily unreachable
  }

  if (token) {
    try {
      const savedRes = await fetch(`${API_URL}/saved`, { headers });
      if (savedRes.ok) {
        const savedData = (await savedRes.json()) as { savedIds?: string[] };
        if (Array.isArray(savedData.savedIds)) {
          remoteSavedCache = savedData.savedIds;
        }
      }
    } catch {
      // Ignore transient error
    }
  } else {
    remoteSavedCache = [];
  }

  notifyStore();
}

export function useCraftStore() {
  const userRaw = useSyncExternalStore(
    subscribe,
    () => readRaw(CRAFT_USER_KEY),
    () => ""
  );
  const listingsRaw = useSyncExternalStore(
    subscribe,
    () =>
      API_URL && remoteListingsCache
        ? JSON.stringify(remoteListingsCache)
        : readRaw(CRAFT_LISTINGS_KEY),
    () => ""
  );
  const savedRaw = useSyncExternalStore(
    subscribe,
    () =>
      API_URL && remoteSavedCache
        ? JSON.stringify(remoteSavedCache)
        : readRaw(CRAFT_SAVED_KEY),
    () => ""
  );

  useEffect(() => {
    if (API_URL && !remoteLoaded) {
      remoteLoaded = true;
      void syncFromApi();
    }
  }, []);

  const user = useMemo<CraftUser | null>(() => {
    if (!userRaw) return null;
    try {
      return JSON.parse(userRaw) as CraftUser;
    } catch {
      return null;
    }
  }, [userRaw]);

  const parsedListings = useMemo<CraftListing[]>(() => {
    if (!listingsRaw) return [];
    try {
      return JSON.parse(listingsRaw) as CraftListing[];
    } catch {
      return [];
    }
  }, [listingsRaw]);

  const savedIds = useMemo<string[]>(() => {
    if (!savedRaw) return [];
    try {
      return JSON.parse(savedRaw) as string[];
    } catch {
      return [];
    }
  }, [savedRaw]);

  const listings = useMemo(() => {
    if (API_URL && remoteListingsCache) {
      return parsedListings;
    }
    return [...parsedListings, ...INITIAL_CRAFT_LISTINGS];
  }, [parsedListings]);

  const login = useCallback(
    async (payload: {
      name?: string;
      email: string;
      password?: string;
      city?: string;
      mode?: "login" | "register";
    }): Promise<{ ok: boolean; error?: string }> => {
      if (typeof window === "undefined") return { ok: false };

      if (!API_URL) {
        const nextUser: CraftUser = {
          name: (payload.name || payload.email.split("@")[0] || "Builder").trim(),
          email: payload.email.trim(),
          city: (payload.city || "Bengaluru, KA").trim(),
        };
        window.localStorage.setItem(CRAFT_USER_KEY, JSON.stringify(nextUser));
        notifyStore();
        return { ok: true };
      }

      const endpoint =
        payload.mode === "register" ? "/auth/register" : "/auth/login";
      try {
        const res = await fetch(`${API_URL}${endpoint}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: payload.name,
            email: payload.email,
            password: payload.password,
            city: payload.city,
          }),
        });
        const data = (await res.json()) as {
          token?: string;
          user?: CraftUser;
          error?: string;
        };
        if (!res.ok || !data.token || !data.user) {
          return { ok: false, error: data.error || "Authentication failed." };
        }
        window.localStorage.setItem(CRAFT_TOKEN_KEY, data.token);
        window.localStorage.setItem(CRAFT_USER_KEY, JSON.stringify(data.user));
        await syncFromApi();
        return { ok: true };
      } catch {
        return { ok: false, error: "Could not reach Craft backend server." };
      }
    },
    []
  );

  const logout = useCallback(() => {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(CRAFT_USER_KEY);
    window.localStorage.removeItem(CRAFT_TOKEN_KEY);
    remoteSavedCache = [];
    notifyStore();
    if (API_URL) {
      void syncFromApi();
    }
  }, []);

  const addListing = useCallback(
    async (
      item: Omit<CraftListing, "id" | "postedAt" | "isUserListing">
    ): Promise<string> => {
      if (typeof window === "undefined") return "";

      if (API_URL) {
        const token = readRaw(CRAFT_TOKEN_KEY);
        const res = await fetch(`${API_URL}/listings`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify(item),
        });
        const data = (await res.json()) as {
          listing?: CraftListing;
          error?: string;
        };
        if (!res.ok || !data.listing) {
          throw new Error(data.error || "Could not publish listing.");
        }
        await syncFromApi();
        return data.listing.id;
      }

      const slug = item.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "")
        .slice(0, 32);
      const id = `${slug || "component"}-${Date.now().toString(36)}`;
      const next: CraftListing = {
        ...item,
        id,
        postedAt: "Just now",
        isUserListing: true,
      };
      const updated = [next, ...parsedListings];
      window.localStorage.setItem(CRAFT_LISTINGS_KEY, JSON.stringify(updated));
      notifyStore();
      return id;
    },
    [parsedListings]
  );

  const removeListing = useCallback(
    async (id: string) => {
      if (typeof window === "undefined") return;
      if (API_URL) {
        const token = readRaw(CRAFT_TOKEN_KEY);
        await fetch(`${API_URL}/listings/${encodeURIComponent(id)}`, {
          method: "DELETE",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        await syncFromApi();
        return;
      }
      const updated = parsedListings.filter((item) => item.id !== id);
      window.localStorage.setItem(CRAFT_LISTINGS_KEY, JSON.stringify(updated));
      notifyStore();
    },
    [parsedListings]
  );

  const toggleSaved = useCallback(
    async (id: string) => {
      if (typeof window === "undefined") return;
      const exists = savedIds.includes(id);

      if (API_URL) {
        const token = readRaw(CRAFT_TOKEN_KEY);
        if (!token) return;
        await fetch(`${API_URL}/saved/${encodeURIComponent(id)}`, {
          method: exists ? "DELETE" : "POST",
          headers: { Authorization: `Bearer ${token}` },
        });
        await syncFromApi();
        return;
      }

      const updated = exists
        ? savedIds.filter((entry) => entry !== id)
        : [id, ...savedIds];
      window.localStorage.setItem(CRAFT_SAVED_KEY, JSON.stringify(updated));
      notifyStore();
    },
    [savedIds]
  );

  const sendInquiry = useCallback(
    async (
      listingId: string,
      message: string
    ): Promise<{ ok: boolean; error?: string }> => {
      if (!API_URL) return { ok: true };
      const token = readRaw(CRAFT_TOKEN_KEY);
      if (!token) {
        return { ok: false, error: "Please sign in first." };
      }
      try {
        const res = await fetch(
          `${API_URL}/listings/${encodeURIComponent(listingId)}/inquiries`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ message }),
          }
        );
        const data = (await res.json()) as { error?: string };
        if (!res.ok) {
          return { ok: false, error: data.error || "Failed to send inquiry." };
        }
        return { ok: true };
      } catch {
        return { ok: false, error: "Could not reach Craft backend server." };
      }
    },
    []
  );

  const completeOAuthLogin = useCallback(
    async (token: string): Promise<{ ok: boolean; error?: string }> => {
      if (typeof window === "undefined" || !API_URL || !token) {
        return { ok: false, error: "Invalid OAuth token." };
      }
      try {
        const res = await fetch(`${API_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = (await res.json()) as {
          user?: CraftUser;
          error?: string;
        };
        if (!res.ok || !data.user) {
          return { ok: false, error: data.error || "Could not verify Google session." };
        }
        window.localStorage.setItem(CRAFT_TOKEN_KEY, token);
        window.localStorage.setItem(CRAFT_USER_KEY, JSON.stringify(data.user));
        await syncFromApi();
        return { ok: true };
      } catch {
        return { ok: false, error: "Could not reach Craft backend server." };
      }
    },
    []
  );

  const getGoogleAuthUrl = useCallback((nextPath?: string | null) => {
    const next = nextPath && nextPath.startsWith("/craft") ? nextPath : "/craft";
    return `${API_URL}/auth/google?next=${encodeURIComponent(next)}`;
  }, []);

  return {
    user,
    listings,
    savedIds,
    usingBackend: Boolean(API_URL),
    login,
    completeOAuthLogin,
    getGoogleAuthUrl,
    logout,
    addListing,
    removeListing,
    toggleSaved,
    sendInquiry,
  };
}
