/**
 * app/src/runtime/chapter-shell.js
 * Global Chapter 1 Navigation & Archival Shell (Structure A: 1960s Oak Index-Card Archive).
 * Provides:
 *  - Ordered scene progression (S0 -> S9) with non-blocking Next Scene affordance
 *  - [Tab] Oak Index-Card Archive chapter map (revisit any scene, shows completion & timeline)
 *  - [I] Scene-specific L2 archival provenance drawer (book/research/adaptation + pdf pages)
 *  - [O] Accessibility & audio settings (mute, large high-contrast captions, reduced motion)
 *  - Cross-chapter export payload (xor_card -> Chapter 2 PROMISE)
 */

import { ART_STYLES } from './art-styles.js';

export const CHAPTER1_SCENES = [
  { id: 'S0', year: '2012→1958', place: '档案引子', title: '冷开场：四千四百万美元与起点', branch: false, provenance: 'book (p20)', notes: '以五十余年后 Hinton 团队的拍卖引出 1958 年夏天华盛顿机房的起点。' },
  { id: 'S1', year: '1958-07-07', place: '华盛顿 · 美国气象局', title: 'IBM 704 模拟与次日头条', branch: false, provenance: 'book (p19–21); research (IBM 704 机房)', notes: '海军借用 200 万美元 IBM 704 运行感知机软件模拟，喂入约 50 张左右白卡后几乎全对；次日《纽约时报》与俄克拉荷马报纸标题剧烈膨胀（绝无 Mark I 光电相机）。' },
  { id: 'S2', year: '1958 下半年', place: '华盛顿 · 咖啡桌', title: '小银奶壶与“机械大脑”', branch: false, provenance: 'book (p21–22); research (《纽约客》)', notes: 'Rosenblatt 拿起小银奶壶说明泛化识别，直言感知机即“机械大脑”，同时坦承它不懂爱、希望、绝望与人性。1958 年 12 月《纽约客》誉之为大脑的首个严肃对手。' },
  { id: 'S3', year: '1960–1962', place: '布法罗 · 康奈尔航空实验室', title: 'Mark I 实机：调权、拔线与手写上限', branch: false, provenance: 'book (p21–25); research (20×20 CdS/电位器); adaptation (T4 断路重学)', notes: '400 光敏管改装相机 + 电话配线板 + 16 枚马达电位器。T4 交互严格保持 3–4 根跳线断开以呈现真实单层感知机降准与剩余通道重学；1962 年《Principles of Neurodynamics》冷静降温并批评媒体如寻血猎犬。' },
  { id: 'S4', year: '1966', place: '波多黎各 · 圣胡安希尔顿', title: '会场发难与缺席名单', branch: false, provenance: 'book (p25–26)', notes: '严格遵循史实：Rosenblatt 未赴波多黎各。体验者以 CAL 工程师 Ron Swonger 视角旁听 SRI John Munson 报告，经历 MIT Marvin Minsky 公开质疑、邻座 Richard Duda 点出经费竞争，以及 Minsky 先赞图形学巧妙再补问的复杂面貌。' },
  { id: 'S5', year: '1969', place: 'MIT / 康奈尔实验桌', title: '两点卡 XOR 撞墙与经费转向', branch: false, provenance: 'book (p26–27); research (1969 MIT Press 封面); adaptation (3旋钮与第二层卡滞盒)', notes: '真实单层感知机无法解决异或 XOR（穷举最高 3/4，训练永不收敛，T5）；加装第二层时旧规则不知该调哪枚隐藏权重（T9，零暗中反向传播）。随后政府经费大举转向由人写规则的符号主义 AI。' },
  { id: 'S6', year: '1980s 旁支', place: '得州奥斯汀 · Cyc', title: '另一条路：规则之海', branch: true, provenance: 'book (p27); adaptation (6 枚离线规则键)', notes: '时间旁支明确标示为 1980 年代中期奥斯汀 Cyc 符号主义尝试：人手逐条写下喝咖啡常识规则，立刻遭遇无尽反例雪崩（呼应 S2 小银奶壶）。' },
  { id: 'S7', year: '1960s 末', place: '康奈尔 · 黄昏书桌', title: '退潮：Tobermory 与无定论实验', branch: false, provenance: 'book (p27–28)', notes: '回到 1960 年代末康奈尔：语音机器 Tobermory 未奏效，随后转向大鼠迷宫脑物质实验且结果无定论（严守克制，不展示任何解剖/注射画面）。' },
  { id: 'S8', year: '1971-07-11', place: '切萨皮克湾 · 远岸', title: '盛夏静默：海湾远景', branch: false, provenance: 'book (p20, p28)', notes: '43 岁生日划船事故。严格保留原书“报纸未说明海上发生了什么；据一位同事转述”限定；零船上视角、零落水画面、零救援或点击游戏化（宪法 C5/C6）。' },
  { id: 'S9', year: '跨章尾声', place: '橡木档案桌 · 第二章之门', title: '未解的两点卡与 PROMISE', branch: false, provenance: 'book (p6, p29, p37); adaptation (跨章两点卡衔接)', notes: '拾起尚未归档的 1969 年两点卡，推开标有 CHAPTER 2 · PROMISE（“old ideas are new”）的门扉——十余年后 Hinton 与 Rumelhart 用反向传播解开了“两块颜色不同吗？”。' },
];

