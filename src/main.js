import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { initPreloader, animateHeroEntry, initScrollAnimations } from './animations.js';

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

// Application State
const cart = [];
let activeStudioColor = '#db2777';
let activeStudioSize = 25;

// Selected Masters List (7 Masterpieces)
const paintingsList = [
  {
    name: 'Magnolia Symphony',
    meta: 'Acrylic on Canvas, 120 x 150cm (2026)',
    src: '/assets/painting1.png',
    originalPrice: 4800,
    printPrice: 250
  },
  {
    name: 'Gilded Blossoms',
    meta: 'Acrylic on Canvas, 100 x 120cm (2026)',
    src: '/assets/painting2.png',
    originalPrice: 3900,
    printPrice: 250
  },
  {
    name: 'Whispering Petals',
    meta: 'Acrylic on Canvas, 90 x 110cm (2026)',
    src: '/assets/painting3.png',
    originalPrice: 3200,
    printPrice: 250
  },
  {
    name: 'Rajasthani Goddess',
    meta: 'Acrylic on Linen Canvas, 100 x 130cm (2026)',
    src: '/assets/painting4.png',
    originalPrice: 5200,
    printPrice: 320
  },
  {
    name: 'Ember Introspection',
    meta: 'Acrylic & Mixed Media on Canvas, 60 x 60cm (2026)',
    src: '/assets/painting5.png',
    originalPrice: 2800,
    printPrice: 220
  },
  {
    name: 'Autumn Ember Walk',
    meta: 'Acrylic on Canvas, 90 x 120cm (2026)',
    src: '/assets/painting6.png',
    originalPrice: 3600,
    printPrice: 250
  },
  {
    name: 'Winter Reverie',
    meta: 'Acrylic on Canvas, 80 x 100cm (2026)',
    src: '/assets/painting7.png',
    originalPrice: 3400,
    printPrice: 250
  }
];

let activeExhibitionIdx = 0;

// Active Room Configurator State
let activeRoomPaint = {
  src: '/assets/painting4.png',
  name: 'Rajasthani Goddess',
  isOriginal: true,
  price: 5200,
  wallColor: '#181818',
  scale: 0.9,
  heightOffset: 0,
  roomImage: '/assets/bedroom.png',
  lighting: 'daylight'
};

// DOM Elements
const header = document.getElementById('header');
const customCursor = document.getElementById('custom-cursor');
const cursorRing = document.querySelector('.cursor-ring');
const cursorDot = document.querySelector('.cursor-dot');
const cartToggleBtn = document.getElementById('cart-toggle-btn');
const cartCloseBtn = document.getElementById('cart-close-btn');
const cartDrawer = document.getElementById('cart-drawer');
const cartOverlay = document.getElementById('cart-overlay');
const cartItemsContainer = document.getElementById('cart-items');
const cartBadge = document.getElementById('cart-badge');
const cartCount = document.getElementById('cart-count');
const cartSubtotal = document.getElementById('cart-subtotal');
const checkoutBtn = document.getElementById('checkout-btn');

// Mouse Coordinates for Custom Cursor
let mouseX = 0, mouseY = 0;
let ringX = 0, ringY = 0;
let dotX = 0, dotY = 0;

/* ==========================================================================
   1. LENIS SMOOTH MOMENTUM SCROLLING
   ========================================================================== */
let lenis;
function initSmoothScroll() {
  lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    smoothTouch: true,
    orientation: 'vertical'
  });

  lenis.on('scroll', ScrollTrigger.update);

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });

  gsap.ticker.lagSmoothing(0);
}

/* ==========================================================================
   2. INTERACTIVE LIQUID PAINT CANVAS (Background Flow)
   ========================================================================== */
