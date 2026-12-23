// Butang "Pasang app" di muka depan + pendaftaran sw.js.
(function () {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  const b = document.getElementById('pasangApp'), d = document.getElementById('caraPasang');
  if (!b || !d) return;
  let ajak = null;
  if (!matchMedia('(display-mode: standalone)').matches && !navigator.standalone) b.classList.remove('hidden');
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ajak = e; });
  addEventListener('appinstalled', () => b.classList.add('hidden'));
  b.addEventListener('click', () => {
    if (ajak) { const a = ajak; ajak = null; a.prompt(); } else d.showModal();
  });
})();
