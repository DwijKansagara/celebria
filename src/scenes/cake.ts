import { N_CANDLES, PALETTE } from '../config';
import { clamp, easeOutBack, lerp, rgb, scaleRgb, shadeCyl } from '../math';

interface CandleState {
  xOffset: number;
  yOffset: number;
  height: number;
  isNavy: boolean;
  popProgress: number;
  lit: boolean;
  litTime: number;
  phase: number;
  extinguished: boolean;
  emberHeat: number;
}

interface SmokeWisp {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
  phase: number;
}

interface WindParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  alpha: number;
  life: number;
  maxLife: number;
}

interface EmberSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
}

interface GoldFleck {
  u: number;
  v: number;
  w: number;
  h: number;
  rot: number;
}

export class CakeScene {
  public candles: CandleState[] = [];
  private smoke: SmokeWisp[] = [];
  private wind: WindParticle[] = [];
  private embers: EmberSpark[] = [];
  private flecks: GoldFleck[] = [];

  private windTimer = 0;
  private smokeTimer = 0;

  constructor() {
    this.initFleckPattern();
    this.reset();
  }

  private initFleckPattern(): void {
    this.flecks = [];
    // Deterministic tasteful gold-leaf sugar flecks across top tier
    for (let i = 0; i < 28; i++) {
      const seed = Math.sin(i * 127.1 + 311.7) * 43758.5453;
      const f1 = seed - Math.floor(seed);
      const seed2 = Math.sin(i * 269.5 + 183.3) * 43758.5453;
      const f2 = seed2 - Math.floor(seed2);
      this.flecks.push({
        u: (f1 - 0.5) * 1.72,
        v: 0.14 + f2 * 0.72,
        w: 2.2 + (i % 3) * 1.1,
        h: 1.4 + ((i + 1) % 3) * 0.8,
        rot: f1 * Math.PI,
      });
    }
  }

  public reset(): void {
    this.candles = [];
    this.smoke = [];
    this.wind = [];
    this.embers = [];
    this.windTimer = 0;
    this.smokeTimer = 0;

    for (let i = 0; i < N_CANDLES; i++) {
      const t = (i / (N_CANDLES - 1)) * 2 - 1; // [-1, 1]
      const xOffset = t * 94;
      const yOffset = (1 - t * t) * -10; // gentle 3D perspective arc (center slightly higher/further)
      const height = 74 + (1 - Math.abs(t)) * 10;
      this.candles.push({
        xOffset,
        yOffset,
        height,
        isNavy: i % 2 === 1,
        popProgress: 0,
        lit: false,
        litTime: 0,
        phase: i * 1.17,
        extinguished: false,
        emberHeat: 0,
      });
    }
  }

