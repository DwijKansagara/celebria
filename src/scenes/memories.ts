import { MEMORIES, MEMORY_FINALE } from '../config';
import { approach, clamp } from '../math';

export interface MemoryCallbacks {
  onReplay: () => void;
  onTulip: () => void;
  onCelebration: () => void;
}

const PHOTO_GLIDE_SEC = 6.5;

const HEART_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.5s-7.5-4.7-9.3-9.2C1.4 8 3.4 4.5 6.8 4.5c2 0 3.7 1.1 5.2 2.9 1.5-1.8 3.2-2.9 5.2-2.9 3.4 0 5.4 3.5 4.1 6.8-1.8 4.5-9.3 9.2-9.3 9.2Z"/></svg>`;

const MINI_TULIP_SVG = `<svg viewBox="0 0 48 56" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M24 52 C24 41 23 33 24 25" stroke="#EAB05A" stroke-width="1.6" stroke-linecap="round"/><path d="M24 42 C18 39 14 33 15 27 C19 30 22 35 24 42Z" stroke="#ECC88C" stroke-width="1.3" stroke-linejoin="round"/><path d="M24 40 C30 37 34 31 33 25 C29 28 26 33 24 40Z" stroke="#ECC88C" stroke-width="1.3" stroke-linejoin="round"/><path d="M24 26 C17 24 14 15 17 7 C20 10 22 14 24 16 C26 14 28 10 31 7 C34 15 31 24 24 26Z" fill="rgba(242, 184, 190, 0.18)" stroke="#EAB05A" stroke-width="1.45" stroke-linejoin="round"/><path d="M24 26 C20 20 20 12 24 5 C28 12 28 20 24 26Z" stroke="#FFF1CC" stroke-width="1.3" stroke-linejoin="round"/></svg>`;

export class MemoryReelController {
  private root: HTMLElement;
  private stageEl: HTMLElement;
  private trackEl: HTMLElement;
  private captionBarEl: HTMLElement;
  private tagEl: HTMLElement;
  private noteEl: HTMLElement;
  private segmentsEl: HTMLElement;
  private progressFillEl: HTMLElement;
  private prevBtn: HTMLButtonElement;
  private nextBtn: HTMLButtonElement;
  private autoBtn: HTMLButtonElement;

  private cardEls: HTMLElement[] = [];
  private innerEls: HTMLElement[] = [];
  private videoEls = new Map<number, HTMLVideoElement>();
  private segmentBtns: HTMLButtonElement[] = [];

  private activeIndex = 0;
  private totalSlides = MEMORIES.length + 1; // 8 memories + Slide 09 finale card
  private isOpen = false;
  private autoGlide = true;
  private slideElapsed = 0;

  private currentTrackX = 0;
  private targetTrackX = 0;
  private dragStartX: number | null = null;
  private dragStartTrackX = 0;
  private dragMoved = false;
  private wheelCooldown = 0;
  private lastTapTime = 0;
  private callbacks: MemoryCallbacks;

  constructor(root: HTMLElement, callbacks: MemoryCallbacks) {
    this.root = root;
    this.callbacks = callbacks;

    this.stageEl = root.querySelector('.carousel-stage')!;
    this.trackEl = root.querySelector('.carousel-track')!;
    this.captionBarEl = root.querySelector('.memory-caption-bar')!;
    this.tagEl = root.querySelector('.memory-tag')!;
    this.noteEl = root.querySelector('.memory-note')!;
    this.segmentsEl = root.querySelector('.carousel-segments')!;
    this.progressFillEl = root.querySelector('.carousel-progress-fill') as HTMLElement;
    this.prevBtn = root.querySelector('#memory-prev') as HTMLButtonElement;
    this.nextBtn = root.querySelector('#memory-next') as HTMLButtonElement;
    this.autoBtn = root.querySelector('#memory-auto') as HTMLButtonElement;

    this.buildCards();
    this.buildSegments();
    this.bindEvents();
    this.goTo(0, false);
  }

