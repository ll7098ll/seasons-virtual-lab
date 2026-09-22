/**
 * [실험 4] 태양 고도와 태양 에너지양의 관계
 * - 3가지 시점 모드 완벽 지원:
 *   1) 🔲 동시 분할 뷰 (Dual View): 측면 각도와 위에서 본 모눈종이 빛 면적 동시 비교
 *   2) 👀 측면 시점 (Side View): 손전등 각도, 볼류메트릭 빔, 지표면 핫스팟 관측 (미니 탑뷰 PIP 포함)
 *   3) 📐 상단 시점 (Top View): 모눈종이 위 빛의 투영 타원 형태, 모눈 격자 칸 수(12~48칸), 그림자 길이(2.7~21.4cm), 스마트폰 조도 측정
 * - 부드러운 60fps Lerp 애니메이션 및 조도 카운팅
 */

class Lab4SolarEnergy {
  constructor() {
    this.canvas = document.getElementById('canvas-lab4');
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');

    // Smooth Physics State
    this.angle = 75.0;
    this.targetAngle = 75.0;
    this.displayedLux = 1780;
    this.targetLux = 1780;

    this.stickHeight = 10.0;
    this.isDraggingTorch = false;
    this.dragStartPos = null;

    // View Modes: 'dual' (default), 'side', 'top'
    this.viewMode = 'dual';
    this.pipRect = { x: 0, y: 0, w: 0, h: 0 };

    // Dust particles floating in volumetric light
    this.particles = [];
    for (let i = 0; i < 28; i++) {
      this.particles.push({
        xRel: Math.random(),
        yRel: Math.random(),
        speed: 0.15 + Math.random() * 0.25,
        size: 1 + Math.random() * 2,
        alpha: 0.2 + Math.random() * 0.5
      });
    }

    this.initControls();
    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());
    this.setupInteractions();
    this.updateMetrics();

    // 60fps Smooth Animation Loop
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  animate() {
    let needsRender = false;

    // Smooth Angle Lerp (부드러운 손전등 각도 회전)
    if (Math.abs(this.targetAngle - this.angle) > 0.05) {
      this.angle += (this.targetAngle - this.angle) * 0.14;
      needsRender = true;
    } else {
      this.angle = this.targetAngle;
    }

    // Smooth Lux Counting (부드러운 조도 수치 증감)
    if (Math.abs(this.targetLux - this.displayedLux) > 2) {
      this.displayedLux += (this.targetLux - this.displayedLux) * 0.16;
      needsRender = true;
    } else {
      this.displayedLux = this.targetLux;
    }

    // Update Dust Particles
    this.particles.forEach(p => {
      p.yRel += p.speed * 0.006;
      if (p.yRel > 1) p.yRel = 0;
    });

    this.updateMetrics();
    this.render();

    requestAnimationFrame(this.animate);
  }

  initControls() {
    const slider = document.getElementById('lab4-angle-slider');
    const valText = document.getElementById('lab4-angle-val');
    if (slider) {
      slider.addEventListener('input', (e) => {
        this.targetAngle = parseFloat(e.target.value);
        if (valText) valText.textContent = `${Math.round(this.targetAngle)}°`;
        this.syncPresets(this.targetAngle);
      });
    }

    const btnSummer = document.getElementById('btn-preset-summer');
    const btnWinter = document.getElementById('btn-preset-winter');
    const btnMid = document.getElementById('btn-preset-mid');

    if (btnSummer) {
      btnSummer.addEventListener('click', () => {
        this.setAngle(75);
      });
    }
    if (btnWinter) {
      btnWinter.addEventListener('click', () => {
        this.setAngle(25);
      });
    }
    if (btnMid) {
      btnMid.addEventListener('click', () => {
        this.setAngle(50);
      });
    }

    // View Mode Toggle Buttons
    const btnDual = document.getElementById('btn-lab4-view-dual');
    const btnSide = document.getElementById('btn-lab4-view-side');
    const btnTop = document.getElementById('btn-lab4-view-top');

    if (btnDual) btnDual.addEventListener('click', () => this.setViewMode('dual'));
    if (btnSide) btnSide.addEventListener('click', () => this.setViewMode('side'));
    if (btnTop) btnTop.addEventListener('click', () => this.setViewMode('top'));

    // Mouse wheel support for fine-tuning angle
    if (this.canvas) {
      this.canvas.addEventListener('wheel', (e) => {
        e.preventDefault();
        const delta = e.deltaY > 0 ? -2 : 2;
        const newAngle = Math.max(20, Math.min(88, this.targetAngle + delta));
        this.setAngle(newAngle);
      }, { passive: false });
    }
  }

