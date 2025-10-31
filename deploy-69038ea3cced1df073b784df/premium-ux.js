// Premium UX Enhancements - Particles, Animations, and Interactive Effects

// Initialize all premium UX features
document.addEventListener('DOMContentLoaded', function() {
    initParticles();
    initRippleEffect();
    initScrollAnimations();
    initGlowEffects();
    initSpotlightEffect();
    initStatsCounter();
});

// ========== FLOATING PARTICLES ========== //
function initParticles() {
    const particlesContainer = document.getElementById('particlesContainer');
    if (!particlesContainer) return;
    
    const particleCount = 30;
    
    for (let i = 0; i < particleCount; i++) {
        createParticle(particlesContainer);
    }
}

function createParticle(container) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    
    // Random positioning
    particle.style.left = Math.random() * 100 + '%';
    particle.style.top = Math.random() * 100 + '%';
    
    // Random animation delay
    particle.style.animationDelay = Math.random() * 15 + 's';
    
    // Random size
    const size = Math.random() * 4 + 2;
    particle.style.width = size + 'px';
    particle.style.height = size + 'px';
    
    container.appendChild(particle);
}

// ========== RIPPLE EFFECT ON BUTTONS ========== //
function initRippleEffect() {
    const buttons = document.querySelectorAll('.glow-btn, .add-to-cart, .btn-primary');
    
    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            const ripple = document.createElement('span');
            ripple.className = 'ripple-effect';
            
            const rect = button.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = x + 'px';
            ripple.style.top = y + 'px';
            
            button.appendChild(ripple);
            
            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    });
}

// ========== SCROLL ANIMATIONS ========== //
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observe all feature items and product cards
    const animatedElements = document.querySelectorAll('.feature-item-enhanced, .product-card-enhanced');
    animatedElements.forEach((el, index) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = `all 0.6s ease ${index * 0.1}s`;
        observer.observe(el);
    });
}

// ========== GLOW EFFECTS ON HOVER ========== //
function initGlowEffects() {
    const glowCards = document.querySelectorAll('.glow-card');
    
    glowCards.forEach(card => {
        card.addEventListener('mousemove', function(e) {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            card.style.setProperty('--mouse-x', x + 'px');
            card.style.setProperty('--mouse-y', y + 'px');
        });
    });
}

// ========== SPOTLIGHT EFFECT ========== //
function initSpotlightEffect() {
    const spotlightContainers = document.querySelectorAll('.spotlight-container');
    
    spotlightContainers.forEach(container => {
        container.addEventListener('mousemove', function(e) {
            const rect = container.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const y = ((e.clientY - rect.top) / rect.height) * 100;
            
            const spotlight = container.querySelector('::after');
            if (spotlight) {
                container.style.setProperty('--spotlight-x', x + '%');
                container.style.setProperty('--spotlight-y', y + '%');
            }
        });
    });
}

