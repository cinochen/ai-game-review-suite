/* ==========================================================================
   AIGC 游戏审核与发行平台 — 共享脚本
   ========================================================================== */
(function (global) {
  'use strict';

  /* ---------------- 主题（明 / 暗） ---------------- */
  var THEME_KEY = 'aigc-theme';

  function currentTheme() {
    return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }

  function applyTheme(theme, persist) {
    document.documentElement.setAttribute('data-theme', theme);
    if (persist) {
      try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
    }
    syncToggleLabels();
  }

  function syncToggleLabels() {
    var theme = currentTheme();
    document.querySelectorAll('[data-theme-toggle], .theme-toggle').forEach(function (btn) {
      btn.setAttribute('aria-label', theme === 'light' ? '切换到深色模式' : '切换到浅色模式');
      btn.setAttribute('title', theme === 'light' ? '切换到深色模式' : '切换到浅色模式');
      btn.setAttribute('aria-pressed', theme === 'light' ? 'true' : 'false');
    });
  }

  function toggleTheme() {
    applyTheme(currentTheme() === 'light' ? 'dark' : 'light', true);
  }

  function initTheme() {
    applyTheme(currentTheme(), false);
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-theme-toggle], .theme-toggle');
      if (!btn) return;
      e.preventDefault();
      toggleTheme();
    });
  }

  /* ---------------- Toast ---------------- */
  function toastWrap() {
    var w = document.querySelector('.toast-wrap');
    if (!w) {
      w = document.createElement('div');
      w.className = 'toast-wrap';
      document.body.appendChild(w);
    }
    return w;
  }

  function toast(msg, type, ms) {
    var icons = { ok: 'ri-check-circle-line', err: 'ri-error-warning-line', warn: 'ri-alert-line' };
    var el = document.createElement('div');
    el.className = 'toast' + (type ? ' ' + type : '');
    el.innerHTML = '<i class="ri ' + (icons[type] || icons.ok) + '"></i><span>' + msg + '</span>';
    toastWrap().appendChild(el);
    setTimeout(function () {
      el.style.transition = 'opacity .25s ease';
      el.style.opacity = '0';
      setTimeout(function () { el.remove(); }, 260);
    }, ms || 2600);
  }

  /* ---------------- Modal / Drawer ---------------- */
  function openLayer(id) {
    var m = document.getElementById(id);
    if (!m) return;
    m.classList.add('on');
    var ov = document.querySelector('.overlay');
    if (ov) ov.classList.add('on');
    document.body.style.overflow = 'hidden';
  }

  function closeLayer(id) {
    var m = document.getElementById(id);
    if (m) m.classList.remove('on');
    if (!document.querySelector('.modal.on, .drawer.on')) {
      var ov = document.querySelector('.overlay');
      if (ov) ov.classList.remove('on');
      document.body.style.overflow = '';
    }
  }

  function closeAllLayers() {
    document.querySelectorAll('.modal.on, .drawer.on').forEach(function (el) { el.classList.remove('on'); });
    var ov = document.querySelector('.overlay');
    if (ov) ov.classList.remove('on');
    document.body.style.overflow = '';
  }

  /* ---------------- Tabs ---------------- */
  function initTabs(scope) {
    var root = scope || document;
    root.querySelectorAll('[data-tabs]').forEach(function (group) {
      var btns = group.querySelectorAll('[data-tab]');
      var scopeSel = group.getAttribute('data-pane-scope');
      var paneRoot = scopeSel ? (document.querySelector(scopeSel) || document) : document;
      var panes = paneRoot.querySelectorAll('[data-pane]');
      btns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var key = btn.getAttribute('data-tab');
          btns.forEach(function (b) { b.classList.toggle('on', b === btn); });
          panes.forEach(function (p) {
            var match = p.getAttribute('data-pane') === key;
            p.classList.toggle('hidden', !match);
            if (match) p.dispatchEvent(new CustomEvent('pane:show', { bubbles: true }));
          });
        });
      });
    });
  }

  /* ---------------- 上传框模拟 ---------------- */
  function initUploads(root) {
    (root || document).querySelectorAll('[data-upload]').forEach(function (box) {
      box.addEventListener('click', function () {
        var target = box.getAttribute('data-upload');
        var input = target && document.querySelector(target);
        if (input) { input.click(); return; }
        toast('演示环境：已选择本地文件并开始上传', 'ok');
      });
    });
  }

  /* ---------------- 新闻图标题：从行业动态中随机取一条 ---------------- */
  function initNewsCaption() {
    var caption = document.querySelector('[data-news-caption]');
    if (!caption) return;
    var titles = Array.prototype.slice.call(document.querySelectorAll('.news-updates .news-title'));
    if (!titles.length) return;
    var pick = titles[Math.floor(Math.random() * titles.length)];
    caption.textContent = pick.textContent.trim();
  }

  /* ---------------- 自定义下拉（不使用系统原生控件） ---------------- */
  function closeDropdowns(except) {
    document.querySelectorAll('.dd.open').forEach(function (dd) {
      if (dd === except) return;
      dd.classList.remove('open');
      var t = dd.querySelector('.dd-trigger');
      if (t) t.setAttribute('aria-expanded', 'false');
    });
  }

  function initDropdowns(root) {
    (root || document).querySelectorAll('select.select').forEach(function (sel) {
      if (sel.getAttribute('data-dd') === 'on') return;
      sel.setAttribute('data-dd', 'on');

      var wrap = document.createElement('div');
      wrap.className = 'dd';
      if (sel.style.width) { wrap.style.width = sel.style.width; sel.style.width = ''; }

      var parent = sel.parentNode;
      var anchor = sel.nextSibling;
      parent.insertBefore(wrap, anchor);

      var trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.className = 'dd-trigger';
      trigger.setAttribute('aria-haspopup', 'listbox');
      trigger.setAttribute('aria-expanded', 'false');

      var value = document.createElement('span');
      value.className = 'dd-value';
      var arrow = document.createElement('i');
      arrow.className = 'ri-arrow-down-s-line dd-arrow';
      trigger.appendChild(value);
      trigger.appendChild(arrow);

      var panel = document.createElement('div');
      panel.className = 'dd-panel';
      panel.setAttribute('role', 'listbox');

      Array.prototype.forEach.call(sel.options, function (opt) {
        var item = document.createElement('div');
        item.className = 'dd-opt';
        item.setAttribute('role', 'option');
        item.setAttribute('data-value', opt.value);
        var label = document.createElement('span');
        label.textContent = (opt.textContent || '').trim();
        var check = document.createElement('i');
        check.className = 'ri-check-line dd-check';
        item.appendChild(label);
        item.appendChild(check);
        panel.appendChild(item);
      });

      function sync() {
        var cur = sel.selectedIndex;
        var text = cur >= 0 ? (sel.options[cur].textContent || '').trim() : '';
        value.textContent = text;
        value.classList.toggle('ph', !sel.value);
        panel.querySelectorAll('.dd-opt').forEach(function (item) {
          item.classList.toggle('on', item.getAttribute('data-value') === sel.value);
        });
      }

      function setOpen(open) {
        if (open) {
          closeDropdowns(wrap);
          wrap.classList.add('open');
          trigger.setAttribute('aria-expanded', 'true');
        } else {
          wrap.classList.remove('open');
          trigger.setAttribute('aria-expanded', 'false');
        }
      }

      trigger.addEventListener('click', function (e) {
        e.stopPropagation();
        setOpen(!wrap.classList.contains('open'));
      });

      panel.addEventListener('click', function (e) {
        var item = e.target.closest('.dd-opt');
        if (!item) return;
        sel.value = item.getAttribute('data-value');
        sel.dispatchEvent(new Event('change', { bubbles: true }));
        sync();
        setOpen(false);
        trigger.focus();
      });

      wrap.appendChild(trigger);
      wrap.appendChild(panel);
      wrap.appendChild(sel);
      sel.classList.add('dd-native');
      sync();
    });
  }

  /* ---------------- 平台切换（头部图标下拉） ---------------- */
  var PLATFORMS = [
    { key: 'home',   label: '平台首页',        icon: 'ri-global-line',       href: 'index.html', desc: '官网总览 · 平台能力' },
    { key: 'studio', label: '创作 / 审核工作台', icon: 'ri-code-box-line',     href: 'tob.html',   desc: 'To B 创作者与政企审核端' },
    { key: 'store',  label: '发行平台',        icon: 'ri-shopping-bag-line',  href: 'toc.html',   desc: 'To C 玩家商店' }
  ];

  function currentPlatform() {
    var file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    if (file === 'creator-verify.html') return 'studio';
    for (var i = 0; i < PLATFORMS.length; i++) {
      if (PLATFORMS[i].href === file) return PLATFORMS[i].key;
    }
    return 'home';
  }

  function closePlatformSwitches(except) {
    document.querySelectorAll('.psw.open').forEach(function (el) {
      if (el === except) return;
      el.classList.remove('open');
      var t = el.querySelector('.psw-trigger');
      if (t) t.setAttribute('aria-expanded', 'false');
    });
  }

  function initPlatformSwitch(root) {
    (root || document).querySelectorAll('[data-psw-slot]').forEach(function (slot) {
      if (slot.getAttribute('data-psw') === 'on') return;
      slot.setAttribute('data-psw', 'on');

      var cur = currentPlatform();

      var wrap = document.createElement('div');
      wrap.className = 'psw';

      var trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.className = 'psw-trigger';
      trigger.setAttribute('aria-haspopup', 'listbox');
      trigger.setAttribute('aria-expanded', 'false');
      trigger.setAttribute('aria-label', '切换平台');
      trigger.setAttribute('title', '切换平台');
      trigger.innerHTML = '<i class="ri-apps-line"></i>';

      var panel = document.createElement('div');
      panel.className = 'psw-panel';
      panel.setAttribute('role', 'listbox');

      PLATFORMS.forEach(function (p) {
        var item = document.createElement('a');
        item.className = 'psw-item' + (p.key === cur ? ' on' : '');
        item.setAttribute('role', 'option');
        item.setAttribute('aria-selected', p.key === cur ? 'true' : 'false');
        item.href = p.href;
        item.innerHTML =
          '<i class="' + p.icon + '"></i>' +
          '<span class="psw-text"><b>' + p.label + '</b><em>' + p.desc + '</em></span>' +
          '<i class="ri-check-line psw-check"></i>';
        panel.appendChild(item);
      });

      trigger.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = !wrap.classList.contains('open');
        closeDropdowns();
        closePlatformSwitches();
        if (open) {
          wrap.classList.add('open');
          trigger.setAttribute('aria-expanded', 'true');
        }
      });

      panel.addEventListener('click', function (e) {
        if (e.target.closest('.psw-item')) {
          closePlatformSwitches();
        }
      });

      wrap.appendChild(trigger);
      wrap.appendChild(panel);
      slot.appendChild(wrap);
    });
  }

  document.addEventListener('click', function (e) {
    if (!e.target.closest('.dd')) closeDropdowns();
    if (!e.target.closest('.psw')) closePlatformSwitches();
  });

  /* ---------------- 登录弹窗（全局注入） ---------------- */
  var LOGIN_MODAL_HTML =
    '<div class="modal-head">' +
      '<h3>登录工作台</h3>' +
      '<button class="btn btn-ghost btn-sm" type="button" data-close="modalLogin" aria-label="关闭"><i class="ri-close-line"></i></button>' +
    '</div>' +
    '<div class="modal-body">' +
      '<p class="modal-lead">使用平台账号绑定的手机号登录，进入「我的游戏作品」查看申报进度、身份认证与审核结果。</p>' +
      '<form id="loginForm" novalidate>' +
        '<div class="stack">' +
          '<div class="field">' +
            '<label class="label" for="loginAccount">手机号</label>' +
            '<input class="input" id="loginAccount" type="tel" inputmode="numeric" maxlength="11" placeholder="请输入 11 位手机号" value="13800138000" autocomplete="tel">' +
            '<div class="help">须与创作者认证时填写的联系电话一致；未绑定请先完成身份认证。</div>' +
          '</div>' +
          '<div class="field">' +
            '<label class="label" for="loginCode">短信验证码</label>' +
            '<div class="code-row">' +
              '<input class="input" id="loginCode" type="text" inputmode="numeric" maxlength="6" placeholder="请输入 6 位验证码" autocomplete="one-time-code">' +
              '<button class="code-btn" id="loginSendCode" type="button">获取验证码</button>' +
            '</div>' +
            '<div class="help" id="loginCodeHelp">验证码 5 分钟内有效，请勿转发给他人。</div>' +
          '</div>' +
          '<div class="row-between" style="margin-top:-4px">' +
            '<label class="check"><input type="checkbox" id="loginKeep" checked><span>7 天内免登录</span></label>' +
            '<button class="tiny dim" type="button" data-toast="演示环境：请通过身份认证预留手机号接收验证码" data-toast-type="warn">手机号已停用？</button>' +
          '</div>' +
          '<button class="btn btn-primary btn-lg btn-block" type="submit">登录并进入工作台</button>' +
        '</div>' +
      '</form>' +
      '<div class="auth-foot">登录即代表同意《平台服务协议》《创作者内容承诺书》与《审核数据处理说明》。</div>' +
    '</div>';

  function initLoginModal() {
    if (document.getElementById('modalLogin')) return;

    if (!document.querySelector('.overlay')) {
      var ov = document.createElement('div');
      ov.className = 'overlay';
      document.body.appendChild(ov);
    }

    var modal = document.createElement('div');
    modal.className = 'modal modal-login';
    modal.id = 'modalLogin';
    modal.innerHTML = LOGIN_MODAL_HTML;
    document.body.appendChild(modal);

    var account = document.getElementById('loginAccount');
    var codeInput = document.getElementById('loginCode');
    var sendBtn = document.getElementById('loginSendCode');
    var codeHelp = document.getElementById('loginCodeHelp');
    var countdown = 0;
    var timer = null;

    /* 手机号格式校验 */
    function validPhone(v) {
      return /^1[3-9]\d{9}$/.test((v || '').trim());
    }

    /* 发送验证码：60 秒倒计时 */
    function startCountdown() {
      countdown = 60;
      sendBtn.disabled = true;
      sendBtn.classList.add('is-counting');
      sendBtn.textContent = countdown + ' 秒后重发';

      timer = setInterval(function () {
        countdown -= 1;
        if (countdown <= 0) {
          clearInterval(timer);
          timer = null;
          sendBtn.disabled = false;
          sendBtn.classList.remove('is-counting');
          sendBtn.textContent = '重新获取';
          return;
        }
        sendBtn.textContent = countdown + ' 秒后重发';
      }, 1000);
    }

    sendBtn.addEventListener('click', function () {
      var phone = (account.value || '').trim();
      if (!phone) {
        toast('请先填写手机号', 'err');
        account.focus();
        return;
      }
      if (!validPhone(phone)) {
        toast('手机号格式不正确，请检查后重试', 'err');
        account.focus();
        return;
      }

      // 演示环境：固定验证码
      var demoCode = '123456';
      codeInput.value = demoCode;
      toast('验证码已发送至 ' + phone.slice(0, 3) + '****' + phone.slice(-4) + '，演示验证码：' + demoCode, 'ok', 3600);

      if (codeHelp) {
        codeHelp.textContent = '已发送至 ' + phone.slice(0, 3) + '****' + phone.slice(-4) + '，演示验证码 123456。';
      }
      startCountdown();
      codeInput.focus();
    });

    /* 手机号变更后允许重新获取 */
    account.addEventListener('input', function () {
      if (countdown > 0) return;
      sendBtn.textContent = '获取验证码';
    });

    /* 验证码只允许数字 */
    codeInput.addEventListener('input', function () {
      codeInput.value = codeInput.value.replace(/\D/g, '').slice(0, 6);
    });

    document.getElementById('loginForm').addEventListener('submit', function (e) {
      e.preventDefault();

      var phone = (account.value || '').trim();
      var code = (codeInput.value || '').trim();

      if (!phone) { toast('请填写手机号', 'err'); account.focus(); return; }
      if (!validPhone(phone)) { toast('手机号格式不正确', 'err'); account.focus(); return; }
      if (!code) { toast('请填写短信验证码', 'err'); codeInput.focus(); return; }
      if (code.length !== 6) { toast('验证码应为 6 位数字', 'err'); codeInput.focus(); return; }

      try {
        localStorage.setItem('ai_game_login_phone', phone);
        localStorage.setItem('ai_game_login_keep', document.getElementById('loginKeep').checked ? '1' : '0');
      } catch (err) {}

      toast('登录成功，正在进入我的游戏作品', 'ok');
      setTimeout(function () { location.href = 'works.html'; }, 500);
    });

    /* 关闭时清理计时器 */
    document.addEventListener('click', function (e) {
      if (!e.target.closest('[data-close="modalLogin"]')) return;
      if (timer) { clearInterval(timer); timer = null; }
      countdown = 0;
      sendBtn.disabled = false;
      sendBtn.classList.remove('is-counting');
      sendBtn.textContent = '获取验证码';
    });
  }

  /* ---------------- 表单必填校验 ---------------- */
  function validate(form) {
    var missing = [];
    form.querySelectorAll('[data-required]').forEach(function (el) {
      var v = (el.value || '').trim();
      var ok = el.type === 'checkbox' ? el.checked : v.length > 0;
      if (!ok) missing.push(el.getAttribute('data-label') || el.name || '必填项');
    });

    /* 多选组：同一组内至少勾选一项即可 */
    var groups = {};
    form.querySelectorAll('[data-required-any]').forEach(function (el) {
      var g = el.getAttribute('data-required-any');
      if (!groups[g]) groups[g] = { label: el.getAttribute('data-label') || g, any: false };
      if (el.checked) groups[g].any = true;
    });
    Object.keys(groups).forEach(function (g) {
      if (!groups[g].any) missing.push(groups[g].label);
    });

    if (missing.length) {
      toast('请先填写：' + missing.slice(0, 3).join('、') + (missing.length > 3 ? ' 等' + missing.length + ' 项' : ''), 'err', 3200);
      return false;
    }
    return true;
  }

  /* ---------------- 数字滚动 ---------------- */
  function countUp(el, to, dur) {
    var from = 0;
    var start = performance.now();
    dur = dur || 700;
    function frame(t) {
      var p = Math.min(1, (t - start) / dur);
      el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ---------------- 事件委托 ---------------- */
  document.addEventListener('click', function (e) {
    var opener = e.target.closest('[data-open]');
    if (opener) {
      if (opener.tagName === 'A') e.preventDefault();
      openLayer(opener.getAttribute('data-open'));
      return;
    }

    var closer = e.target.closest('[data-close]');
    if (closer) { closeLayer(closer.getAttribute('data-close')); return; }

    if (e.target.classList && e.target.classList.contains('overlay')) { closeAllLayers(); return; }

    var toastEl = e.target.closest('[data-toast]');
    if (toastEl) {
      if (toastEl.tagName === 'A') e.preventDefault();
      toast(toastEl.getAttribute('data-toast'), toastEl.getAttribute('data-toast-type') || 'ok');
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeDropdowns(); closeAllLayers(); }
  });

  document.addEventListener('DOMContentLoaded', function () {
    initTheme();
    initTabs();
    initUploads();
    initNewsCaption();
    initDropdowns();
    initPlatformSwitch();
    initLoginModal();
    syncBadges();
    var cu = document.querySelectorAll('[data-countup]');
    if (cu.length && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          countUp(en.target, parseFloat(en.target.getAttribute('data-countup')), 800);
          io.unobserve(en.target);
        });
      }, { threshold: 0.4 });
      cu.forEach(function (el) { io.observe(el); });
    }
  });

  /* ---------------- 购物车 / 愿望单（本地存储） ---------------- */
  var CART_KEY = 'aigc-cart';
  var WISH_KEY = 'aigc-wishlist';

  function readJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function writeJson(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }

  var cart = {
    /* 购物车条目：{ id, qty } */
    list: function () {
      var items = readJson(CART_KEY, []);
      return Array.isArray(items) ? items.filter(function (it) { return it && it.id; }) : [];
    },
    save: function (items) {
      writeJson(CART_KEY, items);
      syncBadges();
    },
    add: function (id, qty) {
      var items = this.list();
      var hit = items.filter(function (it) { return it.id === id; })[0];
      if (hit) hit.qty = Math.min(99, hit.qty + (qty || 1));
      else items.push({ id: id, qty: Math.min(99, qty || 1) });
      this.save(items);
      return items;
    },
    remove: function (id) {
      this.save(this.list().filter(function (it) { return it.id !== id; }));
    },
    setQty: function (id, qty) {
      var n = Math.max(1, Math.min(99, qty || 1));
      this.save(this.list().map(function (it) { return it.id === id ? { id: it.id, qty: n } : it; }));
    },
    clear: function () { this.save([]); },
    /* 购物车内商品总数 */
    count: function () {
      return this.list().reduce(function (n, it) { return n + (it.qty || 1); }, 0);
    },
    has: function (id) {
      return this.list().some(function (it) { return it.id === id; });
    }
  };

  var wishlist = {
    /* 愿望单条目：游戏 id 数组 */
    list: function () {
      var ids = readJson(WISH_KEY, []);
      return Array.isArray(ids) ? ids.filter(function (id) { return !!id; }) : [];
    },
    save: function (ids) {
      writeJson(WISH_KEY, ids);
      syncBadges();
    },
    has: function (id) { return this.list().indexOf(id) >= 0; },
    add: function (id) {
      if (this.has(id)) return this.list();
      this.save(this.list().concat([id]));
      return this.list();
    },
    remove: function (id) {
      this.save(this.list().filter(function (x) { return x !== id; }));
    },
    toggle: function (id) {
      if (this.has(id)) { this.remove(id); return false; }
      this.add(id);
      return true;
    },
    count: function () { return this.list().length; }
  };

  /* 顶栏购物车 / 愿望单角标数量同步 */
  function syncBadges() {
    var c = cart.count();
    var w = wishlist.count();
    document.querySelectorAll('[data-cart-count]').forEach(function (el) {
      el.textContent = c;
      el.classList.toggle('hidden', c === 0);
    });
    document.querySelectorAll('[data-wish-count]').forEach(function (el) {
      el.textContent = w;
      el.classList.toggle('hidden', w === 0);
    });
  }

  global.App = {
    toast: toast,
    open: openLayer,
    close: closeLayer,
    closeAll: closeAllLayers,
    validate: validate,
    initTabs: initTabs,
    initUploads: initUploads,
    initDropdowns: initDropdowns,
    initPlatformSwitch: initPlatformSwitch,
    initLoginModal: initLoginModal,
    countUp: countUp,
    cart: cart,
    wishlist: wishlist,
    syncBadges: syncBadges,
    theme: {
      get: currentTheme,
      set: applyTheme,
      toggle: toggleTheme
    }
  };
})(window);
