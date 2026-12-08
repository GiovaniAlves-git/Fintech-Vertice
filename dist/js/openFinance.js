// Transações já categorizadas e sincronizadas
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

// Transações recém-chegadas da API aguardando triagem
let transacoesPendentes = [
  { id: 101, estabelecimento: 'DROGASIL FL 42', data: 'Hoje, 11:20', valor: 85.00 },
  { id: 102, estabelecimento: 'UBER *PENDENTE', data: 'Hoje, 09:45', valor: 42.50 },
  { id: 103, estabelecimento: 'PETZ LOJA 04', data: 'Ontem, 18:10', valor: 160.00 }
];

// Regras de classificação inteligente por palavras-chave
const sugerirCategoriaPorEstabelecimento = (estabelecimento) => {
  const texto = estabelecimento.toLowerCase();

  if (texto.includes('uber') || texto.includes('99app')) return 'Uber';
  if (texto.includes('assai') || texto.includes('carrefour') || texto.includes('mercado')) return 'Supermercado';
  if (texto.includes('ifood') || texto.includes('outback') || texto.includes('restaurante')) return 'Restaurantes';
  if (texto.includes('cinema') || texto.includes('ingresso') || texto.includes('spotify')) return 'Lazer';
  if (texto.includes('drogasil') || texto.includes('raia') || texto.includes('farmacia')) return 'Farmácia';

  return null; // Gasto desconhecido: pede para o usuário digitar
};

export const obterTransacoesPendentes = () =>
  transacoesPendentes.map((item) => ({
    ...item,
    sugestao: sugerirCategoriaPorEstabelecimento(item.estabelecimento)
  }));

export const confirmarCategorizacao = (idTransacao, categoriaEscolhida) => {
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

export const calcularGastoPorCategoria = (nomeCategoria) => {
  const termoBusca = nomeCategoria.trim().toLowerCase();

  return transacoesConfirmadas
    .filter((transacao) => transacao.categoria.toLowerCase() === termoBusca)
    .reduce((acumulador, transacao) => acumulador + transacao.valor, 0);
};