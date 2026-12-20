import { BaseElement } from "../lib.ts";
import { settings, change, type Settings } from "../state.ts";

type Field = Element & { name?: string; value?: string };

export abstract class SettingsSection extends BaseElement {
  protected connected(): void {
    this.addEventListener("input", this, { signal: this.signal });
    this.listen(settings, (s) => this.sync(s));
  }

  handleEvent(event: Event): void {
    switch (event.type) {
      case "input":
        this.#handleInput(event);
        break;
    }
  }

  protected sync(s: Settings): void {
    for (const field of this.querySelectorAll<Field>("[name]")) {
      const name = field.getAttribute("name")!;
      if (name in s) write(field, s[name as keyof Settings]);
    }
  }

  protected apply(s: Settings, name: string, field: Field): Settings {
    if (!(name in s)) return s;
    const key = name as keyof Settings;
    return change(s, key, read(field, s[key]) as never);
  }

  #handleInput(event: Event): void {
    const field = (event.target as Element).closest<Field>("[name]");
    const name = field?.getAttribute("name");
    if (!field || !name) return;
    settings.update((s) => this.apply(s, name, field));
  }
}

function read(field: Field, current: unknown): unknown {
  if (field instanceof HTMLInputElement && field.type === "checkbox") return field.checked;
  return typeof current === "number" ? Number(field.value) : field.value;
}

function write(field: Field, value: unknown): void {
  if (field instanceof HTMLInputElement && field.type === "radio") {
    field.checked = field.value === String(value);
  } else if (field instanceof HTMLInputElement && field.type === "checkbox") {
    field.checked = Boolean(value);
  } else if (field.value !== String(value)) {
    field.value = String(value);
  }
}
