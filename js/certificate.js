/* ==========================================================================
   Certifications section: scroll reveal + accessible certificate lightbox
   ========================================================================== */
(function () {
    'use strict';

    document.addEventListener('DOMContentLoaded', function () {
        initReveal();
        initLightbox();
    });

    /* ----------------------------------------------------------------------
       Scroll reveal (progressive enhancement; content stays visible if JS off)
       ---------------------------------------------------------------------- */
    function initReveal() {
        var section = document.getElementById('certifications');
        if (!section) return;

        var items = Array.prototype.slice.call(section.querySelectorAll('.cert-reveal'));
        if (!items.length) return;

        // Enable the hidden initial state only when JS is running.
        section.classList.add('cert-anim');

        var reduceMotion = window.matchMedia &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (reduceMotion || !('IntersectionObserver' in window)) {
            items.forEach(function (el) { el.classList.add('is-visible'); });
            return;
        }

        // Subtle stagger based on order.
        items.forEach(function (el, i) {
            el.style.transitionDelay = Math.min(i, 6) * 80 + 'ms';
        });

        var observer = new IntersectionObserver(function (entries, obs) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

        items.forEach(function (el) { observer.observe(el); });
    }

    /* ----------------------------------------------------------------------
       Lightbox
       ---------------------------------------------------------------------- */
    function initLightbox() {
        var lightbox = document.getElementById('certLightbox');
        if (!lightbox) return;

        var triggers = document.querySelectorAll('[data-cert-open]');
        var closeEls = lightbox.querySelectorAll('[data-cert-close]');
        var dialog = lightbox.querySelector('.cert-lightbox__dialog');
        var closeBtn = lightbox.querySelector('.cert-lb-btn--close');
        var largeImg = lightbox.querySelector('.cert-lightbox__img');
        var largeLoaded = false;
        var lastFocused = null;
        var previousOverflow = '';

        var reduceMotion = window.matchMedia &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        function getFocusable() {
            return Array.prototype.slice.call(
                lightbox.querySelectorAll(
                    'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
                )
            ).filter(function (el) {
                return el.offsetParent !== null || el === document.activeElement;
            });
        }

        function loadLargeImage() {
            if (!largeImg || largeLoaded) return;
            var largeSrc = largeImg.getAttribute('data-cert-large');
            if (!largeSrc) return;
            largeLoaded = true;
            largeImg.addEventListener('error', function onError() {
                largeImg.removeEventListener('error', onError);
                // Graceful fallback to the optimized preview.
                if (largeImg.getAttribute('src') !== 'images/haccp-certificate-preview.jpg') {
                    largeImg.src = 'images/haccp-certificate-preview.jpg';
                }
            });
            largeImg.src = largeSrc;
        }

        function openLightbox(trigger) {
            lastFocused = trigger || document.activeElement;
            previousOverflow = document.body.style.overflow;
            document.body.style.overflow = 'hidden';

            lightbox.hidden = false;
            lightbox.setAttribute('aria-hidden', 'false');

            // Force the initial state before transitioning in.
            void lightbox.offsetWidth;
            lightbox.classList.add('is-open');

            loadLargeImage();

            window.addEventListener('keydown', onKeydown, true);

            window.setTimeout(function () {
                (closeBtn || dialog || lightbox).focus();
            }, reduceMotion ? 0 : 60);
        }

        function closeLightbox() {
            if (lightbox.hidden) return;

            lightbox.classList.remove('is-open');
            lightbox.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = previousOverflow;
            window.removeEventListener('keydown', onKeydown, true);

            var finish = function () {
                lightbox.hidden = true;
                if (lastFocused && typeof lastFocused.focus === 'function') {
                    lastFocused.focus();
                }
            };

            if (reduceMotion) {
                finish();
            } else {
                window.setTimeout(finish, 320);
            }
        }

        function onKeydown(event) {
            if (event.key === 'Escape' || event.key === 'Esc') {
                event.preventDefault();
                closeLightbox();
                return;
            }

            if (event.key === 'Tab') {
                var focusable = getFocusable();
                if (!focusable.length) return;
                var first = focusable[0];
                var last = focusable[focusable.length - 1];

                if (event.shiftKey && document.activeElement === first) {
                    event.preventDefault();
                    last.focus();
                } else if (!event.shiftKey && document.activeElement === last) {
                    event.preventDefault();
                    first.focus();
                }
            }
        }

        triggers.forEach(function (trigger) {
            trigger.addEventListener('click', function (event) {
                event.preventDefault();
                openLightbox(trigger);
            });
        });

        closeEls.forEach(function (el) {
            el.addEventListener('click', closeLightbox);
        });

        // Prevent clicks inside the dialog from reaching the backdrop handler.
        if (dialog) {
            dialog.addEventListener('click', function (event) {
                event.stopPropagation();
            });
        }
    }
})();