function initLiquidPaintCanvas() {
  const canvas = document.getElementById('fluid-paint-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener('resize', () => {
    width = (canvas.width = window.innerWidth);
    height = (canvas.height = window.innerHeight);
  });

  const paintColors = ['#db2777', '#1d2e44', '#c5a880', '#4a544c', '#faf7f0'];
  const splats = [];

  let lastMouseX = 0;
  let lastMouseY = 0;
  let mouseVel = 0;

  window.addEventListener('mousemove', (e) => {
    const dx = e.clientX - lastMouseX;
    const dy = e.clientY - lastMouseY;
    mouseVel = Math.sqrt(dx * dx + dy * dy);

    lastMouseX = e.clientX;
    lastMouseY = e.clientY;

    if (mouseVel > 3 && splats.length < 50) {
      splats.push({
        x: e.clientX,
        y: e.clientY,
        size: Math.random() * 20 + 10,
        maxSize: Math.random() * 120 + 80 + mouseVel * 2,
        color: paintColors[Math.floor(Math.random() * paintColors.length)],
        opacity: Math.random() * 0.12 + 0.04,
        vx: (Math.random() - 0.5) * 1.5,
        vy: (Math.random() - 0.5) * 1.5 + 0.5,
        expandSpeed: Math.random() * 1.5 + 0.8
      });
    }
  });

  window.addEventListener('touchmove', (e) => {
    if (e.touches.length === 0) return;
    const touch = e.touches[0];
    const dx = touch.clientX - lastMouseX;
    const dy = touch.clientY - lastMouseY;
    mouseVel = Math.sqrt(dx * dx + dy * dy);

    lastMouseX = touch.clientX;
    lastMouseY = touch.clientY;

    if (mouseVel > 2 && splats.length < 45) {
      splats.push({
        x: touch.clientX,
        y: touch.clientY,
        size: Math.random() * 15 + 8,
        maxSize: Math.random() * 90 + 60 + mouseVel * 1.8,
        color: paintColors[Math.floor(Math.random() * paintColors.length)],
        opacity: Math.random() * 0.1 + 0.03,
        vx: (Math.random() - 0.5) * 1.2,
        vy: (Math.random() - 0.5) * 1.2 + 0.3,
        expandSpeed: Math.random() * 1.2 + 0.6
      });
    }
  });

  function drawLiquidBleeds() {
    ctx.fillStyle = 'rgba(7, 7, 7, 0.055)';
    ctx.fillRect(0, 0, width, height);

    for (let i = splats.length - 1; i >= 0; i--) {
      const s = splats[i];

      const grad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.size);
      grad.addColorStop(0, hexToRgbA(s.color, s.opacity));
      grad.addColorStop(1, 'rgba(7, 7, 7, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();

      s.size += s.expandSpeed;
      s.x += s.vx;
      s.y += s.vy;
      s.opacity -= 0.0018;

      if (s.size >= s.maxSize || s.opacity <= 0) {
        splats.splice(i, 1);
      }
    }

    requestAnimationFrame(drawLiquidBleeds);
  }

  function hexToRgbA(hex, alpha) {
    let c;
    if (/^#([A-Fa-f0-9]{3}){1,2}$/.test(hex)) {
      c = hex.substring(1).split('');
      if (c.length === 3) {
        c = [c[0], c[0], c[1], c[1], c[2], c[2]];
      }
      c = '0x' + c.join('');
      return 'rgba(' + [(c >> 16) & 255, (c >> 8) & 255, c & 255].join(',') + ',' + alpha + ')';
    }
    return 'rgba(255,255,255,' + alpha + ')';
  }

  drawLiquidBleeds();
}

/* ==========================================================================
   3. CUSTOM CURSOR & MAGNETIC HOVERS
   ========================================================================== */
window.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
});

function updateCursorPosition() {
  ringX += (mouseX - ringX) * 0.15;
  ringY += (mouseY - ringY) * 0.15;
  
  dotX += (mouseX - dotX) * 0.35;
  dotY += (mouseY - dotY) * 0.35;
  
  if (customCursor) {
    customCursor.style.left = `${ringX}px`;
    customCursor.style.top = `${ringY}px`;
    
    const deltaX = dotX - ringX;
    const deltaY = dotY - ringY;
    if (cursorDot) {
      cursorDot.style.transform = `translate(${deltaX}px, ${deltaY}px)`;
    }
  }
  
  requestAnimationFrame(updateCursorPosition);
}

function initHoverEffects() {
  const hoverTargets = document.querySelectorAll('.hover-target');
  
  hoverTargets.forEach(target => {
    const hoverType = target.getAttribute('data-hover-type');
    
    target.addEventListener('mouseenter', () => {
      if (!customCursor) return;
      customCursor.className = 'custom-cursor';
      
      if (hoverType === 'text') {
        customCursor.classList.add('hovering-text');
      } else if (hoverType === 'magnetic') {
        customCursor.classList.add('hovering-magnetic');
      } else if (hoverType === 'art-card') {
        customCursor.classList.add('hovering-art');
      }
    });
    
    target.addEventListener('mouseleave', () => {
      if (customCursor) {
        customCursor.className = 'custom-cursor';
      }
      if (hoverType === 'magnetic') {
        gsap.to(target, { x: 0, y: 0, scale: 1, duration: 0.4, ease: "power2.out" });
      }
    });

    if (hoverType === 'magnetic') {
      target.addEventListener('mousemove', (e) => {
        const rect = target.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        
        const offsetLimit = 15;
        const pullX = (e.clientX - centerX) * 0.35;
        const pullY = (e.clientY - centerY) * 0.35;
        
        const clampX = Math.max(-offsetLimit, Math.min(pullX, offsetLimit));
        const clampY = Math.max(-offsetLimit, Math.min(pullY, offsetLimit));
        
        gsap.to(target, {
          x: clampX,
          y: clampY,
          scale: 1.05,
          duration: 0.2,
          ease: "power1.out"
        });
      });
    }
  });
}

/* ==========================================================================
   4. 3D CARD PERSPECTIVE TILT
   ========================================================================== */