  public update(
    dt: number,
    time: number,
    blowing: boolean,
    holdRatio: number,
    cakeCenterX: number,
    cakeBaseY: number,
  ): void {
    const topTierTopY = cakeBaseY - 226;

    for (const c of this.candles) {
      if (c.lit) c.litTime += dt;
      if (c.emberHeat > 0) {
        c.emberHeat = Math.max(0, c.emberHeat - dt * 0.52);
      }
    }

    // Wind stream + downwind embers while holding wish
    if (blowing && holdRatio > 0.01) {
      this.windTimer += dt;
      while (this.windTimer > 0.018) {
        this.windTimer -= 0.018;
        this.wind.push({
          x: cakeCenterX - 340 + Math.random() * 60,
          y: topTierTopY - 125 + Math.random() * 170,
          vx: 460 + holdRatio * 340 + Math.random() * 180,
          vy: (Math.random() - 0.5) * 32,
          len: 28 + Math.random() * 44,
          alpha: 0.14 + holdRatio * 0.24,
          life: 0,
          maxLife: 0.48 + Math.random() * 0.24,
        });
      }

      if (Math.random() < 0.45 + holdRatio * 0.45) {
        const litCandles = this.candles.filter((c) => c.lit && !c.extinguished);
        if (litCandles.length > 0) {
          const pick = litCandles[Math.floor(Math.random() * litCandles.length)];
          this.embers.push({
            x: cakeCenterX + pick.xOffset + 6,
            y: topTierTopY + pick.yOffset - pick.height - 12,
            vx: 140 + holdRatio * 240 + Math.random() * 90,
            vy: -35 - Math.random() * 55,
            r: 1.5 + Math.random() * 2.2,
            life: 0,
            maxLife: 0.42 + Math.random() * 0.35,
          });
        }
      }
    }

    // Curling smoke wisps from extinguished candles
    this.smokeTimer += dt;
    if (this.smokeTimer > 0.045) {
      this.smokeTimer = 0;
      for (const c of this.candles) {
        if (c.extinguished && c.emberHeat > 0.06 && Math.random() < 0.72) {
          this.smoke.push({
            x: cakeCenterX + c.xOffset + (Math.random() - 0.5) * 3,
            y: topTierTopY + c.yOffset - c.height - 10,
            vx: (Math.random() - 0.35) * 14,
            vy: -38 - Math.random() * 26,
            r: 3.5 + Math.random() * 4,
            life: 0,
            maxLife: 1.35 + Math.random() * 0.85,
            phase: time + Math.random() * 6,
          });
        }
      }
    }

    for (let i = this.wind.length - 1; i >= 0; i--) {
      const w = this.wind[i];
      w.life += dt;
      w.x += w.vx * dt;
      w.y += w.vy * dt;
      if (w.life >= w.maxLife) this.wind.splice(i, 1);
    }

    for (let i = this.embers.length - 1; i >= 0; i--) {
      const e = this.embers[i];
      e.life += dt;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.vy += 90 * dt;
      if (e.life >= e.maxLife) this.embers.splice(i, 1);
    }

    for (let i = this.smoke.length - 1; i >= 0; i--) {
      const s = this.smoke[i];
      s.life += dt;
      s.x += (s.vx + Math.sin(time * 3.1 + s.phase) * 16) * dt;
      s.y += s.vy * dt;
      s.r += 11 * dt;
      if (s.life >= s.maxLife) this.smoke.splice(i, 1);
    }
  }

  public getLitFactor(): number {
    if (this.candles.length === 0) return 0;
    let sum = 0;
    for (const c of this.candles) {
      if (c.lit && !c.extinguished) sum += 1;
    }
    return sum / this.candles.length;
  }

  public draw(
    ctx: CanvasRenderingContext2D,
    cx: number,
    baseY: number,
    time: number,
    ambientLight: number,
    candleGlow: number,
    spotlight: number,
    blowing: boolean,
    holdRatio: number,
    opacity = 1,
  ): void {
    if (opacity <= 0.005) return;

    ctx.save();
    ctx.globalAlpha = opacity;

    // Illumination multiplier: combines base ambient, candle firelight, and wish-made spotlight
    const lightBoost = clamp(ambientLight * 0.35 + candleGlow * 0.72 + spotlight * 0.92, 0.14, 1.15);

    // 1. Soft dark contact shadow + subtle platter reflection beneath gold stand
    this.drawPlatterReflection(ctx, cx, baseY, lightBoost, spotlight);

    // 2. Brushed Gold Cake Stand / Platter
    this.drawGoldPlatter(ctx, cx, baseY, lightBoost);

    // 3. Bottom Tier (Ivory Fondant + Navy Satin Ribbon + Double Pearl Rows + Top Pearl Ring)
    const botW = 356;
    const botH = 122;
    const botY = baseY - 14;
    this.drawBottomTier(ctx, cx, botY, botW, botH, lightBoost, candleGlow);

    // 4. Top Tier (Ivory Fondant + Gold Leaf Flecks + Top Pearl Ring)
    const topW = 242;
    const topH = 98;
    const topY = botY - botH + 10;
    this.drawTopTier(ctx, cx, topY, topW, topH, lightBoost, candleGlow);

    // 5. 9 Taper Candles in Perspective Arc + Flames + Glow
    const topCrownY = topY - topH;
    this.drawCandles(ctx, cx, topCrownY, time, lightBoost, blowing, holdRatio);

    // 6. Wind Particles, Embers & Smoke Wisps
    this.drawWindAndSmoke(ctx);

    ctx.restore();
  }

