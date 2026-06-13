/**
 * ========================================================================
 * PREMIUM PORTFOLIO INTERACTIVE CONTROLLER (SINGLE-PAGE ENGINE)
 * Author: Sudharsanan P
 * Description: Pure ES6 controller coordinating theme toggling, loading,
 *              scroll-reveals, stats counting, skills bar progression,
 *              project filters, and contact form validation.
 * ========================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initPageLoader();
  initMobileMenu();
  initBackToTop();
  initScrollRevealObserver();
  initSkillProgressObserver();
  initStatsCounterObserver();
  initScrollSpy();
  initProjectFilters();
  initContactFormValidation();
});

/**
 * 1. THEME TOGGLE CONTROLLER
 * Detects user preference, sets data attribute, and preserves preferences.
 */
function initThemeToggle() {
  const toggleBtn = document.getElementById('themeToggle');
  if (!toggleBtn) return;

  const currentTheme = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-theme', currentTheme);
  toggleBtn.setAttribute('aria-pressed', currentTheme === 'dark' ? 'true' : 'false');

  toggleBtn.addEventListener('click', () => {
    const activeTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = activeTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    toggleBtn.setAttribute('aria-pressed', newTheme === 'dark' ? 'true' : 'false');
  });
}

/**
 * 2. PAGE LOADER INITIALIZATION
 * Fades out loading screen after all assets load.
 */
function initPageLoader() {
  const loader = document.getElementById('pageLoader');
  if (!loader) return;
  
  window.addEventListener('load', () => {
    loader.classList.add('fade-out');
  });
  
  // Safeguard: Force remove loader if loading takes too long
  setTimeout(() => {
    if (!loader.classList.contains('fade-out')) {
      loader.classList.add('fade-out');
    }
  }, 2500);
}

/**
 * 3. ACCESSIBLE MOBILE MENU DRAWER
 * Coordinates menu toggle state, button sync, and keyboard escape hooks.
 */
function initMobileMenu() {
  const toggleBtn = document.getElementById('menuToggle');
  const navContainer = document.getElementById('mainNav');
  
  if (!toggleBtn || !navContainer) return;
  
  const navLinks = navContainer.querySelectorAll('.nav-link');
  
  const toggleMenu = (isOpen) => {
    const currentState = toggleBtn.getAttribute('aria-expanded') === 'true';
    const nextState = typeof isOpen === 'boolean' ? isOpen : !currentState;
    
    toggleBtn.setAttribute('aria-expanded', nextState.toString());
    
    if (nextState) {
      navContainer.classList.add('active');
      document.body.style.overflow = 'hidden';
      setTimeout(() => {
        if (navLinks.length > 0) navLinks[0].focus();
      }, 150);
    } else {
      navContainer.classList.remove('active');
      document.body.style.overflow = '';
    }
  };
  
  toggleBtn.addEventListener('click', () => toggleMenu());
  
  navLinks.forEach(link => {
    link.addEventListener('click', () => toggleMenu(false));
  });
  
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navContainer.classList.contains('active')) {
      toggleMenu(false);
      toggleBtn.focus();
    }
  });
  
  // Trap Focus inside mobile nav drawer when active
  navContainer.addEventListener('keydown', (e) => {
    if (!navContainer.classList.contains('active')) return;
    const focusables = Array.from(
      navContainer.querySelectorAll('a[href], button, input, [tabindex="0"]')
    ).filter(el => el.getAttribute('tabindex') !== '-1');
    
    const firstEl = focusables[0];
    const lastEl = focusables[focusables.length - 1];
    
    if (e.key === 'Tab' && e.shiftKey) {
      if (document.activeElement === firstEl) {
        lastEl.focus();
        e.preventDefault();
      }
    } else if (e.key === 'Tab' && !e.shiftKey) {
      if (document.activeElement === lastEl) {
        firstEl.focus();
        e.preventDefault();
      }
    }
  });
}

