import { formTemplate } from "./form.js?v=20260629-3";
import { headerTemplate } from "./header.js?v=20260629-3";
import { outputTemplate } from "./output.js?v=20260629-3";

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