  private buildCards(): void {
    this.trackEl.innerHTML = '';
    this.cardEls = [];
    this.innerEls = [];
    this.videoEls.clear();

    MEMORIES.forEach((item, idx) => {
      const card = document.createElement('article');
      card.className = 'c-card';
      card.dataset.index = String(idx);

      const inner = document.createElement('div');
      inner.className = 'c-card-inner';

      if (item.type === 'image') {
        const img = document.createElement('img');
        img.src = item.src;
        img.alt = item.tag;
        img.loading = idx <= 2 ? 'eager' : 'lazy';
        img.decoding = 'async';
        img.draggable = false;
        img.style.objectPosition = item.objectPosition || 'center 20%';
        inner.appendChild(img);
      } else {
        const video = document.createElement('video');
        video.src = item.src;
        video.muted = true;
        video.defaultMuted = true;
        video.loop = true;
        video.playsInline = true;
        video.preload = 'metadata';
        video.style.objectPosition = item.objectPosition || 'center 22%';
        inner.appendChild(video);
        this.videoEls.set(idx, video);

        const controls = document.createElement('div');
        controls.className = 'video-hairline-controls';

        const muteBtn = document.createElement('button');
        muteBtn.type = 'button';
        muteBtn.className = 'video-micro-btn';
        muteBtn.textContent = 'sound';
        muteBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          video.muted = !video.muted;
          muteBtn.textContent = video.muted ? 'sound' : 'muted';
        });

        const pauseBtn = document.createElement('button');
        pauseBtn.type = 'button';
        pauseBtn.className = 'video-micro-btn';
        pauseBtn.textContent = 'pause';
        pauseBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (video.paused) {
            void video.play().catch(() => {});
            pauseBtn.textContent = 'pause';
          } else {
            video.pause();
            pauseBtn.textContent = 'play';
          }
        });

