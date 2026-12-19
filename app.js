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
})();
