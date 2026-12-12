import { type Locale, localeOf, baseLanguage, translated } from "./locales";
import { record } from "./journal";
import { widgetSummary, updateWidget } from "./native/widget";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { User } from "@supabase/supabase-js";
import { toast } from "sonner";
import { supabase, supabaseConfigured } from "@/integrations/supabase/client";
import { dicts, type Dict, type Lang } from "./i18n";
import {
  latestWeight,
  removeHealthFor,
  type VaccineEntry,
  type VisitEntry,
  type WeightEntry,
} from "./health";
import {
  getNotifPermission,
  requestNotifPermission,
  showTestNotification,
  syncNativeSchedule,
} from "./native/notifications";
import { applyStatusBarTheme, isNative, RECOVERY_EVENT, RECOVERY_KEY } from "./native/platform";
import { accountCopy } from "./account-i18n";
import type { MedCourse } from "./meds";
import type { Expense } from "./expenses";
import {
  addItems,
  applyShared,
  fileIds,
  fileRecords,
  fingerprint,
  merge3,
  stable,
  syncDoc,
  syncMedia,
  type Print,
} from "./sync";
import { deleteLocalFiles, listLocalFiles, restoreLocalFiles, type StoredFile } from "./media";
import type { DocumentEntry, MemoryEntry } from "./memories";
import { emptyState, partitionPetState, type Owner, type SavedState } from "./family-state";
import {
  hasBackupContent,
  readBackupArchive,
  validateLegacyState,
} from "./backup-archive";
import {
  dueForNotification,
  nextDueDate,
  removePetFrom,
  type Pet,
  type Reminder,
  type Species,
} from "./reminders";

export type Theme = "light" | "dark";

interface Settings {
  locale?: Locale;
  theme: Theme;
  lang: Lang;
}

const STATE_KEY = "kepatina/state-v1";
const SETTINGS_KEY = "kepatina/settings-v1";
const SYNCED_KEY = "kepatina/synced-user";
const BASE_KEY = "kepatina/sync-base-v1";
const FILES_KEY = "kepatina/sync-files-v2";
const BEFORE_RESTORE_KEY = "kepatina/state-before-restore";

type NotifState = "unsupported" | "default" | "granted" | "denied";

export interface FamilyInfo {
  id: string;
  code: string;
  ownerId: string;
  members: { userId: string; email: string | null; joinedAt: string | null }[];
  sharedPetOwners: Record<string, string>;
}

/** A family has at most this many members (the database enforces the same limit). */
export const FAMILY_MAX_MEMBERS = 8;

/** Why joining a family did not work. */
export type JoinError = "invalid" | "already" | "full" | "limit" | "error";

interface FamilyLoad {
  info: FamilyInfo;
  data: Partial<SavedState>;
}

interface FamilyData extends Partial<SavedState> {
  sharedPetOwners?: Record<string, string>;
}

/** What this phone and the cloud agreed on at the last sync. */
interface SyncBase {
  userId: string;
  personal?: Print;
  family?: { id: string; print: Print; owners: Record<string, string> };
}

function familySharedState(
  state: Partial<SavedState>,
  sharedPetOwners: Record<string, string>,
): SavedState {
  return partitionPetState({ ...emptyState, ...state }, new Set(Object.keys(sharedPetOwners)))
    .sharedState;
}

function sharedFamilyData(state: SavedState, sharedPetOwners: Record<string, string>): FamilyData {
  return { ...familySharedState(state, sharedPetOwners), sharedPetOwners };
}

function otherMembersPetIds(family: FamilyInfo, userId: string): Set<string> {
  return new Set(
    Object.entries(family.sharedPetOwners)
      .filter(([, ownerId]) => ownerId !== userId)
      .map(([petId]) => petId),
  );
}

function personalFamilyData(
  state: SavedState,
  sharedPetOwners: Record<string, string>,
  userId: string,
): SavedState {
  const sharedPetIds = new Set(Object.keys(sharedPetOwners));
  const privateState = partitionPetState(state, sharedPetIds).privateState;
  const ownedPetIds = new Set(
    Object.entries(sharedPetOwners)
      .filter(([, ownerId]) => ownerId === userId)
      .map(([petId]) => petId),
  );
  const ownedSharedState = partitionPetState(state, ownedPetIds).sharedState;
  return addItems(privateState, ownedSharedState);
}

function sameFamily(a: FamilyInfo | null, b: FamilyInfo | null): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

interface Ctx extends SavedState {
  ready: boolean;
  t: Dict;
  settings: Settings;
  setTheme: (t: Theme) => void;
  setLang: (l: Locale) => void;
  user: User | null;
  selectedPet: Pet | undefined;
  addPet: (name: string, species: Species, photo: string | null) => void;
  updatePet: (id: string, patch: Partial<Pet>) => void;
  removePet: (id: string) => Promise<void>;
  selectPet: (id: string) => void;
  addReminder: (r: Omit<Reminder, "id">) => void;
  removeReminder: (id: string) => void;
  markDone: (id: string) => void;
  setOwner: (patch: Partial<Owner>) => void;
  toggleCheck: (key: string) => void;
  addWeight: (petId: string, date: string, kg: number) => void;
  removeWeight: (id: string) => void;
  addVaccine: (v: Omit<VaccineEntry, "id">) => void;
  removeVaccine: (id: string) => void;
  addVisit: (v: Omit<VisitEntry, "id">) => void;
  removeVisit: (id: string) => void;
  addMemory: (memory: Omit<MemoryEntry, "id">) => void;
  /** Changes the memories in one step (edit an entry, move photos between albums, ...). */
  updateMemories: (update: (memories: MemoryEntry[]) => MemoryEntry[]) => void;
  removeMemory: (id: string) => Promise<boolean>;
  addDocument: (document: Omit<DocumentEntry, "id">) => boolean;
  /** Changes the documents in one step (edit title, category, linked record, ...). */
  updateDocuments: (update: (documents: DocumentEntry[]) => DocumentEntry[]) => void;
  removeDocument: (id: string) => Promise<boolean>;
  addMed: (m: Omit<MedCourse, "id" | "done">) => void;
  removeMed: (id: string) => void;
  toggleDose: (id: string, key: string) => void;
  addExpense: (expense: Omit<Expense, "id">) => void;
  updateExpense: (id: string, expense: Omit<Expense, "id">) => void;
  removeExpense: (id: string) => void;
  notif: NotifState;
  enableNotifications: () => Promise<void>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<string | null>;
  recovery: boolean;
  clearRecovery: () => void;
  exportBackup: () => string;
  restoreBackup: (raw: string) => boolean;
  online: boolean;
  family: FamilyInfo | null;
  createFamily: () => Promise<boolean>;
  joinFamily: (code: string) => Promise<JoinError | null>;
  setPetShared: (petId: string, shared: boolean) => boolean;
  leaveFamily: () => Promise<void>;
  removeMember: (userId: string) => Promise<void>;
  regenerateCode: () => Promise<boolean>;
  refreshFamily: () => Promise<void>;
}

