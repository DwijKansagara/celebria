import { SPARK_COLORS, SPARK_NAMES, STAGE_H, STAGE_W, type SparkColorName } from '../config';
import { clamp, rgb } from '../math';

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: SparkColorName;
  ring: boolean;
  trail: Array<{ x: number; y: number }>;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: readonly [number, number, number];
  life: number;
  maxLife: number;
  size: number;
  trail: Array<{ x: number; y: number }>;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rotZ: number;
  rotZSpeed: number;
  flip: number;
  flipSpeed: number;
  color: readonly [number, number, number];
}

interface StardustMote {
  x: number;
  y: number;
  vy: number;
  vx: number;
  r: number;
  alpha: number;
  phase: number;
}

export class FireworksSystem {
  private rockets: Rocket[] = [];
  private sparks: Spark[] = [];
  private confetti: ConfettiPiece[] = [];
  private stardust: StardustMote[] = [];

  private launchTimer = 0;
  public onBurst?: (intensity: number) => void;

  public reset(): void {
    this.rockets = [];
    this.sparks = [];
    this.confetti = [];
    this.stardust = [];
    this.launchTimer = 0.2;
  }

  public spawnWishStardust(cx: number, cy: number): void {
    for (let i = 0; i < 42; i++) {
      this.stardust.push({
        x: cx + (Math.random() - 0.5) * 320,
        y: cy + (Math.random() - 0.5) * 180,
        vx: (Math.random() - 0.5) * 18,
        vy: -22 - Math.random() * 44,
        r: 1.2 + Math.random() * 2.2,
        alpha: 0.45 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  public spawnInitialConfetti(): void {
    const confettiPalette: Array<readonly [number, number, number]> = [
      SPARK_COLORS.gold,
      SPARK_COLORS.champ,
      SPARK_COLORS.ivory,
      SPARK_COLORS.rose,
      SPARK_COLORS.blue,
    ];
    for (let i = 0; i < 88; i++) {
      this.confetti.push({
        x: Math.random() * STAGE_W,
        y: -20 - Math.random() * 680,
        vx: (Math.random() - 0.5) * 38,
        vy: 95 + Math.random() * 125,
        w: 6 + Math.random() * 6,
        h: 3 + Math.random() * 4,
        rotZ: Math.random() * Math.PI * 2,
        rotZSpeed: (Math.random() - 0.5) * 4.5,
        flip: Math.random() * Math.PI * 2,
        flipSpeed: 4 + Math.random() * 6,
        color: confettiPalette[i % confettiPalette.length],
      });
    }
  }

  public launchRocket(ring = false): void {
    const color = SPARK_NAMES[Math.floor(Math.random() * SPARK_NAMES.length)];
    const x = 140 + Math.random() * (STAGE_W - 280);
    const targetY = 140 + Math.random() * 260;
    this.rockets.push({
      x,
      y: 660,
      vx: (Math.random() - 0.5) * 90,
      vy: -(480 + Math.random() * 160),
      targetY,
      color,
      ring,
      trail: [],
    });
  }

  public update(
    dt: number,
    time: number,
    activeCelebration: boolean,
    softenToStardust: boolean,
  ): void {
    if (activeCelebration) {
      this.launchTimer -= dt;
      if (this.launchTimer <= 0) {
        this.launchRocket(Math.random() < 0.32);
        this.launchTimer = 0.52 + Math.random() * 0.55;
      }
    }

    // Rockets
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i];
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 10) r.trail.shift();

      r.x += r.vx * dt;
      r.y += r.vy * dt;
      r.vy += 170 * dt;

      if (r.y <= r.targetY || r.vy >= -40) {
        this.burst(r);
        this.rockets.splice(i, 1);
      }
    }

    // Sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life += dt;
      s.trail.push({ x: s.x, y: s.y });
      if (s.trail.length > 6) s.trail.shift();

      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= Math.exp(-1.5 * dt);
      s.vy *= Math.exp(-1.5 * dt);
      s.vy += 145 * dt;

      if (s.life >= s.maxLife) this.sparks.splice(i, 1);
    }

    // Confetti
    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const c = this.confetti[i];
      c.x += (c.vx + Math.sin(time * 2.1 + i) * 18) * dt;
      c.y += (softenToStardust ? c.vy * 0.42 : c.vy) * dt;
      c.rotZ += c.rotZSpeed * dt;
      c.flip += c.flipSpeed * dt;

      if (c.y > STAGE_H + 30) {
        if (activeCelebration) {
          c.y = -20;
          c.x = Math.random() * STAGE_W;
        } else {
          this.confetti.splice(i, 1);
        }
      }
    }

