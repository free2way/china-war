// 战史沙盘 · 播音级神经网络男声 MP3 双语解说引擎（中文 YunyangNeural / 英文 AndrewMultilingualNeural）
// 彻底告别浏览器机械 TTS，全平台 Chrome / Safari / Firefox / 移动端一致呈现流畅浑厚真人级播音质感。

const PREGENERATED_AUDIO_BATTLES = new Set([
  "chishui-1935",
  "guandu-200",
  "changjin-1950",
  "normandy-1944",
  "market-garden-1944",
  "sinai-1973"
]);

export class VoiceNarrator {
  constructor() {
    this.enabled = false;
    this.speaking = false;
    this.paused = false;
    this.activeClipKey = null;
    this.usingSpeechSynth = false;
    this.playToken = 0;
    this.audio = typeof Audio !== "undefined" ? new Audio() : null;
    this.preloadAudio = typeof Audio !== "undefined" ? new Audio() : null;
    this.synth = typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis : null;
    this.audioCtx = null;

    if (this.audio) {
      this.audio.preload = "auto";
    }
    if (this.preloadAudio) {
      this.preloadAudio.preload = "auto";
    }
  }

  isSupported() {
    return Boolean(this.audio);
  }

  isEnabled() {
    return this.enabled;
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
    if (!this.enabled) {
      this.stop();
    } else {
      this.ensureAudioCtx();
    }
    return this.enabled;
  }

  buildClipUrl(battleId, phaseId, turnIndex, lang = "zh") {
    const safeLang = lang === "en" ? "en" : "zh";
    return `./audio/${safeLang}/${battleId}__${phaseId}__${turnIndex}.mp3`;
  }

  preload(battleId, phaseId, turnIndex, lang = "zh") {
    if (!this.preloadAudio || battleId == null || phaseId == null || turnIndex == null) return;
    if (!PREGENERATED_AUDIO_BATTLES.has(battleId)) return;
    const url = this.buildClipUrl(battleId, phaseId, turnIndex, lang);
    if (this.preloadAudio.dataset?.src === url) return;
    try {
      this.preloadAudio.src = url;
      if (this.preloadAudio.dataset) this.preloadAudio.dataset.src = url;
      this.preloadAudio.load();
    } catch (_) {}
  }

  stop() {
    this.playToken++;
    this.speaking = false;
    this.paused = false;
    this.activeClipKey = null;
    this.usingSpeechSynth = false;
    if (this.synth) {
      try {
        this.synth.cancel();
      } catch (_) {}
    }
    if (this.audio) {
      try {
        this.audio.onplaying = null;
        this.audio.onended = null;
        this.audio.onerror = null;
        this.audio.pause();
        this.audio.currentTime = 0;
      } catch (_) {}
    }
  }

  pause() {
    if (!this.audio || !this.activeClipKey) return false;
    try {
      if (!this.audio.paused && !this.audio.ended) {
        this.audio.pause();
        this.speaking = false;
        this.paused = true;
        return true;
      }
    } catch (_) {}
    return this.paused;
  }

  canResume(battleId, phaseId, turnIndex, lang = "zh") {
    const safeLang = lang === "en" ? "en" : "zh";
    return Boolean(
      this.enabled &&
        this.audio &&
        this.paused &&
        !this.audio.ended &&
        this.activeClipKey === `${safeLang}:${battleId}:${phaseId}:${turnIndex}`
    );
  }

