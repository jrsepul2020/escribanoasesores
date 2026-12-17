(() => {
  'use strict';

  /* ---------- Aviso de cookies y consentimiento (RGPD / LSSI) ---------- */
  const STORAGE_KEY = 'escribano_cookie_consent';
  const banner = document.getElementById('cookie-banner');
  if (!banner) return;

  function readConsent() {
    try {
      return window.localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      return null;
    }
  }

  function saveConsent(value) {
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
    } catch (error) {
      /* Sin almacenamiento: solo se oculta el aviso en esta visita. */
    }
    banner.hidden = true;
    document.dispatchEvent(new CustomEvent('cookie-consent-change', { detail: value }));
  }

  function showBanner() {
    banner.hidden = false;
    const accept = banner.querySelector('[data-cookie-accept]');
    if (accept) accept.focus();
  }

  if (!readConsent()) {
    showBanner();
  }

  const acceptButton = banner.querySelector('[data-cookie-accept]');
  const rejectButton = banner.querySelector('[data-cookie-reject]');

  if (acceptButton) acceptButton.addEventListener('click', () => saveConsent('all'));
  if (rejectButton) rejectButton.addEventListener('click', () => saveConsent('necessary'));

  document.querySelectorAll('[data-cookie-reset]').forEach((button) => {
    button.addEventListener('click', () => {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch (error) {
        /* nada que borrar */
      }
      showBanner();
    });
  });
})();
