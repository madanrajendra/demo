import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { initPreloader, animateHeroEntry, initScrollAnimations, splitTextIntoChars } from './animations.js';

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

// Application State
const cart = [];
let isCanisterOpen = false; // Guard state for applying paint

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

// Wall Visualizer Elements
const wallOverlay = document.getElementById('wall-overlay');
const wallPaintSwipe = document.getElementById('wall-paint-swipe');
const textureLimewash = document.getElementById('texture-limewash');
const texturePlaster = document.getElementById('texture-plaster');
const lightingOverlay = document.getElementById('lighting-overlay');
const visArtTitle = document.getElementById('vis-art-title');
const visArtPrice = document.getElementById('vis-art-price');
const visPurchaseBtn = document.getElementById('vis-purchase-btn');
const colorTitle = document.getElementById('color-title');
const colorDesc = document.getElementById('color-desc');

// Canister Interactive Widget Elements
const canisterLid = document.getElementById('canister-lid');
const canisterLiquidPool = document.getElementById('canister-liquid-pool');
const canisterColorLabel = document.getElementById('canister-color-label');
const canStateBadge = document.getElementById('can-state-badge');
const btnOpenCan = document.getElementById('btn-open-can');
const btnCloseCan = document.getElementById('btn-close-can');
const interactiveCanister = document.getElementById('interactive-canister');

// Mouse Coordinates for Custom Cursor
let mouseX = 0, mouseY = 0;
let ringX = 0, ringY = 0;
let dotX = 0, dotY = 0;

// Active Configurator State
let activePaint = {
  finish: 'limewash',
  colorName: 'Sage Olive',
  colorHex: '#4a544c',
  price: 185
};

const finishDetails = {
  limewash: { name: 'Roman Limewash', price: 185 },
  plaster: { name: 'Venetian Plaster', price: 260 },
  matte: { name: 'Velvet Matte', price: 145 }
};

/* ==========================================================================
   1. LENIS SMOOTH MOMENTUM SCROLLING
   ========================================================================== */
let lenis;
function initSmoothScroll() {
  lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    smoothTouch: true, // Enable smooth scroll on touch devices
    orientation: 'vertical'
  });

  lenis.on('scroll', ScrollTrigger.update);

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });

  gsap.ticker.lagSmoothing(0);
}

/* ==========================================================================
   2. INTERACTIVE LIQUID PAINT BLEED CANVAS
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

  const paintColors = ['#4a544c', '#c5a880', '#c8bfae', '#9f5b49', '#1d2e44'];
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
        opacity: Math.random() * 0.15 + 0.05,
        vx: (Math.random() - 0.5) * 1.5,
        vy: (Math.random() - 0.5) * 1.5 + 0.5,
        expandSpeed: Math.random() * 1.5 + 0.8
      });
    }
  });

  // Enable touch drags on canvas background (Mobile & Tablet wow factor!)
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
        opacity: Math.random() * 0.12 + 0.04,
        vx: (Math.random() - 0.5) * 1.2,
        vy: (Math.random() - 0.5) * 1.2 + 0.3,
        expandSpeed: Math.random() * 1.2 + 0.6
      });
    }
  });

  function drawLiquidBleeds() {
    ctx.fillStyle = 'rgba(9, 9, 9, 0.055)';
    ctx.fillRect(0, 0, width, height);

    for (let i = splats.length - 1; i >= 0; i--) {
      const s = splats[i];

      const grad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.size);
      grad.addColorStop(0, hexToRgbA(s.color, s.opacity));
      grad.addColorStop(1, 'rgba(9, 9, 9, 0)');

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
    const cardInner = card.querySelector('.art-card-inner') || card.querySelector('.gallery-item-inner') || card.querySelector('.formulation-card-inner');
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
      
      const glow = cardInner.querySelector('.art-card-glow') || cardInner.querySelector('.formulation-glow');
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
   5. SWATCH COLOR SLIDE PREVIEWS & HOVER 3D UNLIDDING CARDS
   ========================================================================== */
