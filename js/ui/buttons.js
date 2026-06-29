export function apiButtonsTemplate() {
  return `
    <div class="top-actions">
      <button class="secondary" type="button" data-api-key>Configurar API (opcional)</button>
      <button class="secondary" type="button" data-show-api-help>Criar API Groq grátis</button>
    </div>
  `;
}

export function formButtonsTemplate() {
  return `
    <div class="actions">
      <button type="submit" data-generate>Gerar relatório</button>
      ${copyButtonTemplate()}
      <button class="ghost" type="button" data-clear>Limpar formulário</button>
    </div>
  `;
}

export function copyButtonTemplate() {
  return '<button class="secondary" type="button" data-copy>Copiar relatório</button>';
}
