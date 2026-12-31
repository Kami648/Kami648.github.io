(() => {
  'use strict';

  const root = document.documentElement;
  const body = document.body;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const getMotion = () => {
    const raw = getComputedStyle(root).getPropertyValue('--site-motion');
    const value = parseFloat(raw);
    return Number.isFinite(value) ? value : 1;
  };

  let motionScale = prefersReduced ? 0 : Math.max(0, getMotion());
  const isReduced = () => prefersReduced || motionScale <= 0.01;

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const lerp = (a, b, t) => a + (b - a) * t;
  const safe = (fn) => {
    try {
      fn();
    } catch (error) {
      console.error('[portfolio]', error);
    }
  };

  if (isReduced()) root.classList.add('motion-reduce');

  /* ----------------------------------------------------------------------
     Project case data
     ---------------------------------------------------------------------- */

  const PROJECTS = [
    {
      id: 'echo',
      no: '01',
      cn: '声溯',
      en: 'ECHO',
      year: '2026',
      category: 'AI 语音 · RVC 声音克隆',
      services: '模型训练 / 数据处理 / 推理服务 / 交互界面',
      image: 'assets/img/echo.webp',
      alt: '暖白展台上悬浮的钴蓝玻璃与液态铬麦克风雕塑，一圈橙色声波丝带环绕并点缀荧光绿光线',
      tagline: '让每一段声音，都拥有被重现的可能。',
      intro: '面向内容创作者的 AI 声音克隆与翻唱工作台，基于 RVC 模型，把录音、训练、变声与导出串成一条顺手的工作流。',
      challenge: 'RVC 原生命令行流程分散、参数门槛高，普通创作者很难独立完成从数据集整理到模型推理的全过程。',
      approach: '用 Python 封装音频切片、自动降噪、特征提取与训练脚本；接入 RVC 推理服务并设计任务队列与进度反馈，前端提供试听对比与参数预设，让零基础用户也能在浏览器里完成训练和变声。',
      outcome: '内部试点 3 个月内生成 1,200+ 条翻唱与配音，单次训练准备时间从 2 小时缩短到 15 分钟，工作流被团队沿用为默认制片流程。',
      quote: '“以前要折腾一下午的流程，现在一杯咖啡的时间就能听到成品。”',
      metrics: [
        { value: '2h→15min', label: '准备耗时' },
        { value: '1,200+', label: '生成作品' },
        { value: '3 个月', label: '试点周期' }
      ]
    },
    {
      id: 'dream',
      no: '02',
      cn: '织梦',
      en: 'DREAM',
      year: '2025',
      category: 'AI 图像 · 生成工作流',
      services: 'ComfyUI 工作流 / LoRA 训练 / 批处理脚本 / 作品管理',
      image: 'assets/img/dream.webp',
      alt: '暖色展墙上，多块透明玻璃立柱封存着钴蓝、荧光绿与橙色的流动形态，前方台面放着一颗铬球',
      tagline: '把灵感的随机，变成可复现的风格。',
      intro: '为视觉团队搭建的 AI 图像生成与风格管理工作流：以 ComfyUI 为核心，把提示词、LoRA 风格模型与批量出图整合成一套可复用的生产线。',
      challenge: '团队成员各自为战，提示词和模型版本散落各处，同一风格很难稳定复现，批量需求需要手工重复操作。',
      approach: '梳理并固化 6 套 ComfyUI 工作流（人像、产品、插画、场景等），自研批量调度脚本自动读取表格生成任务并回传结果；训练轻量 LoRA 统一品牌风格，用文件夹规范与元数据记录每次出图的参数。',
      outcome: '单套工作流的重复操作减少约 70%，风格一致性获客户认可，团队累计产出 8,000+ 张可用素材，交付周期从 5 天缩短到 2 天。',
      quote: '“现在输入一张参考图和一行需求，剩下的交给流程。”',
      metrics: [
        { value: '8,000+', label: '生成素材' },
        { value: '70%', label: '重复操作减少' },
        { value: '5→2 天', label: '交付周期' }
      ]
    },
    {
      id: 'lingxi',
      no: '03',
      cn: '灵犀',
      en: 'LINGXI',
      year: '2025',
      category: '大语言模型 · 应用层',
      services: 'RAG 架构 / 提示词工程 / API 服务 / 管理后台',
      image: 'assets/img/lingxi.webp',
      alt: '深色背景中，抛光铬质对话气泡悬浮在发光玻璃方块堆叠之上，边缘亮起钴蓝与荧光绿光线，一颗橙色小球点缀其间',
      tagline: '让模型真正读懂你的业务文档。',
      intro: '基于大语言模型搭建的企业知识库问答助手，把零散的文档、手册与历史工单变成可以随时追问的「随叫随到同事」。',
      challenge: '资料分散在多个格式和目录里，通用模型经常一本正经地胡说，员工宁愿翻旧文档也不敢完全信任回答。',
      approach: '设计文档解析—切分—向量化—检索的完整 RAG 管道，针对业务术语优化分块与重排策略；为回答附带引用来源与置信提示，支持多轮追问与人工反馈闭环，并用流式接口优化首字响应。',
      outcome: '接入 1,800+ 份内部文档，常见问题自助解决率提升至 68%，新同事上手培训时间从 2 周缩短到 4 天。',
      quote: '“它不会替我做决定，但能在一分钟内把依据摆到我面前。”',
      metrics: [
        { value: '1,800+', label: '接入文档' },
        { value: '68%', label: '自助解决率' },
        { value: '4 天', label: '新人上手' }
      ]
    },
    {
      id: 'tide',
      no: '04',
      cn: '潮汐',
      en: 'TIDE',
      year: '2024',
      category: 'Python · 数据自动化',
      services: '数据采集 / 自动化脚本 / 可视化看板 / 报表推送',
      image: 'assets/img/tide.webp',
      alt: '暖白背景中，阶梯状升高的磨砂玻璃柱组成三维柱状图，一条液态铬丝带穿过其间，顶端停着一颗橙色金属球',
      tagline: '把重复的表格，交给会思考的脚本。',
      intro: '为电商运营团队打造的 Python 数据自动化平台：每天定时抓取、清洗多平台经营数据，自动生成可视化日报并推送到工作群。',
      challenge: '运营每天要手动汇总 5 个平台的表格，耗时且容易出错，数据口径不统一，问题往往在周报时才被发现。',
      approach: '用 Python 编写可配置的采集与清洗管道，统一口径并加入异常检测规则；用自动化调度每日生成图表与结论摘要，通过机器人推送到群聊；关键指标异动时自动标红并定位到具体商品。',
      outcome: '每周节省约 12 小时人工整理时间，报表差错率降至接近零，异常响应从「按周」缩短到「当天」。',
      quote: '“以前周一早上都在对表格，现在打开手机就能看到昨天的结论。”',
      metrics: [
        { value: '12 h', label: '每周节省' },
        { value: '5 平台', label: '自动汇总' },
        { value: '当天', label: '异常响应' }
      ]
    }
  ];

  /* ----------------------------------------------------------------------
     Preloader
     ---------------------------------------------------------------------- */

  function initPreloader() {
    const pre = $('#preloader');
    if (!pre || !root.classList.contains('is-loading') || isReduced()) {
      root.classList.remove('is-loading');
      body.classList.add('is-ready');
      return;
    }

    try {
      sessionStorage.setItem('lx-visited', '1');
    } catch (error) { /* storage unavailable */ }

    const num = $('#preloaderNum');
    const bar = $('#preloaderBar');
    const total = Math.max(320, 820 * motionScale);
    const start = performance.now();
    let finishing = false;

    const finish = () => {
      if (finishing) return;
      finishing = true;
      pre.classList.add('is-leaving');
      body.classList.add('is-ready');
      const lift = Math.max(0, 880 * motionScale);
      window.setTimeout(() => root.classList.remove('is-loading'), lift);
    };

    const tick = (now) => {
      if (!root.classList.contains('is-loading')) {
        body.classList.add('is-ready');
        return;
      }
      const p = clamp((now - start) / total, 0, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const value = Math.round(eased * 100);
      if (num) num.textContent = value < 100 ? String(value).padStart(2, '0') : '100';
      if (bar) bar.style.transform = `scaleX(${eased.toFixed(3)})`;
      if (p < 1) {
        requestAnimationFrame(tick);
      } else {
        if (num) num.textContent = '100';
        if (bar) bar.style.transform = 'scaleX(1)';
        window.setTimeout(finish, 90);
      }
    };

    requestAnimationFrame(tick);
    window.setTimeout(finish, 2600);
  }

  /* ----------------------------------------------------------------------
     Custom cursor
     ---------------------------------------------------------------------- */

  function initCursor() {
    if (!hasFinePointer || isReduced()) return;
    const cursor = $('#cursor');
    const dot = $('#cursorDot');
    if (!cursor || !dot) return;
    const label = $('.cursor-label', cursor);

    root.classList.add('has-cursor');

    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let cx = mx;
    let cy = my;
    let raf = 0;
    cursor.style.translate = `${cx.toFixed(1)}px ${cy.toFixed(1)}px`;
    dot.style.translate = `${mx.toFixed(1)}px ${my.toFixed(1)}px`;

    const render = () => {
      cx = lerp(cx, mx, 0.2);
      cy = lerp(cy, my, 0.2);
      cursor.style.translate = `${cx.toFixed(1)}px ${cy.toFixed(1)}px`;
      dot.style.translate = `${mx.toFixed(1)}px ${my.toFixed(1)}px`;
      if (Math.abs(cx - mx) > 0.15 || Math.abs(cy - my) > 0.15) {
        raf = requestAnimationFrame(render);
      } else {
        raf = 0;
      }
    };

    window.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      mx = event.clientX;
      my = event.clientY;
      if (!raf) raf = requestAnimationFrame(render);
    }, { passive: true });

    document.addEventListener('pointerdown', () => cursor.classList.add('is-down'));
    document.addEventListener('pointerup', () => cursor.classList.remove('is-down'));

    const interactiveSelector = 'a, button, [data-cursor]';
    document.addEventListener('pointerover', (event) => {
      const target = event.target instanceof Element ? event.target.closest(interactiveSelector) : null;
      if (!target) return;
      const text = target.getAttribute('data-cursor');
      if (text) {
        if (label) label.textContent = text;
        cursor.classList.add('is-label');
        cursor.classList.remove('is-pointer');
      } else {
        cursor.classList.add('is-pointer');
        cursor.classList.remove('is-label');
      }
    });

    document.addEventListener('pointerout', (event) => {
      const target = event.target instanceof Element ? event.target.closest(interactiveSelector) : null;
      if (!target) return;
      const related = event.relatedTarget;
      if (related instanceof Node && target.contains(related)) return;
      cursor.classList.remove('is-pointer', 'is-label');
    });

    root.addEventListener('mouseleave', () => {
      cursor.style.opacity = '0';
      dot.style.opacity = '0';
    });
    root.addEventListener('mouseenter', () => {
      cursor.style.opacity = '';
      dot.style.opacity = '';
    });
  }

  /* ----------------------------------------------------------------------
     Magnetic elements
     ---------------------------------------------------------------------- */

  function initMagnetic() {
    if (!hasFinePointer || isReduced()) return;
    $$('[data-magnetic]').forEach((el) => {
      const strength = parseFloat(el.getAttribute('data-magnetic')) || 0.2;
      let rect = null;
      let raf = 0;
      let tx = 0;
      let ty = 0;
      let cx = 0;
      let cy = 0;

      const render = () => {
        cx = lerp(cx, tx, 0.2);
        cy = lerp(cy, ty, 0.2);
        el.style.translate = `${cx.toFixed(2)}px ${cy.toFixed(2)}px`;
        if (Math.abs(cx - tx) > 0.08 || Math.abs(cy - ty) > 0.08) {
          raf = requestAnimationFrame(render);
        } else {
          raf = 0;
        }
      };

      el.addEventListener('pointerenter', (event) => {
        if (event.pointerType === 'touch') return;
        rect = el.getBoundingClientRect();
      });
      el.addEventListener('pointermove', (event) => {
        if (event.pointerType === 'touch') return;
        if (!rect) rect = el.getBoundingClientRect();
        tx = clamp((event.clientX - (rect.left + rect.width / 2)) * strength, -10, 10);
        ty = clamp((event.clientY - (rect.top + rect.height / 2)) * strength, -8, 8);
        if (!raf) raf = requestAnimationFrame(render);
      });
      el.addEventListener('pointerleave', () => {
        rect = null;
        tx = 0;
        ty = 0;
        if (!raf) raf = requestAnimationFrame(render);
      });
      el.addEventListener('blur', () => {
        tx = 0;
        ty = 0;
        if (!raf) raf = requestAnimationFrame(render);
      });
    });
  }

  /* ----------------------------------------------------------------------
     Hero orb card tilt
     ---------------------------------------------------------------------- */

  function initTilt() {
    if (!hasFinePointer || isReduced()) return;
    const stage = $('#orbStage');
    if (!stage) return;
    const wrap = stage.closest('.orb-wrap') || stage;

    let raf = 0;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;

    const render = () => {
      raf = 0;
      cx = lerp(cx, tx, 0.12);
      cy = lerp(cy, ty, 0.12);
      stage.style.setProperty('--ry', `${(cx * 4.2).toFixed(2)}deg`);
      stage.style.setProperty('--rx', `${(-cy * 4.2).toFixed(2)}deg`);
      if (Math.abs(cx - tx) > 0.008 || Math.abs(cy - ty) > 0.008) {
        raf = requestAnimationFrame(render);
      }
    };

    wrap.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'touch') stage.classList.add('is-hovered');
    });
    wrap.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      const rect = stage.getBoundingClientRect();
      tx = clamp((event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2), -1, 1);
      ty = clamp((event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2), -1, 1);
      if (!raf) raf = requestAnimationFrame(render);
    });
    wrap.addEventListener('pointerleave', () => {
      stage.classList.remove('is-hovered');
      tx = 0;
      ty = 0;
      if (!raf) raf = requestAnimationFrame(render);
    });
  }

  /* ----------------------------------------------------------------------
     Split statement into kinetic word units
     ---------------------------------------------------------------------- */

  const CJK_RE = /[\u3400-\u9fff\uf900-\ufaff]/;
  const OPEN_PUNCT_RE = /[“‘（《【「『〈〔［(]/;
  const CLOSE_PUNCT_RE = /[，。、；：！？）》】」』”’…—·,.;:!?)\]}%]/;
  const PROTECTED_WORDS = ['不是', '炫技', '心动', '稳稳', '屏幕', '而是', '数字', '体验', '相信', '设计', '负责', '代码', '忘记', '自己', '正在', '操作', '最好', '某一', '发生', '让人', '这份'];

  function splitStatement(el) {
    if (!el || el.dataset.split === 'done') return;

    const tokens = [];
    const walk = (node, isEm) => {
      node.childNodes.forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          for (const char of child.textContent) tokens.push({ char, em: isEm });
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          walk(child, isEm || child.tagName === 'EM');
        }
      });
    };
    walk(el, false);

    const offsets = [0];
    tokens.forEach((token) => offsets.push(offsets[offsets.length - 1] + token.char.length));
    const fullText = tokens.map((token) => token.char).join('');

    const units = [];
    let segmenter = null;
    try {
      if (typeof Intl !== 'undefined' && Intl.Segmenter) {
        segmenter = new Intl.Segmenter('zh-CN', { granularity: 'word' });
      }
    } catch (error) { /* fall back to per-character units */ }

    const protectedAt = (index) => PROTECTED_WORDS.find((word) => fullText.startsWith(word, index)) || null;
    const atoms = [];
    let pos = 0;
    while (pos < fullText.length) {
      const hit = protectedAt(pos);
      if (hit) {
        atoms.push({ value: hit, from: pos, to: pos + hit.length });
        pos += hit.length;
        continue;
      }
      let next = fullText.length;
      for (let j = pos + 1; j < fullText.length; j += 1) {
        if (protectedAt(j)) {
          next = j;
          break;
        }
      }
      const gap = fullText.slice(pos, next);
      if (segmenter) {
        for (const seg of segmenter.segment(gap)) {
          atoms.push({ value: seg.segment, from: pos + seg.index, to: pos + seg.index + seg.segment.length });
        }
      } else {
        for (let k = 0; k < gap.length; k += 1) {
          atoms.push({ value: gap[k], from: pos + k, to: pos + k + 1 });
        }
      }
      pos = next;
    }

    let current = null;
    let opening = [];
    const flush = () => {
      if (current && current.length) units.push(current);
      current = null;
    };

    for (const atom of atoms) {
      const value = atom.value;
      const from = offsets.indexOf(atom.from);
      const to = offsets.indexOf(atom.to);
      if (from < 0 || to < 0) continue;
      const chunk = tokens.slice(from, to);
      if (!chunk.length) continue;

      if (/^\s+$/.test(value)) {
        flush();
        if (opening.length) {
          units.push(opening);
          opening = [];
        }
        units.push(' ');
        continue;
      }

      const allOpening = value.split('').every((ch) => OPEN_PUNCT_RE.test(ch));
      const allClosing = value.split('').every((ch) => CLOSE_PUNCT_RE.test(ch));

      if (allOpening) {
        flush();
        opening.push(...chunk);
        continue;
      }

      if (allClosing) {
        if (current) {
          current.push(...chunk);
        } else if (opening.length) {
          current = [...opening, ...chunk];
          opening = [];
        } else {
          const prev = units.length ? units[units.length - 1] : null;
          if (Array.isArray(prev)) prev.push(...chunk);
          else current = [...chunk];
        }
        continue;
      }

      flush();
      current = [...opening, ...chunk];
      opening = [];
    }
    flush();
    if (opening.length) units.push(opening);

    const frag = document.createDocumentFragment();
    let unitIndex = 0;

    units.forEach((unit) => {
      if (unit === ' ') {
        frag.appendChild(document.createTextNode(' '));
        return;
      }
      const span = document.createElement('span');
      span.className = 'w';
      span.style.setProperty('--wi', String(unitIndex++));

      let i = 0;
      while (i < unit.length) {
        const isEm = unit[i].em;
        let text = '';
        while (i < unit.length && unit[i].em === isEm) {
          text += unit[i].char;
          i += 1;
        }
        if (isEm) {
          const em = document.createElement('em');
          em.textContent = text;
          span.appendChild(em);
        } else {
          span.appendChild(document.createTextNode(text));
        }
      }
      frag.appendChild(span);
    });

    el.replaceChildren(frag);
    el.dataset.split = 'done';
  }

  /* ----------------------------------------------------------------------
     Scroll reveals
     ---------------------------------------------------------------------- */

  function initReveal() {
    $$('[data-split-words]').forEach((el) => safe(() => splitStatement(el)));

    const selectors = '.reveal, .line-mask, .project, [data-split-words]';
    const els = $$(selectors);
    if (!els.length) return;

    if (isReduced() || !('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-inview'));
      return;
    }

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-inview');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });

    els.forEach((el) => io.observe(el));
  }

  /* ----------------------------------------------------------------------
     Live year
     ---------------------------------------------------------------------- */

  function initYears() {
    const year = new Date().getFullYear();
    $$('[data-year]').forEach((el) => {
      el.textContent = String(year);
    });
    $$('[data-years-since]').forEach((el) => {
      const since = parseInt(el.getAttribute('data-years-since'), 10);
      if (!Number.isFinite(since)) return;
      const value = Math.max(1, year - since);
      el.setAttribute('data-count', String(value));
      el.textContent = value + (el.getAttribute('data-suffix') || '');
    });
  }

  /* ----------------------------------------------------------------------
     Stat counters
     ---------------------------------------------------------------------- */

  function initCounters() {
    const nums = $$('[data-count]');
    if (!nums.length || isReduced() || !('IntersectionObserver' in window)) return;

    const format = (el, value) => {
      const pad = parseInt(el.getAttribute('data-pad') || '0', 10);
      const suffix = el.getAttribute('data-suffix') || '';
      let text = String(Math.round(value));
      if (pad) text = text.padStart(pad, '0');
      return text + suffix;
    };

    const animate = (el) => {
      const target = parseFloat(el.getAttribute('data-count')) || 0;
      const duration = Math.max(300, 1500 * motionScale);
      const startTime = performance.now();
      const tick = (now) => {
        const p = clamp((now - startTime) / duration, 0, 1);
        const eased = 1 - Math.pow(1 - p, 4);
        el.textContent = format(el, target * eased);
        if (p < 1) requestAnimationFrame(tick);
        else el.textContent = format(el, target);
      };
      requestAnimationFrame(tick);
    };

    nums.forEach((el) => {
      el.textContent = format(el, 0);
    });

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.55 });
    nums.forEach((el) => io.observe(el));
  }

  /* ----------------------------------------------------------------------
     Mobile menu
     ---------------------------------------------------------------------- */

  function initMenu() {
    const toggle = $('#menuToggle');
    const overlay = $('#menuOverlay');
    if (!toggle || !overlay) return;
    const main = $('#main');
    const footer = $('.site-footer');
    let open = false;

    overlay.setAttribute('inert', '');
    overlay.setAttribute('aria-hidden', 'true');

    const setOpen = (state) => {
      if (state === open) return;
      open = state;
      root.classList.toggle('menu-open', open);
      body.classList.toggle('menu-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
      overlay.setAttribute('aria-hidden', String(!open));

      if (open) {
        overlay.removeAttribute('inert');
        if (main) main.inert = true;
        if (footer) footer.inert = true;
        window.setTimeout(() => {
          if (!open) return;
          const first = $('.menu-link', overlay);
          if (first) first.focus({ preventScroll: true });
        }, 280);
      } else {
        overlay.setAttribute('inert', '');
        if (main) main.inert = false;
        if (footer) footer.inert = false;
        if (document.activeElement !== toggle) toggle.focus({ preventScroll: true });
      }
    };

    toggle.addEventListener('click', () => setOpen(!open));
    $$('[data-menu-link]', overlay).forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && open) setOpen(false);
    });

    const desktopQuery = window.matchMedia('(min-width: 981px)');
    const onChange = (event) => {
      if (event.matches && open) setOpen(false);
    };
    if (desktopQuery.addEventListener) desktopQuery.addEventListener('change', onChange);
    else if (desktopQuery.addListener) desktopQuery.addListener(onChange);
  }

  /* ----------------------------------------------------------------------
     Accordion
     ---------------------------------------------------------------------- */

  function initAccordion() {
    const accordion = $('[data-accordion]');
    if (!accordion) return;
    const items = $$('.acc-item', accordion);

    items.forEach((item) => {
      const button = $('.acc-trigger', item);
      if (!button) return;
      button.addEventListener('click', () => {
        const willOpen = !item.classList.contains('is-open');
        items.forEach((other) => {
          other.classList.remove('is-open');
          const otherButton = $('.acc-trigger', other);
          if (otherButton) otherButton.setAttribute('aria-expanded', 'false');
        });
        if (willOpen) {
          item.classList.add('is-open');
          button.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  /* ----------------------------------------------------------------------
     Copy email
     ---------------------------------------------------------------------- */

  function initCopy() {
    const button = $('#copyEmail');
    const toast = $('#toast');
    if (!button) return;
    const label = $('.copy-label', button);
    let timer = 0;

    const copyText = async (text) => {
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text);
          return true;
        }
      } catch (error) { /* fall through */ }
      try {
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        area.style.pointerEvents = 'none';
        document.body.appendChild(area);
        area.select();
        const ok = document.execCommand('copy');
        area.remove();
        return ok;
      } catch (error) {
        return false;
      }
    };

    button.addEventListener('click', async () => {
      const email = button.getAttribute('data-email') || 'zaodianbianpang@qq.com';
      const ok = await copyText(email);
      if (label) label.textContent = ok ? '已复制' : '复制失败';
      button.classList.toggle('is-copied', ok);
      if (toast) {
        toast.textContent = ok ? `邮箱已复制 · ${email}` : '复制失败，请手动选择邮箱地址';
        toast.classList.add('is-visible');
      }
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (label) label.textContent = '复制邮箱';
        button.classList.remove('is-copied');
        if (toast) toast.classList.remove('is-visible');
      }, 2400);
    });
  }

  /* ----------------------------------------------------------------------
     Shanghai clock
     ---------------------------------------------------------------------- */

  function initClock() {
    const el = $('#localTime');
    if (!el) return;
    let formatter;
    try {
      formatter = new Intl.DateTimeFormat('zh-CN', {
        timeZone: 'Asia/Shanghai',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });
    } catch (error) {
      formatter = new Intl.DateTimeFormat('zh-CN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });
    }
    const update = () => {
      el.textContent = formatter.format(new Date());
    };
    update();
    window.setInterval(update, 1000);
  }

  /* ----------------------------------------------------------------------
     Case dialog
     ---------------------------------------------------------------------- */

  function initDialog() {
    const dialog = $('#caseDialog');
    if (!dialog || typeof dialog.showModal !== 'function') return;

    const scrollEl = $('#caseScroll');
    const cover = $('#caseCover');
    const fields = {
      count: $('#caseCount'),
      cat: $('#caseCat'),
      titleCn: $('#caseTitleCn'),
      titleEn: $('#caseTitleEn'),
      tagline: $('#caseTagline'),
      intro: $('#caseIntro'),
      challenge: $('#caseChallenge'),
      approach: $('#caseApproach'),
      outcome: $('#caseOutcome'),
      quote: $('#caseQuote'),
      year: $('#caseYear'),
      catSide: $('#caseCatSide'),
      services: $('#caseServices'),
      nextName: $('#caseNextName'),
      metrics: $('#caseMetrics')
    };

    let activeIndex = 0;
    let lastTrigger = null;
    let closeTimer = 0;
    let closing = false;

    const renderCase = (index, animate = false) => {
      const project = PROJECTS[index];
      if (!project) return;
      activeIndex = index;

      cover.src = project.image;
      cover.alt = project.alt;
      if (!isReduced()) {
        cover.style.animation = 'none';
        void cover.offsetWidth;
        cover.style.animation = '';
      }

      if (fields.count) fields.count.textContent = `CASE ${String(index + 1).padStart(2, '0')} / ${String(PROJECTS.length).padStart(2, '0')}`;
      if (fields.cat) fields.cat.textContent = project.category;
      if (fields.titleCn) fields.titleCn.textContent = project.cn;
      if (fields.titleEn) fields.titleEn.textContent = project.en;
      if (fields.tagline) fields.tagline.textContent = project.tagline;
      if (fields.intro) fields.intro.textContent = project.intro;
      if (fields.challenge) fields.challenge.textContent = project.challenge;
      if (fields.approach) fields.approach.textContent = project.approach;
      if (fields.outcome) fields.outcome.textContent = project.outcome;
      if (fields.quote) fields.quote.textContent = project.quote;
      if (fields.year) fields.year.textContent = project.year;
      if (fields.catSide) fields.catSide.textContent = project.category;
      if (fields.services) fields.services.textContent = project.services;

      const next = PROJECTS[(index + 1) % PROJECTS.length];
      if (fields.nextName) fields.nextName.textContent = `${next.cn} ${next.en}`;

      if (fields.metrics) {
        const nodes = project.metrics.map((metric) => {
          const wrap = document.createElement('div');
          wrap.className = 'case-metric';
          const strong = document.createElement('strong');
          strong.textContent = metric.value;
          const span = document.createElement('span');
          span.textContent = metric.label;
          wrap.append(strong, span);
          return wrap;
        });
        fields.metrics.replaceChildren(...nodes);
      }

      if (scrollEl) scrollEl.scrollTop = 0;

      if (animate && !isReduced() && typeof Element.prototype.animate === 'function') {
        const content = $('.case-body', dialog);
        if (content) {
          content.animate(
            [
              { opacity: 0, transform: 'translateY(16px)' },
              { opacity: 1, transform: 'translateY(0)' }
            ],
            { duration: Math.max(200, 560 * motionScale), easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
          );
        }
      }
    };

    const openCase = (projectId, trigger) => {
      const index = PROJECTS.findIndex((project) => project.id === projectId);
      if (index < 0) return;
      window.clearTimeout(closeTimer);
      closing = false;
      lastTrigger = trigger || null;

      renderCase(index, false);
      root.classList.add('dialog-open');

      if (!dialog.open) {
        try {
          dialog.showModal();
        } catch (error) {
          dialog.setAttribute('open', '');
        }
      }
      dialog.classList.remove('is-open');
      requestAnimationFrame(() => {
        requestAnimationFrame(() => dialog.classList.add('is-open'));
      });

      const closeBtn = $('[data-case-close]', dialog);
      if (closeBtn) window.setTimeout(() => closeBtn.focus({ preventScroll: true }), 80);
    };

    const closeCase = () => {
      if (!dialog.open || closing) return;
      closing = true;
      dialog.classList.remove('is-open');
      const delay = isReduced() ? 0 : Math.max(60, 520 * motionScale);
      window.clearTimeout(closeTimer);
      closeTimer = window.setTimeout(() => {
        if (dialog.open) dialog.close();
        root.classList.remove('dialog-open');
        closing = false;
        if (lastTrigger && document.contains(lastTrigger)) {
          lastTrigger.focus({ preventScroll: true });
        }
      }, delay);
    };

    const stepCase = (direction, animate = true) => {
      const nextIndex = (activeIndex + direction + PROJECTS.length) % PROJECTS.length;
      renderCase(nextIndex, animate);
    };

    document.addEventListener('click', (event) => {
      const trigger = event.target instanceof Element ? event.target.closest('[data-project-open]') : null;
      if (!trigger) return;
      event.preventDefault();
      openCase(trigger.getAttribute('data-project-open'), trigger);
    });

    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) closeCase();
    });

    dialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      closeCase();
    });

    dialog.addEventListener('close', () => {
      root.classList.remove('dialog-open');
      closing = false;
    });

    $$('[data-case-close]', dialog).forEach((button) => {
      button.addEventListener('click', closeCase);
    });

    $$('[data-case-nav]', dialog).forEach((button) => {
      button.addEventListener('click', () => {
        const direction = button.getAttribute('data-case-nav') === 'prev' ? -1 : 1;
        stepCase(direction);
      });
    });

    dialog.addEventListener('keydown', (event) => {
      if (!dialog.open) return;
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepCase(1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepCase(-1);
      }
    });
  }

  /* ----------------------------------------------------------------------
     WebGL liquid-metal sculpture
     ---------------------------------------------------------------------- */

  function initOrb() {
    const canvas = $('#orbCanvas');
    const stage = $('#orbStage');
    if (!canvas || !stage) return;

    const contextOptions = { antialias: true, alpha: false, powerPreference: 'high-performance' };
    let gl = null;
    try {
      gl = canvas.getContext('webgl', contextOptions) || canvas.getContext('experimental-webgl', contextOptions);
    } catch (error) {
      gl = null;
    }

    const fallback = () => stage.classList.add('no-webgl');
    if (!gl) {
      fallback();
      return;
    }

    const vertexSource = `
      attribute vec2 a_pos;
      void main() {
        gl_Position = vec4(a_pos, 0.0, 1.0);
      }
    `;

    const fragmentSource = `
      precision highp float;
      uniform vec2 u_res;
      uniform float u_time;
      uniform vec2 u_mouse;
      uniform float u_hover;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      float smin(float a, float b, float k) {
        float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
        return mix(b, a, h) - k * h * (1.0 - h);
      }

      float sdCircle(vec2 p, float r) {
        return length(p) - r;
      }

      float blob(vec2 q) {
        float t = u_time;
        float breathe = 1.0 + 0.045 * sin(t * 0.85 + 0.6);
        float ang = atan(q.y, q.x);
        float wob = 0.034 * sin(3.0 * ang + t * 0.8)
                  + 0.022 * sin(5.0 * ang - t * 1.05 + 1.4)
                  + 0.013 * sin(2.0 * ang + t * 0.5);
        float d = length(q) - 0.455 * breathe * (1.0 + wob + 0.04 * u_hover);
        vec2 c1 = vec2(0.33 * cos(t * 0.46 + 0.2), 0.28 * sin(t * 0.58 + 0.4));
        vec2 c2 = vec2(0.34 * cos(t * 0.37 + 2.3), 0.33 * sin(t * 0.44 + 1.1));
        d = smin(d, sdCircle(q - c1, 0.195 + 0.018 * sin(t * 1.3)), 0.20);
        d = smin(d, sdCircle(q - c2, 0.135 + 0.015 * sin(t * 1.6 + 1.0)), 0.18);
        return d;
      }

      vec3 environment(vec3 n) {
        float t = u_time;
        float px = u_mouse.x - 0.5;
        float a = n.x * 1.45 + 0.42 * sin(n.y * 3.4 + t * 0.3 + px * 3.0) + 0.12 * px;
        vec3 col = vec3(0.30, 0.33, 1.0);
        col = mix(col, vec3(0.10, 0.11, 0.95), smoothstep(-0.8, 0.05, a));
        float band = smoothstep(0.06, 0.34, a) * (1.0 - smoothstep(0.34, 0.56, a));
        col = mix(col, vec3(0.86, 0.68, 1.0), band * 0.9);
        col = mix(col, vec3(1.0, 0.34, 0.13), smoothstep(0.34, 0.82, a + 0.22 * n.y));
        col = mix(col, vec3(0.98, 0.95, 0.89), smoothstep(0.62, 0.98, n.z) * 0.95);
        col = mix(col, vec3(0.035, 0.035, 0.07), smoothstep(0.22, 0.92, -n.z + 0.38 * n.y) * 0.9);
        float stripe = smoothstep(0.72, 0.99, 0.5 + 0.5 * sin(n.x * 5.5 + n.y * 4.0 - t * 0.45));
        col += stripe * vec3(0.48, 0.47, 0.55) * (0.3 + 0.7 * max(n.z, 0.0));
        return col;
      }

      void main() {
        vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
        vec2 p = uv * 2.0;
        vec2 q = p - (u_mouse - 0.5) * vec2(0.30, 0.24);

        vec3 bg = vec3(0.937, 0.918, 0.878);
        bg = mix(bg, vec3(0.42, 0.44, 1.0), 0.22 * smoothstep(1.05, 0.0, length(p - vec2(0.58, 0.62))));
        bg = mix(bg, vec3(1.0, 0.62, 0.42), 0.26 * smoothstep(0.95, 0.0, length(p - vec2(-0.62, -0.62))));
        bg = mix(bg, vec3(1.0, 0.98, 0.94), 0.35 * smoothstep(0.9, 0.0, length(p - vec2(0.15, 0.1))));

        float rq = length(q);
        bg = mix(bg, vec3(0.10, 0.10, 0.12), 0.16 * smoothstep(0.006, 0.0, abs(rq - 0.74)));
        bg = mix(bg, vec3(1.0, 1.0, 1.0), 0.5 * smoothstep(0.004, 0.0, abs(rq - 0.80)));

        vec2 sp = (q - vec2(0.03, -0.46)) / vec2(0.50, 0.15);
        bg *= 1.0 - 0.20 * smoothstep(1.0, 0.0, length(sp));

        float d = blob(q);
        float mask = smoothstep(0.007, -0.007, d);

        float e = 0.006;
        float dx = blob(q + vec2(e, 0.0)) - blob(q - vec2(e, 0.0));
        float dy = blob(q + vec2(0.0, e)) - blob(q - vec2(0.0, e));
        vec2 g = vec2(dx, dy);
        vec2 n2 = g / (length(g) + 1e-5);
        float edge = clamp(-d / 0.22, 0.0, 1.0);
        float z = sqrt(clamp(1.0 - (1.0 - edge) * (1.0 - edge), 0.0, 1.0));
        vec3 n = normalize(vec3(n2 * (1.0 - z) * 1.15, z + 0.12));

        vec3 orb = environment(n);
        float s1 = pow(max(dot(n, normalize(vec3(-0.55, 0.68, 0.58))), 0.0), 46.0);
        orb += s1 * 1.55 * vec3(1.0, 0.98, 0.94);
        float s2 = pow(max(dot(n, normalize(vec3(0.62, -0.48, 0.5))), 0.0), 22.0);
        orb += s2 * 0.55 * vec3(0.36, 0.44, 1.0);
        float fres = pow(1.0 - clamp(n.z, 0.0, 1.0), 2.2);
        orb += fres * vec3(0.98, 0.92, 1.0) * 0.32;
        orb *= 0.94 + 0.06 * smoothstep(0.08, -0.02, d);

        vec3 col = mix(bg, orb, mask);
        col += vec3(0.36, 0.4, 1.0) * 0.07 * smoothstep(0.10, 0.0, abs(d));

        col += (hash(gl_FragCoord.xy + fract(u_time) * 64.0) - 0.5) * 0.04;
        float vig = smoothstep(1.45, 0.3, length(p));
        col *= 0.93 + 0.07 * vig;

        gl_FragColor = vec4(col, 1.0);
      }
    `;

    const compile = (type, source) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.warn('[portfolio] shader error:', gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vertexShader = compile(gl.VERTEX_SHADER, vertexSource);
    const fragmentShader = compile(gl.FRAGMENT_SHADER, fragmentSource);
    if (!vertexShader || !fragmentShader) {
      fallback();
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      fallback();
      return;
    }
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn('[portfolio] program link error:', gl.getProgramInfoLog(program));
      fallback();
      return;
    }
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, 'a_pos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, 'u_res');
    const uTime = gl.getUniformLocation(program, 'u_time');
    const uMouse = gl.getUniformLocation(program, 'u_mouse');
    const uHover = gl.getUniformLocation(program, 'u_hover');

    const state = {
      time: 0,
      mx: 0.5,
      my: 0.5,
      tx: 0.5,
      ty: 0.5,
      hover: 0.25,
      thover: 0.25
    };

    let running = false;
    let raf = 0;
    let last = 0;
    let visible = true;
    let frame = 0;

    const draw = (dt) => {
      state.time += dt;
      state.mx = lerp(state.mx, state.tx, 0.055);
      state.my = lerp(state.my, state.ty, 0.055);
      state.hover = lerp(state.hover, state.thover, 0.06);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, state.time);
      gl.uniform2f(uMouse, state.mx, state.my);
      gl.uniform1f(uHover, state.hover);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const drawStatic = () => {
      state.time = 1.1;
      state.mx = 0.52;
      state.my = 0.54;
      state.hover = 0.35;
      draw(0);
    };

    const loop = (now) => {
      if (!running) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      frame += 1;
      if (frame % 75 === 0 && getMotion() <= 0.01) {
        running = false;
        drawStatic();
        return;
      }
      draw(dt);
      raf = requestAnimationFrame(loop);
    };

    const start = () => {
      if (running || isReduced()) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };

    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.round(rect.width * dpr));
      const height = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      if (isReduced()) drawStatic();
      else draw(0);
    };

    const wrap = stage.closest('.orb-wrap') || stage;
    window.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch' || !visible) return;
      const rect = wrap.getBoundingClientRect();
      if (rect.bottom < -80 || rect.top > window.innerHeight + 80) return;
      const x = (event.clientX - rect.left) / rect.width;
      const y = 1 - (event.clientY - rect.top) / rect.height;
      state.tx = lerp(0.5, clamp(x, 0, 1), 0.92);
      state.ty = lerp(0.5, clamp(y, 0, 1), 0.92);
    }, { passive: true });

    wrap.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'touch') state.thover = 1;
    });
    wrap.addEventListener('pointerleave', () => {
      state.thover = 0.25;
    });

    resize();
    drawStatic();

    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(() => resize());
      ro.observe(canvas);
    } else {
      window.addEventListener('resize', resize);
    }

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        const entry = entries[0];
        visible = Boolean(entry && entry.isIntersecting);
        if (!visible) {
          stop();
        } else if (isReduced()) {
          drawStatic();
        } else if (!document.hidden) {
          start();
        }
      }, { threshold: 0.02 });
      io.observe(stage);
    } else if (!isReduced()) {
      start();
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stop();
      } else if (visible) {
        if (isReduced()) drawStatic();
        else start();
      }
    });

    canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
      stop();
      fallback();
    });

    state.time = 0;
  }

  /* ----------------------------------------------------------------------
     Scroll effects: header, progress, active nav, work index, parallax
     ---------------------------------------------------------------------- */

  function initScrollEffects() {
    const header = $('#siteHeader');
    const bar = $('#scrollBar');
    const navLinks = $$('[data-nav]');
    const navSections = ['work', 'about', 'expertise', 'contact']
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    const cards = $$('.project');
    const indexLinks = $$('[data-index-link]');
    const parallaxEls = $$('[data-parallax]');
    let raf = 0;

    const updateNav = () => {
      if (!navLinks.length) return;
      const marker = window.scrollY + window.innerHeight * 0.36;
      let current = '';
      navSections.forEach((section) => {
        const top = section.getBoundingClientRect().top + window.scrollY;
        if (top <= marker) current = section.id;
      });
      if (window.scrollY < 80) current = '';
      navLinks.forEach((link) => {
        link.classList.toggle('is-active', link.getAttribute('data-nav') === current);
      });
    };

    const updateWorkIndex = () => {
      if (!cards.length || !indexLinks.length) return;
      const marker = window.innerHeight * 0.45;
      let current = 0;
      cards.forEach((card, index) => {
        const rect = card.getBoundingClientRect();
        if (rect.top <= marker) current = index;
      });
      const activeId = cards[current].getAttribute('data-project');
      indexLinks.forEach((link) => {
        link.classList.toggle('is-active', link.getAttribute('data-index-link') === activeId);
      });
    };

    const updateParallax = () => {
      if (!parallaxEls.length) return;
      if (isReduced()) {
        parallaxEls.forEach((el) => el.style.setProperty('--py', '0px'));
        return;
      }
      const vh = window.innerHeight;
      parallaxEls.forEach((el) => {
        const media = el.closest('.project-media');
        if (!media) return;
        const rect = media.getBoundingClientRect();
        if (rect.bottom < -120 || rect.top > vh + 120) return;
        const center = rect.top + rect.height / 2;
        const progress = clamp(center / vh - 0.5, -0.5, 0.5) * 2;
        const amp = parseFloat(el.getAttribute('data-parallax')) || 0.07;
        const shift = -progress * amp * rect.height * 0.52;
        el.style.setProperty('--py', `${shift.toFixed(2)}px`);
      });
    };

    const frame = () => {
      raf = 0;
      const y = window.scrollY || root.scrollTop || 0;
      if (header) header.classList.toggle('is-scrolled', y > 24);
      if (bar) {
        const max = Math.max(1, root.scrollHeight - window.innerHeight);
        bar.style.transform = `scaleX(${clamp(y / max, 0, 1).toFixed(4)})`;
      }
      updateNav();
      updateWorkIndex();
      updateParallax();
    };

    const request = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    window.addEventListener('load', request);

    indexLinks.forEach((link) => {
      link.addEventListener('click', () => {
        indexLinks.forEach((other) => other.classList.remove('is-active'));
        link.classList.add('is-active');
      });
    });

    frame();
  }

  /* ----------------------------------------------------------------------
     Boot
     ---------------------------------------------------------------------- */

  safe(initCursor);
  safe(initMagnetic);
  safe(initTilt);
  safe(initReveal);
  safe(initYears);
  safe(initCounters);
  safe(initMenu);
  safe(initAccordion);
  safe(initCopy);
  safe(initClock);
  safe(initDialog);
  safe(initOrb);
  safe(initScrollEffects);
  safe(initPreloader);
})();
