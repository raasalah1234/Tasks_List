import { useSyncExternalStore } from "react";
import { z } from "zod";

export const SETTINGS_STORAGE_KEY = "studyflow:settings";

const profileSchema = z.object({
  name: z.string().catch(""),
  email: z.string().catch(""),
  university: z.string().catch(""),
});
const appearanceSchema = z.object({
  theme: z.enum(["light", "dark"]).catch("light"),
  weekStartsOn: z.union([z.literal(0), z.literal(1)]).catch(0),
  showCompletedOnCalendar: z.boolean().catch(true),
});
const settingsSchema = z.object({
  profile: profileSchema.catch({ name: "", email: "", university: "" }),
  appearance: appearanceSchema.catch({ theme: "light", weekStartsOn: 0, showCompletedOnCalendar: true }),
});

export type Profile = z.infer<typeof profileSchema>;
export type Appearance = z.infer<typeof appearanceSchema>;
export type Settings = z.infer<typeof settingsSchema>;

export const DEFAULT_SETTINGS: Settings = {
  profile: { name: "", email: "", university: "" },
  appearance: { theme: "light", weekStartsOn: 0, showCompletedOnCalendar: true },
};

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedSettings: Settings = DEFAULT_SETTINGS;

export function parseSettings(raw: string | null): Settings {
  if (!raw) return DEFAULT_SETTINGS;
  try {
    const parsed = settingsSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function getSnapshot(): Settings {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
  } catch {
    raw = null;
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedSettings = parseSettings(raw);
  }
  return cachedSettings;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === SETTINGS_STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Profile and appearance settings saved in this browser. Server render uses the defaults. */
export function useSettings(): Settings {
  return useSyncExternalStore(subscribe, getSnapshot, () => DEFAULT_SETTINGS);
}

export function saveSettings(update: { profile?: Partial<Profile>; appearance?: Partial<Appearance> }) {
  const current = getSnapshot();
  const next: Settings = {
    profile: { ...current.profile, ...update.profile },
    appearance: { ...current.appearance, ...update.appearance },
  };
  window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "S";
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? (parts.at(-1)?.[0] ?? "") : "")).toUpperCase();
}

/** Inline script for <head>: applies the saved theme before first paint. */
export const THEME_BOOT_SCRIPT = `try{var s=JSON.parse(localStorage.getItem(${JSON.stringify(
  SETTINGS_STORAGE_KEY,
)})||"{}");if(s&&s.appearance&&s.appearance.theme==="dark")document.documentElement.classList.add("dark")}catch(e){}`;
