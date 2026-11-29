document.addEventListener('DOMContentLoaded', () => {
  /* =========================================================
     1. MOBILE NAVIGATION DRAWER & SCROLL REVEAL
     ========================================================= */
  const burgerBtn = document.getElementById('burger-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');

  if (burgerBtn && mobileDrawer) {
    burgerBtn.addEventListener('click', () => {
      const open = mobileDrawer.classList.toggle('open');
      burgerBtn.setAttribute('aria-expanded', String(open));
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileDrawer.classList.remove('open');
        burgerBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  /* =========================================================
     2. PACKAGE CONFIGURATOR BY CAR CLASS
     ========================================================= */
  const CAR_CLASSES = {
    sedan: 'Седан / Купе',
    crossover: 'Кроссовер',
    suv: 'Внедорожник'
  };

  const PACKAGES = {
    'risk-zones': {
      title: 'Бронь «Зоны риска» (PPF)',
      serviceOption: 'Бронь «Зоны риска» полиуретановой плёнкой',
      material: 'Полиуретан 210 мкм',
      duration: { sedan: '1–2 дня', crossover: '2 дня', suv: '2 дня' },
      prices: { sedan: 65000, crossover: 74000, suv: 85000 },
      items: [
        'Капот, передний бампер и крылья целиком с подворотом',
        'Фары, противотуманки и стойки лобового стекла',
        'Ударная полоса на крышу и ниши под дверными ручками',
        'Зона погрузки заднего бампера'
      ]
    },
    combo: {
      title: 'Зоны риска PPF + Керамика кузова',
      serviceOption: 'Комплекс: Зоны риска PPF + Керамика кузова',
      material: 'PPF 210 мкм + Krytex 9H',
      duration: { sedan: '3 дня', crossover: '3 дня', suv: '3–4 дня' },
      prices: { sedan: 94000, crossover: 108000, suv: 124000 },
      items: [
        'Полный пакет бронирования передней ударной части PPF',
        'Деликатная коррекция лака на остальных деталях',
        '2 слоя керамического состава 9H + гидрофобный топ',
        'Чернение резины и консервация наружного пластика'
      ]
    },
    ceramic: {
      title: 'Полировка + Керамика 9H (3 слоя)',
      serviceOption: 'Восстановительная полировка + Керамика 9H',
      material: 'Krytex Mega 8 (3 слоя)',
      duration: { sedan: '2 дня', crossover: '2 дня', suv: '2–3 дня' },
      prices: { sedan: 36000, crossover: 42000, suv: 49000 },
      items: [
        'Глубокая деконтаминация кузова от битума и вкраплений',
        'Безабразивная и восстановительная полировка до зеркала',
        'Нанесение 3 слоёв нанокерамики с ИК-сушкой лампами',
        'Мощный гидрофоб и защита от выгорания и реагентов'
      ]
    },
    'full-ppf': {
      title: 'Полная оклейка кузова (Глянец / Сатин)',
      serviceOption: 'Полная оклейка кузова (глянец / матовый сатин)',
      material: 'Llumar / Quantum 210 мкм',
      duration: { sedan: '4 дня', crossover: '4–5 дней', suv: '5 дней' },
      prices: { sedan: 185000, crossover: 215000, suv: 245000 },
      items: [
        '100% окрашенных элементов кузова в бронеплёнку',
        'Выбор фактуры: кристальный глянец или благородный сатин',
        'Укладка с подворотом краёв без демонтажа обшивок',
        'Бесплатный контрольный осмотр и мойка через 14 дней'
      ]
    }
  };

  const ADDON_LABELS = {
    windshield: 'Бронирование лобового стекла ClearPlex',
    antirein: 'Антидождь на полусферу + бронь экранов салона',
    leather: 'Керамическая защита кожи салона LeTech'
  };

  let currentCarClass = 'sedan';
  let currentPkg = 'risk-zones';
  let displayedTotal = 83000;
  let priceAnimId = null;

  const classCards = document.querySelectorAll('.car-class-card');
  const pkgCards = document.querySelectorAll('.pkg-card');
  const addonChecks = document.querySelectorAll('.addon-check');

  const sumCarLabel = document.getElementById('sum-car-label');
  const sumPkgTitle = document.getElementById('sum-pkg-title');
  const sumTotalPrice = document.getElementById('sum-total-price');
  const sumDuration = document.getElementById('sum-duration');
  const sumMaterial = document.getElementById('sum-material');
  const sumIncludedList = document.getElementById('sum-included-list');
  const bookSelectedBtn = document.getElementById('book-selected-pkg-btn');

  function formatRub(val) {
    return Math.round(val).toLocaleString('ru-RU') + ' ₽';
  }

  function animateTotal(target) {
    cancelAnimationFrame(priceAnimId);
    const start = displayedTotal;
    const delta = target - start;
    const duration = 240;
    const t0 = performance.now();

    function tick(now) {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      displayedTotal = Math.round(start + delta * eased);
      sumTotalPrice.textContent = formatRub(displayedTotal);
      if (p < 1) {
        priceAnimId = requestAnimationFrame(tick);
      } else {
        displayedTotal = target;
        sumTotalPrice.textContent = formatRub(target);
      }
    }
    priceAnimId = requestAnimationFrame(tick);
  }

  function updateConfigurator(animate = true) {
    const pkg = PACKAGES[currentPkg];
    const basePrice = pkg.prices[currentCarClass];

    let addonsSum = 0;
    const activeAddons = [];
    addonChecks.forEach((chk) => {
      if (chk.checked) {
        addonsSum += Number(chk.dataset.price || 0);
        const key = chk.dataset.addon;
        if (ADDON_LABELS[key]) activeAddons.push(ADDON_LABELS[key]);
      }
    });

    const total = basePrice + addonsSum;

    sumCarLabel.textContent = CAR_CLASSES[currentCarClass];
    sumPkgTitle.textContent = pkg.title;
    sumDuration.textContent = pkg.duration[currentCarClass];
    sumMaterial.textContent = pkg.material;

    const allIncluded = [...pkg.items, ...activeAddons];
    sumIncludedList.innerHTML = allIncluded.map((line) => `<li>${line}</li>`).join('');

    if (animate) {
      animateTotal(total);
    } else {
      displayedTotal = total;
      sumTotalPrice.textContent = formatRub(total);
    }

    return { total, pkg, classLabel: CAR_CLASSES[currentCarClass] };
  }

  classCards.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentCarClass = btn.dataset.carClass;
      classCards.forEach((b) => b.classList.toggle('active', b === btn));
      updateConfigurator(true);
    });
  });

  pkgCards.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentPkg = btn.dataset.pkg;
      pkgCards.forEach((b) => b.classList.toggle('active', b === btn));
      updateConfigurator(true);
    });
  });

  addonChecks.forEach((chk) => {
    chk.addEventListener('change', () => updateConfigurator(true));
  });

  // Connect configurator directly to the booking form
  const bookServiceSelect = document.getElementById('book-service');
  const attachedCalcNote = document.getElementById('attached-calc-note');

  bookSelectedBtn.addEventListener('click', () => {
    const { total, pkg, classLabel } = updateConfigurator(false);
    if (bookServiceSelect) {
      bookServiceSelect.value = pkg.serviceOption;
    }
    if (attachedCalcNote) {
      attachedCalcNote.textContent = `Прикреплён расчёт: ${classLabel} • ${pkg.title} — ${formatRub(total)}`;
      attachedCalcNote.classList.remove('hidden');
    }
    document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => document.getElementById('book-phone')?.focus(), 550);
  });

  updateConfigurator(false);

  /* =========================================================
     3. BEFORE / AFTER CURTAIN SLIDER & CASE SWITCHER
     ========================================================= */
  const CASES = [
    {
      img: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1400&q=85',
      title: 'Восстановительная полировка кузова + пирог керамики 9H',
      desc: 'Автомобиль приехал после 3 зим на обычных контактных мойках: густая сетка круговых царапин, водный камень и потеря глубины цвета. Замерили толщину ЛКП на каждой детали и сняли всего 5 мкм связкой паст Koch Chemie.',
      swirl: '98% без перегрева лака',
      coat: 'Krytex Mega 8 + Glass',
      cost: '42 000 ₽ • 2 дня'
    },
    {
      img: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1400&q=85',
      title: 'Детейлинг-коррекция сложного тёмного лака + защита зон риска',
      desc: 'Тёмные кузова мгновенно выдают малейшую голограмму на солнце. Выполнили трёхшаговую антиголограммную полировку эксцентриковыми машинками Rupes и закрыли капот с оптикой прозрачным полиуретаном.',
      swirl: '99% идеальное зеркало',
      coat: 'Quantum PRO + Gyeon Mohs',
      cost: '89 000 ₽ • 3 дня'
    }
  ];

  const baRange = document.getElementById('ba-range');
  const baBeforeClip = document.getElementById('ba-before-clip');
  const baDivider = document.getElementById('ba-divider');
  const quickPosBtns = document.querySelectorAll('.quick-pos-btn');
  const caseTabs = document.querySelectorAll('.case-tab');

  const baImgAfter = document.getElementById('ba-img-after');
  const baImgBefore = document.getElementById('ba-img-before');
  const caseTitle = document.getElementById('case-title');
  const caseDesc = document.getElementById('case-desc');
  const caseSwirl = document.getElementById('case-swirl');
  const caseCoat = document.getElementById('case-coat');
  const caseCost = document.getElementById('case-cost');

  function setSliderPosition(percent) {
    const clamped = Math.max(4, Math.min(96, Number(percent)));
    baRange.value = String(clamped);
    baBeforeClip.style.clipPath = `inset(0 ${100 - clamped}% 0 0)`;
    baDivider.style.left = `${clamped}%`;

    quickPosBtns.forEach((btn) => {
      btn.classList.toggle('active', Math.abs(Number(btn.dataset.pos) - clamped) <= 4);
    });
  }

  baRange.addEventListener('input', () => setSliderPosition(baRange.value));

  quickPosBtns.forEach((btn) => {
    btn.addEventListener('click', () => setSliderPosition(btn.dataset.pos));
  });

  caseTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const idx = Number(tab.dataset.case);
      const item = CASES[idx];
      if (!item) return;

      caseTabs.forEach((t) => t.classList.toggle('active', t === tab));
      baImgAfter.src = item.img;
      baImgBefore.src = item.img;
      caseTitle.textContent = item.title;
      caseDesc.textContent = item.desc;
      caseSwirl.textContent = item.swirl;
      caseCoat.textContent = item.coat;
      caseCost.textContent = item.cost;
      setSliderPosition(50);
    });
  });

  // Fallback SVG if offline
  document.querySelectorAll('img').forEach((img) => {
    img.addEventListener('error', () => {
      if (img.dataset.fallbackDone) return;
      img.dataset.fallbackDone = 'true';
      img.src =
        "data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='900' height='600' viewBox='0 0 900 600'%3E%3Crect width='900' height='600' fill='%23181B20'/%3E%3Cpath d='M120 380 Q280 230 480 235 T790 365 L120 380 Z' fill='%23232830' stroke='%23B8FF00' stroke-width='3'/%3E%3Ctext x='50%25' y='52%25' fill='%23F5F7FA' font-family='sans-serif' font-size='22' text-anchor='middle'%3EBLACKLINE DETAILING STUDIO%3C/text%3E%3C/svg%3E";
    });
  });

  /* =========================================================
     4. RUSSIAN PHONE MASK (+7) & BOOKING FORM VALIDATION
     ========================================================= */
  function extractRuDigits(raw) {
    let digits = raw.replace(/\D/g, '');
    if (!digits) return '';
    if (digits[0] === '7' || digits[0] === '8') {
      digits = digits.slice(1);
    }
    return digits.slice(0, 10);
  }

  function formatRuMask(digits) {
    if (!digits.length) return '';
    let out = '+7 (' + digits.slice(0, 3);
    if (digits.length >= 4) out += ') ' + digits.slice(3, 6);
    if (digits.length >= 7) out += '-' + digits.slice(6, 8);
    if (digits.length >= 9) out += '-' + digits.slice(8, 10);
    return out;
  }

  function isCompletePhone(val) {
    const d = val.replace(/\D/g, '');
    return d.length === 11 && (d[0] === '7' || d[0] === '8');
  }

  document.querySelectorAll('.phone-mask').forEach((inp) => {
    inp.addEventListener('focus', () => {
      if (!inp.value.trim()) inp.value = '+7 (';
    });

    inp.addEventListener('blur', () => {
      if (inp.value === '+7 (' || inp.value === '+7') inp.value = '';
    });

    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace') {
        const digits = extractRuDigits(inp.value);
        if (digits.length <= 1) {
          e.preventDefault();
          inp.value = '';
          return;
        }
        if (inp.selectionStart === inp.value.length && inp.selectionEnd === inp.value.length) {
          e.preventDefault();
          inp.value = formatRuMask(digits.slice(0, -1));
        }
      }
    });

    inp.addEventListener('input', () => {
      const digits = extractRuDigits(inp.value);
      inp.value = digits.length ? formatRuMask(digits) : '';
    });
  });

  const bookingForm = document.getElementById('booking-form');
  const bookPhone = document.getElementById('book-phone');
  const bookPhoneError = document.getElementById('book-phone-error');
  const bookingSuccess = document.getElementById('booking-success');
  const bookingSuccessText = document.getElementById('booking-success-text');
  const resetBookingBtn = document.getElementById('reset-booking-btn');

  bookPhone.addEventListener('input', () => bookPhoneError.classList.remove('visible'));

  bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!isCompletePhone(bookPhone.value)) {
      bookPhoneError.classList.add('visible');
      bookPhone.focus();
      return;
    }

    const service = document.getElementById('book-service').value;
    const car = document.getElementById('book-car').value.trim();
    const name = document.getElementById('book-name').value.trim();

    const who = name ? `${name}, заявка` : 'Заявка';
    const carPart = car ? ` для автомобиля <strong>${car}</strong>` : '';
    bookingSuccessText.innerHTML = `${who} на услугу «<strong>${service}</strong>»${carPart} принята! Мастер-приёмщик свяжется с вами по номеру <strong>${bookPhone.value}</strong> в течение 10 минут.`;

    bookingForm.classList.add('hidden');
    bookingSuccess.classList.remove('hidden');
  });

  resetBookingBtn.addEventListener('click', () => {
    bookingForm.reset();
    attachedCalcNote.classList.add('hidden');
    bookingSuccess.classList.add('hidden');
    bookingForm.classList.remove('hidden');
  });
});
