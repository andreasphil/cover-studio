import { html } from "../lib.ts";
import { aligns, fonts, weights } from "../state.ts";
import { choices } from "./choices.ts";
import { SettingsSection } from "./section.ts";

export class LabelSection extends SettingsSection {
  static tag = "cs-label";

  protected render(): void {
    this.innerHTML = html`
      <h2>Label</h2>
      <textarea
        name="label"
        rows="2"
        placeholder="Playlist name"
        aria-label="Label"
        data-no-resize
      ></textarea>
      <label class="toggle">
        <input type="checkbox" name="auto" />
        Balance line breaks automatically
      </label>
      <fieldset>
        <legend>Font</legend>
        ${choices("font", fonts)}
      </fieldset>
      <fieldset>
        <legend>Weight</legend>
        ${choices("weight", weights)}
      </fieldset>
      <fieldset>
        <legend>Position</legend>
        ${choices("align", aligns)}
      </fieldset>
      <cs-slider
        name="size"
        label="Text size"
        min="6"
        max="16"
        step="0.1"
        format="fixed"
      ></cs-slider>
      <label class="color-field"><input type="color" name="textColor" />Text color</label>
    `;
  }
}
