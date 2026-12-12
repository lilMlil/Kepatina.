// Sync between several devices: a three-way merge (last synced copy, this phone, cloud)
// and a "write only if nobody else has written meanwhile" loop.
import { emptyState, partitionPetState, type SavedState } from "./family-state";

/** A compact fingerprint of a document: the same shape, with short hashes instead of values. */
export type Print = string | { [key: string]: Print };
type Obj = Record<string, unknown>;

const isObj = (v: unknown): v is Obj => !!v && typeof v === "object" && !Array.isArray(v);
const isList = (v: unknown): v is (Obj & { id: string })[] =>
  Array.isArray(v) && v.every((x) => isObj(x) && typeof x["id"] === "string");
const byId = (list: (Obj & { id: string })[]) => new Map(list.map((x) => [x.id, x]));

/** JSON with sorted keys: the database does not keep the order of keys. */
export function stable(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stable).join(",")}]`;
  if (isObj(v))
    return `{${Object.keys(v)
      .filter((k) => v[k] !== undefined)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${stable(v[k])}`)
      .join(",")}}`;
  return JSON.stringify(v) ?? "null";
}

function hash(text: string): string {
  let a = 5381;
  let b = 52711;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    a = (Math.imul(a, 33) ^ c) >>> 0;
    b = (Math.imul(b, 31) + c) >>> 0;
  }
  return `${text.length}.${a.toString(36)}.${b.toString(36)}`;
}

export function fingerprint(v: unknown): Print {
  const entries = isList(v)
    ? v.map((x) => [x.id, x] as const)
    : isObj(v)
      ? Object.entries(v).filter(([, x]) => x !== undefined)
      : null;
  if (!entries) return hash(stable(v));
  return Object.fromEntries(entries.map(([k, x]) => [k, fingerprint(x)]));
}

const printKey = (v: unknown) => (v === undefined ? undefined : stable(fingerprint(v)));
const blank = (v: unknown) => v === undefined || v === null || v === "";

/**
 * Only one side changed since `base` -> take that side (this covers additions and deletions).
 * Both changed -> merge field by field; an edit beats a deletion; `preferLocal` breaks real ties.
 */
export function merge3(
  base: Print | undefined,
  local: unknown,
  remote: unknown,
  preferLocal = true,
): unknown {
  const was = base === undefined ? undefined : stable(base);
  if (printKey(local) === was) return remote;
  if (printKey(remote) === was) return local;
  if (local === undefined) return remote;
  if (remote === undefined) return local;
  const child = (key: string) => (isObj(base) ? (base[key] as Print | undefined) : undefined);
  if (isList(local) && isList(remote)) {
    const l = byId(local);
    const r = byId(remote);
    return [...new Set([...l.keys(), ...r.keys()])]
      .map((id) => merge3(child(id), l.get(id), r.get(id), preferLocal))
      .filter((x) => x !== undefined);
  }
  if (isObj(local) && isObj(remote)) {
    const out: Obj = {};
    for (const key of new Set([...Object.keys(local), ...Object.keys(remote)])) {
      const value = merge3(child(key), local[key], remote[key], preferLocal);
      if (value !== undefined) out[key] = value;
    }
    return out;
  }
  if (blank(local) !== blank(remote)) return blank(local) ? remote : local;
  return preferLocal ? local : remote;
}

export interface Row<T> {
  data: T;
  version: string | number;
}

/**
 * Reads the cloud copy, merges and writes it back. `write` must return false if the cloud
 * copy is no longer the one that was read; then everything is done again.
 * Returns null if the sync was called off (`getLocal` returned null).
 */
export async function syncDoc<T>(io: {
  base: Print | undefined;
  preferLocal: boolean;
  read: () => Promise<Row<T> | null>;
  getLocal: () => T | null;
  seed: () => Promise<T | undefined>;
  write: (data: T, seen: Row<T> | null) => Promise<boolean>;
}): Promise<{ local: T; merged: T } | null> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const row = await io.read();
    const remote = row ? row.data : await io.seed();
    const local = io.getLocal();
    if (local === null) return null;
    // Without a cloud row the old base means nothing: nothing was "deleted".
    const base = row ? io.base : undefined;
    const merged = (
      remote === undefined ? local : merge3(base, local, remote, io.preferLocal)
    ) as T;
    if (row && stable(merged) === stable(row.data)) return { local, merged };
    if (await io.write(merged, row)) return { local, merged };
  }
  throw new Error("The cloud copy keeps changing; trying again later.");
}

