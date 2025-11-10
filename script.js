// === CLASSES POO ===
class ItemMagico {
  static formatador = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'ETH',
    minimumFractionDigits: 2
  });

  constructor(nome, poder, valor, raridade) {
    this.id = Date.now() + Math.floor(Math.random() * 1e6);
    this.nome = nome;
    this.poder = poder;
    this.nivel = 1;
    this.valor = valor;
    this.raridade = raridade;
  }

  get valorFormatado() {
    return ItemMagico.formatador.format(this.valor);
  }

  get poderTotal() {
    return this.poder * this.nivel;
  }

  tentarUpgrade() {
    const chances = { comum: 80, raro: 60, épico: 40, lendário: 20 };
    const chance = chances[this.raridade] / 100;
    const sucesso = Math.random() < chance;

    if (sucesso) {
      this.nivel++;
      this.valor *= 1.5;
      this.poder *= 1.2;
    }
    return { sucesso, chance: chances[this.raridade] };
  }

  render() {
    return `
      <div class="item" data-id="${this.id}">
        <div>
          <h3>${this.nome}</h3>
          <p>Poder: <strong>${this.poderTotal}</strong> | Nível: ${this.nivel}</p>
          <p>Valor: <strong>${this.valorFormatado}</strong></p>
          <span class="raridade ${this.raridade}">${this.raridade.toUpperCase()}</span>
        </div>
        <div class="actions">
          <button class="upgrade" onclick="sgim.upgrade(${this.id})">⚡ Upgrade</button>
          <button class="destruir" onclick="sgim.remover(${this.id})">💀</button>
        </div>
      </div>
    `;
  }
}

class SGIM {
  constructor() {
    this.itens = this.carregar();
    this.render();
  }

  adicionar(item) {
    this.itens.push(item);
    this.salvar();
    this.render();
  }

  remover(id) {
    this.itens = this.itens.filter(i => i.id !== id);
    this.salvar();
    this.render();
  }

  upgrade(id) {
    const item = this.itens.find(i => i.id === id);
    if (!item) return;

    const resultado = item.tentarUpgrade();
    this.salvar();
    this.render();

    const msg = resultado.sucesso
      ? `✨ SUCESSO! ${item.nome} subiu para nível ${item.nivel}!`
      : `💥 FALHA! Chance era ${resultado.chance}%`;

    this.mostrarNotificacao(msg, resultado.sucesso ? 'sucesso' : 'falha');
  }

  mostrarNotificacao(texto, tipo) {
    const div = document.createElement('div');
    div.textContent = texto;
    div.style.cssText = `
      position: fixed; top: 20px; right: 20px; padding: 15px 25px;
      background: ${tipo === 'sucesso' ? '#00ff00' : '#ff0055'};
      color: white; border-radius: 10px; z-index: 1000;
      animation: slideIn 0.5s, slideOut 0.5s 3s forwards;
    `;
    document.body.appendChild(div);
    setTimeout(() => div.remove(), 3500);
  }

  render() {
    document.getElementById('listaItens').innerHTML = this.itens.map(i => i.render()).join('');
    document.getElementById('totalItens').textContent = this.itens.length;
    const total = this.itens.reduce((s, i) => s + i.valor, 0);
    document.getElementById('patrimonio').textContent = ItemMagico.formatador.format(total);
  }

  salvar() {
    localStorage.setItem('etherya-sgim', JSON.stringify(this.itens));
  }

  carregar() {
    const data = localStorage.getItem('etherya-sgim');
    if (!data) return [];
    return JSON.parse(data).map(i => Object.assign(new ItemMagico(), i));
  }
}

// === INICIAR SISTEMA ===
const sgim = new SGIM();

// === FORMULÁRIO ===
document.getElementById('itemForm').addEventListener('submit', e => {
  e.preventDefault();
  const nome = document.getElementById('nome').value;
  const poder = +document.getElementById('poder').value;
  const valor = +document.getElementById('valor').value;
  const raridade = document.getElementById('raridade').value;

  const item = new ItemMagico(nome, poder, valor, raridade);
  sgim.adicionar(item);

  e.target.reset();
  document.getElementById('nome').focus();
});

// Animação de notificação
const style = document.createElement('style');
style.textContent = `
@keyframes slideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }
@keyframes slideOut { to { transform: translateX(100%); opacity: 0; } }
`;
document.head.appendChild(style);