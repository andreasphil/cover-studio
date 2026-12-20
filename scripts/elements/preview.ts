import { BaseElement, html } from "../lib.ts";
import { saveImage } from "../render/export.ts";
import { renderer } from "../render/gl.ts";
import { drawText } from "../render/text.ts";
import { settings, shuffleShape, surprise } from "../state.ts";

const MAX_PREVIEW_SIZE = 1400;

const FONTS = [
  '700 40px "Inter Display"',
  '600 40px "Inter Display"',
  '700 40px "Fraunces"',
  '600 40px "Fraunces"',
];

export class Preview extends BaseElement {
  static tag = "cs-preview";

  #frame = document.createElement("div");

  #image = document.createElement("div");

  #canvas = document.createElement("canvas");

  #warning = document.createElement("p");

  #busy = document.createElement("p");

  #pending = 0;

  protected connected(): void {
    this.addEventListener("click", this, { signal: this.signal });
    document.fonts.addEventListener("loadingdone", this, { signal: this.signal });
    this.listen(settings, () => this.#schedule());

    const resize = new ResizeObserver(() => this.#schedule());
    resize.observe(this.#canvas);
    this.signal.addEventListener("abort", () => resize.disconnect());

    Promise.allSettled(FONTS.map((font) => document.fonts.load(font))).then(() => this.#schedule());
  }

  protected disconnected(): void {
    cancelAnimationFrame(this.#pending);
  }

  handleEvent(event: Event): void {
    switch (event.type) {
      case "click":
        this.#handleClick(event);
        break;
      case "loadingdone":
        this.#schedule();
        break;
    }
  }

  protected render(): void {
    this.#frame.className = "preview-frame";
    this.#busy.className = "preview-busy";
    this.#busy.textContent = "Rendering 3000×3000…";
    this.#busy.hidden = true;
    this.#image.className = "preview-image";
    this.#image.append(this.#canvas);
    this.#frame.append(this.#image, this.#busy);
    this.#canvas.setAttribute("role", "img");
    this.#canvas.setAttribute("aria-label", "Cover preview");
    this.#warning.className = "preview-warning";
    this.#warning.setAttribute("aria-live", "polite");

    const footer = document.createElement("footer");
    footer.innerHTML = html`
      <button type="button" data-action="shape" data-variant="surface">🎲 Shape</button>
      <button type="button" data-action="surprise" data-variant="surface">✨ Surprise me</button>
      <button type="button" data-action="save">⬇️ Save image</button>
    `;

    this.append(this.#frame, this.#warning, footer);
  }

  #sync(state: { warning?: string; busy?: boolean }): void {
    if (state.warning !== undefined) this.#warning.textContent = state.warning;
    if (state.busy !== undefined) {
      this.#busy.hidden = !state.busy;
      for (const button of this.querySelectorAll("button")) button.disabled = state.busy;
    }
  }

  #handleClick(event: Event): void {
    const action = (event.target as Element).closest<HTMLElement>("[data-action]")?.dataset.action;
    switch (action) {
      case "shape":
        settings.update(shuffleShape);
        break;
      case "surprise":
        settings.update(surprise);
        break;
      case "save":
        this.#save();
        break;
    }
  }

  #schedule(): void {
    cancelAnimationFrame(this.#pending);
    this.#pending = requestAnimationFrame(() => this.#draw());
  }

  #draw(): void {
    const s = settings.get();
    const px = Math.min(MAX_PREVIEW_SIZE, Math.round(this.#canvas.clientWidth * devicePixelRatio));
    if (!px) return;

    try {
      if (this.#canvas.width !== px) {
        this.#canvas.width = px;
        this.#canvas.height = px;
      }
      const ctx = this.#canvas.getContext("2d")!;
      ctx.drawImage(renderer().draw(s, px), 0, 0);
      const overflow = drawText(ctx, px, s);
      this.#sync({
        warning: overflow
          ? "The label is wider than the cover at this size: add a line break or lower the text size."
          : "",
      });
    } catch (error) {
      console.error(error);
      this.#sync({ warning: "Your browser can't render the cover. Make sure WebGL is turned on." });
    }
  }

  async #save(): Promise<void> {
    this.#sync({ busy: true });
    await new Promise((resolve) => setTimeout(resolve, 30));

    try {
      await saveImage(settings.get());
    } catch (error) {
      console.error(error);
      this.#sync({ warning: "Couldn't save the image. Please try again." });
    } finally {
      this.#sync({ busy: false });
    }
  }
}