export class ChapterShell {
  constructor(runtime) {
    this.runtime = runtime;
    this.completed = new Set();
    this.sceneProgress = {};
    this.openDrawer = null; // null | 'archive' | 'provenance' | 'settings'
    this.provenanceTab = 'sources'; // 'sources' | 'world'
    this.settings = {
      muted: false,
      largeText: false,
      reducedMotion: false,
    };
    this.xorCardCarried = false;
    this.lastSceneChangeTs = 0;

    this.topNavEl = document.getElementById('hud-top-actions');
    this.drawerHostEl = document.getElementById('drawer-host');
    this.nextBtnEl = null;

    this._bindGlobalEvents();
    this.renderTopBar();
  }

  getSceneMeta(sceneId) {
    return CHAPTER1_SCENES.find((s) => s.id === sceneId) || CHAPTER1_SCENES[0];
  }

  getNextSceneId(sceneId) {
    const idx = CHAPTER1_SCENES.findIndex((s) => s.id === sceneId);
    if (idx === -1 || idx >= CHAPTER1_SCENES.length - 1) return null;
    return CHAPTER1_SCENES[idx + 1].id;
  }

  markCompleted(sceneId, payload = {}) {
    this.completed.add(sceneId);
    this.sceneProgress[sceneId] = { completed: true, ...payload };
    if (sceneId === 'S9') this.xorCardCarried = true;
    this.runtime.world?.setCardsFiledCount(this.completed.size);
    this.runtime.emit('scene_completed', { scene: sceneId, ...payload });
    this.renderTopBar();
    this._persistExport();
  }

  _persistExport() {
    const data = this.getChapterExport();
    try {
      window.localStorage?.setItem('gm_ch1_export', JSON.stringify(data));
    } catch {}
    window.__gm_chapter1_export = data;
  }

  getChapterExport() {
    return {
      chapter: 'chapter1-genesis',
      completedScenes: Array.from(this.completed),
      allCompleted: CHAPTER1_SCENES.every((s) => this.completed.has(s.id)),
      xor_card_carried: this.xorCardCarried,
      nextChapter: { id: 'chapter2-promise', title: 'PROMISE', epigraph: 'old ideas are new' },
      sceneProgress: { ...this.sceneProgress },
      world_snapshot: this.runtime.world ? this.runtime.world.exportSnapshot() : null,
    };
  }

  hideTooltip() {
    const tip = document.getElementById('hover-tooltip');
    if (tip) tip.style.display = 'none';
  }

  gotoScene(sceneId, beatId = null) {
    this.lastSceneChangeTs = performance.now();
    this.closeDrawer();
    this.hideTooltip();
    const modal = document.getElementById('modal-host');
    if (modal) modal.innerHTML = '';
    this.runtime.goto(sceneId, beatId);
    this.renderTopBar();
  }

  onSceneChange() {
    this.lastSceneChangeTs = performance.now();
    this.closeDrawer();
    this.hideTooltip();
    this.renderTopBar();
  }

  goNextScene() {
    if (performance.now() - this.lastSceneChangeTs < 250) return false;
    const nextId = this.getNextSceneId(this.runtime.activeSceneId);
    if (nextId) {
      this.gotoScene(nextId);
      return true;
    }
    return false;
  }

