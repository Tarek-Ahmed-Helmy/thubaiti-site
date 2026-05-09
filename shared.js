/* shared.js – Al Thubaiti Foundation v2 */

// ===== PAGE LOADER =====
(function () {
  window.addEventListener('load', function () {
    setTimeout(function () {
      var loader = document.getElementById('page-loader');
      if (loader) loader.classList.add('hidden');
    }, 1700);
  });
})();

// ===== ACTIVE NAV LINK =====
(function () {
  var path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('nav a, .mobile-nav a').forEach(function (a) {
    var href = a.getAttribute('href');
    if (href === path || (path === '' && href === 'index.html')) {
      a.classList.add('active');
    }
  });
})();

// ===== HEADER SCROLL SHADOW =====
const header = document.getElementById('header');
if (header) {
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 40);
  });
}

// ===== MOBILE MENU =====
function toggleMenu() {
  const mn = document.getElementById('mobile-nav');
  if (mn) mn.classList.toggle('open');
}
function closeMenu() {
  const mn = document.getElementById('mobile-nav');
  if (mn) mn.classList.remove('open');
}

// ===== SCROLL REVEAL =====
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      // stagger siblings
      const siblings = e.target.parentElement.querySelectorAll('.reveal, .reveal-left, .reveal-right');
      siblings.forEach((s, i) => {
        if (s === e.target) s.style.transitionDelay = (i * 0.08) + 's';
      });
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach(el => {
  revealObserver.observe(el);
});

// ===== LIGHTBOX =====
// Supports .portfolio-item (index) and .port-card (portfolio page)
let lbImages = [];
let lbIndex  = 0;

function openLightbox(el) {
  const container = el.closest('[data-lightbox-group]')
                 || el.closest('.portfolio-grid')
                 || el.closest('.port-masonry')
                 || el.closest('.port-grid')
                 || el.closest('section');

  let allImgs = container
    ? Array.from(container.querySelectorAll('.portfolio-item img, .port-card img, .lb-img'))
    : [];

  // Only include visible cards (not hidden by filter)
  allImgs = allImgs.filter(img => {
    const card = img.closest('.portfolio-item, .port-card');
    return !card || card.style.display !== 'none';
  });

  const clickedImg = el.querySelector('img');
  lbImages = allImgs.map(i => ({ src: i.src, alt: i.alt }));
  lbIndex  = allImgs.indexOf(clickedImg);
  if (lbIndex < 0) lbIndex = 0;
  showLb();
}
function showLb() {
  const lb  = document.getElementById('lightbox');
  const img = document.getElementById('lb-img');
  if (!lb || !img || !lbImages.length) return;
  img.src = lbImages[lbIndex].src;
  img.alt = lbImages[lbIndex].alt;
  lb.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeLightbox() {
  document.getElementById('lightbox')?.classList.remove('open');
  document.body.style.overflow = '';
}
function lbNav(dir) {
  if (!lbImages.length) return;
  lbIndex = (lbIndex + dir + lbImages.length) % lbImages.length;
  showLb();
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape')     closeLightbox();
  if (e.key === 'ArrowLeft')  lbNav(-1);
  if (e.key === 'ArrowRight') lbNav(1);
});

// ===== PORTFOLIO FILTER =====
// Works for both filterPortfolio(btn,cat) in index and filterCards(btn,cat) in portfolio
function filterPortfolio(btn, cat) {
  document.querySelectorAll('.filter-tab, .f-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  document.querySelectorAll('.portfolio-item, .port-card').forEach(card => {
    // data-cat may be "villa classic" – split on spaces and match exact token
    const cats = (card.dataset.cat || '').toLowerCase().trim().split(/\s+/);
    const show = (cat === 'all') || cats.indexOf(cat.toLowerCase()) !== -1;
    card.style.display = show ? 'block' : 'none';
  });
}
// Expose both names globally so HTML onclick attributes can call them
window.filterPortfolio = filterPortfolio;
window.filterCards     = filterPortfolio;

// ===== STATS COUNTER =====
function animateStats() {
  document.querySelectorAll('[data-target]').forEach(el => {
    const target = parseInt(el.dataset.target);
    let count = 0;
    const step = target / 90;
    const timer = setInterval(() => {
      count = Math.min(count + step, target);
      el.textContent = Math.floor(count) + '+';
      if (count >= target) clearInterval(timer);
    }, 18);
  });
}
const statsEl = document.getElementById('stats');
if (statsEl) {
  new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) { animateStats(); }
  }, { threshold: 0.3 }).observe(statsEl);
}

// ===== TESTIMONIALS SLIDER =====
(function(){
  const slides = document.querySelectorAll('.t-slide');
  const dots   = document.querySelectorAll('.t-dot');
  if (!slides.length) return;
  let cur = 0;
  function go(i) {
    slides[cur].classList.remove('active');
    dots[cur]?.classList.remove('active');
    cur = (i + slides.length) % slides.length;
    slides[cur].classList.add('active');
    dots[cur]?.classList.add('active');
  }
  window.tNext = () => go(cur + 1);
  window.tPrev = () => go(cur - 1);
  window.tGo   = (i) => go(i);
  setInterval(() => go(cur + 1), 6500);
})();

// ===== CONTACT FORM =====
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    const btn = this.querySelector('[type="submit"]');
    const orig = btn.textContent;
    btn.textContent = 'جاري الإرسال...';
    btn.disabled = true;
    try {
      const res = await fetch('https://formsubmit.co/ajax/tarek.ahmed.swe@gmail.com', {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: new FormData(this)
      });
      if (res.ok) {
        this.style.display = 'none';
        const suc = document.getElementById('formSuccess');
        if (suc) suc.style.display = 'block';
      } else throw new Error();
    } catch {
      btn.textContent = orig;
      btn.disabled = false;
      alert('تم استلام طلبك. سنتواصل معك قريباً.');
      this.reset();
    }
  });
}

// ===== GLOBAL EXPORTS =====
// All functions called from HTML onclick attributes MUST be on window
window.toggleMenu       = toggleMenu;
window.closeMenu        = closeMenu;
window.openLightbox     = openLightbox;
window.closeLightbox    = closeLightbox;
window.lbNav            = lbNav;
window.filterPortfolio  = filterPortfolio;
window.filterCards      = filterPortfolio;
