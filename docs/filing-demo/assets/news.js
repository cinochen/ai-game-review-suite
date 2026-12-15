/* ==========================================================================
   图片新闻 / 视频新闻：首页轮播 + 列表页 + 文章详情页
   数据源：assets/news-data.js（window.NEWS_DATA，抓取自 www.nppa.gov.cn）
   ========================================================================== */
(function () {
  'use strict';

  var DATA = window.NEWS_DATA || { tpxw: [], spxw: [] };

  function groups() { return { tpxw: '图片新闻', spxw: '视频新闻', ywdt: '业务动态', zcfg: '政策法规' }; }

  function findItem(id) {
    var hit = null;
    Object.keys(DATA).forEach(function (k) {
      (DATA[k] || []).forEach(function (it) { if (it.id === id) hit = it; });
    });
    return hit;
  }

  function articleUrl(id) { return 'news-article.html?id=' + encodeURIComponent(id); }
  function listUrl(type) { return 'news.html?type=' + encodeURIComponent(type); }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  /* ------------------------------------------------------------------
     首页轮播（只展示图片新闻，不做类型切换）
     ------------------------------------------------------------------ */
  function initCarousel() {
    var root = document.querySelector('.news-feature');
    if (!root) return;

    var slide = root.querySelector('[data-nf-link]');
    var img = root.querySelector('[data-nf-img]');
    var caption = root.querySelector('[data-nf-caption]');
    var dotsWrap = root.querySelector('[data-nf-dots]');
    var prev = root.querySelector('[data-nf-prev]');
    var next = root.querySelector('[data-nf-next]');

    var type = 'tpxw';
    var index = 0;
    var timer = null;

    function items() { return DATA[type] || []; }

    function renderDots() {
      if (!dotsWrap) return;
      var n = items().length;
      if (dotsWrap.children.length !== n) {
        dotsWrap.innerHTML = '';
        for (var i = 0; i < n; i++) dotsWrap.appendChild(document.createElement('span'));
      }
      Array.prototype.forEach.call(dotsWrap.children, function (d, i) {
        d.classList.toggle('on', i === index);
      });
    }

    function render() {
      var list = items();
      if (!list.length) return;
      if (index < 0) index = list.length - 1;
      if (index >= list.length) index = 0;
      var it = list[index];

      if (img) {
        img.src = it.hero || it.thumb;
        img.alt = it.title;
      }
      if (caption) caption.textContent = it.title;
      if (slide) {
        var href = articleUrl(it.id);
        slide.href = href;
        slide.setAttribute('href', href);
        slide.setAttribute('aria-label', it.title + '（查看详情）');
      }
      renderDots();
    }

    function restart() {
      if (timer) clearInterval(timer);
      timer = setInterval(function () { index++; render(); }, 6000);
    }

    if (prev) prev.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      index--;
      render();
      restart();
    });
    if (next) next.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      index++;
      render();
      restart();
    });

    if (dotsWrap) {
      dotsWrap.addEventListener('click', function (e) {
        var i = Array.prototype.indexOf.call(dotsWrap.children, e.target);
        if (i < 0) return;
        index = i;
        render();
        restart();
      });
    }

    root.addEventListener('mouseenter', function () { if (timer) clearInterval(timer); });
    root.addEventListener('mouseleave', restart);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { if (timer) clearInterval(timer); }
      else restart();
    });

    render();
    restart();
  }

  /* ------------------------------------------------------------------
     列表页 news.html
     ------------------------------------------------------------------ */
  function initList() {
    var grid = document.querySelector('[data-ns-grid]');
    if (!grid) return;

    var params = new URLSearchParams(location.search);
    var type = params.get('type') === 'spxw' ? 'spxw' : 'tpxw';

    var switchBtns = Array.prototype.slice.call(document.querySelectorAll('[data-ns-switch]'));
    var titleEl = document.querySelector('[data-ns-title]');
    var countEl = document.querySelector('[data-ns-count]');
    var crumbEl = document.querySelector('[data-ns-crumb]');

    function render(list, t) {
      var labels = groups();
      if (titleEl) titleEl.textContent = labels[t];
      if (crumbEl) crumbEl.textContent = labels[t];
      if (countEl) countEl.textContent = '共 ' + list.length + ' 条';
      document.title = labels[t] + ' · 国家新闻出版署';
      switchBtns.forEach(function (b) {
        b.classList.toggle('on', b.getAttribute('data-ns-switch') === t);
      });

      grid.innerHTML = list.map(function (it) {
        var thumb = it.thumb || it.hero;
        return '<a class="ns-card" href="' + articleUrl(it.id) + '">' +
          '<span class="ns-card-thumb">' +
            '<img src="' + esc(thumb) + '" alt="' + esc(it.title) + '" loading="lazy" decoding="async">' +
            (t === 'spxw' ? '<span class="ns-card-play"><i class="ri-play-fill"></i></span>' : '') +
          '</span>' +
          '<span class="ns-card-body">' +
            '<span class="ns-card-title">' + esc(it.title) + '</span>' +
            '<span class="ns-card-date">' + esc(it.date) + '</span>' +
          '</span>' +
        '</a>';
      }).join('');
    }

    switchBtns.forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        var t = btn.getAttribute('data-ns-switch');
        try { history.replaceState(null, '', listUrl(t)); } catch (err) {}
        render(DATA[t] || [], t);
      });
    });

    render(DATA[type] || [], type);
  }

  /* ------------------------------------------------------------------
     文章页 news-article.html
     ------------------------------------------------------------------ */
  function initArticle() {
    var host = document.querySelector('[data-na-host]');
    if (!host) return;

    var id = new URLSearchParams(location.search).get('id');
    var it = findItem(id);

    if (!it) {
      host.innerHTML =
        '<div class="yw-crumb">' +
          '<a href="index.html">首页</a>' +
          '<i class="ri-arrow-right-s-line"></i>' +
          '<em>正文</em>' +
        '</div>' +
        '<a class="ns-back" href="index.html"><i class="ri-arrow-left-line"></i>返回首页</a>' +
        '<h1 class="ns-article-title">未找到该篇新闻</h1>' +
        '<div class="ns-article-empty">' +
          '<i class="ri-error-warning-line"></i>' +
          '<p>该条内容可能已下线，或链接不完整。请返回列表重新选择。</p>' +
        '</div>';
      return;
    }

    var type = it.id.indexOf('spxw') === 0 ? 'spxw'
             : (it.id.indexOf('ywdt') === 0 ? 'ywdt'
             : (it.id.indexOf('zcfg') === 0 ? 'zcfg' : 'tpxw'));
    var labels = groups();
    /* 业务动态/政策法规来自本站栏目页，返回对应列表；图片/视频新闻回本站新闻列表 */
    var backText = type === 'ywdt' ? '返回业务动态'
                 : (type === 'zcfg' ? '返回政策法规' : '返回' + labels[type]);
    document.title = it.title + ' - ' + labels[type] + ' - 国家新闻出版署';

    var videoHtml = '';
    if (it.video && it.video.durl) {
      videoHtml =
        '<div class="ns-video" data-nv-wrap>' +
          '<video controls preload="metadata" playsinline poster="' + esc(it.hero) + '" data-nv>' +
            '<source src="' + esc(it.video.durl) + '" type="video/mp4">' +
            '您的浏览器不支持内嵌视频播放。' +
          '</video>' +
        '</div>';
    } else if (it.video && it.video.src) {
      videoHtml =
        '<div class="ns-video">' +
          '<iframe src="' + esc(it.video.src) + '" width="100%" height="495" frameborder="0" ' +
          'allowfullscreen style="display:block;border:0"></iframe>' +
        '</div>';
    }

    var typeIcon = type === 'spxw' ? 'ri-play-circle-line'
                 : (type === 'ywdt' ? 'ri-article-line'
                 : (type === 'zcfg' ? 'ri-government-line' : 'ri-image-line'));
    /* 返回一律回本站：业务动态→ywdt.html，政策法规→zcfg.html，
       图片/视频新闻→news.html?type=xxx。
       注意 index.html#guide 会被导航脚本识别为「申报指南」面板，故不使用带 hash 的返回 */
    var backHref = type === 'ywdt' ? 'ywdt.html'
                 : (type === 'zcfg' ? 'zcfg.html' : listUrl(type));
    var backTarget = '';

    /* 正文过短视为「附件型发布」，避免文章页只剩几个字 */
    var plainBody = (it.body || '').replace(/<[^>]+>/g, '').trim();
    var hasBody = plainBody.length >= 40;

    host.innerHTML =
      '<div class="yw-crumb">' +
        '<a href="index.html">首页</a>' +
        '<i class="ri-arrow-right-s-line"></i>' +
        '<a href="' + backHref + '">' + backText.replace(/^返回/, '') + '</a>' +
        '<i class="ri-arrow-right-s-line"></i>' +
        '<em>正文</em>' +
      '</div>' +
      '<a class="ns-back" href="' + backHref + '"' + backTarget + '>' +
        '<i class="ri-arrow-left-line"></i>' + backText + '</a>' +
      '<h1 class="ns-article-title">' + esc(it.title) + '</h1>' +
      '<div class="ns-article-meta">' +
        '<span><i class="ri-calendar-line"></i>' + esc(it.date) + '</span>' +
        (it.source ? '<span><i class="ri-newspaper-line"></i>' + esc(it.source) + '</span>' : '') +
        '<span><i class="ri-government-line"></i>国家新闻出版署</span>' +
        '<span><i class="' + typeIcon + '"></i>' + labels[type] + '</span>' +
      '</div>' +
      videoHtml +
      (hasBody
        ? '<div class="ns-article-body">' + it.body + '</div>'
        : '<div class="ns-article-empty">' +
            '<i class="ri-file-word-line"></i>' +
            '<p>' + (type === 'spxw'
              ? '该条为视频新闻，正文内容以视频为准。'
              : '该条政策以附件形式发布，站内未收录正文。') + '</p>' +
          '</div>');

    /* 视频源在第三方 CDN，若被防盗链拦截则降级为静态封面，不跳外站 */
    var vd = host.querySelector('[data-nv]');
    if (vd) {
      var wrap = host.querySelector('[data-nv-wrap]');
      var fallback = function () {
        if (!wrap || wrap.getAttribute('data-fb') === '1') return;
        wrap.setAttribute('data-fb', '1');
        wrap.innerHTML =
          '<img src="' + esc(it.hero) + '" alt="' + esc(it.title) + '" style="width:100%;display:block">' +
          '<p class="ns-video-note">该视频源位于国家新闻出版署服务器，站外嵌入播放受限，演示环境暂以封面代替。</p>';
      };
      vd.addEventListener('error', fallback, true);
      var src = vd.querySelector('source');
      if (src) src.addEventListener('error', fallback);
    }
  }

  /* ------------------------------------------------------------------
     业务动态列表页 ywdt.html（仿 nppa 栏目页：左导航 + 右条目）
     ------------------------------------------------------------------ */
  function initYwdtList() {
    var list = document.querySelector('[data-yw-list]');
    if (!list) return;

    var items = DATA.ywdt || [];
    var countEl = document.querySelector('[data-yw-count]');
    var pager = document.querySelector('[data-yw-pager]');
    var pageInfo = document.querySelector('[data-yw-pageinfo]');

    if (countEl) countEl.textContent = '共 ' + items.length + ' 条';

    list.innerHTML = items.map(function (it) {
      return '<li class="yw-item">' +
        '<a class="yw-link" href="' + articleUrl(it.id) + '">' +
          '<i class="ri-circle-fill yw-dot" aria-hidden="true"></i>' +
          '<span class="yw-title">' + esc(it.title) + '</span>' +
          '<time class="yw-date">[' + esc(it.date) + ']</time>' +
        '</a>' +
      '</li>';
    }).join('');

    if (pager && pageInfo) {
      pager.hidden = false;
      pageInfo.textContent = '第 1 页 / 共 34 页　本页 ' + items.length + ' 条（演示环境仅接入第 1 页）';
    }
  }

  /* ------------------------------------------------------------------
     政策法规列表页 zcfg.html（支持左侧分类筛选）
     ------------------------------------------------------------------ */
  function initZcfgList() {
    var list = document.querySelector('[data-zc-list]');
    if (!list) return;

    var all = DATA.zcfg || [];
    var countEl = document.querySelector('[data-zc-count]');
    var pager = document.querySelector('[data-zc-pager]');
    var pageInfo = document.querySelector('[data-zc-pageinfo]');
    var head = document.querySelector('.yw-main-head h1');
    var catWrap = document.querySelector('[data-zc-cats]');
    var catLinks = catWrap ? Array.prototype.slice.call(catWrap.querySelectorAll('[data-zc-cat]')) : [];

    var CAT_NAMES = { all: '政策法规', law: '法律', reg: '法规', rule: '部门规章', conv: '国际公约', norm: '规范性文件' };

    function render(key) {
      var items = key === 'all' ? all : all.filter(function (it) { return it.catKey === key; });

      if (head) head.textContent = CAT_NAMES[key] || '政策法规';
      if (countEl) countEl.textContent = '共 ' + items.length + ' 条';

      catLinks.forEach(function (a) {
        a.classList.toggle('is-on', a.getAttribute('data-zc-cat') === key);
      });

      if (!items.length) {
        list.innerHTML = '<li class="yw-empty">该分类下暂无内容</li>';
      } else {
        list.innerHTML = items.map(function (it) {
          var cat = it.category ? '<span class="yw-tag">' + esc(it.category) + '</span>' : '';
          var noBody = !it.body || it.body.replace(/<[^>]+>/g, "").trim().length < 40;
          return '<li class="yw-item">' +
            '<a class="yw-link" href="' + articleUrl(it.id) + '">' +
              '<i class="ri-circle-fill yw-dot" aria-hidden="true"></i>' +
              cat +
              '<span class="yw-title">' + esc(it.title) + '</span>' +
              (noBody ? '<span class="yw-file">附件</span>' : '') +
              '<time class="yw-date">[' + esc(it.date || '—') + ']</time>' +
            '</a>' +
          '</li>';
        }).join('');
      }

      if (pager && pageInfo) {
        pager.hidden = false;
        pageInfo.textContent = '本页 ' + items.length + ' 条　数据来源：国家新闻出版署「信息公开 > 法定主动公开内容 > 政策法规」';
      }

      document.title = (CAT_NAMES[key] || '政策法规') + ' · 国家新闻出版署';
    }

    catLinks.forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var key = a.getAttribute('data-zc-cat') || 'all';
        try { history.replaceState(null, '', key === 'all' ? 'zcfg.html' : 'zcfg.html#' + key); } catch (err) {}
        render(key);
      });
    });

    /* 初始分类：读 hash，默认全部 */
    var initKey = (location.hash || '').replace('#', '');
    if (!CAT_NAMES[initKey]) initKey = 'all';
    render(initKey);
  }

  document.addEventListener('DOMContentLoaded', function () {
    initCarousel();
    initList();
    initArticle();
    initYwdtList();
    initZcfgList();
  });
})();