  toggleDrawer(kind) {
    this.hideTooltip();
    if (this.openDrawer === kind) {
      this.closeDrawer();
      return;
    }
    this.openDrawer = kind;
    this.renderDrawer();
  }

  closeDrawer() {
    this.openDrawer = null;
    if (this.drawerHostEl) this.drawerHostEl.innerHTML = '';
  }

  renderTopBar() {
    if (!this.topNavEl) return;
    const cur = this.runtime.activeSceneId || 'S0';
    const nextId = this.getNextSceneId(cur);
    const done = this.completed.has(cur);
    const nextMeta = nextId ? this.getSceneMeta(nextId) : null;
    const styleMeta = this.runtime.artStyles?.getStyleMeta?.() || ART_STYLES[0];
    const nextHtml = nextId
      ? `<button type="button" data-shell="next" class="shell-btn ${done ? 'shell-next-ready' : ''}">${done ? `[Enter] 前往 ${nextId} · ${nextMeta.year} →` : `跳过至 ${nextId} →`}</button>`
      : '';
    this.topNavEl.innerHTML = `
      ${nextHtml}
      <button type="button" data-shell="styles" class="shell-btn" title="切换 3D 美术风格（快捷键 G 快速轮换）">[G] 画风：${styleMeta.name}</button>
      <button type="button" data-shell="archive" class="shell-btn">[Tab] 卡片匣 (${this.completed.size}/10)</button>
      <button type="button" data-shell="provenance" class="shell-btn">[I] 出处</button>
      <button type="button" data-shell="settings" class="shell-btn">[O] 设置</button>
    `;
  }

