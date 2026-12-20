import { BaseElement, html } from "../lib.ts";

const formats: Record<string, (v: number) => string> = {
  number: (v) => String(v),
  fixed: (v) => v.toFixed(1),
  percent: (v) => `${Math.round(v * 100)}%`,
  degrees: (v) => `${Math.round(v)}°`,
  shift: (v) => `${v > 0 ? "+" : ""}${Math.round(v)}°`,
};

export class Slider extends BaseElement {
  static tag = "cs-slider";

  #input = document.createElement("input");

  #output = document.createElement("output");

  get value(): string {
    return this.#input.value;
  }

  set value(value: string) {
    this.#input.value = value;
    this.#sync();
  }

  protected connected(): void {
    this.#input.addEventListener("input", this, { signal: this.signal });
  }

  handleEvent(event: Event): void {
    switch (event.type) {
      case "input":
        this.#sync();
        break;
    }
  }

  protected render(): void {
    const id = `${this.getAttribute("name")}-slider`;
    this.innerHTML = html`<label for="${id}">${this.getAttribute("label") ?? ""}</label>`;

    Object.assign(this.#input, {
      id,
      type: "range",
      min: this.getAttribute("min") ?? "0",
      max: this.getAttribute("max") ?? "1",
      step: this.getAttribute("step") ?? "0.01",
    });
    this.#output.htmlFor.add(id);

    this.append(this.#input, this.#output);
    this.#sync();
  }

  #sync(): void {
    const format = formats[this.getAttribute("format") ?? "number"] ?? formats.number;
    this.#output.textContent = format(this.#input.valueAsNumber);
  }
}
