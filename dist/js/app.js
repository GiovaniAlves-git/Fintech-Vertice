// ==========================================
// 1. MENU MOBILE (DRAWER RESPONSIVO)
// ==========================================
const iniciarMenuMobile = () => {
  const sidebar = document.querySelector('#sidebar-menu');
  const overlay = document.querySelector('#menu-overlay');
  const btnAbrir = document.querySelector('#btn-abrir-menu');
  const btnFechar = document.querySelector('#btn-fechar-menu');

  const abrirMenu = () => {
    sidebar.classList.remove('-translate-x-full');
    overlay.classList.remove('hidden');
    btnAbrir.setAttribute('aria-expanded', 'true');
  };

  const fecharMenu = () => {
    sidebar.classList.add('-translate-x-full');
    overlay.classList.add('hidden');
    btnAbrir.setAttribute('aria-expanded', 'false');
  };

  btnAbrir.addEventListener('click', abrirMenu);
  btnFechar.addEventListener('click', fecharMenu);
  overlay.addEventListener('click', fecharMenu);

  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && !sidebar.classList.contains('-translate-x-full')) {
      fecharMenu();
    }
  });
};

// ==========================================
// 2. SIMULAÇÃO OPEN FINANCE & TRIAGEM IA
// ==========================================
const transacoesConfirmadas = [
  { id: 1, estabelecimento: 'Assaí Atacadista', categoria: 'Supermercado', valor: 520.00 },
  { id: 2, estabelecimento: 'Carrefour Express', categoria: 'Supermercado', valor: 280.00 },
  { id: 3, estabelecimento: 'Uber *Trip', categoria: 'Uber', valor: 35.00 },
  { id: 4, estabelecimento: 'Uber *Trip', categoria: 'Uber', valor: 25.00 },
  { id: 5, estabelecimento: 'Cinemark', categoria: 'Lazer', valor: 120.00 },
  { id: 6, estabelecimento: 'Ingresso.com', categoria: 'Lazer', valor: 180.00 },
  { id: 7, estabelecimento: 'Outback Steakhouse', categoria: 'Restaurantes', valor: 310.00 },
  { id: 8, estabelecimento: 'iFood *Almoço', categoria: 'Restaurantes', valor: 190.00 }
];

const transacoesPendentes = [
  { id: 101, estabelecimento: 'DROGASIL FL 42', data: 'Hoje, 11:20', valor: 85.00 },
  { id: 102, estabelecimento: 'UBER *PENDENTE', data: 'Hoje, 09:45', valor: 42.50 },
  { id: 103, estabelecimento: 'PETZ LOJA 04', data: 'Ontem, 18:10', valor: 160.00 }
];

const sugerirCategoriaPorEstabelecimento = (estabelecimento) => {
  const texto = estabelecimento.toLowerCase();

  if (texto.includes('uber') || texto.includes('99app')) return 'Uber';
  if (texto.includes('assai') || texto.includes('carrefour') || texto.includes('mercado')) return 'Supermercado';
  if (texto.includes('ifood') || texto.includes('outback') || texto.includes('restaurante')) return 'Restaurantes';
  if (texto.includes('cinema') || texto.includes('ingresso') || texto.includes('spotify')) return 'Lazer';
  if (texto.includes('drogasil') || texto.includes('raia') || texto.includes('farmacia')) return 'Farmácia';

  return null;
};

const obterTransacoesPendentes = () =>
  transacoesPendentes.map((item) => ({
    ...item,
    sugestao: sugerirCategoriaPorEstabelecimento(item.estabelecimento)
  }));

const confirmarCategorizacao = (idTransacao, categoriaEscolhida) => {
  const indice = transacoesPendentes.findIndex((item) => item.id === idTransacao);
  if (indice === -1) return null;

  const [transacao] = transacoesPendentes.splice(indice, 1);
  const confirmada = {
    ...transacao,
    categoria: categoriaEscolhida.trim()
  };

  transacoesConfirmadas.push(confirmada);
  return confirmada;
};