  resume({ onStart, onEnd } = {}) {
    if (!this.enabled || !this.audio || !this.paused || !this.activeClipKey) return false;
    const myToken = this.playToken;
    this.paused = false;

    this.audio.onplaying = () => {
      if (myToken !== this.playToken) return;
      this.speaking = true;
      onStart?.();
    };
    this.audio.onended = () => {
      if (myToken !== this.playToken) return;
      this.speaking = false;
      this.paused = false;
      this.activeClipKey = null;
      onEnd?.();
    };
    this.audio.onerror = () => {
      if (myToken !== this.playToken) return;
      this.speaking = false;
      this.paused = false;
      this.activeClipKey = null;
      onEnd?.();
    };

    try {
      const p = this.audio.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => {
          if (myToken !== this.playToken) return;
          this.speaking = false;
          this.paused = false;
          this.activeClipKey = null;
          onEnd?.();
        });
      }
      return true;
    } catch (_) {
      this.speaking = false;
      this.paused = false;
      this.activeClipKey = null;
      onEnd?.();
      return false;
    }
  }

  getProgress() {
    if (!this.enabled || !this.audio || !this.activeClipKey) return null;
    const dur = this.audio.duration;
    if (!Number.isFinite(dur) || dur <= 0) return null;
    return Math.max(0, Math.min(1, this.audio.currentTime / dur));
  }

  playClip({ battleId, phaseId, turnIndex, lang = "zh", fallbackText = "", nextTurnIndex = null, onStart, onEnd } = {}) {
    if (!this.enabled || !battleId || !phaseId || turnIndex == null) {
      onEnd?.();
      return false;
    }

    this.stop();
    const myToken = this.playToken;
    const safeLang = lang === "en" ? "en" : "zh";
    this.activeClipKey = `${safeLang}:${battleId}:${phaseId}:${turnIndex}`;

    if (!PREGENERATED_AUDIO_BATTLES.has(battleId)) {
      if (!this.synth || !fallbackText) {
        this.activeClipKey = null;
        onEnd?.();
        return false;
      }
      try {
        const utter = new SpeechSynthesisUtterance(fallbackText);
        utter.lang = safeLang === "en" ? "en-US" : "zh-CN";
        utter.rate = safeLang === "en" ? 0.98 : 1.02;
        utter.pitch = 0.94;
        this.usingSpeechSynth = true;
        utter.onstart = () => {
          if (myToken !== this.playToken) return;
          this.speaking = true;
          this.paused = false;
          onStart?.();
        };
        utter.onend = () => {
          if (myToken !== this.playToken) return;
          this.speaking = false;
          this.paused = false;
          this.usingSpeechSynth = false;
          this.activeClipKey = null;
          onEnd?.();
        };
        utter.onerror = () => {
          if (myToken !== this.playToken) return;
          this.speaking = false;
          this.paused = false;
          this.usingSpeechSynth = false;
          this.activeClipKey = null;
          onEnd?.();
        };
        this.synth.speak(utter);
        return true;
      } catch (_) {
        this.usingSpeechSynth = false;
        this.activeClipKey = null;
        onEnd?.();
        return false;
      }
    }

    if (!this.audio) {
      this.activeClipKey = null;
      onEnd?.();
      return false;
    }
    const url = this.buildClipUrl(battleId, phaseId, turnIndex, safeLang);

    if (nextTurnIndex !== null && nextTurnIndex !== undefined) {
      this.preload(battleId, phaseId, nextTurnIndex, safeLang);
    }

    this.audio.src = url;
    this.audio.volume = 1.0;

    this.audio.onplaying = () => {
      if (myToken !== this.playToken) return;
      this.speaking = true;
      this.paused = false;
      onStart?.();
    };
    this.audio.onended = () => {
      if (myToken !== this.playToken) return;
      this.speaking = false;
      this.paused = false;
      this.activeClipKey = null;
      onEnd?.();
    };
    this.audio.onerror = () => {
      if (myToken !== this.playToken) return;
      this.speaking = false;
      this.paused = false;
      this.activeClipKey = null;
      onEnd?.();
    };

    try {
      const p = this.audio.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => {
          if (myToken !== this.playToken) return;
          this.speaking = false;
          this.paused = false;
          this.activeClipKey = null;
          onEnd?.();
        });
      }
      return true;
    } catch (_) {
      this.speaking = false;
      this.paused = false;
      this.activeClipKey = null;
      onEnd?.();
      return false;
    }
  }

  /* ---------------- 极简克制的 Web Audio 纪录片战地氛围提示音 ---------------- */

  ensureAudioCtx() {
    if (this.audioCtx || typeof window === "undefined") return this.audioCtx;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    try {
      this.audioCtx = new Ctx();
    } catch (_) {}
    return this.audioCtx;
  }

  playCue(type = "march") {
    if (!this.enabled) return;
    const ctx = this.ensureAudioCtx();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.055, now);
    master.connect(ctx.destination);

    if (type === "clash" || type === "fire") {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(type === "fire" ? 96 : 110, now);
      osc.frequency.exponentialRampToValueAtTime(38, now + 0.38);
      g.gain.setValueAtTime(0.85, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
      osc.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + 0.46);
    } else if (type === "victory") {
      [146.83, 220.0, 293.66].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + idx * 0.04);
        g.gain.setValueAtTime(0.001, now + idx * 0.04);
        g.gain.linearRampToValueAtTime(0.28, now + idx * 0.04 + 0.08);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.68);
        osc.connect(g);
        g.connect(master);
        osc.start(now + idx * 0.04);
        osc.stop(now + 0.72);
      });
    } else {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(84, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.14);
      g.gain.setValueAtTime(0.4, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + 0.2);
    }
  }
}
