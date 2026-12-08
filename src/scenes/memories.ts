import { MEMORIES, MEMORY_FINALE } from '../config';
import { clamp } from '../math';

export interface MemoryCallbacks {
  onReplay: () => void;
  onTulip: () => void;
  onCelebration: () => void;
}

const PHOTO_GLIDE_SEC = 6.5;

export class MemoryReelController {
  private root: HTMLElement;
  private track: HTMLElement;
  private eyebrowEl: HTMLElement;
  private hairlineEl: HTMLElement;
  private messageEl: HTMLElement;
  private prevBtn: HTMLButtonElement;
  private nextBtn: HTMLButtonElement;
  private autoBtn: HTMLButtonElement;
  private stripTrack: HTMLElement;
  private aperture: HTMLElement;

  private slideEls: HTMLElement[] = [];
  private videoEls = new Map<number, HTMLVideoElement>();
  private stripItems: HTMLElement[] = [];
  private stripProgressEls: HTMLElement[] = [];

  private activeIndex = 0;
  private totalSlides = MEMORIES.length + 1; // 8 memories + 1 finale card
  private isOpen = false;
  private autoGlide = true;
  private slideElapsed = 0;
  private dragStartX: number | null = null;
  private dragDeltaX = 0;
  private wheelCooldown = 0;
  private callbacks: MemoryCallbacks;

  constructor(root: HTMLElement, callbacks: MemoryCallbacks) {
    this.root = root;
    this.callbacks = callbacks;

    this.aperture = root.querySelector('.memory-aperture')!;
    this.track = root.querySelector('.memory-track')!;
    this.eyebrowEl = root.querySelector('.memory-eyebrow')!;
    this.hairlineEl = root.querySelector('.memory-hairline')!;
    this.messageEl = root.querySelector('.memory-message')!;
    this.prevBtn = root.querySelector('#memory-prev') as HTMLButtonElement;
    this.nextBtn = root.querySelector('#memory-next') as HTMLButtonElement;
    this.autoBtn = root.querySelector('#memory-auto') as HTMLButtonElement;
    this.stripTrack = root.querySelector('.filmstrip-track')!;

    this.buildSlides();
    this.buildFilmstrip();
    this.bindEvents();
    this.goTo(0, false);
  }