function initCardTiltEffects() {
  const cards = document.querySelectorAll('[data-hover-type="art-card"]');
  
  cards.forEach(card => {
    const cardInner = card.querySelector('.art-card-inner') || card.querySelector('.gallery-item-inner') || card.querySelector('.painting-frame-outer');
    if (!cardInner) return;
    
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const normX = (x / rect.width) * 2 - 1;
      const normY = (y / rect.height) * 2 - 1;
      
      const rotateX = -(normY * 6).toFixed(2);
      const rotateY = (normX * 6).toFixed(2);
      
      gsap.to(cardInner, {
        rotateX: rotateX,
        rotateY: rotateY,
        scale: 1.01,
        duration: 0.25,
        ease: "power2.out"
      });
      
      const glow = cardInner.querySelector('.art-card-glow');
      if (glow) {
        glow.style.background = `radial-gradient(circle at ${x}px ${y}px, rgba(255,255,255,0.12) 0%, rgba(0,0,0,0) 70%)`;
      }
    });
    
    card.addEventListener('mouseleave', () => {
      gsap.to(cardInner, {
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        duration: 0.6,
        ease: "power3.out"
      });
    });
  });
}

/* ==========================================================================
   5. INTERACTIVE PAINT STUDIO (Canvas Drawing)
   ========================================================================== */
function initPaintStudio() {
  const canvas = document.getElementById('studio-drawing-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let isDrawing = false;
  let lastX = 0;
  let lastY = 0;
  let bristles = []; // Holds parallel coordinate offsets for realistic brush texture

  // Set canvas resolution
  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
    
    // Fill with fine canvas color
    ctx.fillStyle = '#faf7f0';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  
  setTimeout(resizeCanvas, 100);
  window.addEventListener('resize', resizeCanvas);

  // Brush Color Selection
  const colorDots = document.querySelectorAll('.studio-color-dot');
  colorDots.forEach(dot => {
    dot.addEventListener('click', () => {
      colorDots.forEach(d => d.classList.remove('active'));
      dot.classList.add('active');
      activeStudioColor = dot.getAttribute('data-color');
    });
  });

  // Brush Size Selection
  const sizeSlider = document.getElementById('brush-size-slider');
  const sizeLabel = document.getElementById('brush-size-label');
  if (sizeSlider && sizeLabel) {
    sizeSlider.addEventListener('input', (e) => {
      activeStudioSize = parseInt(e.target.value);
      sizeLabel.textContent = `${activeStudioSize}px`;
    });
  }

  // Clear Canvas Action
  const clearBtn = document.getElementById('clear-studio-btn');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      ctx.fillStyle = '#faf7f0';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      gsap.fromTo(canvas, { scale: 0.98 }, { scale: 1, duration: 0.35, ease: "power2.out" });
    });
  }

  // Export File
  const saveBtn = document.getElementById('save-studio-btn');
  if (saveBtn) {
    saveBtn.addEventListener('click', () => {
      const link = document.createElement('a');
      link.download = 'aura-acrylic-masterpiece.png';
      link.href = canvas.toDataURL();
      link.click();
    });
  }

  // Bristle Generation & Paint Logic (Fidaa factor - creates realistic paint streaks)
  function startDrawing(e) {
    isDrawing = true;
    const rect = canvas.getBoundingClientRect();
    lastX = (e.clientX || (e.touches && e.touches[0].clientX)) - rect.left;
    lastY = (e.clientY || (e.touches && e.touches[0].clientY)) - rect.top;

    // Generate relative bristle coordinates to follow parallel paths
    bristles = [];
    const bristleCount = Math.floor(activeStudioSize / 2.2) + 4;
    for (let i = 0; i < bristleCount; i++) {
      const radius = Math.random() * (activeStudioSize * 0.48);
      const angle = Math.random() * Math.PI * 2;
      bristles.push({
        dx: Math.cos(angle) * radius,
        dy: Math.sin(angle) * radius,
        width: Math.random() * (activeStudioSize * 0.14) + 1.2,
        opacity: Math.random() * 0.4 + 0.6
      });
    }
  }

  function draw(e) {
    if (!isDrawing) return;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX || (e.touches && e.touches[0].clientX)) - rect.left;
    const y = (e.clientY || (e.touches && e.touches[0].clientY)) - rect.top;

    // 1. Draw a main solid base stroke to avoid transparent hollow gaps
    ctx.strokeStyle = activeStudioColor;
    ctx.lineWidth = activeStudioSize * 0.8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalAlpha = 0.88;
    
    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    ctx.lineTo(x, y);
    ctx.stroke();

    // 2. Draw individual parallel bristle lines on top to make it look streaky
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    bristles.forEach(b => {
      ctx.strokeStyle = activeStudioColor;
      ctx.lineWidth = b.width;
      ctx.globalAlpha = b.opacity;

      ctx.beginPath();
      ctx.moveTo(lastX + b.dx, lastY + b.dy);
      ctx.lineTo(x + b.dx, y + b.dy);
      ctx.stroke();
    });

    // Reset alpha back to normal
    ctx.globalAlpha = 1.0;

    lastX = x;
    lastY = y;
  }

  function stopDrawing() {
    isDrawing = false;
  }

  canvas.addEventListener('mousedown', startDrawing);
  canvas.addEventListener('mousemove', draw);
  window.addEventListener('mouseup', stopDrawing);

  canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    startDrawing(e);
  });
  canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    draw(e);
  });
  window.addEventListener('touchend', stopDrawing);
}

/* ==========================================================================
   6. GALLERY EXHIBITION TEXTURE LOUPE
   ========================================================================== */