/**
 * 4. BACK TO TOP BUTTON
 * Shows back-to-top arrow on scroll and triggers soft jump to page start.
 */
function initBackToTop() {
  const btn = document.getElementById('backToTop');
  if (!btn) return;
  
  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  });
  
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const skipLink = document.querySelector('.skip-link');
    if (skipLink) skipLink.focus();
  });
}

/**
 * 5. AOS-STYLE SCROLL REVEAL OBSERVER
 * Uses Intersection Observer to add .revealed class when element enters viewport.
 */
function initScrollRevealObserver() {
  const revealElements = document.querySelectorAll('.reveal-element');
  if (revealElements.length === 0) return;
  
  const observerOptions = {
    root: null,
    threshold: 0.1,
    rootMargin: '0px 0px -40px 0px'
  };
  
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);
  
  revealElements.forEach(el => revealObserver.observe(el));
}

/**
 * 6. VIEWPORT-TRIGGERED SKILL PROGRESS BARS
 * Animates skill progress width indicators once they scroll into perspective.
 */
function initSkillProgressObserver() {
  const skillBars = document.querySelectorAll('.progress-bar');
  if (skillBars.length === 0) return;
  
  const barObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const bar = entry.target;
        const targetPercent = bar.getAttribute('data-progress') || '0%';
        bar.style.width = targetPercent;
        observer.unobserve(bar);
      }
    });
  }, { threshold: 0.1 });
  
  skillBars.forEach(bar => barObserver.observe(bar));
}

/**
 * 7. VIEWPORT-TRIGGERED STATISTICS COUNTER
 * Animates stats numerical totals inside the Hero dashboard upon reveal.
 */
function initStatsCounterObserver() {
  const counters = document.querySelectorAll('.stat-number');
  if (counters.length === 0) return;
  
  const counterObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const counter = entry.target;
        const targetValue = parseInt(counter.getAttribute('data-target') || '0', 10);
        const suffix = counter.getAttribute('data-suffix') || '';
        const isAIClubLeader = counter.parentElement.getAttribute('aria-label') && counter.parentElement.getAttribute('aria-label').includes('student organization');
        const duration = 2000;
        const startTime = performance.now();
        
        const updateCount = (currentTime) => {
          const elapsedTime = currentTime - startTime;
          const progress = Math.min(elapsedTime / duration, 1);
          const easedProgress = progress * (2 - progress); // Out-quad easing
          const currentCount = Math.floor(easedProgress * targetValue);
          
          if (isAIClubLeader && progress >= 1) {
            counter.textContent = "AI Lead";
          } else {
            counter.textContent = currentCount + suffix;
          }
          
          if (progress < 1) {
            requestAnimationFrame(updateCount);
          } else {
            if (isAIClubLeader) {
              counter.textContent = "AI Lead";
            } else {
              counter.textContent = targetValue + suffix;
            }
          }
        };
        
        requestAnimationFrame(updateCount);
        observer.unobserve(counter);
      }
    });
  }, { threshold: 0.1 });
  
  counters.forEach(counter => counterObserver.observe(counter));
}

/**
 * 8. SINGLE-PAGE SCROLL SPY
 * Highlights navbar anchor links based on current viewport scroll section.
 */
function initScrollSpy() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  if (sections.length === 0 || navLinks.length === 0) return;
  
  const spyObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const currentId = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          const href = link.getAttribute('href');
          if (href === `#${currentId}`) {
            link.classList.add('active');
            link.setAttribute('aria-current', 'location');
          } else {
            link.classList.remove('active');
            link.removeAttribute('aria-current');
          }
        });
      }
    });
  }, {
    root: null,
    threshold: 0.2,
    rootMargin: '-80px 0px -30% 0px'
  });
  
  sections.forEach(sec => spyObserver.observe(sec));
}

/**
 * 9. DYNAMIC PROJECT FILTERS
 * Coordinates visual category filtering of project showcase items.
 */
