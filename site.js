// ===== Nav scroll state =====
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => { nav.classList.toggle('scrolled', window.scrollY > 20); });

// ===== Scroll spy =====
const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');
const sectionIds = Array.from(navAnchors).map(a => a.getAttribute('href').slice(1));
const sections = sectionIds.map(id => document.getElementById(id)).filter(Boolean);
const spyObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.id;
      navAnchors.forEach(a => { a.classList.toggle('active', a.getAttribute('href') === '#' + id); });
    }
  });
}, { rootMargin: '-40% 0px -55% 0px' });
sections.forEach(s => spyObserver.observe(s));

// ===== Mobile menu =====
const mobileBtn = document.getElementById('mobileBtn');
const navLinks = document.getElementById('navLinks');
mobileBtn.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  mobileBtn.classList.toggle('open', isOpen);
  mobileBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
});
navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  navLinks.classList.remove('open');
  mobileBtn.classList.remove('open');
  mobileBtn.setAttribute('aria-expanded', 'false');
}));

// ===== Correcting anchor scroll (compensates for lazy-loaded images shifting layout) =====
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const scrollBehavior = prefersReducedMotion ? 'auto' : 'smooth';
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', function(e) {
    const hash = this.getAttribute('href');
    if (hash === '#') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: scrollBehavior });
      return;
    }
    const target = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!target) return;
    e.preventDefault();
    const scrollTo = () => target.getBoundingClientRect().top + window.scrollY - 96;
    window.scrollTo({ top: scrollTo(), behavior: scrollBehavior });
    // Re-check after images may have loaded and shifted layout
    setTimeout(() => { window.scrollTo({ top: scrollTo(), behavior: scrollBehavior }); }, 600);
    setTimeout(() => { window.scrollTo({ top: scrollTo(), behavior: scrollBehavior }); }, 1200);
    // Move keyboard focus to the target so the next Tab continues from there
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });
});

// ===== Seminar schedule status (past / next / today) =====
(function () {
  const LABELS = {
    lv: { past: 'Noticis', now: 'Notiek šodien', next: 'Nākamais' },
    en: { past: 'Completed', now: 'Happening today', next: 'Next' }
  };
  const t = LABELS[document.documentElement.lang] || LABELS.lv;
  const items = Array.from(document.querySelectorAll('.sem[data-start]'));
  if (!items.length) return;
  let today;
  try {
    today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Riga', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  } catch (e) {
    today = new Date().toISOString().slice(0, 10);
  }
  let next = null;
  items.forEach(item => {
    const start = item.dataset.start;
    const end = item.dataset.end || start;
    const status = item.querySelector('.sem-status');
    item.classList.remove('is-past', 'is-next', 'is-now');
    if (status) status.textContent = '';
    if (end < today) {
      item.classList.add('is-past');
      if (status) status.textContent = t.past;
    } else if (!next) {
      next = item;
      const isNow = start <= today;
      item.classList.add('is-next');
      if (isNow) item.classList.add('is-now');
      if (status) status.textContent = isNow ? t.now : t.next;
    }
  });
  const allPast = document.querySelector('.sem-allpast');
  if (allPast) allPast.hidden = !!next;
  const heroNext = document.getElementById('heroNext');
  const heroNextText = document.getElementById('heroNextText');
  if (heroNext) {
    heroNext.hidden = !next;
    if (next && heroNextText) heroNextText.textContent = next.dataset.label + ' · ' + next.dataset.title;
  }
})();

// ===== Reveal on scroll =====
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// ===== EMAIL CHOOSER =====
const emailTrigger = document.getElementById('emailTrigger');
const emailDrop = document.getElementById('emailDrop');
const copiedMsg = document.getElementById('copiedMsg');
let copiedTimer = null;

function setEmailDrop(open) {
  if (!emailDrop || !emailTrigger) return;
  emailDrop.classList.toggle('open', open);
  emailTrigger.setAttribute('aria-expanded', open ? 'true' : 'false');
}

function showCopied(text) {
  if (!copiedMsg) return;
  copiedMsg.textContent = text;
  clearTimeout(copiedTimer);
  copiedTimer = setTimeout(() => { copiedMsg.textContent = ''; }, 2500);
}

function copyEmail() {
  const address = 'elena.aqualification.lv@gmail.com';
  const ok = () => showCopied(copiedMsg.dataset.copied);
  const fail = () => showCopied(copiedMsg.dataset.failed + ': ' + address);
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(address).then(ok, fail);
  } else {
    fail();
  }
}

if (emailTrigger && emailDrop) {
  emailTrigger.addEventListener('click', () => setEmailDrop(!emailDrop.classList.contains('open')));
  const copyBtn = document.getElementById('copyEmailBtn');
  if (copyBtn) copyBtn.addEventListener('click', copyEmail);
  document.addEventListener('click', (e) => {
    if (!emailDrop.contains(e.target) && !emailTrigger.contains(e.target)) setEmailDrop(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && emailDrop.classList.contains('open')) {
      setEmailDrop(false);
      emailTrigger.focus();
    }
  });
}

