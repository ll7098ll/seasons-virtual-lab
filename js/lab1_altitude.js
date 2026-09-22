/**
 * [실험 1] 태양 고도 측정기 가상 교구 (초고화질 & 부드러운 60fps 애니메이션)
 * - 목표값 부드러운 추종 (Smooth Lerp Physics)
 * - 각도기 자석 스냅 시 부드러운 글라이딩 모션
 * - 막대 길이 전환 시 부드러운 성장/수축 애니메이션
 * - 3D 블록 우드록, 아크릴 반원 각도기 글래스모피즘, 클린 뱃지
 */

class Lab1Altitude {
  constructor() {
    this.canvas = document.getElementById('canvas-lab1');
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    
    // Zoom lens canvas
    this.zoomCanvas = document.getElementById('canvas-lab1-zoom');
    this.zoomCtx = this.zoomCanvas ? this.zoomCanvas.getContext('2d') : null;

    // Simulation Physics State (Lerp targets for silky smooth motion)
    this.altitude = 53.0;
    this.targetAltitude = 53.0;
    
    this.stickHeight = 10.0;
    this.targetStickHeight = 10.0;

    this.isDraggingSun = false;
    this.isDraggingProtractor = false;

    this.protractorPos = { x: 0, y: 0 };
    this.targetProtractorX = 0;
    this.isProtractorSnapped = true;
    this.showHelperLines = true;
    this.zoomMode = 'scale';

    // Particle pulse for snap effect
    this.snapPulse = 0;

    this.initControls();
    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());
    this.setupInteractions();
    this.updateMetrics();

    // Start 60fps Smooth Physics Loop
    this.lastTime = performance.now();
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  animate(now) {
    const dt = Math.min(0.1, (now - this.lastTime) / 1000);
    this.lastTime = now;

    let needsRender = false;

    // 1. Smooth Altitude Lerp (부드러운 태양 각도 이동)
    if (Math.abs(this.targetAltitude - this.altitude) > 0.02) {
      this.altitude += (this.targetAltitude - this.altitude) * 0.14;
      needsRender = true;
    } else {
      this.altitude = this.targetAltitude;
    }

    // 2. Smooth Stick Height Lerp (막대 길이 변환 시 부드러운 신축)
    if (Math.abs(this.targetStickHeight - this.stickHeight) > 0.02) {
      this.stickHeight += (this.targetStickHeight - this.stickHeight) * 0.16;
      needsRender = true;
    } else {
      this.stickHeight = this.targetStickHeight;
    }

    // 3. Smooth Protractor Movement (각도기 스냅 시 착 감기는 글라이딩)
    if (!this.isDraggingProtractor) {
      if (this.isProtractorSnapped) {
        const layout = this.getLayout();
        this.targetProtractorX = layout.shadowEndX;
      }
      if (Math.abs(this.targetProtractorX - this.protractorPos.x) > 0.3) {
        this.protractorPos.x += (this.targetProtractorX - this.protractorPos.x) * 0.2;
        needsRender = true;
      } else {
        this.protractorPos.x = this.targetProtractorX;
      }
    }

    // 4. Snap Pulse animation
    if (this.snapPulse > 0.01) {
      this.snapPulse *= 0.92;
      needsRender = true;
    } else {
      this.snapPulse = 0;
    }

    if (needsRender || this.isDraggingSun || this.isDraggingProtractor) {
      this.updateMetrics();
      this.render();
    }

    requestAnimationFrame(this.animate);
  }

