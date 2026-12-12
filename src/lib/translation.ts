import { Capacitor, registerPlugin } from "@capacitor/core";
import { useEffect, useSyncExternalStore } from "react";
import { codes, type Locale, translated } from "./locales";
import type { Dict } from "./i18n";

const native = registerPlugin<{
  prepare(options: { lang: string }): Promise<void>;
  translate(options: { text: string; lang: string }): Promise<{ text: string }>;
}>("LocalTranslation");
type Engine = { translate: (s: string) => Promise<string>; destroy?: () => void };
type Status = "idle" | "loading" | "ready" | "partial";
let status: Status = "idle",
  version = 0,
  generation = 0;
let engine: Engine | undefined;
let language: Locale = "lv";
let cache = new Map<string, string>();
const pending = new Set<string>();
const listeners = new Set<() => void>();
function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
function snapshot() {
  return version;
}
let timer: ReturnType<typeof setTimeout> | undefined;
function notify() {
  if (timer) return;
  timer = setTimeout(() => {
    timer = undefined;
    version++;
    listeners.forEach((f) => f());
  }, 100);
}
export function useTranslationVersion() {
  return useSyncExternalStore(subscribe, snapshot);
}
export function useLanguage(code: Locale) {
  const revision = useTranslationVersion();
  useEffect(() => {
    if (!codes.some((c) => c === code)) {
      void activate(code);
      return;
    }
    if (language !== code) void activate("en");
    const h = setTimeout(() => void activate(code), 1200);
    return () => clearTimeout(h);
  }, [code]);
  return revision;
}
export function translationStatus() {
  return status;
}
export function retryLanguage() {
  void activate(language, true);
}
export async function activate(code: Locale, retry = false) {
  if (!retry && language === code) return;
  const token = ++generation;
  engine?.destroy?.();
  engine = undefined;
  language = code;
  cache = new Map();
  pending.clear();
  if (!codes.some((c) => c === code)) {
    status = "idle";
    notify();
    return;
  }
  status = "loading";
  notify();
  try {
    let next: Engine;
    if (Capacitor.getPlatform() === "android") {
      await native.prepare({ lang: code });
      next = { translate: async (text) => (await native.translate({ text, lang: code })).text };
    } else {
      const api = (
        globalThis as typeof globalThis & {
          Translator?: {
            create: (opts: { sourceLanguage: string; targetLanguage: string }) => Promise<Engine>;
          };
        }
      ).Translator;
      if (!api) throw Error("Unavailable");
      next = await api.create({ sourceLanguage: "en", targetLanguage: code });
    }
    if (token !== generation) {
      next.destroy?.();
      return;
    }
    engine = next;
    status = "ready";
    notify();
  } catch {
    if (token === generation) {
      status = "partial";
      notify();
    }
  }
}
// Only built-in English copy is passed here. Keep template tokens intact.
export async function translateTemplate(text: string, service: Engine) {
  const pieces = text.split(/(\{[^{}]+\}|https?:\/\/[^\s]+|Ķepatiņa)/g);
  return (
    await Promise.all(
      pieces.map(async (piece, i) => {
        if (i % 2 || !/[A-Za-z]/.test(piece)) return piece;
        const result = await service.translate(piece.trim());
        if (!result.trim()) throw Error("Missing translation");
        return piece.replace(piece.trim(), () => result.trim());
      }),
    )
  ).join("");
}
let running = 0;
function pump() {
  while (engine && pending.size && running < 4) {
    const text = pending.values().next().value!;
    pending.delete(text);
    const token = generation;
    running++;
    void translateTemplate(text, engine)
      .then((value) => {
        if (generation === token) {
          cache.set(text, value);
          notify();
        }
      })
      .catch(() => {
        if (generation === token) {
          status = "partial";
          notify();
        }
      })
      .finally(() => {
        running--;
        pump();
      });
  }
}
function phrase(text: string) {
  if (!engine || !/[a-zA-Z]/.test(text) || text === "Ķepatiņa") return text;
  if (!cache.has(text)) {
    cache.set(text, text);
    pending.add(text);
    queueMicrotask(pump);
  }
  return cache.get(text)!;
}
// Lazy reads avoid translating every hidden screen when the language changes.
export function localCopy<T>(value: T, lang: string): T {
  if (lang !== "en" || !engine || value == null) return value;
  if (typeof value === "string") return phrase(value) as T;
  if (typeof value !== "object") return value;
  return new Proxy(value, {
    get(target, key) {
      const item = Reflect.get(target, key);
      return typeof key === "string" &&
        key !== "id" &&
        key !== "url" &&
        key !== "to" &&
        typeof item !== "function"
        ? localCopy(item, lang)
        : item;
    },
  });
}
export function dictionary(base: Dict, code: Locale): Dict {
  const fixed = translated(code) as Record<string, string>;
  if (!codes.some((c) => c === code)) return base;
  return new Proxy(base, {
    get(target, key) {
      if (typeof key === "string" && Object.hasOwn(fixed, key)) return fixed[key];
      const original = Reflect.get(target, key);
      return language === code ? localCopy(original, "en") : original;
    },
  });
}