function initTextureLoupe() {
  const container = document.getElementById('magnify-container');
  const loupe = document.getElementById('texture-loupe');
  const image = document.getElementById('exhibit-painting-img');
  
  if (!container || !loupe || !image) return;

  const zoomFactor = 2.4;

  container.addEventListener('mousemove', (e) => {
    const rect = container.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (x < 0 || x > rect.width || y < 0 || y > rect.height) {
      loupe.style.display = 'none';
      return;
    }

    loupe.style.display = 'block';
    
    const loupeWidth = loupe.offsetWidth;
    const loupeHeight = loupe.offsetHeight;
    loupe.style.left = `${x - loupeWidth / 2}px`;
    loupe.style.top = `${y - loupeHeight / 2}px`;

    // Map background image positions inside the circular loupe
    const bgX = -(x * zoomFactor - loupeWidth / 2);
    const bgY = -(y * zoomFactor - loupeHeight / 2);

    // Multi-layer backgrounds: 1st is the painting image zoomed, 2nd is the canvas weave overlay
    loupe.style.backgroundImage = `url(${image.src}), url(/assets/roman_limewash.png)`;
    loupe.style.backgroundPosition = `${bgX}px ${bgY}px, 0 0`;
    loupe.style.backgroundSize = `${rect.width * zoomFactor}px ${rect.height * zoomFactor}px, 200px 200px`;
  });

  container.addEventListener('mouseleave', () => {
    loupe.style.display = 'none';
  });

  // Wiring up gallery portfolio toggles
  const navBtns = document.querySelectorAll('.btn-nav-painting');
  const plaqueTitle = document.getElementById('exhibit-title');
  const plaqueMeta = document.getElementById('exhibit-meta');

  navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      navBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const idx = parseInt(btn.getAttribute('data-painting-idx'));
      activeExhibitionIdx = idx;
      const data = paintingsList[idx];

      const tl = gsap.timeline();
      tl.to(image, { opacity: 0, scale: 0.95, duration: 0.35, ease: "power2.in" })
        .add(() => {
          image.src = data.src;
          plaqueTitle.textContent = data.name;
          plaqueMeta.textContent = data.meta;
        })
        .to(image, { opacity: 1, scale: 1, duration: 0.45, ease: "power3.out" });
    });
  });
}

/* Helper function to shoot an elegant floating paint ribbon across the screen */
function shootPaintRibbon(color, startEl, endEl, onComplete) {
  const path = document.getElementById('paint-stream-path');
  const svg = document.getElementById('paint-stream-svg');
  if (!path || !svg) {
    if (onComplete) onComplete();
    return;
  }

  const startRect = startEl.getBoundingClientRect();
  const endRect = endEl.getBoundingClientRect();

  const startX = startRect.left + startRect.width / 2;
  const startY = startRect.top + startRect.height / 2;
  const endX = endRect.left + endRect.width / 2;
  const endY = endRect.top + endRect.height / 2;

  // Arc the curve dynamically upwards
  const midX = (startX + endX) / 2;
  const cpX = midX;
  const cpY = Math.min(startY, endY) - 160;

  const d = `M ${startX} ${startY} Q ${cpX} ${cpY} ${endX} ${endY}`;
  path.setAttribute('d', d);
  path.style.stroke = color;
  path.style.strokeWidth = '6';

  const length = path.getTotalLength();
  
  gsap.set(path, {
    strokeDasharray: length,
    strokeDashoffset: length,
    opacity: 1
  });

  const tl = gsap.timeline();
  tl.to(path, {
    strokeDashoffset: 0,
    duration: 0.75,
    ease: "power2.inOut",
    onStart: () => {
      svg.style.opacity = 1;
    }
  });

  tl.add(() => {
    if (onComplete) onComplete();
  });

  tl.to(path, {
    opacity: 0,
    duration: 0.35,
    onComplete: () => {
      svg.style.opacity = 0;
      gsap.set(path, { strokeDashoffset: length });
    }
  }, "+=0.05");
}

/* ==========================================================================
   7. THE EXHIBITION HALL (Room Preview Configurator)
   ========================================================================== */
