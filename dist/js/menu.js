export const iniciarMenuMobile = () => {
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

  // Fecha o menu se o usuário pressionar Esc
  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && !sidebar.classList.contains('-translate-x-full')) {
      fecharMenu();
    }
  });
};