function initCanisterSwatches() {
  const colorDots = document.querySelectorAll('.color-dot-preview');
  colorDots.forEach(dot => {
    dot.addEventListener('mouseenter', () => {
      const parentCard = dot.closest('.gallery-item');
      if (!parentCard) return;
      
      const color = dot.getAttribute('data-color');
      const slide = parentCard.querySelector('.paint-swatch-slide');
      
      if (slide) {
        slide.style.backgroundColor = color;
      }
    });
  });

  const catalogCards = document.querySelectorAll('.gallery-item');
  catalogCards.forEach(card => {
    const miniLid = card.querySelector('.mini-lid');
    const miniPool = card.querySelector('.mini-liquid-pool');
    
    if (miniLid && miniPool) {
      card.addEventListener('mouseenter', () => {
        gsap.to(miniLid, {
          rotation: 360,
          y: -40,
          scale: 1.04,
          duration: 0.45,
          ease: "power2.out"
        });
        
        gsap.set(miniPool, { display: 'block' });
        gsap.to(miniPool, {
          opacity: 1,
          duration: 0.35
        });
      });
      
      card.addEventListener('mouseleave', () => {
        gsap.to(miniLid, {
          rotation: 0,
          y: 0,
          scale: 1,
          duration: 0.55,
          ease: "power2.out"
        });
        
        gsap.to(miniPool, {
          opacity: 0,
          duration: 0.25,
          onComplete: () => {
            gsap.set(miniPool, { display: 'none' });
          }
        });
      });
    }
  });
}

/* ==========================================================================
   6. CANISTER OPEN / CLOSE STATE MACHINE
   ========================================================================== */
function openCanister() {
  if (isCanisterOpen) return;
  isCanisterOpen = true;

  btnOpenCan.disabled = true;
  btnCloseCan.disabled = false;

  canStateBadge.className = 'state-badge unlidded';
  canStateBadge.textContent = 'UNLIDDED / ACTIVE';

  canisterLiquidPool.style.backgroundColor = activePaint.colorHex;

  const tl = gsap.timeline();

  tl.to(canisterLid, {
    rotation: 360,
    y: -25,
    duration: 0.5,
    ease: "power1.inOut"
  });

  tl.add(() => {
    canisterLiquidPool.style.display = 'block';
    gsap.fromTo(canisterLiquidPool, { opacity: 0 }, { opacity: 1, duration: 0.3 });
  }, "-=0.25");

  tl.to(canisterLid, {
    y: -120,
    rotateX: 45,
    rotateY: -20,
    scale: 0.92,
    duration: 0.7,
    ease: "power2.out"
  }, "-=0.1");
}

function closeCanister() {
  if (!isCanisterOpen) return;
  isCanisterOpen = false;

  btnOpenCan.disabled = false;
  btnCloseCan.disabled = true;

  canStateBadge.className = 'state-badge sealed';
  canStateBadge.textContent = 'SEALED CANISTER';

  const tl = gsap.timeline();

  tl.to(canisterLid, {
    y: -25,
    rotateX: 0,
    rotateY: 0,
    scale: 1,
    rotation: 360,
    duration: 0.6,
    ease: "power2.inOut"
  });

  tl.add(() => {
    gsap.to(canisterLiquidPool, {
      opacity: 0,
      duration: 0.3,
      onComplete: () => {
        canisterLiquidPool.style.display = 'none';
      }
    });
  }, "-=0.4");

  tl.to(canisterLid, {
    rotation: 0,
    y: 0,
    duration: 0.5,
    ease: "power1.inOut",
    onComplete: () => {
      gsap.fromTo(interactiveCanister, 
        { x: -3 },
        { 
          x: 3, 
          duration: 0.05, 
          repeat: 5, 
          yoyo: true, 
          onComplete: () => gsap.set(interactiveCanister, { x: 0 }) 
        }
      );
    }
  });
}

function shootPaintPourStream(hexColor) {
  const path = document.getElementById('paint-stream-path');
  const svg = document.getElementById('paint-stream-svg');
  if (!path || !svg) return;

  const canRect = interactiveCanister.getBoundingClientRect();
  const startX = canRect.left + canRect.width / 2;
  const startY = canRect.top + canRect.height / 3;

  const wallRect = wallOverlay.getBoundingClientRect();
  const endX = wallRect.left + wallRect.width / 2;
  const endY = wallRect.top + wallRect.height / 2;

  const midX = (startX + endX) / 2;
  const cpX = midX;
  const cpY = Math.min(startY, endY) - 220;

  const d = `M ${startX} ${startY} Q ${cpX} ${cpY} ${endX} ${endY}`;
  path.setAttribute('d', d);

  path.style.stroke = hexColor;

  const length = path.getTotalLength();
  
  gsap.set(path, {
    strokeDasharray: length,
    strokeDashoffset: length,
    opacity: 1
  });

  const timeline = gsap.timeline();

  timeline.to(path, {
    strokeDashoffset: 0,
    duration: 0.85,
    ease: "power2.inOut",
    onStart: () => {
      svg.style.opacity = 1;
    }
  });

  timeline.add(() => {
    if (!wallPaintSwipe) return;

    gsap.set(wallPaintSwipe, {
      width: "0%",
      backgroundColor: hexColor,
      opacity: 1
    });

    gsap.timeline()
      .to(wallPaintSwipe, {
        width: "100%",
        duration: 1.0,
        ease: "power2.inOut"
      })
      .add(() => {
        wallOverlay.style.backgroundColor = hexColor;
      })
      .to(wallPaintSwipe, {
        opacity: 0,
        duration: 0.45
      });
  });

  timeline.to(path, {
    opacity: 0,
    duration: 0.45,
    onComplete: () => {
      svg.style.opacity = 0;
      gsap.set(path, { strokeDashoffset: length });
    }
  }, "+=0.1");
}