function initProjectFilters() {
  const tabs = document.querySelectorAll('.filter-tab');
  const cards = document.querySelectorAll('.project-card');
  
  if (tabs.length === 0 || cards.length === 0) return;
  
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      
      const filterValue = tab.getAttribute('data-filter');
      
      cards.forEach(card => {
        const cardCategory = card.getAttribute('data-category');
        
        if (filterValue === 'all') {
          card.classList.remove('hidden');
          // Small transition delay reset for visual aesthetics
          card.style.opacity = '1';
          card.style.transform = 'translateY(0)';
        } else if (cardCategory === filterValue) {
          card.classList.remove('hidden');
          card.style.opacity = '1';
          card.style.transform = 'translateY(0)';
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });
}

/**
 * 10. FORM VALIDATOR & FEEDBACK REGION
 * Checks contact form input, handles validation visual indicators and screen readers.
 */
function initContactFormValidation() {
  const form = document.getElementById('contactForm');
  if (!form) return;
  
  const fields = {
    name: {
      input: document.getElementById('name'),
      error: document.getElementById('nameError'),
      validate: (val) => val.trim().length >= 2,
      msg: 'Name must be at least 2 characters long.'
    },
    email: {
      input: document.getElementById('email'),
      error: document.getElementById('emailError'),
      validate: (val) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(val.trim());
      },
      msg: 'Please enter a valid email address.'
    },
    subject: {
      input: document.getElementById('subject'),
      error: document.getElementById('subjectError'),
      validate: (val) => val.trim().length >= 3,
      msg: 'Subject must be at least 3 characters long.'
    },
    message: {
      input: document.getElementById('message'),
      error: document.getElementById('messageError'),
      validate: (val) => val.trim().length >= 10,
      msg: 'Message must be at least 10 characters long.'
    }
  };
  
  const checkField = (fieldKey, forceShowError = false) => {
    const field = fields[fieldKey];
    const isValid = field.validate(field.input.value);
    
    if (isValid) {
      field.input.setAttribute('aria-invalid', 'false');
      field.error.textContent = '';
      field.error.style.opacity = '0';
    } else if (forceShowError) {
      field.input.setAttribute('aria-invalid', 'true');
      field.error.textContent = field.msg;
      field.error.style.opacity = '1';
    }
    return isValid;
  };
  
  Object.keys(fields).forEach(key => {
    const field = fields[key];
    field.input.addEventListener('input', () => {
      if (field.input.getAttribute('aria-invalid') === 'true') {
        checkField(key);
      }
    });
    
    field.input.addEventListener('blur', () => {
      checkField(key, true);
    });
  });
  
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    let isFormValid = true;
    let firstInvalidInput = null;
    
    Object.keys(fields).forEach(key => {
      const isValid = checkField(key, true);
      if (!isValid) {
        isFormValid = false;
        if (!firstInvalidInput) firstInvalidInput = fields[key].input;
      }
    });
    
    const existingBanner = form.querySelector('.form-banner');
    if (existingBanner) existingBanner.remove();
    
    const banner = document.createElement('div');
    banner.className = 'form-banner';
    banner.setAttribute('role', 'alert');
    
    if (isFormValid) {
      banner.classList.add('form-banner-success');
      banner.innerHTML = `
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
        <span>Thank you! Your message has been sent successfully.</span>
      `;
      form.prepend(banner);
      form.reset();
      
      Object.keys(fields).forEach(key => {
        fields[key].input.removeAttribute('aria-invalid');
        fields[key].error.textContent = '';
        fields[key].error.style.opacity = '0';
      });
      
      banner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } else {
      banner.classList.add('form-banner-error');
      banner.innerHTML = `
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="8" x2="12" y2="12"></line>
          <line x1="12" y1="16" x2="12.01" y2="16"></line>
        </svg>
        <span>Please correct the highlighted inputs before sending.</span>
      `;
      form.prepend(banner);
      if (firstInvalidInput) firstInvalidInput.focus();
    }
  });
}
