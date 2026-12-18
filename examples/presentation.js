// Common keyboard and focus behavior for the two native slide dialogs.
window.bindPresentation = function bindPresentation(dialog, stage, slides) {
  const previous = dialog.querySelector('[data-prev]');
  const next = dialog.querySelector('[data-next]');
  let index;

  function show(n) {
    index = Math.max(0, Math.min(slides.length - 1, n));
    const [label, title, copy] = slides[index];
    dialog.querySelector('small').textContent = label;
    dialog.querySelector('h2').textContent = title;
    dialog.querySelector('p').textContent = copy;
    dialog.querySelector('output').textContent = (index + 1) + ' / ' + slides.length;
    previous.disabled = !index;
    next.disabled = index === slides.length - 1;
  }
  dialog.addEventListener('close', () => stage.cover(false));
  previous.onclick = () => show(index - 1);
  next.onclick = () => show(index + 1);
  dialog.querySelector('[data-close]').onclick = () => dialog.close();
  dialog.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') show(index + 1);
    if (e.key === 'ArrowLeft') show(index - 1);
  });
  for (const button of document.querySelectorAll('[data-open-deck]')) {
    button.addEventListener('click', () => {
      show(Number(button.dataset.openDeck));
      stage.cover(true);
      dialog.showModal();
    });
  }
};
