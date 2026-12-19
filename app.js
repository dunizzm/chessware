(function () {
  var cfg = window.CHESSWARE_CONFIG || {};
  var funpay = String(cfg.FUNPAY_URL || '').trim();

  // Кнопки покупки ведут на лот FunPay из config.js.
  document.querySelectorAll('[data-buy]').forEach(function (el) {
    if (funpay) {
      el.setAttribute('href', funpay);
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'noopener noreferrer');
    }
  });

  // Инструкция по умолчанию свёрнута; раскрывается кнопкой или переходом по якорю #how.
  var toggle = document.getElementById('guide-toggle');
  var body = document.getElementById('guide-body');
  if (!toggle || !body) return;

  function setOpen(open) {
    body.hidden = !open;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.querySelector('span').textContent = open ? 'Скрыть инструкцию' : 'Показать инструкцию';
  }

  toggle.addEventListener('click', function () {
    setOpen(body.hidden);
  });

  document.querySelectorAll('a[href="#how"]').forEach(function (a) {
    a.addEventListener('click', function () {
      setOpen(true);
    });
  });

  if (location.hash === '#how') setOpen(true);
})();
