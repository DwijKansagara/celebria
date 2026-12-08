import { clamp, easeOutCubic, lerp, rgb } from '../math';

interface PollenMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  maxAlpha: number;
  phase: number;
  life: number;
  maxLife: number;
  roseTint: boolean;
}

export class TulipScene {
  private motes: PollenMote[] = [];
  private moteTimer = 0;
  private pointerBiasX = 0;

  public reset(): void {
    this.motes = [];
    this.moteTimer = 0;
    this.pointerBiasX = 0;
  }

  public setPointerBias(normX: number): void {
    this.pointerBiasX = clamp(normX, -1, 1);
  }

  public spawnSwirl(cx: number, cy: number): void {
    for (let i = 0; i < 28; i++) {
      const ang = (i / 28) * Math.PI * 2;
      const spd = 45 + Math.random() * 85;
      this.motes.push({
        x: cx + Math.cos(ang) * 14,
        y: cy + Math.sin(ang) * 10,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        r: 1.5 + Math.random() * 2.2,
        alpha: 0,
        maxAlpha: 0.85,
        phase: Math.random() * Math.PI * 2,
        life: 0,
        maxLife: 1.6 + Math.random() * 0.9,
        roseTint: i % 2 === 0,
      });
    }
  }

  public update(dt: number, time: number, stageTime: number, cx: number, crownY: number): void {
    const bloomOpen = easeOutCubic(clamp((stageTime - 1.3) / 1.8));
    if (bloomOpen > 0.35) {
      this.moteTimer += dt;
      if (this.moteTimer > 0.14) {
        this.moteTimer = 0;
        this.motes.push({
          x: cx + (Math.random() - 0.5) * 65,
          y: crownY - 24 + (Math.random() - 0.5) * 30,
          vx: (Math.random() - 0.5) * 18 + this.pointerBiasX * 14,
          vy: -20 - Math.random() * 28,
          r: 1.4 + Math.random() * 2.1,
          alpha: 0,
          maxAlpha: 0.45 + Math.random() * 0.45,
          phase: time + Math.random() * 6,
          life: 0,
          maxLife: 2.6 + Math.random() * 1.4,
          roseTint: Math.random() < 0.35,
        });
      }
    }

    for (let i = this.motes.length - 1; i >= 0; i--) {
      const m = this.motes[i];
      m.life += dt;
      const t = m.life / m.maxLife;
      m.alpha = m.maxAlpha * Math.sin(t * Math.PI);
      m.x += (m.vx + Math.sin(time * 1.6 + m.phase) * 12) * dt;
      m.y += m.vy * dt;
      if (m.life >= m.maxLife) this.motes.splice(i, 1);
    }
  }

