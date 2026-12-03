// Gallery items are read from the page so each language version supplies its own captions.
const galleryItems = Array.from(document.querySelectorAll('.gallery-trigger')).map((trigger) => {
  const img = trigger.querySelector('img');
  const caption = trigger.closest('figure').querySelector('figcaption');
  return {
    base: img.getAttribute('src').replace(/\.jpg$/, ''),
    caption: caption ? caption.textContent.trim() : '',
    alt: img.getAttribute('alt') || ''
  };
});

const lightbox = document.getElementById('photoLightbox');
const lightboxPicture = document.getElementById('lightboxPicture');
const lightboxCaption = document.getElementById('lightboxCaption');
const lightboxCounter = document.getElementById('lightboxCounter');
const closeButton = document.getElementById('lightboxClose');
const prevButton = document.getElementById('lightboxPrev');
const nextButton = document.getElementById('lightboxNext');
let currentIndex = 0;
let previousFocus = null;
let previousOverflow = '';

function setLightboxImage(index) {
  currentIndex = (index + galleryItems.length) % galleryItems.length;
  const item = galleryItems[currentIndex];
  const sources = [['avif', 'image/avif'], ['webp', 'image/webp']].map(([ext, type]) => {
    const source = document.createElement('source');
    source.srcset = `${item.base}.${ext}`;
    source.type = type;
    return source;
  });
  const img = document.createElement('img');
  img.className = 'lightbox-img';
  img.src = `${item.base}.jpg`;
  img.alt = item.alt;
  lightboxPicture.replaceChildren(...sources, img);
  lightboxCaption.textContent = item.caption;
  lightboxCounter.textContent = `${currentIndex + 1} / ${galleryItems.length}`;
}

function openLightbox(index) {
  previousFocus = document.activeElement;
  previousOverflow = document.body.style.overflow;
  setLightboxImage(index);
  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  closeButton.focus({ preventScroll: true });
}

function closeLightbox() {
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = previousOverflow;
  if (previousFocus) previousFocus.focus({ preventScroll: true });
}

function moveLightbox(step) {
  setLightboxImage(currentIndex + step);
}

document.querySelectorAll('.gallery-trigger').forEach((trigger) => {
  trigger.addEventListener('click', () => {
    openLightbox(Number(trigger.dataset.galleryIndex));
  });
});

closeButton.addEventListener('click', closeLightbox);
prevButton.addEventListener('click', () => moveLightbox(-1));
nextButton.addEventListener('click', () => moveLightbox(1));
lightbox.addEventListener('click', (event) => {
  if (event.target === lightbox) closeLightbox();
});
document.addEventListener('keydown', (event) => {
  if (!lightbox.classList.contains('open')) return;
  if (event.key === 'Escape') closeLightbox();
  if (event.key === 'ArrowLeft') moveLightbox(-1);
  if (event.key === 'ArrowRight') moveLightbox(1);
  if (event.key === 'Tab') {
    const focusable = [closeButton, prevButton, nextButton];
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!lightbox.contains(document.activeElement)) {
      event.preventDefault();
      first.focus();
    } else if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});
