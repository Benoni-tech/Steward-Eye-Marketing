import 'server-only';
import type { DocumentSnapshot, Query as FsQuery } from 'firebase-admin/firestore';
import { firebaseApp, firebaseConfigured } from './firebase';

/**
 * One small data layer for the whole app.
 * - With Firebase settings: Firestore through the Admin SDK (the browser never touches the database).
 * - Without them (your computer): an in-memory store, so the site runs with zero setup. Data resets on restart.
 */
export type Doc = Record<string, unknown> & { id: string };
type Where = [field: string, op: '==' | '>=' | '<=' | '<' | '>', value: unknown];
type Query = { where?: Where[]; orderBy?: [string, 'asc' | 'desc']; limit?: number };

export interface Store {
  get(col: string, id: string): Promise<Doc | null>;
  set(col: string, id: string, data: Record<string, unknown>): Promise<void>;
  update(col: string, id: string, data: Record<string, unknown>): Promise<boolean>;
  remove(col: string, id: string): Promise<void>;
  add(col: string, data: Record<string, unknown>): Promise<string>;
  list(col: string, q?: Query): Promise<Doc[]>;
  /** Creates the doc only if it does not exist. Returns false when it was already there (used to stop double bookings). */
  createOnce(col: string, id: string, data: Record<string, unknown>): Promise<boolean>;
  /** Adds numbers to (possibly nested, dot-separated) fields, creating the doc if needed. */
  increment(col: string, id: string, deltas: Record<string, number>, base?: Record<string, unknown>): Promise<void>;
}

// ---------------- Firestore ----------------
async function firestoreStore(): Promise<Store> {
  const { getFirestore, FieldValue, FieldPath } = await import('firebase-admin/firestore');
  const db = getFirestore(await firebaseApp());
  try { db.settings({ ignoreUndefinedProperties: true }); } catch { /* already set */ }
  const toDoc = (snap: DocumentSnapshot): Doc | null => (snap.exists ? { ...(snap.data() as Record<string, unknown>), id: snap.id } : null);

  return {
    async get(col, id) { return toDoc(await db.collection(col).doc(id).get()); },
    async set(col, id, data) { await db.collection(col).doc(id).set(data); },
    async update(col, id, data) {
      try { await db.collection(col).doc(id).update(data); return true; } catch { return false; }
    },
    async remove(col, id) { await db.collection(col).doc(id).delete(); },
    async add(col, data) { return (await db.collection(col).add(data)).id; },
    async list(col, q = {}) {
      let ref: FsQuery = db.collection(col);
      for (const [f, op, v] of q.where || []) ref = ref.where(f, op, v);
      if (q.orderBy) ref = ref.orderBy(q.orderBy[0], q.orderBy[1]);
      if (q.limit) ref = ref.limit(q.limit);
      const snap = await ref.get();
      return snap.docs.map((d: DocumentSnapshot) => ({ ...(d.data() as Record<string, unknown>), id: d.id }));
    },
    async createOnce(col, id, data) {
      try { await db.collection(col).doc(id).create(data); return true; } catch (err) {
        if ((err as { code?: number }).code === 6) return false; // ALREADY_EXISTS
        throw err;
      }
    },
    async increment(col, id, deltas, base = {}) {
      const ref = db.collection(col).doc(id);
      const args: unknown[] = [];
      for (const [k, n] of Object.entries(deltas)) args.push(new FieldPath(...k.split('.')), FieldValue.increment(n));
      // update(field, value, field, value...) with FieldPath keeps keys containing "/" or spaces safe
      const run = () => (ref.update as unknown as (...a: unknown[]) => Promise<unknown>).apply(ref, args);
      try {
        await run();
      } catch {
        await ref.set(base, { merge: true });
        await run();
      }
    },
  };
}

// ---------------- in-memory (local preview) ----------------
function memoryStore(): Store {
  const g = globalThis as unknown as { __seMem?: Map<string, Map<string, Record<string, unknown>>> };
  const mem = (g.__seMem ||= new Map());
  const c = (col: string) => { if (!mem.has(col)) mem.set(col, new Map()); return mem.get(col)!; };
  const getPath = (o: Record<string, unknown>, k: string) => k.split('.').reduce<unknown>((a, p) => (a && typeof a === 'object' ? (a as Record<string, unknown>)[p] : undefined), o);
  const cmp = (a: unknown, b: unknown) => (a === b ? 0 : (a as number) > (b as number) ? 1 : -1);
  return {
    async get(col, id) { const d = c(col).get(id); return d ? { ...structuredClone(d), id } : null; },
    async set(col, id, data) { c(col).set(id, structuredClone(data)); },
    async update(col, id, data) { const d = c(col).get(id); if (!d) return false; c(col).set(id, { ...d, ...structuredClone(data) }); return true; },
    async remove(col, id) { c(col).delete(id); },
    async add(col, data) { const id = crypto.randomUUID().replace(/-/g, '').slice(0, 20); c(col).set(id, structuredClone(data)); return id; },
    async list(col, q = {}) {
      let rows = [...c(col).entries()].map(([id, d]) => ({ ...structuredClone(d), id }) as Doc);
      for (const [f, op, v] of q.where || []) {
        rows = rows.filter((r) => {
          const x = getPath(r, f), k = cmp(x, v);
          return op === '==' ? x === v : op === '>=' ? k >= 0 : op === '<=' ? k <= 0 : op === '<' ? k < 0 : k > 0;
        });
      }
      if (q.orderBy) { const [f, dir] = q.orderBy; rows.sort((a, b) => cmp(getPath(a, f), getPath(b, f)) * (dir === 'asc' ? 1 : -1)); }
      return q.limit ? rows.slice(0, q.limit) : rows;
    },
    async createOnce(col, id, data) { if (c(col).has(id)) return false; c(col).set(id, structuredClone(data)); return true; },
    async increment(col, id, deltas, base = {}) {
      const d = c(col).get(id) || structuredClone(base);
      for (const [k, n] of Object.entries(deltas)) {
        const parts = k.split('.');
        let o = d as Record<string, unknown>;
        for (const p of parts.slice(0, -1)) o = (o[p] ||= {}) as Record<string, unknown>;
        const last = parts[parts.length - 1];
        o[last] = ((o[last] as number) || 0) + n;
      }
      c(col).set(id, d);
    },
  };
}

let storePromise: Promise<Store> | null = null;
export function store(): Promise<Store> {
  if (!storePromise) {
    const useFirestore = firebaseConfigured();
    if (!useFirestore) console.warn('[db] No Firebase settings: using the in-memory store (data resets on restart).');
    storePromise = useFirestore ? firestoreStore() : Promise.resolve(memoryStore());
  }
  return storePromise;
}