  renderDrawer() {
    if (!this.drawerHostEl) return;
    if (!this.openDrawer) {
      this.drawerHostEl.innerHTML = '';
      return;
    }
    const cur = this.runtime.activeSceneId || 'S0';
    const curMeta = this.getSceneMeta(cur);

    if (this.openDrawer === 'archive') {
      const cards = CHAPTER1_SCENES.map((s) => {
        const isCur = s.id === cur;
        const isDone = this.completed.has(s.id);
        return `
          <button type="button" class="archive-card ${isCur ? 'cur' : ''} ${s.branch ? 'branch' : ''}" data-goto="${s.id}">
            <div class="ac-top">
              <span class="ac-id">${s.id} · ${s.year}</span>
              <span class="ac-state">${isDone ? '✓ 已历' : (isCur ? '● 当前' : '○')}</span>
            </div>
            <div class="ac-place">${s.place}</div>
            <div class="ac-title">${s.title}</div>
          </button>
        `;
      }).join('');
      this.drawerHostEl.innerHTML = `
        <div class="archival-modal archive-modal" role="dialog" aria-label="1960s 橡木索引卡片匣">
          <div class="modal-head">
            <span>CHAPTER 1 · GENESIS — 橡木索引卡片匣（点击卡片可前往或重访任意幕）</span>
            <button type="button" class="modal-close" data-shell="close">关闭 [Esc]</button>
          </div>
          <div class="archive-grid">${cards}</div>
        </div>
      `;
    } else if (this.openDrawer === 'provenance') {
      const snap = this.runtime.world ? this.runtime.world.exportSnapshot() : null;
      const sceneEnts = this.runtime.world ? this.runtime.world.getSceneEntities(cur) : [];
      const tabBtns = `
        <div class="prov-tabs">
          <button type="button" class="wb-btn ${this.provenanceTab === 'sources' ? 'wb-primary' : ''}" data-prov-tab="sources">L2 史料出处</button>
          <button type="button" class="wb-btn ${this.provenanceTab === 'world' ? 'wb-primary' : ''}" data-prov-tab="world">世界状态与物理因果 (CWM)</button>
        </div>
      `;
      let bodyHtml = '';
      if (this.provenanceTab === 'world' && snap) {
        const formatVal = (v) => {
          if (v === null || v === undefined) return '—';
          if (typeof v === 'object') {
            if (Array.isArray(v)) return `[${v.length} items]`;
            return Object.entries(v).map(([kk, vv]) => `${kk}=${vv}`).join(', ');
          }
          return String(v);
        };
        const rows = sceneEnts.map((ent) => {
          const ph = ent.physics || {};
          const kvChips = Object.entries(ent.state || {})
            .filter(([, v]) => v !== null && (!Array.isArray(v) || v.length <= 6))
            .slice(0, 5)
            .map(([k, v]) => `<span class="cwm-kv">${k}: ${formatVal(v)}</span>`)
            .join('');
          return `<div class="cwm-row"><div><strong>${ent.id}</strong> <code>[${ent.location}]</code> · 质量 ${ph.mass_kg ?? '-'}kg / 摩擦 ${ph.friction ?? '-'} / 弹性 ${ph.restitution ?? '-'}</div><div>${kvChips}</div></div>`;
        }).join('');
        const hist = snap.recent_history.slice(-6).map((h) => `<li>#${h.step} <code>${h.action}</code> → ${h.changed_entities.join(', ')}</li>`).join('') || '<li>尚未触发状态迁移</li>';
        bodyHtml = `
          ${tabBtns}
          <p class="mono">全局跨幕不变量：<strong>${snap.invariants.ok ? `PASS (${snap.invariants.checked_count}/${snap.invariants.checked_count})` : `FAIL: ${snap.invariants.violations.join('; ')}`}</strong> · 实体 ${snap.entity_count} · 因果迁跃 ${snap.causal_transitions} 次 · 拦截违约 ${snap.blocked_attempts} 次</p>
          <div class="cwm-list">${rows || '<p>本幕无持久化实体</p>'}</div>
          <p><strong>近期因果链（Precondition → Effect）：</strong></p>
          <ul class="mono cwm-hist">${hist}</ul>
        `;
      } else {
        bodyHtml = `
          ${tabBtns}
          <p><strong>场景标题：</strong>${curMeta.title}</p>
          <p><strong>出处分级：</strong><code>${curMeta.provenance}</code></p>
          <p><strong>考据与改编边界说明：</strong>${curMeta.notes}</p>
          <p class="mono">依据原书：Cade Metz, <em>Genius Makers</em>, Chapter 1: GENESIS (pp. 18–28) & Chapter 2 bridge (pp. 29, 37)。</p>
        `;
      }
      this.drawerHostEl.innerHTML = `
        <div class="archival-modal" role="dialog" aria-label="L2 史料出处与世界因果状态">
          <div class="modal-head">
            <span>L2 档案出处与世界模型 · ${curMeta.id}（${curMeta.year} · ${curMeta.place}）</span>
            <button type="button" class="modal-close" data-shell="close">关闭 [Esc]</button>
          </div>
          <div class="prov-body">${bodyHtml}</div>
        </div>
      `;
    } else if (this.openDrawer === 'styles') {
      const curStyle = this.runtime.artStyles?.styleId || 'illustration';
      const swatches = {
        illustration: ['#f1e5ca', '#c97e38', '#4f6d7a', '#231b15'],
        watercolor: ['#f8f2e4', '#d8a26e', '#6f96ab', '#3e3834'],
        risograph: ['#f4ecda', '#d6452c', '#e0a42b', '#195374'],
        kodachrome: ['#e6d9bf', '#9e6d3d', '#5c7280', '#2b241d'],
      };
      const cards = ART_STYLES.map((s) => {
        const active = s.id === curStyle;
        const sw = (swatches[s.id] || []).map((c) => `<span style="background:${c}"></span>`).join('');
        return `
          <button type="button" class="style-card ${active ? 'active' : ''}" data-art-style="${s.id}">
            <div class="style-card-head">
              <span>${s.name}${active ? ' ✓' : ''}</span>
              <span class="style-swatch">${sw}</span>
            </div>
            <div class="style-card-desc"><strong>${s.fullName}</strong><br/>${s.desc}</div>
          </button>
        `;
      }).join('');
      this.drawerHostEl.innerHTML = `
        <div class="archival-modal archive-modal" role="dialog" aria-label="3D 实时美术风格切换">
          <div class="modal-head">
            <span>3D 与 UI 实时美术风格画廊 · 点击任意画风同步切换场景与界面</span>
            <button type="button" class="modal-close" data-shell="close">关闭 [Esc]</button>
          </div>
          <div class="prov-body">
            <div class="style-gallery-grid">${cards}</div>
            <div class="style-hint mono">提示：关闭抽屉后按键盘 <strong>[G]</strong> 可在 3D 实景中一键轮换全部 4 种画风，3D 笔触材质与 HUD / 卡片弹窗风格同步切换；所有物理交互与世界模型状态 100% 保持连续。</div>
          </div>
        </div>
      `;
    } else if (this.openDrawer === 'settings') {
      const styleMeta = this.runtime.artStyles?.getStyleMeta?.() || ART_STYLES[0];
      this.drawerHostEl.innerHTML = `
        <div class="archival-modal" role="dialog" aria-label="体验与无障碍设置">
          <div class="modal-head">
            <span>体验与无障碍设置（离线运行）</span>
            <button type="button" class="modal-close" data-shell="close">关闭 [Esc]</button>
          </div>
          <div class="prov-body settings-grid">
            <button type="button" class="wb-btn wb-primary" data-shell="styles">3D 美术风格 [G]：当前「${styleMeta.name}」（点击展开画风画廊）</button>
            <button type="button" class="wb-btn" data-setting="mute">声音开关 [M]：${this.settings.muted ? '已静音（仍保留字幕提示）' : '开启（机电合成声效）'}</button>
            <button type="button" class="wb-btn" data-setting="largeText">高对比大字字幕：${this.settings.largeText ? '已开启' : '标准字号'}</button>
            <button type="button" class="wb-btn" data-setting="reducedMotion">减少镜头动态：${this.settings.reducedMotion ? '已开启（即时切镜）' : '柔和过渡'}</button>
          </div>
        </div>
      `;
    }
  }

