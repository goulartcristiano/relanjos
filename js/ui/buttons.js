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