// ===== LIGHTBOX =====
const lb = document.getElementById('lightbox');
const lbImg = document.getElementById('lbImg');
const lbCaption = document.getElementById('lbCaption');
const lbCounter = document.getElementById('lbCounter');
const lbClose = document.getElementById('lbClose');
const lbPrev = document.getElementById('lbPrev');
const lbNext = document.getElementById('lbNext');
const LB_LABELS = { lv: 'Palielināt attēlu', en: 'Enlarge image' };
const lbOpenLabel = LB_LABELS[document.documentElement.lang] || LB_LABELS.lv;
let lbItems = [];
let lbIndex = 0;
let lbReturnFocus = null;

function getCaption(el) {
  return el.getAttribute('data-lb-caption') || '';
}

function itemImage(item) {
  return item.tagName === 'IMG' ? item : item.querySelector('img');
}

function openLightbox(items, index) {
  lbItems = items;
  lbIndex = index;
  lbReturnFocus = document.activeElement;
  showLbImage();
  const single = lbItems.length < 2;
  lbPrev.hidden = single;
  lbNext.hidden = single;
  lb.classList.add('active');
  lb.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  lbClose.focus({ preventScroll: true });
}

function showLbImage() {
  const item = lbItems[lbIndex];
  const img = itemImage(item);
  const captionEl = item.closest('[data-lb-caption]') || item;
  const caption = getCaption(captionEl);
  lbImg.src = img.currentSrc || img.src;
  lbImg.alt = img.getAttribute('alt') || caption;
  lbCaption.textContent = caption;
  lbCounter.textContent = (lbIndex + 1) + ' / ' + lbItems.length;
}

function closeLightbox() {
  if (!lb.classList.contains('active')) return;
  lb.classList.remove('active');
  lb.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  if (lbReturnFocus && document.contains(lbReturnFocus)) lbReturnFocus.focus({ preventScroll: true });
}

function stepLightbox(step) {
  if (lbItems.length < 2) return;
  lbIndex = (lbIndex + step + lbItems.length) % lbItems.length;
  showLbImage();
}

lbClose.addEventListener('click', closeLightbox);
lbPrev.addEventListener('click', () => stepLightbox(-1));
lbNext.addEventListener('click', () => stepLightbox(1));
lb.addEventListener('click', (e) => { if (e.target === lb) closeLightbox(); });
document.addEventListener('keydown', (e) => {
  if (!lb.classList.contains('active')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') stepLightbox(-1);
  if (e.key === 'ArrowRight') stepLightbox(1);
  if (e.key === 'Tab') {
    const focusable = [lbClose, lbPrev, lbNext].filter(b => !b.hidden);
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!lb.contains(document.activeElement)) {
      e.preventDefault();
      first.focus();
    } else if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
});

// Makes a non-button element open the lightbox by mouse, Enter or Space
function bindLightboxTrigger(el, getGroup) {
  const img = itemImage(el);
  const name = getCaption(el.closest('[data-lb-caption]') || el) || (img && img.getAttribute('alt')) || '';
  el.setAttribute('role', 'button');
  el.setAttribute('tabindex', '0');
  el.setAttribute('aria-label', name ? lbOpenLabel + ': ' + name : lbOpenLabel);
  el.classList.add('lb-trigger');
  const open = () => {
    const group = getGroup(el);
    openLightbox(group, group.indexOf(el));
  };
  el.addEventListener('click', open);
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      open();
    }
  });
}

// Gallery items (seminars horizontal scroll)
document.querySelectorAll('.gallery-item').forEach(item => {
  bindLightboxTrigger(item, el => {
    const group = el.getAttribute('data-lb-group');
    return Array.from(document.querySelectorAll('.gallery-item[data-lb-group="' + group + '"]'));
  });
});

// Origin photos
document.querySelectorAll('.earlier-arc-photo[data-lb-group]').forEach(item => {
  bindLightboxTrigger(item, el => {
    const group = el.getAttribute('data-lb-group');
    return Array.from(document.querySelectorAll('.earlier-arc-photo[data-lb-group="' + group + '"]'));
  });
});

// Proof row certs
document.querySelectorAll('.about-proof-row img').forEach(img => {
  bindLightboxTrigger(img, el => Array.from(el.closest('.about-proof-row').querySelectorAll('img')));
});

// Coaching continues
document.querySelectorAll('.coaching-continues img').forEach(img => {
  bindLightboxTrigger(img, el => Array.from(el.closest('.coaching-continues').querySelectorAll('img')));
});

// Publications
document.querySelectorAll('.publication-card img').forEach(img => {
  bindLightboxTrigger(img, el => Array.from(el.closest('.publications-grid').querySelectorAll('.publication-card img')));
});

// Channel crossing story image
document.querySelectorAll('.olympic-band-story-figure img').forEach(img => {
  bindLightboxTrigger(img, el => [el]);
});
