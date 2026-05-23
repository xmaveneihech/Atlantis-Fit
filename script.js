/* ============================================================
   ATLANTIS FIT — JavaScript
   ============================================================ */

'use strict';

/* ---- Хелперы ---- */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ============================================================
   HEADER — скролл и бургер-меню
   ============================================================ */
const header = $('#header');
const burger = $('#burger');
const nav    = $('#nav');

// Скролл: добавляем класс .scrolled когда страница уехала вниз
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 50);
}, { passive: true });

// Бургер — открыть / закрыть мобильное меню
burger.addEventListener('click', () => {
  burger.classList.toggle('open');
  nav.classList.toggle('open');
  document.body.style.overflow = nav.classList.contains('open') ? 'hidden' : '';
});

// Закрыть меню при клике на ссылку
$$('.nav__link, .nav .btn').forEach(link => {
  link.addEventListener('click', () => {
    burger.classList.remove('open');
    nav.classList.remove('open');
    document.body.style.overflow = '';
  });
});

// Закрыть меню при клике вне (на фон)
document.addEventListener('click', (e) => {
  if (nav.classList.contains('open') && !nav.contains(e.target) && !burger.contains(e.target)) {
    burger.classList.remove('open');
    nav.classList.remove('open');
    document.body.style.overflow = '';
  }
});

/* ============================================================
   АНИМАЦИИ ПРИ СКРОЛЛЕ (Intersection Observer)
   ============================================================ */
const fadeEls = $$('.fade-up');

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el    = entry.target;
    const delay = parseInt(el.dataset.delay || '0', 10);
    setTimeout(() => el.classList.add('visible'), delay);
    observer.unobserve(el);
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

fadeEls.forEach(el => observer.observe(el));

/* ============================================================
   ПАРАЛЛАКС HERO
   ============================================================ */
const heroBg = $('#heroBg');

function handleParallax() {
  if (!heroBg) return;
  const scrollY = window.scrollY;
  // Смещение не более 20% — лёгкий эффект дыхания
  heroBg.style.transform = `translateY(${scrollY * 0.18}px)`;
}

window.addEventListener('scroll', handleParallax, { passive: true });

/* ============================================================
   ЧАСТИЦЫ В HERO
   ============================================================ */
function createParticles() {
  const container = $('#particles');
  if (!container) return;

  const count = 28;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';

    // Случайные параметры
    const size = Math.random() * 3 + 1;   // 1–4px
    const left = Math.random() * 100;      // 0–100%
    const duration = Math.random() * 15 + 12; // 12–27s
    const delay = Math.random() * 20;       // 0–20s

    p.style.cssText = `
      width:  ${size}px;
      height: ${size}px;
      left:   ${left}%;
      bottom: -10px;
      animation-duration:  ${duration}s;
      animation-delay:    -${delay}s;
    `;

    container.appendChild(p);
  }
}
createParticles();

/* ============================================================
   РАСПИСАНИЕ — подсветить текущий день
   ============================================================ */
function highlightToday() {
  // JS: 0=Вс, 1=Пн ... 5=Пт, 6=Сб
  const dayOfWeek = new Date().getDay();
  // Таблица: колонки 1–5 = Пн–Пт
  if (dayOfWeek < 1 || dayOfWeek > 5) return; // Выходные — не выделяем

  const dayIndex = dayOfWeek; // 1..5
  $$(`th[data-day="${dayIndex}"]`).forEach(th => th.classList.add('today'));

  // Ячейки tbody: td[n+1] (первая — время)
  $$('.schedule__table tbody tr').forEach(row => {
    const cells = $$('td', row);
    if (cells[dayIndex]) cells[dayIndex].classList.add('today');
  });
}
highlightToday();

/* ============================================================
   ФОРМА ЗАПИСИ — обработка кнопки
   ============================================================ */
const submitBtn = $('#submitBtn');
const toast     = $('#toast');

if (submitBtn) {
  submitBtn.addEventListener('click', () => {
    const nameInput  = $('input[type="text"]');
    const phoneInput = $('input[type="tel"]');

    // Простая валидация
    if (!nameInput.value.trim()) {
      shake(nameInput);
      return;
    }
    if (!phoneInput.value.trim()) {
      shake(phoneInput);
      return;
    }

    // Имитация отправки
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i>&nbsp; Отправка...';

    setTimeout(() => {
      submitBtn.innerHTML = '<i class="fas fa-check"></i>&nbsp; Заявка отправлена!';
      showToast();

      setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Записаться на бесплатную тренировку';
        // Очистить форму
        nameInput.value  = '';
        phoneInput.value = '';
        $('select.form-select').value = '';
      }, 3000);
    }, 1500);
  });
}

// Тряска поля при ошибке
function shake(el) {
  el.style.animation = 'none';
  el.style.borderColor = 'rgba(220,80,80,0.7)';
  el.style.boxShadow  = '0 0 0 3px rgba(220,80,80,0.12)';
  el.offsetHeight; // reflow
  el.style.animation = 'shakeInput 0.35s ease';
  setTimeout(() => {
    el.style.borderColor = '';
    el.style.boxShadow  = '';
    el.style.animation  = '';
  }, 600);
}

// Инжект keyframes для shake
(function() {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes shakeInput {
      0%, 100% { transform: translateX(0); }
      20%       { transform: translateX(-6px); }
      40%       { transform: translateX(6px); }
      60%       { transform: translateX(-4px); }
      80%       { transform: translateX(4px); }
    }
  `;
  document.head.appendChild(style);
})();

// Показать тост
function showToast() {
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 4000);
}

/* ============================================================
   ПЛАВНЫЙ СКРОЛЛ К ЯКОРЯМ
   ============================================================ */
$$('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const target = $(anchor.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = header.offsetHeight + 10;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ============================================================
   МАСКА ТЕЛЕФОНА
   ============================================================ */
const phoneInput = $('input[type="tel"]');
if (phoneInput) {
  phoneInput.addEventListener('input', (e) => {
    let val = e.target.value.replace(/\D/g, '');
    if (val.startsWith('8')) val = '7' + val.slice(1);
    if (!val.startsWith('7')) val = '7' + val;

    let masked = '+7';
    if (val.length > 1) masked += ' (' + val.slice(1, 4);
    if (val.length >= 4) masked += ') ' + val.slice(4, 7);
    if (val.length >= 7) masked += '-' + val.slice(7, 9);
    if (val.length >= 9) masked += '-' + val.slice(9, 11);

    e.target.value = masked.length > 2 ? masked : '';
  });
}

/* ============================================================
   ИНИЦИАЛИЗАЦИЯ — Hero fade-in без Intersection Observer
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  $$('.hero .fade-up').forEach(el => {
    const delay = parseInt(el.dataset.delay || '0', 10) + 200;
    setTimeout(() => el.classList.add('visible'), delay);
  });
});
