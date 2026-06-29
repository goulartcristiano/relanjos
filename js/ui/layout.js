import { formTemplate } from "./form.js?v=20260629-7";
import { headerTemplate } from "./header.js?v=20260629-7";
import { outputTemplate } from "./output.js?v=20260629-7";

export function layoutTemplate(state) {
  return `
    <main class="shell">
      ${headerTemplate()}
      <div class="grid">
        ${formTemplate(state)}
        ${outputTemplate(state)}
      </div>
    </main>
  `;
}