function initRoomVisualizer() {
  const roomBg = document.getElementById('visualizer-room-bg');
  const wallOverlay = document.getElementById('wall-overlay');
  const hangingContainer = document.getElementById('hanging-painting-container');
  const hangingFrame = document.getElementById('hanging-frame');
  const hangingImg = document.getElementById('hanging-painting-img');
  const hangingShadow = document.getElementById('hanging-shadow');
  const lightingOverlay = document.getElementById('lighting-overlay');
  
  if (!roomBg || !hangingContainer || !hangingFrame || !hangingImg) return;

  // 3D Perspective Tilt on Mouse Movement over Visualizer Panel
  const visualizerRoom = document.getElementById('visualizer-room');
  visualizerRoom.addEventListener('mousemove', (e) => {
    const rect = visualizerRoom.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const normX = (x / rect.width) * 2 - 1;
    const normY = (y / rect.height) * 2 - 1;

    // Tilt the painting frame
    gsap.to(hangingFrame, {
      rotateY: normX * 12,
      rotateX: -normY * 12,
      duration: 0.25,
      ease: "power1.out"
    });

    // Tilt and shift shadow in reverse
    gsap.to(hangingShadow, {
      x: -normX * 12,
      y: -normY * 10,
      scale: 1 - Math.abs(normX) * 0.02,
      duration: 0.25,
      ease: "power1.out"
    });
  });

  visualizerRoom.addEventListener('mouseleave', () => {
    gsap.to([hangingFrame, hangingShadow], {
      rotateX: 0,
      rotateY: 0,
      x: 0,
      y: 0,
      scale: 1,
      duration: 0.6,
      ease: "power3.out"
    });
  });

  // Redraw size based on settings
  function updateHangingProperties() {
    const baseWidth = 150; 
    const baseHeight = 185; 
    const scaleFactor = activeRoomPaint.scale;

    hangingContainer.style.width = `${baseWidth * scaleFactor}px`;
    hangingContainer.style.height = `${baseHeight * scaleFactor}px`;
    
    hangingContainer.style.transform = `translateY(${activeRoomPaint.heightOffset}px)`;
  }

  // Adjust Canvas Size slider
  const scaleSlider = document.getElementById('canvas-scale-slider');
  const scaleLabel = document.getElementById('canvas-scale-label');
  if (scaleSlider && scaleLabel) {
    scaleSlider.addEventListener('input', (e) => {
      const val = parseInt(e.target.value);
      activeRoomPaint.scale = val / 100;
      scaleLabel.textContent = `${val}%`;
      updateHangingProperties();
    });
  }

  // Vertical Height slider
  const heightSlider = document.getElementById('canvas-height-slider');
  const heightLabel = document.getElementById('canvas-height-label');
  if (heightSlider && heightLabel) {
    heightSlider.addEventListener('input', (e) => {
      const val = parseInt(e.target.value);
      activeRoomPaint.heightOffset = val;
      heightLabel.textContent = `${val}px`;
      updateHangingProperties();
    });
  }

  // Wall Colors
  const wallDots = document.querySelectorAll('.wall-color-dot');
  wallDots.forEach(dot => {
    dot.addEventListener('click', () => {
      wallDots.forEach(d => d.classList.remove('active'));
      dot.classList.add('active');
      const hex = dot.getAttribute('data-color');
      activeRoomPaint.wallColor = hex;

      gsap.to(wallOverlay, {
        backgroundColor: hex,
        duration: 0.6,
        ease: "power2.out"
      });
    });
  });

  // Switch Interior Space
  const roomBtns = document.querySelectorAll('.room-btn');
  roomBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      roomBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const roomSrc = btn.getAttribute('data-room');
      activeRoomPaint.roomImage = roomSrc;

      gsap.timeline()
        .to(roomBg, { opacity: 0.3, duration: 0.3 })
        .add(() => {
          roomBg.src = roomSrc;
        })
        .to(roomBg, { opacity: 1, duration: 0.45 });
    });
  });

  // Switch Lighting Conditions
  const lightBtns = document.querySelectorAll('.light-options .light-btn');
  lightBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      lightBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const lightType = btn.getAttribute('data-light');
      activeRoomPaint.lighting = lightType;
      
      lightingOverlay.className = 'lighting-overlay';
      lightingOverlay.classList.add(lightType);
    });
  });

  // Select Painting to Hang with Paint Ribbon Wipe Transition (Fidaa factor!)
  const selectBtns = document.querySelectorAll('.paint-select-btn');
  const purchaseTitle = document.getElementById('vis-art-title');
  const purchasePrice = document.getElementById('vis-art-price');

  selectBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.classList.contains('active')) return;
      
      selectBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const src = btn.getAttribute('data-src');
      const name = btn.getAttribute('data-name');
      const price = parseInt(btn.getAttribute('data-price'));

      activeRoomPaint.src = src;
      activeRoomPaint.name = name;
      activeRoomPaint.price = price;

      // Select ribbon color based on the selected painting
      let ribbonColor = '#db2777'; // default pink
      if (name.includes('Blossoms')) ribbonColor = '#c5a880'; // gold
      if (name.includes('Petals')) ribbonColor = '#4a544c'; // olive leaf

      // Shoot paint ribbon ribbon across screen to canvas, then wipe reveal!
      shootPaintRibbon(ribbonColor, btn, hangingFrame, () => {
        gsap.timeline()
          .to(hangingImg, {
            clipPath: "polygon(0 0, 0 0, 0 100%, 0% 100%)",
            duration: 0
          })
          .add(() => {
            hangingImg.src = src;
            hangingImg.alt = name;
            purchaseTitle.textContent = `${name} (Original)`;
            purchasePrice.textContent = `$${price.toLocaleString()}`;
          })
          .to(hangingImg, {
            clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%)",
            duration: 0.7,
            ease: "power3.inOut"
          });
      });
    });
  });

  // Initial properties load
  updateHangingProperties();
}

/* ==========================================================================
   8. COLLECTOR'S CART &Flying Paint Particles
   ========================================================================== */
function toggleCartDrawer(open) {
  if (open) {
    cartDrawer.classList.add('active');
    cartOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  } else {
    cartDrawer.classList.remove('active');
    cartOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }
}

