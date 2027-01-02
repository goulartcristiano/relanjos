// Casca da aplicacao: troca de abas, tema claro/escuro, botoes
// flutuantes de subir/descer, altura do painel e copia de texto.
// As telas em si ficam em report-events.js, checklist-events.js e
// digital-book-events.js.
import { bindReportEvents, updateConditionalFields } from "./report-events.js?v=20270102-1";
import { bindChecklistEvents, getChecklistContext } from "./checklist-events.js?v=20261231-4";
import { bindDigitalBookEvents } from "./digital-book-events.js?v=20261231-1";

export function bindAllEvents(app) {
    bindReportEvents(app);
    bindViewEvents(app);
    bindThemeEvents(app);
    bindTopButtonEvents(app);
    bindChecklistEvents(app, "vtr");
    bindChecklistEvents(app, "almox");
    bindDigitalBookEvents(app);
  }

export function bindViewEvents(app) {
    app.shadowRoot.querySelectorAll("[data-view-target]").forEach((button) => {
      button.addEventListener("click", (event) => {
        setActiveView(app, event.currentTarget.dataset.viewTarget);
      });
    });
    updateViewportHeight(app);
  }

export function bindThemeEvents(app) {
    const button = app.shadowRoot.querySelector("[data-theme-toggle]");
    if (!button) return;
    button.addEventListener("click", () => {
      app.theme = app.theme === "light" ? "dark" : "light";
      app.dataset.theme = app.theme;
      localStorage.setItem(app.themeStorageKey, app.theme);
      updateThemeButton(app, button);
    });
    updateThemeButton(app, button);
  }

  // O ícone (lua/sol) troca via CSS conforme o data-theme do host;
  // aqui só o rótulo acessível acompanha a ação.

  // O ícone (lua/sol) troca via CSS conforme o data-theme do host;
  // aqui só o rótulo acessível acompanha a ação.
export function updateThemeButton(app, button) {
    const isDark = app.theme === "dark";
    const action = isDark ? "Ativar tema claro" : "Ativar tema escuro";
    button.setAttribute("aria-label", action);
    button.title = action;
  }

export function bindTopButtonEvents(app) {
    const topFab = app.shadowRoot.querySelector("[data-checklist-top]");
    topFab?.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    // O botao de subir so aparece depois de rolar a pagina; no topo ele
    // ficava sobre os campos da direita.
    const updateTopFab = () => {
      topFab?.classList.toggle("is-visible", window.scrollY > 400);
    };
    window.addEventListener("scroll", updateTopFab, { passive: true });
    updateTopFab();
    // Seta flutuante para descer ao rodapé (onde está o botão Avançar).
    // Só aparece depois de uma falha de validação — igual ao do SAMU.
    app.shadowRoot.querySelector("[data-checklist-bottom]")?.addEventListener("click", () => {
      const footer = app.shadowRoot.querySelector(".app-footer");
      if (!footer) return;
      footer.scrollIntoView({ behavior: "smooth", block: "end" });
    });
  }

