// Tipos mínimos del runtime de Cloudflare. Los de `wrangler types` chocan con la lib DOM de Astro.
interface DurableObjectStorage {
  get<T>(key: string): Promise<T | undefined>;
  put(key: string, value: unknown): Promise<void>;
  deleteAll(): Promise<void>;
  setAlarm(scheduledTime: number): Promise<void>;
}

interface DurableObjectState {
  readonly storage: DurableObjectStorage;
}

interface DurableObjectId {}

interface CallbackStoreStub {
  save(entry: import("./lib/callback-store").CallbackEntry): Promise<void>;
  read(): Promise<import("./lib/callback-store").CallbackEntry | null>;
}

interface CallbackStoreNamespace {
  idFromName(name: string): DurableObjectId;
  get(id: DurableObjectId): CallbackStoreStub;
}

declare module "cloudflare:workers" {
  export abstract class DurableObject<Env = unknown> {
    protected readonly ctx: DurableObjectState;
    protected readonly env: Env;
    constructor(ctx: DurableObjectState, env: Env);
  }

  export const env: {
    CALLBACKS: CallbackStoreNamespace;
  };
}