cartToggleBtn.addEventListener('click', () => toggleCartDrawer(true));
cartCloseBtn.addEventListener('click', () => toggleCartDrawer(false));
cartOverlay.addEventListener('click', () => toggleCartDrawer(false));

function renderCart() {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  cartBadge.textContent = totalItems;
  cartCount.textContent = totalItems;
  
  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `
      <div class="cart-empty-message">
        <p>Your curated selection catalogue is empty.</p>
        <button class="btn btn-secondary cart-close hover-target" data-hover-type="text" style="margin-top: 20px; display: inline-block;">EXPLORE ARTWORKS</button>
      </div>
    `;
    cartSubtotal.textContent = "$0";
    
    const innerCloseBtn = cartItemsContainer.querySelector('.cart-close');
    if (innerCloseBtn) {
      innerCloseBtn.addEventListener('click', () => toggleCartDrawer(false));
    }
    return;
  }
  
  let html = '';
  let subtotal = 0;
  
  cart.forEach(item => {
    subtotal += item.price * item.quantity;
    const typeLabel = item.type === 'print' ? 'Limited Edition Print' : 'Original Canvas';
    html += `
      <div class="cart-item" data-id="${item.id}">
        <img src="${item.img}" alt="${item.name}" class="cart-item-img">
        <div class="cart-item-details">
          <h4 class="cart-item-title">${item.name}</h4>
          <p class="cart-item-meta">Qty: ${item.quantity} — ${typeLabel}</p>
          <div class="cart-item-bottom">
            <span class="cart-item-price">$${(item.price * item.quantity).toLocaleString()}</span>
            <button class="btn-remove-item hover-target" data-hover-type="text" data-id="${item.id}">REMOVE</button>
          </div>
        </div>
      </div>
    `;
  });
  
  cartItemsContainer.innerHTML = html;
  cartSubtotal.textContent = `$${subtotal.toLocaleString()}`;
  
  const removeBtns = cartItemsContainer.querySelectorAll('.btn-remove-item');
  removeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      removeFromCart(id);
    });
  });
  
  initHoverEffects();
}

function addToCart(id, name, price, img, type, event = null) {
  const existing = cart.find(item => item.id === id);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ id, name, price, img, type, quantity: 1 });
  }
  
  renderCart();
  
  if (event) {
    spawnPaintParticles(event.clientX, event.clientY);
  } else {
    const btnRect = document.getElementById('vis-purchase-btn').getBoundingClientRect();
    spawnPaintParticles(btnRect.left + btnRect.width/2, btnRect.top + btnRect.height/2);
  }
}

function removeFromCart(id) {
  const index = cart.findIndex(item => item.id === id);
  if (index > -1) {
    const itemEl = cartItemsContainer.querySelector(`[data-id="${id}"]`);
    if (itemEl) {
      gsap.to(itemEl, {
        opacity: 0,
        height: 0,
        paddingBottom: 0,
        marginBottom: 0,
        duration: 0.4,
        ease: "power2.out",
        onComplete: () => {
          cart.splice(index, 1);
          renderCart();
        }
      });
    } else {
      cart.splice(index, 1);
      renderCart();
    }
  }
}

function spawnPaintParticles(originX, originY) {
  const colors = ['#db2777', '#1d2e44', '#c5a880', '#4a544c', '#d4af37'];
  const cartRect = cartToggleBtn.getBoundingClientRect();
  
  const targetX = cartRect.left + cartRect.width / 2;
  const targetY = cartRect.top + cartRect.height / 2;
  
  const particleCount = 18;
  
  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement('div');
    particle.className = 'cart-particle';
    particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    particle.style.left = `${originX}px`;
    particle.style.top = `${originY}px`;
    document.body.appendChild(particle);
    
    const scatterX = (Math.random() - 0.5) * 160;
    const scatterY = (Math.random() - 0.5) * 160 - 80;
    
    const pTimeline = gsap.timeline();
    
    pTimeline.to(particle, {
      x: scatterX,
      y: scatterY,
      scale: Math.random() * 1.5 + 0.6,
      borderRadius: "0% 100% 50% 50% / 0% 50% 50% 100%",
      duration: 0.35,
      ease: "power3.out"
    });
    
    pTimeline.to(particle, {
      x: targetX - originX,
      y: targetY - originY,
      scale: 0.15,
      borderRadius: "50%",
      opacity: 0.3,
      duration: 0.85,
      ease: "power4.in",
      onComplete: () => {
        particle.remove();
        if (i === particleCount - 1) {
          gsap.fromTo(cartToggleBtn, 
            { scale: 1 }, 
            { scale: 1.25, duration: 0.12, yoyo: true, repeat: 1 }
          );
        }
      }
    }, "-=0.05");
  }
}