// ========== SMOOTH SCROLL TO SECTIONS ========== //
function smoothScrollTo(targetId) {
    const target = document.querySelector(targetId);
    if (target) {
        target.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

// ========== PARALLAX EFFECT ENHANCEMENT ========== //
window.addEventListener('scroll', function() {
    const scrolled = window.pageYOffset;
    const parallaxElements = document.querySelectorAll('.parallax-bg');
    
    parallaxElements.forEach(element => {
        const speed = element.dataset.speed || 0.5;
        element.style.transform = `translateY(${scrolled * speed}px)`;
    });
});

// ========== GRADIENT BORDER ANIMATION ========== //
function initGradientBorders() {
    const gradientBorders = document.querySelectorAll('.gradient-border');
    
    gradientBorders.forEach(border => {
        let angle = 0;
        setInterval(() => {
            angle = (angle + 1) % 360;
            border.style.setProperty('--gradient-angle', angle + 'deg');
        }, 20);
    });
}

// ========== LOADING SHIMMER EFFECT ========== //
function showShimmer(element) {
    element.classList.add('shimmer-effect');
    setTimeout(() => {
        element.classList.remove('shimmer-effect');
    }, 2000);
}

// ========== NEON PULSE EFFECT ========== //
function initNeonPulse() {
    const neonElements = document.querySelectorAll('.neon-border');
    
    neonElements.forEach((element, index) => {
        element.style.animationDelay = (index * 0.2) + 's';
    });
}

// ========== GLASS PANEL TILT EFFECT ========== //
function initGlassPanelTilt() {
    const glassPanels = document.querySelectorAll('.glass-panel-hover');
    
    glassPanels.forEach(panel => {
        panel.addEventListener('mousemove', function(e) {
            const rect = panel.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = (y - centerY) / 10;
            const rotateY = (centerX - x) / 10;
            
            panel.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(10px)`;
        });
        
        panel.addEventListener('mouseleave', function() {
            panel.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateZ(0)';
        });
    });
}

// ========== FEATURE ICON ROTATION ========== //
function initIconRotation() {
    const iconGlows = document.querySelectorAll('.icon-glow');
    
    iconGlows.forEach(icon => {
        icon.addEventListener('mouseenter', function() {
            const iconElement = icon.querySelector('i');
            if (iconElement) {
                iconElement.style.transform = 'rotate(360deg) scale(1.2)';
            }
        });
        
        icon.addEventListener('mouseleave', function() {
            const iconElement = icon.querySelector('i');
            if (iconElement) {
                iconElement.style.transform = 'rotate(0deg) scale(1)';
            }
        });
    });
}

// ========== TEXT GLOW INTENSITY ========== //
function initTextGlowIntensity() {
    const textGlows = document.querySelectorAll('.text-glow');
    
    textGlows.forEach(text => {
        text.addEventListener('mouseenter', function() {
            text.style.textShadow = `
                0 0 20px rgba(98, 0, 234, 1),
                0 0 30px rgba(98, 0, 234, 0.8),
                0 0 40px rgba(98, 0, 234, 0.6),
                0 0 50px rgba(98, 0, 234, 0.4)
            `;
        });
        
        text.addEventListener('mouseleave', function() {
            text.style.textShadow = '';
        });
    });
}

// ========== SECTION DIVIDER ANIMATION ========== //
function initSectionDividers() {
    const dividers = document.querySelectorAll('.section-divider');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'scaleX(1)';
            }
        });
    }, { threshold: 0.5 });
    
    dividers.forEach(divider => {
        divider.style.opacity = '0';
        divider.style.transform = 'scaleX(0)';
        divider.style.transition = 'all 1s ease';
        observer.observe(divider);
    });
}

// Initialize additional effects
setTimeout(() => {
    initGradientBorders();
    initNeonPulse();
    initGlassPanelTilt();
    initIconRotation();
    initTextGlowIntensity();
    initSectionDividers();
}, 100);

// ========== STATS COUNTER ANIMATION ========== //
function initStatsCounter() {
    const statNumbers = document.querySelectorAll('.stat-number');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.classList.contains('counted')) {
                entry.target.classList.add('counted');
                animateCounter(entry.target);
            }
        });
    }, { threshold: 0.5 });

    statNumbers.forEach(stat => observer.observe(stat));
}

function animateCounter(element) {
    const target = parseFloat(element.dataset.count);
    const duration = 2000; // 2 seconds
    const increment = target / (duration / 16); // 60fps
    let current = 0;

    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }

        // Format number based on value
        if (target >= 1000) {
            element.textContent = Math.floor(current).toLocaleString() + '+';
        } else if (target < 10) {
            element.textContent = current.toFixed(1);
        } else {
            element.textContent = Math.floor(current).toLocaleString();
        }
    }, 16);
}

// Export functions for external use
window.premiumUX = {
    smoothScrollTo,
    showShimmer,
    createParticle,
    animateCounter
};