const LISTS = [
  "pets",
  "reminders",
  "weights",
  "vaccines",
  "visits",
  "memories",
  "documents",
  "meds",
  "expenses",
] as const;

/** `first` plus the items of `second` that `first` does not have. */
export function addItems(first: SavedState, second: SavedState): SavedState {
  const out: SavedState = { ...first };
  for (const key of LISTS) {
    const have = new Set((first[key] ?? []).map((x) => x.id));
    const extra = (second[key] ?? []).filter((x) => !have.has(x.id));
    Object.assign(out, { [key]: [...(first[key] ?? []), ...extra] });
  }
  return out;
}

/** The new state of this phone after the shared (family) data has been merged. */
export function applyShared(
  state: SavedState,
  shared: SavedState,
  oldOwners: Record<string, string>,
  newOwners: Record<string, string>,
  userId: string,
): SavedState {
  const before = new Set([...Object.keys(oldOwners), ...Object.keys(newOwners)]);
  // My own pet that stopped being shared stays with me.
  const mine = new Set(
    Object.keys(oldOwners).filter((id) => !(id in newOwners) && oldOwners[id] === userId),
  );
  const priv = partitionPetState(state, before).privateState;
  const kept = partitionPetState(state, mine).sharedState;
  return addItems(addItems(priv, kept), { ...emptyState, ...shared });
}

/** File ids that memories and documents point to. */
export function fileIds(state: SavedState): Set<string> {
  return new Set([
    ...state.memories.flatMap((m) => m.files.map((f) => f.id)),
    ...state.documents.map((d) => d.file.id),
  ]);
}

export interface FileInfo {
  id: string;
  name: string;
  type: string;
  size: number;
}
export type FileData = FileInfo & { blob: Blob };

/** Every file that memories and documents point to, with its name and type. */
export function fileRecords(state: SavedState): FileInfo[] {
  return [
    ...state.memories.flatMap((m) => m.files),
    ...state.documents.map((d) => d.file),
  ].map(({ id, name, type, size }) => ({ id, name, type, size }));
}

/**
 * Photos and documents: each file is stored in the cloud separately and sent only once.
 * A file is removed from the cloud only if THIS phone knew it and it has since been deleted,
 * so a new file from another device can never be removed by mistake.
 * Returns the ids to remember for the next time.
 */
export async function syncMedia(io: {
  records: FileInfo[];
  own: ReadonlySet<string>;
  known: ReadonlySet<string>;
  listCloud: () => Promise<string[]>;
  listLocal: () => Promise<FileData[]>;
  saveLocal: (files: FileData[]) => Promise<void>;
  download: (id: string) => Promise<Blob>;
  upload: (file: FileData) => Promise<void>;
  remove: (ids: string[]) => Promise<void>;
  /** Files from the archive of the previous app version (asked only if something is missing). */
  oldArchive: () => Promise<FileData[]>;
  alive: () => boolean;
}): Promise<string[] | null> {
  const cloud = new Set(await io.listCloud());
  const local = new Map((await io.listLocal()).map((file) => [file.id, file]));
  const keep = async (file: FileData) => {
    await io.saveLocal([file]);
    local.set(file.id, file);
  };

  const missing = io.records.filter((record) => !local.has(record.id));
  for (const record of missing.filter((r) => cloud.has(r.id))) {
    const blob = await io.download(record.id);
    if (!io.alive()) return null;
    await keep({ ...record, blob });
  }
  const lost = new Set(missing.filter((r) => !cloud.has(r.id)).map((r) => r.id));
  if (lost.size) {
    const old = await io.oldArchive();
    if (!io.alive()) return null;
    for (const file of old) if (lost.has(file.id)) await keep(file);
  }

  for (const id of io.own) {
    const file = local.get(id);
    if (!file || cloud.has(id)) continue;
    if (!io.alive()) return null;
    await io.upload(file);
  }

  const gone = [...io.known].filter((id) => cloud.has(id) && !io.own.has(id));
  if (!io.alive()) return null;
  if (gone.length) await io.remove(gone);
  return [...io.own];
}