  private buildSlides(): void {
    this.track.innerHTML = '';
    this.slideEls = [];
    this.videoEls.clear();

    MEMORIES.forEach((item, idx) => {
      const slide = document.createElement('div');
      slide.className = 'memory-slide';
      slide.dataset.index = String(idx);

      if (item.type === 'image') {
        const img = document.createElement('img');
        img.src = item.src;
        img.alt = item.label;
        img.loading = idx <= 2 ? 'eager' : 'lazy';
        img.decoding = 'async';
        img.style.objectPosition = item.objectPosition || 'center 20%';
        slide.appendChild(img);
      } else {
        const video = document.createElement('video');
        video.src = item.src;
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.preload = 'metadata';
        video.style.objectPosition = item.objectPosition || 'center 22%';
        slide.appendChild(video);
        this.videoEls.set(idx, video);

        // Minimal corner hairline unmute / pause controls
        const controls = document.createElement('div');
        controls.className = 'video-hairline-controls';

        const muteBtn = document.createElement('button');
        muteBtn.type = 'button';
        muteBtn.className = 'video-micro-btn';
        muteBtn.textContent = 'unmute';
        muteBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          video.muted = !video.muted;
          muteBtn.textContent = video.muted ? 'unmute' : 'muted';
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
        slide.appendChild(controls);
      }

      const vignette = document.createElement('div');
      vignette.className = 'memory-vignette';
      vignette.setAttribute('aria-hidden', 'true');
      slide.appendChild(vignette);

      this.track.appendChild(slide);
      this.slideEls.push(slide);
    });

    // Slide 09: Intimate Birthday Finale Card
    const finale = document.createElement('div');
    finale.className = 'memory-slide memory-finale-slide';
    finale.innerHTML = `
      <div class="finale-ornament" aria-hidden="true">
        <span class="finale-mini-tulip"></span>
      </div>
      <h2 class="gold-foil finale-headline" data-text="${MEMORY_FINALE.headline}">${MEMORY_FINALE.headline}</h2>
      <p class="ivory-italic finale-note">${MEMORY_FINALE.note}</p>
      <div class="finale-links">
        <button type="button" class="finale-link" data-finale-action="replay">Replay from the candles (R)</button>
        <span aria-hidden="true">&middot;</span>
        <button type="button" class="finale-link" data-finale-action="tulip">Back to your tulip (T)</button>
        <span aria-hidden="true">&middot;</span>
        <button type="button" class="finale-link" data-finale-action="celebration">Back to fireworks (B)</button>
      </div>
    `;
    finale.querySelectorAll('[data-finale-action]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const act = (btn as HTMLElement).dataset.finaleAction;
        if (act === 'replay') this.callbacks.onReplay();
        else if (act === 'tulip') this.callbacks.onTulip();
        else if (act === 'celebration') this.callbacks.onCelebration();
      });
    });

    this.track.appendChild(finale);
    this.slideEls.push(finale);
  }

  private buildFilmstrip(): void {
    this.stripTrack.innerHTML = '';
    this.stripItems = [];
    this.stripProgressEls = [];

    MEMORIES.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filmstrip-frame';
      btn.setAttribute('aria-label', `View memory ${idx + 1}: ${item.label}`);

      const progress = document.createElement('span');
      progress.className = 'filmstrip-progress';
      btn.appendChild(progress);

      if (item.type === 'image') {
        const img = document.createElement('img');
        img.src = item.src;
        img.alt = '';
        img.loading = 'lazy';
        img.style.objectPosition = item.objectPosition || 'center 20%';
        btn.appendChild(img);
      } else {
        const video = document.createElement('video');
        video.src = item.src;
        video.muted = true;
        video.playsInline = true;
        video.preload = 'metadata';
        video.style.objectPosition = item.objectPosition || 'center 22%';
        btn.appendChild(video);

        const dot = document.createElement('span');
        dot.className = 'filmstrip-play-dot';
        dot.setAttribute('aria-hidden', 'true');
        btn.appendChild(dot);
      }

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.pauseAutoGlide();
        this.goTo(idx, true);
      });

      this.stripTrack.appendChild(btn);
      this.stripItems.push(btn);
      this.stripProgressEls.push(progress);
    });

    // Finale 9th frame on strip
    const finaleBtn = document.createElement('button');
    finaleBtn.type = 'button';
    finaleBtn.className = 'filmstrip-frame filmstrip-finale-frame';
    finaleBtn.setAttribute('aria-label', 'View birthday closing note');
    const finaleProg = document.createElement('span');
    finaleProg.className = 'filmstrip-progress';
    const star = document.createElement('span');
    star.className = 'filmstrip-star';
    finaleBtn.append(finaleProg, star);
    finaleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.pauseAutoGlide();
      this.goTo(MEMORIES.length, true);
    });
    this.stripTrack.appendChild(finaleBtn);
    this.stripItems.push(finaleBtn);
    this.stripProgressEls.push(finaleProg);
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

    // Pointer drag / touch swipe on aperture
    this.aperture.addEventListener('pointerdown', (e) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('button')) return;
      this.dragStartX = e.clientX;
      this.dragDeltaX = 0;
      this.track.classList.add('is-dragging');
    });

    window.addEventListener('pointermove', (e) => {
      if (this.dragStartX === null || !this.isOpen) return;
      this.dragDeltaX = e.clientX - this.dragStartX;
      const offsetPx = -this.activeIndex * this.aperture.clientWidth + this.dragDeltaX;
      this.track.style.transform = `translate3d(${offsetPx.toFixed(1)}px, 0, 0)`;
    });

    const finishDrag = () => {
      if (this.dragStartX === null) return;
      const threshold = Math.min(72, this.aperture.clientWidth * 0.18);
      this.track.classList.remove('is-dragging');
      if (this.dragDeltaX < -threshold && this.activeIndex < this.totalSlides - 1) {
        this.pauseAutoGlide();
        this.next();
      } else if (this.dragDeltaX > threshold && this.activeIndex > 0) {
        this.pauseAutoGlide();
        this.prev();
      } else {
        this.applyTrackPosition();
      }
      this.dragStartX = null;
      this.dragDeltaX = 0;
    };

    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);

    // Subtle scroll-wheel stepping
    this.root.addEventListener(
      'wheel',
      (e) => {
        if (!this.isOpen || this.wheelCooldown > 0) return;
        const mag = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        if (Math.abs(mag) < 24) return;
        this.wheelCooldown = 0.55;
        this.pauseAutoGlide();
        if (mag > 0) this.next();
        else this.prev();
      },
      { passive: true },
    );

    window.addEventListener('resize', () => {
      if (this.isOpen) {
        this.applyTrackPosition();
        this.centerFilmstrip();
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
      this.applyTrackPosition();
      this.centerFilmstrip();
    });
  }

  public close(): void {
    this.isOpen = false;
    this.pauseAllVideos();
  }

  public prev(): void {
    if (this.activeIndex > 0) {
      this.goTo(this.activeIndex - 1, true);
    }
  }

  public next(): void {
    if (this.activeIndex < this.totalSlides - 1) {
      this.goTo(this.activeIndex + 1, true);
    }
  }

  public goTo(index: number, animate = true): void {
    this.activeIndex = clamp(index, 0, this.totalSlides - 1);
    this.slideElapsed = 0;

    if (!animate) {
      this.track.classList.add('is-dragging');
      this.applyTrackPosition();
      requestAnimationFrame(() => this.track.classList.remove('is-dragging'));
    } else {
      this.applyTrackPosition();
    }

    // Update active slide classes & video playback
    this.slideEls.forEach((el, idx) => {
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

    // Update editorial text block (hidden cleanly on Slide 09 Finale where card carries its own copy)
    const isFinale = this.activeIndex === MEMORIES.length;
    this.root.classList.toggle('is-finale-active', isFinale);

    if (!isFinale) {
      const mem = MEMORIES[this.activeIndex];
      this.eyebrowEl.textContent = mem.label;
      this.messageEl.textContent = mem.message;
      this.hairlineEl.classList.remove('is-drawn');
      this.messageEl.classList.remove('is-revealed');
      requestAnimationFrame(() => {
        this.hairlineEl.classList.add('is-drawn');
        this.messageEl.classList.add('is-revealed');
      });
    }

    this.prevBtn.disabled = this.activeIndex === 0;
    this.nextBtn.disabled = this.activeIndex === this.totalSlides - 1;

    this.stripItems.forEach((item, idx) => {
      item.classList.toggle('is-active', idx === this.activeIndex);
      if (idx !== this.activeIndex) {
        this.stripProgressEls[idx].style.transform = 'scaleX(0)';
      }
    });
    this.centerFilmstrip();
  }

  private pauseAllVideos(): void {
    this.videoEls.forEach((video) => {
      video.pause();
    });
  }

  private applyTrackPosition(): void {
    const w = this.aperture.clientWidth || 420;
    this.track.style.transform = `translate3d(${(-this.activeIndex * w).toFixed(1)}px, 0, 0)`;
  }

  private centerFilmstrip(): void {
    const item = this.stripItems[this.activeIndex];
    const parent = this.stripTrack.parentElement;
    if (!item || !parent) return;
    const parentCenter = parent.clientWidth / 2;
    const itemCenter = item.offsetLeft + item.offsetWidth / 2;
    const shift = parentCenter - itemCenter;
    this.stripTrack.style.transform = `translate3d(${shift.toFixed(1)}px, 0, 0)`;
  }

  public update(dt: number): void {
    if (!this.isOpen) return;
    if (this.wheelCooldown > 0) {
      this.wheelCooldown = Math.max(0, this.wheelCooldown - dt);
    }

    const isFinale = this.activeIndex === MEMORIES.length;
    if (isFinale) return;

    const currentMem = MEMORIES[this.activeIndex];
    const progressEl = this.stripProgressEls[this.activeIndex];

    if (currentMem.type === 'video') {
      const vid = this.videoEls.get(this.activeIndex);
      if (vid && vid.duration > 0) {
        const p = clamp(vid.currentTime / vid.duration);
        progressEl.style.transform = `scaleX(${p.toFixed(3)})`;
        if (this.autoGlide && !vid.paused && vid.currentTime >= vid.duration - 0.12) {
          this.next();
        }
      }
    } else {
      this.slideElapsed += dt;
      const p = clamp(this.slideElapsed / PHOTO_GLIDE_SEC);
      progressEl.style.transform = `scaleX(${(this.autoGlide ? p : 1).toFixed(3)})`;
      if (this.autoGlide && this.slideElapsed >= PHOTO_GLIDE_SEC) {
        this.next();
      }
    }
  }
}
