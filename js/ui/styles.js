// Estilos de TODA a aplicacao (o CSS que vive dentro do shadow DOM do
// componente principal). Fica num arquivo so de proposito: as variaveis
// de tema (claro/escuro) sao compartilhadas por todas as telas.
//
// Como funciona o tema: :host define as variaveis do tema claro e
// :host([data-theme="dark"]) redefine as mesmas variaveis. O resto do
// CSS usa var(--nome) e nao sabe qual tema esta ativo. Regra de ouro:
// nunca escrever cor fixa fora dessas duas definicoes, senao quebra
// num dos temas (foi o bug do texto preto nos botoes no escuro).
export const APP_STYLES = `
:host {
  display: block;
  min-height: 100vh;
  background:
    radial-gradient(1200px 500px at 85% -10%, rgba(23, 128, 194, 0.1), transparent 60%),
    radial-gradient(900px 420px at -10% 0%, rgba(13, 94, 156, 0.08), transparent 55%),
    linear-gradient(180deg, #f4f8fc 0%, #edf3f9 100%);
  color-scheme: light;
  /* Cor de texto padrao: sem isto, elemento sem "color" proprio herda
     o preto do navegador e some no tema escuro. */
  color: var(--ink);
  --ink: #0a2540;
  --ink-2: #12395e;
  --muted: #5b7288;
  --line: #e2eaf2;
  --line-strong: #c9d9e8;
  --soft: #ffffff;
  --soft-2: #eef4fa;
  --brand: #0b5cab;
  --brand-2: #1780c2;
  --brand-deep: #084a80;
  --brand-soft: #e3f0fa;
  --danger: #c0392b;
  --danger-soft: #fdecea;
  --ok: #0e7a4d;
  --ok-soft: #e3f5ec;
  --white: #ffffff;
  --radius-lg: 20px;
  --radius-md: 14px;
  --shadow-sm: 0 1px 2px rgba(10, 37, 64, 0.05), 0 4px 14px rgba(10, 37, 64, 0.05);
  --shadow: 0 1px 2px rgba(10, 37, 64, 0.06), 0 10px 30px rgba(10, 37, 64, 0.07);
  --shadow-lg: 0 18px 44px rgba(10, 37, 64, 0.14);
  --ring: 0 0 0 4px rgba(23, 128, 194, 0.16);
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

.shell {
  width: min(1180px, calc(100% - 28px));
  margin: 0 auto;
  padding: 26px 0 40px;
}

/* ---------- Header / topo ---------- */

.topbar {
  position: relative;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  gap: 16px;
  align-items: center;
  margin-bottom: 18px;
  padding: 16px 20px;
  background: var(--soft);
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow);
}

.header-controls {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  /* espaço para o botão de tema no canto superior direito */
  padding-right: 46px;
}

/* Botão de tema: pequeno, no canto superior direito do header,
   acompanhando a curva da borda. Lua no claro, sol no escuro. */
.theme-toggle {
  position: absolute;
  top: 14px;
  right: 14px;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  min-height: 36px;
  padding: 0;
  border: 1px solid var(--line);
  border-radius: 50%;
  background: var(--soft-2);
  color: var(--brand-deep);
  cursor: pointer;
  box-shadow: none;
  transition: background 0.18s ease, color 0.18s ease, transform 0.18s ease;
}

.theme-toggle:hover {
  background: var(--brand-soft);
  transform: rotate(-12deg);
  filter: none;
}

.theme-toggle:focus-visible {
  outline: none;
  box-shadow: var(--ring);
}

.theme-toggle svg {
  width: 18px;
  height: 18px;
  display: block;
}

.theme-toggle .icon-sun {
  display: none;
}

:host([data-theme="dark"]) .theme-toggle {
  color: #fbbf24;
}

:host([data-theme="dark"]) .theme-toggle .icon-moon {
  display: none;
}

:host([data-theme="dark"]) .theme-toggle .icon-sun {
  display: block;
}

.brand-logo {
  display: block;
  width: clamp(72px, 9vw, 118px);
  height: auto;
  padding: 6px;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 14px;
}

h1 {
  margin: 0;
  color: var(--ink);
  font-size: clamp(1.45rem, 2.6vw, 2.2rem);
  line-height: 1.08;
  letter-spacing: -0.02em;
  font-weight: 800;
}

.subtitle {
  margin: 6px 0 0;
  color: var(--muted);
  font-size: 0.95rem;
}

/* Abas de navegação: controle segmentado em pílula */
.top-actions {
  display: flex;
  gap: 4px;
  padding: 4px;
  background: var(--soft-2);
  border: 1px solid var(--line);
  border-radius: 999px;
  justify-content: flex-end;
  flex-wrap: nowrap;
}

.view-button {
  min-width: 0;
}

.top-actions .view-button {
  min-height: 40px;
  padding: 9px 16px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--muted);
  font-size: 0.92rem;
  font-weight: 700;
  white-space: nowrap;
  box-shadow: none;
}

.top-actions .view-button:hover {
  background: rgba(255, 255, 255, 0.75);
  color: var(--brand-deep);
  transform: none;
  filter: none;
}

/* A aba ativa mantem o azul mesmo com o dedo/mouse em cima (no celular
   o hover fica "grudado" depois do toque e apagava a aba selecionada
   no tema escuro). */
.top-actions .view-button.active:hover {
  color: var(--on-brand, var(--white));
  background: linear-gradient(135deg, var(--brand), var(--brand-2));
}

.top-actions .view-button.active {
  color: var(--on-brand, var(--white));
  background: linear-gradient(135deg, var(--brand), var(--brand-2));
  box-shadow: 0 6px 16px rgba(13, 94, 156, 0.32);
}

.top-actions .view-button:focus-visible {
  outline: none;
  box-shadow: var(--ring);
}

/* ---------- Estrutura das telas ---------- */

.viewport {
  overflow: hidden;
  transition: height 0.28s ease;
}

.checklist-top-fab {
  position: fixed;
  right: 18px;
  bottom: 18px;
  z-index: 20;
  width: 48px;
  height: 48px;
  border: 0;
  border-radius: 999px;
  display: none;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, var(--brand), var(--brand-2));
  color: var(--on-brand, var(--white));
  font-size: 1.25rem;
  font-weight: 900;
  box-shadow: var(--shadow-lg);
  cursor: pointer;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s ease, transform 0.15s ease, filter 0.15s ease;
}

.checklist-top-fab.is-visible {
  opacity: 1;
  pointer-events: auto;
}

.checklist-top-fab:hover {
  filter: brightness(1.08);
  transform: scale(1.06);
}

.shell[data-active-view="report"] .checklist-top-fab,
.shell[data-active-view="book"] .checklist-top-fab,
.shell[data-active-view="vtr"] .checklist-top-fab,
.shell[data-active-view="almox"] .checklist-top-fab {
  display: flex;
}

/* Atalho flutuante para descer ao rodapé (onde está o botão Avançar).
   Só aparece depois de uma falha de validação — igual ao do SAMU. */
.checklist-bottom-fab {
  position: fixed;
  left: 18px;
  bottom: 18px;
  z-index: 20;
  width: 48px;
  height: 48px;
  border: 0;
  border-radius: 999px;
  display: none;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, var(--brand), var(--brand-2));
  color: var(--on-brand, var(--white));
  font-size: 1.25rem;
  font-weight: 900;
  box-shadow: var(--shadow-lg);
  cursor: pointer;
  transition: transform 0.15s ease, filter 0.15s ease;
}

.checklist-bottom-fab:hover {
  filter: brightness(1.08);
  transform: scale(1.06);
}

.shell[data-validation-navigation="true"] .checklist-bottom-fab {
  display: flex;
}

.panels {
  display: flex;
  align-items: flex-start;
  width: 400%;
  transition: transform 0.42s cubic-bezier(0.2, 0.8, 0.2, 1);
  will-change: transform;
}

.panel {
  width: 25%;
  min-width: 25%;
  padding: 0 1px;
}

.viewport[data-active-view="book"] .panels {
  transform: translateX(-25%);
}

.viewport[data-active-view="vtr"] .panels {
  transform: translateX(-50%);
}

.viewport[data-active-view="almox"] .panels {
  transform: translateX(-75%);
}

.grid {
  display: grid;
  grid-template-columns: minmax(0, 1.06fr) minmax(330px, 0.72fr);
  gap: 18px;
  align-items: start;
}

/* ---------- Livro Digital ---------- */

.digital-book-form {
  min-width: 0;
}

.digital-book-choice {
  min-width: 0;
  margin: 0 0 12px;
  padding: 0;
  border: 0;
}

.digital-book-choice legend {
  margin-bottom: 6px;
  color: var(--ink);
  font-size: 0.92rem;
  font-weight: 700;
}

.digital-book-record-list {
  display: grid;
  gap: 12px;
  margin: 12px 0;
}

.digital-book-record {
  min-width: 0;
  margin: 0;
  padding: 18px;
  border: 1px solid var(--line);
  border-radius: 16px;
  background: var(--white);
  box-shadow: var(--shadow-sm);
}

.digital-book-record legend {
  padding: 0 8px;
  color: var(--brand-deep);
  font-weight: 800;
}

.digital-book-add,
.digital-book-remove {
  margin-top: 12px;
}

.digital-book-observation {
  display: grid;
  gap: 10px;
  margin-top: 4px;
}

/* ---------- Cabeçalhos de painel ---------- */

.report-head {
  margin-bottom: 16px;
}

.report-head h2 {
  margin: 0;
  font-size: 1.25rem;
  line-height: 1.2;
  letter-spacing: -0.01em;
  color: var(--ink);
}

.report-head p {
  margin: 5px 0 0;
  color: var(--muted);
  font-size: 0.92rem;
}

.app-footer {
  padding: 18px 0 0;
  text-align: center;
}

.app-footer a {
  color: var(--muted);
  font-size: 0.82rem;
  text-decoration: none;
  opacity: 0.82;
}

.app-footer a:hover {
  color: var(--brand);
  opacity: 1;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.app-footer img {
  display: block;
  max-width: 260px;
  margin: 0 auto;
  border-radius: 12px;
}

/* ---------- Cartões: formulário e saída ---------- */

form,
.output {
  background: var(--soft);
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow);
}

form {
  padding: 22px;
}

.section {
  padding: 22px 0;
  border-top: 1px solid var(--line);
}

.section:first-child {
  padding-top: 0;
  border-top: 0;
}

h2 {
  margin: 0 0 14px;
  font-size: 1.06rem;
  line-height: 1.25;
  letter-spacing: -0.01em;
  color: var(--ink);
}

/* Barrinha de destaque nos títulos das seções numeradas */
.section > h2 {
  display: flex;
  align-items: center;
  gap: 10px;
}

.section > h2::before {
  content: "";
  flex: 0 0 auto;
  width: 5px;
  height: 22px;
  border-radius: 99px;
  background: linear-gradient(180deg, var(--brand), var(--brand-2));
}

.fields {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
  gap: 14px;
}

.fields > * {
  min-width: 0;
}

label {
  display: grid;
  gap: 7px;
  min-width: 0;
  color: var(--ink);
  font-weight: 650;
  font-size: 0.9rem;
}

/* ---------- Campos ---------- */

input,
select,
textarea {
  width: 100%;
  max-width: 100%;
  min-width: 0;
  border: 1.5px solid var(--line-strong);
  border-radius: 12px;
  background: #fbfdff;
  color: var(--ink);
  min-height: 48px;
  padding: 11px 14px;
  outline: none;
  font-size: 0.96rem;
  transition: border-color 0.18s ease, box-shadow 0.18s ease, background 0.18s ease;
}

input:hover,
select:hover,
textarea:hover {
  border-color: #a9c4da;
}

textarea {
  min-height: 118px;
  resize: vertical;
  line-height: 1.5;
}

input:focus,
select:focus,
textarea:focus {
  border-color: var(--brand-2);
  background: var(--white);
  box-shadow: var(--ring);
}

[aria-invalid="true"] {
  border-color: var(--danger);
  box-shadow: 0 0 0 4px rgba(192, 57, 43, 0.12);
}

.span-2 {
  grid-column: 1 / -1;
}

/* ---------- Opções de escolha (radio / checkbox) ---------- */

.choice-label {
  margin: 14px 0 6px;
  font-weight: 600;
  color: var(--ink);
}

.choice-group {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.check-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.choice {
  display: flex;
  align-items: center;
  gap: 11px;
  min-height: 52px;
  padding: 12px 14px;
  border: 1.5px solid var(--line-strong);
  border-radius: var(--radius-md);
  background: var(--white);
  font-weight: 650;
  color: var(--ink);
  cursor: pointer;
  transition: border-color 0.18s ease, background 0.18s ease, box-shadow 0.18s ease;
}

.choice:hover {
  border-color: var(--brand-2);
  box-shadow: var(--shadow-sm);
}

.choice:has(input:checked) {
  border-color: var(--brand);
  background: #eaf4fc;
  box-shadow: var(--ring);
}

.choice input {
  flex: 0 0 auto;
  width: 20px;
  min-height: 20px;
  height: 20px;
  accent-color: var(--brand);
}

/* ---------- Barra de ações do formulário ---------- */

.actions {
  position: sticky;
  bottom: 0;
  z-index: 2;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 12px -22px -22px;
  padding: 16px 22px;
  background: rgba(255, 255, 255, 0.94);
  border-top: 1px solid var(--line);
  border-radius: 0 0 var(--radius-lg) var(--radius-lg);
  backdrop-filter: blur(10px);
}

/* ---------- Botões ---------- */

button {
  border: 0;
  border-radius: 12px;
  min-height: 48px;
  padding: 11px 18px;
  font-weight: 750;
  font-size: 0.96rem;
  /* --on-brand: texto sobre o gradiente da marca. Branco no claro,
     escuro no tema escuro (onde o gradiente clareia). */
  color: var(--on-brand, var(--white));
  background: linear-gradient(135deg, var(--brand), var(--brand-2));
  box-shadow: 0 6px 16px rgba(13, 94, 156, 0.22);
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease, filter 0.15s ease, background 0.15s ease;
}

button:hover {
  filter: brightness(1.06);
  transform: translateY(-1px);
  box-shadow: 0 10px 22px rgba(13, 94, 156, 0.28);
}

button:active {
  transform: translateY(0);
  box-shadow: 0 4px 12px rgba(13, 94, 156, 0.22);
}

button:focus-visible {
  outline: none;
  box-shadow: var(--ring);
}

button.secondary {
  color: var(--brand-deep);
  background: var(--brand-soft);
  box-shadow: none;
}

button.secondary:hover {
  background: #d3e8f8;
  filter: none;
}

button.ghost {
  color: var(--danger);
  background: var(--danger-soft);
  box-shadow: none;
}

button.ghost:hover {
  background: #fbd9d4;
  filter: none;
}

button:disabled {
  cursor: wait;
  opacity: 0.65;
  transform: none;
}

/* ---------- Painel de saída (relatório gerado) ---------- */

.output {
  position: sticky;
  top: 18px;
  padding: 22px;
}

.output-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.output-title {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.output h2 {
  margin: 0;
}

.output-head button {
  flex: 0 0 auto;
  min-height: 42px;
  padding: 9px 14px;
}

.status {
  min-height: 20px;
  margin: 12px 0 0;
  color: var(--muted);
  font-weight: 650;
  font-size: 0.9rem;
}

.error-bubble {
  position: fixed;
  z-index: 60;
  background: #b91c1c;
  color: #fff;
  font-weight: 700;
  font-size: 0.92rem;
  line-height: 1.35;
  padding: 10px 14px;
  border-radius: 12px;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.35);
  pointer-events: none;
}

.error-bubble::before {
  content: "";
  position: absolute;
  top: -6px;
  left: 18px;
  width: 12px;
  height: 12px;
  background: #b91c1c;
  transform: rotate(45deg);
  border-radius: 2px;
}

.status.warn {
  color: #b45309;
}

.status.error {
  color: var(--danger);
  background: var(--danger-soft);
  padding: 8px 12px;
  border-radius: 999px;
  width: fit-content;
}

.status.ok {
  color: var(--ok);
  background: var(--ok-soft);
  padding: 8px 12px;
  border-radius: 999px;
  width: fit-content;
}

.report-editor {
  min-height: 520px;
  max-height: 72vh;
  overflow: auto;
  margin: 0;
  padding: 16px;
  border: 1.5px solid var(--line);
  border-radius: var(--radius-md);
  background: #f8fbfd;
  color: var(--ink);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  line-height: 1.55;
  font-family: "SFMono-Regular", Consolas, "Liberation Mono", monospace;
  font-size: 0.92rem;
  resize: vertical;
}

.report-editor:focus {
  border-color: var(--brand-2);
  background: var(--white);
  box-shadow: var(--ring);
}

/* ---------- Checklist ---------- */

.panel--checklist {
  background: transparent;
  border: 0;
  box-shadow: none;
  padding: 0;
  overflow-x: hidden;
}

.checklist-shell {
  display: grid;
  gap: 18px;
  min-width: 0;
  overflow-x: hidden;
}

.checklist-head {
  padding: 18px 22px;
  background: var(--soft);
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow);
}

.checklist-head h2 {
  margin: 0;
  font-size: 1.2rem;
  letter-spacing: -0.01em;
}

.checklist-head p {
  margin: 5px 0 0;
  color: var(--muted);
  font-size: 0.95rem;
}

.checklist-form {
  background: var(--soft);
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow);
  overflow-x: hidden;
}

.checklist-tabs {
  position: sticky;
  top: 0;
  z-index: 3;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 14px 18px;
  border-bottom: 1px solid var(--line);
  background: var(--soft);
}

.checklist-tab {
  background: transparent;
  border: 1px solid transparent;
  border-radius: 999px;
  padding: 10px 16px;
  min-height: 42px;
  text-align: center;
  font-weight: 700;
  color: var(--muted);
  cursor: pointer;
  box-shadow: none;
}

.checklist-tab:hover {
  background: var(--soft-2);
  color: var(--brand-deep);
  transform: none;
  filter: none;
}

.checklist-tab.active:hover {
  color: var(--on-brand, var(--white));
  background: linear-gradient(135deg, var(--brand), var(--brand-2));
}

.checklist-tab.active {
  background: linear-gradient(135deg, var(--brand), var(--brand-2));
  color: var(--on-brand, var(--white));
  box-shadow: 0 6px 16px rgba(13, 94, 156, 0.28);
}

.checklist-tab:focus-visible {
  outline: none;
  box-shadow: var(--ring);
}

/* Botão "Avançar" no fim de cada categoria do checklist (navegação
   sequencial, igual ao Checklist APH do SAMU). */
.checklist-next-wrap {
  display: flex;
  justify-content: flex-end;
  margin-top: 22px;
}

.checklist-next-button {
  min-width: 160px;
}

.checklist-stage {
  min-width: 0;
  overflow: hidden;
  max-width: 100%;
}

.checklist-category-viewport {
  min-width: 0;
  overflow: hidden;
  max-width: 100%;
}

.checklist-category-panels {
  display: flex;
  align-items: flex-start;
  width: 100%;
  transition: transform 0.42s cubic-bezier(0.2, 0.8, 0.2, 1), height 0.28s ease;
  transform: translateX(calc(-100% * var(--checklist-index, 0)));
}

.checklist-category-panel {
  flex: 0 0 100%;
  width: 100%;
  min-width: 0;
  padding: 20px;
  overflow-x: hidden;
  max-width: 100%;
}

.checklist-category-head {
  margin-bottom: 18px;
}

.checklist-category-head h3 {
  margin: 0;
  font-size: 1.2rem;
  letter-spacing: -0.01em;
}

.checklist-subtitle {
  margin: 4px 0 0;
  color: var(--muted);
  font-size: 0.95rem;
}

.inventory-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  min-width: 0;
}

.inventory-card {
  display: grid;
  gap: 12px;
  padding: 16px;
  border: 1px solid var(--line);
  border-radius: 16px;
  background: var(--white);
  min-width: 0;
  max-width: 100%;
  box-shadow: var(--shadow-sm);
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}

.inventory-card:hover {
  border-color: #c4d9ea;
}

.inventory-card-top {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  align-items: baseline;
  min-width: 0;
}

.inventory-item {
  font-weight: 700;
  color: var(--ink);
  min-width: 0;
  overflow-wrap: anywhere;
  font-size: 0.98rem;
}


.inventory-legend {
  display: grid;
  grid-template-columns: minmax(70px, 88px) minmax(78px, 96px) minmax(120px, 1fr);
  gap: 12px;
  color: var(--ink);
  font-size: 0.86rem;
  font-weight: 700;
  justify-items: center;
  min-width: 0;
}

.inventory-controls {
  display: grid;
  grid-template-columns: minmax(70px, 88px) minmax(78px, 96px) minmax(120px, 1fr);
  gap: 12px;
  align-items: center;
  min-width: 0;
  max-width: 100%;
}

.inventory-radio {
  display: block;
  min-width: 0;
  position: relative;
  cursor: pointer;
}

.inventory-radio input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.inventory-radio span {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 72px;
  border: 2px solid var(--line-strong);
  border-radius: 16px;
  background: var(--soft);
  font-size: 1.9rem;
  font-weight: 900;
  user-select: none;
  /* V/X sempre visiveis: cinza apagado sem marcar, colorido ao marcar
     (regras --has/--missing abaixo). */
  color: var(--muted);
  opacity: 0.55;
  transition: border-color 0.15s ease, background 0.15s ease, box-shadow 0.15s ease;
}

.inventory-radio:hover span {
  border-color: var(--brand-2);
}

.inventory-radio:focus-within span {
  box-shadow: var(--ring);
}

.inventory-radio span.is-active {
  font-weight: 900;
}

.inventory-radio .vx-icon {
  width: 34px;
  height: 34px;
}

.inventory-radio--has input:checked + span,
.inventory-radio--has span.is-active {
  color: #15803d;
  opacity: 1;
  border-color: #15803d;
  background: #e7f6ec;
}

.inventory-radio--missing input:checked + span,
.inventory-radio--missing span.is-active {
  color: #ff1d1d;
  opacity: 1;
  border-color: #ff1d1d;
  background: #fff1f0;
}

.inventory-count input {
  min-height: 72px;
  text-align: center;
  font-size: 1.15rem;
  font-weight: 700;
  border-width: 2px;
  border-radius: 999px;
  min-width: 0;
}

.inventory-count input[readonly] {
  background: #f3f6fa;
  color: var(--muted);
}

.inventory-missing {
  display: none;
}

.inventory-observation-wrap {
  display: grid;
  gap: 8px;
  min-width: 0;
}

.inventory-observation-toggle {
  align-self: start;
  width: auto;
  min-height: 32px;
  padding: 5px 12px;
  border: 0;
  border-radius: 999px;
  background: var(--brand-soft);
  color: var(--brand-deep);
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: none;
}

.inventory-observation-toggle:hover {
  background: #d3e8f8;
  transform: none;
  filter: none;
}

.inventory-observation-field {
  display: grid;
  gap: 6px;
  min-width: 0;
}

.inventory-observation-label {
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--muted);
}

.inventory-observation {
  min-height: 74px;
  resize: vertical;
  font-size: 0.92rem;
  line-height: 1.4;
}

.inventory-observation--date {
  min-height: 56px;
  resize: none;
}

.inventory-date-shell {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 8px;
  align-items: end;
}

.inventory-date-button {
  width: 48px;
  min-width: 48px;
  min-height: 48px;
  padding: 0;
  border-radius: 14px;
  border: 1.5px solid var(--line-strong);
  background: #fff;
  color: var(--brand);
  font-size: 1.05rem;
  cursor: pointer;
  box-shadow: none;
}

.inventory-date-button:hover {
  background: var(--brand-soft);
  transform: none;
  filter: none;
}

.inventory-observation-native {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
  pointer-events: none;
}

.date-shell {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 8px;
  align-items: end;
}

.date-button {
  width: 48px;
  min-width: 48px;
  min-height: 48px;
  padding: 0;
  border-radius: 14px;
  border: 1.5px solid var(--line-strong);
  background: #fff;
  color: var(--brand);
  font-size: 1.05rem;
  cursor: pointer;
  box-shadow: none;
}

.date-button:hover {
  background: var(--brand-soft);
  transform: none;
  filter: none;
}

.date-native {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
  pointer-events: none;
}

/* ---------- Ações de relatório ---------- */

.report-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 14px;
}

.report-actions button {
  flex: 1 1 180px;
}

.report-output-actions {
  margin: 0 0 14px;
}

.report-form-actions,
.digital-book-form > .actions {
  display: none;
}

.checklist-report-panel .report-editor {
  min-height: 320px;
}

@media (min-width: 961px) {
  .checklist-report-panel {
    display: flex;
    flex-direction: column;
  }

  .checklist-report-panel .report-actions {
    order: 1;
    margin: 0 0 14px;
  }

  .checklist-report-panel .report-editor {
    order: 2;
  }

  .checklist-report-panel [data-checklist-status] {
    order: 3;
  }
}

[hidden] {
  display: none !important;
}

/* ---------- Tablet / mobile ---------- */

@media (max-width: 960px) {
  .grid,
  .fields,
  .choice-group,
  .check-grid {
    grid-template-columns: 1fr;
  }

  .output {
    position: static;
  }

  .report-output-actions {
    display: none;
  }

  .report-form-actions,
  .digital-book-form > .actions {
    display: flex;
  }

  .report-editor {
    min-height: 340px;
    max-height: none;
  }

  .inventory-grid {
    grid-template-columns: 1fr;
  }

  .inventory-card-top {
    flex-direction: column;
    align-items: flex-start;
  }

  .inventory-legend,
  .inventory-controls {
    grid-template-columns: 72px 72px minmax(0, 1fr);
    gap: 8px;
  }
}

@media (max-width: 560px) {
  .shell {
    width: min(100% - 18px, 1180px);
    padding-top: 16px;
  }

  .topbar {
    grid-template-columns: auto minmax(0, 1fr);
    gap: 10px;
    align-items: center;
    padding: 14px;
  }

  .theme-toggle {
    top: 10px;
    right: 10px;
    width: 34px;
    height: 34px;
    min-height: 34px;
  }

  /* título não corre por baixo do botão de tema */
  .topbar > div:not(.header-controls) {
    padding-right: 42px;
  }

  .header-controls {
    grid-column: 1 / -1;
    width: 100%;
    padding-right: 0;
  }

  .header-controls .top-actions {
    flex: 1 1 auto;
    min-width: 0;
  }

  .brand-logo {
    width: 64px;
  }

  h1 {
    font-size: 1.2rem;
    line-height: 1.08;
  }

  .subtitle {
    margin-top: 4px;
    font-size: 0.88rem;
  }

  .top-actions {
    grid-column: 1 / -1;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    justify-content: stretch;
    width: 100%;
    /* Raio do fundo = raio do botão (21px, metade dos 42px) + padding (4px)
       + borda (1px). Sem isso, o 999px vira uma elipse achatada no grid 2x2
       e o canto do botão azul passa por cima da curva do fundo. */
    border-radius: 26px;
  }

  .top-actions .view-button {
    width: 100%;
    min-width: 0;
    padding: 9px 10px;
    min-height: 42px;
    font-size: 0.9rem;
    white-space: normal;
  }

  form,
  .output,
  .checklist-form,
  .checklist-head {
    padding: 16px;
  }

  .report-head {
    margin-bottom: 12px;
  }

  .app-footer {
    padding-top: 10px;
  }

  .app-footer a {
    font-size: 0.8rem;
  }

  .actions {
    margin: 10px -16px -16px;
    padding: 12px 16px;
  }

  button {
    width: 100%;
  }

  .output-head {
    align-items: stretch;
    flex-direction: column;
  }

  .checklist-tabs {
    padding: 12px 14px;
  }

  .checklist-tab {
    flex: 1 1 140px;
  }

  .inventory-legend,
  .inventory-controls {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    max-width: 100%;
  }

  .inventory-legend {
    display: none;
  }

  .inventory-count {
    grid-column: 1 / -1;
  }

  .inventory-card-top {
    flex-direction: column;
    align-items: flex-start;
  }

  .inventory-radio span,
  .inventory-count input {
    min-height: 58px;
  }

  .inventory-radio span {
    border-radius: 14px;
    font-size: 1.5rem;
    border-width: 2px;
  }

  .inventory-count input {
    border-width: 2px;
    border-radius: 999px;
  }

  .inventory-observation {
    min-height: 62px;
  }

  .inventory-date-button {
    width: 42px;
    min-width: 42px;
    min-height: 42px;
  }

  .date-button {
    width: 42px;
    min-width: 42px;
    min-height: 42px;
  }

  .report-actions button {
    flex: 1 1 100%;
  }

  .checklist-top-fab {
    right: 14px;
    bottom: 14px;
    width: 44px;
    height: 44px;
    font-size: 1.1rem;
  }

  .checklist-bottom-fab {
    left: 14px;
    bottom: 14px;
    width: 44px;
    height: 44px;
    font-size: 1.1rem;
  }
}

:host([data-theme="dark"]) {
  color-scheme: dark;
  background:
    radial-gradient(1200px 500px at 85% -10%, rgba(23, 128, 194, 0.22), transparent 60%),
    linear-gradient(180deg, #0b1622 0%, #0a141f 100%);
  --ink: #e8f0f8;
  --ink-2: #cfe0ef;
  --muted: #9db2c6;
  --line: #22374d;
  --line-strong: #33506d;
  --soft: #101d2c;
  --soft-2: #16283a;
  --brand: #4da3e0;
  --brand-2: #6cb8ec;
  --brand-deep: #8ec9f2;
  --brand-soft: #16324a;
  --danger: #ff8a7a;
  --danger-soft: #3a1d18;
  --ok: #4ade80;
  --ok-soft: #123524;
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.35), 0 4px 14px rgba(0, 0, 0, 0.3);
  --shadow: 0 1px 2px rgba(0, 0, 0, 0.4), 0 10px 30px rgba(0, 0, 0, 0.35);
  --shadow-lg: 0 18px 44px rgba(0, 0, 0, 0.5);
  --ring: 0 0 0 4px rgba(109, 184, 236, 0.25);
  --on-brand: #06121f;
}

:host([data-theme="dark"]) .top-actions .view-button:hover {
  background: rgba(255, 255, 255, 0.08);
}

:host([data-theme="dark"]) .top-actions .view-button.active:hover {
  background: linear-gradient(135deg, var(--brand), var(--brand-2));
}

:host([data-theme="dark"]) input,
:host([data-theme="dark"]) select,
:host([data-theme="dark"]) textarea {
  background: #0d1a29;
  color: var(--ink);
}

:host([data-theme="dark"]) input:hover,
:host([data-theme="dark"]) select:hover,
:host([data-theme="dark"]) textarea:hover {
  border-color: #40648a;
}

:host([data-theme="dark"]) input:focus,
:host([data-theme="dark"]) select:focus,
:host([data-theme="dark"]) textarea:focus {
  background: #0e1f31;
}

:host([data-theme="dark"]) .choice {
  background: var(--soft);
}

:host([data-theme="dark"]) .choice:has(input:checked) {
  background: #12283d;
}

:host([data-theme="dark"]) .actions {
  background: rgba(16, 29, 44, 0.94);
}

:host([data-theme="dark"]) button.secondary:hover {
  background: #1d3f5c;
}

:host([data-theme="dark"]) .inventory-card {
  background: var(--soft);
}

:host([data-theme="dark"]) .inventory-card:hover {
  border-color: #33506d;
}

:host([data-theme="dark"]) .inventory-radio span {
  background: #0d1a29;
}

:host([data-theme="dark"]) .inventory-radio--has input:checked + span,
:host([data-theme="dark"]) .inventory-radio--has span.is-active {
  color: #22c55e;
  border-color: #22c55e;
  background: #0f2a1a;
}

:host([data-theme="dark"]) .inventory-radio--missing input:checked + span,
:host([data-theme="dark"]) .inventory-radio--missing span.is-active {
  background: #331512;
}

:host([data-theme="dark"]) .inventory-count input[readonly] {
  background: #0d1a29;
}

:host([data-theme="dark"]) .inventory-date-button,
:host([data-theme="dark"]) .date-button {
  background: #0d1a29;
}

:host([data-theme="dark"]) .inventory-date-button:hover,
:host([data-theme="dark"]) .date-button:hover {
  background: var(--brand-soft);
}

:host([data-theme="dark"]) .inventory-observation-toggle:hover {
  background: #1d3f5c;
}

:host([data-theme="dark"]) .report-editor {
  background: #0d1a29;
}

:host([data-theme="dark"]) .report-editor:focus {
  background: #0e1f31;
}
`;
