// ===== STATIC IMAGE FALLBACK HANDLER FOR GITHUB PAGES =====
function setupImageFallbacks() {
  const coverGradients = [
    'linear-gradient(135deg, #3b0764, #7c3aed)',
    'linear-gradient(135deg, #1e1b4b, #4338ca)',
    'linear-gradient(135deg, #0c4a6e, #0284c7)',
    'linear-gradient(135deg, #4a1942, #9333ea)',
    'linear-gradient(135deg, #1c1917, #78350f)',
    'linear-gradient(135deg, #0f172a, #1e40af)',
    'linear-gradient(135deg, #14532d, #16a34a)',
    'linear-gradient(135deg, #450a0a, #dc2626)',
    'linear-gradient(135deg, #1a0533, #6d28d9)',
    'linear-gradient(135deg, #0f1923, #0891b2)',
  ];

  document.querySelectorAll('.book-cover.has-img img').forEach((img, idx) => {
    const originalSrc = img.getAttribute('src');
    const altText = img.getAttribute('alt') || '';
    const gradient = coverGradients[idx % coverGradients.length];

    // Build list of fallback sources (pure static & public CDN proxy)
    const altSources = [];

    if (originalSrc.includes('gr-assets.com')) {
      // 1. Free public CDN proxy (works 100% on GitHub Pages)
      altSources.push(`https://images.weserv.nl/?url=${encodeURIComponent(originalSrc)}`);
      // 2. Direct uncropped Goodreads URL
      altSources.push(originalSrc.replace(/\._SX\d+_\./, '.'));
    }

    let altIdx = 0;

    const showFallback = () => {
      if (img.dataset.errorHandled) return;
      img.dataset.errorHandled = 'true';
      const cover = img.parentElement;
      img.style.display = 'none';
      cover.classList.remove('has-img');
      cover.classList.add('no-img-default');
      cover.style.background = gradient;

      // Show existing hidden default-cover-text if present
      const existingText = cover.querySelector('.default-cover-text');
      if (existingText) {
        existingText.style.display = 'flex';
      } else {
        // Create new one dynamically
        const textDiv = document.createElement('div');
        textDiv.className = 'default-cover-text';
        textDiv.innerHTML = `<div class="book-icon">📖</div><span>${altText}</span>`;
        cover.appendChild(textDiv);
      }
    };

    const tryNextSource = () => {
      if (img.dataset.errorHandled) return;
      if (altIdx < altSources.length) {
        const nextSrc = altSources[altIdx++];
        const testImg = new Image();
        testImg.onload = () => {
          if (!img.dataset.errorHandled) {
            img.src = nextSrc;
            img.style.display = 'block';
          }
        };
        testImg.onerror = tryNextSource;
        testImg.src = nextSrc;
      } else {
        showFallback();
      }
    };

    // If image fails to load initially
    img.addEventListener('error', () => {
      tryNextSource();
    });

    // Check if already completed with error
    if (img.complete && img.naturalWidth === 0) {
      tryNextSource();
    }

    // Safety check after 3 seconds
    setTimeout(() => {
      if (!img.complete || img.naturalWidth === 0) {
        tryNextSource();
      }
    }, 3000);
  });
}

document.addEventListener('DOMContentLoaded', setupImageFallbacks);

// ===== PARTICLES =====
function createParticles() {
  const container = document.getElementById('particles');
  const colors = ['rgba(124,58,237,0.6)', 'rgba(167,139,250,0.4)', 'rgba(245,158,11,0.4)', 'rgba(196,181,253,0.3)'];
  for (let i = 0; i < 40; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 6 + 2;
    p.style.cssText = `
      width:${size}px; height:${size}px;
      left:${Math.random() * 100}%;
      background:${colors[Math.floor(Math.random() * colors.length)]};
      animation-duration:${Math.random() * 15 + 8}s;
      animation-delay:${Math.random() * 10}s;
      box-shadow:0 0 ${size * 2}px ${colors[Math.floor(Math.random() * colors.length)]};
    `;
    container.appendChild(p);
  }
}
createParticles();

// ===== NAVBAR SCROLL =====
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  if (window.scrollY > 50) navbar.classList.add('scrolled');
  else navbar.classList.remove('scrolled');
});

// ===== HAMBURGER =====
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');
if (hamburger) {
  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });
}

// Close nav on link click
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => navLinks.classList.remove('open'));
});

