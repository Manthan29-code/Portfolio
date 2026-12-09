/* ==========================================================================
   Portfolio Animations: Lenis Smooth Scroll + GSAP ScrollTrigger + Canvas
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // 0. Smooth Slideshow Page Transitions (Enter & Exit)
    document.body.classList.add('page-entering');
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            document.body.classList.remove('page-entering');
        });
    });

    window.addEventListener('pageshow', (event) => {
        if (event.persisted) {
            document.body.classList.remove('page-leaving', 'page-entering');
        }
    });

    document.querySelectorAll('.nav-link, .nav-logo a').forEach((link) => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto:') || link.target === '_blank') {
                return;
            }
            const currentFile = window.location.pathname.split('/').pop() || 'index.html';
            if (href === currentFile) {
                return;
            }
            e.preventDefault();
            document.body.classList.add('page-leaving');
            setTimeout(() => {
                window.location.href = href;
            }, 280);
        });
    });

    // 1. Initialize Lucide Icons
    if (window.lucide) {
        window.lucide.createIcons();
    }

    // 2. Initialize Lenis Smooth Scroll
    let lenis = null;
    if (window.Lenis) {
        lenis = new Lenis({
            duration: 1.15,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true
        });

        function raf(time) {
            lenis.raf(time);
            requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);

        if (window.gsap && window.ScrollTrigger) {
            lenis.on('scroll', ScrollTrigger.update);
        }
    }

    // 3. Top Scroll Progress Bar & Navbar State
    const progressBar = document.querySelector('.scroll-progress');
    const navbar = document.querySelector('.navbar');

    window.addEventListener('scroll', () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        if (progressBar && docHeight > 0) {
            progressBar.style.width = `${(scrollTop / docHeight) * 100}%`;
        }
        if (navbar) {
            navbar.classList.toggle('scrolled', scrollTop > 40);
        }
    }, { passive: true });

    // 4. Interactive Dot-Grid Hero Canvas (21st.dev Quordix Hero inspired)
    const canvas = document.getElementById('hero-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let width, height, dots = [];
        const mouse = { x: -1000, y: -1000 };
        const spacing = 34;

        function initCanvas() {
            width = canvas.width = canvas.parentElement.offsetWidth;
            height = canvas.height = canvas.parentElement.offsetHeight;
            dots = [];
            for (let x = spacing / 2; x < width; x += spacing) {
                for (let y = spacing / 2; y < height; y += spacing) {
                    dots.push({ x, y, baseRadius: 1.3 });
                }
            }
        }

        function drawDots() {
            ctx.clearRect(0, 0, width, height);
            for (let i = 0; i < dots.length; i++) {
                const d = dots[i];
                const dx = mouse.x - d.x;
                const dy = mouse.y - d.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                const maxDist = 140;

                if (dist < maxDist) {
                    const factor = 1 - dist / maxDist;
                    const radius = d.baseRadius + factor * 2.6;
                    ctx.fillStyle = `rgba(0, 210, 168, ${0.18 + factor * 0.65})`;
                    ctx.beginPath();
                    ctx.arc(d.x, d.y, radius, 0, Math.PI * 2);
                    ctx.fill();
                } else {
                    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
                    ctx.beginPath();
                    ctx.arc(d.x, d.y, d.baseRadius, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
            requestAnimationFrame(drawDots);
        }

        canvas.parentElement.addEventListener('mousemove', (e) => {
            const rect = canvas.getBoundingClientRect();
            mouse.x = e.clientX - rect.left;
            mouse.y = e.clientY - rect.top;
        });

        canvas.parentElement.addEventListener('mouseleave', () => {
            mouse.x = -1000;
            mouse.y = -1000;
        });

        window.addEventListener('resize', initCanvas);
        initCanvas();
        drawDots();
    }

    // 5. Bento Card Mouse-Glow & Micro-Animations
    document.querySelectorAll('.bento-card').forEach((card) => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
            card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
        });
    });

    // Bento AI Glyph Pulse
    const aiGlyph = document.getElementById('bento-ai-glyph');
    if (aiGlyph) {
        let scaled = false;
        setInterval(() => {
            scaled = !scaled;
            aiGlyph.style.transform = scaled ? 'scale(1.18)' : 'scale(1)';
        }, 2000);
    }

    // Bento Layout Grid Morph
    const layoutGrid = document.getElementById('bento-layout-grid');
    if (layoutGrid) {
        const states = ['', 'cols-3', 'cols-1'];
        let idx = 0;
        setInterval(() => {
            idx = (idx + 1) % states.length;
            layoutGrid.className = `bento-layout-grid ${states[idx]}`.trim();
        }, 2400);
    }

    // Bento Security Shields Sequence
    const shieldBoxes = document.querySelectorAll('.bento-shield-box');
    if (shieldBoxes.length) {
        let activeIdx = 0;
        setInterval(() => {
            shieldBoxes.forEach((box, i) => {
                box.classList.toggle('active', i <= activeIdx);
            });
            activeIdx = (activeIdx + 1) % (shieldBoxes.length + 1);
            if (activeIdx === 0) {
                shieldBoxes.forEach((box) => box.classList.remove('active'));
            }
        }, 750);
    }

    // Bento Speed Bar Animation
    const speedFill = document.getElementById('bento-speed-fill');
    if (speedFill) {
        const speedObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    speedFill.style.width = '96%';
                }
            });
        }, { threshold: 0.4 });
        speedObserver.observe(speedFill);
    }

    // 6. 3D Subtle Tilt on Profile Image
    const profileImg = document.querySelector('.profile-img');
    if (profileImg) {
        profileImg.addEventListener('mousemove', (e) => {
            const rect = profileImg.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            profileImg.style.transform = `perspective(900px) rotateY(${x * 12}deg) rotateX(${-y * 12}deg) scale(1.03)`;
        });
        profileImg.addEventListener('mouseleave', () => {
            profileImg.style.transform = 'perspective(900px) rotateY(0deg) rotateX(0deg) scale(1)';
        });
    }

    // 7. GSAP Hero & ScrollTrigger Animations
    if (window.gsap) {
        if (window.ScrollTrigger) {
            gsap.registerPlugin(ScrollTrigger);
        }

        // Hero Staggered Reveal
        const heroTl = gsap.timeline({ defaults: { ease: 'power3.out', duration: 0.85 } });
        if (document.querySelector('.hero-badge')) {
            heroTl.from('.hero-badge', { y: 24, opacity: 0 })
                  .from('.hero-text h1', { y: 30, opacity: 0 }, '-=0.55')
                  .from('.hero-text h2', { y: 24, opacity: 0 }, '-=0.6')
                  .from('.hero-text p', { y: 20, opacity: 0 }, '-=0.6')
                  .from('.hero-actions > *', { y: 18, opacity: 0, stagger: 0.12 }, '-=0.55')
                  .from('.hero-image', { scale: 0.9, opacity: 0, duration: 1 }, '-=0.75');
        }

        // Scroll-triggered reveals for sections and cards
        if (window.ScrollTrigger) {
            const scrollTargets = [
                '.bento-card',
                '.about-summary-image',
                '.about-summary-text',
                '.highlight-item',
                '.contact-info',
                '.contact-form-container',
                '.about-image',
                '.about-text'
            ];

            scrollTargets.forEach((selector) => {
                const els = gsap.utils.toArray(selector);
                if (els.length) {
                    gsap.from(els, {
                        scrollTrigger: {
                            trigger: els[0],
                            start: 'top 85%',
                            once: true
                        },
                        y: 32,
                        opacity: 0,
                        duration: 0.75,
                        stagger: 0.1,
                        ease: 'power3.out',
                        clearProps: 'transform,opacity'
                    });
                }
            });
        }
    }
});