  setViewMode(mode) {
    if (this.viewMode === mode) return;
    this.viewMode = mode;

    const btnDual = document.getElementById('btn-lab4-view-dual');
    const btnSide = document.getElementById('btn-lab4-view-side');
    const btnTop = document.getElementById('btn-lab4-view-top');

    if (btnDual) btnDual.classList.toggle('active', mode === 'dual');
    if (btnSide) btnSide.classList.toggle('active', mode === 'side');
    if (btnTop) btnTop.classList.toggle('active', mode === 'top');

    // Update floating tip message
    const tipContainer = document.querySelector('#panel-lab4 .canvas-floating-tip');
    if (tipContainer) {
      if (mode === 'dual') {
        tipContainer.innerHTML = '<span>💡 <strong>동시 분할 뷰</strong>: 손전등을 조절하면 측면 각도와 위에서 본 모눈종이 빛 면적이 함께 변합니다!</span>';
      } else if (mode === 'top') {
        tipContainer.innerHTML = '<span>💡 <strong>위에서 보기 (탑뷰)</strong>: 각도가 클수록 빛이 좁고 둥글게 모이고, 작을수록 길쭉하게 퍼집니다!</span>';
      } else {
        tipContainer.innerHTML = '<span>💡 <strong>측면 시점</strong>: 손전등을 직접 마우스/터치로 잡고 위아래로 회전시켜 보세요! (우측 상단 미니뷰 클릭 시 탑뷰 전환)</span>';
      }
    }

    this.render();
  }

  syncPresets(deg) {
    const rounded = Math.round(deg);
    const btnSummer = document.getElementById('btn-preset-summer');
    const btnWinter = document.getElementById('btn-preset-winter');
    const btnMid = document.getElementById('btn-preset-mid');
    if (btnSummer) btnSummer.classList.toggle('active', rounded >= 70);
    if (btnMid) btnMid.classList.toggle('active', rounded >= 45 && rounded <= 55);
    if (btnWinter) btnWinter.classList.toggle('active', rounded <= 30);
  }

  setAngle(deg) {
    this.targetAngle = deg;
    const slider = document.getElementById('lab4-angle-slider');
    const valText = document.getElementById('lab4-angle-val');
    if (slider) slider.value = deg;
    if (valText) valText.textContent = `${Math.round(deg)}°`;
    this.syncPresets(deg);
  }

  resizeCanvas() {
    if (!this.canvas || !this.canvas.parentElement) return;
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.canvas.width = rect.width;
    this.canvas.height = rect.height > 100 ? rect.height : 460;
    this.render();
  }

  calculateValues(angleDeg) {
    const rad = (angleDeg * Math.PI) / 180;
    const shadowLen = this.stickHeight / Math.tan(rad);

    const sin25 = Math.sin((25 * Math.PI) / 180);
    const sin75 = Math.sin((75 * Math.PI) / 180);
    const sinRatio = (Math.sin(rad) - sin25) / (sin75 - sin25);
    const lux = Math.max(350, Math.min(1950, Math.round(520 + (1780 - 520) * sinRatio)));

    const tan25 = Math.tan((25 * Math.PI) / 180);
    const tan75 = Math.tan((75 * Math.PI) / 180);
    const tanRatio = (1 / Math.tan(rad) - 1 / tan75) / (1 / tan25 - 1 / tan75);
    const gridCells = Math.max(10, Math.min(48, Math.round(12 + (38 - 12) * Math.max(0, tanRatio))));

    return { shadowLen, lux, gridCells };
  }