function initCartEvents() {
  // Main catalog gallery items
  const galleryItems = document.querySelectorAll('#scene-catalog .gallery-item');
  galleryItems.forEach(item => {
    const addBtn = item.querySelector('.btn-add-to-cart');
    const selectType = item.querySelector('.catalog-type-select');
    const priceText = item.querySelector('.painting-price');
    const name = item.getAttribute('data-name');
    const img = item.getAttribute('data-img');

    // Update displayed price when selector changes
    if (selectType && priceText) {
      selectType.addEventListener('change', (e) => {
        const option = e.target.options[e.target.selectedIndex];
        const price = parseInt(option.getAttribute('data-price'));
        priceText.textContent = `$${price.toLocaleString()}`;
      });
    }
    
    addBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const option = selectType.options[selectType.selectedIndex];
      const purchaseType = option.value; // 'original' or 'print'
      const price = parseInt(option.getAttribute('data-price'));
      const id = `${item.getAttribute('data-id')}-${purchaseType}`;

      addToCart(id, name, price, img, purchaseType, e);
    });
  });

  // Visualizer plinth add button
  const visPurchaseBtn = document.getElementById('vis-purchase-btn');
  if (visPurchaseBtn) {
    visPurchaseBtn.addEventListener('click', (e) => {
      const type = 'original';
      const id = `${activeRoomPaint.name.toLowerCase().replace(' ', '-')}-original`;
      addToCart(
        id,
        activeRoomPaint.name,
        activeRoomPaint.price,
        activeRoomPaint.src,
        type,
        e
      );
    });
  }

  checkoutBtn.addEventListener('click', () => {
    alert("Thank you for curating your collection. Redirecting to our white-glove acquisitions checkout...");
  });
}

function initHeaderScroll() {
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });
}

/* ==========================================================================
   9. PINNED SCROLLYTELLING TIMELINE ENGINE
   ========================================================================== */
function initScrollytellingEngine() {
  // Only activate pinning on desktop screens
  if (window.innerWidth <= 1024) return;

  const container = document.getElementById('scrollytelling-container');
  const scenes = gsap.utils.toArray('.story-scene');

  // Hide scenes except the active Hero Scene
  gsap.set(scenes.slice(1), { opacity: 0, autoAlpha: 0, scale: 0.96 });

  // Main timeline mapped to scroll height
  const mainTimeline = gsap.timeline({
    scrollTrigger: {
      trigger: container,
      start: "top top",
      end: "+=400%", // 400% scroll depth represents 5 scenes (0 to 4)
      pin: true,
      scrub: 1, // Smooth scrub easing
      anticipatePin: 1
    }
  });

  // Scene 1 (Hero) -> Scene 2 (Studio)
  mainTimeline.to(scenes[0], { opacity: 0, autoAlpha: 0, scale: 0.96, duration: 1 })
              .to(scenes[1], { opacity: 1, autoAlpha: 1, scale: 1, duration: 1 }, "-=0.6")
              .fromTo('#scene-studio .char-3d', 
                { rotateX: -90, opacity: 0, filter: "blur(12px)" },
                { rotateX: 0, opacity: 1, filter: "blur(0px)", duration: 0.8, stagger: 0.02, ease: "back.out(1.5)" },
                "-=0.5"
              );

  // Scene 2 (Studio) -> Scene 3 (Texture Gallery)
  mainTimeline.to(scenes[1], { opacity: 0, autoAlpha: 0, scale: 0.96, duration: 1 })
              .to(scenes[2], { opacity: 1, autoAlpha: 1, scale: 1, duration: 1 }, "-=0.6")
              .fromTo('#scene-collection .char-3d', 
                { rotateX: -90, opacity: 0, filter: "blur(12px)" },
                { rotateX: 0, opacity: 1, filter: "blur(0px)", duration: 0.8, stagger: 0.02, ease: "back.out(1.5)" },
                "-=0.5"
              );

  // Scene 3 (Texture Gallery) -> Scene 4 (Room Configurator)
  mainTimeline.to(scenes[2], { opacity: 0, autoAlpha: 0, scale: 0.96, duration: 1 })
              .to(scenes[3], { opacity: 1, autoAlpha: 1, scale: 1, duration: 1 }, "-=0.6")
              .fromTo('#scene-visualizer .char-3d', 
                { rotateX: -90, opacity: 0, filter: "blur(12px)" },
                { rotateX: 0, opacity: 1, filter: "blur(0px)", duration: 0.8, stagger: 0.02, ease: "back.out(1.5)" },
                "-=0.5"
              );

  // Scene 4 (Room Configurator) -> Scene 5 (Collector Acquisitions)
  mainTimeline.to(scenes[3], { opacity: 0, autoAlpha: 0, scale: 0.96, duration: 1 })
              .to(scenes[4], { opacity: 1, autoAlpha: 1, scale: 1, duration: 1 }, "-=0.6")
              .fromTo('#scene-catalog .char-3d', 
                { rotateX: -90, opacity: 0, filter: "blur(12px)" },
                { rotateX: 0, opacity: 1, filter: "blur(0px)", duration: 0.8, stagger: 0.02, ease: "back.out(1.5)" },
                "-=0.5"
              );

  // Navigation Links -> Scroll coordinates maps
  const navBtns = document.querySelectorAll('.nav-btn-scroll');
  navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const scene = btn.getAttribute('data-scene');
      let targetScroll = 0;
      if (scene === 'studio') targetScroll = window.innerHeight; // 100vh
      if (scene === 'collection') targetScroll = window.innerHeight * 2; // 200vh
      if (scene === 'visualizer') targetScroll = window.innerHeight * 3; // 300vh
      if (scene === 'catalog') targetScroll = window.innerHeight * 4; // 400vh

      lenis.scrollTo(targetScroll, { duration: 1.6, ease: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    });
  });

  const nextBtns = document.querySelectorAll('.btn-next-scene');
  nextBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const scene = btn.getAttribute('data-scene');
      let targetScroll = 0;
      if (scene === 'studio') targetScroll = window.innerHeight;
      if (scene === 'visualizer') targetScroll = window.innerHeight * 3;

      lenis.scrollTo(targetScroll, { duration: 1.6 });
    });
  });
}