  public draw(
    ctx: CanvasRenderingContext2D,
    cx: number,
    baseY: number,
    time: number,
    stageTime: number,
    opacity = 1,
  ): void {
    if (opacity <= 0.01) return;

    const stemProgress = easeOutCubic(clamp(stageTime / 1.35));
    const leafProgress = easeOutCubic(clamp((stageTime - 0.55) / 1.4));
    const bloomProgress = easeOutCubic(clamp((stageTime - 1.15) / 1.85));

    const breeze = Math.sin(time * 1.15) * 9 * bloomProgress + this.pointerBiasX * 16 * bloomProgress;
    const crownX = cx + breeze;
    const crownY = baseY - 295 * stemProgress;

    ctx.save();
    ctx.globalAlpha = opacity;

    // Warm radial champagne backlight halo behind tulip
    const haloAlpha = 0.24 * easeOutCubic(clamp(stageTime / 1.6));
    const halo = ctx.createRadialGradient(crownX, crownY - 45, 16, crownX, crownY - 45, 310);
    halo.addColorStop(0, `rgba(245, 237, 217, ${haloAlpha.toFixed(3)})`);
    halo.addColorStop(0.45, `rgba(236, 200, 140, ${(haloAlpha * 0.45).toFixed(3)})`);
    halo.addColorStop(1, 'rgba(5, 9, 24, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(crownX, crownY - 45, 310, 0, Math.PI * 2);
    ctx.fill();

    // Soft ground shadow beneath stem base
    const baseShadow = ctx.createRadialGradient(cx, baseY + 6, 4, cx, baseY + 6, 95);
    baseShadow.addColorStop(0, 'rgba(0, 0, 0, 0.58)');
    baseShadow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = baseShadow;
    ctx.beginPath();
    ctx.ellipse(cx, baseY + 6, 95, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // 1. Botanical Stem along cubic Bezier curve
    if (stemProgress > 0.02) {
      const stemGrad = ctx.createLinearGradient(cx - 8, baseY, crownX + 8, crownY);
      stemGrad.addColorStop(0, '#162d29');
      stemGrad.addColorStop(0.5, '#2b5449');
      stemGrad.addColorStop(1, '#447868');

      ctx.save();
      ctx.strokeStyle = stemGrad;
      ctx.lineWidth = 8.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx, baseY);
      ctx.bezierCurveTo(
        cx - 12,
        lerp(baseY, crownY, 0.35),
        crownX + 10,
        lerp(baseY, crownY, 0.7),
        crownX,
        crownY,
      );
      ctx.stroke();

      // Subtle champagne rim light along left edge of stem
      ctx.strokeStyle = 'rgba(234, 176, 90, 0.28)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx - 3, baseY - 6);
      ctx.bezierCurveTo(
        cx - 15,
        lerp(baseY, crownY, 0.35),
        crownX + 7,
        lerp(baseY, crownY, 0.7),
        crownX - 3,
        crownY + 4,
      );
      ctx.stroke();
      ctx.restore();
    }

    // 2. Two Sculpted Tulip Leaves
    if (leafProgress > 0.01) {
      this.drawLeaf(ctx, cx - 2, baseY - 12, -1, leafProgress, breeze * 0.45);
      this.drawLeaf(ctx, cx + 2, baseY - 26, 1, leafProgress, breeze * 0.55);
    }

    // 3. Multi-Layered Cupped Tulip Blossom
    if (bloomProgress > 0.01) {
      this.drawBlossom(ctx, crownX, crownY, bloomProgress, breeze * 0.014);
    }

    // 4. Luminous Pollen Motes
    if (this.motes.length > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const m of this.motes) {
        const col = m.roseTint ? rgb(255, 198, 206, m.alpha) : rgb(245, 222, 168, m.alpha);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  private drawLeaf(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    dir: -1 | 1,
    p: number,
    breezeShift: number,
  ): void {
    const len = 185 * p;
    const spread = (96 + breezeShift * dir * 0.5) * dir * p;
    const tipX = x + spread;
    const tipY = y - len * 0.92;

    const grad = ctx.createLinearGradient(x, y, tipX, tipY);
    grad.addColorStop(0, '#142b27');
    grad.addColorStop(0.55, '#2b554a');
    grad.addColorStop(1, '#4c806f');

    ctx.save();
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x + dir * 24 * p, y - len * 0.42, tipX - dir * 18, tipY + 38, tipX, tipY);
    ctx.bezierCurveTo(x + dir * 68 * p, y - len * 0.25, x + dir * 32 * p, y + 6, x, y);
    ctx.fill();

    // Champagne-gold edge highlight
    ctx.strokeStyle = 'rgba(234, 176, 90, 0.34)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x + dir * 24 * p, y - len * 0.42, tipX - dir * 18, tipY + 38, tipX, tipY);
    ctx.stroke();
    ctx.restore();
  }

  private drawBlossom(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    open: number,
    tiltRad: number,
  ): void {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tiltRad);

    const h = 112 * (0.45 + 0.55 * open);
    const spread = 0.24 + 0.76 * open;

    // Back center petal
    this.drawPetal(ctx, 0, 4, 48 * spread, h * 1.03, 0, '#963e56', '#cc7287');

    // Left & right outer cradling petals
    this.drawPetal(ctx, -10 * spread, 4, 44 * spread, h * 0.98, -0.34 * spread, '#b5586e', '#e89aa8');
    this.drawPetal(ctx, 10 * spread, 4, 44 * spread, h * 0.98, 0.34 * spread, '#b5586e', '#e89aa8');

    // Warm golden-champagne inner heart glow peeking from within the cup
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const innerGlow = ctx.createRadialGradient(0, -h * 0.46, 4, 0, -h * 0.46, 38 * open);
    innerGlow.addColorStop(0, `rgba(255, 224, 152, ${(0.55 * open).toFixed(3)})`);
    innerGlow.addColorStop(1, 'rgba(234, 176, 90, 0)');
    ctx.fillStyle = innerGlow;
    ctx.beginPath();
    ctx.arc(0, -h * 0.46, 38 * open, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Foreground left & right cupped petals transitioning to warm ivory-blush
    this.drawPetal(ctx, -8 * spread, 6, 42 * spread, h * 0.94, -0.18 * spread, '#bf6278', '#fff2e6', true);
    this.drawPetal(ctx, 8 * spread, 6, 42 * spread, h * 0.94, 0.18 * spread, '#bf6278', '#fff2e6', true);

    // Central foreground cupped petal
    this.drawPetal(ctx, 0, 8, 46 * spread, h * 0.96, 0, '#c86a80', '#fff4ea', true);

    ctx.restore();
  }

  private drawPetal(
    ctx: CanvasRenderingContext2D,
    ox: number,
    oy: number,
    w: number,
    h: number,
    angle: number,
    baseHex: string,
    tipHex: string,
    goldRim = false,
  ): void {
    ctx.save();
    ctx.translate(ox, oy);
    ctx.rotate(angle);

    const grad = ctx.createLinearGradient(0, 0, 0, -h);
    grad.addColorStop(0, baseHex);
    grad.addColorStop(0.58, tipHex);
    grad.addColorStop(1, '#fff6ee');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-w * 1.12, -h * 0.22, -w * 0.95, -h * 0.82, 0, -h);
    ctx.bezierCurveTo(w * 0.95, -h * 0.82, w * 1.12, -h * 0.22, 0, 0);
    ctx.fill();

    if (goldRim) {
      ctx.strokeStyle = 'rgba(234, 176, 90, 0.46)';
      ctx.lineWidth = 1.35;
      ctx.stroke();
    }
    ctx.restore();
  }
}