  updateMetrics() {
    const targetValues = this.calculateValues(this.targetAngle);
    this.targetLux = targetValues.lux;

    const currentValues = this.calculateValues(this.angle);

    const luxPhone = document.getElementById('phone-lux-num');
    if (luxPhone) luxPhone.textContent = Math.round(this.displayedLux).toLocaleString();

    const shadowEl = document.getElementById('lab4-shadow-val');
    const luxEl = document.getElementById('lab4-lux-val');
    const gridEl = document.getElementById('lab4-grid-val');

    if (shadowEl) shadowEl.textContent = `${currentValues.shadowLen.toFixed(1)} cm`;
    if (luxEl) luxEl.textContent = `${Math.round(this.displayedLux).toLocaleString()} L`;
    if (gridEl) gridEl.textContent = `약 ${currentValues.gridCells}칸`;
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

      // Check PIP click in side view
      if (this.viewMode === 'side' && this.pipRect.w > 0) {
        if (pos.x >= this.pipRect.x && pos.x <= this.pipRect.x + this.pipRect.w &&
            pos.y >= this.pipRect.y && pos.y <= this.pipRect.y + this.pipRect.h) {
          this.setViewMode('top');
          return;
        }
      }

      // Check torch interaction based on view mode
      if (this.viewMode === 'side' || this.viewMode === 'dual') {
        const isDual = this.viewMode === 'dual';
        const sideW = isDual ? this.canvas.width * 0.5 : this.canvas.width;
        const torch = this.getSideTorchPosition(0, 0, sideW, this.canvas.height, isDual);
        const dist = Math.hypot(pos.x - torch.x, pos.y - torch.y);
        if (dist < 70) {
          this.isDraggingTorch = true;
          this.dragStartPos = pos;
        }
      } else if (this.viewMode === 'top') {
        // Top view: drag on left torch handle or angle slider zone
        const w = this.canvas.width;
        const h = this.canvas.height;
        const torchX = w * 0.08;
        const torchY = h * 0.5;
        const dist = Math.hypot(pos.x - torchX, pos.y - torchY);
        if (dist < 80 || pos.x < w * 0.18) {
          this.isDraggingTorch = true;
          this.dragStartPos = pos;
        }
      }
    };

    const handlePointerMove = (e) => {
      if (!this.isDraggingTorch) return;
      const pos = getPos(e);

      if (this.viewMode === 'side' || this.viewMode === 'dual') {
        const isDual = this.viewMode === 'dual';
        const sideW = isDual ? this.canvas.width * 0.5 : this.canvas.width;
        const target = this.getSideTargetPosition(0, 0, sideW, this.canvas.height, isDual);

        const dx = target.x - pos.x;
        const dy = target.y - pos.y;
        if (dx > 20 && dy > 10) {
          let deg = (Math.atan2(dy, dx) * 180) / Math.PI;
          deg = Math.max(20, Math.min(88, deg));
          this.targetAngle = deg;
          this.angle = deg;
          this.setAngle(deg);
        }
      } else if (this.viewMode === 'top') {
        // In top view, dragging vertically modifies angle
        if (this.dragStartPos) {
          const dy = this.dragStartPos.y - pos.y;
          const newDeg = Math.max(20, Math.min(88, this.targetAngle + dy * 0.25));
          this.targetAngle = newDeg;
          this.angle = newDeg;
          this.setAngle(newDeg);
          this.dragStartPos = pos;
        }
      }
    };

    const handlePointerUp = () => {
      this.isDraggingTorch = false;
      this.dragStartPos = null;
    };

    this.canvas.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('mousemove', handlePointerMove);
    window.addEventListener('mouseup', handlePointerUp);