    // Stardust
    for (let i = this.stardust.length - 1; i >= 0; i--) {
      const m = this.stardust[i];
      m.x += (m.vx + Math.sin(time * 1.4 + m.phase) * 12) * dt;
      m.y += m.vy * dt;
      m.alpha -= dt * 0.14;
      if (m.alpha <= 0.01 || m.y < -20) this.stardust.splice(i, 1);
    }
  }

  private burst(r: Rocket): void {
    const col = SPARK_COLORS[r.color];
    const count = r.ring ? 64 : 78;

    if (this.onBurst) this.onBurst(r.ring ? 0.75 : 0.9);

    for (let i = 0; i < count; i++) {
      const angle = r.ring ? (i / count) * Math.PI * 2 : Math.random() * Math.PI * 2;
      const speed = r.ring
        ? 175 + Math.random() * 14
        : 65 + Math.pow(Math.random(), 0.6) * 200;

      // Double-ring inner burst for chrysanthemum richness
      const innerCol = !r.ring && i % 4 === 0 ? SPARK_COLORS.ivory : col;
      this.sparks.push({
        x: r.x,
        y: r.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed * (r.ring ? 0.72 : 1),
        color: innerCol,
        life: 0,
        maxLife: 1.05 + Math.random() * 0.65,
        size: r.ring ? 2.4 : 1.7 + Math.random() * 1.6,
        trail: [],
      });
    }
  }

  public draw(ctx: CanvasRenderingContext2D, confettiOpacity = 1): void {
    // Stardust
    if (this.stardust.length > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const m of this.stardust) {
        ctx.fillStyle = rgb(245, 222, 168, m.alpha);
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Rockets & Fireworks Sparks
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const r of this.rockets) {
      const col = SPARK_COLORS[r.color];
      for (let t = 0; t < r.trail.length; t++) {
        const pt = r.trail[t];
        const a = (t / r.trail.length) * 0.65;
        ctx.fillStyle = rgb(col[0], col[1], col[2], a);
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    for (const s of this.sparks) {
      const progress = s.life / s.maxLife;
      const a = clamp(1 - Math.pow(progress, 1.35));
      for (let t = 1; t < s.trail.length; t++) {
        const prev = s.trail[t - 1];
        const curr = s.trail[t];
        const ta = a * (t / s.trail.length) * 0.55;
        ctx.strokeStyle = rgb(s.color[0], s.color[1], s.color[2], ta);
        ctx.lineWidth = s.size * 0.75;
        ctx.beginPath();
        ctx.moveTo(prev.x, prev.y);
        ctx.lineTo(curr.x, curr.y);
        ctx.stroke();
      }

      ctx.fillStyle = rgb(s.color[0], s.color[1], s.color[2], a);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * (0.55 + 0.45 * a), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 3D-Tumbling Metallic Foil Confetti
    if (this.confetti.length > 0 && confettiOpacity > 0.01) {
      ctx.save();
      for (const c of this.confetti) {
        const scaleY = Math.cos(c.flip);
        const glint = Math.abs(scaleY) < 0.25 ? 1.25 : 0.92;
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rotZ);
        ctx.scale(1, Math.max(0.18, Math.abs(scaleY)));
        ctx.fillStyle = rgb(
          c.color[0] * glint,
          c.color[1] * glint,
          c.color[2] * glint,
          0.9 * confettiOpacity,
        );
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }
      ctx.restore();
    }
  }
}
