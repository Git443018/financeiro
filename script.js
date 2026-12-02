// 1. ESTADO - Nosso "banco de dados" é um array
let transacoes = JSON.parse(localStorage.getItem('transacoes')) || [];
let filtroAtual = 'todas';
let mostrarSaldo = true;

// 2. PEGAR ELEMENTOS DO HTML
const lista = document.getElementById('listaTransacoes');
const elEntradas = document.getElementById('totalEntradas');
const elSaidas = document.getElementById('totalSaidas');
const elSaldo = document.getElementById('saldoTotal');

// 3. FUNÇÃO PARA FORMATAR DINHEIRO - treina Intl
function formatar(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// 4. FUNÇÃO PRINCIPAL - CALCULA TUDO COM REDUCE E FILTER
function renderizar() {
  // Filtra
  let filtradas = transacoes.filter(t => {
    if (filtroAtual === 'todas') return true;
    return t.tipo === filtroAtual;
  });

  // Pesquisa
  const termo = document.getElementById('pesquisa').value.toLowerCase();
  filtradas = filtradas.filter(t => t.descricao.toLowerCase().includes(termo));

  // Calcula totais com REDUCE - o mais importante pra treinar!
  const entradas = transacoes.filter(t => t.tipo === 'entrada').reduce((acc, t) => acc + t.valor, 0);
  const saidas = transacoes.filter(t => t.tipo === 'saida').reduce((acc, t) => acc + t.valor, 0);
  const saldo = entradas - saidas;

  elEntradas.textContent = formatar(entradas);
  elSaidas.textContent = formatar(saidas);
  elSaldo.textContent = mostrarSaldo ? formatar(saldo) : '••••••';

  // Renderiza a lista com MAP
  lista.innerHTML = filtradas.map((t, index) => `
    <li>
      <div><strong>${t.descricao}</strong><br><small>${t.categoria} • ${t.data}</small></div>
      <div>
        <span class="${t.tipo === 'entrada' ? 'valor-entrada' : 'valor-saida'}">
          ${t.tipo === 'entrada' ? '+' : '-'} ${formatar(t.valor)}
        </span>
        <button onclick="excluir(${index})">🗑️</button>
      </div>
    </li>
  `).join('');

  // Salva no localStorage
  localStorage.setItem('transacoes', JSON.stringify(transacoes));
}

// 5. EXCLUIR - treina splice
function excluir(index) {
  transacoes.splice(index, 1);
  renderizar();
}

// 6. EVENTOS
document.getElementById('btnNova').addEventListener('click', () => {
  document.getElementById('modal').classList.remove('escondido');
});
document.getElementById('btnFechar').addEventListener('click', () => {
  document.getElementById('modal').classList.add('escondido');
});
document.getElementById('btnSalvar').addEventListener('click', () => {
  const nova = {
    descricao: document.getElementById('descricao').value,
    valor: Number(document.getElementById('valor').value),
    tipo: document.getElementById('tipo').value,
    categoria: document.getElementById('categoria').value,
    data: document.getElementById('data').value,
  };
  if (!nova.descricao || !nova.valor) return alert('Preencha tudo!');
  transacoes.push(nova);
  document.getElementById('modal').classList.add('escondido');
  renderizar();
});
document.getElementById('btnOlho').addEventListener('click', () => {
  mostrarSaldo = !mostrarSaldo;
  renderizar();
});
document.querySelectorAll('.filtros button').forEach(btn => {
  btn.addEventListener('click', () => {
    filtroAtual = btn.dataset.filtro;
    document.querySelectorAll('.filtros button').forEach(b => b.classList.remove('ativo'));
    btn.classList.add('ativo');
    renderizar();
  });
});
document.getElementById('pesquisa').addEventListener('input', renderizar);

// 7. INICIA
renderizar();