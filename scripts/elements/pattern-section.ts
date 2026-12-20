import { patternKeys, patterns } from "../data/patterns.ts";
import { html } from "../lib.ts";
import { renderer } from "../render/gl.ts";
import { thumbnailSettings } from "../state.ts";
import { SettingsSection } from "./section.ts";

const THUMBNAIL_SIZE = 256;

export class PatternSection extends SettingsSection {
  static tag = "cs-pattern";

  protected connected(): void {
    super.connected();
    requestAnimationFrame(() => this.#drawThumbnails());
  }

  protected render(): void {
    this.innerHTML = html`
      <h2>Pattern</h2>
      <fieldset class="thumbnails">
        <legend class="visually-hidden">Pattern</legend>
        ${patternKeys
          .map(
            (key) => html`
              <label class="thumbnail">
                <input type="radio" name="pattern" value="${key}" />
                <canvas
                  data-pattern="${key}"
                  width="${THUMBNAIL_SIZE}"
                  height="${THUMBNAIL_SIZE}"
                ></canvas>
                <span>${patterns[key].name}</span>
              </label>
            `,
          )
          .join("")}
      </fieldset>
      <cs-slider
        name="angle"
        label="Angle"
        min="-180"
        max="180"
        step="1"
        format="degrees"
      ></cs-slider>
      <cs-slider name="cx" label="Light X" min="-0.2" max="1.2" format="percent"></cs-slider>
      <cs-slider name="cy" label="Light Y" min="-0.2" max="1.2" format="percent"></cs-slider>
      <cs-slider name="width" label="Beam width" min="0.3" max="3" format="percent"></cs-slider>
      <cs-slider name="flow" label="Flow" min="0" max="2.5" format="percent"></cs-slider>
      <cs-slider name="layers" label="Layers" min="1" max="6" step="1"></cs-slider>
      <cs-slider name="seed" label="Variation" min="1" max="999" step="1"></cs-slider>
    `;
  }

  #drawThumbnails(): void {
    try {
      for (const canvas of this.querySelectorAll<HTMLCanvasElement>("canvas[data-pattern]")) {
        const key = canvas.dataset.pattern as keyof typeof patterns;
        canvas
          .getContext("2d")!
          .drawImage(renderer().draw(thumbnailSettings(key), THUMBNAIL_SIZE), 0, 0);
      }
    } catch (error) {
      console.error(error);
    }
  }
}
