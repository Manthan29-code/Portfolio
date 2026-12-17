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

    window.addEventListener('pageshow', (event) => {
        if (event.persisted) {
            document.body.classList.remove('page-leaving');
            if (sweepEl) sweepEl.classList.remove('active');
            const activeLink = navMenu ? navMenu.querySelector('.nav-link.active') : null;
            if (activeLink) moveIndicatorTo(activeLink, true);
        }
    });

    // Progressive Lazy Scroll Reveal & Chat-Style Token Streaming
    if (!prefersReducedMotion && 'IntersectionObserver' in window) {
        // Split text nodes inside headings/paragraphs into streamable word tokens (preserves inner spans like .highlight)
        function prepareStreamText(el, baseDelayMs = 0, stepMs = 26) {
            if (!el || el.dataset.lgStreamPrepared) return 0;
            el.dataset.lgStreamPrepared = '1';

            let wordIndex = 0;
            const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
            const textNodes = [];
            while (walker.nextNode()) {
                if (walker.currentNode.nodeValue.trim().length > 0) {
                    textNodes.push(walker.currentNode);
                }
            }

            textNodes.forEach((textNode) => {
                const parts = textNode.nodeValue.split(/(\s+)/);
                const frag = document.createDocumentFragment();
                parts.forEach((part) => {
                    if (!part) return;
                    if (/^\s+$/.test(part)) {
                        frag.appendChild(document.createTextNode(part));
                    } else {
                        const span = document.createElement('span');
                        span.className = 'lg-stream-word';
                        span.textContent = part;
                        span.style.setProperty('--w-delay', `${baseDelayMs + wordIndex * stepMs}ms`);
                        frag.appendChild(span);
                        wordIndex++;
                    }
                });
                textNode.parentNode.replaceChild(frag, textNode);
            });

            return wordIndex * stepMs;
        }

        // Stream Hero text immediately on load like a chat answer
        const heroText = document.querySelector('.hero-text');
        if (heroText) {
            let offset = 40;
            const heroNodes = heroText.querySelectorAll('h1, h2, p');
            heroNodes.forEach((node) => {
                const dur = prepareStreamText(node, offset, 28);
                offset += Math.min(dur, 420);
            });
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    heroNodes.forEach((node) => node.classList.add('lg-stream-active'));
                });
            });
        }

        const streamTextSelector = '.about-summary-text h2, .about-bio, .about-hero h1, .about-text h2, .about-text > p, .projects-hero h1, .projects-hero p, .contact-hero h1, .contact-hero p, .contact-info h2, .contact-info > p';
        const streamObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('lg-stream-active');
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.12 });

        document.querySelectorAll(streamTextSelector).forEach((el) => {
            prepareStreamText(el, 30, 22);
            streamObserver.observe(el);
        });

        const revealSelector = [
            '.about-summary-image',
            '.about-actions',
            '.skills-header',
            '.skills-categories-container',
            '.timeline h2',
            '.highlight-item',
            '.detail-item',
            '.contact-item',
            '.contact-form-container',
            '.project-card',
            '.skill-card',
            '.timeline-item',
            '.footer'
        ].join(', ');

        const revealObserver = new IntersectionObserver((entries, observer) => {
            let batchIndex = 0;
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const el = entry.target;
                const delay = Math.min(batchIndex, 6) * 65;
                el.style.setProperty('--lg-delay', `${delay}ms`);
                el.classList.add('lg-visible');
                observer.unobserve(el);
                batchIndex++;
            });
        }, {
            threshold: 0.06,
            rootMargin: '0px 0px -30px 0px'
        });

        function observeRevealTargets(root = document) {
            root.querySelectorAll(revealSelector).forEach((el) => {
                if (el.dataset.lgObserved) return;
                el.dataset.lgObserved = '1';
                const rect = el.getBoundingClientRect();
                el.classList.add('lg-reveal');
                if (rect.top > window.innerHeight * 0.94) {
                    revealObserver.observe(el);
                } else {
                    requestAnimationFrame(() => el.classList.add('lg-visible'));
                }
            });
        }

        observeRevealTargets();

        const mutationObserver = new MutationObserver((mutations) => {
            mutations.forEach((m) => {
                m.addedNodes.forEach((node) => {
                    if (node.nodeType !== 1) return;
                    if (node.matches && node.matches(revealSelector)) {
                        observeRevealTargets(node.parentElement || document);
                    } else if (node.querySelectorAll) {
                        observeRevealTargets(node);
                    }
                });
            });
        });
        mutationObserver.observe(document.body, { childList: true, subtree: true });
    }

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
