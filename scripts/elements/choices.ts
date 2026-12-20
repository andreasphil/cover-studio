import { html } from "../lib.ts";

export const choices = (name: string, options: [string | number, string][]): string => html`
  <div class="chips">
    ${options
      .map(
        ([value, label]) => html`
          <label class="chip"><input type="radio" name="${name}" value="${value}" />${label}</label>
        `,
      )
      .join("")}
  </div>
`;