    this.canvas.addEventListener('touchstart', handlePointerDown, { passive: true });
    window.addEventListener('touchmove', handlePointerMove, { passive: true });
    window.addEventListener('touchend', handlePointerUp);
  }

  getSideTargetPosition(ox, oy, w, h, isDual) {
    return {
      x: ox + w * (isDual ? 0.68 : 0.62),
      y: oy + h - (isDual ? 85 : 110)
    };
  }

  getSideTorchPosition(ox, oy, w, h, isDual) {
    const target = this.getSideTargetPosition(ox, oy, w, h, isDual);
    const rad = (this.angle * Math.PI) / 180;
    const r = Math.min(w * 0.44, isDual ? 210 : 300);
    const x = target.x - Math.cos(rad) * r;
    const y = target.y - Math.sin(rad) * r;
    return { x, y };
  }

  render() {
    const ctx = this.ctx;
    if (!ctx) return;
    const w = this.canvas.width;
    const h = this.canvas.height;

    ctx.clearRect(0, 0, w, h);

    if (this.viewMode === 'dual') {
      this.renderDualView(ctx, w, h);
    } else if (this.viewMode === 'top') {
      this.renderTopView(ctx, 0, 0, w, h, false, false);
    } else {
      this.renderSideView(ctx, 0, 0, w, h, false);
      this.renderMiniPip(ctx, w, h);
    }
  }

  // ===================================================================
  // Dual Split View: Left Side View + Right Top View
  // ===================================================================
  renderDualView(ctx, w, h) {
    const halfW = w * 0.5;

    // 1. Left: Side View
    this.renderSideView(ctx, 0, 0, halfW, h, true);

    // 2. Right: Top View
    this.renderTopView(ctx, halfW, 0, halfW, h, false, true);

    // 3. Central Neon Divider Line
    ctx.save();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(halfW, 0);
    ctx.lineTo(halfW, h);
    ctx.stroke();

    // Center divider glow
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(halfW, 0);
    ctx.lineTo(halfW, h);
    ctx.stroke();

    // Dual Mode Compare Badge in Center Top
    const badgeW = 140;
    const badgeH = 22;
    const badgeX = halfW - badgeW / 2;
    const badgeY = 8;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 11);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('⚡ 측면 & 상단 동시 비교', halfW, badgeY + badgeH / 2);
    ctx.restore();
  }

  // ===================================================================
  // Side View: Volumetric Spotlight + 3D Torch + Ground Mockup
  // ===================================================================
  renderSideView(ctx, ox, oy, w, h, isDual) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(ox, oy, w, h);
    ctx.clip();

    const target = this.getSideTargetPosition(ox, oy, w, h, isDual);
    const groundY = target.y;

    // Dark Room Background
    const darkGrad = ctx.createLinearGradient(ox, oy, ox, groundY);
    darkGrad.addColorStop(0, '#060a12');
    darkGrad.addColorStop(1, '#0f172a');
    ctx.fillStyle = darkGrad;
    ctx.fillRect(ox, oy, w, groundY - oy);

    // Table Surface
    const tableGrad = ctx.createLinearGradient(ox, groundY, ox, oy + h);
    tableGrad.addColorStop(0, '#1e293b');
    tableGrad.addColorStop(0.15, '#0f172a');
    tableGrad.addColorStop(1, '#020617');
    ctx.fillStyle = tableGrad;
    ctx.fillRect(ox, groundY, w, oy + h - groundY);

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ox, groundY);
    ctx.lineTo(ox + w, groundY);
    ctx.stroke();

    const rad = (this.angle * Math.PI) / 180;

    // Grid Sheet (모눈종이 측면)
    const gridW = Math.min(w * 0.72, isDual ? 290 : 380);
    const gridH = isDual ? 36 : 46;
    const gridX = target.x - gridW * 0.45;
    const gridY = groundY - (isDual ? 8 : 10);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.fillRect(gridX + 4, gridY + gridH, gridW - 4, 5);

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(gridX, gridY, gridW, gridH);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    ctx.strokeRect(gridX, gridY, gridW, gridH);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = 0.8;
    const cellSize = isDual ? 11 : 14;
    for (let gx = gridX; gx <= gridX + gridW; gx += cellSize) {
      ctx.beginPath();
      ctx.moveTo(gx, gridY);
      ctx.lineTo(gx, gridY + gridH);
      ctx.stroke();
    }
    for (let gy = gridY; gy <= gridY + gridH; gy += cellSize) {
      ctx.beginPath();
      ctx.moveTo(gridX, gy);
      ctx.lineTo(gridX + gridW, gy);
      ctx.stroke();
    }

    // Smartphone Mockup (측면)
    const phoneW = isDual ? 110 : 140;
    const phoneH = isDual ? 18 : 22;
    const phoneX = target.x;
    const phoneY = groundY - (isDual ? 5 : 6);

    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(phoneX - phoneW / 2, phoneY, phoneW, phoneH, 5);
    ctx.fill();
    ctx.stroke();

    // Sensor Indicator
    const sensorX = phoneX + (isDual ? 28 : 36);
    const sensorY = phoneY + phoneH / 2;
    const luxRatio = (this.displayedLux - 520) / (1780 - 520);

    ctx.fillStyle = `rgba(56, 189, 248, ${0.4 + luxRatio * 0.6})`;
    ctx.beginPath();
    ctx.arc(sensorX, sensorY, (isDual ? 4 : 6) + luxRatio * 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(sensorX, sensorY, isDual ? 3 : 4, 0, Math.PI * 2);
    ctx.fill();

    // Suction Stick & Real-time Shadow
    const stickX = phoneX + (isDual ? 6 : 8);
    const pxPerCm = isDual ? 6.5 : 8.5;
    const stickH_px = this.stickHeight * pxPerCm;
    const stickTopY = phoneY - stickH_px;
    const shadowLen_px = (this.stickHeight / Math.tan(rad)) * pxPerCm;
    const shadowEndX = stickX + shadowLen_px;

    // Stick shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.beginPath();
    ctx.ellipse((stickX + shadowEndX) / 2, phoneY + 2, shadowLen_px / 2, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Stick Body
    const stickGrad = ctx.createLinearGradient(stickX - 3, 0, stickX + 3, 0);
    stickGrad.addColorStop(0, '#e11d48');
    stickGrad.addColorStop(0.5, '#fb7185');
    stickGrad.addColorStop(1, '#9f1239');
    ctx.fillStyle = stickGrad;
    ctx.beginPath();
    ctx.roundRect(stickX - 3, stickTopY, 6, stickH_px, 2);
    ctx.fill();

    // Rubber Suction Base
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.ellipse(stickX, phoneY, 9, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Volumetric Spotlight Cone
    const torch = this.getSideTorchPosition(ox, oy, w, h, isDual);
    const torchX = torch.x;
    const torchY = torch.y;

    const beamRadius = (isDual ? 32 : 44) / Math.sin(rad);
    const beamLeftX = target.x - beamRadius;
    const beamRightX = target.x + beamRadius;

    // Light Cone
    const coneGrad = ctx.createRadialGradient(torchX, torchY, 15, target.x, phoneY, beamRadius * 2.2);
    coneGrad.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
    coneGrad.addColorStop(0.3, 'rgba(253, 224, 71, 0.42)');
    coneGrad.addColorStop(0.7, 'rgba(245, 158, 11, 0.14)');
    coneGrad.addColorStop(1, 'rgba(217, 119, 6, 0)');
    ctx.fillStyle = coneGrad;

    ctx.beginPath();
    ctx.moveTo(torchX, torchY);
    ctx.lineTo(beamLeftX, phoneY);
    ctx.lineTo(beamRightX, phoneY);
    ctx.closePath();
    ctx.fill();

    // Floating Dust Particles
    this.particles.forEach(p => {
      const curY = torchY + p.yRel * (phoneY - torchY);
      const curHalfW = p.yRel * beamRadius;
      const curX = (torchX + p.yRel * (target.x - torchX)) + (p.xRel - 0.5) * curHalfW * 1.5;
      ctx.fillStyle = `rgba(255, 255, 220, ${p.alpha * (1 - p.yRel * 0.5)})`;
      ctx.beginPath();
      ctx.arc(curX, curY, p.size, 0, Math.PI * 2);
      ctx.fill();
    });

    // Surface Light Ellipse
    const ellipseGrad = ctx.createRadialGradient(target.x, phoneY, 3, target.x, phoneY, beamRadius);
    if (this.angle >= 65) {
      ellipseGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      ellipseGrad.addColorStop(0.4, 'rgba(254, 240, 138, 0.85)');
      ellipseGrad.addColorStop(0.8, 'rgba(245, 158, 11, 0.45)');
      ellipseGrad.addColorStop(1, 'rgba(217, 119, 6, 0.05)');
    } else {
      ellipseGrad.addColorStop(0, 'rgba(254, 240, 138, 0.7)');
      ellipseGrad.addColorStop(0.5, 'rgba(245, 158, 11, 0.35)');
      ellipseGrad.addColorStop(1, 'rgba(217, 119, 6, 0.02)');
    }
    ctx.fillStyle = ellipseGrad;
    ctx.beginPath();
    ctx.ellipse(target.x, phoneY, beamRadius, isDual ? 11 : 14, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = this.angle >= 65 ? 'rgba(251, 191, 36, 0.85)' : 'rgba(245, 158, 11, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Area Badge below grid paper
    const areaCells = this.calculateValues(this.angle).gridCells;
    const badgeW = isDual ? 140 : 164;
    const badgeH = 22;
    const badgeY = groundY + (isDual ? 40 : 48);

    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.strokeStyle = this.angle >= 65 ? 'rgba(251, 191, 36, 0.85)' : 'rgba(56, 189, 248, 0.75)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(target.x - badgeW / 2, badgeY - badgeH / 2, badgeW, badgeH, 11);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = this.angle >= 65 ? '#fef08a' : '#bae6fd';
    ctx.font = 'bold 10.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`📐 빛 면적: 약 ${areaCells}칸`, target.x, badgeY);

    // High-Detail LED Torch
    ctx.save();
    ctx.translate(torchX, torchY);
    ctx.rotate(rad);

    const scale = isDual ? 0.82 : 1.0;
    ctx.scale(scale, scale);

    const torchGrad = ctx.createLinearGradient(0, -16, 0, 16);
    torchGrad.addColorStop(0, '#64748b');
    torchGrad.addColorStop(0.3, '#94a3b8');
    torchGrad.addColorStop(0.7, '#475569');
    torchGrad.addColorStop(1, '#1e293b');
    ctx.fillStyle = torchGrad;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-60, -15, 65, 30, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-46, -15, 5, 30);
    ctx.fillRect(-35, -15, 5, 30);
    ctx.fillRect(-24, -15, 5, 30);

    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(5, -22);
    ctx.lineTo(24, -28);
    ctx.lineTo(24, 28);
    ctx.lineTo(5, 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.ellipse(24, 0, 4.5, 27, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Torch UI Badge
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(torchX - 45, torchY - 38, 90, 22, 11);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`🔦 각도 ${Math.round(this.angle)}°`, torchX, torchY - 27);

    // Angle Arc Helper
    const arcR = isDual ? 40 : 50;
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(target.x, phoneY, arcR, Math.PI, Math.PI - rad, true);
    ctx.stroke();

    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.4)';
    ctx.beginPath();
    ctx.moveTo(target.x, phoneY);
    ctx.lineTo(target.x - arcR - 12, phoneY);
    ctx.stroke();
    ctx.setLineDash([]);

    // View Header Label
    const titleW = isDual ? 160 : 190;
    const titleX = ox + 14;
    const titleY = oy + 12;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(titleX, titleY, titleW, 24, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('👀 측면 관측 (손전등 높이·각도)', titleX + 8, titleY + 12);

    ctx.restore();
  }

  // ===================================================================
  // Top View: Looking Straight Down on the Grid Paper & Spotlight Spot
  // ===================================================================
  renderTopView(ctx, ox, oy, w, h, isMini, isDual) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(ox, oy, w, h);
    ctx.clip();

    // 1. Dark Room Table Surface (Top View)
    const tableGrad = ctx.createLinearGradient(ox, oy, ox + w, oy + h);
    tableGrad.addColorStop(0, '#090d16');
    tableGrad.addColorStop(0.5, '#0f172a');
    tableGrad.addColorStop(1, '#0b1120');
    ctx.fillStyle = tableGrad;
    ctx.fillRect(ox, oy, w, h);

    // Subtle Desk Pattern
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 1;
    for (let x = ox; x < ox + w; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, oy);
      ctx.lineTo(x, oy + h);
      ctx.stroke();
    }

    const rad = (this.angle * Math.PI) / 180;
    const currentValues = this.calculateValues(this.angle);

    // 2. Large Grid Paper (모눈종이 평면도)
    const paperW = isMini ? w * 0.86 : Math.min(w * 0.78, isDual ? 320 : 480);
    const paperH = isMini ? h * 0.78 : Math.min(h * 0.70, isDual ? 240 : 310);
    const paperX = ox + w * (isMini ? 0.5 : (isDual ? 0.54 : 0.54)) - paperW * 0.5;
    const paperY = oy + h * (isMini ? 0.5 : 0.52) - paperH * 0.5;

    // Paper Drop Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(paperX + 5, paperY + 6, paperW, paperH);

    // Paper Base
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(paperX, paperY, paperW, paperH);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(paperX, paperY, paperW, paperH);

    // Grid Lines (1cm 격자)
    const cellSize = isMini ? 12 : (isDual ? 16 : 20);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
    ctx.lineWidth = 0.8;
    for (let gx = paperX; gx <= paperX + paperW; gx += cellSize) {
      ctx.beginPath();
      ctx.moveTo(gx, paperY);
      ctx.lineTo(gx, paperY + paperH);
      ctx.stroke();
    }
    for (let gy = paperY; gy <= paperY + paperH; gy += cellSize) {
      ctx.beginPath();
      ctx.moveTo(paperX, gy);
      ctx.lineTo(paperX + paperW, gy);
      ctx.stroke();
    }

    // 3. Projected Spotlight Ellipse Geometry
    // In Top View:
    // Minor radius (vertical): r_y = baseR (circular beam aperture)
    // Major radius (horizontal): r_x = baseR / sin(rad)
    // Higher angle (75°) -> r_x ≈ 1.035 * baseR (nearly circular, narrow, high lux)
    // Lower angle (25°)  -> r_x ≈ 2.37 * baseR (elongated oval, wide, low lux)
    const baseR = isMini ? 24 : (isDual ? 38 : 52);
    const ry = baseR;
    const rx = baseR / Math.sin(rad);

    // Center of Light on Grid Paper
    const lightCenterX = paperX + paperW * (isMini ? 0.42 : 0.40);
    const lightCenterY = paperY + paperH * 0.5;

    // Highlight Grid Cells under the Light Beam
    ctx.save();
    ctx.fillStyle = this.angle >= 65 ? 'rgba(251, 191, 36, 0.22)' : 'rgba(245, 158, 11, 0.16)';
    for (let gx = paperX; gx < paperX + paperW; gx += cellSize) {
      for (let gy = paperY; gy < paperY + paperH; gy += cellSize) {
        const cx = gx + cellSize / 2;
        const cy = gy + cellSize / 2;
        const normDist = Math.pow((cx - lightCenterX) / rx, 2) + Math.pow((cy - lightCenterY) / ry, 2);
        if (normDist <= 1.0) {
          ctx.fillRect(gx + 1, gy + 1, cellSize - 2, cellSize - 2);
        }
      }
    }
    ctx.restore();

    // Spotlight Luminous Ellipse Shading
    ctx.save();
    const spotGrad = ctx.createRadialGradient(lightCenterX, lightCenterY, 4, lightCenterX, lightCenterY, rx);
    if (this.angle >= 65) {
      // Hot Summer Spot (여름 하지 - 눈부신 고휘도 핫스팟)
      spotGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      spotGrad.addColorStop(0.35, 'rgba(254, 240, 138, 0.85)');
      spotGrad.addColorStop(0.75, 'rgba(245, 158, 11, 0.40)');
      spotGrad.addColorStop(1, 'rgba(217, 119, 6, 0.05)');
    } else if (this.angle >= 45) {
      // Mid Spring/Autumn Spot (봄·가을)
      spotGrad.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
      spotGrad.addColorStop(0.45, 'rgba(253, 224, 71, 0.55)');
      spotGrad.addColorStop(0.8, 'rgba(245, 158, 11, 0.25)');
      spotGrad.addColorStop(1, 'rgba(217, 119, 6, 0.03)');
    } else {
      // Diffuse Winter Spot (겨울 동지 - 넓게 분산된 연한 앰버빛)
      spotGrad.addColorStop(0, 'rgba(254, 240, 138, 0.60)');
      spotGrad.addColorStop(0.5, 'rgba(245, 158, 11, 0.30)');
      spotGrad.addColorStop(0.85, 'rgba(217, 119, 6, 0.12)');
      spotGrad.addColorStop(1, 'rgba(217, 119, 6, 0.01)');
    }
    ctx.fillStyle = spotGrad;
    ctx.beginPath();
    ctx.ellipse(lightCenterX, lightCenterY, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ellipse Boundary Glow Ring
    ctx.strokeStyle = this.angle >= 65 ? 'rgba(245, 158, 11, 0.85)' : 'rgba(245, 158, 11, 0.5)';
    ctx.lineWidth = isMini ? 1.2 : 2;
    ctx.setLineDash([4, 3]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 4. Smartphone Mockup (Top View)
    // Placed slightly to the left/bottom of the beam center
    const phoneW = isMini ? 50 : (isDual ? 75 : 95);
    const phoneH = isMini ? 32 : (isDual ? 45 : 55);
    const phoneX = lightCenterX - phoneW * 0.45;
    const phoneY = lightCenterY + ry * 0.15;

    // Phone Body
    ctx.save();
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(phoneX, phoneY, phoneW, phoneH, 5);
    ctx.fill();
    ctx.stroke();

    // Phone Screen
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.roundRect(phoneX + 3, phoneY + 3, phoneW - 6, phoneH - 6, 3);
    ctx.fill();

    // Digital Lux Text on Phone Screen
    if (!isMini) {
      ctx.fillStyle = '#4ade80';
      ctx.font = `bold ${isDual ? '9px' : '11px'} monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${Math.round(this.displayedLux)} Lux`, phoneX + phoneW / 2, phoneY + phoneH * 0.6);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '7px sans-serif';
      ctx.fillText('조도센서', phoneX + phoneW / 2, phoneY + phoneH * 0.28);
    }

    // Light Sensor Hole (Circle)
    const sensorX = phoneX + phoneW * 0.2;
    const sensorY = phoneY + phoneH * 0.3;
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(sensorX, sensorY, isMini ? 2 : 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 5. Suction Stick & Real-time Shadow (Top View)
    // In Top View, stick is a small circular head with suction base.
    // Shadow extends horizontally to the RIGHT!
    const stickX = lightCenterX - (isMini ? 8 : 14);
    const stickY = lightCenterY - (isMini ? 8 : 14);

    // Shadow calculation
    // shadowLen = stickHeight / tan(rad)
    const pxPerCmTop = isMini ? 2.2 : (isDual ? 3.4 : 4.6);
    const shadowLen = (this.stickHeight / Math.tan(rad)) * pxPerCmTop;

    ctx.save();
    // Shadow Cast (Soft black blurred ellipse extending rightwards)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
    ctx.beginPath();
    ctx.ellipse(stickX + shadowLen / 2, stickY, shadowLen / 2, isMini ? 2.5 : 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Stick Head (Red Circle Top)
    ctx.fillStyle = '#334155'; // Rubber Suction Base
    ctx.beginPath();
    ctx.arc(stickX, stickY, isMini ? 5 : 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#e11d48'; // Red Stick Tip
    ctx.beginPath();
    ctx.arc(stickX, stickY, isMini ? 3 : 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Shadow Dimension Line & Label (Top View)
    if (!isMini) {
      const dimY = stickY - 14;
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(stickX, dimY);
      ctx.lineTo(stickX + shadowLen, dimY);
      // Ticks
      ctx.moveTo(stickX, dimY - 3);
      ctx.lineTo(stickX, dimY + 3);
      ctx.moveTo(stickX + shadowLen, dimY - 3);
      ctx.lineTo(stickX + shadowLen, dimY + 3);
      ctx.stroke();

      ctx.fillStyle = '#f43f5e';
      ctx.font = 'bold 9.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(`그림자 ${currentValues.shadowLen.toFixed(1)}cm`, stickX + shadowLen / 2, dimY - 2);
    }
    ctx.restore();

    // 6. LED Torch Silhouette (Top View - Left Side)
    const torchX = ox + (isMini ? 12 : (isDual ? 24 : 36));
    const torchY = lightCenterY;

    ctx.save();
    // Light Beam Guide Rays from Torch to Ellipse
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.4)';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(torchX + (isMini ? 16 : 28), torchY - ry * 0.4);
    ctx.lineTo(lightCenterX - rx * 0.8, lightCenterY - ry);
    ctx.moveTo(torchX + (isMini ? 16 : 28), torchY + ry * 0.4);
    ctx.lineTo(lightCenterX - rx * 0.8, lightCenterY + ry);
    ctx.stroke();
    ctx.setLineDash([]);

    // Torch Body (Top View Rectangle)
    const tBodyW = isMini ? 24 : (isDual ? 38 : 50);
    const tBodyH = isMini ? 12 : (isDual ? 18 : 24);
    const tHeadW = isMini ? 8 : (isDual ? 12 : 16);
    const tHeadH = isMini ? 16 : (isDual ? 26 : 34);

    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(torchX - tBodyW, torchY - tBodyH / 2, tBodyW, tBodyH, 3);
    ctx.fill();
    ctx.stroke();

    // Torch Head
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.roundRect(torchX, torchY - tHeadH / 2, tHeadW, tHeadH, 4);
    ctx.fill();
    ctx.stroke();

    // Lens Bulb Glow
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(torchX + tHeadW, torchY, isMini ? 3 : 5, 0, Math.PI * 2);
    ctx.fill();

    if (!isMini) {
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 9px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText('손전등 빛 ➔', torchX - tBodyW / 2, torchY + tHeadH / 2 + 4);
    }
    ctx.restore();

    // 7. Informational Badges on Top View
    if (!isMini) {
      // View Header Badge
      const titleW = isDual ? 150 : 180;
      const titleX = ox + 14;
      const titleY = oy + 12;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(titleX, titleY, titleW, 24, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('📐 위에서 보기 (모눈종이 평면도)', titleX + 8, titleY + 12);

      // Area Comparison Badge
      const infoW = isDual ? 220 : 260;
      const infoH = 26;
      const infoX = paperX + paperW / 2 - infoW / 2;
      const infoY = paperY + paperH + 10;

      if (infoY + infoH < oy + h - 6) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.strokeStyle = this.angle >= 65 ? '#fbbf24' : '#38bdf8';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(infoX, infoY, infoW, infoH, 13);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = this.angle >= 65 ? '#fef08a' : '#bae6fd';
        ctx.font = 'bold 10.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const areaDesc = this.angle >= 65 ? '좁음 (빛 집중)' : this.angle <= 35 ? '넓음 (빛 분산)' : '보통';
        ctx.fillText(`📐 빛 면적: 약 ${currentValues.gridCells}칸 (${areaDesc})`, paperX + paperW / 2, infoY + infoH / 2);
      }
    }

    ctx.restore();
  }

  // ===================================================================
  // Mini Picture-in-Picture (PIP) Window on Side View
  // ===================================================================
  renderMiniPip(ctx, w, h) {
    const pipW = Math.min(220, w * 0.32);
    const pipH = Math.min(140, h * 0.32);
    const pipX = w - pipW - 12;
    const pipY = 12;
    this.pipRect = { x: pipX, y: pipY, w: pipW, h: pipH };

    ctx.save();
    // PIP Container Glow & Border
    ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 4;

    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(pipX, pipY, pipW, pipH, 8);
    ctx.fill();
    ctx.stroke();
    ctx.shadowColor = 'transparent';

    // Render Mini Top View inside PIP
    this.renderTopView(ctx, pipX, pipY + 18, pipW, pipH - 18, true, false);

    // PIP Header Bar
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(pipX, pipY, pipW, 20, [8, 8, 0, 0]);
    ctx.fill();

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 9.5px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('📐 위에서 본 모습 (클릭하여 확대)', pipX + 8, pipY + 10);

    // Maximize Icon
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('⛶', pipX + pipW - 8, pipY + 10);

    ctx.restore();
  }
}
