(function () {
  'use strict';

  var panels = Array.prototype.slice.call(document.querySelectorAll('[data-panel]'));
  var crumb = document.getElementById('wCrumb');
  var toastEl = document.getElementById('wToast');
  var toastTimer = null;
  var pendingTimer = null;
  var pendingApproved = false;
  var titles = {
    gate: '我的游戏作品',
    works: '我的游戏作品',
    verify: '创作者身份认证',
    submit: '提交新作品审核',
    detail: '提审详情',
    pending: '认证审核中'
  };

  function showToast(message) {
    if (!toastEl) return;
    toastEl.innerHTML = '<i class="ri-checkbox-circle-line"></i>' + message;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2600);
  }

  function setRail(view) {
    var railView = (view === 'verify' || view === 'pending') ? 'verify' : 'gate';
    document.querySelectorAll('.w-rail-item[data-go]').forEach(function (el) {
      el.classList.toggle('is-active', el.getAttribute('data-go') === railView);
    });
  }

  function setTabs(view) {
    var tabView = (view === 'detail') ? 'works' : view;
    document.querySelectorAll('.w-tabs button').forEach(function (el) {
      el.classList.toggle('is-on', el.getAttribute('data-go') === tabView);
    });
  }

  function setPendingState(approved) {
    var orbit = document.getElementById('pendingOrbit');
    var orbitIcon = document.getElementById('pendingOrbitIcon');
    var title = document.getElementById('pendingTitle');
    var desc = document.getElementById('pendingDesc');
    var cta = document.getElementById('pendingCta');
    var step2 = document.getElementById('pendingStep2');
    var step2Title = document.getElementById('pendingStep2Title');
    var step2Desc = document.getElementById('pendingStep2Desc');
    var step3 = document.getElementById('pendingStep3');
    var step3Title = document.getElementById('pendingStep3Title');
    var step3Desc = document.getElementById('pendingStep3Desc');
    if (!orbit || !cta) return;

    orbit.classList.toggle('is-approved', approved);
    if (orbitIcon) orbitIcon.className = approved ? 'ri-check-line' : 'ri-error-warning-fill';
    if (title) title.textContent = approved ? '认证审核通过' : '资料已提交，等待平台审核';
    if (desc) desc.textContent = approved
      ? '你的创作者身份认证已通过，现在可以提交 AI 游戏作品。审核结果已同步至作品申报入口。'
      : '我们已收到你的认证资料，预计 1–2 个工作日完成审核。结果将发送至申请人手机号 158****8045，请注意查收。';
    cta.disabled = !approved;
    cta.setAttribute('aria-disabled', approved ? 'false' : 'true');
    if (step2) step2.className = 'w-pt ' + (approved ? 'is-done' : 'is-on');
    if (step2Title) step2Title.textContent = approved ? '平台审核通过' : '平台审核中';
    if (step2Desc) step2Desc.textContent = approved ? '主体、证件、人脸与账户信息已核验' : '主体、证件、人脸与账户信息核验';
    if (step3) step3.className = 'w-pt ' + (approved ? 'is-done' : '');
    if (step3Title) step3Title.textContent = '完成认证';
    if (step3Desc) step3Desc.textContent = approved ? '已解锁作品提交与收益结算' : '通过后解锁作品提交与收益结算';
    if (crumb) crumb.textContent = approved ? '认证审核通过' : '认证审核中';
  }

  function startPendingSequence() {
    var cta = document.getElementById('pendingCta');
    if (!cta) return;
    if (pendingApproved) { setPendingState(true); return; }
    setPendingState(false);
    clearTimeout(pendingTimer);
    pendingTimer = setTimeout(function () {
      pendingApproved = true;
      setPendingState(true);
    }, 3000);
  }

  function show(view) {
    if (!titles[view]) view = 'works';
    panels.forEach(function (panel) {
      var active = panel.getAttribute('data-panel') === view;
      panel.hidden = !active;
      panel.classList.toggle('is-active', active);
    });
    if (crumb) crumb.textContent = titles[view];
    setRail(view);
    setTabs(view);
    if (view === 'pending') startPendingSequence();
    else clearTimeout(pendingTimer);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (history.replaceState) history.replaceState(null, '', '#' + view);
  }


  var DETAIL_DATA = {
    "雾隐长安": {
      status: "平台审核中", badge: "is-blue",
      ticket: "AIGC-2026-11-04821",
      meta: "AI 动态剧情 · v1.2.0 · 提交于 2026-10-28 14:20 · 星野工作室 · 陈亦然",
      intro: "以「记忆修复」为线索的中式悬疑解谜单机，剧情由 AI 动态生成。",
      cover: "assets/2.webp", shots: ["assets/2.webp","assets/5.webp","assets/6.webp","assets/8.webp"], enName: "Fog Hidden Chang'an", tags: ["解谜","剧情"], age: "12+",
      steps: [["done","填写并提交资料"],["on","平台审核"],["todo","国家新闻出版署终审"],["todo","发放游戏版号"],["todo","发行上架"]],
      timeline: [
        {s:"done", t:"提交审核", d:"2026-10-28 14:20 · 陈亦然（创作者）"},
        {s:"done", t:"平台预检：预警", d:"2026-10-28 14:23 · 系统（MiniMax M3.1 Flash）· 耗时 3 分 12 秒", p:"命中 2 项预警：① 剧情文本疑似暴力描写 3 处 ② 未成年时长提醒弹窗在第 2 关被跳过"},
        {s:"done", t:"平台初审通过", d:"2026-10-29 10:05 · 审核员 SH-0213（初审）", p:"剧情文本已核实为文学化描述，不构成违规；请复审重点核查防沉迷机制与 AI 动态剧情提示。"},
        {s:"on", t:"平台复审中", d:"2026-10-30 09:00 · 审核员 SH-0417（复审）· 处理时限剩余 1 天 6 小时"}
      ],
      warnings: [
        {tag:"文本安全", title:"疑似暴力描写 3 处", text:"第 4 章分支「血流成河」等表述，需人工复核判断是否为文学化描写。"},
        {tag:"未保机制", title:"时长弹窗可跳过", text:"模拟未成年账号游玩时，第 2 关时长提醒弹窗被自动关闭，需修复后复审。"},
        {tag:"版权初筛", title:"疑似匹配 1 项", text:"UI 图标与素材库中某商业图标相似度 78%，需提供原创说明或替换。"}
      ],
      authority: null, reject: null,
      history: [["v1.0.0","2026-09-22 16:45","已驳回","is-red","未提交未成年人测试账号"],["v1.1.0","2026-10-12 10:30","已驳回","is-red","剧情含敏感词命中"],["v1.2.0","2026-10-28 14:20","平台审核中","is-blue","已按驳回意见修订"]],
      materials: [
        {t:"游戏基础信息", items:[["游戏分类","解谜 / 剧情"],["适龄分级","12+"],["内容要素","无付费 · 无广告 · 排行榜 · AI 动态生成剧情"],["一句话简介","以「记忆修复」为线索的中式悬疑解谜单机"]]},
        {t:"AI 生成溯源与版权材料", items:[["Agent 会话","37 轮 · 完整提示词工程记录已上传"],["AI 生成内容占比","62%"],["生成模型","MiniMax M3.1 Flash"],["溯源完整性","通过 · 已附 AI 生成内容声明"]]},
        {t:"游戏程序包与在线试玩", items:[["提交版本","v1.2.0"],["安装包大小","1.8 GB"],["在线试玩","已开启 · 审核员可直接内嵌试玩"]]},
        {t:"版权与资质文件", items:[["主体资质","营业执照 · 星野工作室"],["软著登记号","R-2026-0311"],["其他材料","AI 生成内容声明 · 素材授权说明"]]},
        {t:"审核配套测试物料", items:[["未成年人测试账号","2 组 · 已提供"],["时长限制验证","通过"],["付费拦截验证","不适用（无内购）"]]},
        {t:"合规承诺书", items:[["签署状态","已电子签署"],["签署时间","2026-10-28 14:12"]]}
      ],
      contact: [["当前处理人","审核员 SH-0417（复审）"],["处理时限","剩余 1 天 6 小时"],["结果推送","审核结论将原路推送至本页"]]
    },

    "像素农场物语": {
      status: "已通过", badge: "is-green",
      ticket: "AIGC-2026-10-03744",
      meta: "固定内容 · v2.0.1 · 提交于 2026-10-09 09:12 · 星野工作室 · 陈亦然",
      intro: "像素风农场经营与种植养成手游，主打轻度休闲与离线经营。",
      cover: "assets/1.webp", shots: ["assets/1.webp","assets/7.webp","assets/3.webp","assets/5.webp"], enName: "Pixel Farm Story", tags: ["模拟经营"], age: "6+",
      steps: [["done","填写并提交资料"],["done","平台审核"],["done","国家新闻出版署终审"],["done","发放游戏版号"],["done","发行上架"]],
      timeline: [
        {s:"done", t:"提交资料", d:"2026-10-09 09:12 · 陈亦然（创作者）"},
        {s:"done", t:"平台预审通过", d:"2026-10-09 09:15 · 系统（MiniMax M3.1 Flash）· 耗时 2 分 41 秒", p:"未命中内容安全与版权相似度预警。"},
        {s:"done", t:"平台审核通过", d:"2026-10-10 14:32 · 审核员 SH-0213（初审）"},
        {s:"done", t:"国家新闻出版署终审通过", d:"2026-10-14 10:20 · 国家新闻出版署", p:"内购点位与广告位均已核验合规，防沉迷提示展示正常。"},
        {s:"done", t:"发放游戏版号并上架", d:"2026-10-15 09:10 · 版号 ISBN 978-7-XXXX-XXXX-X", p:"已同步至 C 端发行平台完成上架。"}
      ],
      warnings: null,
      authority: {
        label:"已通过", badge:"is-green", receipt:"国新出审〔2026〕0311 号", accepted:"2026-10-12 10:05", deadline:"已办结", stage:"已发放游戏版号",
        flow:[{t:"省级出版主管部门受理", d:"2026-10-12 10:05 · 上海市新闻出版局"},{t:"转报国家新闻出版署", d:"2026-10-13 09:40 · 省级初审通过"},{t:"国家新闻出版署终审通过", d:"2026-10-14 10:20 · 编号 国新出审〔2026〕0311 号"}],
        isbn:{label:"已发放", badge:"is-green", rows:[["版号","978-7-XXXX-XXXX"],["发放机构","国家新闻出版署"],["受理编号","国新出审〔2026〕0311 号"],["发放时间","2026-10-15 09:10"]], note:"版号已发放并完成备案，作品已同步上架发行。"}
      },
      reject: null,
      history: [["v1.9.0","2026-09-18 15:30","已驳回","is-red","付费校验逻辑异常"],["v2.0.0","2026-10-02 10:10","复审中","is-blue","补充未成年人测试账号"],["v2.0.1","2026-10-09 09:12","已通过","is-green","已按驳回意见修订并上架"]],
      materials: [
        {t:"游戏基础信息", items:[["游戏分类","模拟经营"],["适龄分级","6+"],["内容要素","包含付费 / 内购 · 包含广告 · 包含排行榜"],["一句话简介","像素风农场经营与种植养成手游"]]},
        {t:"AI 生成溯源与版权材料", items:[["Agent 会话","12 轮 · 提示词记录完整"],["AI 生成内容占比","21%"],["生成模型","MiniMax M3.1 Flash"],["溯源完整性","通过"]]},
        {t:"游戏程序包与在线试玩", items:[["提交版本","v2.0.1"],["安装包大小","620 MB"],["在线试玩","已开启"]]},
        {t:"版权与资质文件", items:[["主体资质","营业执照 · 星野工作室"],["软著登记号","R-2026-0192"],["版号 / 备案","京ICP备 2026-1183 号"]]},
        {t:"审核配套测试物料", items:[["未成年人测试账号","1 组 · 已提供"],["时长限制验证","通过"],["付费拦截验证","通过 · 8 岁账号不可付费"]]},
        {t:"合规承诺书", items:[["签署状态","已电子签署"],["签署时间","2026-10-09 09:05"]]}
      ],
      contact: [["当前处理人","已结单 · 审核员 SH-0102（终审）"],["处理时限","已结单"],["结果推送","已上架 C 端发行平台"]]
    },

    "深海信标": {
      status: "已驳回", badge: "is-red",
      ticket: "AIGC-2026-09-03152",
      meta: "玩家自由输入 · v0.9.0 · 提交于 2026-09-22 16:45 · 星野工作室 · 陈亦然",
      intro: "深海科幻解谜冒险，支持玩家自由输入并生成分支剧情。",
      cover: "assets/8.webp", shots: ["assets/8.webp","assets/4.webp","assets/3.webp","assets/6.webp"], enName: "Deep Sea Beacon", tags: ["冒险","解谜"], age: "16+",
      steps: [["done","填写并提交资料"],["done","平台审核"],["bad","国家新闻出版署终审"],["todo","发放游戏版号"],["todo","发行上架"]],
      timeline: [
        {s:"done", t:"提交资料", d:"2026-09-22 16:45 · 陈亦然（创作者）"},
        {s:"done", t:"平台预审：预警", d:"2026-09-22 16:48 · 系统（MiniMax M3.1 Flash）· 耗时 3 分 05 秒", p:"命中 3 项预警：① 血腥描写 3 处 ② 未提供未成年人测试账号 ③ Agent 日志缺失 1 轮"},
        {s:"done", t:"平台审核通过", d:"2026-09-26 09:20 · 审核员 SH-0213（初审）", p:"平台侧已整改完毕，转报国家新闻出版署终审。"},
        {s:"bad", t:"国家新闻出版署终审驳回", d:"2026-10-08 15:30 · 国家新闻出版署", p:"存在 3 项不达标内容，请按下方驳回意见修订后重新提审。"}
      ],
      warnings: null,
      authority: {
        label:"已驳回", badge:"is-red", receipt:"国新出审〔2026〕0288 号", accepted:"2026-09-26 09:20", deadline:"已办结（驳回）", stage:"终审驳回",
        flow:[{t:"省级出版主管部门受理", d:"2026-09-26 09:20 · 上海市新闻出版局"},{t:"转报国家新闻出版署", d:"2026-09-29 14:00 · 省级初审通过"},{t:"国家新闻出版署终审驳回", d:"2026-10-08 15:30 · 退回整改"}],
        isbn:null
      },
      reject: {
        count:"不达标 3 项",
        items:[
          {tag:"内容违规", group:"游戏基础信息", title:"第 2 章存在血腥描写", text:"涉及 3 处角色受击动画，命中敏感词「鲜血 / 残肢」，请修改或提供说明"},
          {tag:"防沉迷失效", group:"审核配套测试物料", title:"未提供未成年人测试账号", text:"无法验证时长限制与付费拦截，请补充测试账号说明"},
          {tag:"AI 溯源不全", group:"AI 生成溯源与版权材料", title:"Agent 日志缺失第 2 轮会话", text:"请补充完整提示词工程记录或说明缺失原因"}
        ],
        note:"以上为出版主管部门终审意见，整改后需重新走平台审核 → 署终审流程。"
      },
      history: [["v0.9.0","2026-09-22 16:45","已驳回","is-red","3 项不达标待整改"]],
      materials: [
        {t:"游戏基础信息", items:[["游戏分类","冒险 / 解谜"],["适龄分级","16+"],["内容要素","包含聊天功能 · 玩家 UGC 自由输入"],["一句话简介","深海科幻解谜冒险，玩家可自由输入并生成分支剧情"]]},
        {t:"AI 生成溯源与版权材料", items:[["Agent 会话","26 轮 · 第 2 轮会话日志缺失"],["AI 生成内容占比","48%"],["生成模型","MiniMax M3.1 Flash"],["溯源完整性","不通过 · 待补充完整提示词工程记录"]]},
        {t:"游戏程序包与在线试玩", items:[["提交版本","v0.9.0"],["安装包大小","2.4 GB"],["在线试玩","已开启"]]},
        {t:"版权与资质文件", items:[["主体资质","营业执照 · 星野工作室"],["软著登记号","R-2026-0198"],["UGC 治理","已提交侵权投诉处理预案"]]},
        {t:"审核配套测试物料", items:[["未成年人测试账号","未提供 · 不达标"],["时长限制验证","未验证"],["付费拦截验证","未验证"]]},
        {t:"合规承诺书", items:[["签署状态","已电子签署"],["签署时间","2026-09-22 16:40"]]}
      ],
      contact: [["当前处理人","已结单 · 审核员 SH-0213（初审）"],["处理时限","已结单"],["结果推送","驳回意见已原路推送至本页"]]
    },

    "灵植培育日记": {
      status: "国家新闻出版署审核中", badge: "is-blue",
      ticket: "AIGC-2026-11-04906",
      meta: "固定内容 · v1.4.2 · 提交于 2026-11-02 11:08 · 星野工作室 · 陈亦然",
      intro: "面向青少年的植物种植科普与经营小游戏。",
      cover: "assets/7.webp", shots: ["assets/7.webp","assets/1.webp","assets/3.webp","assets/5.webp"], enName: "Spirit Plant Diary", tags: ["模拟经营","教育"], age: "6+",
      steps: [["done","填写并提交资料"],["done","平台审核"],["on","国家新闻出版署终审"],["todo","发放游戏版号"],["todo","发行上架"]],
      timeline: [
        {s:"done", t:"提交资料", d:"2026-11-02 11:08 · 陈亦然（创作者）"},
        {s:"done", t:"平台审核通过", d:"2026-11-02 11:09 · 系统（MiniMax M3.1 Flash）· 耗时 4 分 12 秒", p:"内容安全、版权相似度与 AI 溯源完整性均通过。"},
        {s:"on", t:"国家新闻出版署审核中", d:"2026-11-05 10:20 · 已转报国家新闻出版署 · 预计 60 个工作日内出结论"}
      ],
      warnings: null,
      authority: {
        label:"审核中", badge:"is-amber", receipt:"国新出审〔2026〕1174 号", accepted:"2026-11-05 10:20", deadline:"受理后 60 个工作日", stage:"国家新闻出版署终审中",
        flow:[{t:"省级出版主管部门受理", d:"2026-11-05 10:20 · 上海市新闻出版局"},{t:"转报国家新闻出版署", d:"2026-11-06 09:15 · 省级初审通过"},{t:"国家新闻出版署终审", d:"2026-11-06 09:15 起 · 预计 60 个工作日"}],
        isbn:null
      },
      reject: null,
      history: [["v1.4.2","2026-11-02 11:08","预审中","is-blue","本次提审版本"]],
      materials: [
        {t:"游戏基础信息", items:[["游戏分类","模拟经营 / 教育"],["适龄分级","6+"],["内容要素","无付费 · 无广告 · 包含排行榜"],["一句话简介","面向青少年的植物种植科普与经营小游戏"]]},
        {t:"AI 生成溯源与版权材料", items:[["Agent 会话","9 轮 · 提示词记录完整"],["AI 生成内容占比","18%"],["生成模型","MiniMax M3.1 Flash"],["溯源完整性","预审核查中"]]},
        {t:"游戏程序包与在线试玩", items:[["提交版本","v1.4.2"],["安装包大小","410 MB"],["在线试玩","已开启"]]},
        {t:"版权与资质文件", items:[["主体资质","营业执照 · 星野工作室"],["软著登记号","R-2026-0402"],["其他材料","科普素材授权说明已提交"]]},
        {t:"审核配套测试物料", items:[["未成年人测试账号","1 组 · 已提供"],["时长限制验证","预审核查中"],["付费拦截验证","不适用（无内购）"]]},
        {t:"合规承诺书", items:[["签署状态","已电子签署"],["签署时间","2026-11-02 11:06"]]}
      ],
      contact: [["当前处理人","国家新闻出版署（终审）"],["处理时限","受理后 60 个工作日"],["结果推送","终审结论将在本页更新"]]
    },

    "风起洛阳": {
      status: "版号发放中", badge: "is-blue",
      ticket: "AIGC-2026-10-02058",
      meta: "固定内容 · v1.0.0 · 提交于 2026-10-20 10:15 · 星野工作室 · 陈亦然",
      intro: "以洛阳古都为背景的剧情解谜游戏，已通过内容审核，等待版号发放。",
      cover: "assets/4.webp", shots: ["assets/4.webp","assets/2.webp","assets/8.webp","assets/6.webp"], enName: "Wind Rises in Luoyang", tags: ["剧情","解谜"], age: "12+",
      steps: [["done","填写并提交资料"],["done","平台审核"],["done","国家新闻出版署终审"],["on","发放游戏版号"],["todo","发行上架"]],
      timeline: [
        {s:"done", t:"提交资料", d:"2026-10-20 10:15 · 陈亦然（创作者）"},
        {s:"done", t:"平台审核通过", d:"2026-10-23 14:02 · 审核员 SH-0417", p:"内容安全与 AI 溯源均通过，转报国家新闻出版署。"},
        {s:"done", t:"国家新闻出版署终审通过", d:"2026-11-12 16:00 · 编号 国新出审〔2026〕0426 号"},
        {s:"on", t:"版号发放中", d:"2026-11-12 16:00 起 · 出版主管部门编号与备案 · 预计 5 个工作日"}
      ],
      warnings: null,
      authority: {
        label:"已通过", badge:"is-green", receipt:"国新出审〔2026〕0426 号", accepted:"2026-10-26 09:30", deadline:"已办结", stage:"终审通过，版号待发放",
        flow:[{t:"省级出版主管部门受理", d:"2026-10-26 09:30 · 上海市新闻出版局"},{t:"转报国家新闻出版署", d:"2026-10-28 11:10 · 省级初审通过"},{t:"国家新闻出版署终审通过", d:"2026-11-12 16:00 · 编号 国新出审〔2026〕0426 号"}],
        isbn:{label:"发放中", badge:"is-amber", rows:[["版号","待发放（发放完成后显示）"],["发放机构","国家新闻出版署"],["受理编号","国新出审〔2026〕0426 号"],["预计完成","预计 5 个工作日内完成发放"]], note:"终审已通过，出版主管部门正在编号与备案；版号发放完成后才会出现在作品列表的「游戏版号」列。"}
      },
      reject: null,
      history: [["v1.0.0","2026-10-20 10:15","版号发放中","is-blue","等待版号发放后上架"]],
      materials: [
        {t:"游戏基础信息", items:[["游戏分类","剧情 / 解谜"],["适龄分级","12+"],["内容要素","无付费 · 无广告"],["一句话简介","以洛阳古都为背景的剧情解谜游戏"]]},
        {t:"AI 生成溯源与版权材料", items:[["Agent 会话","12 轮 · 提示词记录完整"],["AI 生成内容占比","22%"],["生成模型","MiniMax M3.1 Flash"],["溯源完整性","通过"]]},
        {t:"游戏程序包与在线试玩", items:[["提交版本","v1.0.0"],["安装包大小","1.2 GB"],["在线试玩","已开启"]]},
        {t:"版权与资质文件", items:[["主体资质","营业执照 · 星野工作室"],["软著登记号","R-2026-0301"],["版号状态","发放中"]]},
        {t:"审核配套测试物料", items:[["未成年人测试账号","1 组 · 已提供"],["时长限制验证","通过"],["付费拦截验证","不适用（无内购）"]]},
        {t:"合规承诺书", items:[["签署状态","已电子签署"],["签署时间","2026-10-20 10:12"]]}
      ],
      contact: [["当前处理人","国家新闻出版署（版号发放）"],["处理时限","预计 5 个工作日"],["结果推送","版号发放结果将在本页更新"]]
    }
  };


  function detailHead(no, title, sub, badge) {
    return '<div class="w-section-head"><span class="w-num">' + no + '</span><div><h2>' + title + '</h2>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' + (badge || '') + '</div>';
  }

  function renderSteps(steps) {
    return '<div class="w-detail-steps">' + steps.map(function (step, index) {
      var state = step[0], label = step[1];
      var mark = state === 'done' ? '<i class="ri-check-line"></i>' : state === 'bad' ? '<i class="ri-close-line"></i>' : (index + 1);
      return (index ? '<i></i>' : '') + '<div class="w-dstep is-' + state + '"><span>' + mark + '</span><b>' + label + '</b></div>';
    }).join('') + '</div>';
  }

  function renderTimeline(items, warnings, attach) {
    attach = attach || {};
    return '<div class="w-timeline">' + items.map(function (item) {
      var warnHtml = '';
      if (warnings && item.t.indexOf('平台预检') > -1) {
        warnHtml = '<div class="w-tl-warnings">' + warnings.map(function (w) {
          return '<div class="w-tl-warning"><div class="w-tl-warning-head"><b>' + w.title + '</b><span class="w-badge is-amber">' + w.tag + '</span></div><p>' + w.text + '</p></div>';
        }).join('') + '</div>';
      }
      var extra = '';
      for (var key in attach) {
        if (item.t.indexOf(key) > -1) { extra += attach[key]; }
      }
      return '<div class="w-tl is-' + item.s + '"><span></span><div><b>' + item.t + (warnHtml ? '<span class="w-tl-count">' + warnings.length + ' 项</span>' : '') + '</b><small>' + item.d + '</small>' + (item.p ? '<p>' + item.p + '</p>' : '') + warnHtml + extra + '</div></div>';
    }).join('') + '</div>';
  }

  function renderWarnings(items) {
    return '<div class="w-risk-list">' + items.map(function (item) {
      return '<div><span class="w-badge is-amber">' + item.tag + '</span><b>' + item.title + '</b><p>' + item.text + '</p></div>';
    }).join('') + '</div>';
  }

  function renderAuthority(a) {
    var html = '<div class="w-auth-meta">' +
      [['受理编号', a.receipt], ['受理时间', a.accepted], ['审核时限', a.deadline], ['当前环节', a.stage]].map(function (row) {
        return '<div><span>' + row[0] + '</span><b>' + row[1] + '</b></div>';
      }).join('') + '</div>';
    return html;
  }

  function renderIsbn(isbn) {
    return '<div class="w-isbn"><div class="w-isbn-head"><b>游戏版号发放</b><span class="w-badge ' + isbn.badge + '">' + isbn.label + '</span></div><div class="w-isbn-grid">' +
      isbn.rows.map(function (row) { return '<div><span>' + row[0] + '</span><b>' + row[1] + '</b></div>'; }).join('') +
      '</div><p class="w-isbn-note">' + isbn.note + '</p></div>';
  }

  function renderReject(r) {
    return '<div class="w-reject-list">' + r.items.map(function (item) {
      return '<div><div class="w-reject-head"><b>' + item.title + '</b><span class="w-badge is-red">' + item.tag + '</span></div><p>' + item.text + '</p></div>';
    }).join('') + '</div><div class="w-note w-reject-note"><i class="ri-information-line"></i>' + r.note + '</div>';
  }

  function renderHistory(rows) {
    return '<div class="w-table-scroll"><table class="w-table w-table-mini"><thead><tr><th>版本</th><th>提交时间</th><th>审核结果</th><th>说明</th></tr></thead><tbody>' +
      rows.map(function (row) {
        return '<tr><td>' + row[0] + '</td><td>' + row[1] + '</td><td><span class="w-badge ' + row[3] + '">' + row[2] + '</span></td><td>' + row[4] + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  var DETAIL_EXTRA = {
    "雾隐长安": { detail: "共 5 章 12 个场景。探索场景 → 收集线索 → 与 NPC 对话（AI 实时生成对白）→ 推理指认，通关需指认正确并保全 3 名证人。", monetize: "IAP（内购变现）" },
    "像素农场物语": { detail: "种植、收获、加工与订单交付循环；支持离线收益、季节活动与农场扩建。", monetize: "IAP（内购变现）" },
    "深海信标": { detail: "探索深海遗迹、收集信标、与 NPC 自由对话并生成分支剧情，最终拼合真相。", monetize: "免费" },
    "灵植培育日记": { detail: "培育植物、记录生长数据、完成科普任务与经营订单，解锁不同植物图鉴。", monetize: "免费" },
    "风起洛阳": { detail: "在洛阳城中探索线索、与 NPC 对话、推理真相，并根据选择解锁多结局。", monetize: "免费" }
  };

  function detailFileRow(fileName, meta) {
    return '<div class="w-detail-file"><i class="ri-file-text-line"></i><div><b>' + fileName + '</b><small>' + meta + '</small></div><div class="w-detail-file-actions"><button class="w-file-preview" type="button" data-preview-file="' + fileName + '" data-preview-meta="' + meta + '"><i class="ri-eye-line"></i>预览</button><span class="w-badge is-green">已上传</span></div></div>';
  }

  function materialFigure(src, caption) {
    return '<figure data-preview-image="' + src + '" data-preview-title="' + caption + '" title="点击查看大图"><img src="' + src + '" alt="' + caption + '"><figcaption>' + caption + '</figcaption></figure>';
  }

  function renderModuleMedia(title, work) {
    var shots = work.shots || [];
    if (title.indexOf('游戏基础信息') > -1) {
      var previewShots = shots.length > 2 ? shots.slice(2, 4) : shots.slice(0, 2);
      return '<div class="w-module-media w-module-media--five">' +
        materialFigure(work.cover, '宣传封面') +
        materialFigure(shots[1] || work.cover, '游戏横幅') +
        '<div class="w-module-video" data-preview-file="宣传短视频_' + work.name + '.mp4" data-preview-meta="宣传短视频 · MP4" title="点击预览视频材料"><i class="ri-play-circle-line"></i><span>宣传短视频 · 15–60 秒</span></div>' +
        previewShots.map(function (src, index) { return materialFigure(src, '宣传截图 ' + (index + 1)); }).join('') +
        '</div>';
    }
    if (title.indexOf('AI 生成溯源') > -1) {
      return detailFileRow('agent-log-' + work.ticket + '.json', 'Agent 对话 / 提示词日志 · JSON');
    }
    if (title.indexOf('游戏程序包') > -1) {
      return detailFileRow(work.name + '-' + ((work.meta.match(/v[0-9.]+/) || [''])[0]) + '.zip', '游戏程序包 · 审核测试包');
    }
    if (title.indexOf('版权与资质') > -1) {
      return detailFileRow('软著证书_' + work.name + '.pdf', '软件著作权证书 · PDF') + detailFileRow('出版申请书_' + work.name + '.pdf', '出版申请书 · PDF');
    }
    if (title.indexOf('审核配套测试物料') > -1) {
      var labels = ['实名注册截图', '时段时长控制截图', '付费截图', '游客模式截图'];
      return detailFileRow('敏感场景指引_v1.docx', '敏感场景指引 · DOCX') + '<div class="w-module-media w-module-media--anti">' + shots.slice(0, 4).map(function (src, index) {
        return materialFigure(src, labels[index]);
      }).join('') + '</div>';
    }
    if (title.indexOf('合规承诺书') > -1) {
      return detailFileRow('合规承诺函_企业_陈亦然_已签署.pdf', '签字 / 盖章扫描件 · PDF');
    }
    return '';
  }

  function extraMaterialItems(title, work) {
    var meta = DETAIL_EXTRA[work.name] || {};
    if (title.indexOf('游戏基础信息') > -1) {
      return [['游戏名称', work.name], ['英文别名', work.enName], ['详细玩法介绍', meta.detail || work.intro], ['变现方式', meta.monetize || '免费'], ['游戏标签', (work.tags || []).join(' / ')]];
    }
    if (title.indexOf('AI 生成溯源') > -1) {
      return [
        ['使用平台内置 AI-Agent', '部分使用（AI 生成 + 手工开发）'],
        ['模型来源', '平台内置 AI-Agent（平台已备案）'],
        ['模型备案号', '网信算备 310xxxx 号'],
        ['算法备案号', '网信算备 310xxxx 号'],
        ['AI 能力定级', 'L3 · AI 角色陪伴 / 持续情感互动'],
        ['生成内容标识配置', '已开启显式标识 + 隐式水印'],
        ['拟人化互动专项说明', 'AI 角色仅提供剧情对白，不开放自由情感引导；未成年人账号自动关闭 AI 陪伴模块。'],
        ['素材来源说明', '角色立绘：AI 生成（平台 Agent）；场景：原创手绘；音乐：外购授权；脚本：人工撰写。'],
        ['版本迭代记录', 'v0.1.0 首次提审；补充 AI 溯源日志与未成年人测试账号。']
      ];
    }
    if (title.indexOf('游戏程序包') > -1) {
      return [
        ['沙盒在线试玩链接', 'https://sandbox.aigame.cn/play/' + work.ticket.toLowerCase()],
        ['隐私政策链接', 'https://aigame.cn/legal/privacy'],
        ['更新说明', '修复已知问题，补充 AI 溯源日志与未成年人保护配置。'],
        ['请求域名白名单', 'api.aigame.cn；sandbox.aigame.cn']
      ];
    }
    if (title.indexOf('版权与资质') > -1) {
      return [
        ['权利证明形式', '软件著作权登记证书'],
        ['版号核发单', work.status === '已通过' || work.status === '版号发放中' ? '已上传 · 版号核发单.pdf' : '不适用（审核中）'],
        ['小游戏备案号', '京小游备 2026-0512'],
        ['ICP 备案主体', '星野互娱（上海）科技有限公司'],
        ['第三方 IP 授权', '不涉及'],
        ['肖像授权', '不涉及'],
        ['出版申请书', '已上传 · 出版申请书.pdf']
      ];
    }
    if (title.indexOf('审核配套测试物料') > -1) {
      return [
        ['成年人测试账号', '1 组 · 已提供'],
        ['游戏内黑名单关键词', '赌博 / 血腥 / 诱导付费 / 政治敏感'],
        ['AI 生成触发路径', '第 2 章与 NPC「长安书生」对话 → 输入自定义对白 → 实时生成剧情'],
        ['游戏防沉迷系统功能设置说明', '已完成实名注册、时段时长控制、付费限制与游客模式配置。'],
        ['敏感场景指引', '已上传 · 敏感场景指引_v1.docx']
      ];
    }
    if (title.indexOf('合规承诺书') > -1) {
      return [['承诺函版本', 'V2026.11'], ['签署方式', '电子签署'], ['回传文件', '已上传 · 合规承诺函_企业_陈亦然_已签署.pdf']];
    }
    return [];
  }

  function renderMaterials(groups, work) {
    var rejects = (work.reject && work.reject.items) || [];
    return '<div class="w-material-groups">' + groups.map(function (group) {
      var hits = rejects.filter(function (item) { return item.group === group.t; });
      var badge = hits.length ? '<span class="w-badge is-red">需整改</span>' : '<span class="w-badge">只读</span>';
      var note = '';
      if (hits.length) {
        note = '<div class="w-mat-reject">' + hits.map(function (item) {
          return '<div class="w-mat-reject-item"><b>' + item.tag + ' · ' + item.title + '</b><p>' + item.text + '</p></div>';
        }).join('') + '</div>';
      }
      return '<div class="w-detail-module' + (hits.length ? ' is-flagged' : '') + '"><div class="w-detail-module-head"><h3>' + group.t + '</h3>' + badge + '</div>' +
        renderModuleMedia(group.t, work) +
        '<div class="w-kv">' + group.items.concat(extraMaterialItems(group.t, work)).map(function (item) { return '<div><span>' + item[0] + '</span><b>' + item[1] + '</b></div>'; }).join('') + '</div>' + note + '</div>';
    }).join('') + '</div>';
  }

  function renderDetail(work) {
    var no = 1;
    var main = renderSteps(work.steps);
    var attach = {};
    if (work.authority) {
      attach['国家新闻出版署终审'] = '<div class="w-tl-attach">' + renderAuthority(work.authority) + '</div>';
      if (work.authority.isbn) {
        attach['发放游戏版号'] = '<div class="w-tl-attach">' + renderIsbn(work.authority.isbn) + '</div>';
      }
    }
    if (work.reject) {
      attach['国家新闻出版署终审'] = '<div class="w-tl-attach">' + renderReject(work.reject) + '</div>';
    }
    var merged = '<section class="w-card w-section">' + detailHead(no++, '审核进度', '最近更新 · ' + work.timeline[work.timeline.length - 1].d.split(' · ')[0]) + renderTimeline(work.timeline, work.warnings, attach);
    main += merged + '</section>';
    main += '<section class="w-card w-section">' + detailHead(no++, '历史版本', '共 ' + work.history.length + ' 个版本') + renderHistory(work.history) + '</section>';
    main += '<section class="w-card w-section">' + detailHead(no, '提审材料明细', (work.meta.match(/v[0-9.]+/) || [''])[0]) + renderMaterials(work.materials, work) + '</section>';
    return '<div class="w-form-col w-detail-full">' + main + '</div>';
  }

  /* 线上告警示例：新增一台在架作品「空洞信号」，其余作品不受影响 */
  if (DETAIL_DATA['像素农场物语'] && !DETAIL_DATA['空洞信号']) {
    DETAIL_DATA['空洞信号'] = JSON.parse(JSON.stringify(DETAIL_DATA['像素农场物语']));
    var __ct = DETAIL_DATA['空洞信号'];
    __ct.status = '已通过';
    __ct.badge = 'is-green';
    __ct.ticket = 'AIGC-2026-10-04102';
    __ct.meta = '固定内容 · v1.6.0 · 提交于 2026-10-18 10:26 · 星野工作室 · 陈亦然';
    __ct.intro = '深海遗迹中追索失联信号，AI 生成分支对白与结局，主打叙事与推理。';
    __ct.enName = 'Hollow Signal';
    __ct.cover = 'assets/8.webp';
    __ct.shots = ['assets/8.webp', 'assets/3.webp', 'assets/5.webp'];
    __ct.tags = ['剧情', '解谜'];
    __ct.age = '16+';
    __ct.postAlert = {
      hit: '新增未申报付费点',
      detail: '第 2 章「限时礼包」弹窗是上架后新增的，未在提审材料中申报；点击后会拉起第三方支付页，与申报的 IAP 通道不一致。',
      deadline: '2026-12-03 23:59',
      level: '限流级',
      evidence: 'EV-2026-1126-07',
      detected: '2026-11-26 09:14',
      effect: '已限制推荐位曝光，支付通道待核对；逾期未整改将自动下架并冻结当期结算。'
    };
  }

  function renderPostAlert(work) {
    var box = document.getElementById('detailAlert');
    if (!box) return;
    var a = work && work.postAlert;
    if (!a) { box.hidden = true; box.innerHTML = ''; return; }
    box.hidden = false;
    box.innerHTML =
      '<span class="w-alert-ico" aria-hidden="true"><i class="ri-error-warning-line"></i></span>' +
      '<div class="w-alert-body">' +
        '<div class="w-alert-title">平台检测到违规，请在 <b>' + a.deadline + '</b> 前完成整改</div>' +
        '<p class="w-alert-desc"><b>' + a.hit + '</b>：' + a.detail + '</p>' +
        '<p class="w-alert-desc">处置等级：<b>' + a.level + '</b>。' + a.effect + '</p>' +
        '<div class="w-alert-meta">检测时间 ' + a.detected + ' · 证据编号 ' + a.evidence + ' · 当前状态：待整改</div>' +
      '</div>' +
      '';
  }

  function applyDetail(name) {
    var title = document.getElementById('detailTitle');
    var meta = document.getElementById('detailMeta');
    var status = document.getElementById('detailStatus');
    var intro = document.getElementById('detailIntro');
    var cover = document.getElementById('detailCover');
    var tagsEl = document.getElementById('detailTags');
    var workName = document.getElementById('detailWorkName');
    var workEn = document.getElementById('detailWorkEn');
    var editBtn = document.getElementById('detailEditBtn');
    if (!title || !meta || !status) return;
    var work = DETAIL_DATA[name];
    if (!work) return;
    work.name = name;
    title.textContent = name + ' · 提审详情';
    meta.textContent = '工单 ' + work.ticket + ' · ' + work.meta;
    if (intro) intro.textContent = work.intro;
    if (cover && work.cover) { cover.src = work.cover; cover.alt = name; }
    if (workName) workName.textContent = name;
    if (workEn) workEn.textContent = work.enName || '';
    if (tagsEl && work.tags) {
      tagsEl.innerHTML = work.tags.map(function (tag) { return '<span class="w-tag">' + tag + '</span>'; }).join('') + '<span class="w-age-badge">' + work.age + '</span>';
    }
    if (work.postAlert) {
      status.textContent = '待整改';
      status.className = 'w-badge is-amber';
    } else {
      status.textContent = work.status;
      status.className = 'w-badge ' + work.badge;
    }
    renderPostAlert(work);
    if (editBtn) editBtn.hidden = !(work.status === '已通过' || work.status === '已驳回');
    var isbnEl = document.getElementById('detailIsbn');
    if (isbnEl) {
      if (work.isbn) {
        var rows = work.isbn.rows || [];
        var pick = function (key) {
          for (var i = 0; i < rows.length; i++) { if (rows[i][0] === key) return rows[i][1]; }
          return '';
        };
        var codeEl = document.getElementById('detailIsbnCode');
        if (codeEl) codeEl.textContent = pick('版号') || '—';
        var metaEl = document.getElementById('detailIsbnMeta');
        if (metaEl) {
          metaEl.innerHTML = rows
            .filter(function (row) { return row[0] !== '版号'; })
            .map(function (row) { return '<span>' + row[0] + ' ' + row[1] + '</span>'; })
            .join('');
        }
        isbnEl.hidden = false;
      } else {
        isbnEl.hidden = true;
      }
    }
    var layout = document.getElementById('detailLayout');
    if (layout) { layout.classList.add('is-full'); layout.innerHTML = renderDetail(work); }
  }

  function fillDetail(btn) {
    var name = btn.getAttribute('data-title') || '雾隐长安';
    try { sessionStorage.setItem('ai_detail_work', name); } catch (e) {}
    applyDetail(name);
  }

  document.addEventListener('click', function (event) {
    var toastTarget = event.target.closest('[data-toast]');
    if (toastTarget) {
      event.preventDefault();
      showToast(toastTarget.getAttribute('data-toast'));
      return;
    }

    var go = event.target.closest('[data-go]');
    if (go) {
      event.preventDefault();
      if (go.getAttribute('data-go') === 'detail') fillDetail(go);
      if (go.getAttribute('data-go') === 'submit') {
        var submitTitle = document.getElementById('submitTitle');
        if (submitTitle) submitTitle.textContent = '提交新作品审核';
      }
      show(go.getAttribute('data-go'));
      return;
    }

    var action = event.target.closest('[data-action]');
    if (action) {
      event.preventDefault();
      var type = action.getAttribute('data-action');
      if (type === 'save') {
        showToast('草稿已保存。');
      } else if (type === 'submit-work') {
        showToast('作品已提交，进入平台审核流程。');
        setTimeout(function () { show('works'); }, 700);
      }
    }

    var role = event.target.closest('.w-role');
    if (role) {
      document.querySelectorAll('.w-role').forEach(function (el) { el.classList.remove('is-on'); });
      role.classList.add('is-on');
    }
  });

  document.querySelectorAll('.w-upload input[type="file"]').forEach(function (input) {
    input.addEventListener('change', function () {
      var box = input.closest('.w-upload');
      if (!box || !input.files || !input.files[0]) return;
      var name = box.querySelector('b');
      var help = box.querySelector('small');
      var action = box.querySelector('span');
      if (name) name.textContent = input.files[0].name;
      if (help) help.textContent = '已选择 · 提交后由平台核验';
      if (action) action.textContent = '重新上传';
      box.classList.add('has-file');
    });
  });

  var pendingCta = document.getElementById('pendingCta');
  if (pendingCta) {
    pendingCta.addEventListener('click', function () {
      if (!pendingApproved) return;
      show('works');
    });
  }

  document.querySelectorAll('.w-shot input[type="file"]').forEach(function (input) {
    input.addEventListener('change', function () {
      var shot = input.closest('.w-shot');
      if (!shot || !input.files || !input.files[0]) return;
      shot.classList.add('is-filled');
      var icon = shot.querySelector('i');
      var label = shot.querySelector('span');
      if (icon) icon.className = 'ri-check-line';
      if (label) label.textContent = input.files[0].name;
    });
  });

  (function initTagPicker() {
    var root = document.getElementById('tagPicker');
    if (!root) return;
    var library = ['剧情', '解谜', '单机', 'AI 对话', '动作', '冒险', '模拟经营', '休闲', '角色扮演', '教育', '像素', '多人', '竞技', '音游'];
    var limit = 8;
    var selected = ['剧情', '解谜', '单机', 'AI 对话'];
    var chips = document.getElementById('tagChips');
    var panel = document.getElementById('tagPanel');
    var trigger = document.getElementById('tagTrigger');
    if (!chips || !panel || !trigger) return;

    function renderChips() {
      chips.innerHTML = '';
      selected.forEach(function (tag) {
        var chip = document.createElement('span');
        chip.className = 'w-tag-chip';
        chip.appendChild(document.createTextNode(tag));
        var remove = document.createElement('button');
        remove.type = 'button';
        remove.setAttribute('aria-label', '移除标签 ' + tag);
        remove.innerHTML = '<i class="ri-close-line"></i>';
        remove.addEventListener('click', function (event) {
          event.stopPropagation();
          selected = selected.filter(function (item) { return item !== tag; });
          renderChips();
          renderPanel();
        });
        chip.appendChild(remove);
        chips.appendChild(chip);
      });
      trigger.disabled = selected.length >= limit;
      trigger.title = selected.length >= limit ? '已达上限 ' + limit + ' 个' : '添加标签';
    }

    function renderPanel() {
      panel.innerHTML = '';
      library.forEach(function (tag) {
        var option = document.createElement('button');
        option.type = 'button';
        option.className = 'w-tag-option' + (selected.indexOf(tag) !== -1 ? ' is-on' : '');
        option.textContent = tag;
        option.disabled = selected.indexOf(tag) === -1 && selected.length >= limit;
        option.addEventListener('click', function (event) {
          event.stopPropagation();
          var index = selected.indexOf(tag);
          if (index !== -1) selected.splice(index, 1);
          else if (selected.length < limit) selected.push(tag);
          else return;
          renderChips();
          renderPanel();
        });
        panel.appendChild(option);
      });
    }

    trigger.addEventListener('click', function (event) {
      event.stopPropagation();
      panel.hidden = !panel.hidden;
    });

    document.addEventListener('click', function (event) {
      if (!root.contains(event.target)) panel.hidden = true;
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') panel.hidden = true;
    });

    renderChips();
    renderPanel();
  })();

  (function initIdentitySwitch() {
    var buttons = document.querySelectorAll('.w-role[data-identity]');
    if (!buttons.length) return;
    var panels = document.querySelectorAll('[data-verify-panel]');
    var sideLists = document.querySelectorAll('[data-side]');
    var pageBadge = document.getElementById('verifyPageBadge');
    var roleBadge = document.getElementById('verifyRoleBadge');
    var faceTarget = document.getElementById('verifyFaceTarget');
    var promiseFile = document.getElementById('verifyPromiseFile');

    function activateIdentity(identity) {
      var isPerson = identity === 'person';
      buttons.forEach(function (button) {
        button.classList.toggle('is-on', button.getAttribute('data-identity') === identity);
      });
      panels.forEach(function (panel) {
        panel.hidden = panel.getAttribute('data-verify-panel') !== identity;
      });
      sideLists.forEach(function (list) {
        list.hidden = list.getAttribute('data-side') !== identity;
      });
      if (pageBadge) pageBadge.textContent = isPerson ? '个人创作者 · 待提交' : '企业创作者 · 待提交';
      if (roleBadge) roleBadge.textContent = isPerson ? '个人创作者' : '企业创作者';
      if (faceTarget) faceTarget.textContent = isPerson ? '与上方「真实姓名 / 身份证号」一致的自然人' : '与上方「法定代表人」一致的自然人';
      if (promiseFile) promiseFile.textContent = isPerson ? '合规承诺函_个人_陈亦然_已签署.pdf' : '合规承诺函_企业_陈亦然_已签署.pdf';
    }

    buttons.forEach(function (button) {
      button.addEventListener('click', function () {
        activateIdentity(button.getAttribute('data-identity'));
      });
    });

    activateIdentity('company');
  })();

  var detailEditBtn = document.getElementById('detailEditBtn');
  if (detailEditBtn) {
    detailEditBtn.addEventListener('click', function () {
      var submitTitle = document.getElementById('submitTitle');
      if (submitTitle) submitTitle.textContent = '编辑游戏资料';
      show('submit');
    });
  }

  (function initMaterialPreview() {
    var modal = document.getElementById('previewModal');
    var body = document.getElementById('previewBody');
    var title = document.getElementById('previewTitle');
    var close = document.getElementById('previewClose');
    if (!modal || !body) return;

    function closePreview() {
      modal.hidden = true;
      body.innerHTML = '';
      document.body.style.overflow = '';
    }

    function openPreview(html, heading) {
      body.innerHTML = html;
      if (title) title.textContent = heading || '材料预览';
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
    }

    document.addEventListener('click', function (event) {
      var imgBtn = event.target.closest('[data-preview-image]');
      if (imgBtn) {
        event.preventDefault();
        var src = imgBtn.getAttribute('data-preview-image');
        var caption = imgBtn.getAttribute('data-preview-title') || '上传图片';
        openPreview('<div class="w-preview-image"><img src="' + src + '" alt="' + caption + '"><p>' + caption + '</p></div>', caption);
        return;
      }

      var fileBtn = event.target.closest('[data-preview-file]');
      if (fileBtn) {
        event.preventDefault();
        var name = fileBtn.getAttribute('data-preview-file');
        var meta = fileBtn.getAttribute('data-preview-meta') || '';
        var ext = name.split('.').pop().toUpperCase();
        openPreview('<div class="w-preview-file-doc"><i class="ri-file-text-line"></i><div><b>' + name + '</b><small>' + meta + '</small><span class="w-badge is-blue">' + ext + '</span></div></div><div class="w-preview-file-note"><i class="ri-information-line"></i>当前为原型演示，文件内容以实际提交材料为准。</div>', '文件预览');
        return;
      }

      if (event.target === modal) closePreview();
    });

    if (close) close.addEventListener('click', closePreview);
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !modal.hidden) closePreview();
    });
  })();

  var exit = document.getElementById('wExit');
  if (exit) {
    exit.addEventListener('click', function () {
      try { localStorage.removeItem('ai_game_login_phone'); } catch (e) {}
    });
  }

  var initial = (location.hash || '').replace('#', '');
  if (initial === 'detail') {
    var savedDetail = null;
    try { savedDetail = sessionStorage.getItem('ai_detail_work'); } catch (e) {}
    applyDetail(savedDetail && DETAIL_DATA[savedDetail] ? savedDetail : '雾隐长安');
  }
  show(titles[initial] ? initial : 'gate');

  /* ===== 平台通知浮层 ===== */
  (function () {
    var wrap = document.getElementById('wNotice');
    var btn = document.getElementById('wNoticeBtn');
    var pop = document.getElementById('wNoticePop');
    if (!wrap || !btn || !pop) return;

    function setOpen(open) {
      pop.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      wrap.classList.toggle('is-open', open);
    }
    btn.addEventListener('click', function (event) {
      event.stopPropagation();
      setOpen(pop.hidden);
    });
    document.addEventListener('click', function (event) {
      if (!wrap.contains(event.target)) setOpen(false);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !pop.hidden) { setOpen(false); btn.focus(); }
    });
    pop.addEventListener('click', function (event) {
      if (event.target.closest('[data-go], [data-toast]')) setOpen(false);
    });
  })();
})();