function initCanisterWidget() {
  btnOpenCan.addEventListener('click', openCanister);
  btnCloseCan.addEventListener('click', closeCanister);

  const dashColorDots = document.querySelectorAll('.dashboard-color-selector .dash-color-dot');
  dashColorDots.forEach(dot => {
    dot.addEventListener('click', () => {
      dashColorDots.forEach(d => d.classList.remove('active'));
      dot.classList.add('active');

      const hex = dot.getAttribute('data-color');
      const name = dot.getAttribute('data-color-name');
      const desc = dot.getAttribute('data-color-desc');

      activePaint.colorHex = hex;
      activePaint.colorName = name;

      const detail = finishDetails[activePaint.finish];
      visArtTitle.textContent = `${detail.name} — ${activePaint.colorName}`;
      canisterColorLabel.textContent = name;

      if (!isCanisterOpen) {
        gsap.fromTo(interactiveCanister, 
          { x: -8 }, 
          { 
            x: 8, 
            duration: 0.06, 
            repeat: 4, 
            yoyo: true, 
            onComplete: () => {
              gsap.set(interactiveCanister, { x: 0 });
              alert("The paint canister is currently SEALED. Please click 'UNLID CANISTER' to apply color!");
            }
          }
        );
        return;
      }

      gsap.to(canisterLiquidPool, {
        backgroundColor: hex,
        duration: 0.4
      });

      shootPaintPourStream(hex);

      colorTitle.textContent = name;
      colorDesc.textContent = desc;

      const visColorBtns = document.querySelectorAll('.color-options .color-btn');
      visColorBtns.forEach(btn => {
        if (btn.getAttribute('data-color') === hex) {
          btn.classList.add('active');
        } else {
          btn.classList.remove('active');
        }
      });
    });
  });
}

/* ==========================================================================
   7. ROOM PAINT CONFIGURATOR
   ========================================================================== */
