/* ==========================================================================
   Portfolio Motion: Slideshow Page Transitions, Lenis & Reduced-Motion GSAP
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 1. Slideshow Page Transitions (Enter & Exit)
    if (!prefersReducedMotion) {
        document.body.classList.add('page-entering');
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                document.body.classList.remove('page-entering');
            });
        });
    }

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
            if (href === currentFile || prefersReducedMotion) {
                return;
            }
            e.preventDefault();
            document.body.classList.add('page-leaving');
            setTimeout(() => {
                window.location.href = href;
            }, 260);
        });
    });

    // 2. Initialize Lucide Icons
    if (window.lucide) {
        window.lucide.createIcons();
    }

    // 3. Lenis Smooth Scroll
    let lenis = null;
    if (window.Lenis && !prefersReducedMotion) {
        lenis = new Lenis({
            duration: 1.05,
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

    // 4. Scroll Progress Line & Navbar State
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

    // 5. Restrained Fade-and-Rise Reveals (Single Ease-Out Curve)
    if (window.gsap && !prefersReducedMotion) {
        if (window.ScrollTrigger) {
            gsap.registerPlugin(ScrollTrigger);
        }

        const heroTl = gsap.timeline({ defaults: { ease: 'power2.out', duration: 0.38, clearProps: 'transform,opacity' } });
        if (document.querySelector('.hero-text')) {
            heroTl.from('.hero-text h1', { y: 10, opacity: 0 })
                  .from('.hero-text h2', { y: 8, opacity: 0 }, '-=0.28')
                  .from('.hero-actions > *', { y: 8, opacity: 0, stagger: 0.05 }, '-=0.26')
                  .from('.hero-image', { y: 10, opacity: 0 }, '-=0.3');
        }

        if (window.ScrollTrigger) {
            const scrollTargets = [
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
                            start: 'top 88%',
                            once: true
                        },
                        y: 10,
                        opacity: 0,
                        duration: 0.4,
                        stagger: 0.05,
                        ease: 'power2.out',
                        clearProps: 'transform,opacity'
                    });
                }
            });
        }
    }
});
