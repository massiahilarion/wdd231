// Hamburger menu for small screens. Wider screens show the links horizontally through CSS.

export function initNav() {
  document.documentElement.classList.add('js');

  const toggle = document.querySelector('.nav-toggle');
  const menu = document.querySelector('#primary-nav');
  if (!toggle || !menu) return;

  const icon = toggle.querySelector('span');

  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('open', open);
    icon.textContent = open ? '✕' : '☰';
  };

  toggle.addEventListener('click', () => {
    setOpen(toggle.getAttribute('aria-expanded') !== 'true');
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.classList.contains('open')) {
      setOpen(false);
      toggle.focus();
    }
  });
}