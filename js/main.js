/* ============================================================
   张涵菲 Winnie Zhang — 个人网站交互脚本（商务版）
   预加载 / 平滑滚动 / 计数动画 / 时间轴手风琴 /
   作品集文字目录（点击即下载） / 技能筛选 / 磁吸按钮 /
   ============================================================ */
(function () {
  'use strict';

  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const NOANIM = new URLSearchParams(location.search).has('noanim');
  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches || NOANIM;
  const FINE = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const NAV_H = 72;

  /* 锚点偏移 */
  $$('section[id]').forEach(s => { s.style.scrollMarginTop = NAV_H + 'px'; });

  /* ============ 1. 预加载 ============ */
  (function preloader() {
    const pre = $('#preloader');
    if (!pre) return;
    if (REDUCED) { document.body.classList.add('is-loaded'); pre.remove(); return; }
    const count = $('#preloader-count');
    const fill = $('#preloader-bar-fill');
    const t0 = performance.now();
    const D = 1400;
    let done = false;
    function finish() {
      if (done) return; done = true;
      document.body.classList.add('is-loaded');
      pre.classList.add('is-done');
      setTimeout(() => pre.remove(), 1100);
    }
    function tick(now) {
      if (done) return;
      const p = Math.min((now - t0) / D, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      count.textContent = String(Math.round(eased * 100)).padStart(2, '0');
      fill.style.width = (eased * 100) + '%';
      if (p < 1) requestAnimationFrame(tick);
      else { clearTimeout(failsafe); finish(); }
    }
    /* 兜底：若 rAF 因环境异常停摆，5 秒后强制完成 */
    const failsafe = setTimeout(finish, 5000);
    requestAnimationFrame(tick);
  })();

  /* ============ 2. 顶部进度 + 顶栏显隐 + 深色区适配 ============ */
  const progress = $('#scroll-progress');
  const header = $('#site-header');
  const skills = $('#skills');
  let lastY = 0;

  function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
    if (y > lastY && y > 260) header.classList.add('is-hidden');
    else header.classList.remove('is-hidden');
    lastY = y;
    if (skills) {
      const r = skills.getBoundingClientRect();
      header.classList.toggle('on-dark', r.top <= NAV_H && r.bottom > NAV_H);
    }
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ============ 3. 导航高亮 ============ */
  const navLinks = $$('.nav-link');
  const secObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const id = en.target.id;
      navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + id));
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  $$('main section[id]').forEach(s => secObs.observe(s));

  /* ============ 4. 移动端菜单 ============ */
  const burger = $('#burger'), overlay = $('#menu-overlay');
  function toggleMenu(open) {
    burger.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    overlay.classList.toggle('is-open', open);
    overlay.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('no-scroll', open);
  }
  burger.addEventListener('click', () => toggleMenu(!overlay.classList.contains('is-open')));
  $$('.menu-link').forEach(a => a.addEventListener('click', () => toggleMenu(false)));

  /* ============ 5. 入场动画 + 数字计数 ============ */
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add('is-visible');
      if (en.target.classList.contains('stat')) countUp(en.target);
      revealObs.unobserve(en.target);
    });
  }, { threshold: 0.25 });
  $$('.reveal, .stat').forEach(el => revealObs.observe(el));

  function countUp(stat) {
    const num = stat.querySelector('.stat-num');
    if (!num || num.dataset.done) return;
    num.dataset.done = '1';
    const target = parseInt(num.dataset.count, 10);
    const suffix = num.dataset.suffix || '';
    if (REDUCED) {
      num.innerHTML = target.toLocaleString('en-US') + (suffix ? '<em>' + suffix + '</em>' : '');
      return;
    }
    const t0 = performance.now(), D = 1600;
    (function tick(now) {
      const p = Math.min((now - t0) / D, 1);
      const v = Math.round(target * (1 - Math.pow(1 - p, 3)));
      num.innerHTML = v.toLocaleString('en-US') + (suffix ? '<em>' + suffix + '</em>' : '');
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }

  /* ============ 6. 时间轴：滚动填充 + 手风琴 ============ */
  (function timeline() {
    const tl = $('#timeline'), fill = $('#timeline-fill');
    if (tl && fill) {
      window.addEventListener('scroll', () => {
        const r = tl.getBoundingClientRect();
        const total = r.height - innerHeight;
        const done = total > 0 ? Math.min(Math.max(-r.top / total, 0), 1) : 1;
        fill.style.height = (done * 100) + '%';
      }, { passive: true });
    }
    $$('[data-project]').forEach(p => {
      const head = p.querySelector('.project-head');
      const toggle = () => {
        const open = p.classList.toggle('is-open');
        head.setAttribute('aria-expanded', String(open));
      };
      /* 点击标题区或关键词行都能展开项目详情 */
      head.addEventListener('click', toggle);
      const tags = p.querySelector('.project-tags');
      if (tags) tags.addEventListener('click', toggle);
    });
  })();

  /* ============ 7. 作品集（文字目录 · 点击即下载） ============ */
  const FOLIO_PPT = [
    {
      num: 'A·01', title: 'AI in Health · 人工智能与健康',
      desc: '研究生课程汇报：AI 健身助手 2（反馈风格）× 2（目标特征）组间实验设计，检验 AI 反馈对运动坚持的影响。',
      file: 'assets/download/AI-in-Health.pptx',
      fname: 'AI-in-Health-人工智能与健康.pptx',
      meta: 'PPTX · 24 页 · 约 7.8 MB'
    },
    {
      num: 'A·02', title: '感知觉 · 感官营销文献汇报',
      desc: '研究生课程文献综述汇报：梳理感官营销经典研究与前沿进展。',
      file: 'assets/download/Sensory-Marketing.pptx',
      fname: '感知觉-感官营销文献汇报.pptx',
      meta: 'PPTX · 12 页 · 约 22.7 MB'
    },
    {
      num: 'A·03', title: 'Meow Whisper · 产品设计概念',
      desc: '家庭陪伴沟通产品设计概念：从用户洞察到产品定义的完整呈现。',
      file: 'assets/download/Meow-Whisper.pptx',
      fname: 'Meow-Whisper-产品设计概念.pptx',
      meta: 'PPTX · 7 页 · 约 2.9 MB'
    },
    {
      num: 'A·04', title: 'POP MART · 泡泡玛特商业案例',
      desc: '潮流玩具赛道商业案例分析：增长逻辑、用户运营与风险复盘。',
      file: 'assets/download/POPMART-Case.pptx',
      fname: 'POPMART-泡泡玛特商业案例.pptx',
      meta: 'PPTX · 6 页 · 约 4.4 MB'
    }
  ];

  const FOLIO_REPORT = [
    {
      num: 'B·01', title: 'Vera 商业计划书',
      desc: 'AI 实证研究平台的市场分析全案：问卷调研、竞品对比与 SWOT 定位。',
      file: 'assets/pdf/vera商业计划书.pdf',
      fname: 'Vera商业计划书.pdf',
      meta: 'PDF · 约 2.2 MB',
      links: [{ label: '在线问卷 ↗', url: 'https://v.wjx.cn/vm/h4bb94L.aspx' }]
    },
    {
      num: 'B·02', title: '超级猩猩 · 商业案例',
      desc: '中欧国际工商学院案例精读：不办卡的健身房，互联网模式如何改造传统健身行业。',
      file: 'assets/download/SuperMonkey-Case.pdf',
      fname: '超级猩猩-商业案例.pdf',
      meta: 'PDF · 约 2.7 MB'
    },
    {
      num: 'B·03', title: '主动健康背景下上海健康产业发展的战略研究',
      desc: '围绕主动健康战略的产业研究：健康积分、行为激励与业态创新。',
      file: 'assets/download/Shanghai-Health-Industry.docx',
      fname: '上海健康产业发展规划研究.docx',
      meta: 'DOCX · 约 50 KB'
    },
    {
      num: 'B·04', title: '更多案例整理中',
      desc: '电商大促策划案、店铺运营复盘等案例即将上线。',
      pending: true
    }
  ];

  function renderFolio(listSel, items) {
    const list = $(listSel);
    if (!list) return;
    items.forEach(item => {
      const row = document.createElement('div');
      row.className = 'folio-row' + (item.pending ? ' is-pending' : '');
      if (item.pending) {
        row.innerHTML =
          '<span class="folio-num">' + item.num + '</span>' +
          '<span class="folio-main"><span class="folio-title">' + item.title + '</span>' +
          '<span class="folio-desc">' + item.desc + '</span></span>' +
          '<span class="pending-tag">整理中</span>';
      } else {
        const a = document.createElement('a');
        a.className = 'folio-row-inner';
        a.href = item.file;
        a.download = item.fname;
        a.setAttribute('aria-label', '下载：' + item.title);
        a.innerHTML =
          '<span class="folio-num">' + item.num + '</span>' +
          '<span class="folio-main"><span class="folio-title">' + item.title + '</span>' +
          '<span class="folio-desc">' + item.desc + '</span>' +
          '<span class="folio-sublinks">' +
          (item.links || []).map(l => {
            const sub = document.createElement('a');
            sub.href = l.url; sub.textContent = l.label;
            sub.target = '_blank'; sub.rel = 'noopener';
            return sub.outerHTML;
          }).join('') +
          '</span></span>' +
          '<span class="folio-meta">' + item.meta + '</span>' +
          '<span class="folio-btn">下载 <i>↓</i></span>';
        row.appendChild(a);
      }
      list.appendChild(row);
    });
  }
  renderFolio('#wall-ppt', FOLIO_PPT);
  renderFolio('#wall-report', FOLIO_REPORT);

  /* ============ 8. 星空画布（技能区背景） ============ */
  (function starfield() {
    const cv = $('#starfield');
    if (!cv || REDUCED) return;
    const ctx = cv.getContext('2d');
    let stars = [], raf = null, running = false;
    const mouse = { x: -9999, y: -9999 };

    function resize() {
      const r = cv.parentElement.getBoundingClientRect();
      cv.width = r.width; cv.height = r.height;
      const n = Math.min(Math.floor(cv.width * cv.height / 16000), 90);
      stars = Array.from({ length: n }, () => ({
        x: Math.random() * cv.width, y: Math.random() * cv.height,
        vx: (Math.random() - .5) * .16, vy: (Math.random() - .5) * .16,
        r: Math.random() * 1.4 + .4,
        warm: Math.random() < .15
      }));
    }
    function frame() {
      ctx.clearRect(0, 0, cv.width, cv.height);
      for (const s of stars) {
        s.x += s.vx; s.y += s.vy;
        if (s.x < 0 || s.x > cv.width) s.vx *= -1;
        if (s.y < 0 || s.y > cv.height) s.vy *= -1;
        const dxm = s.x - mouse.x, dym = s.y - mouse.y;
        const dm = Math.hypot(dxm, dym);
        if (dm < 120 && dm > 0) { s.x += (dxm / dm) * .5; s.y += (dym / dm) * .5; }
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = s.warm ? 'rgba(201,162,39,' + (.4 + Math.random() * .35) + ')' : 'rgba(255,255,255,.5)';
        ctx.fill();
      }
      for (let i = 0; i < stars.length; i++) {
        for (let j = i + 1; j < stars.length; j++) {
          const a = stars[i], b = stars[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 110) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = 'rgba(255,255,255,' + ((1 - d / 110) * .1) + ')';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      raf = requestAnimationFrame(frame);
    }
    function start() { if (!running) { running = true; raf = requestAnimationFrame(frame); } }
    function stop() { running = false; cancelAnimationFrame(raf); }
    const obs = new IntersectionObserver(en => en[0].isIntersecting ? start() : stop(), { threshold: 0.02 });
    obs.observe(cv);
    cv.parentElement.addEventListener('mousemove', e => {
      const r = cv.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    cv.parentElement.addEventListener('mouseleave', () => { mouse.x = -9999; mouse.y = -9999; });
    resize();
    window.addEventListener('resize', resize);
  })();

  /* ============ 9. 动态月亮：点击看流星 ============ */
  (function moon() {
    const m = $('#skills-moon');
    if (!m) return;
    let t = 0;
    m.addEventListener('click', () => {
      if (t) return;
      m.classList.add('is-shooting');
      t = setTimeout(() => { m.classList.remove('is-shooting'); t = 0; }, 950);
    });
  })();

  /* ============ 10. 技能筛选 ============ */
  $$('.skill-filter').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.skill-filter').forEach(b => b.classList.toggle('is-on', b === btn));
      const f = btn.dataset.filter;
      $$('.skill-bubble').forEach(b => b.classList.toggle('is-hide', f !== 'all' && b.dataset.cat !== f));
    });
  });

  /* ============ 11. 磁吸按钮 ============ */
  if (FINE && !REDUCED) {
    $$('[data-magnetic]').forEach(btn => {
      btn.addEventListener('mousemove', e => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) / r.width;
        const y = (e.clientY - r.top - r.height / 2) / r.height;
        btn.style.transform = 'translate(' + (x * 8) + 'px,' + (y * 6) + 'px)';
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  /* ============ 12. 邮箱复制 + toast ============ */
  (function interactions() {
    const copyBtn = $('#copy-mail');
    const toast = $('#toast');
    const MAIL = '15221385773@163.com';
    let toastTimer = 0;
    function showToast(msg) {
      if (!toast) return;
      toast.textContent = msg;
      toast.classList.add('is-on');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove('is-on'), 2200);
    }
    if (copyBtn) copyBtn.addEventListener('click', async () => {
      let ok = true;
      try { await navigator.clipboard.writeText(MAIL); }
      catch (e) {
        try {
          const ta = document.createElement('textarea');
          ta.value = MAIL; ta.style.position = 'fixed'; ta.style.opacity = '0';
          document.body.appendChild(ta); ta.select();
          ok = document.execCommand('copy');
          ta.remove();
        } catch (err) { ok = false; }
      }
      showToast(ok ? '邮箱已复制 · 期待你的来信' : '复制失败，请长按邮箱手动复制');
    });
  })();

  /* ============ 13. 回到顶部 + 首屏滚动按钮 ============ */
  $('#back-top').addEventListener('click', () => window.scrollTo({ top: 0, behavior: REDUCED ? 'auto' : 'smooth' }));
  const heroScroll = $('#hero-scroll');
  if (heroScroll) heroScroll.addEventListener('click', () => {
    $('#about').scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' });
  });
})();
