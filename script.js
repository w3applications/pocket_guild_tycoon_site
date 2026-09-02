/* ============================================
   SCROLL REVEAL — Intersection Observer
   ============================================ */
const revealElements = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    revealObserver.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.1, rootMargin: '0px 0px -60px 0px' }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
} else {
    // Old browsers: show everything immediately rather than hiding content.
    revealElements.forEach((el) => el.classList.add('visible'));
}

/* ============================================
   NAVBAR — Scroll effect + Mobile toggle
   ============================================ */
const navbar = document.getElementById('main-nav');
const navToggle = document.getElementById('nav-toggle');
const navMenu = document.getElementById('nav-menu');

const updateNavbar = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
};
window.addEventListener('scroll', updateNavbar, { passive: true });
updateNavbar();

function setMenuOpen(open) {
    navToggle.classList.toggle('active', open);
    navMenu.classList.toggle('active', open);
    navToggle.setAttribute('aria-expanded', String(open));
}

navToggle.addEventListener('click', () => {
    setMenuOpen(!navMenu.classList.contains('active'));
});

// Close mobile menu on link click
navMenu.querySelectorAll('.nav-link').forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
});

// Close on Escape
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMenu.classList.contains('active')) {
        setMenuOpen(false);
        navToggle.focus();
    }
});

// Close when clicking outside the menu
document.addEventListener('click', (e) => {
    if (!navMenu.classList.contains('active')) return;
    if (navMenu.contains(e.target) || navToggle.contains(e.target)) return;
    setMenuOpen(false);
});

/* ============================================
   SMOOTH SCROLL — Anchor links
   ============================================ */
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
        const targetId = anchor.getAttribute('href');
        if (targetId === '#') return;
        const target = document.querySelector(targetId);
        if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

/* ============================================
   PARTICLE CANVAS — Floating ambient particles
   ============================================ */
const canvas = document.getElementById('particle-canvas');
const ctx = canvas.getContext('2d');

let particles = [];
let animationId;
let canvasWidth, canvasHeight;

function resizeCanvas() {
    const hero = document.getElementById('hero');
    canvasWidth = canvas.width = hero.offsetWidth;
    canvasHeight = canvas.height = hero.offsetHeight;
}

class Particle {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = Math.random() * canvasWidth;
        this.y = Math.random() * canvasHeight;
        this.size = Math.random() * 2.5 + 0.5;
        this.speedX = (Math.random() - 0.5) * 0.3;
        this.speedY = (Math.random() - 0.5) * 0.3;
        this.opacity = Math.random() * 0.5 + 0.1;
        this.fadeSpeed = Math.random() * 0.005 + 0.002;
        this.fadeDirection = 1;
        // Gold-ish hue between warm amber and bright gold
        this.hue = 35 + Math.random() * 15;
        this.saturation = 80 + Math.random() * 20;
        this.lightness = 50 + Math.random() * 20;
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;

        // Gentle breathing opacity
        this.opacity += this.fadeSpeed * this.fadeDirection;
        if (this.opacity >= 0.6) this.fadeDirection = -1;
        if (this.opacity <= 0.05) this.fadeDirection = 1;

        // Wrap around edges
        if (this.x < -10) this.x = canvasWidth + 10;
        if (this.x > canvasWidth + 10) this.x = -10;
        if (this.y < -10) this.y = canvasHeight + 10;
        if (this.y > canvasHeight + 10) this.y = -10;
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${this.hue}, ${this.saturation}%, ${this.lightness}%, ${this.opacity})`;
        ctx.fill();

        // Subtle glow
        if (this.size > 1.5) {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size * 3, 0, Math.PI * 2);
            ctx.fillStyle = `hsla(${this.hue}, ${this.saturation}%, ${this.lightness}%, ${this.opacity * 0.15})`;
            ctx.fill();
        }
    }
}

function initParticles() {
    particles = [];
    const count = Math.min(80, Math.floor((canvasWidth * canvasHeight) / 15000));
    for (let i = 0; i < count; i++) {
        particles.push(new Particle());
    }
}

function animateParticles() {
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    particles.forEach((p) => {
        p.update();
        p.draw();
    });
    animationId = requestAnimationFrame(animateParticles);
}

// Respect reduced motion preference
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function startParticles() {
    if (prefersReducedMotion.matches) return;
    resizeCanvas();
    initParticles();
    animateParticles();
}

// Pause the animation loop while the tab is hidden
document.addEventListener('visibilitychange', () => {
    if (prefersReducedMotion.matches) return;
    if (document.hidden) {
        cancelAnimationFrame(animationId);
    } else {
        animateParticles();
    }
});

window.addEventListener('resize', () => {
    cancelAnimationFrame(animationId);
    resizeCanvas();
    initParticles();
    if (!prefersReducedMotion.matches) {
        animateParticles();
    }
});

startParticles();
