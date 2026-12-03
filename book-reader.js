(() => {
  const root = document.querySelector('[data-book-reader]');
  if (!root) return;

  const total = Number(root.dataset.pages);
  const folder = root.dataset.folder;
  const title = root.dataset.title;
  const leftImage = document.querySelector('#leftPage');
  const rightImage = document.querySelector('#rightPage');
  const leftNumber = document.querySelector('#leftNumber');
  const rightNumber = document.querySelector('#rightNumber');
  const previous = document.querySelector('#previousSpread');
  const next = document.querySelector('#nextSpread');
  const slider = document.querySelector('#spreadSlider');
  const position = document.querySelector('#readerPosition');
  const spreadCount = Math.ceil(total / 2);
  let spread = Math.max(0, Math.min(spreadCount - 1, Number(location.hash.slice(1)) - 1 || 0));

  slider.max = String(spreadCount - 1);
  const sourceFor = page => `${folder}/page-${String(page).padStart(3, '0')}.webp`;

  function setImage(image, number, page) {
    image.classList.remove('loaded');
    if (page > total) {
      image.removeAttribute('src'); image.alt = ''; number.textContent = ''; return;
    }
    image.onload = () => image.classList.add('loaded');
    image.src = sourceFor(page);
    image.alt = `${title}, page ${page}`;
    number.textContent = String(page);
  }

  function preload(page) {
    if (page < 1 || page > total) return;
    const image = new Image(); image.src = sourceFor(page);
  }

  function render() {
    const leftPage = spread * 2 + 1;
    const rightPage = leftPage + 1;
    setImage(leftImage, leftNumber, leftPage);
    setImage(rightImage, rightNumber, rightPage);
    previous.disabled = spread === 0;
    next.disabled = spread === spreadCount - 1;
    slider.value = String(spread);
    position.textContent = rightPage <= total ? `Pages ${leftPage}–${rightPage} of ${total}` : `Page ${leftPage} of ${total}`;
    history.replaceState(null, '', `#${spread + 1}`);
    preload(rightPage + 1); preload(rightPage + 2);
  }

  function go(delta) {
    const target = Math.max(0, Math.min(spreadCount - 1, spread + delta));
    if (target === spread) return;
    spread = target; render();
  }

  previous.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  slider.addEventListener('input', event => { spread = Number(event.target.value); render(); });
  document.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'PageUp') go(-1);
    if (event.key === 'ArrowRight' || event.key === 'PageDown') go(1);
    if (event.key === 'Home') { spread = 0; render(); }
    if (event.key === 'End') { spread = spreadCount - 1; render(); }
  });

  let touchStart = 0;
  root.addEventListener('pointerdown', event => { touchStart = event.clientX; });
  root.addEventListener('pointerup', event => {
    const distance = event.clientX - touchStart;
    if (Math.abs(distance) > 45) go(distance < 0 ? 1 : -1);
  });

  render();
})();
