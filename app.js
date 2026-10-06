/**
 * FORMA ARCHITECTS & DEVELOPMENTS - JAVASCRIPT ENGINE
 * Micro-interactions, Transitions, Sliders, Audio FX & Financial Simulators
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Lucide Icons
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // --------------------------------------------------------------------------
  // 2. CUSTOM DYNAMIC CURSOR
  // --------------------------------------------------------------------------
  const cursorDot = document.getElementById('cursorDot');
  const cursorOutline = document.getElementById('cursorOutline');
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let outlineX = mouseX;
  let outlineY = mouseY;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (cursorDot) {
      cursorDot.style.left = `${mouseX}px`;
      cursorDot.style.top = `${mouseY}px`;
    }
  });

  // Smooth trailing loop for outer circle
  function renderCursor() {
    outlineX += (mouseX - outlineX) * 0.15;
    outlineY += (mouseY - outlineY) * 0.15;
    if (cursorOutline) {
      cursorOutline.style.left = `${outlineX}px`;
      cursorOutline.style.top = `${outlineY}px`;
    }
    requestAnimationFrame(renderCursor);
  }
  requestAnimationFrame(renderCursor);

  // Hover states for links and buttons
  const interactiveElements = document.querySelectorAll('a, button, input[type="range"], .project-card, .dev-item, .strategy-btn');
  interactiveElements.forEach((el) => {
    el.addEventListener('mouseenter', () => {
      document.body.classList.add('cursor-hover');
      playHapticTick(800, 0.02);
    });
    el.addEventListener('mouseleave', () => {
      document.body.classList.remove('cursor-hover');
    });
  });

  const projectCards = document.querySelectorAll('.project-card');
  projectCards.forEach((card) => {
    card.addEventListener('mouseenter', () => document.body.classList.add('cursor-view'));
    card.addEventListener('mouseleave', () => document.body.classList.remove('cursor-view'));
  });

  // --------------------------------------------------------------------------
  // 3. SYNTHETIC HAPTIC AUDIO FX (Web Audio API)
  // --------------------------------------------------------------------------
  let audioEnabled = false;
  let audioCtx = null;
  const soundToggleBtn = document.getElementById('soundToggleBtn');

  function initAudioContext() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
  }

  function playHapticTick(freq = 600, duration = 0.03) {
    if (!audioEnabled || !audioCtx) return;
    try {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) {
      // Audio context policy
    }
  }

  if (soundToggleBtn) {
    soundToggleBtn.addEventListener('click', () => {
      initAudioContext();
      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      audioEnabled = !audioEnabled;
      soundToggleBtn.classList.toggle('active', audioEnabled);
      const iconOn = soundToggleBtn.querySelector('.icon-sound-on');
      const iconOff = soundToggleBtn.querySelector('.icon-sound-off');
      if (iconOn && iconOff) {
        iconOn.classList.toggle('hidden', !audioEnabled);
        iconOff.classList.toggle('hidden', audioEnabled);
      }
      if (audioEnabled) {
        playHapticTick(900, 0.05);
      }
    });
  }

  // --------------------------------------------------------------------------
  // 4. SCROLL PROGRESS BAR & HEADER MORPH
  // --------------------------------------------------------------------------
  const progressBar = document.getElementById('progressBar');
  const headerMain = document.querySelector('.header-main');

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = (scrollTop / (docHeight || 1)) * 100;
    if (progressBar) {
      progressBar.style.width = `${progress}%`;
    }

    if (headerMain) {
      if (scrollTop > 60) {
        headerMain.classList.add('scrolled');
      } else {
        headerMain.classList.remove('scrolled');
      }
    }
  });

  // --------------------------------------------------------------------------
  // 5. HERO SLIDER LOGIC
  // --------------------------------------------------------------------------
  const slides = document.querySelectorAll('.hero-slide');
  const slideNumDisplay = document.getElementById('currentSlideNum');
  const prevBtn = document.getElementById('prevSlideBtn');
  const nextBtn = document.getElementById('nextSlideBtn');
  let currentSlide = 0;
  let slideInterval = null;

  function showSlide(index) {
    slides.forEach((s, idx) => {
      s.classList.toggle('active', idx === index);
    });
    if (slideNumDisplay) {
      slideNumDisplay.textContent = `0${index + 1}`;
    }
    currentSlide = index;
    playHapticTick(400, 0.04);
  }

  function nextSlide() {
    let nextIndex = (currentSlide + 1) % slides.length;
    showSlide(nextIndex);
  }

  function prevSlide() {
    let prevIndex = (currentSlide - 1 + slides.length) % slides.length;
    showSlide(prevIndex);
  }

  if (nextBtn) nextBtn.addEventListener('click', () => { nextSlide(); resetAutoplay(); });
  if (prevBtn) prevBtn.addEventListener('click', () => { prevSlide(); resetAutoplay(); });

  function resetAutoplay() {
    clearInterval(slideInterval);
    slideInterval = setInterval(nextSlide, 7000);
  }
  resetAutoplay();

  // GSAP Hero Entrance Animations
  if (window.gsap) {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.to('.hero-eyebrow', { opacity: 1, y: 0, duration: 1, delay: 0.2 })
      .to('.hero-title', { opacity: 1, y: 0, duration: 1.2 }, '-=0.7')
      .to('.hero-subtitle', { opacity: 1, y: 0, duration: 1 }, '-=0.8')
      .to('.hero-cta', { opacity: 1, y: 0, duration: 0.8 }, '-=0.7');
  }

  // --------------------------------------------------------------------------
  // 6. SELECTED WORK FILTERING & PROJECT MODAL
  // --------------------------------------------------------------------------
  const filterBtns = document.querySelectorAll('.filter-btn');
  const allProjects = document.querySelectorAll('.project-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.getAttribute('data-filter');

      allProjects.forEach((proj) => {
        const category = proj.getAttribute('data-category');
        if (filter === 'all' || category === filter) {
          proj.style.display = 'flex';
          proj.style.opacity = '0';
          setTimeout(() => {
            proj.style.transition = 'opacity 0.4s ease';
            proj.style.opacity = '1';
          }, 50);
        } else {
          proj.style.display = 'none';
        }
      });
      playHapticTick(750, 0.03);
    });
  });

  // Project Modal Data
  const projectDatabase = {
    '1': {
      title: 'PRIVATE RESIDENCE LOMAS',
      location: '2024 / CIUDAD DE MÉXICO',
      area: '1,250 m² de Construcción',
      year: 'Completado • Privado',
      desc: 'Una residencia monolítica construida con concreto aparente pigmentado en tonos grafito, muros de cristal templado y voladizos de más de 8 metros que enmarcan la cañada natural.',
      img: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop'
    },
    '2': {
      title: 'URBAN HOUSE SAN PEDRO',
      location: '2023 / MONTERREY, MÉXICO',
      area: '840 m² de Terreno y Obra',
      year: 'Entregado • Residencial',
      desc: 'Diseño geométrico que protege la privacidad interior mediante celosías de madera carbonizada y piedra caliza regional, incorporando un patio central con espejo de agua.',
      img: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=1200&auto=format&fit=crop'
    },
    '3': {
      title: 'CULTURAL SPACE & SPA TULUM',
      location: '2024 / RIVIERA MAYA, MÉXICO',
      area: '3,400 m² Masterplan',
      year: 'En Operación • Luxury Resort',
      desc: 'Pabellón escultórico orgánico que respeta el 80% de la selva nativa, integrando cenotes naturales con arquitectura paramétrica y concreto blanco de alta resistencia.',
      img: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=1200&auto=format&fit=crop'
    }
  };

  const projectModal = document.getElementById('projectModal');
  const modalImg = document.getElementById('modalImg');
  const modalTitle = document.getElementById('modalTitle');
  const modalLocation = document.getElementById('modalLocation');
  const modalDesc = document.getElementById('modalDesc');
  const modalArea = document.getElementById('modalArea');
  const modalYear = document.getElementById('modalYear');

  allProjects.forEach((card) => {
    card.addEventListener('click', () => {
      const id = card.getAttribute('data-project-id');
      const data = projectDatabase[id];
      if (data && projectModal) {
        modalImg.src = data.img;
        modalTitle.textContent = data.title;
        modalLocation.textContent = data.location;
        modalDesc.textContent = data.desc;
        modalArea.textContent = data.area;
        modalYear.textContent = data.year;
        projectModal.classList.add('open');
        playHapticTick(500, 0.05);
      }
    });
  });

  window.closeProjectModal = function() {
    if (projectModal) {
      projectModal.classList.remove('open');
      playHapticTick(300, 0.03);
    }
  };

  if (projectModal) {
    projectModal.addEventListener('click', (e) => {
      if (e.target === projectModal) {
        closeProjectModal();
      }
    });
  }

  // --------------------------------------------------------------------------
  // 7. INTERACTIVE DEVELOPMENTS EXPLORER
  // --------------------------------------------------------------------------
  const devItems = document.querySelectorAll('.dev-item');
  const devPreviewImg = document.getElementById('devPreviewImg');
  const devPreviewTitle = document.getElementById('devPreviewTitle');
  const devPreviewType = document.getElementById('devPreviewType');
  const devPreviewPrice = document.getElementById('devPreviewPrice');
  const devPreviewRoi = document.getElementById('devPreviewRoi');
  const devPreviewSpecs = document.getElementById('devPreviewSpecs');

  devItems.forEach((item) => {
    item.addEventListener('mouseenter', () => activateDevItem(item));
    item.addEventListener('click', () => activateDevItem(item));
  });

  function activateDevItem(item) {
    devItems.forEach((i) => i.classList.remove('active', 'border-white/20', 'bg-neutral-900/60'));
    item.classList.add('active', 'border-white/20', 'bg-neutral-900/60');

    if (devPreviewImg) devPreviewImg.src = item.getAttribute('data-image');
    if (devPreviewTitle) devPreviewTitle.textContent = item.getAttribute('data-title');
    if (devPreviewType) devPreviewType.textContent = item.getAttribute('data-type');
    if (devPreviewPrice) devPreviewPrice.textContent = item.getAttribute('data-price');
    if (devPreviewRoi) devPreviewRoi.textContent = item.getAttribute('data-roi');
    if (devPreviewSpecs) devPreviewSpecs.textContent = item.getAttribute('data-specs');
    
    playHapticTick(650, 0.02);
  }

  window.openBrochureModal = function() {
    const contactSection = document.getElementById('contacto');
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // --------------------------------------------------------------------------
  // 8. REAL ESTATE ROI & FINANCIAL SIMULATOR
  // --------------------------------------------------------------------------
  const investmentRange = document.getElementById('investmentRange');
  const timeRange = document.getElementById('timeRange');
  const strategyBtns = document.querySelectorAll('.strategy-btn');
  const investmentDisplay = document.getElementById('investmentDisplay');
  const timeDisplay = document.getElementById('timeDisplay');
  const totalReturnDisplay = document.getElementById('totalReturnDisplay');
  const capitalGainDisplay = document.getElementById('capitalGainDisplay');
  const rentalIncomeDisplay = document.getElementById('rentalIncomeDisplay');
  const roiPercentageDisplay = document.getElementById('roiPercentageDisplay');

  let currentStrategyRate = 0.135; // 13.5%

  function formatUSD(num) {
    return '$' + Math.round(num).toLocaleString('en-US') + ' USD';
  }

  function updateCalculator() {
    if (!investmentRange || !timeRange) return;
    const principal = parseFloat(investmentRange.value);
    const years = parseInt(timeRange.value);

    // Annual capital appreciation: approx 8.5%
    const appreciationRate = 0.085;
    const capitalGain = principal * Math.pow(1 + appreciationRate, years) - principal;

    // Rental cash flow:
    const annualRentalYield = principal * (currentStrategyRate - 0.04); // Net rental yield
    const totalRentalIncome = annualRentalYield * years;

    const finalValue = principal + capitalGain + totalRentalIncome;
    const totalRoiPct = ((finalValue - principal) / principal) * 100;

    if (investmentDisplay) investmentDisplay.textContent = formatUSD(principal);
    if (timeDisplay) timeDisplay.textContent = `${years} ${years === 1 ? 'Año' : 'Años'}`;
    if (totalReturnDisplay) totalReturnDisplay.textContent = formatUSD(finalValue);
    if (capitalGainDisplay) capitalGainDisplay.textContent = `+${formatUSD(capitalGain)}`;
    if (rentalIncomeDisplay) rentalIncomeDisplay.textContent = `+${formatUSD(totalRentalIncome)}`;
    if (roiPercentageDisplay) roiPercentageDisplay.textContent = `+${totalRoiPct.toFixed(1)}%`;
  }

  if (investmentRange) {
    investmentRange.addEventListener('input', () => {
      updateCalculator();
      playHapticTick(500 + (investmentRange.value / 10000), 0.015);
    });
  }

  if (timeRange) {
    timeRange.addEventListener('input', () => {
      updateCalculator();
      playHapticTick(600 + (timeRange.value * 40), 0.02);
    });
  }

  strategyBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      strategyBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentStrategyRate = parseFloat(btn.getAttribute('data-rate'));
      updateCalculator();
      playHapticTick(700, 0.03);
    });
  });

  // Initial calculate
  updateCalculator();

  // --------------------------------------------------------------------------
  // 9. MOBILE MENU DRAWER
  // --------------------------------------------------------------------------
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const drawerLinks = document.querySelectorAll('.drawer-link');

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = mobileMenuBtn.classList.toggle('open');
      mobileDrawer.classList.toggle('open', isOpen);
    });

    drawerLinks.forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenuBtn.classList.remove('open');
        mobileDrawer.classList.remove('open');
      });
    });
  }

  // --------------------------------------------------------------------------
  // 10. METRICS COUNT-UP ANIMATION ON SCROLL
  // --------------------------------------------------------------------------
  const counterElements = document.querySelectorAll('.count-up');
  let countersAnimated = false;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !countersAnimated) {
        countersAnimated = true;
        counterElements.forEach((el) => {
          const target = parseInt(el.getAttribute('data-target'));
          let count = 0;
          const duration = 2000;
          const stepTime = 30;
          const steps = duration / stepTime;
          const increment = target / steps;

          const timer = setInterval(() => {
            count += increment;
            if (count >= target) {
              count = target;
              clearInterval(timer);
            }
            if (el.textContent.includes('$')) {
              el.textContent = `+$${Math.round(count)}M`;
            } else if (el.textContent.includes('%')) {
              el.textContent = `${Math.round(count)}%`;
            } else if (el.textContent.includes('k')) {
              el.textContent = `${Math.round(count)}k`;
            } else {
              el.textContent = `${Math.round(count)}+`;
            }
          }, stepTime);
        });
      }
    });
  }, { threshold: 0.3 });

  const statsSection = document.getElementById('filosofia');
  if (statsSection) {
    observer.observe(statsSection);
  }

  // --------------------------------------------------------------------------
  // 11. CONTACT FORM HANDLER
  // --------------------------------------------------------------------------
  window.handleFormSubmit = function(e) {
    e.preventDefault();
    const submitBtn = document.getElementById('submitBtn');
    const alertBox = document.getElementById('formSuccessAlert');

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `
        <span class="inline-block animate-spin mr-2">⟳</span>
        <span>PROCESANDO SOLICITUD...</span>
      `;
    }

    setTimeout(() => {
      if (submitBtn) {
        submitBtn.innerHTML = `<span>SOLICITUD ENVIADA CON ÉXITO</span>`;
        submitBtn.classList.add('bg-emerald-600', 'text-white');
      }
      if (alertBox) {
        alertBox.classList.remove('hidden');
      }
      playHapticTick(900, 0.1);
    }, 1200);
  };

});