// ===== SMOOTH ACTIVE NAV =====
const sections = document.querySelectorAll('section[id]');
window.addEventListener('scroll', () => {
  const scrollY = window.scrollY + 120;
  sections.forEach(section => {
    const top = section.offsetTop;
    const height = section.offsetHeight;
    const id = section.getAttribute('id');
    const link = document.querySelector(`.nav-link[href="#${id}"]`);
    if (link) {
      if (scrollY >= top && scrollY < top + height) link.classList.add('active');
      else link.classList.remove('active');
    }
  });
});

// ===== COUNTER ANIMATION =====
function animateCounter(el) {
  const target = parseInt(el.dataset.target);
  const suffix = el.dataset.suffix || '';
  const duration = 2000;
  const start = performance.now();
  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(eased * target);
    el.textContent = current + suffix;
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

// ===== INTERSECTION OBSERVER =====
const observerOptions = { threshold: 0.15, rootMargin: '0px 0px -50px 0px' };

// AOS elements
const aosObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('visible'), i * 100);
    }
  });
}, observerOptions);
document.querySelectorAll('.aos-anim').forEach(el => aosObserver.observe(el));

// Stat cards
const statObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const card = entry.target;
      const num = card.querySelector('.stat-number');
      const bar = card.querySelector('.stat-fill');
      if (num && !card.dataset.counted) {
        card.dataset.counted = true;
        animateCounter(num);
        setTimeout(() => { if (bar) bar.classList.add('animated'); }, 300);
      }
    }
  });
}, { threshold: 0.3 });
document.querySelectorAll('.stat-card').forEach(card => statObserver.observe(card));

// Book cards animation
const bookObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }, (i % 4) * 100);
    }
  });
}, observerOptions);

document.querySelectorAll('.book-card').forEach(card => {
  card.style.opacity = '0';
  card.style.transform = 'translateY(30px)';
  card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
  bookObserver.observe(card);
});

// AI cards
const aiObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }, i * 120);
    }
  });
}, observerOptions);

document.querySelectorAll('.ai-card').forEach(card => {
  card.style.opacity = '0';
  card.style.transform = 'translateY(30px)';
  card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
  aiObserver.observe(card);
});

// ===== BOOK FILTER =====
const filterBtns = document.querySelectorAll('.filter-btn');
const bookCards = document.querySelectorAll('.book-card');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;
    bookCards.forEach(card => {
      if (filter === 'all' || card.dataset.type === filter) {
        card.classList.remove('hidden');
        setTimeout(() => {
          card.style.opacity = '1';
          card.style.transform = 'translateY(0) scale(1)';
        }, 50);
      } else {
        card.style.opacity = '0';
        card.style.transform = 'scale(0.9)';
        setTimeout(() => card.classList.add('hidden'), 350);
      }
    });
  });
});

// ===== HOVER GLOW on book cards =====
document.querySelectorAll('.book-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    card.style.background = `radial-gradient(circle at ${x}% ${y}%, rgba(124,58,237,0.12), rgba(255,255,255,0.04))`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.background = '';
  });
});

// ===== SCROLL REVEAL for hero elements =====
document.addEventListener('DOMContentLoaded', () => {
  const heroElements = document.querySelectorAll('.hero-badge, .hero-avatar, .hero-title, .hero-subtitle, .hero-location, .hero-actions');
  heroElements.forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    setTimeout(() => {
      el.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    }, 200 + i * 150);
  });
});

// ===== TIMELINE animation =====
const timelineObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateX(0)';
      }, i * 150);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.timeline-item').forEach((item, i) => {
  item.style.opacity = '0';
  item.style.transform = i % 2 === 0 ? 'translateX(-30px)' : 'translateX(30px)';
  item.style.transition = 'opacity 0.7s ease, transform 0.7s ease';
  timelineObserver.observe(item);
});

// ===== About cards animation =====
const aboutObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }, i * 150);
    }
  });
}, observerOptions);

document.querySelectorAll('.about-card').forEach(card => {
  card.style.opacity = '0';
  card.style.transform = 'translateY(40px)';
  card.style.transition = 'opacity 0.7s ease, transform 0.7s ease';
  aboutObserver.observe(card);
});

console.log('%c د. أحمد تركي Portfolio ', 'background:#7c3aed;color:#fff;font-size:16px;padding:8px 16px;border-radius:8px;');
console.log('%c مترجم وروائي مصري شغوف بالذكاء الاصطناعي ', 'color:#a78bfa;font-size:13px;');