const calcularGastoPorCategoria = (nomeCategoria) => {
  const termoBusca = nomeCategoria.trim().toLowerCase();

  return transacoesConfirmadas
    .filter((transacao) => transacao.categoria.toLowerCase() === termoBusca)
    .reduce((acumulador, transacao) => acumulador + transacao.valor, 0);
};

// ==========================================
// 3. GESTÃO DE LIMITES & INTERFACE (DOM)
// ==========================================
let categoriasLimite = [
  { id: 1, nome: 'Supermercado', teto: 1000 },
  { id: 2, nome: 'Uber', teto: 300 },
  { id: 3, nome: 'Lazer', teto: 800 },
  { id: 4, nome: 'Restaurantes', teto: 1000 }
];

let idEmEdicao = null;

const formatarMoeda = (valor) =>
  valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const atualizarResumoGeral = () => {
  const totalOrcamento = categoriasLimite.reduce((acc, item) => acc + item.teto, 0);
  const totalGasto = categoriasLimite.reduce(
    (acc, item) => acc + calcularGastoPorCategoria(item.nome),
    0
  );
  const disponivel = totalOrcamento - totalGasto;

  document.querySelector('#kpi-orcamento').textContent = formatarMoeda(totalOrcamento);
  document.querySelector('#kpi-gasto').textContent = formatarMoeda(totalGasto);

  const elDisponivel = document.querySelector('#kpi-disponivel');
  elDisponivel.textContent = formatarMoeda(disponivel);
  elDisponivel.className = `text-xl md:text-2xl font-bold mt-1 ${
    disponivel < 0 ? 'text-rose-600' : 'text-emerald-600'
  }`;
};

const renderizarLimites = () => {
  const grid = document.querySelector('#grid-limites');
  grid.innerHTML = '';

  categoriasLimite.forEach((item) => {
    const gastoAtual = calcularGastoPorCategoria(item.nome);
    const percentualBruto = (gastoAtual / item.teto) * 100;
    const larguraBarra = Math.min(percentualBruto, 100);
    const restante = item.teto - gastoAtual;
    const estourouLimite = gastoAtual > item.teto;

    const corBarra = estourouLimite
      ? 'bg-rose-600'
      : percentualBruto >= 80
        ? 'bg-amber-500'
        : 'bg-orange-400';

    const card = document.createElement('article');
    card.className =
      'bg-zinc-200/85 hover:bg-zinc-200 transition rounded-2xl p-5 space-y-4 border border-zinc-300/70 shadow-2xs';

    card.innerHTML = `
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-2.5">
          <span class="w-8 h-8 rounded-lg bg-white/80 text-blue-950 flex items-center justify-center shadow-2xs">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </span>
          <div>
            <h3 class="text-sm font-bold uppercase tracking-wide text-slate-900">${item.nome}</h3>
            <p class="text-xs ${estourouLimite ? 'text-rose-700 font-semibold' : 'text-slate-600'}">
              ${estourouLimite ? `Excedido em ${formatarMoeda(Math.abs(restante))}` : `Restam ${formatarMoeda(restante)}`}
            </p>
          </div>
        </div>

        <div class="flex items-center gap-1.5">
          <span class="text-xs font-bold px-2 py-0.5 rounded-md bg-white/70 text-slate-700 mr-1">
            ${Math.round(percentualBruto)}%
          </span>
          <button type="button" data-acao="editar" data-id="${item.id}" aria-label="Editar limite de ${item.nome}"
            class="p-1.5 rounded-lg text-slate-700 hover:bg-white hover:text-slate-950 transition cursor-pointer">
            <svg class="w-4 h-4 pointer-events-none" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button type="button" data-acao="excluir" data-id="${item.id}" aria-label="Excluir limite de ${item.nome}"
            class="p-1.5 rounded-lg text-slate-700 hover:bg-rose-100 hover:text-rose-700 transition cursor-pointer">
            <svg class="w-4 h-4 pointer-events-none" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      <div class="w-full h-3.5 bg-zinc-500/80 rounded-full overflow-hidden" role="progressbar"
        aria-valuenow="${Math.round(larguraBarra)}" aria-valuemin="0" aria-valuemax="100"
        aria-label="Progresso de gastos em ${item.nome}">
        <div class="h-full ${corBarra} transition-all duration-300" style="width: ${larguraBarra}%"></div>
      </div>

      <div class="flex items-center justify-between text-sm">
        <p class="font-bold ${estourouLimite ? 'text-rose-700' : 'text-slate-900'}">
          Gasto: <span>${formatarMoeda(gastoAtual)}</span>
        </p>
        <p class="text-slate-600">
          Limite: <span>${formatarMoeda(item.teto)}</span>
        </p>
      </div>
    `;

    grid.append(card);
  });

  atualizarResumoGeral();
};

