import { palettes } from "../data/palettes.ts";
import { html } from "../lib.ts";
import { colorsOf, fineTune, type Settings } from "../state.ts";
import { SettingsSection } from "./section.ts";

type Slot = "base" | 0 | 1 | 2 | 3;

const slots: [Slot, string][] = [
  ["base", "Background"],
  [0, "Light 1"],
  [1, "Light 2"],
  [2, "Light 3"],
  [3, "Light 4"],
];

const swatch = ({ base, c }: (typeof palettes)[number]["colors"]) =>
  `radial-gradient(circle at 50% 50%, ${base} 30%, ${c[1]} 45%, ${c[0]} 62%, ${c[2]} 85%)`;

export class ColorSection extends SettingsSection {
  static tag = "cs-color";

  protected render(): void {
    this.innerHTML = html`
      <h2>Color</h2>
      <fieldset class="swatches">
        <legend class="visually-hidden">Palette</legend>
        ${palettes
          .map(
            ({ name, colors }) => html`
              <label class="swatch" title="${name}" style="background: ${swatch(colors)}">
                <input type="radio" name="palette" value="${name}" aria-label="${name}" />
              </label>
            `,
          )
          .join("")}
      </fieldset>
      <cs-slider
        name="shift"
        label="Hue shift"
        min="-180"
        max="180"
        step="1"
        format="shift"
      ></cs-slider>
      <label class="toggle">
        <input type="checkbox" name="accent" />
        Accent: add contrasting color
      </label>
      <div class="color-field">
        ${slots
          .map(
            ([slot, label]) =>
              html`<input
                type="color"
                name="custom-${slot}"
                title="${label}"
                aria-label="${label}"
              />`,
          )
          .join("")}
        <span>Tap to fine-tune</span>
      </div>
    `;
  }

  protected sync(s: Settings): void {
    super.sync(s);
    const colors = colorsOf(s);
    for (const [slot] of slots) {
      const input = this.querySelector<HTMLInputElement>(`[name="custom-${slot}"]`)!;
      input.value = slot === "base" ? colors.base : colors.c[slot];
    }
  }

  protected apply(s: Settings, name: string, field: Element & { value?: string }): Settings {
    if (!name.startsWith("custom-")) return super.apply(s, name, field);
    const slot = name.slice("custom-".length);
    return fineTune(s, slot === "base" ? "base" : (Number(slot) as Slot), field.value ?? "");
  }
}
