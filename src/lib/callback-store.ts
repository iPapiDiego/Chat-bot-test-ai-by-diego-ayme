import { DurableObject, env } from "cloudflare:workers";

const TTL_MS = 10 * 60 * 1000;
const ENTRY_KEY = "entry";

export interface CallbackEntry {
  receivedAt: number;
  payload: unknown;
}

/**
 * Un Durable Object por executionId. A diferencia de Workers KV, la lectura es
 * fuertemente consistente: un GET que llega antes del callback no deja un
 * "no encontrado" cacheado en el PoP (KV lo guarda ~60 s y por eso los
 * callbacks que entraban por otro PoP tardaban ~50 s en verse).
 */
export class CallbackStore extends DurableObject {
  async save(entry: CallbackEntry): Promise<void> {
    await this.ctx.storage.put(ENTRY_KEY, entry);
    await this.ctx.storage.setAlarm(Date.now() + TTL_MS);
  }

  async read(): Promise<CallbackEntry | null> {
    const entry = await this.ctx.storage.get<CallbackEntry>(ENTRY_KEY);
    if (!entry || typeof entry.receivedAt !== "number") return null;
    if (Date.now() - entry.receivedAt > TTL_MS) return null;
    return { receivedAt: entry.receivedAt, payload: entry.payload };
  }

  async alarm(): Promise<void> {
    await this.ctx.storage.deleteAll();
  }
}

function stub(executionId: string): CallbackStoreStub {
  return env.CALLBACKS.get(env.CALLBACKS.idFromName(executionId));
}

export async function saveCallback(executionId: string, entry: CallbackEntry): Promise<void> {
  await stub(executionId).save(entry);
}

export async function readCallback(executionId: string): Promise<CallbackEntry | null> {
  return stub(executionId).read();
}
