import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

/**
 * Split text helper for premium staggered animations
 * Wraps each character in a span with inline block styling
 */
export function splitTextIntoChars(selector) {
  const elements = document.querySelectorAll(selector);
  elements.forEach(element => {
    const text = element.textContent.trim();
    element.innerHTML = '';
    
    // Split into words, then characters to preserve spacing properly
    const words = text.split(' ');
    words.forEach((word, wordIndex) => {
      const wordSpan = document.createElement('span');
      wordSpan.style.display = 'inline-block';
      wordSpan.style.whiteSpace = 'nowrap';
      
      word.split('').forEach(char => {
        const charSpan = document.createElement('span');
        charSpan.textContent = char;
        charSpan.style.display = 'inline-block';
        charSpan.classList.add('char');
        wordSpan.appendChild(charSpan);
      });
      
      element.appendChild(wordSpan);
      
      // Add space between words (except the last one)
      if (wordIndex < words.length - 1) {
        const spaceNode = document.createTextNode('\u00A0');
        element.appendChild(spaceNode);
      }
    });
  });
}

/**
 * Initializes count-up preloader and curtain opening timeline
 */
export function initPreloader(onCompleteCallback) {
  const preloader = document.getElementById('preloader');
  const percentageText = document.getElementById('preloader-percentage');
  const progressBar = document.getElementById('preloader-progress');
  
  if (!preloader || !percentageText || !progressBar) return;
  
  // Custom loader count object
  const countObj = { value: 0 };
  
  const tl = gsap.timeline({
    onComplete: () => {
      preloader.classList.add('finished');
      // Hide completely after curtain transition
      setTimeout(() => {
        preloader.style.display = 'none';
        if (onCompleteCallback) onCompleteCallback();
      }, 1200);
    }
  });

  // 1. Progress count-up
  tl.to(countObj, {
    value: 100,
    duration: 2.8,
    ease: "power2.out",
    onUpdate: () => {
      const current = Math.floor(countObj.value);
      percentageText.textContent = current < 10 ? `0${current}` : current;
      progressBar.style.width = `${current}%`;
    }
  });

  // 2. Fade out inner elements
  tl.to('.preloader-content', {
    opacity: 0,
    y: -30,
    duration: 0.5,
    ease: "power3.inOut"
  });

  // 3. Slide curtains apart
  tl.to('.preloader-bg-left', {
    xPercent: -100,
    duration: 1.1,
    ease: "power4.inOut"
  }, "-=0.2");
  
  tl.to('.preloader-bg-right', {
    xPercent: 100,
    duration: 1.1,
    ease: "power4.inOut"
  }, "<"); // Starts at the same time as left curtain
}

/**
 * Hero Entry Animation
 * Triggered after the preloader finishes
 */
export function animateHeroEntry() {
  // Split titles first
  splitTextIntoChars('.hero-title');

  const tl = gsap.timeline();

  // Reveal Header
  tl.fromTo('.header', 
    { y: -30, opacity: 0 }, 
    { y: 0, opacity: 1, duration: 1, ease: "power3.out" }
  );

  // Stagger reveal hero subtitle
  tl.fromTo('.hero-subtitle', 
    { yPercent: 100, opacity: 0 }, 
    { yPercent: 0, opacity: 1, duration: 0.8, ease: "power3.out" },
    "-=0.6"
  );

  // Premium 3D flip-up character rise with deep blur-in snap focus (WOW Factor)
  tl.fromTo('.hero-title .char', 
    { 
      rotateX: -90, 
      y: 35, 
      opacity: 0, 
      filter: "blur(12px)", 
      scale: 0.85 
    },
    { 
      rotateX: 0, 
      y: 0, 
      opacity: 1, 
      filter: "blur(0px)", 
      scale: 1, 
      duration: 1.15, 
      stagger: 0.035, 
      ease: "back.out(1.6)" 
    },
    "-=0.55"
  );

  // Reveal description text
  tl.fromTo('.hero-description', 
    { y: 30, opacity: 0 }, 
    { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" },
    "-=0.4"
  );

  // Reveal CTA buttons
  tl.fromTo('.hero-cta-group .btn', 
    { y: 20, opacity: 0 }, 
    { y: 0, opacity: 1, duration: 0.8, stagger: 0.15, ease: "power3.out" },
    "-=0.5"
  );

  // Slide and scale in the interactive art card
  tl.fromTo('#hero-interactive-card .art-card-inner', 
    { scale: 0.9, rotateY: 15, rotateX: 10, opacity: 0 },
    { scale: 1, rotateY: 0, rotateX: 0, opacity: 1, duration: 1.4, ease: "power4.out" },
    "-=1"
  );
  
  // Floating background glow pulsing
  gsap.to('.hero-bg-glow', {
    scale: 1.1,
    opacity: 0.7,
    duration: 4,
    repeat: -1,
    yoyo: true,
    ease: "sine.inOut"
  });
}

/**
 * Scroll Triggered Animations for sections
 */
export function initScrollAnimations() {
  // Split section titles
  splitTextIntoChars('.section-title');

  // Disable reveal triggers on desktop to prevent conflicts with pinned scrollytelling
  if (window.innerWidth > 1024) return;

  const sections = document.querySelectorAll('section');
  sections.forEach(section => {
    const title = section.querySelector('.section-title');
    const subtitle = section.querySelector('.section-tag');
    const divider = section.querySelector('.section-divider');
    
    if (title) {
      const scrollTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 75%",
          toggleActions: "play none none none"
        }
      });

      if (subtitle) {
        scrollTl.fromTo(subtitle, 
          { y: 15, opacity: 0 }, 
          { y: 0, opacity: 1, duration: 0.6, ease: "power2.out" }
        );
      }

      scrollTl.fromTo(title.querySelectorAll('.char'), 
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, stagger: 0.02, ease: "power3.out" },
        "-=0.4"
      );

      if (divider) {
        scrollTl.fromTo(divider, 
          { scaleX: 0 }, 
          { scaleX: 1, duration: 0.6, ease: "power2.out" },
          "-=0.3"
        );
      }
    }
  });

  // Curated gallery items scroll reveal stagger
  gsap.fromTo('.gallery-item', 
    { y: 80, opacity: 0 },
    { 
      y: 0, 
      opacity: 1, 
      duration: 1, 
      stagger: 0.2, 
      ease: "power3.out",
      scrollTrigger: {
        trigger: '.curated-collection',
        start: "top 70%"
      }
    }
  );

  // Story text splitting timeline
  const storyTl = gsap.timeline({
    scrollTrigger: {
      trigger: '.story-left',
      start: "top 65%"
    }
  });

  storyTl.fromTo('.story-section .section-tag', 
    { y: 15, opacity: 0 }, 
    { y: 0, opacity: 1, duration: 0.6, ease: "power2.out" }
  );

  storyTl.fromTo('.story-section .section-title .char', 
    { y: 30, opacity: 0 }, 
    { y: 0, opacity: 1, duration: 0.6, stagger: 0.02, ease: "power3.out" },
    "-=0.4"
  );

  storyTl.fromTo('.story-body', 
    { y: 25, opacity: 0 }, 
    { y: 0, opacity: 1, duration: 0.8, stagger: 0.2, ease: "power3.out" },
    "-=0.3"
  );

  storyTl.fromTo('.signature-box', 
    { y: 15, opacity: 0 }, 
    { y: 0, opacity: 1, duration: 0.6, ease: "power2.out" },
    "-=0.3"
  );
}
