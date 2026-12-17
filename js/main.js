(() => {
  'use strict';

  /* ---------- Menús desplegables de la cabecera (Empresas / Particulares) ---------- */
  const dropdowns = Array.from(document.querySelectorAll('[data-dropdown]'));

  function setDropdown(dropdown, open) {
    const trigger = dropdown.querySelector('button[aria-haspopup="menu"]');
    const menu = dropdown.querySelector('[role="menu"]');
    if (!trigger || !menu) return;

    if (open) {
      menu.hidden = false;
      // Fuerza un reflow para que la animación de entrada se ejecute al abrir.
      void menu.offsetWidth;
      menu.dataset.state = 'open';
    } else {
      menu.dataset.state = 'closed';
    }

    trigger.dataset.state = open ? 'open' : 'closed';
    trigger.setAttribute('aria-expanded', String(open));

    if (!open) {
      menu.hidden = true;
    }
  }

  function closeAllDropdowns(except) {
    dropdowns.forEach((dropdown) => {
      if (dropdown !== except) setDropdown(dropdown, false);
    });
  }

  dropdowns.forEach((dropdown) => {
    const trigger = dropdown.querySelector('button[aria-haspopup="menu"]');
    const menu = dropdown.querySelector('[role="menu"]');
    if (!trigger || !menu) return;

    trigger.addEventListener('click', () => {
      const isOpen = trigger.dataset.state === 'open';
      closeAllDropdowns(dropdown);
      setDropdown(dropdown, !isOpen);
    });

    trigger.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        closeAllDropdowns(dropdown);
        setDropdown(dropdown, true);
        const firstItem = menu.querySelector('[role="menuitem"]');
        if (firstItem) firstItem.focus();
      }
    });

    menu.addEventListener('click', (event) => {
      if (event.target.closest('[role="menuitem"]')) {
        setDropdown(dropdown, false);
      }
    });
  });

  document.addEventListener('click', (event) => {
    if (!event.target.closest('[data-dropdown]')) {
      closeAllDropdowns();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      const openDropdown = dropdowns.find(
        (dropdown) => dropdown.querySelector('button[aria-haspopup="menu"]')?.dataset.state === 'open'
      );
      if (openDropdown) {
        setDropdown(openDropdown, false);
        openDropdown.querySelector('button[aria-haspopup="menu"]')?.focus();
      }
    }
  });

  /* ---------- Menú móvil ---------- */
  const menuOpenButton = document.getElementById('mobile-menu-open');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileOverlay = document.getElementById('mobile-menu-overlay');
  const menuCloseButton = document.getElementById('mobile-menu-close');

  function openMobileMenu() {
    if (!mobileMenu || !mobileOverlay) return;
    closeAllDropdowns();

    mobileOverlay.hidden = false;
    mobileMenu.hidden = false;
    void mobileMenu.offsetWidth;
    mobileOverlay.dataset.state = 'open';
    mobileMenu.dataset.state = 'open';

    if (menuOpenButton) {
      menuOpenButton.dataset.state = 'open';
      menuOpenButton.setAttribute('aria-expanded', 'true');
    }
    document.body.style.overflow = 'hidden';
    if (menuCloseButton) menuCloseButton.focus();
  }

  function closeMobileMenu() {
    if (!mobileMenu || !mobileOverlay) return;

    mobileOverlay.dataset.state = 'closed';
    mobileMenu.dataset.state = 'closed';

    if (menuOpenButton) {
      menuOpenButton.dataset.state = 'closed';
      menuOpenButton.setAttribute('aria-expanded', 'false');
    }
    document.body.style.overflow = '';

    window.setTimeout(() => {
      if (mobileMenu.dataset.state !== 'closed') return;
      mobileMenu.hidden = true;
      mobileOverlay.hidden = true;
    }, 300);
  }

  if (menuOpenButton) {
    menuOpenButton.addEventListener('click', () => {
      if (mobileMenu?.dataset.state === 'open') {
        closeMobileMenu();
      } else {
        openMobileMenu();
      }
    });
  }

  if (menuCloseButton) menuCloseButton.addEventListener('click', closeMobileMenu);
  if (mobileOverlay) mobileOverlay.addEventListener('click', closeMobileMenu);

  if (mobileMenu) {
    mobileMenu.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', closeMobileMenu);
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobileMenu?.dataset.state === 'open') {
      closeMobileMenu();
      if (menuOpenButton) menuOpenButton.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth >= 1024 && mobileMenu?.dataset.state === 'open') {
      closeMobileMenu();
    }
  });

  /* ---------- Cabecera integrada en el hero: fondo sólido al hacer scroll ---------- */
  const siteHeader = document.getElementById('site-header');
  if (siteHeader) {
    const updateHeader = () => {
      siteHeader.classList.toggle('is-scrolled', window.scrollY > 24);
    };
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
  }

  /* ---------- Formulario de contacto (abre el correo con el mensaje preparado) ---------- */
  const contactForm = document.querySelector('form[aria-label="Formulario de contacto"]');

  if (contactForm) {
    const status = contactForm.querySelector('.form-status');
    const privacy = contactForm.querySelector('input[name="privacy"]');
    const marketing = contactForm.querySelector('input[name="marketing"]');

    const showStatus = (message, state) => {
      if (!status) return;
      status.textContent = message;
      status.dataset.state = state;
      status.hidden = false;
    };

    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();

      if (privacy && !privacy.checked) {
        showStatus('Debes aceptar la política de privacidad para enviar el formulario.', 'error');
        privacy.focus();
        return;
      }

      const data = new FormData(contactForm);
      const value = (key) => String(data.get(key) ?? '').trim();

      const topic = value('topic');
      const subject = topic ? `Consulta: ${topic}` : 'Consulta desde la web';
      const body = [
        `Nombre: ${value('name')}`,
        `Email: ${value('email')}`,
        value('phone') ? `Teléfono: ${value('phone')}` : null,
        `Comunicaciones comerciales: ${marketing && marketing.checked ? 'Sí' : 'No'}`,
        '',
        value('message'),
      ]
        .filter((line) => line !== null)
        .join('\n');

      window.location.href = `mailto:info@escribanoasesores.es?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(body)}`;
      showStatus('Se ha abierto tu aplicación de correo con el mensaje preparado.', 'ok');
    });
  }
})();
