/* ==========================================================================
   Liquid Glass Sliding Nav Capsule, Specular Highlight & Page Sweep
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 1. Sliding Liquid Glass Capsule in Navbar
    const navMenu = document.getElementById('nav-menu');
    let indicator = null;

    function moveIndicatorTo(link, instant = false) {
        if (!indicator || !link || !navMenu) return;
        const left = link.offsetLeft;
        const top = link.offsetTop;
        const width = link.offsetWidth;
        const height = link.offsetHeight;
        if (instant) {
            indicator.classList.add('no-anim');
        }
        indicator.style.width = `${width}px`;
        indicator.style.height = `${height}px`;
        indicator.style.transform = `translate3d(${left}px, ${top}px, 0)`;
        indicator.classList.add('ready');
        if (instant) {
            // Force reflow so subsequent moves animate smoothly
            void indicator.offsetWidth;
            indicator.classList.remove('no-anim');
        }
    }

    if (navMenu) {
        indicator = document.createElement('span');
        indicator.className = 'nav-glass-indicator';
        indicator.setAttribute('aria-hidden', 'true');
        navMenu.prepend(indicator);

        const activeLink = navMenu.querySelector('.nav-link.active');
        if (activeLink) {
            moveIndicatorTo(activeLink, true);
            navMenu.classList.add('has-indicator');
        }

        window.addEventListener('resize', () => {
            const currentActive = navMenu.querySelector('.nav-link.active');
            if (currentActive) moveIndicatorTo(currentActive, true);
        }, { passive: true });
    }

    // Re-align indicator when mobile hamburger menu opens
    const hamburger = document.getElementById('hamburger');
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            requestAnimationFrame(() => {
                const currentActive = navMenu.querySelector('.nav-link.active');
                if (currentActive) moveIndicatorTo(currentActive, true);
            });
        });
    }
    let sweepEl = document.querySelector('.lg-page-sweep');
    if (!sweepEl && !prefersReducedMotion) {
        sweepEl = document.createElement('div');
        sweepEl.className = 'lg-page-sweep';
        sweepEl.setAttribute('aria-hidden', 'true');
        document.body.appendChild(sweepEl);
    }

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
            if (sweepEl) sweepEl.classList.remove('active');
            const activeLink = navMenu ? navMenu.querySelector('.nav-link.active') : null;
            if (activeLink) moveIndicatorTo(activeLink, true);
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

            // Slide the Liquid Glass capsule to the clicked tab immediately
            if (navMenu && link.classList.contains('nav-link')) {
                navMenu.querySelectorAll('.nav-link').forEach((item) => item.classList.remove('active'));
                link.classList.add('active');
                moveIndicatorTo(link, false);
            } else if (navMenu) {
                const homeLink = navMenu.querySelector(`.nav-link[href="${href}"]`);
                if (homeLink) {
                    navMenu.querySelectorAll('.nav-link').forEach((item) => item.classList.remove('active'));
                    homeLink.classList.add('active');
                    moveIndicatorTo(homeLink, false);
                }
            }

            if (sweepEl) sweepEl.classList.add('active');
            document.body.classList.add('page-leaving');

            setTimeout(() => {
                window.location.href = href;
            }, 340);
        });
    });

    // 3. Pointer Specular Light Tracking on Liquid Glass Controls
    if (!prefersReducedMotion) {
        document.addEventListener('pointermove', (e) => {
            const target = e.target.closest('.btn-primary, .btn-secondary, .category-tab, .project-filter-btn, .social-link');
            if (!target) return;
            const rect = target.getBoundingClientRect();
            target.style.setProperty('--lg-x', `${e.clientX - rect.left}px`);
            target.style.setProperty('--lg-y', `${e.clientY - rect.top}px`);
        }, { passive: true });
    }

    // 4. Navbar Scrolled Glass Density
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        window.addEventListener('scroll', () => {
            navbar.classList.toggle('scrolled', window.scrollY > 40);
        }, { passive: true });
    }
});
