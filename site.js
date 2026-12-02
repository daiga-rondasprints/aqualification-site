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
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', function(e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const scrollTo = () => target.getBoundingClientRect().top + window.scrollY - 96;
    window.scrollTo({ top: scrollTo(), behavior: 'smooth' });
    // Re-check after images may have loaded and shifted layout
    setTimeout(() => { window.scrollTo({ top: scrollTo(), behavior: 'smooth' }); }, 600);
    setTimeout(() => { window.scrollTo({ top: scrollTo(), behavior: 'smooth' }); }, 1200);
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
function copyEmail(btn) {
  navigator.clipboard.writeText('elena.aqualification.lv@gmail.com').then(() => {
    const msg = document.getElementById('copiedMsg');
    msg.classList.add('show');
    setTimeout(() => { msg.classList.remove('show'); }, 2000);
  });
}
// Close dropdown when clicking outside
document.addEventListener('click', (e) => {
  const drop = document.getElementById('emailDrop');
  const trigger = document.getElementById('emailTrigger');
  if (drop && !drop.contains(e.target) && !trigger.contains(e.target)) {
    drop.classList.remove('open');
  }
});

// ===== LIGHTBOX =====
const lb = document.getElementById('lightbox');
const lbImg = document.getElementById('lbImg');
const lbCaption = document.getElementById('lbCaption');
const lbCounter = document.getElementById('lbCounter');
let lbItems = [];
let lbIndex = 0;

function getCaption(el) {
  return el.getAttribute('data-lb-caption') || '';
}

function openLightbox(items, index) {
  lbItems = items;
  lbIndex = index;
  showLbImage();
  lb.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function showLbImage() {
  const item = lbItems[lbIndex];
  const img = item.tagName === 'IMG' ? item : item.querySelector('img');
  lbImg.src = img.src;
  const captionEl = item.closest('[data-lb-caption]') || item;
  lbCaption.textContent = getCaption(captionEl);
  lbCounter.textContent = (lbIndex + 1) + ' / ' + lbItems.length;
}

function closeLightbox() {
  lb.classList.remove('active');
  document.body.style.overflow = '';
}

document.getElementById('lbClose').addEventListener('click', closeLightbox);
document.getElementById('lbPrev').addEventListener('click', () => { lbIndex = (lbIndex - 1 + lbItems.length) % lbItems.length; showLbImage(); });
document.getElementById('lbNext').addEventListener('click', () => { lbIndex = (lbIndex + 1) % lbItems.length; showLbImage(); });
lb.addEventListener('click', (e) => { if (e.target === lb) closeLightbox(); });
document.addEventListener('keydown', (e) => {
  if (!lb.classList.contains('active')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') { lbIndex = (lbIndex - 1 + lbItems.length) % lbItems.length; showLbImage(); }
  if (e.key === 'ArrowRight') { lbIndex = (lbIndex + 1) % lbItems.length; showLbImage(); }
});

// Gallery items (seminars horizontal scroll)
document.querySelectorAll('.gallery-item').forEach(item => {
  item.addEventListener('click', () => {
    const group = item.getAttribute('data-lb-group');
    const allInGroup = Array.from(document.querySelectorAll('.gallery-item[data-lb-group="' + group + '"]'));
    openLightbox(allInGroup, allInGroup.indexOf(item));
  });
});

// Origin photos
document.querySelectorAll('.earlier-arc-photo[data-lb-group]').forEach(item => {
  item.addEventListener('click', () => {
    const group = item.getAttribute('data-lb-group');
    const allInGroup = Array.from(document.querySelectorAll('.earlier-arc-photo[data-lb-group="' + group + '"]'));
    openLightbox(allInGroup, allInGroup.indexOf(item));
  });
});

// Proof row certs
document.querySelectorAll('.about-proof-row img').forEach(img => {
  img.addEventListener('click', () => {
    const parent = img.closest('.about-proof-row');
    const allInGroup = Array.from(parent.querySelectorAll('img'));
    openLightbox(allInGroup, allInGroup.indexOf(img));
  });
});

// Coaching continues
document.querySelectorAll('.coaching-continues img').forEach(img => {
  img.addEventListener('click', () => {
    const parent = img.closest('.coaching-continues');
    const allInGroup = Array.from(parent.querySelectorAll('img'));
    openLightbox(allInGroup, allInGroup.indexOf(img));
  });
});

// Publications
document.querySelectorAll('.publication-card img').forEach(img => {
  img.addEventListener('click', () => {
    const parent = img.closest('.publications-grid');
    const allInGroup = Array.from(parent.querySelectorAll('.publication-card img'));
    openLightbox(allInGroup, allInGroup.indexOf(img));
  });
});

// Channel crossing story image
document.querySelectorAll('.olympic-band-story-figure img').forEach(img => {
  img.addEventListener('click', () => { openLightbox([img], 0); });
});