function initRoomPainter() {
  function updateVisualizerLabels() {
    const detail = finishDetails[activePaint.finish];
    activePaint.price = detail.price;
    
    visArtTitle.textContent = `${detail.name} — ${activePaint.colorName}`;
    visArtPrice.textContent = `$${detail.price} / 5 Litres`;
  }

  const finishBtns = document.querySelectorAll('[data-finish]');
  finishBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      finishBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const finishType = btn.getAttribute('data-finish');
      activePaint.finish = finishType;
      
      if (finishType === 'limewash') {
        gsap.to(textureLimewash, { opacity: 0.35, duration: 0.6 });
        gsap.to(texturePlaster, { opacity: 0, duration: 0.6 });
      } else if (finishType === 'plaster') {
        gsap.to(texturePlaster, { opacity: 0.45, duration: 0.6 });
        gsap.to(textureLimewash, { opacity: 0, duration: 0.6 });
      } else {
        gsap.to([textureLimewash, texturePlaster], { opacity: 0, duration: 0.6 });
      }
      
      updateVisualizerLabels();
    });
  });

  const colorBtns = document.querySelectorAll('.color-options .color-btn');
  colorBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if (!isCanisterOpen) {
        gsap.fromTo(interactiveCanister, 
          { x: -8 }, 
          { 
            x: 8, 
            duration: 0.06, 
            repeat: 4, 
            yoyo: true, 
            onComplete: () => {
              gsap.set(interactiveCanister, { x: 0 });
              alert("The paint canister is currently SEALED. Please click 'UNLID CANISTER' to apply color!");
            }
          }
        );
        return;
      }

      colorBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const hex = btn.getAttribute('data-color');
      const name = btn.getAttribute('data-color-name');
      const desc = btn.getAttribute('data-color-desc');
      
      activePaint.colorHex = hex;
      activePaint.colorName = name;
      
      canisterColorLabel.textContent = name;
      gsap.to(canisterLiquidPool, {
        backgroundColor: hex,
        duration: 0.4
      });

      shootPaintPourStream(hex);
      
      colorTitle.textContent = name;
      colorDesc.textContent = desc;
      
      const dashColorDots = document.querySelectorAll('.dashboard-color-selector .dash-color-dot');
      dashColorDots.forEach(dot => {
        if (dot.getAttribute('data-color') === hex) {
          dot.classList.add('active');
        } else {
          dot.classList.remove('active');
        }
      });

      updateVisualizerLabels();
    });
  });

  const lightBtns = document.querySelectorAll('.light-options .light-btn');
  lightBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      lightBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const lightType = btn.getAttribute('data-light');
      
      lightingOverlay.className = 'lighting-overlay';
      lightingOverlay.classList.add(lightType);
      
      if (lightType === 'spotlight') {
        if (activePaint.finish === 'plaster') gsap.to(texturePlaster, { opacity: 0.6, duration: 0.5 });
        if (activePaint.finish === 'limewash') gsap.to(textureLimewash, { opacity: 0.45, duration: 0.5 });
      } else if (lightType === 'warm') {
        if (activePaint.finish === 'plaster') gsap.to(texturePlaster, { opacity: 0.35, duration: 0.5 });
        if (activePaint.finish === 'limewash') gsap.to(textureLimewash, { opacity: 0.4, duration: 0.5 });
      } else {
        if (activePaint.finish === 'plaster') gsap.to(texturePlaster, { opacity: 0.45, duration: 0.5 });
        if (activePaint.finish === 'limewash') gsap.to(textureLimewash, { opacity: 0.35, duration: 0.5 });
      }
    });
  });

  gsap.set(textureLimewash, { opacity: 0.35 });
  updateVisualizerLabels();
}

