document.addEventListener('DOMContentLoaded', () => {
  /* =========================================================
     1. STICKY HEADER & MOBILE MENU
     ========================================================= */
  const header = document.querySelector('.site-header');
  const burgerBtn = document.getElementById('burger-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  const updateHeaderScroll = () => {
    if (window.scrollY > 16) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', updateHeaderScroll, { passive: true });
  updateHeaderScroll();

  if (burgerBtn && mobileMenu) {
    burgerBtn.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('open');
      burgerBtn.classList.toggle('active', isOpen);
      burgerBtn.setAttribute('aria-expanded', String(isOpen));
    });

    mobileMenu.querySelectorAll('a, .open-modal-btn').forEach((el) => {
      el.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        burgerBtn.classList.remove('active');
        burgerBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* =========================================================
     2. SCROLL REVEAL ANIMATION
     ========================================================= */
  const revealElements = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealElements.forEach((el) => observer.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  }

  /* =========================================================
     3. RUSSIAN PHONE INPUT MASK: +7 (___) ___-__-__
     ========================================================= */
  function extractRuDigits(rawValue) {
    let digits = rawValue.replace(/\D/g, '');
    if (!digits) return '';
    if (digits[0] === '8' || digits[0] === '7') {
      digits = digits.slice(1);
    }
    return digits.slice(0, 10);
  }

  function formatRuPhone(digits) {
    if (!digits.length) return '';
    let formatted = '+7';
    if (digits.length > 0) {
      formatted += ' (' + digits.slice(0, 3);
    }
    if (digits.length >= 4) {
      formatted += ') ' + digits.slice(3, 6);
    }
    if (digits.length >= 7) {
      formatted += '-' + digits.slice(6, 8);
    }
    if (digits.length >= 9) {
      formatted += '-' + digits.slice(8, 10);
    }
    return formatted;
  }

  function isValidRuPhone(value) {
    const allDigits = value.replace(/\D/g, '');
    return allDigits.length === 11 && (allDigits[0] === '7' || allDigits[0] === '8');
  }

  document.querySelectorAll('.phone-mask').forEach((input) => {
    input.addEventListener('focus', () => {
      if (!input.value.trim()) {
        input.value = '+7 (';
      }
    });

    input.addEventListener('blur', () => {
      if (input.value === '+7 (' || input.value === '+7') {
        input.value = '';
      }
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace') {
        const digits = extractRuDigits(input.value);
        if (digits.length <= 1) {
          e.preventDefault();
          input.value = '';
          return;
        }
        // If caret is at the end, cleanly remove the last digit even across punctuation
        if (input.selectionStart === input.value.length && input.selectionEnd === input.value.length) {
          e.preventDefault();
          input.value = formatRuPhone(digits.slice(0, -1));
        }
      }
    });

    input.addEventListener('input', () => {
      const digits = extractRuDigits(input.value);
      input.value = digits.length ? formatRuPhone(digits) : '';
    });
  });

  /* =========================================================
     4. INTERACTIVE ONLINE RENOVATION CALCULATOR
     ========================================================= */
  const RATES_PER_M2 = {
    cosmetic: 9500,
    capital: 15900,
    designer: 22500
  };

  const DAYS_PER_M2 = {
    cosmetic: { base: 14, factor: 0.34 },
    capital: { base: 22, factor: 0.52 },
    designer: { base: 30, factor: 0.68 }
  };

  const areaSlider = document.getElementById('area-slider');
  const areaValueEl = document.getElementById('area-value');
  const presetChips = document.querySelectorAll('.preset-chip');
  const housingRadios = document.querySelectorAll('input[name="housingType"]');
  const classRadios = document.querySelectorAll('input[name="repairClass"]');
  const optFloor = document.getElementById('opt-floor');
  const optCeiling = document.getElementById('opt-ceiling');
  const optMaterials = document.getElementById('opt-materials');

  const totalPriceEl = document.getElementById('calc-total-price');
  const totalDaysEl = document.getElementById('calc-total-days');
  const bdBaseEl = document.getElementById('bd-base');
  const bdOptionsEl = document.getElementById('bd-options');

  let displayedPrice = 1142000;
  let animFrameId = null;

  function formatCurrency(num) {
    return Math.round(num).toLocaleString('ru-RU') + ' ₽';
  }

  function pluralizeDays(n) {
    const abs = Math.abs(n) % 100;
    const last = abs % 10;
    if (abs > 10 && abs < 20) return `${n} дней`;
    if (last > 1 && last < 5) return `${n} дня`;
    if (last === 1) return `${n} день`;
    return `${n} дней`;
  }

  function animatePrice(targetPrice) {
    cancelAnimationFrame(animFrameId);
    const startPrice = displayedPrice;
    const diff = targetPrice - startPrice;
    const duration = 260;
    const startTime = performance.now();

    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      displayedPrice = Math.round(startPrice + diff * eased);
      totalPriceEl.textContent = formatCurrency(displayedPrice);
      if (progress < 1) {
        animFrameId = requestAnimationFrame(step);
      } else {
        displayedPrice = targetPrice;
        totalPriceEl.textContent = formatCurrency(targetPrice);
      }
    }
    animFrameId = requestAnimationFrame(step);
  }

  function updateSliderTrack() {
    const min = Number(areaSlider.min);
    const max = Number(areaSlider.max);
    const val = Number(areaSlider.value);
    const pct = ((val - min) / (max - min)) * 100;
    areaSlider.style.background = `linear-gradient(90deg, #E05A2B ${pct}%, #E4E7EB ${pct}%)`;
  }

  function recalculateEstimate(animate = true) {
    const area = Number(areaSlider.value);
    const housingType = document.querySelector('input[name="housingType"]:checked')?.value || 'newbuild';
    const repairClass = document.querySelector('input[name="repairClass"]:checked')?.value || 'capital';

    areaValueEl.textContent = String(area);
    updateSliderTrack();

    presetChips.forEach((chip) => {
      chip.classList.toggle('active', Number(chip.dataset.area) === area);
    });

    const baseRate = RATES_PER_M2[repairClass] || 15900;
    const housingMultiplier = housingType === 'secondary' ? 1.14 : 1.0;
    const baseCost = Math.round((area * baseRate * housingMultiplier) / 500) * 500;

    let optionsCost = 0;
    let extraDays = housingType === 'secondary' ? 9 : 0;

    if (optFloor.checked) {
      const wetZonesArea = Math.max(6, Math.round(area * 0.22));
      optionsCost += wetZonesArea * 3200;
      extraDays += 2;
    }
    if (optCeiling.checked) {
      optionsCost += area * 1450;
      extraDays += 3;
    }
    if (optMaterials.checked) {
      const roughRate = repairClass === 'cosmetic' ? 3600 : repairClass === 'capital' ? 6200 : 8400;
      optionsCost += area * roughRate;
    }

    optionsCost = Math.round(optionsCost / 500) * 500;
    const finalPrice = baseCost + optionsCost;

    const dayCfg = DAYS_PER_M2[repairClass] || DAYS_PER_M2.capital;
    const estimatedDays = Math.round(dayCfg.base + area * dayCfg.factor + extraDays);

    bdBaseEl.parentElement.firstElementChild.textContent = `Базовые работы (${area} м²):`;
    bdBaseEl.textContent = formatCurrency(baseCost);
    bdOptionsEl.textContent = formatCurrency(optionsCost);
    totalDaysEl.textContent = pluralizeDays(estimatedDays);

    if (animate) {
      animatePrice(finalPrice);
    } else {
      displayedPrice = finalPrice;
      totalPriceEl.textContent = formatCurrency(finalPrice);
    }
  }

  areaSlider.addEventListener('input', () => recalculateEstimate(true));

  presetChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      areaSlider.value = chip.dataset.area;
      recalculateEstimate(true);
    });
  });

  function syncRadioCards(radios) {
    radios.forEach((radio) => {
      radio.addEventListener('change', () => {
        radios.forEach((r) => r.closest('.radio-card')?.classList.toggle('active', r.checked));
        recalculateEstimate(true);
      });
    });
  }
  syncRadioCards(housingRadios);
  syncRadioCards(classRadios);

  [optFloor, optCeiling, optMaterials].forEach((chk) => {
    chk.addEventListener('change', () => {
      chk.closest('.check-card')?.classList.toggle('checked', chk.checked);
      recalculateEstimate(true);
    });
  });

  // Service tier shortcut buttons -> pre-select in calculator & scroll
  document.querySelectorAll('.select-tier-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tier = btn.dataset.tier;
      const targetRadio = document.querySelector(`input[name="repairClass"][value="${tier}"]`);
      if (targetRadio) {
        targetRadio.checked = true;
        classRadios.forEach((r) => r.closest('.radio-card')?.classList.toggle('active', r.checked));
        recalculateEstimate(true);
      }
      document.getElementById('calculator')?.scrollIntoView({ behavior: 'smooth' });
    });
  });

  // Calculator inline lead form submit
  const calcForm = document.getElementById('calc-lead-form');
  const calcPhone = document.getElementById('calc-phone');
  const calcPhoneError = document.getElementById('calc-phone-error');
  const calcSuccessMsg = document.getElementById('calc-success-msg');

  calcForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!isValidRuPhone(calcPhone.value)) {
      calcPhoneError.classList.add('visible');
      calcPhone.focus();
      return;
    }
    calcPhoneError.classList.remove('visible');
    calcForm.classList.add('hidden');
    calcSuccessMsg.classList.remove('hidden');
  });

  calcPhone.addEventListener('input', () => calcPhoneError.classList.remove('visible'));

  // Initial calculation on load
  recalculateEstimate(false);

  /* =========================================================
     5. PORTFOLIO FILTERS & BEFORE / AFTER SWITCHER
     ========================================================= */
  const filterTabs = document.querySelectorAll('.filter-tab');
  const projectCards = document.querySelectorAll('.project-card');

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const filter = tab.dataset.filter;
      filterTabs.forEach((t) => t.classList.toggle('active', t === tab));

      projectCards.forEach((card) => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('hidden', !match);
      });
    });
  });

  document.querySelectorAll('.project-media').forEach((mediaBox) => {
    const buttons = mediaBox.querySelectorAll('.ba-btn');
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const view = btn.dataset.view;
        mediaBox.setAttribute('data-state', view);
        buttons.forEach((b) => b.classList.toggle('active', b === btn));
      });
    });
  });

  // Offline / broken image architectural placeholder fallback
  document.querySelectorAll('img').forEach((img) => {
    img.addEventListener('error', () => {
      if (img.dataset.fallbackApplied) return;
      img.dataset.fallbackApplied = 'true';
      const label = encodeURIComponent(img.alt || 'УралСтройПроект');
      img.src = `data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'%3E%3Crect width='800' height='600' fill='%231E2229'/%3E%3Cpath d='M0 460 L260 280 L520 440 L800 220 L800 600 L0 600 Z' fill='%23262B34'/%3E%3Ccircle cx='650' cy='130' r='36' fill='%23E05A2B' opacity='0.85'/%3E%3Ctext x='50%25' y='50%25' fill='%23F8F9FA' font-family='sans-serif' font-size='20' text-anchor='middle'%3E${label}%3C/text%3E%3C/svg%3E`;
    });
  });

  /* =========================================================
     6. CALLBACK MODAL WINDOW
     ========================================================= */
  const modal = document.getElementById('callback-modal');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalDoneBtn = document.getElementById('modal-done-btn');
  const modalFormView = document.getElementById('modal-form-view');
  const modalSuccessView = document.getElementById('modal-success-view');
  const callbackForm = document.getElementById('callback-form');
  const modalNameInput = document.getElementById('modal-name');
  const modalPhoneInput = document.getElementById('modal-phone');
  const modalPhoneError = document.getElementById('modal-phone-error');
  const modalSubjectInput = document.getElementById('modal-subject-input');
  const modalSuccessDetails = document.getElementById('modal-success-details');

  function openModal(subjectText) {
    modalSubjectInput.value = subjectText || 'Заказ обратного звонка';
    modalFormView.classList.remove('hidden');
    modalSuccessView.classList.add('hidden');
    modalPhoneError.classList.remove('visible');
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(() => modalPhoneInput.focus(), 60);
  }

  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.open-modal-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      openModal(btn.dataset.modalSubject);
    });
  });

  modalCloseBtn.addEventListener('click', closeModal);
  modalDoneBtn.addEventListener('click', closeModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) {
      closeModal();
    }
  });

  modalPhoneInput.addEventListener('input', () => {
    modalPhoneError.classList.remove('visible');
  });

  callbackForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!isValidRuPhone(modalPhoneInput.value)) {
      modalPhoneError.classList.add('visible');
      modalPhoneInput.focus();
      return;
    }

    const clientName = modalNameInput.value.trim();
    const greeting = clientName ? `${clientName}, мы ` : 'Мы ';
    modalSuccessDetails.innerHTML = `${greeting}зафиксировали номер <strong>${modalPhoneInput.value}</strong> и передали заявку ведущему инженеру. Ожидайте звонка в течение 10 минут.`;

    modalFormView.classList.add('hidden');
    modalSuccessView.classList.remove('hidden');
    callbackForm.reset();
  });
});
