(() => {
  "use strict";

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d", { alpha: false });
  const $ = (id) => document.getElementById(id);

  const UI = {
    home: $("homeScreen"),
    gameOver: $("gameOverScreen"),
    complete: $("completeScreen"),
    ending: $("endingScreen"),
    pause: $("pauseScreen"),
    character: $("characterScreen"),
    topbar: $("topbar"),
    progressTrack: $("progressTrack"),
    progressFill: $("progressFill"),
    touchControls: $("touchControls"),
    levelLabel: $("levelLabel"),
    coinCount: $("coinCount"),
    heartCount: $("heartCount"),
    runScore: $("runScore"),
    gameOverMessage: $("gameOverMessage"),
    completeTitle: $("completeTitle"),
    completeCoins: $("completeCoins"),
    completeScore: $("completeScore"),
    completeTime: $("completeTime"),
    levelStars: $("levelStars"),
    continueText: $("continueText"),
    panel: $("panel"),
    panelTitle: $("panelTitle"),
    panelEyebrow: $("panelEyebrow"),
    panelContent: $("panelContent"),
    toastContainer: $("toastContainer"),
    soundButton: $("soundButton"),
    selectedCharacterText: $("selectedCharacterText")
  };

  const TAU = Math.PI * 2;
  const isMobileDevice = () => window.matchMedia("(pointer: coarse)").matches || window.innerWidth <= 900;
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const random = (a, b) => a + Math.random() * (b - a);
  const formatTime = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

  const LEVELS = [
    { name: "Moonlit Garden", subtitle: "Soft paws, bright beginnings", tier: "Easy", theme: "garden", speed: 275, par: 38, sky: ["#403764", "#17152b"], accent: "#ef8ea7", icon: "☾", layout: ["coins", "box", "coins", "gap", "steps", "spikes"] },
    { name: "Dewdrop Path", subtitle: "A quiet trail through silver flowers", tier: "Easy", theme: "garden", speed: 282, par: 42, sky: ["#49406f", "#19172f"], accent: "#9c8ce7", icon: "❀", layout: ["box", "coins", "gap", "steps", "log", "spring", "coins"] },
    { name: "Hedge Maze", subtitle: "Over, under, and around", tier: "Easy", theme: "garden", speed: 290, par: 46, sky: ["#3c4965", "#182239"], accent: "#8fd7ba", icon: "♣", layout: ["steps", "box", "spikes", "coins", "gap", "double", "spring"] },
    { name: "Lantern Lane", subtitle: "Follow the warm little lights", tier: "Easy", theme: "rooftop", speed: 298, par: 49, sky: ["#3f4c70", "#19172f"], accent: "#ffc95c", icon: "✧", layout: ["coins", "chimney", "gap", "bird", "steps", "spikes", "coins", "spring"] },
    { name: "Rooftop Ramble", subtitle: "Above the sleeping town", tier: "Easy", theme: "rooftop", speed: 305, par: 52, sky: ["#31516c", "#151b35"], accent: "#ffc95c", icon: "⌂", layout: ["chimney", "gap", "bird", "steps", "double", "gap", "spring", "coins"] },

    { name: "Clocktower Crossing", subtitle: "The platforms begin to move", tier: "Medium", theme: "rooftop", speed: 312, par: 55, sky: ["#365473", "#161a35"], accent: "#f2ad6f", icon: "◷", layout: ["moving", "box", "gap", "moving", "bird", "spikes", "steps", "bonus"] },
    { name: "Whispering Woods", subtitle: "Follow the fireflies", tier: "Medium", theme: "woods", speed: 318, par: 58, sky: ["#24574f", "#102b31"], accent: "#8fd7ba", icon: "♣", layout: ["fireflies", "log", "moving", "gap", "bird", "double", "spring", "bonus"] },
    { name: "Misty Hollow", subtitle: "Some paths fade from sight", tier: "Medium", theme: "woods", speed: 325, par: 61, sky: ["#355a59", "#142d35"], accent: "#a7d9ca", icon: "≈", layout: ["log", "vanish", "coins", "gap", "vanish", "bird", "steps", "moving", "bonus"] },
    { name: "Old Mill Run", subtitle: "Keep pace with the turning night", tier: "Medium", theme: "woods", speed: 332, par: 64, sky: ["#31534c", "#172d31"], accent: "#d2b37f", icon: "✣", layout: ["moving", "spikes", "longgap", "fireflies", "vanish", "double", "birdfast", "spring", "bonus"] },
    { name: "River of Stars", subtitle: "A longer leap beneath the constellations", tier: "Medium", theme: "summit", speed: 338, par: 67, sky: ["#3e3568", "#15132e"], accent: "#b6a4f5", icon: "★", layout: ["coins", "longgap", "moving", "starpath", "vanish", "gauntlet", "longgap", "bonus"] },

    { name: "Cloudtop Gate", subtitle: "Welcome to the high kingdom", tier: "Hard", theme: "cloud", speed: 345, par: 69, sky: ["#7798ca", "#403c78"], accent: "#d9c7ff", icon: "♜", layout: ["moving", "longgap", "birdfast", "vanish", "double", "starpath", "moving", "gauntlet"] },
    { name: "Vanishing Viaduct", subtitle: "Trust your timing", tier: "Hard", theme: "cloud", speed: 352, par: 72, sky: ["#718dbd", "#39366d"], accent: "#f2d4ff", icon: "◇", layout: ["vanish", "vanish", "longgap", "birdfast", "moving", "spikes", "vanish", "starpath", "bonus"] },
    { name: "Gale Gallery", subtitle: "Fast wings in a narrow sky", tier: "Hard", theme: "cloud", speed: 358, par: 75, sky: ["#6785b4", "#34335f"], accent: "#ffd8ad", icon: "≋", layout: ["birdfast", "moving", "gauntlet", "longgap", "birdfast", "double", "vanish", "spring", "bonus"] },
    { name: "Royal Ramparts", subtitle: "The castle tests every pawstep", tier: "Hard", theme: "cloud", speed: 365, par: 78, sky: ["#657ca8", "#302e5b"], accent: "#e2c4ff", icon: "♛", layout: ["double", "vanish", "moving", "longgap", "gauntlet", "starpath", "birdfast", "vanish", "finale"] },
    { name: "Thunder Crown", subtitle: "Race the storm above the towers", tier: "Hard", theme: "summit", speed: 372, par: 81, sky: ["#47416d", "#17152f"], accent: "#b8b7ff", icon: "ϟ", layout: ["gauntlet", "longgap", "birdfast", "moving", "vanish", "double", "starpath", "gauntlet", "bonus"] },

    { name: "Cosmic Causeway", subtitle: "The expert trail begins", tier: "Expert", theme: "summit", speed: 380, par: 84, sky: ["#35295f", "#0d0b24"], accent: "#f6a8c2", icon: "✦", layout: ["longgap", "vanish", "birdfast", "gauntlet", "moving", "starpath", "double", "vanish", "finale"] },
    { name: "Comet Chase", subtitle: "There is no time to hesitate", tier: "Expert", theme: "summit", speed: 388, par: 87, sky: ["#392762", "#0c0a22"], accent: "#ffb4d0", icon: "☄", layout: ["birdfast", "longgap", "moving", "gauntlet", "vanish", "birdfast", "starpath", "double", "bonus", "finale"] },
    { name: "Eclipse Edge", subtitle: "Platforms blink beneath a dark moon", tier: "Expert", theme: "summit", speed: 396, par: 90, sky: ["#2e2554", "#09081d"], accent: "#d6b5ff", icon: "◐", layout: ["vanish", "longgap", "vanish", "gauntlet", "birdfast", "moving", "double", "starpath", "vanish", "finale"] },
    { name: "Starlight Summit", subtitle: "The final climb is almost over", tier: "Expert", theme: "summit", speed: 405, par: 94, sky: ["#302354", "#09071c"], accent: "#f6a8c2", icon: "▲", layout: ["gauntlet", "moving", "longgap", "birdfast", "vanish", "starpath", "double", "gauntlet", "vanish", "finale"] },
    { name: "Homeward Light", subtitle: "One last run, together", tier: "Expert", theme: "home", speed: 414, par: 100, sky: ["#312554", "#100d28"], accent: "#ffc95c", icon: "⌂", layout: ["starpath", "longgap", "moving", "birdfast", "vanish", "gauntlet", "double", "starpath", "vanish", "finale", "homecoming"] }
  ];

  const COSTUMES = [
    { id: "classic", name: "Classic Lilith", icon: "", price: 0, note: "Her everyday elegance" },
    { id: "crown", name: "Royal Paws", icon: "♛", price: 40, note: "For a very proper cat" },
    { id: "wizard", name: "Star Witch", icon: "▲", price: 80, note: "Moon magic included" },
    { id: "scarf", name: "Cozy Explorer", icon: "≈", price: 120, note: "Adventure, but snug" },
    { id: "hero", name: "Super Lilith", icon: "◆", price: 180, note: "Cape physics activated" },
    { id: "galaxy", name: "Cosmic Cat", icon: "✦", price: 250, note: "Made of stardust" }
  ];

  const ACHIEVEMENTS = [
    { id: "first_step", name: "First Paw Forward", desc: "Complete your first level", icon: "✦" },
    { id: "coin_purse", name: "Full Coin Purse", desc: "Collect 50 coins in total", icon: "●" },
    { id: "nine_lives", name: "Nine Lives", desc: "Survive 9 collisions", icon: "♥" },
    { id: "speedy", name: "Quick Whiskers", desc: "Beat a level under par time", icon: "»" },
    { id: "perfect", name: "Purrfection", desc: "Collect every coin in a level", icon: "★" },
    { id: "fashion", name: "Catwalk Ready", desc: "Unlock 3 costumes", icon: "♢" },
    { id: "adventurer", name: "Great Adventurer", desc: "Complete all twenty levels", icon: "♛" }
  ];

  const SAVE_KEY = "lilith-adventure-save-v1";
  const DEFAULT_SAVE = {
    version: 1,
    unlockedLevel: 0,
    selectedCostume: "classic",
    selectedCharacter: "lilith",
    unlockedCostumes: ["classic"],
    totalCoins: 0,
    lifetimeCoins: 0,
    collisions: 0,
    achievements: [],
    levelStats: {},
    leaderboard: [],
    totalPlaytime: 0,
    sound: true
  };

  function loadSave() {
    try {
      const stored = JSON.parse(localStorage.getItem(SAVE_KEY));
      return { ...DEFAULT_SAVE, ...stored };
    } catch {
      return { ...DEFAULT_SAVE };
    }
  }

  let save = loadSave();

  function persist() {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  }

  class AudioEngine {
    constructor() {
      this.context = null;
      this.master = null;
      this.musicTimer = null;
      this.beat = 0;
      this.enabled = save.sound;
    }

    init() {
      if (this.context) {
        if (this.context.state === "suspended") this.context.resume();
        return;
      }
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.context = new AudioContext();
      this.master = this.context.createGain();
      this.master.gain.value = this.enabled ? 0.18 : 0;
      this.master.connect(this.context.destination);
      this.startMusic();
    }

    tone(freq, duration = 0.1, type = "sine", volume = 0.2, delay = 0) {
      if (!this.context || !this.enabled) return;
      const now = this.context.currentTime + delay;
      const osc = this.context.createOscillator();
      const gain = this.context.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + duration + 0.03);
    }

    play(name) {
      this.init();
      const sounds = {
        jump: () => {
          this.tone(330, 0.12, "triangle", 0.18);
          this.tone(495, 0.09, "sine", 0.11, 0.06);
        },
        coin: () => {
          this.tone(880, 0.08, "sine", 0.15);
          this.tone(1320, 0.12, "sine", 0.12, 0.05);
        },
        hit: () => {
          this.tone(150, 0.2, "sawtooth", 0.15);
          this.tone(90, 0.25, "square", 0.08, 0.04);
        },
        dash: () => {
          this.tone(210, 0.13, "sawtooth", 0.08);
          this.tone(420, 0.15, "triangle", 0.1, 0.03);
        },
        spring: () => {
          this.tone(240, 0.08, "square", 0.1);
          this.tone(720, 0.16, "sine", 0.13, 0.07);
        },
        unlock: () => [523, 659, 784, 1047].forEach((n, i) => this.tone(n, 0.2, "triangle", 0.1, i * 0.09)),
        complete: () => [392, 523, 659, 784].forEach((n, i) => this.tone(n, 0.28, "sine", 0.12, i * 0.12)),
        click: () => this.tone(480, 0.05, "sine", 0.07)
      };
      sounds[name]?.();
    }

    startMusic() {
      if (this.musicTimer) return;
      const notes = [261.63, 329.63, 392, 493.88, 392, 329.63, 293.66, 392];
      this.musicTimer = window.setInterval(() => {
        if (!this.enabled || !this.context || state.mode === "paused") return;
        const note = notes[this.beat % notes.length];
        this.tone(note, 0.65, "sine", 0.035);
        if (this.beat % 2 === 0) this.tone(note / 2, 0.8, "triangle", 0.022);
        this.beat += 1;
      }, 620);
    }

    toggle() {
      this.init();
      this.enabled = !this.enabled;
      save.sound = this.enabled;
      if (this.master) this.master.gain.setTargetAtTime(this.enabled ? 0.18 : 0, this.context.currentTime, 0.04);
      persist();
      updateSoundButton();
    }
  }

  const audio = new AudioEngine();

  const state = {
    mode: "home",
    levelIndex: save.unlockedLevel,
    level: null,
    player: null,
    platforms: [],
    obstacles: [],
    coins: [],
    particles: [],
    collectibleStars: [],
    fireflies: [],
    clouds: [],
    stars: [],
    cameraX: 0,
    score: 0,
    runCoins: 0,
    totalLevelCoins: 0,
    runStars: 0,
    totalLevelStars: 0,
    levelLength: 4200,
    lives: 3,
    elapsed: 0,
    shake: 0,
    flash: 0,
    lastTime: 0,
    startedAt: 0,
    inputs: { jump: false, dash: false },
    homeTime: 0,
    nearMissCooldown: 0,
    pendingLevel: 0,
    playtimeSaveTimer: 0
  };

  class Player {
    constructor() {
      this.x = 190;
      this.y = 100;
      this.width = 56;
      this.height = 52;
      this.vx = 0;
      this.vy = 0;
      this.grounded = false;
      this.coyote = 0;
      this.jumpBuffer = 0;
      this.rotation = 0;
      this.squash = 0;
      this.invincible = 0;
      this.dash = 0;
      this.dashCooldown = 0;
      this.anim = 0;
      this.dead = false;
      this.trailTimer = 0;
    }

    get bounds() {
      return {
        x: this.x - this.width * 0.36,
        y: this.y - this.height * 0.72,
        w: this.width * 0.72,
        h: this.height * 0.68
      };
    }

    update(dt) {
      if (this.dead) {
        this.vy += 1400 * dt;
        this.y += this.vy * dt;
        this.rotation += 3 * dt;
        return;
      }

      this.anim += dt;
      this.invincible = Math.max(0, this.invincible - dt);
      this.dashCooldown = Math.max(0, this.dashCooldown - dt);
      this.coyote = this.grounded ? 0.11 : Math.max(0, this.coyote - dt);
      this.jumpBuffer = state.inputs.jump ? 0.12 : Math.max(0, this.jumpBuffer - dt);
      state.inputs.jump = false;

      if (state.inputs.dash && this.dashCooldown <= 0) {
        this.dash = 0.28;
        this.dashCooldown = 1.15;
        audio.play("dash");
        burst(this.x - 20, this.y - 18, state.level.accent, 11, "line");
      }
      state.inputs.dash = false;

      if (this.jumpBuffer > 0 && this.coyote > 0) {
        this.vy = -610;
        this.grounded = false;
        this.coyote = 0;
        this.jumpBuffer = 0;
        this.squash = -0.24;
        audio.play("jump");
        burst(this.x, this.y + 2, "#d7d1dd", 7, "dust");
      }

      this.dash = Math.max(0, this.dash - dt);
      const baseSpeed = state.level.speed + Math.min(55, state.elapsed * 1.1);
      this.vx = this.dash > 0 ? baseSpeed * 1.62 : baseSpeed;
      this.vy += 1580 * dt;
      this.vy = Math.min(this.vy, 980);

      const previousBottom = this.bounds.y + this.bounds.h;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.grounded = false;

      const b = this.bounds;
      for (const platform of state.platforms) {
        if (platform.type === "disappearing" && !platform.solid) continue;
        const py = platform.y + (platform.offsetY || 0);
        if (
          this.vy >= 0 &&
          previousBottom <= py + 8 &&
          b.y + b.h >= py &&
          b.x + b.w > platform.x &&
          b.x < platform.x + platform.w
        ) {
          this.y = py - (this.height * 0.68) + this.height * 0.72;
          this.vy = 0;
          this.grounded = true;
          if (platform.type === "moving") this.y += platform.velocityY * dt;
          if (platform.type === "spring") {
            this.vy = -790;
            this.grounded = false;
            this.squash = -0.38;
            platform.bounce = 1;
            audio.play("spring");
            burst(this.x, py, "#ffc95c", 14, "spark");
          }
          break;
        }
      }

      if (this.grounded) {
        this.rotation = lerp(this.rotation, 0, Math.min(1, dt * 13));
        this.squash = lerp(this.squash, Math.sin(this.anim * 18) * 0.04, Math.min(1, dt * 10));
        if (Math.random() < dt * 5) addParticle(this.x - 21, this.y, "#bbb5c1", "dust");
      } else {
        this.rotation = lerp(this.rotation, clamp(this.vy / 1800, -0.22, 0.35), Math.min(1, dt * 5));
        this.squash = lerp(this.squash, 0, Math.min(1, dt * 5));
      }

      if (this.dash > 0) {
        this.trailTimer -= dt;
        if (this.trailTimer <= 0) {
          this.trailTimer = 0.035;
          state.particles.push({
            x: this.x - 25,
            y: this.y - 20,
            vx: -80,
            vy: random(-15, 15),
            life: 0.28,
            maxLife: 0.28,
            size: random(12, 24),
            color: state.level.accent,
            type: "trail"
          });
        }
      }

      if (this.y > view.height + 180) hitPlayer(true);
    }

    draw() {
      const x = this.x - state.cameraX;
      const y = this.y;
      if (this.invincible > 0 && Math.floor(this.invincible * 14) % 2 === 0) return;

      ctx.save();
      ctx.translate(x, y - 25);
      ctx.rotate(this.rotation);
      ctx.scale(1 + this.squash, 1 - this.squash);

      const run = this.grounded ? Math.sin(this.anim * 18) : 0;
      const isGlitch = save.selectedCharacter === "glitch";
      const fur = isGlitch ? "#f5f3ee" : save.selectedCostume === "galaxy" ? "#665d91" : "#8f929c";
      const darkFur = isGlitch ? "#d4d5da" : save.selectedCostume === "galaxy" ? "#453c72" : "#6f727c";

      // Tail
      ctx.save();
      ctx.translate(-21, 4);
      ctx.rotate(-0.35 + Math.sin(this.anim * 6) * 0.22);
      ctx.lineCap = "round";
      ctx.strokeStyle = darkFur;
      ctx.lineWidth = isGlitch ? 15 : 11;
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.quadraticCurveTo(-30, -4, -25, -31);
      ctx.stroke();
      ctx.restore();

      // Cape
      if (save.selectedCostume === "hero") {
        ctx.fillStyle = "#ef607e";
        ctx.beginPath();
        ctx.moveTo(-14, -17);
        ctx.quadraticCurveTo(-42 - this.vx * 0.03, -9 + run, -35, 23);
        ctx.lineTo(-5, 14);
        ctx.closePath();
        ctx.fill();
      }

      // Body
      ctx.fillStyle = fur;
      roundedRect(-25, -21, 50, 42, 19);
      ctx.fill();
      if (isGlitch) {
        ctx.beginPath();
        ctx.arc(-22, -5, 8, 0, TAU);
        ctx.arc(22, -4, 8, 0, TAU);
        ctx.arc(-15, 17, 8, 0, TAU);
        ctx.arc(15, 17, 8, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = "rgba(255,255,255,.08)";
      ctx.beginPath();
      ctx.ellipse(7, -10, 12, 7, -0.3, 0, TAU);
      ctx.fill();

      // Legs
      ctx.strokeStyle = darkFur;
      ctx.lineWidth = 9;
      ctx.lineCap = "round";
      ctx.beginPath();
      if (this.grounded) {
        ctx.moveTo(-13, 14);
        ctx.lineTo(-16 + run * 0.6, 24);
        ctx.moveTo(13, 14);
        ctx.lineTo(16 - run * 0.6, 24);
      } else {
        ctx.moveTo(-13, 14);
        ctx.lineTo(-18, 18);
        ctx.moveTo(13, 14);
        ctx.lineTo(20, 16);
      }
      ctx.stroke();

      // Head and ears
      ctx.fillStyle = fur;
      ctx.beginPath();
      ctx.moveTo(-22, -20);
      ctx.lineTo(-19, -45);
      ctx.lineTo(-5, -31);
      ctx.quadraticCurveTo(0, -34, 6, -31);
      ctx.lineTo(21, -45);
      ctx.lineTo(22, -18);
      ctx.quadraticCurveTo(20, 1, 0, 3);
      ctx.quadraticCurveTo(-21, 1, -22, -20);
      ctx.fill();
      if (isGlitch) {
        ctx.beginPath();
        ctx.moveTo(-20, -5);
        ctx.lineTo(-15, 5);
        ctx.lineTo(-7, 0);
        ctx.lineTo(0, 7);
        ctx.lineTo(8, 0);
        ctx.lineTo(16, 5);
        ctx.lineTo(21, -5);
        ctx.quadraticCurveTo(0, 7, -20, -5);
        ctx.fill();
      }

      ctx.fillStyle = "#df9ca7";
      ctx.beginPath();
      ctx.moveTo(-17, -37);
      ctx.lineTo(-8, -29);
      ctx.lineTo(-18, -25);
      ctx.closePath();
      ctx.moveTo(17, -37);
      ctx.lineTo(8, -29);
      ctx.lineTo(18, -25);
      ctx.closePath();
      ctx.fill();

      // Face
      const blink = Math.sin(this.anim * 2.1) > 0.985;
      ctx.strokeStyle = "#242332";
      ctx.lineWidth = 2.5;
      ctx.lineCap = "round";
      if (blink) {
        ctx.beginPath();
        ctx.moveTo(-12, -17);
        ctx.lineTo(-5, -17);
        ctx.moveTo(6, -17);
        ctx.lineTo(13, -17);
        ctx.stroke();
      } else {
        ctx.fillStyle = isGlitch ? "#55aee8" : "#242332";
        ctx.beginPath();
        ctx.ellipse(-9, -17, 3, 4, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = isGlitch ? "#67b878" : "#242332";
        ctx.beginPath();
        ctx.ellipse(9, -17, 3, 4, 0, 0, TAU);
        ctx.fill();
        if (isGlitch) {
          ctx.fillStyle = "#242332";
          ctx.beginPath();
          ctx.ellipse(-9, -17, 1.1, 2.6, 0, 0, TAU);
          ctx.ellipse(9, -17, 1.1, 2.6, 0, 0, TAU);
          ctx.fill();
        }
        ctx.fillStyle = "white";
        ctx.beginPath();
        ctx.arc(-10, -18.5, 0.9, 0, TAU);
        ctx.arc(8, -18.5, 0.9, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = "#e598a6";
      ctx.beginPath();
      ctx.moveTo(-3, -9);
      ctx.lineTo(3, -9);
      ctx.lineTo(0, -5);
      ctx.closePath();
      ctx.fill();

      // Costume overlays
      drawCostume(save.selectedCostume, this.anim);
      ctx.restore();
    }
  }

  function drawCostume(id, time) {
    if (id === "crown") {
      // The player transform already includes jump rotation and squash, so the
      // crown remains attached while these coordinates seat it on the forehead.
      ctx.fillStyle = "#ffc95c";
      ctx.beginPath();
      ctx.moveTo(-12, -35);
      ctx.lineTo(-10, -48);
      ctx.lineTo(-3, -42);
      ctx.lineTo(1, -51);
      ctx.lineTo(6, -42);
      ctx.lineTo(12, -48);
      ctx.lineTo(12, -35);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#e7aa39";
      roundedRect(-12, -38, 24, 5, 2);
      ctx.fill();
      ctx.fillStyle = "#ef607e";
      ctx.beginPath();
      ctx.arc(1, -42, 2, 0, TAU);
      ctx.fill();
    } else if (id === "wizard") {
      ctx.fillStyle = "#4e4384";
      ctx.beginPath();
      ctx.moveTo(-20, -40);
      ctx.quadraticCurveTo(3, -72, 18, -82);
      ctx.quadraticCurveTo(11, -58, 12, -42);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ffc95c";
      ctx.beginPath();
      ctx.arc(1, -60, 2, 0, TAU);
      ctx.arc(10, -52, 1.5, 0, TAU);
      ctx.fill();
      ctx.fillRect(-23, -43, 41, 6);
    } else if (id === "scarf") {
      ctx.strokeStyle = "#e96878";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(0, -1, 17, 7, 0, 0.1, Math.PI - 0.1);
      ctx.stroke();
      ctx.fillStyle = "#e96878";
      ctx.beginPath();
      ctx.moveTo(-12, 1);
      ctx.quadraticCurveTo(-23 - Math.sin(time * 8) * 3, 5, -27, 14);
      ctx.lineTo(-15, 11);
      ctx.closePath();
      ctx.fill();
    } else if (id === "galaxy") {
      ctx.fillStyle = "#fff1a8";
      for (let i = 0; i < 5; i++) {
        const x = -17 + ((i * 11) % 35);
        const y = -27 + ((i * 17) % 31);
        ctx.globalAlpha = 0.5 + Math.sin(time * 4 + i) * 0.4;
        ctx.beginPath();
        ctx.arc(x, y, i % 2 ? 1.2 : 1.8, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }

  const view = { width: 0, height: 0, dpr: 1, groundY: 0 };

  function resize() {
    view.width = Math.max(280, Math.round(window.visualViewport?.width || window.innerWidth));
    view.height = Math.max(320, Math.round(window.visualViewport?.height || window.innerHeight));
    view.dpr = Math.min(isMobileDevice() ? 1.5 : 2, window.devicePixelRatio || 1);
    canvas.width = Math.round(view.width * view.dpr);
    canvas.height = Math.round(view.height * view.dpr);
    canvas.style.width = `${view.width}px`;
    canvas.style.height = `${view.height}px`;
    view.groundY = view.height * 0.78;
  }

  function roundedRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
  }

  function buildLevel(index) {
    const level = LEVELS[index];
    state.levelIndex = index;
    state.level = level;
    state.platforms = [];
    state.obstacles = [];
    state.coins = [];
    state.particles = [];
    state.collectibleStars = [];
    state.fireflies = [];
    state.score = 0;
    state.runCoins = 0;
    state.runStars = 0;
    state.lives = 3;
    state.elapsed = 0;
    state.cameraX = 0;
    state.shake = 0;
    state.flash = 0;
    state.nearMissCooldown = 0;

    const ground = view.groundY;
    addPlatform(0, ground, 780, 300, "ground");
    addCoinLine(320, ground - 92, 5, 42);
    let cursor = 700;
    level.layout.forEach((section, sectionIndex) => {
      cursor = addPattern(section, cursor, ground, index, sectionIndex);
    });

    state.levelLength = cursor + 620;
    addPlatform(cursor, ground, 1120, 300, "ground");
    const goalX = state.levelLength - 130;
    const finalCoinGap = 42;
    const finalCoinCount = 7;
    const finalCoinStart = goalX - 80 - finalCoinGap * (finalCoinCount - 1);
    addCoinArc(finalCoinStart, ground - 92, finalCoinCount, finalCoinGap, 72);
    state.obstacles.push({ type: "goal", x: goalX, y: ground - 150, w: 45, h: 150, passed: false });
    validateCoinLayout(ground, goalX);
    state.totalLevelCoins = state.coins.length;
    state.totalLevelStars = state.collectibleStars.length;
    state.player = new Player();
    state.player.y = ground - 10;
    UI.levelLabel.textContent = level.name;
    updateHud();
  }

  function addPlatform(x, y, w, h, type = "ground", props = {}) {
    state.platforms.push({ x, y, w, h, type, offsetY: 0, velocityY: 0, phase: (x * 0.013) % TAU, bounce: 0, ...props });
  }

  function addObstacle(type, x, y, w = 45, h = 45, props = {}) {
    state.obstacles.push({ type, x, y, w, h, hit: false, phase: (x * 0.017) % TAU, ...props });
  }

  function addCoin(x, y, hidden = false) {
    state.coins.push({ x, y, r: 11, collected: false, hidden, revealed: !hidden, phase: (x * 0.021) % TAU });
  }

  function addCoinLine(x, y, count, gap = 40) {
    for (let i = 0; i < count; i++) addCoin(x + i * gap, y);
  }

  function addCoinArc(x, y, count, gap = 38, height = 75) {
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0 : i / (count - 1);
      addCoin(x + i * gap, y - Math.sin(t * Math.PI) * height);
    }
  }

  function addStar(x, y) {
    state.collectibleStars.push({ x, y, r: 15, collected: false, phase: (x * 0.019) % TAU });
  }

  function validateCoinLayout(ground, goalX) {
    const minimumClearance = 86;
    state.coins = state.coins.filter((coin) => {
      if (coin.y > ground - minimumClearance || coin.x >= goalX - 28) return false;
      const insidePlatform = state.platforms.some((platform) => {
        const highestSurface = platform.y - Math.abs(platform.range || 0);
        return (
          coin.x + coin.r > platform.x &&
          coin.x - coin.r < platform.x + platform.w &&
          coin.y + coin.r > highestSurface - 22
        );
      });
      if (insidePlatform) return false;
      return !state.obstacles.some((obstacle) => {
        if (obstacle.type === "goal") return false;
        const padding = 18;
        return (
          coin.x + coin.r > obstacle.x - padding &&
          coin.x - coin.r < obstacle.x + obstacle.w + padding &&
          coin.y + coin.r > obstacle.y - padding &&
          coin.y - coin.r < obstacle.y + obstacle.h + padding
        );
      });
    });
  }

  function addPattern(type, x, ground, difficulty, sectionIndex = 0) {
    const d = difficulty * 8;
    if (type === "coins") {
      addPlatform(x, ground, 510, 300);
      addCoinArc(x + 55, ground - 92, 9, 43, 72);
      return x + 510;
    }
    if (type === "box" || type === "chimney" || type === "log") {
      addPlatform(x, ground, 520, 300);
      const h = type === "chimney" ? 95 : type === "log" ? 48 : 62;
      addObstacle(type, x + 225, ground - h, type === "log" ? 90 : 55, h);
      addCoinArc(x + 170, ground - h - 42, 5, 37, 38);
      return x + 520;
    }
    if (type === "gap") {
      const gap = 115 + d;
      addPlatform(x, ground, 220, 300);
      addPlatform(x + 220 + gap, ground, 260, 300);
      addCoinArc(x + 190, ground - 94, 6, gap / 5, 78);
      return x + 480 + gap;
    }
    if (type === "spikes") {
      addPlatform(x, ground, 560, 300);
      addObstacle("spikes", x + 210, ground - 30, 82 + d, 30);
      addCoinArc(x + 170, ground - 94, 7, 38, 64);
      return x + 560;
    }
    if (type === "spring") {
      addPlatform(x, ground, 240, 300);
      addPlatform(x + 165, ground - 3, 58, 12, "spring");
      addPlatform(x + 310, ground - 150, 280, 450, "ledge");
      addCoinArc(x + 205, ground - 90, 7, 37, 125);
      return x + 590;
    }
    if (type === "bird") {
      addPlatform(x, ground, 560, 300);
      addObstacle("bird", x + 300, ground - 115 - d, 54, 32, { baseY: ground - 115 - d });
      addCoinLine(x + 85, ground - 92, 8, 48);
      return x + 560;
    }
    if (type === "steps") {
      addPlatform(x, ground, 160, 300);
      addPlatform(x + 160, ground - 55, 150, 355, "ledge");
      addPlatform(x + 310, ground - 110, 160, 410, "ledge");
      addPlatform(x + 470, ground, 180, 300);
      addCoinArc(x + 120, ground - 92, 9, 48, 92);
      return x + 650;
    }
    if (type === "moving") {
      addPlatform(x, ground, 160, 300);
      addPlatform(x + 205, ground - 90, 120, 20, "moving", { range: 72, speed: 1.8 + difficulty * 0.15 });
      addPlatform(x + 385, ground, 220, 300);
      addCoinArc(x + 160, ground - 110, 8, 48, 95);
      return x + 605;
    }
    if (type === "vanish") {
      addPlatform(x, ground, 145, 300);
      addPlatform(x + 190, ground - 70, 125, 20, "disappearing", {
        cycle: 2.5 - Math.min(0.7, difficulty * 0.025),
        visibleFor: 0.62,
        phase: sectionIndex * 0.73
      });
      addPlatform(x + 365, ground - 115, 125, 20, "disappearing", {
        cycle: 2.35 - Math.min(0.65, difficulty * 0.022),
        visibleFor: 0.58,
        phase: sectionIndex * 0.73 + 0.65
      });
      addPlatform(x + 540, ground, 210, 300);
      addCoinArc(x + 130, ground - 118, 10, 55, 92);
      if (difficulty >= 7) addStar(x + 425, ground - 205);
      return x + 750;
    }
    if (type === "longgap") {
      const gap = 205 + Math.min(55, difficulty * 3);
      addPlatform(x, ground, 235, 300);
      addPlatform(x + 235 + gap, ground, 285, 300);
      addCoinArc(x + 190, ground - 112, 8, gap / 7, 115);
      return x + 520 + gap;
    }
    if (type === "birdfast") {
      addPlatform(x, ground, 630, 300);
      addObstacle("bird", x + 245, ground - 125, 54, 32, {
        baseY: ground - 125,
        moveSpeed: 5.5 + difficulty * 0.12,
        moveRange: 28 + difficulty
      });
      addObstacle("bird", x + 440, ground - 175, 54, 32, {
        baseY: ground - 175,
        moveSpeed: 6.2 + difficulty * 0.1,
        moveRange: 24
      });
      addCoinArc(x + 90, ground - 96, 11, 47, 105);
      return x + 630;
    }
    if (type === "starpath") {
      addPlatform(x, ground, 210, 300);
      addPlatform(x + 255, ground - 75, 125, 20, "moving", { range: 62, speed: 2.1 + difficulty * 0.04 });
      addPlatform(x + 430, ground - 145, 140, 445, "ledge");
      addPlatform(x + 620, ground, 220, 300);
      addCoinArc(x + 160, ground - 120, 11, 55, 135);
      addStar(x + 495, ground - 225);
      return x + 840;
    }
    if (type === "bonus") {
      addPlatform(x, ground, 620, 300);
      addObstacle("box", x + 270, ground - 62, 55, 62);
      for (let i = 0; i < 6; i++) addCoin(x + 185 + i * 48, ground - 142 - Math.sin((i / 5) * Math.PI) * 48, true);
      addCoinArc(x + 55, ground - 92, 4, 42, 42);
      return x + 620;
    }
    if (type === "double") {
      addPlatform(x, ground, 620, 300);
      addObstacle("spikes", x + 170, ground - 30, 68, 30);
      addObstacle("box", x + 365, ground - 66, 56, 66);
      addCoinArc(x + 125, ground - 90, 9, 47, 72);
      return x + 620;
    }
    if (type === "fireflies") {
      addPlatform(x, ground, 580, 300);
      for (let i = 0; i < 16; i++) {
        state.fireflies.push({
          x: x + 40 + ((i * 137) % 500),
          y: ground - 50 - ((i * 83) % 160),
          phase: (i * 1.7) % TAU,
          size: 1.2 + (i % 4) * 0.45
        });
      }
      addObstacle("log", x + 280, ground - 46, 95, 46);
      addCoinArc(x + 210, ground - 90, 7, 40, 75);
      return x + 580;
    }
    if (type === "gauntlet") {
      addPlatform(x, ground, 760, 300);
      addObstacle("spikes", x + 160, ground - 30, 78, 30);
      addObstacle("bird", x + 350, ground - 118, 54, 32, { baseY: ground - 118 });
      addObstacle("spikes", x + 525, ground - 30, 90, 30);
      addCoinArc(x + 100, ground - 94, 12, 48, 98);
      return x + 760;
    }
    if (type === "finale") {
      addPlatform(x, ground, 250, 300);
      addPlatform(x + 300, ground - 70, 125, 20, "moving", { range: 95, speed: 2.3 });
      addPlatform(x + 500, ground - 145, 150, 445, "ledge");
      addPlatform(x + 700, ground, 240, 300);
      addCoinArc(x + 220, ground - 110, 14, 51, 160);
      return x + 940;
    }
    if (type === "homecoming") {
      addPlatform(x, ground, 980, 300);
      addCoinArc(x + 80, ground - 105, 10, 55, 85);
      addStar(x + 680, ground - 150);
      return x + 980;
    }
    addPlatform(x, ground, 500, 300);
    return x + 500;
  }

  function updateWorld(dt) {
    const p = state.player;
    state.elapsed += dt;
    save.totalPlaytime += dt;
    state.playtimeSaveTimer += dt;
    if (state.playtimeSaveTimer >= 10) {
      state.playtimeSaveTimer = 0;
      persist();
    }
    state.nearMissCooldown = Math.max(0, state.nearMissCooldown - dt);

    for (const platform of state.platforms) {
      if (platform.type === "moving") {
        const old = platform.offsetY;
        platform.phase += dt * platform.speed;
        platform.offsetY = Math.sin(platform.phase) * platform.range;
        platform.velocityY = (platform.offsetY - old) / dt;
      }
      if (platform.type === "disappearing") {
        platform.phase += dt;
        const cycleProgress = ((platform.phase % platform.cycle) + platform.cycle) % platform.cycle / platform.cycle;
        platform.alpha = cycleProgress < platform.visibleFor
          ? 1
          : clamp(1 - (cycleProgress - platform.visibleFor) / 0.13, 0, 1);
        platform.solid = platform.alpha > 0.32;
      }
      if (platform.bounce > 0) platform.bounce = Math.max(0, platform.bounce - dt * 5);
    }

    p.update(dt);
    state.cameraX = lerp(state.cameraX, Math.max(0, p.x - view.width * 0.27), 1 - Math.pow(0.00008, dt));
    state.progressFill = clamp(p.x / state.levelLength, 0, 1);
    UI.progressFill.style.width = `${state.progressFill * 100}%`;

    const pb = p.bounds;
    for (const coin of state.coins) {
      if (coin.collected) continue;
      coin.phase += dt * 4;
      const dx = p.x - coin.x;
      const dy = (p.y - 25) - coin.y;
      if (coin.hidden && !coin.revealed && dx * dx + dy * dy < 150 * 150) {
        coin.revealed = true;
        burst(coin.x, coin.y, "#9c8ce7", 6, "spark");
      }
      if (!coin.revealed) continue;
      if (dx * dx + dy * dy < 35 * 35) {
        coin.collected = true;
        state.runCoins += 1;
        state.score += 100;
        audio.play("coin");
        burst(coin.x, coin.y, "#ffc95c", 9, "spark");
        updateHud();
      }
    }

    for (const star of state.collectibleStars) {
      if (star.collected) continue;
      star.phase += dt * 2.5;
      const dx = p.x - star.x;
      const dy = (p.y - 25) - star.y;
      if (dx * dx + dy * dy < 42 * 42) {
        star.collected = true;
        state.runStars += 1;
        state.score += 750;
        audio.play("unlock");
        burst(star.x, star.y, "#fff1a8", 18, "spark");
        showFloatingText(star.x, star.y - 28, "STAR +750", "#fff1a8");
      }
    }

    for (const obstacle of state.obstacles) {
      if (obstacle.type === "goal") {
        if (!obstacle.passed && p.x >= obstacle.x) {
          obstacle.passed = true;
          completeLevel();
        }
        continue;
      }
      if (obstacle.type === "bird") {
        obstacle.phase += dt * (obstacle.moveSpeed || 4);
        obstacle.y = obstacle.baseY + Math.sin(obstacle.phase) * (obstacle.moveRange || 18);
      }
      if (obstacle.hit) continue;
      const ob = obstacleBounds(obstacle);
      if (rectIntersect(pb, ob)) {
        obstacle.hit = true;
        hitPlayer(false);
      } else if (
        state.nearMissCooldown <= 0 &&
        p.x > ob.x + ob.w &&
        p.x < ob.x + ob.w + 30 &&
        Math.abs(pb.y + pb.h - ob.y) < 25
      ) {
        state.nearMissCooldown = 0.7;
        state.score += 50;
        showFloatingText(p.x, p.y - 70, "CLOSE! +50", "#ffc95c");
      }
    }

    state.score += Math.floor(dt * 12);
    updateParticles(dt);
    state.shake = Math.max(0, state.shake - dt * 3.5);
    state.flash = Math.max(0, state.flash - dt * 3);
  }

  function obstacleBounds(o) {
    if (o.type === "spikes") return { x: o.x + 6, y: o.y + 6, w: o.w - 12, h: o.h - 6 };
    if (o.type === "bird") return { x: o.x + 7, y: o.y + 6, w: o.w - 14, h: o.h - 10 };
    return { x: o.x + 4, y: o.y + 3, w: o.w - 8, h: o.h - 3 };
  }

  function rectIntersect(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function hitPlayer(fell) {
    const p = state.player;
    if (p.invincible > 0 || p.dead || state.mode !== "playing") return;
    state.lives -= 1;
    save.collisions += 1;
    state.shake = 1;
    state.flash = 0.55;
    audio.play("hit");
    burst(p.x, p.y - 25, "#ef8ea7", 16, "spark");
    updateHud();
    checkAchievements();
    persist();

    if (state.lives <= 0 || fell) {
      p.dead = true;
      p.vy = fell ? 250 : -460;
      p.vx = 0;
      window.setTimeout(gameOver, 750);
    } else {
      p.invincible = 1.6;
      p.vy = -390;
      p.x = Math.max(180, p.x - 70);
    }
  }

  function completeLevel() {
    if (state.mode !== "playing") return;
    state.mode = "complete";
    const level = state.level;
    const allCoins = state.runCoins === state.totalLevelCoins;
    const allSpecialStars = state.totalLevelStars === 0 || state.runStars === state.totalLevelStars;
    let stars = 1;
    if (state.runCoins >= state.totalLevelCoins * 0.65) stars += 1;
    if (allSpecialStars && (allCoins || state.elapsed <= level.par)) stars += 1;
    const bonus = stars * 500 + state.lives * 200;
    state.score += bonus;

    save.totalCoins += state.runCoins;
    save.lifetimeCoins += state.runCoins;
    save.unlockedLevel = Math.min(LEVELS.length - 1, Math.max(save.unlockedLevel, state.levelIndex + 1));
    const previous = save.levelStats[state.levelIndex] || {};
    save.levelStats[state.levelIndex] = {
      stars: Math.max(previous.stars || 0, stars),
      score: Math.max(previous.score || 0, state.score),
      bestTime: previous.bestTime ? Math.min(previous.bestTime, state.elapsed) : state.elapsed,
      coins: Math.max(previous.coins || 0, state.runCoins),
      totalCoins: state.totalLevelCoins,
      collectibleStars: Math.max(previous.collectibleStars || 0, state.runStars),
      totalCollectibleStars: state.totalLevelStars,
      completed: true
    };
    addLeaderboardEntry(state.score, level.name);
    checkAchievements({ completed: true, allCoins, underPar: state.elapsed <= level.par });
    persist();

    audio.play("complete");
    burst(state.player.x, state.player.y - 80, "#ffc95c", 42, "confetti");
    UI.completeTitle.textContent = stars === 3 ? "Purrfect!" : stars === 2 ? "Lovely work!" : "Made it!";
    UI.completeCoins.textContent = `${state.runCoins}/${state.totalLevelCoins}`;
    UI.completeScore.textContent = state.score.toLocaleString();
    UI.completeTime.textContent = formatTime(state.elapsed);
    UI.levelStars.textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
    $("nextButton").textContent = state.levelIndex === LEVELS.length - 1 ? "See the ending" : "Next chapter";
    hideGameHud();
    showScreen(UI.complete);
  }

  function gameOver() {
    if (state.mode === "gameover") return;
    state.mode = "gameover";
    addLeaderboardEntry(state.score, `${state.level.name} · attempt`);
    persist();
    UI.runScore.textContent = state.score.toLocaleString();
    UI.gameOverMessage.textContent =
      state.runCoins > 0
        ? `You found ${state.runCoins} coin${state.runCoins === 1 ? "" : "s"}. They're safe in your pocket.`
        : "Even the best adventurers need another try.";
    hideGameHud();
    showScreen(UI.gameOver);
  }

  function startLevel(index = state.levelIndex) {
    audio.init();
    buildLevel(clamp(index, 0, save.unlockedLevel));
    state.mode = "playing";
    state.startedAt = performance.now();
    closePanel();
    hideScreens();
    UI.topbar.classList.add("visible");
    UI.progressTrack.classList.add("visible");
    UI.touchControls.classList.add("visible");
  }

  function openCharacterSelect(levelIndex = Math.min(save.unlockedLevel, LEVELS.length - 1)) {
    state.pendingLevel = clamp(levelIndex, 0, save.unlockedLevel);
    closePanel();
    showScreen(UI.character);
    renderCharacterSelection();
  }

  function renderCharacterSelection() {
    document.querySelectorAll("[data-character]").forEach((card) => {
      const selected = card.dataset.character === save.selectedCharacter;
      card.classList.toggle("selected", selected);
      card.setAttribute("aria-checked", String(selected));
      drawCharacterPreview(card.querySelector("canvas"), card.dataset.character);
    });
    const name = save.selectedCharacter === "glitch" ? "Glitch" : "Lilith";
    UI.selectedCharacterText.textContent = `Playing as ${name}`;
  }

  function selectCharacter(character) {
    if (!["lilith", "glitch"].includes(character)) return;
    save.selectedCharacter = character;
    persist();
    audio.play("click");
    renderCharacterSelection();
  }

  function drawCharacterPreview(previewCanvas, character) {
    if (!previewCanvas) return;
    const preview = previewCanvas.getContext("2d");
    const isGlitch = character === "glitch";
    const fur = isGlitch ? "#f7f5ef" : "#8f929c";
    const shade = isGlitch ? "#d8d9de" : "#6f727c";
    preview.clearRect(0, 0, previewCanvas.width, previewCanvas.height);

    const glow = preview.createRadialGradient(90, 65, 5, 90, 65, 70);
    glow.addColorStop(0, isGlitch ? "rgba(143,215,186,.24)" : "rgba(156,140,231,.2)");
    glow.addColorStop(1, "rgba(255,255,255,0)");
    preview.fillStyle = glow;
    preview.fillRect(0, 0, 180, 130);

    preview.fillStyle = "rgba(23,21,43,.1)";
    preview.beginPath();
    preview.ellipse(90, 111, 51, 9, 0, 0, TAU);
    preview.fill();

    preview.strokeStyle = shade;
    preview.lineWidth = isGlitch ? 16 : 12;
    preview.lineCap = "round";
    preview.beginPath();
    preview.moveTo(119, 87);
    preview.quadraticCurveTo(158, 82, 148, 48);
    preview.stroke();

    preview.fillStyle = fur;
    preview.beginPath();
    preview.ellipse(90, 83, isGlitch ? 39 : 36, isGlitch ? 30 : 28, 0, 0, TAU);
    preview.fill();

    preview.beginPath();
    preview.moveTo(57, 66);
    preview.lineTo(63, 25);
    preview.lineTo(80, 47);
    preview.quadraticCurveTo(90, 42, 100, 47);
    preview.lineTo(119, 25);
    preview.lineTo(123, 67);
    preview.quadraticCurveTo(118, 91, 90, 93);
    preview.quadraticCurveTo(61, 91, 57, 66);
    preview.fill();

    if (isGlitch) {
      preview.beginPath();
      preview.arc(58, 74, 9, 0, TAU);
      preview.arc(122, 74, 9, 0, TAU);
      preview.arc(69, 98, 10, 0, TAU);
      preview.arc(111, 98, 10, 0, TAU);
      preview.fill();
      preview.beginPath();
      preview.moveTo(62, 80);
      preview.lineTo(72, 96);
      preview.lineTo(81, 89);
      preview.lineTo(90, 100);
      preview.lineTo(99, 89);
      preview.lineTo(110, 96);
      preview.lineTo(119, 80);
      preview.fill();
    }

    preview.fillStyle = "#dfa0aa";
    preview.beginPath();
    preview.moveTo(66, 38);
    preview.lineTo(76, 49);
    preview.lineTo(65, 53);
    preview.moveTo(114, 38);
    preview.lineTo(104, 49);
    preview.lineTo(116, 53);
    preview.fill();

    const eyeColors = isGlitch ? ["#55aee8", "#67b878"] : ["#242332", "#242332"];
    [-1, 1].forEach((side, index) => {
      const eyeX = 90 + side * 14;
      preview.fillStyle = eyeColors[index];
      preview.beginPath();
      preview.ellipse(eyeX, 63, 5, 7, 0, 0, TAU);
      preview.fill();
      preview.fillStyle = "#242332";
      preview.beginPath();
      preview.ellipse(eyeX, 63, isGlitch ? 1.4 : 3, isGlitch ? 4 : 5, 0, 0, TAU);
      preview.fill();
      preview.fillStyle = "white";
      preview.beginPath();
      preview.arc(eyeX - 1.5, 60.5, 1.2, 0, TAU);
      preview.fill();
    });

    preview.fillStyle = "#e598a6";
    preview.beginPath();
    preview.moveTo(86, 76);
    preview.lineTo(94, 76);
    preview.lineTo(90, 81);
    preview.closePath();
    preview.fill();
  }

  function pauseGame() {
    if (state.mode !== "playing") return;
    state.mode = "paused";
    showScreen(UI.pause);
    UI.touchControls.classList.remove("visible");
  }

  function resumeGame() {
    if (state.mode !== "paused") return;
    state.mode = "playing";
    hideScreens();
    UI.touchControls.classList.add("visible");
    state.lastTime = performance.now();
  }

  function goHome() {
    persist();
    state.mode = "home";
    state.levelIndex = Math.min(save.unlockedLevel, LEVELS.length - 1);
    hideGameHud();
    hideScreens();
    UI.home.classList.add("active");
    updateHome();
    buildHomeScene();
  }

  function showScreen(screen) {
    hideScreens();
    screen.classList.add("active");
  }

  function hideScreens() {
    document.querySelectorAll(".screen").forEach((screen) => screen.classList.remove("active"));
  }

  function hideGameHud() {
    UI.topbar.classList.remove("visible");
    UI.progressTrack.classList.remove("visible");
    UI.touchControls.classList.remove("visible");
  }

  function updateHud() {
    UI.coinCount.textContent = state.runCoins;
    UI.heartCount.textContent = state.lives;
  }

  function updateHome() {
    const index = Math.min(save.unlockedLevel, LEVELS.length - 1);
    const stat = save.levelStats[index];
    UI.continueText.textContent = `${stat?.completed ? "Replay" : "Level " + (index + 1)} · ${LEVELS[index].name}`;
    updateSoundButton();
  }

  function updateSoundButton() {
    UI.soundButton.textContent = save.sound ? "♫" : "×";
    UI.soundButton.classList.toggle("muted", !save.sound);
    UI.soundButton.setAttribute("aria-label", save.sound ? "Mute sound" : "Enable sound");
  }

  function addLeaderboardEntry(score, levelName) {
    if (!score) return;
    save.leaderboard.push({
      score,
      level: levelName,
      costume: save.selectedCostume,
      character: save.selectedCharacter,
      date: new Date().toISOString()
    });
    save.leaderboard.sort((a, b) => b.score - a.score);
    save.leaderboard = save.leaderboard.slice(0, 10);
  }

  function unlockAchievement(id) {
    if (save.achievements.includes(id)) return;
    save.achievements.push(id);
    const achievement = ACHIEVEMENTS.find((item) => item.id === id);
    showToast("Achievement unlocked", achievement.name, achievement.icon);
    audio.play("unlock");
  }

  function checkAchievements(context = {}) {
    if (context.completed) unlockAchievement("first_step");
    if (save.lifetimeCoins + (context.completed ? 0 : state.runCoins) >= 50) unlockAchievement("coin_purse");
    if (save.collisions >= 9) unlockAchievement("nine_lives");
    if (context.underPar) unlockAchievement("speedy");
    if (context.allCoins) unlockAchievement("perfect");
    if (save.unlockedCostumes.length >= 3) unlockAchievement("fashion");
    if (Object.values(save.levelStats).filter((stat) => stat.completed).length >= LEVELS.length) unlockAchievement("adventurer");
    persist();
  }

  function showToast(title, message, icon = "★") {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = `<div class="toast-icon">${icon}</div><div><strong>${title}</strong><small>${message}</small></div>`;
    UI.toastContainer.appendChild(toast);
    window.setTimeout(() => toast.remove(), 3500);
  }

  function showFloatingText(x, y, text, color) {
    state.particles.push({ x, y, vx: 0, vy: -28, life: 0.8, maxLife: 0.8, size: 12, color, type: "text", text });
  }

  function addParticle(x, y, color, type = "spark") {
    const settings = {
      dust: { vx: random(-55, 10), vy: random(-35, -8), life: random(0.25, 0.5), size: random(3, 7) },
      spark: { vx: random(-100, 100), vy: random(-130, 30), life: random(0.35, 0.7), size: random(2, 5) }
    }[type] || { vx: 0, vy: 0, life: 0.5, size: 4 };
    state.particles.push({ x, y, color, type, maxLife: settings.life, ...settings });
    trimParticles();
  }

  function burst(x, y, color, count, type = "spark") {
    for (let i = 0; i < count; i++) {
      if (type === "confetti") {
        state.particles.push({
          x: x + random(-50, 50),
          y: y + random(-20, 20),
          vx: random(-180, 180),
          vy: random(-360, -110),
          life: random(1.2, 2.2),
          maxLife: 2.2,
          size: random(4, 9),
          color: ["#ffc95c", "#ef8ea7", "#8fd7ba", "#9c8ce7", "#fff8ec"][i % 5],
          type: "confetti",
          spin: random(-8, 8),
          rotation: random(0, TAU)
        });
      } else if (type === "line") {
        state.particles.push({
          x,
          y: y + random(-22, 22),
          vx: random(-250, -90),
          vy: random(-18, 18),
          life: random(0.2, 0.4),
          maxLife: 0.4,
          size: random(10, 27),
          color,
          type: "line"
        });
      } else {
        addParticle(x + random(-8, 8), y + random(-8, 8), color, type);
      }
    }
    trimParticles();
  }

  function trimParticles() {
    const limit = isMobileDevice() ? 90 : 180;
    if (state.particles.length > limit) {
      state.particles.splice(0, state.particles.length - limit);
    }
  }

  function updateParticles(dt) {
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        state.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.type === "spark" || p.type === "confetti") p.vy += 380 * dt;
      if (p.type === "dust") p.size += dt * 8;
      if (p.type === "confetti") p.rotation += p.spin * dt;
    }
  }

  function buildHomeScene() {
    state.clouds = Array.from({ length: 7 }, (_, i) => ({
      x: (i / 7) * view.width + random(-80, 80),
      y: random(60, view.height * 0.48),
      scale: random(0.45, 1.15),
      speed: random(2, 7)
    }));
    state.stars = Array.from({ length: isMobileDevice() ? 38 : 70 }, () => ({
      x: random(0, view.width),
      y: random(0, view.height * 0.68),
      size: random(0.5, 2),
      phase: random(0, TAU)
    }));
  }

  function renderHome(dt) {
    state.homeTime += dt;
    drawSky(LEVELS[Math.min(save.unlockedLevel, LEVELS.length - 1)], state.homeTime);
    drawHomeHills();
    drawHomeCat();
  }

  function drawSky(level, time) {
    const gradient = ctx.createLinearGradient(0, 0, 0, view.height);
    gradient.addColorStop(0, level.sky[0]);
    gradient.addColorStop(1, level.sky[1]);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, view.width, view.height);

    const moonX = view.width * 0.78;
    const moonY = view.height * 0.2;
    const moonR = Math.min(view.width, view.height) * 0.085;
    const glow = ctx.createRadialGradient(moonX, moonY, 0, moonX, moonY, moonR * 2.4);
    glow.addColorStop(0, "rgba(255,242,190,.18)");
    glow.addColorStop(1, "rgba(255,242,190,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonR * 2.4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#fff1c3";
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonR, 0, TAU);
    ctx.fill();
    ctx.fillStyle = level.sky[0];
    ctx.beginPath();
    ctx.arc(moonX + moonR * 0.38, moonY - moonR * 0.2, moonR * 0.95, 0, TAU);
    ctx.fill();

    for (const star of state.stars) {
      const alpha = 0.35 + Math.sin(time * 2 + star.phase) * 0.25;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "#fff8de";
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.size, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawHomeHills() {
    const ground = view.height * 0.78;
    ctx.fillStyle = "#24203d";
    ctx.beginPath();
    ctx.moveTo(0, ground);
    ctx.quadraticCurveTo(view.width * 0.22, ground - view.height * 0.19, view.width * 0.46, ground - 20);
    ctx.quadraticCurveTo(view.width * 0.72, ground - view.height * 0.2, view.width, ground - 40);
    ctx.lineTo(view.width, view.height);
    ctx.lineTo(0, view.height);
    ctx.fill();

    ctx.fillStyle = "#19172f";
    ctx.beginPath();
    ctx.moveTo(0, ground + 30);
    ctx.quadraticCurveTo(view.width * 0.32, ground - 70, view.width * 0.62, ground + 12);
    ctx.quadraticCurveTo(view.width * 0.84, ground - 90, view.width, ground - 30);
    ctx.lineTo(view.width, view.height);
    ctx.lineTo(0, view.height);
    ctx.fill();

    // Grasses
    ctx.strokeStyle = "#353052";
    ctx.lineWidth = 2;
    for (let x = 0; x < view.width; x += 19) {
      const y = ground + 35 + Math.sin(x * 0.04) * 18;
      ctx.beginPath();
      ctx.moveTo(x, y + 35);
      ctx.quadraticCurveTo(x - 8, y + 5, x + Math.sin(x) * 4, y);
      ctx.stroke();
    }
  }

  function drawHomeCat() {
    const y = view.height * 0.73;
    const mobile = view.width < 800;
    const scale = clamp(Math.min(view.width, view.height) / 600, 0.52, 1.08);
    const centerX = view.width * (mobile ? 0.84 : 0.84);
    const spacing = 72 * scale;
    drawHomeCharacter("lilith", centerX - spacing, y + 3, scale, 0);
    drawHomeCharacter("glitch", centerX + spacing, y, scale, 0.7);
  }

  function drawHomeCharacter(character, x, y, scale, phase) {
    const isGlitch = character === "glitch";
    const fur = isGlitch ? "#f5f3ee" : "#8f929c";
    const shade = isGlitch ? "#d4d5da" : "#70737e";
    ctx.save();
    ctx.translate(x, y + Math.sin(state.homeTime * 1.7 + phase) * 2);
    ctx.scale(scale, scale);
    ctx.fillStyle = "rgba(0,0,0,.2)";
    ctx.beginPath();
    ctx.ellipse(0, 26, 62, 12, 0, 0, TAU);
    ctx.fill();

    ctx.strokeStyle = shade;
    ctx.lineWidth = isGlitch ? 23 : 18;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(38, 12);
    ctx.quadraticCurveTo(93, 5, 78, -50 + Math.sin(state.homeTime * 2) * 7);
    ctx.stroke();

    ctx.fillStyle = fur;
    ctx.beginPath();
    ctx.ellipse(0, 0, 57, 48, 0, 0, TAU);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-45, -25);
    ctx.lineTo(-36, -82);
    ctx.lineTo(-9, -52);
    ctx.quadraticCurveTo(0, -57, 10, -52);
    ctx.lineTo(40, -82);
    ctx.lineTo(46, -23);
    ctx.quadraticCurveTo(40, 18, 0, 20);
    ctx.quadraticCurveTo(-42, 17, -45, -25);
    ctx.fill();
    if (isGlitch) {
      ctx.beginPath();
      ctx.arc(-45, -7, 12, 0, TAU);
      ctx.arc(45, -7, 12, 0, TAU);
      ctx.arc(-31, 20, 13, 0, TAU);
      ctx.arc(31, 20, 13, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-39, 2);
      ctx.lineTo(-27, 19);
      ctx.lineTo(-14, 10);
      ctx.lineTo(0, 23);
      ctx.lineTo(14, 10);
      ctx.lineTo(28, 19);
      ctx.lineTo(39, 2);
      ctx.fill();
    }

    ctx.fillStyle = "#de9ca8";
    ctx.beginPath();
    ctx.moveTo(-36, -68);
    ctx.lineTo(-18, -49);
    ctx.lineTo(-38, -43);
    ctx.moveTo(32, -68);
    ctx.lineTo(17, -49);
    ctx.lineTo(39, -44);
    ctx.fill();

    const blink = Math.sin(state.homeTime * 1.4) > 0.96;
    ctx.strokeStyle = "#252432";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    if (blink) {
      ctx.beginPath();
      ctx.moveTo(-25, -25);
      ctx.lineTo(-11, -25);
      ctx.moveTo(12, -25);
      ctx.lineTo(26, -25);
      ctx.stroke();
    } else {
      ctx.fillStyle = isGlitch ? "#55aee8" : "#252432";
      ctx.beginPath();
      ctx.ellipse(-18, -25, 5, 7, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = isGlitch ? "#67b878" : "#252432";
      ctx.beginPath();
      ctx.ellipse(19, -25, 5, 7, 0, 0, TAU);
      ctx.fill();
      if (isGlitch) {
        ctx.fillStyle = "#252432";
        ctx.beginPath();
        ctx.ellipse(-18, -25, 1.6, 4.5, 0, 0, TAU);
        ctx.ellipse(19, -25, 1.6, 4.5, 0, 0, TAU);
        ctx.fill();
      }
    }
    ctx.fillStyle = "#e598a6";
    ctx.beginPath();
    ctx.moveTo(-5, -9);
    ctx.lineTo(6, -9);
    ctx.lineTo(0, -1);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function renderWorld() {
    const level = state.level;
    drawGameBackground(level);
    ctx.save();
    if (state.shake > 0) ctx.translate(random(-7, 7) * state.shake, random(-5, 5) * state.shake);
    drawFarScenery(level);
    drawPlatforms(level);
    drawCoins();
    drawCollectibleStars();
    drawObstacles(level);
    drawParticles();
    state.player.draw();
    ctx.restore();

    if (state.flash > 0) {
      ctx.fillStyle = `rgba(239, 96, 126, ${state.flash * 0.28})`;
      ctx.fillRect(0, 0, view.width, view.height);
    }
  }

  function drawGameBackground(level) {
    const gradient = ctx.createLinearGradient(0, 0, 0, view.height);
    gradient.addColorStop(0, level.sky[0]);
    gradient.addColorStop(1, level.sky[1]);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, view.width, view.height);

    const x = view.width * 0.78 - state.cameraX * 0.015;
    const y = view.height * 0.2;
    ctx.globalAlpha = 0.8;
    ctx.fillStyle = level.theme === "cloud" ? "#fff3d2" : "#f6e6b7";
    ctx.beginPath();
    ctx.arc(x, y, 36, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;

    for (let i = 0; i < 35; i++) {
      const sx = ((i * 173 - state.cameraX * 0.04) % (view.width + 100)) - 50;
      const sy = 30 + ((i * 89) % Math.max(80, view.height * 0.55));
      ctx.globalAlpha = 0.2 + Math.sin(state.elapsed * 2 + i) * 0.15;
      ctx.fillStyle = "#fff8de";
      ctx.beginPath();
      ctx.arc(sx, sy, (i % 3) * 0.6 + 0.7, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawFarScenery(level) {
    const ground = view.groundY;
    if (level.theme === "rooftop") {
      ctx.fillStyle = "rgba(13,20,42,.5)";
      for (let i = -1; i < 9; i++) {
        const x = i * 170 - (state.cameraX * 0.15) % 170;
        const h = 90 + ((i * 47 + 400) % 100);
        ctx.fillRect(x, ground - h, 145, h + 100);
        ctx.fillStyle = "rgba(255,201,92,.24)";
        for (let wx = x + 22; wx < x + 125; wx += 34) {
          for (let wy = ground - h + 25; wy < ground - 30; wy += 35) ctx.fillRect(wx, wy, 8, 12);
        }
        ctx.fillStyle = "rgba(13,20,42,.5)";
      }
    } else if (level.theme === "woods") {
      ctx.fillStyle = "rgba(7,31,32,.4)";
      for (let i = -1; i < 10; i++) {
        const x = i * 150 - (state.cameraX * 0.12) % 150;
        ctx.fillRect(x + 58, ground - 170, 25, 200);
        ctx.beginPath();
        ctx.arc(x + 70, ground - 180, 85, 0, TAU);
        ctx.fill();
      }
    } else if (level.theme === "cloud") {
      drawCloudLayer(ground * 0.46, 0.09, "rgba(255,255,255,.13)");
      drawCloudLayer(ground * 0.62, 0.18, "rgba(255,255,255,.09)");
    } else {
      ctx.fillStyle = "rgba(12,10,30,.2)";
      ctx.beginPath();
      ctx.moveTo(0, ground);
      for (let x = 0; x <= view.width + 120; x += 120) {
        const worldX = x + state.cameraX * 0.1;
        ctx.lineTo(x, ground - 70 - Math.sin(worldX * 0.006) * 55);
      }
      ctx.lineTo(view.width, ground);
      ctx.fill();
    }

    for (const f of state.fireflies) {
      const x = f.x - state.cameraX;
      if (x < -10 || x > view.width + 10) continue;
      const y = f.y + Math.sin(state.elapsed * 2 + f.phase) * 10;
      ctx.shadowBlur = 12;
      ctx.shadowColor = "#dfff98";
      ctx.fillStyle = "#eaffad";
      ctx.beginPath();
      ctx.arc(x, y, f.size, 0, TAU);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }

  function drawCloudLayer(y, parallax, color) {
    ctx.fillStyle = color;
    for (let i = -1; i < 7; i++) {
      const x = i * 220 - (state.cameraX * parallax) % 220;
      ctx.beginPath();
      ctx.arc(x, y, 54, Math.PI, TAU);
      ctx.arc(x + 65, y - 25, 70, Math.PI, TAU);
      ctx.arc(x + 135, y, 58, Math.PI, TAU);
      ctx.lineTo(x + 190, y + 55);
      ctx.lineTo(x - 55, y + 55);
      ctx.fill();
    }
  }

  function drawPlatforms(level) {
    for (const p of state.platforms) {
      const x = p.x - state.cameraX;
      if (x + p.w < -60 || x > view.width + 60) continue;
      const y = p.y + p.offsetY;
      const bounce = p.type === "spring" ? Math.sin(p.bounce * Math.PI) * 7 : 0;
      if (p.type === "disappearing") {
        ctx.save();
        ctx.globalAlpha = p.alpha ?? 1;
        ctx.setLineDash([8, 6]);
        ctx.strokeStyle = level.accent;
        ctx.lineWidth = 3;
        roundedRect(x, y, p.w, p.h, 9);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "rgba(255,255,255,.28)";
        roundedRect(x + 3, y + 3, p.w - 6, Math.min(14, p.h - 6), 6);
        ctx.fill();
        ctx.restore();
        continue;
      }
      if (p.type === "moving") {
        ctx.fillStyle = "#e6d9ca";
        roundedRect(x, y, p.w, p.h, 10);
        ctx.fill();
        ctx.fillStyle = level.accent;
        roundedRect(x + 6, y + 5, p.w - 12, 6, 3);
        ctx.fill();
        continue;
      }
      if (p.type === "spring") {
        ctx.strokeStyle = "#8b77d1";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x + 12, y + 10);
        ctx.lineTo(x + 20, y - 8 + bounce);
        ctx.lineTo(x + 30, y + 10);
        ctx.lineTo(x + 40, y - 8 + bounce);
        ctx.lineTo(x + 48, y + 10);
        ctx.stroke();
        ctx.fillStyle = "#ffc95c";
        roundedRect(x + 4, y - 13 + bounce, p.w - 8, 10, 5);
        ctx.fill();
        continue;
      }

      const topColor =
        level.theme === "woods" ? "#5d8d6f" :
        level.theme === "cloud" ? "#e9e4e8" :
        level.theme === "rooftop" ? "#686781" : "#5a526f";
      const sideColor =
        level.theme === "woods" ? "#314f45" :
        level.theme === "cloud" ? "#aaa9c5" :
        level.theme === "rooftop" ? "#3a3857" : "#342f4c";

      ctx.fillStyle = sideColor;
      ctx.fillRect(x, y, p.w, p.h);
      ctx.fillStyle = topColor;
      ctx.fillRect(x, y, p.w, 13);
      ctx.fillStyle = "rgba(255,255,255,.13)";
      ctx.fillRect(x, y, p.w, 3);
    }
  }

  function drawCoins() {
    for (const coin of state.coins) {
      if (coin.collected || !coin.revealed) continue;
      const x = coin.x - state.cameraX;
      if (x < -30 || x > view.width + 30) continue;
      const y = coin.y + Math.sin(coin.phase) * 4;
      const scaleX = 0.45 + Math.abs(Math.sin(coin.phase * 0.7)) * 0.55;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scaleX, 1);
      ctx.shadowBlur = 14;
      ctx.shadowColor = "rgba(255,201,92,.55)";
      ctx.fillStyle = "#ffc95c";
      ctx.beginPath();
      ctx.arc(0, 0, coin.r, 0, TAU);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "#fff0a5";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, coin.r - 3, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = "#bd8124";
      ctx.font = "bold 11px Georgia";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("L", 0, 1);
      ctx.restore();
    }
  }

  function drawCollectibleStars() {
    for (const star of state.collectibleStars) {
      if (star.collected) continue;
      const x = star.x - state.cameraX;
      if (x < -40 || x > view.width + 40) continue;
      const y = star.y + Math.sin(star.phase) * 6;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(star.phase * 0.18);
      ctx.shadowBlur = 20;
      ctx.shadowColor = "#fff1a8";
      ctx.fillStyle = "#fff1a8";
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const radius = i % 2 === 0 ? star.r : star.r * 0.43;
        const angle = -Math.PI / 2 + i * Math.PI / 5;
        ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
      }
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#e8a93b";
      ctx.beginPath();
      ctx.arc(0, 0, 3.5, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawObstacles(level) {
    for (const o of state.obstacles) {
      const x = o.x - state.cameraX;
      if (x + o.w < -50 || x > view.width + 50) continue;
      if (o.type === "goal") {
        ctx.strokeStyle = "#e8d8c4";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(x, o.y);
        ctx.lineTo(x, o.y + o.h);
        ctx.stroke();
        ctx.fillStyle = level.accent;
        ctx.beginPath();
        ctx.moveTo(x + 3, o.y + 5);
        ctx.lineTo(x + 58, o.y + 25);
        ctx.lineTo(x + 3, o.y + 48);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#fff8ec";
        ctx.font = "bold 19px Georgia";
        ctx.fillText("L", x + 17, o.y + 31);
        continue;
      }
      ctx.globalAlpha = o.hit ? 0.42 : 1;
      if (o.type === "spikes") {
        ctx.fillStyle = "#c9c3cf";
        const count = Math.ceil(o.w / 22);
        ctx.beginPath();
        ctx.moveTo(x, o.y + o.h);
        for (let i = 0; i < count; i++) {
          ctx.lineTo(x + i * (o.w / count) + o.w / count / 2, o.y);
          ctx.lineTo(x + (i + 1) * (o.w / count), o.y + o.h);
        }
        ctx.fill();
      } else if (o.type === "bird") {
        const flap = Math.sin(o.phase * 2) * 9;
        ctx.strokeStyle = "#29273c";
        ctx.lineWidth = 8;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x + 27, o.y + 15);
        ctx.quadraticCurveTo(x + 10, o.y - flap, x, o.y + 10 + flap);
        ctx.moveTo(x + 27, o.y + 15);
        ctx.quadraticCurveTo(x + 44, o.y - flap, x + 54, o.y + 10 + flap);
        ctx.stroke();
        ctx.fillStyle = "#4a465c";
        ctx.beginPath();
        ctx.ellipse(x + 27, o.y + 18, 15, 11, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = "#ffc95c";
        ctx.beginPath();
        ctx.moveTo(x + 40, o.y + 17);
        ctx.lineTo(x + 50, o.y + 21);
        ctx.lineTo(x + 40, o.y + 23);
        ctx.fill();
      } else if (o.type === "log") {
        ctx.fillStyle = "#704b3c";
        roundedRect(x, o.y, o.w, o.h, o.h / 2);
        ctx.fill();
        ctx.fillStyle = "#9c6d4f";
        ctx.beginPath();
        ctx.ellipse(x + o.w - 8, o.y + o.h / 2, 8, o.h / 2 - 3, 0, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = "#6c4638";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x + o.w - 8, o.y + o.h / 2, 4, 0, TAU);
        ctx.stroke();
      } else {
        ctx.fillStyle = o.type === "chimney" ? "#574d61" : "#786b82";
        roundedRect(x, o.y, o.w, o.h, o.type === "chimney" ? 3 : 8);
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.12)";
        ctx.fillRect(x + 5, o.y + 5, o.w - 10, 5);
        if (o.type === "chimney") {
          ctx.fillStyle = "#3d3748";
          ctx.fillRect(x - 8, o.y, o.w + 16, 12);
        }
      }
      ctx.globalAlpha = 1;
    }
  }

  function drawParticles() {
    for (const p of state.particles) {
      const x = p.x - state.cameraX;
      const alpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      if (p.type === "text") {
        ctx.font = "800 12px system-ui";
        ctx.textAlign = "center";
        ctx.fillText(p.text, x, p.y);
      } else if (p.type === "line") {
        roundedRect(x, p.y, p.size, 3, 2);
        ctx.fill();
      } else if (p.type === "trail") {
        ctx.beginPath();
        ctx.ellipse(x, p.y, p.size, p.size * 0.35, 0, 0, TAU);
        ctx.fill();
      } else if (p.type === "confetti") {
        ctx.save();
        ctx.translate(x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(x, p.y, p.size, 0, TAU);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  function openPanel(type) {
    audio.play("click");
    const renderers = {
      levels: renderLevelsPanel,
      wardrobe: renderWardrobePanel,
      achievements: renderAchievementsPanel,
      leaderboard: renderLeaderboardPanel
    };
    renderers[type]?.();
    UI.panel.classList.add("open");
    UI.panel.setAttribute("aria-hidden", "false");
  }

  function closePanel() {
    UI.panel.classList.remove("open");
    UI.panel.setAttribute("aria-hidden", "true");
  }

  function renderLevelsPanel() {
    const completed = Object.values(save.levelStats).filter((stat) => stat.completed).length;
    const completion = Math.round((completed / LEVELS.length) * 100);
    const playHours = Math.floor(save.totalPlaytime / 3600);
    const playMinutes = Math.floor((save.totalPlaytime % 3600) / 60);
    UI.panelEyebrow.textContent = "Your adventure";
    UI.panelTitle.textContent = "Levels";
    let currentTier = "";
    const levelCards = LEVELS.map((level, i) => {
      const unlocked = i <= save.unlockedLevel;
      const stat = save.levelStats[i];
      const stars = stat ? "★".repeat(stat.stars) + "☆".repeat(3 - stat.stars) : "☆☆☆";
      const tier = level.tier !== currentTier ? `<div class="tier-heading">${level.tier} · Levels ${i + 1}-${i + 5}</div>` : "";
      currentTier = level.tier;
      return `${tier}
        <button class="menu-card ${unlocked ? "" : "locked"}" data-level="${i}" ${unlocked ? "" : "disabled"} style="--card-color:${level.sky[0]}">
          <div class="card-icon">${unlocked ? level.icon : "⌁"}</div>
          <div><h3>${i + 1}. ${level.name}</h3><p>${unlocked ? level.subtitle : "Complete the previous level"}</p></div>
          <div class="card-meta"><div class="stars-small">${stars}</div>${stat ? stat.score.toLocaleString() : unlocked ? level.tier : "Locked"}</div>
        </button>`;
    }).join("");
    UI.panelContent.innerHTML = `
      <div class="progress-summary">
        <div class="progress-stat"><b>${completion}%</b><small>Complete</small></div>
        <div class="progress-stat"><b>${save.lifetimeCoins.toLocaleString()}</b><small>Total coins</small></div>
        <div class="progress-stat"><b>${playHours ? `${playHours}h ${playMinutes}m` : `${playMinutes}m`}</b><small>Playtime</small></div>
      </div>
      <div class="card-grid">${levelCards}</div>`;
    UI.panelContent.querySelectorAll("[data-level]").forEach((button) => {
      button.addEventListener("click", () => openCharacterSelect(Number(button.dataset.level)));
    });
  }

  function renderWardrobePanel() {
    UI.panelEyebrow.textContent = `${save.totalCoins} coins available`;
    UI.panelTitle.textContent = "Wardrobe";
    UI.panelContent.innerHTML = `<div class="wardrobe-grid">${COSTUMES.map((costume) => {
      const unlocked = save.unlockedCostumes.includes(costume.id);
      const selected = save.selectedCostume === costume.id;
      return `
        <button class="costume-card ${selected ? "selected" : ""}" data-costume="${costume.id}">
          <div class="costume-preview"><div class="mini-cat"></div><span class="costume-mark">${costume.icon}</span></div>
          <h3>${costume.name}</h3>
          <small>${selected ? "Wearing now" : unlocked ? costume.note : `● ${costume.price} to unlock`}</small>
        </button>`;
    }).join("")}</div>`;
    UI.panelContent.querySelectorAll("[data-costume]").forEach((button) => {
      button.addEventListener("click", () => selectCostume(button.dataset.costume));
    });
  }

  function selectCostume(id) {
    const costume = COSTUMES.find((item) => item.id === id);
    if (!costume) return;
    if (!save.unlockedCostumes.includes(id)) {
      if (save.totalCoins < costume.price) {
        showToast("Not enough coins", `You need ${costume.price - save.totalCoins} more`, "●");
        return;
      }
      save.totalCoins -= costume.price;
      save.unlockedCostumes.push(id);
      audio.play("unlock");
      showToast("New outfit!", `${costume.name} unlocked`, costume.icon || "♢");
      checkAchievements();
    } else {
      audio.play("click");
    }
    save.selectedCostume = id;
    persist();
    renderWardrobePanel();
  }

  function renderAchievementsPanel() {
    UI.panelEyebrow.textContent = `${save.achievements.length} of ${ACHIEVEMENTS.length} earned`;
    UI.panelTitle.textContent = "Badges";
    UI.panelContent.innerHTML = `<div class="card-grid">${ACHIEVEMENTS.map((achievement) => {
      const unlocked = save.achievements.includes(achievement.id);
      return `
        <div class="menu-card achievement-card ${unlocked ? "" : "locked"}" style="--card-color:${unlocked ? "#6c5ab5" : "#aaa"}">
          <div class="card-icon">${unlocked ? achievement.icon : "?"}</div>
          <div><h3>${achievement.name}</h3><p>${achievement.desc}</p></div>
        </div>`;
    }).join("")}</div>`;
  }

  function renderLeaderboardPanel() {
    UI.panelEyebrow.textContent = "Stored on this device";
    UI.panelTitle.textContent = "Top Scores";
    const entries = save.leaderboard;
    UI.panelContent.innerHTML = entries.length
      ? `<div>${entries.map((entry, i) => {
          const costume = COSTUMES.find((item) => item.id === entry.costume);
          const characterName = entry.character === "glitch" ? "Glitch" : "Lilith";
          return `
            <div class="leaderboard-entry">
              <span class="rank">${i + 1}</span>
              <div><strong>${characterName} ${costume?.icon || "•"}</strong><small>${entry.level} · ${new Date(entry.date).toLocaleDateString()}</small></div>
              <b>${entry.score.toLocaleString()}</b>
            </div>`;
        }).join("")}</div>`
      : `<div class="menu-card"><div class="card-icon">♛</div><div><h3>Your legend starts here</h3><p>Finish a run to record a local score.</p></div></div>`;
  }

  function triggerJump() {
    if (state.mode === "playing") state.inputs.jump = true;
  }

  function triggerDash() {
    if (state.mode === "playing") state.inputs.dash = true;
  }

  function bindEvents() {
    $("playButton").addEventListener("click", () => openCharacterSelect(Math.min(save.unlockedLevel, LEVELS.length - 1)));
    document.querySelectorAll("[data-character]").forEach((card) => {
      card.addEventListener("click", () => selectCharacter(card.dataset.character));
    });
    $("startAdventureButton").addEventListener("click", () => startLevel(state.pendingLevel));
    $("characterCancelButton").addEventListener("click", goHome);
    $("retryButton").addEventListener("click", () => startLevel(state.levelIndex));
    $("replayButton").addEventListener("click", () => startLevel(state.levelIndex));
    $("nextButton").addEventListener("click", () => {
      if (state.levelIndex >= LEVELS.length - 1) showScreen(UI.ending);
      else startLevel(Math.min(state.levelIndex + 1, save.unlockedLevel));
    });
    $("endingHomeButton").addEventListener("click", goHome);
    $("homeButton").addEventListener("click", goHome);
    $("pauseHomeButton").addEventListener("click", goHome);
    $("pauseButton").addEventListener("click", pauseGame);
    $("resumeButton").addEventListener("click", resumeGame);
    $("restartButton").addEventListener("click", () => startLevel(state.levelIndex));
    $("soundButton").addEventListener("click", () => audio.toggle());
    $("closePanel").addEventListener("click", closePanel);
    document.querySelectorAll("[data-panel]").forEach((button) => {
      button.addEventListener("click", () => openPanel(button.dataset.panel));
    });

    const jumpButton = $("jumpButton");
    const dashButton = $("dashButton");
    jumpButton.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      triggerJump();
    });
    dashButton.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      triggerDash();
    });
    canvas.addEventListener("pointerdown", (event) => {
      if (state.mode === "playing" && event.pointerType !== "mouse") triggerJump();
    });

    window.addEventListener("keydown", (event) => {
      if (["Space", "ArrowUp", "KeyW"].includes(event.code)) {
        event.preventDefault();
        triggerJump();
      }
      if (["ArrowRight", "KeyD", "ShiftLeft", "ShiftRight"].includes(event.code)) {
        event.preventDefault();
        triggerDash();
      }
      if (event.code === "Escape" || event.code === "KeyP") {
        if (state.mode === "playing") pauseGame();
        else if (state.mode === "paused") resumeGame();
      }
    });

    window.addEventListener("resize", () => {
      resize();
      if (state.mode === "home") buildHomeScene();
    });
    window.visualViewport?.addEventListener("resize", () => {
      resize();
      if (state.mode === "home") buildHomeScene();
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && state.mode === "playing") pauseGame();
    });
  }

  function loop(timestamp) {
    const rawDt = (timestamp - state.lastTime) / 1000;
    const dt = clamp(Number.isFinite(rawDt) ? rawDt : 0, 0, 0.033);
    state.lastTime = timestamp;
    ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);

    if (state.mode === "home") {
      renderHome(dt);
    } else {
      if (state.mode === "playing") updateWorld(dt);
      else if (state.mode === "complete") updateParticles(dt);
      renderWorld();
    }
    requestAnimationFrame(loop);
  }

  function init() {
    resize();
    bindEvents();
    buildHomeScene();
    updateHome();
    if ("serviceWorker" in navigator && location.protocol !== "file:") {
      window.addEventListener("load", () => navigator.serviceWorker.register("/service-worker.js").catch(() => {}));
    }
    requestAnimationFrame(loop);
  }

  init();
})();
