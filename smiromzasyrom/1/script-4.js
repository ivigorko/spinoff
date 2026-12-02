'use strict';
(function () {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  var mm = gsap.matchMedia();
  mm.add({motion:'(prefers-reduced-motion: no-preference)',desktop:'(min-width:640px)',mobile:'(max-width:639px)'}, function (context) {
    if (!context.conditions.motion) return;
    document.documentElement.classList.add('motion-ready');
    var mobile = context.conditions.mobile;
    var entrance = gsap.timeline({defaults:{ease:'power3.out'}});
    entrance.from('.hero-word span',{yPercent:112,duration:1.3},0);
    entrance.from('.cheese-frame',{xPercent:mobile ? 18 : 32,yPercent:13,rotation:16,scale:.82,duration:1.8},.18);
    entrance.from('.hero-provenance,.hero-copy,.hero-caption',{y:24,autoAlpha:0,stagger:.15,duration:.85},.45);
    entrance.from('.product-drawing',{rotation:-20,opacity:0,duration:1.4},.65);
    var heroScroll = gsap.timeline({scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:.7}});
    heroScroll.to('.hero-word',{xPercent:mobile ? -6 : -12,y:mobile ? -20 : -50,ease:'none'},0);
    heroScroll.to('.hero-object',{yPercent:mobile ? 6 : 12,rotation:mobile ? 2 : 5,scale:.94,ease:'none'},0);
    gsap.from('.product',{y:mobile ? 30 : 64,stagger:mobile ? .08 : .16,duration:.85,ease:'power3.out',scrollTrigger:{trigger:'.product-grid',start:'top 92%',once:true}});
    gsap.fromTo('.gifts-photo img',{scale:1.18,yPercent:-4},{scale:1,yPercent:4,ease:'none',scrollTrigger:{trigger:'.gifts-section',start:'top bottom',end:'bottom top',scrub:.8}});
    gsap.from('.gifts-copy h2',{clipPath:'inset(0 100% 0 0)',x:30,duration:1.1,ease:'power3.inOut',scrollTrigger:{trigger:'.gifts-copy',start:'top 85%',once:true}});
    gsap.fromTo('.origin-inset',{y:mobile ? 16 : 70,rotation:4},{y:mobile ? -12 : -60,rotation:-3,ease:'none',scrollTrigger:{trigger:'.origin-section',start:'top bottom',end:'bottom top',scrub:.8}});
    if (!mobile) {
      var time = gsap.timeline({scrollTrigger:{trigger:'.time-section',start:'top top',end:'+=105%',pin:'.time-stage',scrub:.6,anticipatePin:1,invalidateOnRefresh:true}});
      time.to('.time-photo',{clipPath:'circle(90% at 74% 44%)',ease:'none',duration:1},0);
      time.to('.time-first',{y:-45,autoAlpha:0,duration:.2},.4);
      time.from('.time-number',{autoAlpha:0,y:90,scale:.8,duration:.35},.4);
      time.from('.time-rule i',{scaleX:0,ease:'none',duration:1},0);
      time.to('.time-photo img',{scale:1.08,ease:'none',duration:1},0);
    } else {
      gsap.fromTo('.time-photo',{clipPath:'ellipse(24% 40% at 65% 50%)',y:35},{clipPath:'ellipse(47% 47% at 50% 50%)',y:0,ease:'none',scrollTrigger:{trigger:'.time-stage',start:'top 80%',end:'bottom 75%',scrub:.4}});
      gsap.from('.time-number',{y:44,duration:.9,ease:'power3.out',scrollTrigger:{trigger:'.time-number',start:'top 95%',once:true}});
    }
    gsap.from('.craft-stats>div',{y:24,stagger:.12,duration:.7,ease:'power3.out',scrollTrigger:{trigger:'.craft-stats',start:'top 92%',once:true}});
    gsap.from('.footer-top',{y:32,duration:.9,ease:'power3.out',scrollTrigger:{trigger:'.site-footer',start:'top 95%',once:true}});
    document.fonts.ready.then(function(){ScrollTrigger.refresh();});
    window.addEventListener('load',function(){ScrollTrigger.refresh();},{once:true});
    return function(){document.documentElement.classList.remove('motion-ready');};
  });
})();