        controls.append(muteBtn, pauseBtn);
        inner.appendChild(controls);
      }

      const vignette = document.createElement('div');
      vignette.className = 'c-card-vignette';
      vignette.setAttribute('aria-hidden', 'true');
      inner.appendChild(vignette);

      // Cute heart-sparkle button in bottom-right corner
      const heartBtn = document.createElement('button');
      heartBtn.type = 'button';
      heartBtn.className = 'c-heart-btn';
      heartBtn.setAttribute('aria-label', 'Send heart sparkles');
      heartBtn.innerHTML = HEART_SVG;
      heartBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        heartBtn.classList.add('is-loved');
        const r = heartBtn.getBoundingClientRect();
        this.spawnHeartBurst(inner, r.left + r.width / 2, r.top + r.height / 2);
      });
      inner.appendChild(heartBtn);

      // Click side-peeking card to glide to it; double-tap active card for heart burst; hover micro-tilt
      card.addEventListener('click', (e) => {
        if (this.dragMoved) return;
        const target = e.target as HTMLElement | null;
        if (target && target.closest('button')) return;
        if (idx !== this.activeIndex) {
          this.pauseAutoGlide();
          this.goTo(idx, true);
          return;
        }
        const now = performance.now();
        if (now - this.lastTapTime < 340) {
          heartBtn.classList.add('is-loved');
          this.spawnHeartBurst(inner, e.clientX, e.clientY);
          this.lastTapTime = 0;
        } else {
          this.lastTapTime = now;
        }
      });

      card.addEventListener('pointermove', (e) => {
        if (idx !== this.activeIndex || this.dragStartX !== null) return;
        const r = card.getBoundingClientRect();
        const nx = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
        const ny = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
        inner.style.transform = `perspective(900px) rotateX(${(-ny * 3.5).toFixed(2)}deg) rotateY(${(nx * 4).toFixed(2)}deg)`;
      });
      card.addEventListener('pointerleave', () => {
        inner.style.transform = '';
      });

      card.appendChild(inner);
      this.trackEl.appendChild(card);
      this.cardEls.push(card);
      this.innerEls.push(inner);
    });

    // Slide 09: Cute Final Birthday Keepsake Card inside the same carousel track
    const finaleCard = document.createElement('article');
    finaleCard.className = 'c-card c-finale-card';
    finaleCard.dataset.index = String(MEMORIES.length);

    const finaleInner = document.createElement('div');
    finaleInner.className = 'c-card-inner c-finale-inner';

    const doodle = document.createElement('div');
    doodle.className = 'finale-tulip-doodle';
    doodle.innerHTML = MINI_TULIP_SVG;

    const eyebrow = document.createElement('p');
    eyebrow.className = 'finale-eyebrow';
    eyebrow.textContent = MEMORY_FINALE.eyebrow;

    const headline = document.createElement('h2');
    headline.className = 'gold-foil finale-headline';
    headline.textContent = MEMORY_FINALE.headline;
    headline.setAttribute('data-text', MEMORY_FINALE.headline);

    const note = document.createElement('p');
    note.className = 'finale-note';
    note.textContent = MEMORY_FINALE.note;

    const signoff = document.createElement('p');
    signoff.className = 'finale-signoff';
    signoff.textContent = MEMORY_FINALE.signoff;

    const links = document.createElement('div');
    links.className = 'finale-links';
    const actions: Array<{ action: string; label: string }> = [
      { action: 'replay', label: 'Replay candles (R)' },
      { action: 'tulip', label: 'Back to tulip (T)' },
      { action: 'celebration', label: 'Fireworks (B)' },
    ];
    actions.forEach((item, i) => {
      if (i > 0) {
        const dot = document.createElement('span');
        dot.setAttribute('aria-hidden', 'true');
        dot.textContent = '·';
        links.appendChild(dot);
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'finale-link';
      btn.textContent = item.label;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (item.action === 'replay') this.callbacks.onReplay();
        else if (item.action === 'tulip') this.callbacks.onTulip();
        else this.callbacks.onCelebration();
      });
      links.appendChild(btn);
    });

    finaleInner.append(doodle, eyebrow, headline, note, signoff, links);

    finaleCard.addEventListener('click', (e) => {
      if (this.dragMoved) return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest('button')) return;
      if (MEMORIES.length !== this.activeIndex) {
        this.pauseAutoGlide();
        this.goTo(MEMORIES.length, true);
      }
    });

    finaleCard.appendChild(finaleInner);
    this.trackEl.appendChild(finaleCard);
    this.cardEls.push(finaleCard);
    this.innerEls.push(finaleInner);
  }

  private buildSegments(): void {
    this.segmentsEl.innerHTML = '';
    this.segmentBtns = [];
    for (let i = 0; i < this.totalSlides; i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'carousel-seg-pill';
      btn.setAttribute(
        'aria-label',
        i < MEMORIES.length ? `Memory ${i + 1}: ${MEMORIES[i].tag}` : 'Birthday closing card',
      );
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.pauseAutoGlide();
        this.goTo(i, true);
      });
      this.segmentsEl.appendChild(btn);
      this.segmentBtns.push(btn);
    }
  }

  private spawnHeartBurst(container: HTMLElement, clientX: number, clientY: number): void {
    const rect = container.getBoundingClientRect();
    const ox = clientX - rect.left;
    const oy = clientY - rect.top;

    for (let i = 0; i < 8; i++) {
      const mote = document.createElement('span');
      mote.className = i % 2 === 0 ? 'burst-heart' : 'burst-spark';
      if (i % 2 === 0) mote.innerHTML = HEART_SVG;
      const dx = (Math.random() - 0.5) * 86;
      const dy = -48 - Math.random() * 68;
      mote.style.left = `${ox}px`;
      mote.style.top = `${oy}px`;
      mote.style.setProperty('--dx', `${dx.toFixed(1)}px`);
      mote.style.setProperty('--dy', `${dy.toFixed(1)}px`);
      container.appendChild(mote);
      window.setTimeout(() => mote.remove(), 950);
    }
  }

  private bindEvents(): void {
    this.prevBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.pauseAutoGlide();
      this.prev();
    });
    this.nextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.pauseAutoGlide();
      this.next();
    });
    this.autoBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.autoGlide = !this.autoGlide;
      this.autoBtn.textContent = this.autoGlide ? 'auto-glide on' : 'auto-glide off';
      this.autoBtn.classList.toggle('is-off', !this.autoGlide);
    });

    this.stageEl.addEventListener('pointerdown', (e) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('button')) return;
      this.dragStartX = e.clientX;
      this.dragStartTrackX = this.currentTrackX;
      this.dragMoved = false;
    });

    window.addEventListener('pointermove', (e) => {
      if (this.dragStartX === null || !this.isOpen) return;
      const dx = e.clientX - this.dragStartX;
      if (Math.abs(dx) > 6) this.dragMoved = true;
      this.currentTrackX = this.dragStartTrackX + dx;
      this.targetTrackX = this.currentTrackX;
      this.applyTrackAndDepth();
    });

    const endDrag = (e: PointerEvent) => {
      if (this.dragStartX === null) return;
      const dx = e.clientX - this.dragStartX;
      this.dragStartX = null;
      if (dx < -48 && this.activeIndex < this.totalSlides - 1) {
        this.pauseAutoGlide();
        this.next();
      } else if (dx > 48 && this.activeIndex > 0) {
        this.pauseAutoGlide();
        this.prev();
      } else {
        this.computeTargetTrackX();
      }
      window.setTimeout(() => {
        this.dragMoved = false;
      }, 40);
    };

    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    this.root.addEventListener(
      'wheel',
      (e) => {
        if (!this.isOpen || this.wheelCooldown > 0) return;
        const mag = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        if (Math.abs(mag) < 22) return;
        this.wheelCooldown = 0.45;
        this.pauseAutoGlide();
        if (mag > 0) this.next();
        else this.prev();
      },
      { passive: true },
    );

    window.addEventListener('resize', () => {
      if (this.isOpen) {
        this.computeTargetTrackX();
        this.currentTrackX = this.targetTrackX;
        this.applyTrackAndDepth();
      }
    });
  }

  private pauseAutoGlide(): void {
    if (!this.autoGlide) return;
    this.autoGlide = false;
    this.autoBtn.textContent = 'auto-glide off';
    this.autoBtn.classList.add('is-off');
  }

  public open(): void {
    this.isOpen = true;
    this.autoGlide = true;
    this.autoBtn.textContent = 'auto-glide on';
    this.autoBtn.classList.remove('is-off');
    this.goTo(0, false);
    requestAnimationFrame(() => {
      this.computeTargetTrackX();
      this.currentTrackX = this.targetTrackX;
      this.applyTrackAndDepth();
    });
  }

  public close(): void {
    this.isOpen = false;
    this.videoEls.forEach((v) => v.pause());
  }

  public prev(): void {
    if (this.activeIndex > 0) this.goTo(this.activeIndex - 1, true);
  }

  public next(): void {
    if (this.activeIndex < this.totalSlides - 1) this.goTo(this.activeIndex + 1, true);
  }

  public goTo(index: number, animate = true): void {
    this.activeIndex = clamp(index, 0, this.totalSlides - 1);
    this.slideElapsed = 0;

    this.computeTargetTrackX();
    if (!animate) {
      this.currentTrackX = this.targetTrackX;
    }

    this.cardEls.forEach((el, idx) => {
      el.classList.toggle('is-active', idx === this.activeIndex);
    });

    this.videoEls.forEach((video, idx) => {
      if (idx === this.activeIndex && this.isOpen) {
        video.currentTime = 0;
        void video.play().catch(() => {});
      } else {
        video.pause();
        video.currentTime = 0;
      }
    });

    const isFinale = this.activeIndex === MEMORIES.length;
    this.root.classList.toggle('is-finale-active', isFinale);
    this.captionBarEl.classList.toggle('is-hidden', isFinale);

    if (!isFinale) {
      const mem = MEMORIES[this.activeIndex];
      this.captionBarEl.classList.remove('is-settled');
      this.tagEl.textContent = mem.tag;
      this.noteEl.textContent = mem.note;
      requestAnimationFrame(() => {
        this.captionBarEl.classList.add('is-settled');
      });
    }

    this.segmentBtns.forEach((btn, idx) => {
      btn.classList.toggle('is-active', idx === this.activeIndex);
      btn.setAttribute('aria-selected', String(idx === this.activeIndex));
    });

    this.prevBtn.disabled = this.activeIndex === 0;
    this.nextBtn.disabled = this.activeIndex === this.totalSlides - 1;

    this.applyTrackAndDepth();
  }

  private computeTargetTrackX(): void {
    const card = this.cardEls[this.activeIndex];
    const stageW = this.stageEl.clientWidth || window.innerWidth;
    if (!card) return;
    const cardCenter = card.offsetLeft + card.offsetWidth / 2;
    this.targetTrackX = stageW / 2 - cardCenter;
  }

  private applyTrackAndDepth(): void {
    this.trackEl.style.transform = `translate3d(${this.currentTrackX.toFixed(1)}px, 0, 0)`;

    const vw = this.stageEl.clientWidth || window.innerWidth;
    const cx = vw / 2;
    for (let i = 0; i < this.cardEls.length; i++) {
      const card = this.cardEls[i];
      const rect = card.getBoundingClientRect();
      const fc = rect.left + rect.width / 2;
      const off = fc - cx;
      const close = 1 - clamp(Math.abs(off) / (vw * 0.52));
      const scl = 0.82 + close * 0.18;
      const rot = clamp((off / vw + 1) / 2) * 2 - 1; // -1..1
      card.style.transform = `perspective(1400px) rotateY(${(-rot * 10).toFixed(2)}deg) scale(${scl.toFixed(3)})`;
      card.style.opacity = (0.36 + close * 0.64).toFixed(3);
      card.style.zIndex = String(100 + Math.round(close * 100));
    }
  }

  public update(dt: number): void {
    if (!this.isOpen) return;
    if (this.wheelCooldown > 0) {
      this.wheelCooldown = Math.max(0, this.wheelCooldown - dt);
    }

    if (this.dragStartX === null) {
      this.currentTrackX = approach(this.currentTrackX, this.targetTrackX, 9.5, dt);
    }
    this.applyTrackAndDepth();

    // Update Doomsday-style progress track
    const baseRatio = this.activeIndex / (this.totalSlides - 1);
    const stepSpan = 1 / (this.totalSlides - 1);

    if (this.activeIndex === MEMORIES.length) {
      this.progressFillEl.style.transform = 'scaleX(1)';
      return;
    }

    const mem = MEMORIES[this.activeIndex];
    let within = 0;
    if (mem.type === 'video') {
      const vid = this.videoEls.get(this.activeIndex);
      if (vid && vid.duration > 0) {
        within = clamp(vid.currentTime / vid.duration);
        if (this.autoGlide && !vid.paused && vid.currentTime >= vid.duration - 0.12) {
          this.next();
          return;
        }
      }
    } else {
      this.slideElapsed += dt;
      within = clamp(this.slideElapsed / PHOTO_GLIDE_SEC);
      if (this.autoGlide && this.slideElapsed >= PHOTO_GLIDE_SEC) {
        this.next();
        return;
      }
    }

    const totalProgress = clamp(baseRatio + (this.autoGlide ? within * stepSpan : 0));
    this.progressFillEl.style.transform = `scaleX(${Math.max(0.06, totalProgress).toFixed(4)})`;
  }
}
