/**
 * app/src/runtime/audio.js
 * 100% offline procedural 1960 electromechanical WebAudio synthesizer (RUBRICS §8).
 * Generates authentic non-intrusive hardware sound cues (card thud, relay click, metal toggle clack,
 * potentiometer DC servo motor whir, 1/4" phone-jack cord pop, book page turn) with visual subtitle cues.
 */

const CUE_CAPTIONS = {
  card_place: '【声效】纸卡轻落木画架',
  relay_click: '【声效】继电器咔哒吸合',
  switch_right: '【声效】金属拨动开关：对（咔哒）',
  switch_wrong: '【声效】金属拨动开关：错（触发调权马达）',
  motor_whir: '【声效】直流小马达嗡鸣，权重旋钮步进转动',
  cord_unplug: '【声效】插头拔离配线板（啵哒）',
  cord_plug: '【声效】插头插入配线板（咔哒）',
  book_page: '【声效】1962 年旧书纸页翻动',
  reset_clunk: '【声效】全部旋钮机械归零复位',
  lever_pull: '【声效】读卡机批量扳手咔嗒落下',
  punch_feed: '【声效】IBM 704 穿孔卡高速吞吐',
  pitcher_clink: '【声效】小银奶壶轻转微响',
  paper_slide: '【声效】纸页与卡片滑过桌面',
  booklet_crumple: '【声效】会议日程手册被攥紧发出纸响',
  murmur_laugh: '【声效】礼堂台下响起一阵低笑',
  knob_tick: '【声效】电位器旋钮清脆步进',
  motor_stall: '【声效】隐藏层电机低鸣卡滞',
  typewriter_clack: '【声效】打字机铅字清脆击纸',
  static_off: '【声效】语音杂音戛然而止',
  lamp_off: '【声效】台灯拉链咔哒熄灭',
  bay_breeze: '【声效】远岸轻风与柔和海浪',
  door_open: '【声效】橡木门扉缓缓推开',
  pencil_scratch: '【声效】蓝色铅笔用力划过“ABSENT”纸面',
  chair_creak: '【声效】木椅轻响与邻座按臂低语',
  slide_click: '【声效】35mm 幻灯机咔嗒切换胶片',
};

export class MechanicalAudioBus {
  constructor(runtime) {
    this.runtime = runtime;
    this.ctx = null;
    this.muted = false;
    this.lastCaption = '';
    this.firedCues = new Set();
  }

  _ensureContext() {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    this.runtime.emit('audio_mute_toggle', { muted: this.muted });
    return this.muted;
  }

  play(cueName, opts = {}) {
    this.firedCues.add(cueName);
    const caption = CUE_CAPTIONS[cueName] || `【声效】${cueName}`;
    this.lastCaption = caption;
    this.runtime.emit('audio_cue', { cue: cueName, caption, muted: this.muted, ...opts });

    const ctx = this._ensureContext();
    if (!ctx) return caption;
    const now = ctx.currentTime;

    try {
      if (cueName === 'card_place') {
        this._tone(ctx, now, 130, 68, 0.08, 0.14, 'triangle');
        this._noiseBurst(ctx, now, 0.06, 0.06, 1200);
      } else if (cueName === 'relay_click') {
        this._tone(ctx, now, 980, 320, 0.03, 0.09, 'square');
      } else if (cueName === 'switch_right') {
        this._tone(ctx, now, 620, 420, 0.04, 0.11, 'square');
        this._tone(ctx, now + 0.035, 880, 660, 0.04, 0.07, 'triangle');
      } else if (cueName === 'switch_wrong') {
        this._tone(ctx, now, 520, 260, 0.05, 0.12, 'square');
      } else if (cueName === 'motor_whir') {
        // Authentic 1960 DC servo motor hum + stepped gear ticks
        this._tone(ctx, now, 145, 178, 0.34, 0.09, 'sawtooth');
        for (let k = 0; k < 4; k++) {
          this._tone(ctx, now + 0.05 + k * 0.065, 420 + k * 35, 240, 0.025, 0.05, 'triangle');
        }
      } else if (cueName === 'cord_unplug') {
        this._tone(ctx, now, 340, 140, 0.07, 0.13, 'triangle');
        this._noiseBurst(ctx, now, 0.04, 0.08, 2200);
      } else if (cueName === 'cord_plug') {
        this._tone(ctx, now, 220, 520, 0.055, 0.12, 'triangle');
        this._tone(ctx, now + 0.03, 740, 510, 0.025, 0.07, 'square');
      } else if (cueName === 'book_page') {
        this._noiseBurst(ctx, now, 0.16, 0.05, 1800);
      } else if (cueName === 'reset_clunk') {
        this._tone(ctx, now, 180, 95, 0.14, 0.14, 'sawtooth');
      } else if (cueName === 'lever_pull') {
        this._tone(ctx, now, 280, 110, 0.11, 0.14, 'square');
      } else if (cueName === 'punch_feed') {
        for (let k = 0; k < 5; k++) this._tone(ctx, now + k * 0.04, 540, 320, 0.02, 0.06, 'square');
      } else if (cueName === 'pitcher_clink') {
        this._tone(ctx, now, 1480, 1120, 0.09, 0.05, 'sine');
      } else if (cueName === 'paper_slide' || cueName === 'booklet_crumple') {
        this._noiseBurst(ctx, now, 0.14, 0.06, 1700);
      } else if (cueName === 'murmur_laugh') {
        this._noiseBurst(ctx, now, 0.35, 0.04, 650);
      } else if (cueName === 'knob_tick') {
        this._tone(ctx, now, 760, 480, 0.025, 0.08, 'triangle');
      } else if (cueName === 'motor_stall') {
        this._tone(ctx, now, 110, 92, 0.28, 0.08, 'sawtooth');
      } else if (cueName === 'typewriter_clack') {
        this._tone(ctx, now, 920, 220, 0.03, 0.1, 'square');
        this._noiseBurst(ctx, now + 0.01, 0.04, 0.07, 2600);
      } else if (cueName === 'static_off' || cueName === 'lamp_off') {
        this._tone(ctx, now, 620, 210, 0.04, 0.1, 'square');
      } else if (cueName === 'bay_breeze') {
        this._noiseBurst(ctx, now, 0.6, 0.025, 420);
      } else if (cueName === 'door_open') {
        this._tone(ctx, now, 160, 120, 0.22, 0.08, 'triangle');
      } else if (cueName === 'pencil_scratch') {
        this._noiseBurst(ctx, now, 0.18, 0.075, 2400);
        this._noiseBurst(ctx, now + 0.12, 0.14, 0.055, 2800);
      } else if (cueName === 'chair_creak') {
        this._tone(ctx, now, 195, 135, 0.16, 0.07, 'sawtooth');
        this._noiseBurst(ctx, now + 0.08, 0.18, 0.045, 780);
      } else if (cueName === 'slide_click') {
        this._tone(ctx, now, 840, 290, 0.045, 0.10, 'square');
        this._noiseBurst(ctx, now + 0.03, 0.07, 0.06, 1500);
      }
    } catch {
      // Headless or locked audio context is safe to ignore
    }
    return caption;
  }

  _tone(ctx, t0, f0, f1, dur, gainPeak, type = 'sine') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(gainPeak, t0 + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.01);
  }

  _noiseBurst(ctx, t0, dur, gainPeak, cutoff = 1600) {
    const length = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = cutoff;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainPeak, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(t0);
  }
}