  private drawPlatterReflection(
    ctx: CanvasRenderingContext2D,
    cx: number,
    baseY: number,
    lightBoost: number,
    spotlight: number,
  ): void {
    ctx.save();
    const reflGrad = ctx.createRadialGradient(cx, baseY + 34, 18, cx, baseY + 34, 245);
    const reflAlpha = (0.08 + spotlight * 0.14) * lightBoost;
    reflGrad.addColorStop(0, `rgba(218, 168, 86, ${reflAlpha.toFixed(3)})`);
    reflGrad.addColorStop(0.55, `rgba(180, 140, 74, ${(reflAlpha * 0.35).toFixed(3)})`);
    reflGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = reflGrad;
    ctx.beginPath();
    ctx.ellipse(cx, baseY + 36, 250, 44, 0, 0, Math.PI * 2);
    ctx.fill();

    // Soft contact shadow directly under stand
    const shadow = ctx.createRadialGradient(cx, baseY + 8, 40, cx, baseY + 8, 255);
    shadow.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
    shadow.addColorStop(0.75, 'rgba(0, 0, 0, 0.35)');
    shadow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = shadow;
    ctx.beginPath();
    ctx.ellipse(cx, baseY + 8, 260, 32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawGoldPlatter(ctx: CanvasRenderingContext2D, cx: number, baseY: number, light: number): void {
    const rx = 248;
    const ry = 32;

    // Pedestal rim thickness
    ctx.save();
    const rimGrad = ctx.createLinearGradient(cx - rx, baseY, cx + rx, baseY);
    rimGrad.addColorStop(0, scaleRgb([165, 118, 46], light));
    rimGrad.addColorStop(0.32, scaleRgb([243, 203, 130], light));
    rimGrad.addColorStop(0.68, scaleRgb([214, 162, 78], light));
    rimGrad.addColorStop(1, scaleRgb([120, 82, 30], light));

    ctx.fillStyle = rimGrad;
    ctx.beginPath();
    ctx.ellipse(cx, baseY + 5, rx, ry, 0, 0, Math.PI);
    ctx.lineTo(cx - rx, baseY - 2);
    ctx.ellipse(cx, baseY - 2, rx, ry, 0, Math.PI, 0, true);
    ctx.closePath();
    ctx.fill();

    // Top brushed gold plate
    const plateGrad = ctx.createRadialGradient(cx - 75, baseY - 12, 20, cx, baseY - 2, rx);
    plateGrad.addColorStop(0, scaleRgb([252, 224, 162], light));
    plateGrad.addColorStop(0.45, scaleRgb([224, 174, 88], light));
    plateGrad.addColorStop(1, scaleRgb([144, 100, 38], light));

    ctx.fillStyle = plateGrad;
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 2, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Specular rim highlight
    ctx.strokeStyle = scaleRgb([255, 240, 198], clamp(light * 0.72, 0.1, 0.9), 0.55);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 2, rx - 1.5, ry - 1, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  private drawBottomTier(
    ctx: CanvasRenderingContext2D,
    cx: number,
    baseY: number,
    w: number,
    h: number,
    light: number,
    candleGlow: number,
  ): void {
    const rx = w / 2;
    const ry = 22;
    const topY = baseY - h;

    // Cylindrical fondant body
    const bodyGrad = this.makeCylGradient(ctx, cx, rx, PALETTE.ivory, light, candleGlow);
    this.fillCylinderBand(ctx, cx, rx, ry, topY, baseY, bodyGrad, false);

    // Royal Navy Satin Ribbon on lower half
    const ribTop = baseY - 46;
    const ribBot = baseY - 6;
    const ribGrad = this.makeCylGradient(ctx, cx, rx, PALETTE.navy, light * 0.95, candleGlow * 0.5);
    this.fillCylinderBand(ctx, cx, rx, ry, ribTop, ribBot, ribGrad, true);

    // Two neat horizontal rows of tiny ivory pearls bordering the navy ribbon
    this.drawPearlArc(ctx, cx, ribTop + 2, rx - 1, ry - 1, 34, 2.3, light);
    this.drawPearlArc(ctx, cx, ribBot - 2, rx - 1, ry - 1, 34, 2.3, light);

    // Perspective-correct lighter ivory top surface
    const topGrad = ctx.createRadialGradient(cx - 45, topY - 4, 15, cx, topY, rx);
    topGrad.addColorStop(0, scaleRgb([255, 250, 238], clamp(light + candleGlow * 0.16, 0.2, 1.1)));
    topGrad.addColorStop(1, scaleRgb([216, 206, 186], light));
    ctx.fillStyle = topGrad;
    ctx.beginPath();
    ctx.ellipse(cx, topY, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Soft cast shadow from top tier onto bottom tier's top
    const tierShadow = ctx.createRadialGradient(cx + 8, topY + 2, 40, cx + 8, topY + 2, 145);
    tierShadow.addColorStop(0, 'rgba(18, 22, 34, 0.34)');
    tierShadow.addColorStop(1, 'rgba(18, 22, 34, 0)');
    ctx.fillStyle = tierShadow;
    ctx.beginPath();
    ctx.ellipse(cx + 8, topY + 2, 145, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Continuous pearl ring around bottom tier's upper edge
    this.drawPearlRing(ctx, cx, topY, rx - 2, ry - 1, 46, 2.7, light);
  }

  private drawTopTier(
    ctx: CanvasRenderingContext2D,
    cx: number,
    baseY: number,
    w: number,
    h: number,
    light: number,
    candleGlow: number,
  ): void {
    const rx = w / 2;
    const ry = 16;
    const topY = baseY - h;

    const bodyGrad = this.makeCylGradient(ctx, cx, rx, PALETTE.ivory, light, candleGlow * 1.15);
    this.fillCylinderBand(ctx, cx, rx, ry, topY, baseY, bodyGrad, false);

    // Scattered delicate metallic gold-leaf sugar flecks across cylindrical face
    ctx.save();
    for (const f of this.flecks) {
      const fx = cx + f.u * (rx - 10);
      const curveY = Math.sqrt(Math.max(0, 1 - f.u * f.u)) * ry * 0.72;
      const fy = topY + f.v * h + curveY * 0.4;
      const k = shadeCyl(f.u) * light;
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(f.rot);
      ctx.fillStyle = scaleRgb(PALETTE.gold, k, 0.72);
      ctx.fillRect(-f.w * 0.5, -f.h * 0.5, f.w, f.h);
      ctx.restore();
    }
    ctx.restore();

    // Top ellipse cap
    const topGrad = ctx.createRadialGradient(cx, topY, 12, cx, topY, rx);
    topGrad.addColorStop(0, scaleRgb([255, 250, 238], clamp(light + candleGlow * 0.28, 0.22, 1.15)));
    topGrad.addColorStop(1, scaleRgb([212, 202, 182], light));
    ctx.fillStyle = topGrad;
    ctx.beginPath();
    ctx.ellipse(cx, topY, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ring of tiny ivory pearls around top rim
    this.drawPearlRing(ctx, cx, topY, rx - 2, ry - 1, 34, 2.3, light);
  }

  private drawCandles(
    ctx: CanvasRenderingContext2D,
    cx: number,
    topCrownY: number,
    time: number,
    light: number,
    blowing: boolean,
    holdRatio: number,
  ): void {
    // Draw back-to-front by yOffset so inner candles sit naturally behind outer ones
    const sorted = [...this.candles].sort((a, b) => a.yOffset - b.yOffset);

    for (const c of sorted) {
      if (c.popProgress <= 0.01) continue;
      const pop = easeOutBack(c.popProgress, 1.55);
      const x = cx + c.xOffset;
      const y = topCrownY + c.yOffset;
      const h = c.height * pop;
      const w = 10.5;

      // Subtle base shadow on cake top
      ctx.fillStyle = 'rgba(20, 22, 34, 0.28)';
      ctx.beginPath();
      ctx.ellipse(x, y + 1, w * 0.85, 3, 0, 0, Math.PI * 2);
      ctx.fill();

      // Candle body
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x - w / 2, y - h, w, h, 3);
      ctx.clip();

      if (c.isNavy) {
        const grad = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
        grad.addColorStop(0, scaleRgb([14, 26, 62], light));
        grad.addColorStop(0.35, scaleRgb([34, 58, 122], light));
        grad.addColorStop(1, scaleRgb([10, 18, 46], light));
        ctx.fillStyle = grad;
        ctx.fillRect(x - w / 2, y - h, w, h);

        // Diagonal ivory spiral stripes
        ctx.strokeStyle = scaleRgb(PALETTE.ivory, clamp(light * 0.95, 0.25, 1.05), 0.78);
        ctx.lineWidth = 2.4;
        for (let sy = y - h - 10; sy < y + 12; sy += 13) {
          ctx.beginPath();
          ctx.moveTo(x - w / 2 - 2, sy);
          ctx.lineTo(x + w / 2 + 2, sy + 9);
          ctx.stroke();
        }
      } else {
        const grad = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
        grad.addColorStop(0, scaleRgb([172, 124, 48], light));
        grad.addColorStop(0.35, scaleRgb([248, 214, 144], light));
        grad.addColorStop(1, scaleRgb([146, 102, 36], light));
        ctx.fillStyle = grad;
        ctx.fillRect(x - w / 2, y - h, w, h);
      }
      ctx.restore();

      // Wick
      const wickBaseY = y - h;
      const wickTopY = wickBaseY - 8;
      ctx.strokeStyle = '#1c1816';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x, wickBaseY);
      ctx.lineTo(x, wickTopY);
      ctx.stroke();

      // Glowing ember tip right after blow-out
      if (c.extinguished && c.emberHeat > 0.02) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const eg = ctx.createRadialGradient(x, wickTopY, 0, x, wickTopY, 9);
        eg.addColorStop(0, `rgba(255, 165, 65, ${(c.emberHeat * 0.95).toFixed(3)})`);
        eg.addColorStop(0.5, `rgba(255, 90, 20, ${(c.emberHeat * 0.55).toFixed(3)})`);
        eg.addColorStop(1, 'rgba(255, 60, 0, 0)');
        ctx.fillStyle = eg;
        ctx.beginPath();
        ctx.arc(x, wickTopY, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Multi-layered teardrop flame
      if (c.lit && !c.extinguished && pop > 0.75) {
        const ign = clamp(c.litTime / 0.22);
        const sway =
          Math.sin(time * 4.4 + c.phase) * 2.1 +
          Math.sin(time * 9.3 + c.phase * 1.7) * 0.8;
        const bendX = blowing ? holdRatio * 20 + Math.sin(time * 24 + c.phase) * (3 + holdRatio * 5) : 0;
        const stretch = blowing ? 1 + holdRatio * 0.45 : 1;
        const flicker = blowing ? 0.75 + Math.sin(time * 32 + c.phase) * 0.25 : 0.94 + Math.sin(time * 11 + c.phase) * 0.06;

        const fx = x + sway * 0.5 + bendX * 0.5;
        const fy = wickTopY - 2;
        const fH = 26 * ign * flicker;
        const fW = 8.2 * ign * flicker * (blowing ? 0.85 : 1);

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        // Additive warm radial glow halo
        const halo = ctx.createRadialGradient(fx, fy - fH * 0.45, 1, fx, fy - fH * 0.45, 44 * ign);
        halo.addColorStop(0, `rgba(255, 210, 120, ${(0.34 * ign * flicker).toFixed(3)})`);
        halo.addColorStop(0.45, `rgba(255, 148, 48, ${(0.14 * ign * flicker).toFixed(3)})`);
        halo.addColorStop(1, 'rgba(255, 120, 20, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(fx, fy - fH * 0.45, 44 * ign, 0, Math.PI * 2);
        ctx.fill();

        // Outer amber-gold teardrop
        ctx.translate(x, wickTopY);
        ctx.rotate((sway * 0.03 + bendX * 0.042));
        ctx.scale(1, stretch);

        const outerGrad = ctx.createLinearGradient(0, 2, 0, -fH);
        outerGrad.addColorStop(0, '#ff7a1a');
        outerGrad.addColorStop(0.55, '#ffae42');
        outerGrad.addColorStop(1, '#ffe49e');
        ctx.fillStyle = outerGrad;
        ctx.beginPath();
        ctx.moveTo(0, 1);
        ctx.bezierCurveTo(fW, -fH * 0.18, fW * 0.85, -fH * 0.65, 0, -fH);
        ctx.bezierCurveTo(-fW * 0.85, -fH * 0.65, -fW, -fH * 0.18, 0, 1);
        ctx.fill();

        // Inner white-ivory core
        ctx.fillStyle = 'rgba(255, 250, 232, 0.92)';
        ctx.beginPath();
        ctx.moveTo(0, -1);
        ctx.bezierCurveTo(fW * 0.45, -fH * 0.15, fW * 0.35, -fH * 0.48, 0, -fH * 0.65);
        ctx.bezierCurveTo(-fW * 0.35, -fH * 0.48, -fW * 0.45, -fH * 0.15, 0, -1);
        ctx.fill();

        // Subtle blue-violet base core
        ctx.fillStyle = 'rgba(110, 150, 255, 0.55)';
        ctx.beginPath();
        ctx.ellipse(0, -2.5, fW * 0.35, 3, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }
    }
  }

  private drawWindAndSmoke(ctx: CanvasRenderingContext2D): void {
    // Wind particles
    if (this.wind.length > 0) {
      ctx.save();
      ctx.lineCap = 'round';
      for (const w of this.wind) {
        const t = w.life / w.maxLife;
        const a = w.alpha * Math.sin(t * Math.PI);
        ctx.strokeStyle = `rgba(245, 237, 217, ${a.toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(w.x, w.y);
        ctx.lineTo(w.x - w.len, w.y - w.vy * 0.04);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Blown embers
    if (this.embers.length > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const e of this.embers) {
        const a = 1 - e.life / e.maxLife;
        ctx.fillStyle = `rgba(255, 196, 92, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r * a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Organic smoke wisps
    if (this.smoke.length > 0) {
      ctx.save();
      for (const s of this.smoke) {
        const t = s.life / s.maxLife;
        const a = Math.sin(t * Math.PI) * 0.24;
        const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r);
        g.addColorStop(0, `rgba(218, 222, 232, ${a.toFixed(3)})`);
        g.addColorStop(1, 'rgba(218, 222, 232, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private makeCylGradient(
    ctx: CanvasRenderingContext2D,
    cx: number,
    rx: number,
    baseColor: readonly [number, number, number],
    light: number,
    candleGlow: number,
  ): CanvasGradient {
    const grad = ctx.createLinearGradient(cx - rx, 0, cx + rx, 0);
    const stops = [-1, -0.55, -0.25, 0.15, 0.65, 1];
    for (const u of stops) {
      const k = shadeCyl(u) * light;
      const r = baseColor[0] * k + candleGlow * 18;
      const g = baseColor[1] * k + candleGlow * 10;
      const b = baseColor[2] * k;
      grad.addColorStop((u + 1) / 2, rgb(r, g, b));
    }
    return grad;
  }

  private fillCylinderBand(
    ctx: CanvasRenderingContext2D,
    cx: number,
    rx: number,
    ry: number,
    topY: number,
    botY: number,
    fillStyle: CanvasGradient,
    topAnticlockwise: boolean,
  ): void {
    ctx.fillStyle = fillStyle;
    ctx.beginPath();
    ctx.moveTo(cx - rx, topY);
    ctx.lineTo(cx - rx, botY);
    ctx.ellipse(cx, botY, rx, ry, 0, Math.PI, 0, true);
    ctx.lineTo(cx + rx, topY);
    ctx.ellipse(cx, topY, rx, ry, 0, 0, Math.PI, topAnticlockwise);
    ctx.closePath();
    ctx.fill();
  }

  private drawPearlBand(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    count: number,
    radius: number,
    light: number,
    startAngle: number,
    endAngle: number,
    inclusiveEnd: boolean,
    highlightBoost: number,
  ): void {
    const end = inclusiveEnd ? count : count - 1;
    for (let i = 0; i <= end; i++) {
      const angle = inclusiveEnd ? lerp(startAngle, endAngle, i / count) : (i / count) * endAngle;
      const px = cx + Math.cos(angle) * rx;
      const py = cy + Math.sin(angle) * ry;
      const k = shadeCyl(Math.cos(angle)) * light;
      ctx.fillStyle = scaleRgb([255, 250, 240], clamp(k * highlightBoost, 0.25, 1.15));
      ctx.beginPath();
      ctx.arc(px, py, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawPearlArc(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    count: number,
    radius: number,
    light: number,
  ): void {
    this.drawPearlBand(ctx, cx, cy, rx, ry, count, radius, light, 0.06, Math.PI - 0.06, true, 1.05);
  }

  private drawPearlRing(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    count: number,
    radius: number,
    light: number,
  ): void {
    this.drawPearlBand(ctx, cx, cy, rx, ry, count, radius, light, 0, Math.PI * 2, false, 1.04);
  }
}