const AppCtx = createContext<Ctx | null>(null);
const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SavedState>(emptyState);
  const [settings, setSettings] = useState<Settings>({ theme: "light", lang: "lv" });
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [notif, setNotif] = useState<NotifState>("default");
  const [online, setOnline] = useState(true);
  const [recovery, setRecovery] = useState(false);
  const storageWarned = useRef(false);
  const [family, setFamily] = useState<FamilyInfo | null>(null);
  const userRef = useRef(user);
  userRef.current = user;
  // Raising `epoch` calls off a sync that is running; `paused` blocks new ones (sign-out etc.)
  const epoch = useRef(0);
  const paused = useRef(false);
  const running = useRef(false);
  const again = useRef(false);
  const familyLoaded = useRef<string | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;
  const familyRef = useRef<FamilyInfo | null>(null);
  familyRef.current = family;
  const syncWarned = useRef(false);
  const refreshFamilyRef = useRef<() => Promise<void>>(async () => {});
  // Bumped to make the cloud sync try again (after an error, or right after joining a family)
  const [syncRetry, setSyncRetry] = useState(0);

  useEffect(() => {
    setOnline(navigator.onLine);
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  // Password-reset link opened: ask for a new password on the profile page
  useEffect(() => {
    try {
      if (sessionStorage.getItem(RECOVERY_KEY)) setRecovery(true);
    } catch {
      /* ignore */
    }
    const on = () => setRecovery(true);
    window.addEventListener(RECOVERY_EVENT, on);
    return () => window.removeEventListener(RECOVERY_EVENT, on);
  }, []);

  // Load local data
  useEffect(() => {
    try {
      const s = localStorage.getItem(STATE_KEY);
      if (s) setState({ ...emptyState, ...JSON.parse(s) });
      // No saved data: an old base would make everything in the cloud look "deleted".
      else localStorage.removeItem(BASE_KEY);
      const st = localStorage.getItem(SETTINGS_KEY);
      if (st) setSettings((cur) => ({ ...cur, ...JSON.parse(st) }));
    } catch {
      /* ignore corrupt storage */
      try {
        localStorage.removeItem(BASE_KEY);
      } catch {
        /* storage is unavailable */
      }
    }
    void getNotifPermission().then(setNotif);
    setReady(true);
  }, []);

  // Persist local
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(state));
    } catch {
      try {
        localStorage.removeItem(BASE_KEY);
      } catch {
        /* storage is unavailable */
      }
      // The phone's storage is full: tell the person once, so that nothing is lost silently.
      if (!storageWarned.current) {
        storageWarned.current = true;
        toast.error(accountCopy[settings.lang].storageFull);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, ready]);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    document.documentElement.classList.toggle("dark", settings.theme === "dark");
    document.documentElement.lang = localeOf(settings);
    void applyStatusBarTheme(settings.theme);
  }, [settings, ready]);

  // Auth
  useEffect(() => {
    if (!supabaseConfigured) return;
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user.id !== userRef.current?.id) {
        epoch.current++;
        paused.current = false;
        familyLoaded.current = null;
      }
      if (event === "PASSWORD_RECOVERY") setRecovery(true);
      setUser(session?.user ?? null);
    });
    supabase.auth.getUser().then(({ data }) => setUser(data.user ?? null));
    return () => sub.subscription.unsubscribe();
  }, []);

  /** null = not in a family; "error" = could not find out (network / server) — never treat that as "not in a family". */
  const loadFamily = useCallback(async (uid: string): Promise<FamilyLoad | null | "error"> => {
    const { data: mem, error: memError } = await supabase
      .from("family_members")
      .select("family_id")
      .eq("user_id", uid)
      .maybeSingle();
    if (memError) return "error";
    if (!mem) return null;
    const [famRes, membersRes] = await Promise.all([
      supabase
        .from("families")
        .select("id, invite_code, owner_id, data")
        .eq("id", mem.family_id)
        .maybeSingle(),
      supabase
        .from("family_members")
        .select("user_id, email, joined_at")
        .eq("family_id", mem.family_id)
        .order("joined_at"),
    ]);
    if (famRes.error || membersRes.error) return "error";
    const fam = famRes.data;
    if (!fam) return null;
    const rawData = (fam.data ?? {}) as FamilyData;
    const sharedPetOwners = {
      ...Object.fromEntries((rawData.pets ?? []).map((pet) => [pet.id, fam.owner_id])),
      ...(rawData.sharedPetOwners ?? {}),
    };
    const { sharedPetOwners: _ignored, ...data } = rawData;
    return {
      info: {
        id: fam.id,
        code: fam.invite_code,
        ownerId: fam.owner_id,
        sharedPetOwners,
        members: (membersRes.data ?? []).map((m) => ({
          userId: m.user_id,
          email: m.email,
          joinedAt: m.joined_at ?? null,
        })),
      },
      data,
    };
  }, []);

  const readBase = (uid: string): SyncBase => {
    try {
      const saved = JSON.parse(localStorage.getItem(BASE_KEY) ?? "null") as SyncBase | null;
      if (saved?.userId === uid) return saved;
    } catch {
      /* treated as "never synced" */
    }
    return { userId: uid };
  };

  const writeBase = (base: SyncBase) => {
    try {
      localStorage.setItem(BASE_KEY, JSON.stringify(base));
    } catch {
      localStorage.removeItem(BASE_KEY);
    }
  };

  const forgetFamilyBase = () => {
    const uid = userRef.current?.id;
    if (!uid) return;
    const { family: _old, ...rest } = readBase(uid);
    writeBase(rest);
  };

  /** Saves a merged state at once: the base may only be written after the data itself. */
  const applyState = (
    snapshot: SavedState,
    next: SavedState,
    removeFiles?: "all" | "of-remaining-pets",
  ) => {
    if (stable(snapshot) === stable(next)) return;
    localStorage.setItem(STATE_KEY, JSON.stringify(next));
    if (removeFiles) {
      const stillUsed = fileIds(next);
      const pets = new Set(next.pets.map((pet) => pet.id));
      const gone = [...snapshot.memories, ...snapshot.documents]
        .filter((record) => removeFiles === "all" || pets.has(record.petId))
        .flatMap((record) => ("files" in record ? record.files : [record.file]))
        .filter((file) => !stillUsed.has(file.id));
      if (gone.length) void deleteLocalFiles(gone).catch(() => undefined);
    }
    stateRef.current = next;
    // If something was changed on screen at this very moment, keep that change too.
    setState((cur) =>
      cur === snapshot ? next : (merge3(fingerprint(snapshot), cur, next) as SavedState),
    );
  };

  /** Removes other members' pets from this phone when we are no longer in the family. */
  const dropFamily = (uid: string) => {
    const known = familyRef.current?.sharedPetOwners ?? readBase(uid).family?.owners ?? {};
    const others = new Set(Object.keys(known).filter((id) => known[id] !== uid));
    forgetFamilyBase();
    applyState(stateRef.current, partitionPetState(stateRef.current, others).privateState);
    familyRef.current = null;
    setFamily(null);
  };

  const syncFamily = async (uid: string, alive: () => boolean) => {
    const loaded = await loadFamily(uid);
    if (!alive()) return;
    if (loaded === "error") throw new Error("Could not load the family.");
    if (!loaded) {
      if (familyRef.current || readBase(uid).family) {
        dropFamily(uid);
        toast.info(dicts[settings.lang].famGone);
      }
      return;
    }
    const id = loaded.info.id;
    const saved = readBase(uid).family;
    const base = saved?.id === id ? saved : undefined;
    const owners =
      (familyLoaded.current === id ? familyRef.current?.sharedPetOwners : base?.owners) ??
      loaded.info.sharedPetOwners;
    let info = loaded.info;
    const result = await syncDoc<FamilyData>({
      base: base?.print,
      preferLocal: Boolean(base),
      read: async () => {
        const { data, error } = await supabase
          .from("families")
          .select("data, updated_at, owner_id")
          .eq("id", id)
          .maybeSingle();
        if (error || !data) throw error ?? new Error("The family is not available.");
        const raw = (data.data ?? {}) as FamilyData;
        const sharedPetOwners = {
          ...Object.fromEntries((raw.pets ?? []).map((pet) => [pet.id, data.owner_id])),
          ...(raw.sharedPetOwners ?? {}),
        };
        info = { ...info, ownerId: data.owner_id };
        return {
          data: sharedFamilyData({ ...emptyState, ...raw }, sharedPetOwners),
          version: data.updated_at,
        };
      },
      seed: async () => undefined,
      getLocal: () => (alive() ? sharedFamilyData(stateRef.current, owners) : null),
      write: async (next, seen) => {
        const { data, error } = await supabase
          .from("families")
          .update({ data: next as never, updated_at: new Date().toISOString() })
          .eq("id", id)
          .eq("updated_at", String(seen?.version))
          .select("id");
        if (error) throw error;
        return Boolean(data?.length);
      },
    });
    if (!result || !alive()) return;
    const snapshot = stateRef.current;
    const currentOwners =
      (familyLoaded.current === id ? familyRef.current?.sharedPetOwners : undefined) ?? owners;
    // Changes made while we were waiting for the network are kept.
    const shared = merge3(
      fingerprint(result.local),
      sharedFamilyData(snapshot, currentOwners),
      result.merged,
    ) as FamilyData;
    const nextOwners = shared.sharedPetOwners ?? {};
    const next = applyShared(
      snapshot,
      familySharedState(shared, nextOwners),
      currentOwners,
      nextOwners,
      uid,
    );
    applyState(snapshot, next, "of-remaining-pets");
    writeBase({
      ...readBase(uid),
      family: { id, print: fingerprint(result.merged), owners: nextOwners },
    });
    const nextInfo = { ...info, sharedPetOwners: nextOwners };
    familyLoaded.current = id;
    familyRef.current = nextInfo;
    setFamily((cur) => (cur && stable(cur) === stable(nextInfo) ? cur : nextInfo));
  };

  /** The data saved by the previous version of the app, used until the first sync. */
  const loadOldCloudData = async (uid: string): Promise<SavedState | undefined> => {
    const storage = supabase.storage.from("user-backups");
    const { data: objects, error } = await storage.list(uid, { limit: 100, search: "backup" });
    if (error) throw error;
    const names = ["backup.zip", "backup.prev.zip"].filter((name) =>
      objects?.some((object) => object.name === name),
    );
    for (const name of names) {
      const { data, error: downloadError } = await storage.download(`${uid}/${name}`);
      if (downloadError || !data) continue;
      try {
        return (await readBackupArchive(data)).state;
      } catch (e) {
        console.error(`[sync] ${name} is damaged`, e);
      }
    }
    if (names.length) throw new Error("The cloud backup could not be read.");
    const legacy = await supabase
      .from("user_state")
      .select("data")
      .eq("user_id", uid)
      .maybeSingle();
    if (legacy.error) throw legacy.error;
    return validateLegacyState(legacy.data?.data) ?? undefined;
  };

  const syncPersonal = async (uid: string, preferLocal: boolean, alive: () => boolean) => {
    const personalOf = (current: SavedState): SavedState => {
      const fam = familyRef.current;
      const own = fam ? personalFamilyData(current, fam.sharedPetOwners, uid) : current;
      return { ...own, selectedPetId: null };
    };
    const result = await syncDoc<SavedState>({
      base: readBase(uid).personal,
      preferLocal,
      read: async () => {
        const { data, error } = await supabase
          .from("sync_state")
          .select("data, rev")
          .eq("user_id", uid)
          .maybeSingle();
        if (error) throw error;
        return data
          ? { data: { ...emptyState, ...(data.data as Partial<SavedState>) }, version: data.rev }
          : null;
      },
      seed: () => loadOldCloudData(uid),
      getLocal: () => (alive() ? personalOf(stateRef.current) : null),
      write: async (next, seen) => {
        if (!seen) {
          const { error } = await supabase
            .from("sync_state")
            .insert({ user_id: uid, rev: 1, data: next as never });
          if (error && error.code !== "23505") throw error; // 23505: another device was first
          return !error;
        }
        const { data, error } = await supabase
          .from("sync_state")
          .update({
            data: next as never,
            rev: Number(seen.version) + 1,
            updated_at: new Date().toISOString(),
          })
          .eq("user_id", uid)
          .eq("rev", Number(seen.version))
          .select("rev");
        if (error) throw error;
        return Boolean(data?.length);
      },
    });
    if (!result || !alive()) return;
    const snapshot = stateRef.current;
    const current = personalOf(snapshot);
    const mine =
      stable(current) === stable(result.local)
        ? result.merged
        : (merge3(fingerprint(result.local), current, result.merged) as SavedState);
    const ownIds = new Set(current.pets.map((pet) => pet.id));
    const fam = familyRef.current;
    const others = new Set(
      Object.keys(fam?.sharedPetOwners ?? {}).filter(
        (id) => !ownIds.has(id) && fam?.sharedPetOwners[id] !== uid,
      ),
    );
    const next = addItems(mine, partitionPetState(snapshot, others).sharedState);
    next.selectedPetId = next.pets.some((pet) => pet.id === snapshot.selectedPetId)
      ? snapshot.selectedPetId
      : (next.pets[0]?.id ?? null);
    applyState(snapshot, next, "all");
    writeBase({ ...readBase(uid), personal: fingerprint(result.merged) });
  };

  /** Photos and documents: one cloud object per file, so nothing is uploaded twice. */
  const syncFiles = async (uid: string, firstHere: boolean, alive: () => boolean) => {
    const storage = supabase.storage.from("user-backups");
    const folder = `${uid}/files`;
    let saved: { userId?: string; known?: string[]; prefs?: string; zipRead?: boolean } = {};
    try {
      saved = JSON.parse(localStorage.getItem(FILES_KEY) ?? "{}");
    } catch {
      /* start over: at worst a deleted file stays in the cloud */
    }
    if (saved.userId !== uid) saved = {};

    // Language and theme: sent when changed here, taken over by a new phone.
    let prefs = settings;
    if (firstHere && saved.prefs === undefined) {
      const { data } = await storage.download(`${uid}/settings.json`);
      if (data) {
        try {
          prefs = { ...settings, ...(JSON.parse(await data.text()) as Partial<Settings>) };
          if (alive()) setSettings(prefs);
        } catch {
          /* keep the settings of this phone */
        }
      }
    }
    if (saved.prefs !== stable(prefs)) {
      const { error } = await storage.upload(
        `${uid}/settings.json`,
        new Blob([JSON.stringify(prefs)], { type: "application/json" }),
        { upsert: true, contentType: "application/json" },
      );
      if (error) throw error;
    }

    const own = familyRef.current
      ? personalFamilyData(stateRef.current, familyRef.current.sharedPetOwners, uid)
      : stateRef.current;
    let zipRead = saved.zipRead ?? false;
    const known = await syncMedia({
      records: fileRecords(stateRef.current),
      own: fileIds(own),
      known: new Set(saved.known ?? []),
      alive,
      listCloud: async () => {
        const names: string[] = [];
        for (let offset = 0; ; offset += 100) {
          const { data, error } = await storage.list(folder, { limit: 100, offset });
          if (error) throw error;
          names.push(...(data ?? []).map((file) => file.name));
          if (!data || data.length < 100) return names;
        }
      },
      listLocal: listLocalFiles,
      saveLocal: restoreLocalFiles,
      download: async (id) => {
        const { data, error } = await storage.download(`${folder}/${id}`);
        if (error || !data) throw error ?? new Error("Could not download a file.");
        return data;
      },
      upload: async (file) => {
        const { error } = await storage.upload(`${folder}/${file.id}`, file.blob, {
          upsert: true,
          contentType: file.type,
        });
        if (error) throw error;
      },
      remove: async (ids) => {
        const { error } = await storage.remove(ids.map((id) => `${folder}/${id}`));
        if (error) throw error;
      },
      oldArchive: async () => {
        if (zipRead) return [];
        const { data: objects, error } = await storage.list(uid, { limit: 100, search: "backup" });
        if (error) throw error;
        for (const name of ["backup.zip", "backup.prev.zip"]) {
          if (!objects?.some((object) => object.name === name)) continue;
          const { data, error: downloadError } = await storage.download(`${uid}/${name}`);
          if (downloadError || !data) throw downloadError ?? new Error("Could not download files.");
          try {
            const { files } = await readBackupArchive(data);
            zipRead = true;
            return files;
          } catch (e) {
            console.error(`[sync] ${name} is damaged`, e);
          }
        }
        zipRead = true;
        return [];
      },
    });
    if (!known) return;
    localStorage.setItem(
      FILES_KEY,
      JSON.stringify({ userId: uid, known, prefs: stable(prefs), zipRead }),
    );
  };

  const runSync = async () => {
    const uid = userRef.current?.id;
    if (!uid || !supabaseConfigured || !navigator.onLine || paused.current) return;
    if (running.current) {
      again.current = true;
      return;
    }
    running.current = true;
    const started = epoch.current;
    const alive = () =>
      started === epoch.current && !paused.current && userRef.current?.id === uid;
    try {
      const previous = localStorage.getItem(SYNCED_KEY);
      if (previous && previous !== uid) {
        // Another account was used on this phone: its data must not move to this one.
        localStorage.removeItem(BASE_KEY);
        applyState(stateRef.current, emptyState); // files stay on the phone
      }
      localStorage.setItem(SYNCED_KEY, uid);
      const local = stateRef.current;
      const empty = !hasBackupContent(local);
      const firstHere = empty && !readBase(uid).personal;
      await syncFamily(uid, alive);
      if (!alive()) return;
      // First sync: a new phone keeps what the family sync just brought; an updated
      // app with old data lets the cloud win.
      await syncPersonal(uid, !previous || previous !== uid || empty, alive);
      if (!alive()) return;
      await syncFiles(uid, firstHere, alive);
      syncWarned.current = false;
    } catch (error) {
      console.error("[sync] failed, will try again", error);
      if (!syncWarned.current) {
        syncWarned.current = true;
        toast.error(dicts[settings.lang].cloudSyncFail);
      }
    } finally {
      running.current = false;
      if (again.current) {
        again.current = false;
        setSyncRetry((n) => n + 1);
      }
    }
  };
  const runSyncRef = useRef(runSync);
  runSyncRef.current = runSync;

  // Send and receive shortly after any change
  useEffect(() => {
    if (!ready || !user || !online) return;
    const timer = setTimeout(() => void runSyncRef.current(), 800);
    return () => clearTimeout(timer);
  }, [ready, user, online, state, family, settings, syncRetry]);

  // Look for changes from other devices: live, on return to the app and every 30 seconds
  useEffect(() => {
    if (!user || !supabaseConfigured) return;
    const check = () => {
      if (document.visibilityState === "visible") setSyncRetry((n) => n + 1);
    };
    const timer = setInterval(check, 30000);
    document.addEventListener("visibilitychange", check);
    let channel = supabase
      .channel(`sync-${user.id}-${Math.random().toString(36).slice(2)}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "sync_state", filter: `user_id=eq.${user.id}` },
        check,
      );
    if (family?.id)
      channel = channel.on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "families", filter: `id=eq.${family.id}` },
        check,
      );
    channel.subscribe();
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
      void supabase.removeChannel(channel);
    };
  }, [user, family?.id]);

  /** Re-reads the member list / code / owner. If we were removed from the family, go back to personal mode. */
  const refreshFamily = useCallback(async () => {
    if (!user || !online) return;
    const fam = await loadFamily(user.id);
    if (fam === "error") return; // a network hiccup is not a removal
    if (!fam) {
      setSyncRetry((n) => n + 1); // the sync removes the other members' pets
      return;
    }
    // Which pets are shared is owned by the sync; a pending change must not be overwritten.
    setFamily((cur) => {
      const next = cur ? { ...fam.info, sharedPetOwners: cur.sharedPetOwners } : fam.info;
      return sameFamily(cur, next) ? cur : next;
    });
  }, [user, online, loadFamily]);
  refreshFamilyRef.current = refreshFamily;

  // Coming back to the app (or back online): check that we are still in the family and the member list is current
  useEffect(() => {
    if (!family) return;
    const check = () => {
      if (document.visibilityState === "visible") void refreshFamilyRef.current();
    };
    document.addEventListener("visibilitychange", check);
    window.addEventListener("online", check);
    return () => {
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("online", check);
    };
  }, [family?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const createFamily = useCallback(async () => {
    if (!user) return false;
    const initialData = sharedFamilyData(emptyState, {});
    const { error } = await supabase.rpc("create_family", { initial: initialData as never });
    if (error) return false;
    await refreshFamily();
    setSyncRetry((n) => n + 1);
    return true;
  }, [user, refreshFamily]);

  const setPetShared = useCallback(
    (petId: string, shared: boolean) => {
      if (!user || !family) return false;
      const currentOwner = family.sharedPetOwners[petId];
      if (shared) {
        if (currentOwner) return currentOwner === user.id || family.ownerId === user.id;
        if (!stateRef.current.pets.some((pet) => pet.id === petId)) return false;
        setFamily((current) =>
          current
            ? {
                ...current,
                sharedPetOwners: { ...current.sharedPetOwners, [petId]: user.id },
              }
            : current,
        );
        return true;
      }
      if (currentOwner !== user.id && family.ownerId !== user.id) return false;
      setFamily((current) => {
        if (!current) return current;
        const sharedPetOwners = { ...current.sharedPetOwners };
        delete sharedPetOwners[petId];
        return { ...current, sharedPetOwners };
      });
      return true;
    },
    [user, family],
  );

  const joinFamily = useCallback(async (code: string): Promise<JoinError | null> => {
    const { data, error } = await supabase.rpc("join_family", { code });
    if (error) {
      const m = error.message.toLowerCase();
      if (m.includes("already in a family")) return "already";
      if (m.includes("family full")) return "full";
      if (m.includes("too many attempts")) return "limit";
      return "error";
    }
    if (!data) return "invalid";
    // Reload the member's private cloud state separately from the family's shared pets.
    setSyncRetry((n) => n + 1);
    return null;
  }, []);

  const leaveFamily = useCallback(async () => {
    if (!user || !family) return;
    epoch.current++;
    paused.current = true;
    const { error } = await supabase.rpc("leave_family");
    if (error) {
      paused.current = false;
      console.error("[family] leave_family failed", {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint,
      });
      toast.error(error.message || dicts[settings.lang].famError);
      return;
    }
    // If the creator leaves, the database hands the family over to the next member.
    dropFamily(user.id);
    paused.current = false;
    toast.success(dicts[settings.lang].famLeft);
    // Keep privately owned pets and data, but do not copy other members' shared bundles.
  }, [user, family, settings.lang]);

  const removeMember = useCallback(
    async (userId: string) => {
      if (!family) return;
      const { data, error } = await supabase
        .from("family_members")
        .delete()
        .eq("family_id", family.id)
        .eq("user_id", userId)
        .select("user_id");
      if (error) {
        console.error("[family] remove member failed", error);
        toast.error(error.message || dicts[settings.lang].famError);
      } else if (!data || data.length === 0) {
        console.error("[family] remove member returned no deleted row", { userId });
        toast.error(dicts[settings.lang].famError);
      } else toast.success(dicts[settings.lang].famMemberRemoved);
      await refreshFamily();
    },
    [family, refreshFamily, settings.lang],
  );

  const regenerateCode = useCallback(async (): Promise<boolean> => {
    const { data, error } = await supabase.rpc("regenerate_invite_code");
    if (error || !data) return false;
    setFamily((cur) => (cur ? { ...cur, code: data } : cur));
    return true;
  }, []);

  const clearRecovery = useCallback(() => {
    try {
      sessionStorage.removeItem(RECOVERY_KEY);
    } catch {
      /* ignore */
    }
    setRecovery(false);
  }, []);

  const deleteAccount = useCallback(async (): Promise<string | null> => {
    if (!user) return "not signed in";
    // Stop syncing first, so that the data is not uploaded again while it is being deleted.
    epoch.current++;
    paused.current = true;
    const failed = (message: string) => {
      paused.current = false;
      setSyncRetry((n) => n + 1); // puts the backup back if it was already removed
      return message;
    };
    // Files must be removed while we are still signed in.
    const removeFolder = async (bucket: string, folder: string): Promise<string | null> => {
      const storage = supabase.storage.from(bucket);
      for (;;) {
        const { data, error } = await storage.list(folder, { limit: 100 });
        if (error) return error.message;
        if (!data?.length) return null;
        const removed = await storage.remove(data.map((file) => `${folder}/${file.name}`));
        if (removed.error) return removed.error.message;
        if (!removed.data?.length) return "could not delete stored files";
      }
    };
    try {
      const familyId = familyRef.current?.id;
      const fileError =
        (familyId ? await removeFolder("family-chat", `${familyId}/${user.id}`) : null) ??
        (await removeFolder("user-backups", `${user.id}/files`)) ??
        (await removeFolder("user-backups", user.id));
      if (fileError) return failed(fileError);
      const { error } = await supabase.rpc("delete_my_account");
      if (error) return failed(error.message);
    } catch (error) {
      return failed(error instanceof Error ? error.message : String(error));
    }
    try {
      await supabase.auth.signOut({ scope: "local" });
    } catch {
      /* the account is gone anyway */
    }
    localStorage.removeItem(BASE_KEY);
    localStorage.removeItem(FILES_KEY);
    localStorage.removeItem(SYNCED_KEY);
    setFamily(null);
    setUser(null);
    return null;
  }, [user]);

  const exportBackup = useCallback(
    () =>
      JSON.stringify({
        app: "kepatina",
        version: 1,
        exportedAt: new Date().toISOString(),
        data: stateRef.current,
      }),
    [],
  );

  const restoreBackup = useCallback((raw: string): boolean => {
    try {
      const j = JSON.parse(raw) as { app?: string; data?: Partial<SavedState> };
      const d = j?.data;
      if (j?.app !== "kepatina" || !d || !Array.isArray(d.pets)) return false;
      try {
        // keep the data that is being replaced, just in case
        localStorage.setItem(BEFORE_RESTORE_KEY, JSON.stringify(stateRef.current));
      } catch {
        /* ignore */
      }
      epoch.current++;
      localStorage.removeItem(BASE_KEY);
      setState({ ...emptyState, ...d, owner: { ...emptyState.owner, ...(d.owner ?? {}) } });
      return true;
    } catch {
      return false;
    }
  }, []);

  const t = useMemo(
    () => ({ ...dicts[settings.lang], ...translated(localeOf(settings)) }),
    [settings],
  );

  // Native: schedule every upcoming reminder / medication dose on the phone itself,
  // so notifications arrive even when the app is closed.
  useEffect(() => {
    if (!ready || !isNative()) return;
    const refresh = () => {
      if (document.visibilityState !== "hidden")
        void syncNativeSchedule(
          { pets: state.pets, reminders: state.reminders, meds: state.meds ?? [] },
          t.appName,
        );
    };
    refresh();
    document.addEventListener("visibilitychange", refresh);
    const timer = setInterval(refresh, 6 * 3600000);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [ready, state.pets, state.reminders, state.meds, notif, t.appName]);

  // Web fallback (opened in a browser): notify for due reminders while the page is open.
  useEffect(() => {
    if (!ready || isNative()) return;
    const check = () => {
      if (!("Notification" in window) || Notification.permission !== "granted") return;
      const due = dueForNotification(state.reminders);
      if (!due.length) return;
      const sent = new Map<string, string>();
      due.forEach((r) => {
        const pet = state.pets.find((p) => p.id === r.petId);
        try {
          new Notification(`${t.notifPrefix} ${pet?.name ?? ""}`.trim(), {
            body: r.title,
            icon: pet?.photo ?? "./icon-192.png",
          });
          sent.set(r.id, r.dueAt);
        } catch {
          // Browser refused delivery. Leave it pending.
        }
      });
      if (!sent.size) return;
      setState((s) => ({
        ...s,
        reminders: s.reminders.map((r) =>
          sent.has(r.id) ? { ...r, notifiedFor: sent.get(r.id)! } : r,
        ),
      }));
    };
    check();
    const i = setInterval(check, 30000);
    return () => clearInterval(i);
  }, [ready, state.reminders, state.pets, t]);

  const enableNotifications = useCallback(async () => {
    const p = await requestNotifPermission();
    setNotif(p);
    if (p === "granted") {
      toast.success(t.notifTest);
      await showTestNotification(t.appName, t.notifTest);
    } else if (p === "unsupported") {
      toast.error(t.notifUnsupported);
    } else {
      toast.error(t.notifDenied);
    }
  }, [t]);

  const addPet = useCallback((name: string, species: Species, photo: string | null) => {
    const pet: Pet = {
      id: makeId(),
      name: name.trim(),
      species,
      photo,
      createdAt: new Date().toISOString(),
    };
    setState((s) => ({ ...s, pets: [...s.pets, pet], selectedPetId: s.selectedPetId ?? pet.id }));
  }, []);

  const updatePet = useCallback((id: string, patch: Partial<Pet>) => {
    setState((s) => ({ ...s, pets: s.pets.map((p) => (p.id === id ? { ...p, ...patch } : p)) }));
  }, []);

  const removePet = useCallback(
    async (id: string) => {
      const current = stateRef.current;
      const files: StoredFile[] = [
        ...current.memories
          .filter((memory) => memory.petId === id)
          .flatMap((memory) => memory.files),
        ...current.documents
          .filter((document) => document.petId === id)
          .map((document) => document.file),
      ];
      try {
        await deleteLocalFiles(files);
      } catch {
        toast.error(dicts[settings.lang].memoryDeleteError);
        return;
      }
      setState((s) => {
        const next = removePetFrom(s.pets, s.reminders, id);
        return {
          ...s,
          ...next,
          weights: removeHealthFor(s.weights, id),
          vaccines: removeHealthFor(s.vaccines, id),
          visits: removeHealthFor(s.visits, id),
          memories: s.memories.filter((memory) => memory.petId !== id),
          documents: s.documents.filter((document) => document.petId !== id),
          meds: (s.meds ?? []).filter((m) => m.petId !== id),
          expenses: (s.expenses ?? []).filter((e) => e.petId !== id),
          selectedPetId: s.selectedPetId === id ? (next.pets[0]?.id ?? null) : s.selectedPetId,
        };
      });
      setFamily((current) => {
        if (!current?.sharedPetOwners[id]) return current;
        const sharedPetOwners = { ...current.sharedPetOwners };
        delete sharedPetOwners[id];
        return { ...current, sharedPetOwners };
      });
    },
    [settings.lang],
  );

  const removeMemory = useCallback(
    async (id: string) => {
      const memory = stateRef.current.memories.find((entry) => entry.id === id);
      if (!memory) return false;
      try {
        await deleteLocalFiles(memory.files);
      } catch {
        toast.error(dicts[settings.lang].memoryDeleteError);
        return false;
      }
      setState((s) => ({ ...s, memories: s.memories.filter((entry) => entry.id !== id) }));
      return true;
    },
    [settings.lang],
  );

  const removeDocument = useCallback(
    async (id: string) => {
      const document = stateRef.current.documents.find((entry) => entry.id === id);
      if (!document) return false;
      try {
        await deleteLocalFiles([document.file]);
      } catch {
        toast.error(dicts[settings.lang].documentsDeleteError);
        return false;
      }
      setState((s) => ({
        ...s,
        documents: s.documents.filter((entry) => entry.id !== id),
      }));
      return true;
    },
    [settings.lang],
  );

  useEffect(() => {
    if (ready)
      updateWidget(widgetSummary(state.pets, state.reminders, state.meds ?? [], settings.lang));
  }, [ready, state.pets, state.reminders, state.meds, settings.lang]);

  const value = useMemo<Ctx>(
    () => ({
      ...state,
      ready,
      t,
      settings,
      setTheme: (theme) => setSettings((s) => ({ ...s, theme })),
      setLang: (locale) => setSettings((s) => ({ ...s, lang: baseLanguage(locale), locale })),
      user,
      selectedPet: state.pets.find((p) => p.id === state.selectedPetId),
      addPet,
      updatePet,
      removePet,
      selectPet: (id) => setState((s) => ({ ...s, selectedPetId: id })),
      addReminder: (r) =>
        setState((s) => ({ ...s, reminders: [...s.reminders, { ...r, id: makeId() }] })),
      removeReminder: (id) =>
        setState((s) => ({ ...s, reminders: s.reminders.filter((r) => r.id !== id) })),
      markDone: (id) =>
        setState((s) => {
          const r = s.reminders.find((x) => x.id === id);
          if (!r) return s;
          const pets = record(s.pets, r.petId, s.owner.name, "task", r.title);
          if (!r.repeatDays)
            return { ...s, pets, reminders: s.reminders.filter((x) => x.id !== id) };
          const dueAt = nextDueDate(r.dueAt, r.repeatDays).toISOString();
          return {
            ...s,
            pets,
            reminders: s.reminders.map((x) =>
              x.id === id ? { ...x, dueAt, notifiedFor: null } : x,
            ),
          };
        }),
      addWeight: (petId, date, kg) =>
        setState((s) => {
          const weights = [...s.weights, { id: makeId(), petId, date, kg }];
          // keep the medical card's "weight" field in sync with the newest measurement
          const latest = latestWeight(weights, petId);
          return {
            ...s,
            weights,
            pets: s.pets.map((p) =>
              p.id === petId && latest
                ? { ...p, weightKg: String(Number(latest.kg.toFixed(3))) }
                : p,
            ),
          };
        }),
      removeWeight: (id) =>
        setState((s) => {
          const gone = s.weights.find((w) => w.id === id);
          const weights = s.weights.filter((w) => w.id !== id);
          if (!gone) return s;
          const latest = latestWeight(weights, gone.petId);
          return {
            ...s,
            weights,
            pets: s.pets.map((p) =>
              p.id === gone.petId && latest
                ? { ...p, weightKg: String(Number(latest.kg.toFixed(3))) }
                : p,
            ),
          };
        }),
      addVaccine: (v) =>
        setState((s) => ({ ...s, vaccines: [...s.vaccines, { ...v, id: makeId() }] })),
      removeVaccine: (id) =>
        setState((s) => ({
          ...s,
          vaccines: s.vaccines.filter((v) => v.id !== id),
          documents: s.documents.map((document) =>
            document.recordKind === "vaccine" && document.recordId === id
              ? { ...document, recordKind: undefined, recordId: undefined }
              : document,
          ),
        })),
      addVisit: (v) => setState((s) => ({ ...s, visits: [...s.visits, { ...v, id: makeId() }] })),
      removeVisit: (id) =>
        setState((s) => ({
          ...s,
          visits: s.visits.filter((v) => v.id !== id),
          documents: s.documents.map((document) =>
            document.recordKind === "visit" && document.recordId === id
              ? { ...document, recordKind: undefined, recordId: undefined }
              : document,
          ),
        })),
      addMemory: (memory) =>
        setState((s) => ({ ...s, memories: [...s.memories, { ...memory, id: makeId() }] })),
      updateMemories: (update) => setState((s) => ({ ...s, memories: update(s.memories) })),
      removeMemory,
      addDocument: (document) => {
        const id = makeId();
        setState((s) => ({ ...s, documents: [...s.documents, { ...document, id }] }));
        return true;
      },
      updateDocuments: (update) => setState((s) => ({ ...s, documents: update(s.documents) })),
      removeDocument,
      addMed: (m) =>
        setState((s) => ({ ...s, meds: [...(s.meds ?? []), { ...m, id: makeId(), done: {} }] })),
      removeMed: (id) =>
        setState((s) => ({ ...s, meds: (s.meds ?? []).filter((m) => m.id !== id) })),
      toggleDose: (id, key) =>
        setState((s) => {
          const med = s.meds?.find((m) => m.id === id);
          if (!med) return s;
          return {
            ...s,
            pets: record(
              s.pets,
              med.petId,
              s.owner.name,
              med.done[key] ? "undo" : "dose",
              med.name + " · " + key,
            ),
            meds: (s.meds ?? []).map((m) =>
              m.id === id ? { ...m, done: { ...m.done, [key]: !m.done[key] } } : m,
            ),
          };
        }),
      toggleCheck: (key) =>
        setState((s) => ({ ...s, checks: { ...s.checks, [key]: !s.checks[key] } })),
      addExpense: (expense) =>
        setState((s) => ({
          ...s,
          expenses: [...(s.expenses ?? []), { ...expense, id: makeId() }],
        })),
      updateExpense: (id, expense) =>
        setState((s) => ({
          ...s,
          expenses: (s.expenses ?? []).map((e) => (e.id === id ? { ...expense, id } : e)),
        })),
      removeExpense: (id) =>
        setState((s) => ({ ...s, expenses: (s.expenses ?? []).filter((e) => e.id !== id) })),
      setOwner: (patch) => setState((s) => ({ ...s, owner: { ...s.owner, ...patch } })),
      notif,
      enableNotifications,
      signOut: async () => {
        updateWidget("");
        epoch.current++;
        paused.current = true;
        forgetFamilyBase(); // the pets removed here were not deleted
        familyLoaded.current = null;
        if (family && user) {
          setState(
            partitionPetState(stateRef.current, otherMembersPetIds(family, user.id)).privateState,
          );
        }
        setFamily(null);
        await supabase.auth.signOut();
        paused.current = false;
      },
      deleteAccount,
      recovery,
      clearRecovery,
      exportBackup,
      restoreBackup,
      online,
      family,
      createFamily,
      joinFamily,
      setPetShared,
      leaveFamily,
      removeMember,
      regenerateCode,
      refreshFamily,
    }),
    [
      state,
      ready,
      t,
      settings,
      user,
      addPet,
      updatePet,
      removePet,
      removeMemory,
      removeDocument,
      notif,
      enableNotifications,
      deleteAccount,
      recovery,
      clearRecovery,
      exportBackup,
      restoreBackup,
      online,
      family,
      createFamily,
      joinFamily,
      setPetShared,
      leaveFamily,
      removeMember,
      regenerateCode,
      refreshFamily,
    ],
  );

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

export function useApp() {
  const c = useContext(AppCtx);
  if (!c) throw new Error("useApp outside provider");
  return c;
}

export const SPECIES: Species[] = [
  "Suns",
  "Kaķis",
  "Trusis",
  "Putns",
  "Kāmis",
  "Jūrascūciņa",
  "Rāpuļi",
  "Zivtiņas",
];
export function speciesLabel(t: Dict, s: Species) {
  return {
    Suns: t.spDog,
    Kaķis: t.spCat,
    Trusis: t.spRabbit,
    Putns: t.spBird,
    Kāmis: t.spHamster,
    Jūrascūciņa: t.spGuineaPig,
    Rāpuļi: t.spReptile,
    Zivtiņas: t.spFish,
  }[s];
}