export function setActiveView(app, view) {
    if (!view || app.activeView === view) return;
    app.activeView = view;
    const shell = app.shadowRoot.querySelector("[data-shell]");
    const viewport = app.shadowRoot.querySelector("[data-viewport]");
    if (shell) shell.dataset.activeView = view;
    if (viewport) viewport.dataset.activeView = view;
    app.shadowRoot.querySelectorAll("[data-view-target]").forEach((button) => {
      const active = button.dataset.viewTarget === view;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    updateViewportHeight(app);
  }

export function observeViewportContent(app) {
    app.viewportContentObserver?.disconnect();
    if (typeof ResizeObserver !== "function") return;

    const viewport = app.shadowRoot.querySelector("[data-viewport]");
    if (!viewport) return;
    app.viewportContentObserver = new ResizeObserver(() => updateViewportHeight(app));
    viewport.querySelectorAll(".panels > .panel, .checklist-category-panel").forEach((panel) => {
      app.viewportContentObserver.observe(panel);
    });
  }

export function updateViewportHeight(app) {
    const viewport = app.shadowRoot.querySelector("[data-viewport]");
    if (!viewport) return;

    const panelSelector = {
      report: ".panel--report",
      book: ".panel--digital-book",
      vtr: '.panel--checklist[data-checklist-kind="vtr"]',
      almox: '.panel--checklist[data-checklist-kind="almox"]'
    }[app.activeView];
    const activePanel = panelSelector ? viewport.querySelector(panelSelector) : null;
    if (!activePanel) return;

    const categoryPanels = activePanel.querySelector(".checklist-category-panels");
    if (categoryPanels) {
      const { state } = getChecklistContext(app, app.activeView);
      const activeCategory = [...categoryPanels.children].find((panel) => panel.dataset.checklistCategory === state.activeCategory);
      if (activeCategory) {
        const categoryHeight = Math.ceil(activeCategory.getBoundingClientRect().height);
        categoryPanels.style.height = `${categoryHeight}px`;
      }
    }

    const height = Math.ceil(activePanel.getBoundingClientRect().height);
    if (height > 0 && viewport.style.height !== `${height}px`) {
      viewport.style.height = `${height}px`;
    }
  }

export async function copyText(app, text, successMessage, errorMessage, statusSelector = "[data-status]") {
    if (!text || !text.trim()) {
      setStatus(app, errorMessage, "error", statusSelector);
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      setStatus(app, successMessage, "ok", statusSelector);
    } catch {
      setStatus(app, "Falha ao copiar texto.", "error", statusSelector);
    }
  }

// Mensagem de retorno embaixo dos botoes (ok = verde, warn = laranja,
// error = vermelho). O seletor muda conforme a tela.
export function setStatus(app, message, type = "", selector = "[data-status]") {
  const status = app.shadowRoot.querySelector(selector);
  if (!status) return;
  status.textContent = message;
  status.className = `status ${type}`.trim();
}

// Balao de erro flutuante colado no campo errado (mesmo aviso em toda
// a aplicacao: relatorio APH e checklists). Acompanha a rolagem, some
// em 6 segundos ou ao comecar a corrigir o campo.
export function showErrorBubble(app, field, message) {
  hideErrorBubble(app);
  const bubble = document.createElement("div");
  bubble.className = "error-bubble";
  bubble.textContent = message;
  bubble.setAttribute("role", "alert");
  app.shadowRoot.appendChild(bubble);
  const place = () => {
    const rect = field.getBoundingClientRect();
    bubble.style.left = `${Math.max(8, rect.left)}px`;
    bubble.style.top = `${rect.bottom + 8}px`;
    bubble.style.maxWidth = `${Math.min(rect.width, window.innerWidth - 16)}px`;
  };
  place();
  // Reposiciona no proximo quadro e enquanto a rolagem suave acontece:
  // se a tela acabou de trocar de categoria, o item ainda estava fora
  // de vista na primeira medicao e o balao nascia fora da tela.
  requestAnimationFrame(place);
  app.errorBubblePlace = place;
  window.addEventListener("scroll", place, { passive: true });
  window.addEventListener("resize", place);
  app.errorBubbleTimer = window.setTimeout(() => hideErrorBubble(app), 6000);
  field.addEventListener("input", () => hideErrorBubble(app), { once: true });
  field.addEventListener("change", () => hideErrorBubble(app), { once: true });
}

export function hideErrorBubble(app) {
  if (app.errorBubbleTimer) window.clearTimeout(app.errorBubbleTimer);
  if (app.errorBubblePlace) {
    window.removeEventListener("scroll", app.errorBubblePlace);
    window.removeEventListener("resize", app.errorBubblePlace);
    app.errorBubblePlace = null;
  }
  app.shadowRoot.querySelector(".error-bubble")?.remove();
}