/* ==========================================================================
   8. CURATED SWATCH SHOPPING DRAWER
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
        <p>Your curated selection is empty.</p>
        <button class="btn btn-secondary cart-close hover-target" data-hover-type="text" style="margin-top: 20px; display: inline-block;">BROWSE FINISHES</button>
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
    html += `
      <div class="cart-item" data-id="${item.id}">
        <img src="${item.img}" alt="${item.name}" class="cart-item-img">
        <div class="cart-item-details">
          <h4 class="cart-item-title">${item.name}</h4>
          <p class="cart-item-meta">Qty: ${item.quantity} — 5 Litres canister</p>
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

function addToCart(id, name, price, img, event = null) {
  const existing = cart.find(item => item.id === id);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ id, name, price, img, quantity: 1 });
  }
  
  renderCart();
  
  if (event) {
    spawnPaintParticles(event.clientX, event.clientY);
  } else {
    const btnRect = visPurchaseBtn.getBoundingClientRect();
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
  const colors = [activePaint.colorHex, '#c5a880', '#d4af37', '#e5d5be', '#242424'];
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
  const galleryItems = document.querySelectorAll('.gallery-item');
  galleryItems.forEach(item => {
    const addBtn = item.querySelector('.btn-add-to-cart');
    const id = item.getAttribute('data-id');
    const name = item.getAttribute('data-name');
    const price = parseInt(item.getAttribute('data-price'));
    const img = item.getAttribute('data-img');
    
    addBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      addToCart(id, name, price, img, e);
    });
  });

  visPurchaseBtn.addEventListener('click', (e) => {
    if (!isCanisterOpen) {
      gsap.fromTo(interactiveCanister, 
        { x: -8 }, 
        { 
          x: 8, 
          duration: 0.06, 
          repeat: 4, 
          yoyo: true, 
          onComplete: () => {
            gsap.set(interactiveCanister, { x: 0 });
            alert("The paint canister is currently SEALED. Please click 'UNLID CANISTER' to apply color!");
          }
        }
      );
      return;
    }

    const detail = finishDetails[activePaint.finish];
    addToCart(
      `vis-${activePaint.finish}-${activePaint.colorName.toLowerCase().replace(' ', '-')}`,
      `${detail.name} — ${activePaint.colorName}`,
      activePaint.price,
      '/assets/paint_can.png',
      e
    );
  });

  checkoutBtn.addEventListener('click', () => {
    alert("Thank you for choosing Atelier Pigments. Redirecting to our secure architectural checkout...");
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

// 3D Parallax Story canvas stack scroll binding
function initStoryStackScroll() {
  if (window.innerWidth <= 1024) return;

  const storyPanels = document.querySelectorAll('.story-parallax-panel');
  storyPanels.forEach(panel => {
    const speed = parseFloat(panel.getAttribute('data-speed')) || 1;
    
    gsap.to(panel, {
      yPercent: speed * 22,
      rotateY: -18 + (speed * 4),
      rotateX: 10 - (speed * 2),
      ease: "none",
      scrollTrigger: {
        trigger: panel,
        start: "top bottom",
        end: "bottom top",
        scrub: true
      }
    });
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

  // Scene 1 (Hero) -> Scene 2 (Minerals Story)
  mainTimeline.to(scenes[0], { opacity: 0, autoAlpha: 0, scale: 0.96, duration: 1 })
              .to(scenes[1], { opacity: 1, autoAlpha: 1, scale: 1, duration: 1 }, "-=0.6")
              // Trigger text rise reveal in Chapter 2 on enter
              .fromTo('#scene-minerals .char-3d', 
                { rotateX: -90, opacity: 0, filter: "blur(12px)" },
                { rotateX: 0, opacity: 1, filter: "blur(0px)", duration: 0.8, stagger: 0.02, ease: "back.out(1.5)" },
                "-=0.5"
              );

  // Scene 2 (Minerals Story) -> Scene 3 (Atelier Formulation)
  mainTimeline.to(scenes[1], { opacity: 0, autoAlpha: 0, scale: 0.96, duration: 1 })
              .to(scenes[2], { opacity: 1, autoAlpha: 1, scale: 1, duration: 1 }, "-=0.6")
              // Stagger text rise reveal in Chapter 3
              .fromTo('#scene-formulation .char-3d', 
                { rotateX: -90, opacity: 0, filter: "blur(12px)" },
                { rotateX: 0, opacity: 1, filter: "blur(0px)", duration: 0.8, stagger: 0.02, ease: "back.out(1.5)" },
                "-=0.5"
              );

  // Scene 3 (Atelier Formulation) -> Scene 4 (Room Visualizer)
  mainTimeline.to(scenes[2], { opacity: 0, autoAlpha: 0, scale: 0.96, duration: 1 })
              .to(scenes[3], { opacity: 1, autoAlpha: 1, scale: 1, duration: 1 }, "-=0.6");

  // Scene 4 (Room Visualizer) -> Scene 5 (Swatch Catalog)
  mainTimeline.to(scenes[3], { opacity: 0, autoAlpha: 0, scale: 0.96, duration: 1 })
              .to(scenes[4], { opacity: 1, autoAlpha: 1, scale: 1, duration: 1 }, "-=0.6")
              .fromTo('#scene-catalog .char-3d', 
                { rotateX: -90, opacity: 0, filter: "blur(12px)" },
                { rotateX: 0, opacity: 1, filter: "blur(0px)", duration: 0.8, stagger: 0.02, ease: "back.out(1.5)" },
                "-=0.5"
              );

  // Navigation Links -> Smooth scroll to specific heights mapping the pinned scroll depth
  const navBtns = document.querySelectorAll('.nav-btn-scroll');
  navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const scene = btn.getAttribute('data-scene');
      let targetScroll = 0;
      if (scene === 'minerals') targetScroll = window.innerHeight; // 100vh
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
      if (scene === 'minerals') targetScroll = window.innerHeight;
      if (scene === 'visualizer') targetScroll = window.innerHeight * 3;

      lenis.scrollTo(targetScroll, { duration: 1.6 });
    });
  });
}

function initSceneTextSplits() {
  // Dynamically wrap header characters in 3D chars for flip-up entry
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
   10. INITIALIZATION
   ========================================================================== */
window.addEventListener('DOMContentLoaded', () => {
  // Pre-split texts for 3D flip-ups
  initSceneTextSplits();

  // Smooth scroll & canvas
  initSmoothScroll();
  initLiquidPaintCanvas();

  initPreloader(() => {
    animateHeroEntry();
    initScrollAnimations();
    initStoryStackScroll();
    initScrollytellingEngine(); // Build scrollytelling timelines after curtains rise
  });
  
  updateCursorPosition();
  initHoverEffects();
  initCardTiltEffects();
  initCanisterSwatches();
  initCanisterWidget();
  initRoomPainter();
  initCartEvents();
  initHeaderScroll();
});