const renderizarPendentes = () => {
  const lista = document.querySelector('#lista-pendentes');
  const contador = document.querySelector('#contador-pendentes');
  const pendentes = obterTransacoesPendentes();

  contador.textContent = `${pendentes.length} ${pendentes.length === 1 ? 'pendente' : 'pendentes'}`;
  lista.innerHTML = '';

  if (pendentes.length === 0) {
    lista.innerHTML = `
      <p class="text-sm text-slate-500 py-2">Todas as transações do Open Finance foram categorizadas.</p>
    `;
    return;
  }

  pendentes.forEach((item) => {
    const linha = document.createElement('article');
    linha.className =
      'bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3';

    if (item.sugestao) {
      linha.innerHTML = `
        <div class="flex items-center justify-between lg:justify-start gap-4">
          <div>
            <p class="text-sm font-bold text-slate-900">${item.estabelecimento}</p>
            <p class="text-xs text-slate-500">${item.data} • Sugestão IA: <strong class="text-blue-950">${item.sugestao}</strong></p>
          </div>
          <span class="text-sm font-bold text-slate-900 bg-slate-100 px-3 py-1 rounded-lg">${formatarMoeda(item.valor)}</span>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button type="button" data-confirmar-id="${item.id}" data-categoria="${item.sugestao}"
            class="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3.5 py-2 rounded-lg transition cursor-pointer">
            Confirmar "${item.sugestao}"
          </button>
          <button type="button" data-outro-id="${item.id}"
            class="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium px-3 py-2 rounded-lg transition cursor-pointer">
            Outra categoria
          </button>
        </div>
      `;
    } else {
      linha.innerHTML = `
        <div class="flex items-center justify-between lg:justify-start gap-4">
          <div>
            <p class="text-sm font-bold text-slate-900">${item.estabelecimento}</p>
            <p class="text-xs text-amber-600 font-medium">${item.data} • Categoria não identificada</p>
          </div>
          <span class="text-sm font-bold text-slate-900 bg-slate-100 px-3 py-1 rounded-lg">${formatarMoeda(item.valor)}</span>
        </div>

        <form data-form-classificar="${item.id}" class="flex items-center gap-2">
          <input type="text" name="novaCategoria" required placeholder="Digite a categoria (ex: Pet)"
            class="rounded-lg border border-slate-300 px-3 py-1.5 text-xs focus:outline-none focus:border-blue-950 w-48">
          <button type="submit"
            class="bg-blue-950 hover:bg-blue-900 text-white text-xs font-semibold px-3.5 py-1.5 rounded-lg transition cursor-pointer">
            Aplicar
          </button>
        </form>
      `;
    }

    lista.append(linha);
  });
};

const vincularTransacaoAoLimite = (idTransacao, nomeCategoria) => {
  const confirmada = confirmarCategorizacao(idTransacao, nomeCategoria);
  if (!confirmada) return;

  const jaExiste = categoriasLimite.some(
    (cat) => cat.nome.toLowerCase() === nomeCategoria.trim().toLowerCase()
  );

  if (!jaExiste) {
    categoriasLimite.push({
      id: Date.now(),
      nome: nomeCategoria.trim(),
      teto: 500
    });
  }

  renderizarLimites();
  renderizarPendentes();
};

