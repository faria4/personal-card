document.addEventListener('DOMContentLoaded', () => {
  const trace = document.querySelector('.trace');
  if (trace) {
    // trigger the CSS transition on next paint
    requestAnimationFrame(() => {
      requestAnimationFrame(() => trace.classList.add('drawn'));
    });
  }
});