function initSceneTextSplits() {
  const titles = document.querySelectorAll('.white-title-3d');
  titles.forEach(title => {
    const text = title.textContent.trim();
    title.innerHTML = '';

    const words = text.split(' ');
    words.forEach((word, wordIdx) => {
      const wordSpan = document.createElement('span');
      wordSpan.style.display = 'inline-block';
      wordSpan.style.whiteSpace = 'nowrap';

      word.split('').forEach(char => {
        const charSpan = document.createElement('span');
        charSpan.className = 'char-3d';
        charSpan.textContent = char;
        wordSpan.appendChild(charSpan);
      });

      title.appendChild(wordSpan);

      if (wordIdx < words.length - 1) {
        const spaceNode = document.createTextNode('\u00A0');
        title.appendChild(spaceNode);
      }
    });
  });
}

/* ==========================================================================
   10. FLOATING PAINT PARTICLE RAIN (Background Canvas FX)
   ========================================================================== */
function initParticleRain() {
  const canvas = document.getElementById('particle-rain-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width = canvas.width = window.innerWidth;
  let height = canvas.height = window.innerHeight;

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const particles = [];
  const colors = ['#db2777', '#c5a880', '#1d2e44', '#e06c35', '#4a544c', '#d4af37'];
  const maxParticles = 40;

  function spawnParticle() {
    if (particles.length >= maxParticles) return;
    particles.push({
      x: Math.random() * width,
      y: -20,
      size: Math.random() * 4 + 2,
      speedY: Math.random() * 0.6 + 0.15,
      speedX: (Math.random() - 0.5) * 0.3,
      color: colors[Math.floor(Math.random() * colors.length)],
      opacity: Math.random() * 0.25 + 0.05,
      wobble: Math.random() * 360,
      wobbleSpeed: Math.random() * 0.02 + 0.005
    });
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);

    // Spawn a new particle occasionally
    if (Math.random() < 0.12) spawnParticle();

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.y += p.speedY;
      p.wobble += p.wobbleSpeed;
      p.x += Math.sin(p.wobble) * 0.4 + p.speedX;

      ctx.globalAlpha = p.opacity;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      // Teardrop blob shape
      ctx.ellipse(p.x, p.y, p.size * 0.7, p.size, 0, 0, Math.PI * 2);
      ctx.fill();

      if (p.y > height + 20) {
        particles.splice(i, 1);
      }
    }

    ctx.globalAlpha = 1;
    requestAnimationFrame(animate);
  }

  animate();
}

/* ==========================================================================
   11. HERO CAROUSEL AUTO-ROTATION
   ========================================================================== */
function initHeroCarousel() {
  const cards = document.querySelectorAll('.carousel-card');
  const dots = document.querySelectorAll('.carousel-dot');
  if (cards.length === 0) return;

  let activeIdx = 1; // Middle card starts active
  const total = cards.length;

  function setActiveCard(idx) {
    cards.forEach((card, i) => {
      card.style.transition = 'transform 0.8s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.6s ease';
      if (i === idx) {
        card.style.transform = 'rotateY(0deg) translateZ(30px) scale(1.08)';
        card.style.opacity = '1';
        card.style.zIndex = '10';
      } else if (i === (idx - 1 + total) % total) {
        card.style.transform = 'rotateY(12deg) translateZ(-40px) scale(0.92)';
        card.style.opacity = '0.7';
        card.style.zIndex = '1';
      } else {
        card.style.transform = 'rotateY(-12deg) translateZ(-40px) scale(0.92)';
        card.style.opacity = '0.7';
        card.style.zIndex = '1';
      }
    });

    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === idx);
    });
  }

  // Auto-rotate every 3.5s
  setInterval(() => {
    activeIdx = (activeIdx + 1) % total;
    setActiveCard(activeIdx);
  }, 3500);
}

/* ==========================================================================
   12. INITIALIZATION
   ========================================================================== */
window.addEventListener('DOMContentLoaded', () => {
  // Pre-split texts
  initSceneTextSplits();

  // Smooth scroll & canvas
  initSmoothScroll();
  initLiquidPaintCanvas();
  initParticleRain();

  initPreloader(() => {
    animateHeroEntry();
    initScrollAnimations();
    initScrollytellingEngine(); 
    initPaintStudio();
    initTextureLoupe();
    initRoomVisualizer();
    initHeroCarousel();
  });
  
  updateCursorPosition();
  initHoverEffects();
  initCardTiltEffects();
  initCartEvents();
  initHeaderScroll();
});