  initControls() {
    const slider = document.getElementById('lab1-alt-slider');
    const valText = document.getElementById('lab1-alt-val');
    const pillText = document.getElementById('lab1-slider-pill');
    if (slider) {
      slider.addEventListener('input', (e) => {
        this.targetAltitude = parseFloat(e.target.value);
        if (valText) valText.textContent = `${this.targetAltitude.toFixed(1)}°`;
        if (pillText) pillText.textContent = `${this.targetAltitude.toFixed(1)}°`;
      });
    }

    // Stick length buttons
    const stickBtns = document.querySelectorAll('.btn-stick-len');
    stickBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        stickBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.targetStickHeight = parseFloat(btn.dataset.len);
        if (typeof showToast === 'function') {
          showToast(`막대 길이를 ${this.targetStickHeight}cm로 변경합니다.`);
        }
      });
    });

    // Helper toggle
    const helperCheck = document.getElementById('lab1-helper-toggle');
    if (helperCheck) {
      helperCheck.addEventListener('change', (e) => {
        this.showHelperLines = e.target.checked;
        this.render();
      });
    }

    // Snap protractor button
    const snapBtn = document.getElementById('btn-snap-protractor');
    if (snapBtn) {
      snapBtn.addEventListener('click', () => {
        this.snapProtractorToShadow();
        this.snapPulse = 1.0; // trigger visual ripple
        if (typeof showToast === 'function') {
          showToast('각도기 중심을 그림자 끝에 부드럽게 맞추었습니다! ✓');
        }
      });
    }

    // Zoom lens mode toggle
    const toggleZoomMode = () => {
      this.zoomMode = this.zoomMode === 'scale' ? 'full' : 'scale';
      const badge = document.getElementById('lab1-zoom-mode-badge');
      const desc = document.getElementById('lab1-zoom-desc');
      if (badge) {
        badge.textContent = this.zoomMode === 'scale' ? '눈금 확대 2.5×' : '전체 각도기';
      }
      if (desc) {
        desc.textContent = this.zoomMode === 'scale' 
          ? '실이 통과하는 각도기 눈금 정밀 확대' 
          : '그림자 끝 각도기 전체 및 실 방향';
      }
      this.render();
    };

    const zoomContainer = document.getElementById('lab1-zoom-lens-container');
    if (zoomContainer) {
      zoomContainer.addEventListener('click', toggleZoomMode);
    }
    const zoomBtn = document.getElementById('btn-toggle-zoom-mode');
    if (zoomBtn) {
      zoomBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleZoomMode();
      });
    }
  }

  resizeCanvas() {
    if (!this.canvas || !this.canvas.parentElement) return;
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.canvas.width = rect.width;
    this.canvas.height = rect.height > 100 ? rect.height : 460;
    if (this.zoomCanvas) {
      this.zoomCanvas.width = 180;
      this.zoomCanvas.height = 180;
    }
    const layout = this.getLayout();
    this.protractorPos.y = layout.rulerY;
    this.targetProtractorX = layout.shadowEndX;
    this.protractorPos.x = layout.shadowEndX;
    this.render();
  }

  getShadowLength() {
    const rad = (this.altitude * Math.PI) / 180;
    return this.stickHeight / Math.tan(rad);
  }

  snapProtractorToShadow() {
    const layout = this.getLayout();
    this.targetProtractorX = layout.shadowEndX;
    this.protractorPos.y = layout.rulerY;
    this.isProtractorSnapped = true;
  }

  getLayout() {
    const w = this.canvas.width;
    const h = this.canvas.height;
    const groundY = h - 90;

    // Woodrock Board (입체 파란색 우드록 받침대)
    const boardW = Math.min(w * 0.88, 760);
    const boardX = (w - boardW) / 2;
    const boardY = groundY - 18;
    const boardH = 38;
    const boardDepth = 12;

    const pxPerCm = 16.5;
    const stickX = boardX + 90;
    const stickH_px = this.stickHeight * pxPerCm;
    const stickTopY = boardY - stickH_px;

    const rulerX = stickX;
    const rulerY = boardY;
    const rulerW = boardW - 120;
    const rulerH = 18;

    const shadowLen_cm = this.getShadowLength();
    const shadowLen_px = shadowLen_cm * pxPerCm;
    const shadowEndX = stickX + shadowLen_px;

    return {
      w, h, groundY,
      boardX, boardY, boardW, boardH, boardDepth,
      pxPerCm,
      stickX, stickTopY, stickH_px,
      rulerX, rulerY, rulerW, rulerH,
      shadowLen_cm, shadowLen_px, shadowEndX
    };
  }

  getSunPosition() {
    const layout = this.getLayout();
    const rad = (this.altitude * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);

    // 태양 코어(반지름 26)와 상단 뱃지(y - 46)가 화면 밖으로 잘리지 않도록 안전 여백 설정
    const minSunX = 52; // 좌측 최소 여백 (태양 및 뱃지 좌측 완전 보호)
    const minSunY = 58; // 상단 최소 여백 (태양 상단 뱃지 완전 보호)

    // 기본 거리
    let maxR = Math.min(this.canvas.width * 0.38, 280);

    // 1. 좌측 경계 보호: layout.stickX - r * cos >= minSunX
    if (cos > 0.001) {
      const limitByX = (layout.stickX - minSunX) / cos;
      if (limitByX > 75) {
        maxR = Math.min(maxR, limitByX);
      } else {
        maxR = Math.max(75, limitByX);
      }
    }

    // 2. 상단 경계 보호: layout.stickTopY - r * sin >= minSunY
    if (sin > 0.001) {
      const limitByY = (layout.stickTopY - minSunY) / sin;
      if (limitByY > 75) {
        maxR = Math.min(maxR, limitByY);
      } else {
        maxR = Math.max(75, limitByY);
      }
    }

    const r = Math.max(70, maxR);
    const sunX = layout.stickX - cos * r;
    const sunY = layout.stickTopY - sin * r;
    return { x: sunX, y: sunY };
  }

  updateMetrics() {
    const shadowLen = this.getShadowLength();
    const shadowEl = document.getElementById('lab1-shadow-val');
    const angleEl = document.getElementById('lab1-measured-val');
    const altValEl = document.getElementById('lab1-alt-val');
    const pillText = document.getElementById('lab1-slider-pill');
    const stickEl = document.getElementById('lab1-stick-display');
    const slider = document.getElementById('lab1-alt-slider');

    if (slider && !this.isDraggingSun && Math.abs(parseFloat(slider.value) - this.targetAltitude) > 0.4) {
      slider.value = this.targetAltitude;
    }
    if (shadowEl) shadowEl.textContent = `${shadowLen.toFixed(1)} cm`;
    if (angleEl) angleEl.textContent = `${this.altitude.toFixed(1)}°`;
    if (altValEl) altValEl.textContent = `${this.targetAltitude.toFixed(1)}°`;
    if (pillText) pillText.textContent = `${this.targetAltitude.toFixed(1)}°`;
    if (stickEl) stickEl.textContent = `${Math.round(this.targetStickHeight)} cm`;

    // Update Workbook reference table rows
    const rad = (this.altitude * Math.PI) / 180;
    [10, 5, 15].forEach(len => {
      const sLen = (len / Math.tan(rad)).toFixed(1);
      const altEl = document.getElementById(`wb1-disp-alt-${len}`);
      const sEl = document.getElementById(`wb1-disp-shadow-${len}`);
      const row = document.getElementById(`wb1-row-${len}`);
      if (altEl) altEl.textContent = `${this.altitude.toFixed(1)}°`;
      if (sEl) sEl.textContent = `${sLen} cm`;
      if (row) row.classList.toggle('selected', Math.round(this.targetStickHeight) === len);
    });
  }

  setupInteractions() {
    const getPos = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return { x: clientX - rect.left, y: clientY - rect.top };
    };

    const handlePointerDown = (e) => {
      const pos = getPos(e);
      const sun = this.getSunPosition();

      // Click Sun
      if (Math.hypot(pos.x - sun.x, pos.y - sun.y) < 48) {
        this.isDraggingSun = true;
        return;
      }

      // Click Protractor
      if (Math.hypot(pos.x - this.protractorPos.x, pos.y - this.protractorPos.y) < 85 && pos.y <= this.protractorPos.y + 10) {
        this.isDraggingProtractor = true;
        this.isProtractorSnapped = false;
        return;
      }
    };

    const handlePointerMove = (e) => {
      const pos = getPos(e);
      const layout = this.getLayout();

      if (this.isDraggingSun) {
        const dx = layout.stickX - pos.x;
        const dy = layout.stickTopY - pos.y;
        if (dx > 10 && dy > 10) {
          let deg = (Math.atan2(dy, dx) * 180) / Math.PI;
          deg = Math.max(15, Math.min(85, deg));
          this.targetAltitude = parseFloat(deg.toFixed(1));
          this.altitude = this.targetAltitude; // drag is immediate
        }
      } else if (this.isDraggingProtractor) {
        this.protractorPos.x = Math.max(layout.boardX, Math.min(layout.boardX + layout.boardW, pos.x));
        this.targetProtractorX = this.protractorPos.x;
        this.protractorPos.y = layout.rulerY;

        // Magnet snap check
        const dist = Math.abs(this.protractorPos.x - layout.shadowEndX);
        if (dist < 20) {
          this.snapProtractorToShadow();
          this.snapPulse = 1.0;
        } else {
          this.isProtractorSnapped = false;
        }
      }
    };

    const handlePointerUp = () => {
      this.isDraggingSun = false;
      this.isDraggingProtractor = false;
    };

    this.canvas.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('mousemove', handlePointerMove);
    window.addEventListener('mouseup', handlePointerUp);

    this.canvas.addEventListener('touchstart', handlePointerDown, { passive: true });
    window.addEventListener('touchmove', handlePointerMove, { passive: true });
    window.addEventListener('touchend', handlePointerUp);
  }

  render() {
    const ctx = this.ctx;
    const layout = this.getLayout();
    if (!ctx) return;

    ctx.clearRect(0, 0, layout.w, layout.h);

    // 1. Sky & Ground Background
    const skyGrad = ctx.createLinearGradient(0, 0, 0, layout.groundY);
    skyGrad.addColorStop(0, '#bae6fd');
    skyGrad.addColorStop(0.6, '#e0f2fe');
    skyGrad.addColorStop(1, '#f8fafc');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, layout.w, layout.groundY);

    // Clouds
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.beginPath();
    ctx.ellipse(layout.w * 0.75, layout.groundY * 0.35, 120, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(layout.w * 0.25, layout.groundY * 0.45, 90, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Ground
    const groundGrad = ctx.createLinearGradient(0, layout.groundY, 0, layout.h);
    groundGrad.addColorStop(0, '#cbd5e1');
    groundGrad.addColorStop(0.25, '#94a3b8');
    groundGrad.addColorStop(1, '#64748b');
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, layout.groundY, layout.w, layout.h - layout.groundY);

    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, layout.groundY);
    ctx.lineTo(layout.w, layout.groundY);
    ctx.stroke();

    // 2. 3D Woodrock Board (입체 베벨 & 그림자)
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
    ctx.beginPath();
    ctx.roundRect(layout.boardX + 4, layout.boardY + layout.boardH + 2, layout.boardW - 8, 8, 4);
    ctx.fill();

    const boardGrad = ctx.createLinearGradient(0, layout.boardY, 0, layout.boardY + layout.boardH);
    boardGrad.addColorStop(0, '#38bdf8');
    boardGrad.addColorStop(0.7, '#0284c7');
    boardGrad.addColorStop(1, '#0369a1');
    ctx.fillStyle = boardGrad;
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(layout.boardX, layout.boardY, layout.boardW, layout.boardH, 8);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(layout.boardX + 8, layout.boardY + 2);
    ctx.lineTo(layout.boardX + layout.boardW - 8, layout.boardY + 2);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('우드록 받침대', layout.boardX + 16, layout.boardY + layout.boardH - 12);
    ctx.restore();

    // 3. Ruler
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(layout.rulerX, layout.rulerY, layout.rulerW, layout.rulerH, 3);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    const maxCm = Math.floor(layout.rulerW / layout.pxPerCm);
    for (let cm = 0; cm <= maxCm; cm++) {
      const tx = layout.stickX + (cm * layout.pxPerCm);
      if (tx > layout.rulerX + layout.rulerW) break;
      const isMajor = cm % 5 === 0;
      const tickH = isMajor ? 11 : (cm % 1 === 0 ? 6 : 4);
      ctx.beginPath();
      ctx.moveTo(tx, layout.rulerY);
      ctx.lineTo(tx, layout.rulerY + tickH);
      ctx.strokeStyle = isMajor ? '#0f172a' : '#64748b';
      ctx.lineWidth = isMajor ? 1.2 : 0.8;
      ctx.stroke();

      if (isMajor) {
        ctx.fillText(`${cm}`, tx, layout.rulerY + layout.rulerH - 3);
      }
    }

    ctx.fillStyle = '#dc2626';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText('0 cm', layout.stickX, layout.rulerY - 6);
    ctx.restore();

    // 4. Shadow
    ctx.save();
    const shadowMidX = layout.stickX + layout.shadowLen_px / 2;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.2)';
    ctx.beginPath();
    ctx.ellipse(shadowMidX, layout.rulerY + layout.rulerH / 2, layout.shadowLen_px / 2 + 3, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(15, 23, 42, 0.7)';
    ctx.beginPath();
    ctx.ellipse(shadowMidX, layout.rulerY + layout.rulerH / 2, layout.shadowLen_px / 2, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Red Target Marker at Shadow End
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(layout.shadowEndX, layout.rulerY, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(layout.shadowEndX, layout.rulerY, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Snap Ripple Pulse Effect
    if (this.snapPulse > 0) {
      ctx.strokeStyle = `rgba(16, 185, 129, ${this.snapPulse})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(layout.shadowEndX, layout.rulerY, 7 + (1 - this.snapPulse) * 28, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // 5. 3D Cylindrical Stick
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(layout.stickX, layout.rulerY, 8, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    const stickGrad = ctx.createLinearGradient(layout.stickX - 5, 0, layout.stickX + 5, 0);
    stickGrad.addColorStop(0, '#eab308');
    stickGrad.addColorStop(0.3, '#fef08a');
    stickGrad.addColorStop(0.7, '#facc15');
    stickGrad.addColorStop(1, '#ca8a04');
    ctx.fillStyle = stickGrad;
    ctx.strokeStyle = '#a16207';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(layout.stickX - 5, layout.stickTopY, 10, layout.stickH_px, 2);
    ctx.fill();
    ctx.stroke();

    // Red Pin Head
    const pinGrad = ctx.createRadialGradient(layout.stickX - 2, layout.stickTopY - 2, 1, layout.stickX, layout.stickTopY, 6);
    pinGrad.addColorStop(0, '#f87171');
    pinGrad.addColorStop(0.5, '#dc2626');
    pinGrad.addColorStop(1, '#991b1b');
    ctx.fillStyle = pinGrad;
    ctx.beginPath();
    ctx.arc(layout.stickX, layout.stickTopY, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 6. Sun & Sunlight Ray
    const sun = this.getSunPosition();
    this.drawSun(ctx, sun.x, sun.y);

    ctx.save();
    const rayGrad = ctx.createLinearGradient(sun.x, sun.y, layout.shadowEndX, layout.rulerY);
    rayGrad.addColorStop(0, 'rgba(251, 191, 36, 0.65)');
    rayGrad.addColorStop(0.5, 'rgba(245, 158, 11, 0.45)');
    rayGrad.addColorStop(1, 'rgba(217, 119, 6, 0.25)');
    ctx.strokeStyle = rayGrad;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(sun.x, sun.y);
    ctx.lineTo(layout.stickX, layout.stickTopY);
    ctx.lineTo(layout.shadowEndX, layout.rulerY);
    ctx.stroke();
    ctx.restore();

    // 7. Orange String
    ctx.save();
    ctx.strokeStyle = '#ea580c';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(layout.stickX, layout.stickTopY);
    ctx.lineTo(this.protractorPos.x, this.protractorPos.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 8. Glassmorphic Protractor
    this.drawProtractor(ctx, this.protractorPos.x, this.protractorPos.y);

    // 9. Clean Angle Arc Badge
    if (this.showHelperLines && this.isProtractorSnapped) {
      ctx.save();
      const arcR = 64;
      const rad = (this.altitude * Math.PI) / 180;
      ctx.strokeStyle = '#e11d48';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(layout.shadowEndX, layout.rulerY, arcR, Math.PI, Math.PI + rad, false);
      ctx.stroke();

      const midRad = Math.PI + (rad / 2);
      const badgeX = layout.shadowEndX + Math.cos(midRad) * (arcR + 24);
      const badgeY = layout.rulerY + Math.sin(midRad) * (arcR + 24);

      ctx.fillStyle = 'rgba(225, 29, 72, 0.92)';
      ctx.beginPath();
      ctx.roundRect(badgeX - 38, badgeY - 12, 76, 24, 12);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${this.altitude.toFixed(1)}° 고도`, badgeX, badgeY);
      ctx.restore();
    }

    // 10. Magnifier Focus Ring
    if (this.isProtractorSnapped) {
      const r = 84;
      const rad = (this.altitude * Math.PI) / 180;
      const mx = layout.shadowEndX - Math.cos(rad) * r;
      const my = layout.rulerY - Math.sin(rad) * r;

      ctx.save();
      ctx.strokeStyle = '#2563eb';
      ctx.lineWidth = 2;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.arc(mx, my, 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    this.renderZoomLens();
  }

  drawSun(ctx, x, y) {
    ctx.save();
    const flare = ctx.createRadialGradient(x, y, 12, x, y, 64);
    flare.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
    flare.addColorStop(0.3, 'rgba(251, 191, 36, 0.55)');
    flare.addColorStop(0.7, 'rgba(245, 158, 11, 0.18)');
    flare.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = flare;
    ctx.beginPath();
    ctx.arc(x, y, 64, 0, Math.PI * 2);
    ctx.fill();

    const core = ctx.createRadialGradient(x - 4, y - 4, 3, x, y, 26);
    core.addColorStop(0, '#ffffff');
    core.addColorStop(0.3, '#fef08a');
    core.addColorStop(0.7, '#f59e0b');
    core.addColorStop(1, '#d97706');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
    ctx.beginPath();
    ctx.roundRect(x - 30, y - 46, 60, 20, 10);
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('☀️ 태양', x, y - 36);
    ctx.restore();
  }

  drawProtractor(ctx, centerX, centerY) {
    ctx.save();
    const r = 84;

    const glassGrad = ctx.createRadialGradient(centerX, centerY - 20, 10, centerX, centerY, r);
    if (this.isProtractorSnapped) {
      glassGrad.addColorStop(0, 'rgba(240, 249, 255, 0.92)');
      glassGrad.addColorStop(0.8, 'rgba(224, 242, 254, 0.85)');
      glassGrad.addColorStop(1, 'rgba(186, 230, 253, 0.78)');
    } else {
      glassGrad.addColorStop(0, 'rgba(254, 252, 232, 0.92)');
      glassGrad.addColorStop(0.8, 'rgba(254, 243, 199, 0.85)');
      glassGrad.addColorStop(1, 'rgba(253, 230, 138, 0.78)');
    }
    ctx.fillStyle = glassGrad;
    ctx.strokeStyle = this.isProtractorSnapped ? '#0284c7' : '#d97706';
    ctx.lineWidth = 2.5;

    ctx.beginPath();
    ctx.arc(centerX, centerY, r, Math.PI, 0, false);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(centerX, centerY, r - 3, Math.PI * 0.95, Math.PI * 0.05, false);
    ctx.stroke();

    ctx.fillStyle = this.isProtractorSnapped ? '#059669' : '#e11d48';
    ctx.beginPath();
    ctx.arc(centerX, centerY, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    for (let deg = 0; deg <= 180; deg += 5) {
      const rad = (deg * Math.PI) / 180;
      const isMajor = deg % 30 === 0;
      const isMid = deg % 10 === 0;
      const len = isMajor ? 12 : (isMid ? 8 : 4.5);

      const x1 = centerX - Math.cos(rad) * (r - len);
      const y1 = centerY - Math.sin(rad) * (r - len);
      const x2 = centerX - Math.cos(rad) * r;
      const y2 = centerY - Math.sin(rad) * r;

      ctx.strokeStyle = isMajor ? '#0f172a' : (isMid ? '#0369a1' : '#64748b');
      ctx.lineWidth = isMajor ? 1.5 : (isMid ? 1.0 : 0.6);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      if (isMajor && deg <= 90) {
        const textR = r - 21;
        const tx = centerX - Math.cos(rad) * textR;
        const ty = centerY - Math.sin(rad) * textR;
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${deg}°`, tx, ty);
      }
    }

    if (this.isProtractorSnapped) {
      ctx.fillStyle = 'rgba(5, 150, 105, 0.9)';
      ctx.beginPath();
      ctx.roundRect(centerX - 42, centerY - r - 22, 84, 18, 9);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 9px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('맞춤 완료 ✓', centerX, centerY - r - 13);
    } else {
      ctx.fillStyle = 'rgba(217, 119, 6, 0.9)';
      ctx.beginPath();
      ctx.roundRect(centerX - 50, centerY - r - 22, 100, 18, 9);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 9px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('그림자 끝으로 이동 ⇥', centerX, centerY - r - 13);
    }
    ctx.restore();
  }

  renderZoomLens() {
    if (!this.zoomCtx || !this.zoomCanvas) return;
    const zCtx = this.zoomCtx;
    const zw = this.zoomCanvas.width;
    const zh = this.zoomCanvas.height;
    zCtx.clearRect(0, 0, zw, zh);

    const rad = (this.altitude * Math.PI) / 180;
    const r = 84;
    const arcX = this.protractorPos.x - Math.cos(rad) * r;
    const arcY = this.protractorPos.y - Math.sin(rad) * r;

    zCtx.save();
    zCtx.beginPath();
    zCtx.arc(zw / 2, zh / 2, zw / 2 - 2, 0, Math.PI * 2);
    zCtx.clip();

    zCtx.fillStyle = '#f8fafc';
    zCtx.fillRect(0, 0, zw, zh);

    const scale = 2.6;
    zCtx.translate(zw / 2, zh / 2);
    zCtx.scale(scale, scale);
    zCtx.translate(-arcX, -arcY);

    this.drawProtractor(zCtx, this.protractorPos.x, this.protractorPos.y);

    const layout = this.getLayout();
    zCtx.strokeStyle = '#ea580c';
    zCtx.lineWidth = 2.2;
    zCtx.beginPath();
    zCtx.moveTo(layout.stickX, layout.stickTopY);
    zCtx.lineTo(this.protractorPos.x, this.protractorPos.y);
    zCtx.stroke();
    zCtx.restore();

    zCtx.save();
    zCtx.strokeStyle = 'rgba(239, 68, 68, 0.8)';
    zCtx.lineWidth = 1.2;
    zCtx.setLineDash([2, 2]);
    zCtx.beginPath();
    zCtx.moveTo(zw / 2, 8);
    zCtx.lineTo(zw / 2, zh - 8);
    zCtx.moveTo(8, zh / 2);
    zCtx.lineTo(zw - 8, zh / 2);
    zCtx.stroke();
    zCtx.setLineDash([]);
    zCtx.restore();
  }
}
