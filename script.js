// Basic page navigation + back support + center fade-on-scroll + lightbox
document.addEventListener('DOMContentLoaded', () => {
  const pages = Array.from(document.querySelectorAll('.page'));
  const navBtns = document.querySelectorAll('.nav .nav-btn');
  const btnViewWork = document.getElementById('btnViewWork');
  const btnBackFromWork = document.getElementById('btnBackFromWork');
  const btnBackFromContact = document.getElementById('btnBackFromContact');
  const contactForm = document.getElementById('contactForm');

  // History stack for "back" behavior (user requested)
  const historyStack = [];

  function showPage(id, pushHistory = true) {
    const target = document.getElementById(id);
    if (!target) return;
    pages.forEach(p => p.classList.remove('active'));
    target.classList.add('active');

    // push to stack if needed
    if (pushHistory) {
      const current = historyStack[historyStack.length - 1];
      if (current !== id) historyStack.push(id);
    }
    // set header nav active style
    navBtns.forEach(btn => btn.classList.toggle('active', btn.dataset.target === id));
    // adjust bg overlay opacity handled via CSS classes; could animate more here
  }

  // initialize: ensure hero active and history contains it
  showPage('hero', false);
  historyStack.push('hero');

  // nav buttons
  navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const t = btn.dataset.target;
      showPage(t);
    });
  });

  // hero CTA
  btnViewWork && btnViewWork.addEventListener('click', () => {
    showPage('work');
  });

  // back buttons: pop history and show previous
  function goBack() {
    if (historyStack.length <= 1) {
      // already at root; show hero
      showPage('hero');
      historyStack.length = 1;
      return;
    }
    historyStack.pop(); // remove current
    const prev = historyStack[historyStack.length - 1] || 'hero';
    showPage(prev, false);
  }

  btnBackFromWork && btnBackFromWork.addEventListener('click', () => goBack());
  btnBackFromContact && btnBackFromContact.addEventListener('click', () => goBack());

  // when the user navigates programmatically, ensure history stack updated:
  // (clicks on nav buttons already push via showPage)

  // Scroll-based center fade effect:
  // For each content-scroll container, observe scroll and update opacity of headings inside based on distance from center.
  function applyCenterFade() {
    const allScrollables = document.querySelectorAll('.content-scroll, .center-content');
    allScrollables.forEach(container => {
      const headings = container.querySelectorAll('.section-title, .title.big, .subtitle, .lead');
      // If container is center-content (hero), use window scroll-like effect via intersection with viewport center
      if (container.classList.contains('center-content')) {
        // apply on window scroll
      } else {
        container.addEventListener('scroll', () => {
          const rect = container.getBoundingClientRect();
          const centerY = rect.top + rect.height / 2;
          headings.forEach(h => {
            const hRect = h.getBoundingClientRect();
            const dist = Math.abs((hRect.top + hRect.height / 2) - centerY);
            const max = rect.height / 2;
            const t = Math.max(0, 1 - dist / max);
            h.style.opacity = (0.4 + 0.6 * t).toString();
            // slight translate for depth
            h.style.transform = `translateY(${(1 - t) * 8}px)`;
          });
        });
        // trigger once
        container.dispatchEvent(new Event('scroll'));
      }
    });
  }

  // For hero (no internal scroll) implement fade based on window center when hero is visible
  function heroCenterFadeOnView() {
    const hero = document.getElementById('hero');
    const title = hero.querySelector('.title.big');
    const subtitle = hero.querySelector('.subtitle');
    function update() {
      // Only if hero active
      if (!hero.classList.contains('active')) return;
      const vHeight = window.innerHeight;
      // compute how centered hero panel is (we use simple measure)
      // when hero active, center opacity = 1
      title.style.opacity = '1';
      subtitle.style.opacity = '0.9';
    }
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update);
    update();
  }

  applyCenterFade();
  heroCenterFadeOnView();

  // Lightbox for gallery
  const galleryGrid = document.getElementById('galleryGrid');
  const lightbox = document.getElementById('lightbox');
  const lbImg = lightbox.querySelector('.lb-img');
  const lbClose = lightbox.querySelector('.lb-close');
  const lbPrev = lightbox.querySelector('.lb-prev');
  const lbNext = lightbox.querySelector('.lb-next');

  let galleryImages = [];
  if (galleryGrid) {
    galleryImages = Array.from(galleryGrid.querySelectorAll('img')).map(img => img.src);
    galleryGrid.addEventListener('click', (e) => {
      const img = e.target.closest('img');
      if (!img) return;
      openLightbox(parseInt(img.dataset.index || galleryImages.indexOf(img.src)));
    });
  }

  let currentIndex = 0;
  function openLightbox(idx) {
    if (!galleryImages.length) return;
    currentIndex = idx;
    lbImg.src = galleryImages[currentIndex];
    lightbox.classList.add('visible');
    lightbox.setAttribute('aria-hidden', 'false');
  }
  function closeLightbox() {
    lightbox.classList.remove('visible');
    lightbox.setAttribute('aria-hidden', 'true');
  }
  function prevLightbox() {
    currentIndex = (currentIndex - 1 + galleryImages.length) % galleryImages.length;
    lbImg.src = galleryImages[currentIndex];
  }
  function nextLightbox() {
    currentIndex = (currentIndex + 1) % galleryImages.length;
    lbImg.src = galleryImages[currentIndex];
  }

  lbClose.addEventListener('click', closeLightbox);
  lbPrev.addEventListener('click', prevLightbox);
  lbNext.addEventListener('click', nextLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') prevLightbox();
    if (e.key === 'ArrowRight') nextLightbox();
  });

  // Contact form simple behavior (mailto)
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const from = document.getElementById('emailInput').value || '';
      const msg = document.getElementById('messageInput').value || '';
      const mailto = `mailto:ej981009@naver.com?subject=Portfolio Contact&body=From: ${encodeURIComponent(from)}%0A%0A${encodeURIComponent(msg)}`;
      window.location.href = mailto;
    });
  }

  // ensure when user navigates with nav buttons we push to historyStack
  // update: already done in showPage calls above
});