  _bindGlobalEvents() {
    document.addEventListener('click', (e) => {
      const gotoBtn = e.target.closest('[data-goto]');
      if (gotoBtn) {
        this.gotoScene(gotoBtn.getAttribute('data-goto'));
        return;
      }
      const tabBtn = e.target.closest('[data-prov-tab]');
      if (tabBtn) {
        this.provenanceTab = tabBtn.getAttribute('data-prov-tab') || 'sources';
        this.renderDrawer();
        return;
      }
      const styleBtn = e.target.closest('[data-art-style]');
      if (styleBtn) {
        this.runtime.setArtStyle?.(styleBtn.getAttribute('data-art-style'));
        return;
      }
      const shBtn = e.target.closest('[data-shell]');
      if (shBtn) {
        const act = shBtn.getAttribute('data-shell');
        if (act === 'next') this.goNextScene();
        else if (act === 'styles') this.toggleDrawer('styles');
        else if (act === 'archive') this.toggleDrawer('archive');
        else if (act === 'provenance') this.toggleDrawer('provenance');
        else if (act === 'settings') this.toggleDrawer('settings');
        else if (act === 'close') this.closeDrawer();
        return;
      }
      const setBtn = e.target.closest('[data-setting]');
      if (setBtn) {
        const key = setBtn.getAttribute('data-setting');
        if (key === 'mute') {
          this.settings.muted = !this.settings.muted;
          this.runtime.audio.setMuted(this.settings.muted);
        } else if (key === 'largeText') {
          this.settings.largeText = !this.settings.largeText;
          document.body.classList.toggle('large-captions', this.settings.largeText);
        } else if (key === 'reducedMotion') {
          this.settings.reducedMotion = !this.settings.reducedMotion;
        }
        this.renderDrawer();
      }
    });

    window.addEventListener('keydown', (e) => {
      this.hideTooltip();
      if (e.key === 'Tab') {
        e.preventDefault();
        this.toggleDrawer('archive');
      } else if (e.key === 'o' || e.key === 'O') {
        this.toggleDrawer('settings');
      } else if (e.key === 'i' || e.key === 'I') {
        this.toggleDrawer('provenance');
      } else if (e.key === 'g' || e.key === 'G') {
        this.runtime.cycleArtStyle?.();
      } else if (e.key === 'm' || e.key === 'M') {
        this.settings.muted = !this.settings.muted;
        this.runtime.audio.setMuted(this.settings.muted);
      } else if (e.key === 'Escape') {
        this.closeDrawer();
      } else if (e.key === 'Enter' && !e.defaultPrevented && !this.openDrawer) {
        const cur = this.runtime.activeSceneId;
        if (this.completed.has(cur) || cur === 'S0') {
          this.goNextScene();
        }
      }
    });
  }
}
