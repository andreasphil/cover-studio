import { html } from "../lib.ts";
import { SettingsSection } from "./section.ts";

export class MoodSection extends SettingsSection {
  static tag = "cs-mood";

  protected render(): void {
    this.innerHTML = html`
      <h2>Mood</h2>
      <cs-slider name="bright" label="Brightness" min="0.2" max="2" format="percent"></cs-slider>
      <cs-slider name="dark" label="Darkness" min="0" max="1" format="percent"></cs-slider>
      <cs-slider name="grain" label="Grain" min="0" max="2.5" format="percent"></cs-slider>
    `;
  }
}
