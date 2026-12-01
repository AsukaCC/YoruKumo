// YoruKumo 主题 GSAP 动画与 @asukacc/liquid-sc 液态玻璃光学微交互控制脚本
document.addEventListener('DOMContentLoaded', function () {
  // ==========================================
  // 0. @asukacc/liquid-sc iOS 26 光学折射透镜与焦散波纹交互
  // ==========================================
  (function initLiquidPointerMotion() {
    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const selectors = [
      '.nav-list a',
      '.sankey-tab',
      '.reset-filter-btn',
      '.pagination-item:not(.disabled)',
      '.about-links .link-item',
      '.to-top',
      '.tag-toggle-btn',
      '.post-nav-prev',
      '.post-nav-next'
    ].join(', ');

    const targets = document.querySelectorAll(selectors);
    if (!targets.length) return;

    function updateCoords(el, clientX, clientY, pullStrength) {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      el.style.setProperty('--liquid-x', x.toFixed(1) + 'px');
      el.style.setProperty('--liquid-y', y.toFixed(1) + 'px');
      const nx = Math.max(-1, Math.min(1, (x / rect.width - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, (y / rect.height - 0.5) * 2));
      el.style.setProperty('--liquid-tx', (nx * pullStrength).toFixed(2) + 'px');
      el.style.setProperty('--liquid-ty', (ny * (pullStrength * 0.75)).toFixed(2) + 'px');
    }

    function resetPull(el) {
      el.style.setProperty('--liquid-tx', '0px');
      el.style.setProperty('--liquid-ty', '0px');
    }

    function toggleAttr(el, attr) {
      el.setAttribute(attr, el.getAttribute(attr) === 'a' ? 'b' : 'a');
    }

    targets.forEach(function (el) {
      el.classList.add('liquid-interactive');

      el.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'mouse') {
          updateCoords(el, e.clientX, e.clientY, 1.4);
        }
      });

      el.addEventListener('pointerdown', function (e) {
        updateCoords(el, e.clientX, e.clientY, 1.8);
        el.setAttribute('data-liquid-pressed', 'true');
        toggleAttr(el, 'data-liquid-ripple');
      });

      el.addEventListener('pointerup', function (e) {
        el.removeAttribute('data-liquid-pressed');
        toggleAttr(el, 'data-liquid-settle');
        if (e.pointerType !== 'mouse') resetPull(el);
      });

      el.addEventListener('pointerleave', function () {
        el.removeAttribute('data-liquid-pressed');
        resetPull(el);
      });

      el.addEventListener('pointercancel', function () {
        el.removeAttribute('data-liquid-pressed');
        resetPull(el);
      });

      el.addEventListener('blur', function () {
        el.removeAttribute('data-liquid-pressed');
        resetPull(el);
      });
    });
  })();

  // 1. 获取全局注入的主题 GSAP 配置
  const config = (window.SITE_CONFIG && window.SITE_CONFIG.gsap) || {
    enable: true,
    entrance_stagger: 0.08,
    scroll_trigger: true,
    parallax: true,
    hover_effect: true
  };

  // 如果未启用 GSAP 或 GSAP 未加载，则添加 no-gsap 类并退出
  if (!config.enable || typeof gsap === 'undefined') {
    document.documentElement.classList.add('no-gsap');
    return;
  }

  // 注册 ScrollTrigger 插件
  if (typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  } else {
    config.scroll_trigger = false;
    config.parallax = false;
  }

  // ==========================================
  // 2. 头部导航栏 Logo 微交互
  // ==========================================
  const header = document.getElementById('header-container');
  if (header && config.hover_effect) {
    const logo = document.querySelector('.logo');
    if (logo) {
      logo.addEventListener('mouseenter', () => {
        gsap.to(logo, { scale: 1.04, duration: 0.3, ease: 'back.out(2.2)' });
      });
      logo.addEventListener('mouseleave', () => {
        gsap.to(logo, { scale: 1, duration: 0.3, ease: 'power2.out' });
      });
    }
  }

  // ==========================================
  // 3. 轮播图 / Banner (Swiper) Parallax 视差与入场
  // ==========================================
  const swiperImg = document.querySelector('#swiper-container img');
  if (swiperImg) {
    gsap.fromTo(swiperImg,
      { scale: 1.12 },
      { scale: 1, duration: 1.6, ease: 'power3.out' }
    );

    if (config.parallax) {
      gsap.to(swiperImg, {
        yPercent: 20,
        ease: 'none',
        scrollTrigger: {
          trigger: '#swiper-container',
          start: 'top top',
          end: 'bottom top',
          scrub: true
        }
      });
    }
  }

  // ==========================================
  // 4. 列表与内容卡片进场动画 (Stagger & ScrollTrigger)
  // ==========================================
  const animItems = gsap.utils.toArray('.timeline-item, .timeline-year-node, .post-list:not(.timeline-wrapper) > a > .postItem, .post-year, .tag-post-item, .tag-item, .page-title h2');

  if (animItems.length > 0) {
    const initialItems = [];
    const scrollItems = [];

    const viewportHeight = window.innerHeight;
    animItems.forEach(item => {
      const rect = item.getBoundingClientRect();
      if (rect.top < viewportHeight - 50) {
        initialItems.push(item);
      } else {
        scrollItems.push(item);
      }
    });

    if (initialItems.length > 0) {
      gsap.fromTo(initialItems,
        { opacity: 0, y: 28 },
        { opacity: 1, y: 0, duration: 0.72, stagger: config.entrance_stagger, ease: 'power3.out', delay: 0.2 }
      );
    }

    if (config.scroll_trigger && scrollItems.length > 0) {
      scrollItems.forEach(item => {
        gsap.fromTo(item,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: item,
              start: 'top 92%',
              toggleActions: 'play none none none'
            }
          }
        );
      });
    } else if (scrollItems.length > 0) {
      gsap.fromTo(scrollItems,
        { opacity: 0, y: 28 },
        { opacity: 1, y: 0, duration: 0.65, stagger: config.entrance_stagger, ease: 'power3.out', delay: 0.45 }
      );
    }
  }

  // ==========================================
  // 5. 液态玻璃卡片 Hover GSAP 交互（仅驱动位移/缩放与时间线节点联动，不覆盖液态玻璃材质）
  // ==========================================
  if (config.hover_effect) {
    const cards = document.querySelectorAll('.postItem, .tag-item, .tag-detail .tag-post-item');
    cards.forEach(card => {
      card.addEventListener('mouseenter', function () {
        gsap.to(card, {
          y: -4,
          scale: 1.008,
          duration: 0.32,
          ease: 'power2.out'
        });

        const timelineItem = card.closest('.timeline-item');
        if (timelineItem) {
          const dot = timelineItem.querySelector('.timeline-dot');
          if (dot) {
            gsap.to(dot, {
              scale: 1.35,
              duration: 0.3,
              ease: 'back.out(2)'
            });
          }
        }
      });

      card.addEventListener('mouseleave', function () {
        gsap.to(card, {
          y: 0,
          scale: 1,
          duration: 0.32,
          ease: 'power2.out'
        });

        const timelineItem = card.closest('.timeline-item');
        if (timelineItem) {
          const dot = timelineItem.querySelector('.timeline-dot');
          if (dot) {
            gsap.to(dot, {
              scale: 1,
              duration: 0.3,
              ease: 'power2.out'
            });
          }
        }
      });
    });
  }

  // ==========================================
  // 6. 关于页面入场时间轴与微交互
  // ==========================================
  const aboutMain = document.querySelector('.about-main');
  if (aboutMain) {
    const tl = gsap.timeline({ delay: 0.15 });

    const avatar = document.querySelector('.about-avatar');
    if (avatar) {
      tl.fromTo(avatar,
        { scale: 0.65, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.9, ease: 'elastic.out(1, 0.78)' }
      );
    }

    const name = document.querySelector('.about-name');
    if (name) {
      tl.fromTo(name,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.55, ease: 'power3.out' },
        '-=0.6'
      );
    }

    const desc = document.querySelector('.about-description');
    if (desc) {
      tl.fromTo(desc,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.55, ease: 'power3.out' },
        '-=0.4'
      );
    }

    const infoItems = document.querySelectorAll('.about-links h3, .about-links .link-item');
    if (infoItems.length > 0) {
      tl.fromTo(infoItems,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.45, stagger: 0.06, ease: 'power3.out' },
        '-=0.25'
      );
    }

    if (config.hover_effect) {
      const linkItems = document.querySelectorAll('.about-links .link-item');
      linkItems.forEach(item => {
        const icon = item.querySelector('.icon');
        item.addEventListener('mouseenter', () => {
          if (icon) {
            gsap.to(icon, { scale: 1.12, rotation: 8, duration: 0.28, ease: 'power2.out' });
          }
        });
        item.addEventListener('mouseleave', () => {
          if (icon) {
            gsap.to(icon, { scale: 1, rotation: 0, duration: 0.28, ease: 'power2.out' });
          }
        });
      });
    }
  }

  // ==========================================
  // 7. 按钮与导航微交互
  // ==========================================
  if (config.hover_effect) {
    const magneticButtons = document.querySelectorAll('.to-top, .tag-toggle-btn');
    magneticButtons.forEach(btn => {
      btn.addEventListener('mousemove', function (e) {
        const rect = btn.getBoundingClientRect();
        const distX = e.clientX - (rect.left + rect.width / 2);
        const distY = e.clientY - (rect.top + rect.height / 2);
        gsap.to(btn, {
          x: distX * 0.25,
          y: distY * 0.25,
          scale: 1.08,
          duration: 0.3,
          ease: 'power2.out'
        });
      });

      btn.addEventListener('mouseleave', function () {
        gsap.to(btn, {
          x: 0,
          y: 0,
          scale: 1,
          duration: 0.55,
          ease: 'elastic.out(1.15, 0.45)'
        });
      });
    });

    const pagItems = document.querySelectorAll('.pagination-item:not(.disabled)');
    pagItems.forEach(item => {
      const icon = item.querySelector('.pagination-icon');
      const isPrev = item.classList.contains('prev');

      item.addEventListener('mouseenter', () => {
        if (icon) gsap.to(icon, { x: isPrev ? -3 : 3, duration: 0.24, ease: 'power2.out' });
      });

      item.addEventListener('mouseleave', () => {
        if (icon) gsap.to(icon, { x: 0, duration: 0.24, ease: 'power2.out' });
      });
    });

    const viewAllLinks = document.querySelectorAll('.view-all-link');
    viewAllLinks.forEach(link => {
      const arrow = link.querySelector('i');
      link.addEventListener('mouseenter', () => {
        if (arrow) gsap.to(arrow, { x: 4, duration: 0.25, ease: 'power2.out' });
      });
      link.addEventListener('mouseleave', () => {
        if (arrow) gsap.to(arrow, { x: 0, duration: 0.25, ease: 'power2.out' });
      });
    });
  }
});