/* 警告行与作品行合并为一个 hover 区域 */
(function warnRowHover() {
  'use strict';
  var warnRows = document.querySelectorAll('.w-table tbody tr.w-warn-row');
  Array.prototype.forEach.call(warnRows, function (warn) {
    var main = warn.previousElementSibling;
    if (!main) return;
    function on() {
      main.classList.add('is-hover');
      warn.classList.add('is-hover');
    }
    function off() {
      main.classList.remove('is-hover');
      warn.classList.remove('is-hover');
    }
    [main, warn].forEach(function (el) {
      el.addEventListener('mouseenter', on);
      el.addEventListener('mouseleave', off);
    });
  });


/* ==========================================================================
   证照 OCR 识别：上传营业执照 / 身份证后自动回填身份信息
   （演示环境：本地模拟识别结果；接入真实 OCR 时替换 recognize() 即可）
   ========================================================================== */
(function initCertOCR() {
  'use strict';

  var FIELDS = {
    license: [
      { id: 'vfCompanyName', label: '企业名称' },
      { id: 'vfCreditCode', label: '统一社会信用代码' },
      { id: 'vfLegalName', label: '法定代表人姓名' }
    ],
    idcard: [
      { id: 'vfLegalName', label: '法定代表人姓名' },
      { id: 'vfLegalId', label: '法定代表人身份证号' },
      { id: 'vfPersonName', label: '真实姓名' },
      { id: 'vfPersonId', label: '身份证号' }
    ]
  };

  /* 演示数据：真实场景由 OCR 接口返回 */
  var DEMO = {
    license: {
      vfCompanyName: '星野互娱（上海）科技有限公司',
      vfCreditCode: '91310115MA1K3XYZ8Q',
      vfLegalName: '陈亦然'
    },
    idcard: {
      vfLegalName: '陈亦然',
      vfLegalId: '110105199203074518',
      vfPersonName: '陈亦然',
      vfPersonId: '110105199203074518'
    }
  };

  function statusBox(box) {
    var panel = box.closest('.w-ocr');
    return panel ? panel.querySelector('.w-ocr-status') : null;
  }

  function setStatus(box, type, text) {
    var el = statusBox(box);
    if (!el) return;
    el.hidden = false;
    el.className = 'w-ocr-status is-' + type;
    el.innerHTML = (type === 'ok'
      ? '<i class="ri-checkbox-circle-fill"></i>'
      : (type === 'loading' ? '<i class="ri-loader-4-line"></i>' : '<i class="ri-error-warning-line"></i>')) +
      '<span>' + text + '</span>';
  }

  /* 回填：只填当前可见面板内的字段，避免企业与个人互相覆盖 */
  function fill(box, data) {
    var filled = [];
    var panel = box.closest('.w-card') || document;
    Object.keys(data).forEach(function (id) {
      var input = panel.querySelector('#' + id);
      if (!input || !input.offsetParent) return;
      input.value = data[id];
      input.classList.add('is-ocr-filled');
      filled.push(id);
      setTimeout(function () { input.classList.remove('is-ocr-filled'); }, 1600);
    });
    return filled;
  }

  /* 模拟识别耗时；接真实接口时把这里换成上传 + 解析 */
  function recognize(type, done) {
    setTimeout(function () { done(DEMO[type]); }, 900);
  }

  document.querySelectorAll('.w-ocr-upload').forEach(function (box) {
    var input = box.querySelector('input[type="file"]');
    if (!input) return;

    input.addEventListener('change', function () {
      if (!input.files || !input.files[0]) return;
      var type = box.getAttribute('data-ocr');
      var fileName = input.files[0].name;

      var nameEl = box.querySelector('b');
      var helpEl = box.querySelector('small');
      var actionEl = box.querySelector('span');
      if (nameEl) nameEl.textContent = fileName;
      if (actionEl) actionEl.textContent = '重新上传';
      box.classList.add('has-file');

      setStatus(box, 'loading', '正在识别证照信息…');

      recognize(type, function (data) {
        if (!data) {
          setStatus(box, 'err', '识别失败，请上传清晰的证照原件，或手动填写');
          return;
        }
        var ids = fill(box, data);
        var labels = FIELDS[type]
          .filter(function (f) { return ids.indexOf(f.id) > -1; })
          .map(function (f) { return f.label; });

        setStatus(box, 'ok', '识别成功，已自动填入：' + labels.join('、') + '（请核对后提交）');
        if (helpEl) helpEl.textContent = '已识别 · 请核对下方信息';
      });
    });
  });
})();

})();