const iniciarGestaoLimites = () => {
  const modal = document.querySelector('#modal-limite');
  const form = document.querySelector('#form-limite');
  const tituloModal = document.querySelector('#titulo-modal');
  const inputCategoria = document.querySelector('#nome-categoria');
  const inputLimite = document.querySelector('#valor-limite');
  const grid = document.querySelector('#grid-limites');
  const listaPendentes = document.querySelector('#lista-pendentes');

  const btnAbrirModal = document.querySelector('#btn-abrir-modal');
  const btnFecharModal = document.querySelector('#btn-fechar-modal');
  const btnCancelarModal = document.querySelector('#btn-cancelar-modal');

  const fecharModal = () => {
    idEmEdicao = null;
    form.reset();
    modal.close();
  };

  btnAbrirModal.addEventListener('click', () => {
    idEmEdicao = null;
    tituloModal.textContent = 'Novo Limite de Categoria';
    form.reset();
    modal.showModal();
  });

  btnFecharModal.addEventListener('click', fecharModal);
  btnCancelarModal.addEventListener('click', fecharModal);

  form.addEventListener('submit', (evento) => {
    evento.preventDefault();

    const nome = inputCategoria.value.trim();
    const teto = Number(inputLimite.value);

    if (!nome || teto <= 0) return;

    if (idEmEdicao !== null) {
      categoriasLimite = categoriasLimite.map((item) =>
        item.id === idEmEdicao ? { ...item, nome, teto } : item
      );
    } else {
      categoriasLimite.push({ id: Date.now(), nome, teto });
    }

    renderizarLimites();
    fecharModal();
  });

  grid.addEventListener('click', (evento) => {
    const botao = evento.target.closest('button[data-acao]');
    if (!botao) return;

    const acao = botao.dataset.acao;
    const id = Number(botao.dataset.id);

    if (acao === 'excluir') {
      categoriasLimite = categoriasLimite.filter((item) => item.id !== id);
      renderizarLimites();
    }

    if (acao === 'editar') {
      const categoriaAlvo = categoriasLimite.find((item) => item.id === id);
      if (!categoriaAlvo) return;

      idEmEdicao = id;
      tituloModal.textContent = `Editar Limite — ${categoriaAlvo.nome}`;
      inputCategoria.value = categoriaAlvo.nome;
      inputLimite.value = categoriaAlvo.teto;
      modal.showModal();
    }
  });

  listaPendentes.addEventListener('click', (evento) => {
    const btnConfirmar = evento.target.closest('button[data-confirmar-id]');
    if (btnConfirmar) {
      const id = Number(btnConfirmar.dataset.confirmarId);
      const categoria = btnConfirmar.dataset.categoria;
      vincularTransacaoAoLimite(id, categoria);
      return;
    }

    const btnOutro = evento.target.closest('button[data-outro-id]');
    if (btnOutro) {
      const id = Number(btnOutro.dataset.outroId);
      const novaCat = prompt('Para qual categoria deseja mover este gasto?');
      if (novaCat && novaCat.trim()) {
        vincularTransacaoAoLimite(id, novaCat);
      }
    }
  });

  listaPendentes.addEventListener('submit', (evento) => {
    const formClassificar = evento.target.closest('form[data-form-classificar]');
    if (!formClassificar) return;

    evento.preventDefault();
    const id = Number(formClassificar.dataset.formClassificar);
    const input = formClassificar.querySelector('input[name="novaCategoria"]');
    if (input.value.trim()) {
      vincularTransacaoAoLimite(id, input.value);
    }
  });

  renderizarLimites();
  renderizarPendentes();
};

iniciarMenuMobile();
iniciarGestaoLimites();