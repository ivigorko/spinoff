(() => {
  'use strict';
  const menuButton = document.querySelector('[data-menu]');
  const menu = document.querySelector('.navbar');
  const searchButton = document.querySelector('[data-search]');
  const search = document.querySelector('.search-panel');
  function closeMenu() { menu.classList.remove('open'); menuButton.setAttribute('aria-expanded', 'false'); }
  function closeSearch() { search.classList.remove('open'); searchButton.setAttribute('aria-expanded', 'false'); }
  menuButton.addEventListener('click', () => { const opened = menu.classList.toggle('open'); menuButton.setAttribute('aria-expanded', String(opened)); if (opened) closeSearch(); });
  searchButton.addEventListener('click', () => { const opened = search.classList.toggle('open'); searchButton.setAttribute('aria-expanded', String(opened)); if (opened) { closeMenu(); search.querySelector('input').focus(); } });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') { const wasSearch = search.classList.contains('open'); const wasMenu = menu.classList.contains('open'); closeMenu(); closeSearch(); if (wasSearch) searchButton.focus(); else if (wasMenu) menuButton.focus(); } });
  const query = new URLSearchParams(location.search);
  if (!window.gsap || !window.ScrollTrigger || query.has('static')) return;
  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  const media = gsap.matchMedia();
  const hero = document.querySelector('.cinema-hero');
  const journey = document.querySelector('.journey');
  const scenes = gsap.utils.toArray('.journey-scene');
  const chapterButtons = gsap.utils.toArray('[data-chapter]');
  const refresh = () => ScrollTrigger.refresh();
  function setChapter(index) {
    scenes.forEach((scene, i) => { scene.inert = i !== index; scene.setAttribute('aria-hidden', String(i !== index)); });
    chapterButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    document.querySelector('.journey-pagination b').textContent = `0${index + 1}`;
    journey.dataset.chapter = String(index);
  }
  document.fonts.ready.then(() => {
    media.add({ motion: '(prefers-reduced-motion: no-preference)', desktop: '(min-width: 701px)', tall: '(min-height: 700px)' }, (context) => {
      if (!context.conditions.motion) return undefined;
      document.documentElement.classList.add('motion-active');
      const desktop = context.conditions.desktop;
      const route = document.querySelector('.hero-route path');
      const length = route.getTotalLength();
      const entry = gsap.timeline({ defaults: { ease: 'power3.out' } });
      gsap.set(route, { strokeDasharray: length, strokeDashoffset: length });
      entry.fromTo('.hero-shutters i', { yPercent: 0 }, { yPercent: -105, duration: 1.25, stagger: 0.1, ease: 'power3.inOut' }, 0)
        .fromTo('.hero-landscape>img', { scale: 1.14 }, { scale: 1, duration: 1.8 }, 0)
        .fromTo('.title-line>span', { yPercent: 120, rotate: 2 }, { yPercent: 0, rotate: 0, duration: 1.05, stagger: 0.14 }, 0.42)
        .fromTo('.hero-postcard', { y: 110, x: 30, rotation: 13, autoAlpha: 0 }, { y: 0, x: 0, rotation: 5, autoAlpha: 1, duration: 1.15 }, 0.65)
        .to(route, { strokeDashoffset: 0, duration: 1.3, ease: 'power2.inOut' }, 0.7);
      gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.5 }, defaults: { ease: 'none' } })
        .to('.cinema-content', { y: desktop ? -70 : -28 }, 0)
        .to('.hero-landscape>img', { yPercent: 4, scale: 1.04 }, 0)
        .to('.hero-postcard', { y: -50, rotation: -3 }, 0);
      gsap.utils.toArray('.product').forEach((product, index) => {
        gsap.fromTo(product.querySelector('.product-image'), { clipPath: 'inset(0 0 100% 0)', y: 32 }, { clipPath: 'inset(0 0 0% 0)', y: 0, duration: 0.95, delay: (index % (desktop ? 4 : 2)) * 0.09, ease: 'power3.out', scrollTrigger: { trigger: product, start: 'top 88%', once: true } });
      });
      let journeyTimeline;
      const clickHandlers = [];
      if (context.conditions.tall) {
        journey.classList.add('is-cinematic');
        gsap.set(scenes, { autoAlpha: 1, zIndex: (i) => i + 1 });
        gsap.set(scenes.slice(1), { clipPath: 'inset(0 0 0 100%)' });
        setChapter(0);
        journeyTimeline = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            id: 'farm-journey', trigger: journey, start: 'top top', end: () => `+=${window.innerHeight * (desktop ? 2.6 : 2.3)}`,
            pin: '.journey-stage', scrub: 0.55, anticipatePin: 1, invalidateOnRefresh: true,
            onUpdate: (self) => { const index = self.progress < 0.36 ? 0 : self.progress < 0.74 ? 1 : 2; if (journey.dataset.chapter !== String(index)) setChapter(index); }
          }
        });
        journeyTimeline.addLabel('chapter0', 0)
          .to(scenes[0].querySelector('.journey-photo img'), { scale: 1.05, duration: 0.7 }, 0)
          .to(scenes[1], { clipPath: 'inset(0 0 0 0%)', duration: 0.85 }, 0.65)
          .fromTo(scenes[1].querySelector('.journey-photo img'), { scale: 1.16, xPercent: 5 }, { scale: 1, xPercent: 0, duration: 1.05 }, 0.65)
          .fromTo(scenes[1].querySelector('.journey-copy'), { x: desktop ? 50 : 18, opacity: 0.4 }, { x: 0, opacity: 1, duration: 0.55 }, 1.05)
          .addLabel('chapter1', 1.55)
          .to(scenes[2], { clipPath: 'inset(0 0 0 0%)', duration: 0.85 }, 1.85)
          .fromTo(scenes[2].querySelector('.journey-photo img'), { scale: 1.16, xPercent: 5 }, { scale: 1, xPercent: 0, duration: 1.05 }, 1.85)
          .fromTo(scenes[2].querySelector('.journey-copy'), { x: desktop ? 50 : 18, opacity: 0.4 }, { x: 0, opacity: 1, duration: 0.55 }, 2.25)
          .addLabel('chapter2', 2.8)
          .to('.journey-progress>span', { scaleX: 1, duration: 3.2 }, 0);
        chapterButtons.forEach((button) => {
          const handler = () => { const position = journeyTimeline.scrollTrigger.labelToScroll(`chapter${button.dataset.chapter}`); window.scrollTo({ top: position + 2, behavior: 'smooth' }); };
          button.addEventListener('click', handler); clickHandlers.push([button, handler]);
        });
      } else {
        scenes.forEach((scene) => gsap.fromTo(scene.querySelector('.journey-photo'), { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1, ease: 'power3.out', scrollTrigger: { trigger: scene, start: 'top 78%', once: true } }));
      }
      gsap.fromTo('.gift-corporate', { y: desktop ? 100 : 36, rotation: desktop ? 4 : 1.5 }, { y: 0, rotation: 0, ease: 'none', scrollTrigger: { trigger: '.gifts-grid', start: 'top 90%', end: 'bottom 78%', scrub: 0.65 } });
      gsap.fromTo('.visit-photo', { clipPath: 'inset(16% 9% 16% 9%)', scale: 0.97 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, ease: 'none', scrollTrigger: { trigger: '.visit', start: 'top 85%', end: 'top 20%', scrub: 0.6 } });
      gsap.fromTo('.visit h2', { x: desktop ? 48 : 16 }, { x: 0, ease: 'none', scrollTrigger: { trigger: '.visit', start: 'top 85%', end: 'top 20%', scrub: 0.6 } });
      document.querySelectorAll('img').forEach((image) => { if (!image.complete) image.addEventListener('load', refresh, { once: true }); });
      requestAnimationFrame(refresh);
      window.__farmMotion = { entry, journey: journeyTimeline, refresh };
      return () => {
        clickHandlers.forEach(([button, handler]) => button.removeEventListener('click', handler));
        journey.classList.remove('is-cinematic'); delete journey.dataset.chapter;
        scenes.forEach((scene) => { scene.inert = false; scene.removeAttribute('aria-hidden'); });
        document.documentElement.classList.remove('motion-active');
      };
    });
  });
  window.prepareStaticPreview = () => { media.revert(); document.documentElement.classList.add('static-preview'); };
  window.addEventListener('beforeprint', window.prepareStaticPreview);
})();
