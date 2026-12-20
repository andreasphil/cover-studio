const tag = (strings: TemplateStringsArray, ...values: unknown[]): string =>
  String.raw({ raw: strings }, ...values);

export const html = tag;

export type Subscriber<T> = (value: T) => void;

export type SubscribeOpts = { immediate?: boolean; signal?: AbortSignal };

export type ReadonlyStore<T> = Pick<Store<T>, "get" | "subscribe">;

export class Store<T> {
  #value: T;

  #events = new EventTarget();

  constructor(initial: T) {
    this.#value = initial;
  }

  get(): T {
    return this.#value;
  }

  set(value: T): void {
    if (Object.is(value, this.#value)) return;
    this.#value = value;
    this.#events.dispatchEvent(new Event("change"));
  }

  update(fn: (value: T) => T): void {
    this.set(fn(this.#value));
  }

  subscribe(fn: Subscriber<T>, opts: SubscribeOpts = {}): () => void {
    if (opts.signal?.aborted) return () => {};

    const listener = () => fn(this.#value);
    this.#events.addEventListener("change", listener, { signal: opts.signal });
    if (opts.immediate) fn(this.#value);
    return () => this.#events.removeEventListener("change", listener);
  }
}

export class BaseElement extends HTMLElement {
  static tag: string | undefined;

  static define(tag = this.tag): void {
    if (!tag) throw new Error(`${this.name} has no tag`);
    this.tag = tag;
    customElements.define(tag, this);
  }

  #disconnect = new AbortController();

  #rendered = false;

  protected get signal(): AbortSignal {
    return this.#disconnect.signal;
  }

  connectedCallback(): void {
    this.#disconnect = new AbortController();

    if (!this.#rendered) {
      this.render();
      this.#rendered = true;
    }

    this.connected();
  }

  disconnectedCallback(): void {
    this.#disconnect.abort();
    this.disconnected();
  }

  protected render(): void {}

  protected connected(): void {}

  protected disconnected(): void {}

  protected listen<T>(store: ReadonlyStore<T>, fn: Subscriber<T>): void {
    store.subscribe(fn, { immediate: true, signal: this.signal });
  }
}
