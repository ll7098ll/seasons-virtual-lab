/**
 * [실험 5] 계절의 변화 원인 (지구 자전축 기울기와 공전) - Next-Gen 3D & 60fps 연속 공전
 * - 우주 황도면 궤도 및 60fps 부드러운 연속 공전 애니메이션 (Continuous Orbit)
 * - 23.5° 자전축의 우주 공간 평행 이동 (Parallel Transport) 완벽 구현
 * - 하단 한국(서울 37.5°N) 관측판 잘림 100% 해결 및 선명한 클로즈업 듀얼 뷰
 * - 자전축 23.5° (실제) vs 0° (가상) 실시간 원클릭 대조
 */

class Lab5SeasonCause {
  constructor() {
    this.canvasOrbit = document.getElementById('canvas-lab5-orbit');
    this.ctxOrbit = this.canvasOrbit ? this.canvasOrbit.getContext('2d') : null;

    this.canvasKorea = document.getElementById('canvas-lab5-korea');
    this.ctxKorea = this.canvasKorea ? this.canvasKorea.getContext('2d') : null;

    this.mode = 'tilted'; // 'tilted' (23.5도) or 'vertical' (수직 0도)
    this.currentPos = 'na'; // 'ga', 'na', 'da', 'ra' (기본: 여름 하지 '나')
    
    // Continuous Orbit Angle in Radians (가: PI/2, 나: PI, 다: 3*PI/2, 라: 0)
    this.orbitAngle = Math.PI; // start at 'na' (여름 서쪽)
    this.targetAngle = Math.PI;
    this.isOrbiting = false;
    this.orbitSpeed = 0.55; // radians per second

    // Deep Space Starfield
    this.stars = [];
    for (let i = 0; i < 45; i++) {
      this.stars.push({
        xRel: Math.random(),
        yRel: Math.random(),
        size: 0.8 + Math.random() * 1.6,
        alpha: 0.25 + Math.random() * 0.75
      });
    }

    this.posMap = {
      ga: { index: 0, name: '가 위치 (봄)',       angle: Math.PI / 2 },     // 북쪽 (위)
      na: { index: 1, name: '나 위치 (여름 하지)', angle: Math.PI },        // 서쪽 (왼쪽)
      da: { index: 2, name: '다 위치 (가을)',       angle: 3 * Math.PI / 2 }, // 남쪽 (아래)
      ra: { index: 3, name: '라 위치 (겨울 동지)', angle: 0 }               // 동쪽 (오른쪽)
    };

    this.initControls();
    this.resizeCanvases();
    window.addEventListener('resize', () => this.resizeCanvases());
    this.updateDisplays();

    // Start 60fps Smooth Animation Loop
    this.lastTime = performance.now();
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  animate(now) {
    const dt = Math.min(0.1, (now - this.lastTime) / 1000);
    this.lastTime = now;

    let needsRender = false;

    if (this.isOrbiting) {
      // Continuous counter-clockwise revolution (시계 반대 방향)
      this.orbitAngle += dt * this.orbitSpeed;
      if (this.orbitAngle > Math.PI * 2) {
        this.orbitAngle -= Math.PI * 2;
      }
      this.targetAngle = this.orbitAngle;
      this.detectClosestPosition();
      needsRender = true;
    } else {
      // Smooth Lerp to target angle
      let diff = this.targetAngle - this.orbitAngle;
      // Shortest angle wrap
      while (diff < -Math.PI) diff += Math.PI * 2;
      while (diff > Math.PI) diff -= Math.PI * 2;

      if (Math.abs(diff) > 0.008) {
        this.orbitAngle += diff * 0.14;
        needsRender = true;
      } else {
        this.orbitAngle = this.targetAngle;
      }
    }

    if (needsRender || this.isOrbiting) {
      this.updateDisplays();
      this.render();
    }

    requestAnimationFrame(this.animate);
  }

  detectClosestPosition() {
    let closestId = 'na';
    let minDiff = 9999;

    for (const [id, info] of Object.entries(this.posMap)) {
      let diff = Math.abs(this.orbitAngle - info.angle);
      while (diff > Math.PI) diff = Math.abs(diff - Math.PI * 2);
      if (diff < minDiff) {
        minDiff = diff;
        closestId = id;
      }
    }

    if (closestId !== this.currentPos) {
      this.currentPos = closestId;
      const posBtns = document.querySelectorAll('.btn-pos-select');
      posBtns.forEach(b => {
        b.classList.toggle('active', b.dataset.pos === closestId);
      });
    }
  }

  initControls() {
    const btnTilted = document.getElementById('btn-mode-tilted');
    const btnVertical = document.getElementById('btn-mode-vertical');

    if (btnTilted) {
      btnTilted.addEventListener('click', () => {
        btnTilted.classList.add('active');
        if (btnVertical) btnVertical.classList.remove('active');
        this.mode = 'tilted';
        this.updateDisplays();
        this.render();
        if (typeof showToast === 'function') {
          showToast('자전축 23.5° 기울어짐(실제): 위치에 따라 고도와 계절이 변합니다! 🌍');
        }
      });
    }

    if (btnVertical) {
      btnVertical.addEventListener('click', () => {
        btnVertical.classList.add('active');
        if (btnTilted) btnTilted.classList.remove('active');
        this.mode = 'vertical';
        this.updateDisplays();
        this.render();
        if (typeof showToast === 'function') {
          showToast('자전축 수직 0°(가상): 모든 위치에서 고도가 같아 계절이 변하지 않습니다! 🌐');
        }
      });
    }

    const posBtns = document.querySelectorAll('.btn-pos-select');
    posBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        posBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.selectPosition(btn.dataset.pos);
      });
    });

    const playBtn = document.getElementById('lab5-play-btn');
    if (playBtn) {
      playBtn.addEventListener('click', () => {
        if (this.isOrbiting) this.pauseOrbit();
        else this.startOrbit();
      });
    }
  }

  selectPosition(posId) {
    this.currentPos = posId;
    this.targetAngle = this.posMap[posId].angle;
    if (this.isOrbiting) this.pauseOrbit();

    const posBtns = document.querySelectorAll('.btn-pos-select');
    posBtns.forEach(b => {
      b.classList.toggle('active', b.dataset.pos === posId);
    });
  }

  startOrbit() {
    this.isOrbiting = true;
    const playBtn = document.getElementById('lab5-play-btn');
    if (playBtn) playBtn.innerHTML = '<span>⏸ 공전 멈춤</span>';
  }

  pauseOrbit() {
    this.isOrbiting = false;
    const playBtn = document.getElementById('lab5-play-btn');
    if (playBtn) playBtn.innerHTML = '<span>▶ 공전시키기</span>';
  }

  resizeCanvases() {
    if (this.canvasOrbit && this.canvasOrbit.parentElement) {
      const rect = this.canvasOrbit.parentElement.getBoundingClientRect();
      this.canvasOrbit.width = rect.width;
      this.canvasOrbit.height = rect.height > 50 ? rect.height : 320;
    }
    if (this.canvasKorea && this.canvasKorea.parentElement) {
      const rect = this.canvasKorea.parentElement.getBoundingClientRect();
      this.canvasKorea.width = rect.width;
      this.canvasKorea.height = rect.height > 50 ? rect.height : 180;
    }
    this.render();
  }

  getCurrentData() {
    const list = SEASONS_DATA.revolutionPositions[this.mode];
    return list.find(item => item.id === this.currentPos) || list[0];
  }

  updateDisplays() {
    const data = this.getCurrentData();

    const titleEl = document.getElementById('lab5-pos-title');
    const seasonEl = document.getElementById('lab5-pos-season');
    const altEl = document.getElementById('lab5-pos-alt');
    const shadowEl = document.getElementById('lab5-pos-shadow');
    const energyEl = document.getElementById('lab5-pos-energy');
    const daylightEl = document.getElementById('lab5-pos-daylight');

    if (titleEl) titleEl.textContent = `${data.name} (${data.direction})`;
    if (seasonEl) {
      seasonEl.textContent = data.season;
      seasonEl.style.background = this.currentPos === 'na' ? '#fee2e2' : (this.currentPos === 'ra' ? '#e0f2fe' : '#fef3c7');
      seasonEl.style.color = this.currentPos === 'na' ? '#b91c1c' : (this.currentPos === 'ra' ? '#0369a1' : '#b45309');
    }
    if (altEl) altEl.textContent = `${data.altitude.toFixed(1)}°`;
    if (shadowEl) shadowEl.textContent = `${data.shadowLen.toFixed(1)} cm`;
    if (energyEl) energyEl.textContent = data.energy;
    if (daylightEl) daylightEl.textContent = data.daylightH;

    // Update Workbook table active highlight
    ['ga', 'na', 'da', 'ra'].forEach(pos => {
      const row = document.getElementById(`wb5-row-${pos}`);
      if (row) row.classList.toggle('selected', pos === this.currentPos);
    });
  }

  render() {
    this.renderOrbitView();
    this.renderKoreaView();
  }

  /**
   * 상단: 3D 우주 황도면 공전 궤도 뷰 (갓 없는 전등 중심)
   */
  renderOrbitView() {
    if (!this.ctxOrbit) return;
    const ctx = this.ctxOrbit;
    const w = this.canvasOrbit.width;
    const h = this.canvasOrbit.height;

    ctx.clearRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h / 2;
    const rx = Math.min(w * 0.42, 280);
    const ry = Math.min(h * 0.44, 130);

    // Deep Space Background
    ctx.fillStyle = '#060a14';
    ctx.fillRect(0, 0, w, h);

    // Stars
    this.stars.forEach(st => {
      ctx.fillStyle = `rgba(255, 255, 255, ${st.alpha})`;
      ctx.beginPath();
      ctx.arc(st.xRel * w, st.yRel * h, st.size, 0, Math.PI * 2);
      ctx.fill();
    });

    // Orbit Ellipse Path
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Counter-clockwise Orbit Direction Arrow
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('공전 방향 (시계 반대 방향 ↺)', cx, cy + ry + 22);
    ctx.restore();

    // Central Lamp (갓 없는 전등 = 태양)
    ctx.save();
    const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 64);
    glow.addColorStop(0, 'rgba(254, 240, 138, 0.98)');
    glow.addColorStop(0.3, 'rgba(251, 191, 36, 0.6)');
    glow.addColorStop(0.7, 'rgba(245, 158, 11, 0.15)');
    glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 64, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(cx, cy, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Lamp Socket Base
    ctx.fillStyle = '#64748b';
    ctx.fillRect(cx - 6, cy + 19, 12, 12);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('전등 (태양)', cx, cy - 24);
    ctx.restore();

    // 4 Key Season Reference Position Markers (가, 나, 다, 라)
    const positions = [
      { id: 'ga', name: '가 (봄)',       x: cx,      y: cy - ry },
      { id: 'na', name: '나 (여름 하지)', x: cx - rx, y: cy },
      { id: 'da', name: '다 (가을)',       x: cx,      y: cy + ry },
      { id: 'ra', name: '라 (겨울 동지)', x: cx + rx, y: cy }
    ];

    positions.forEach(pos => {
      const isSelected = pos.id === this.currentPos;
      this.drawEarthGlobe(ctx, pos.x, pos.y, isSelected, pos.name, pos.id);
    });

    // Active Smooth Orbiting Earth (when animating continuously)
    if (this.isOrbiting) {
      const orbX = cx + Math.cos(this.orbitAngle) * rx;
      const orbY = cy - Math.sin(this.orbitAngle) * ry;
      this.drawActiveOrbitingEarth(ctx, orbX, orbY);
    }
  }

  drawEarthGlobe(ctx, x, y, isSelected, label, id) {
    ctx.save();
    const r = 25;

    // Glowing selection ring
    if (isSelected) {
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(x, y, r + 9, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Tilt Angle:
    // 실제 지구: 23.5° 기울어짐. 북극이 우상단(+X)을 항상 일정하게 가리킴 (Parallel Transport)
    // 수직 가상: 0° 수직
    const tiltDeg = this.mode === 'tilted' ? 23.5 : 0;
    const tiltRad = (tiltDeg * Math.PI) / 180;

    // 3D Earth Globe with Day/Night Lighting
    const earthGrad = ctx.createRadialGradient(x - 6, y - 6, 4, x, y, r);
    earthGrad.addColorStop(0, '#60a5fa');
    earthGrad.addColorStop(0.6, '#2563eb');
    earthGrad.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = earthGrad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    // Continents
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.ellipse(x + 3, y - 5, 8, 11, -tiltRad, 0, Math.PI * 2);
    ctx.fill();

    // Red Rotation Axis Pin (+X 기울기, 북극이 우상단을 가리킴)
    const axisLen = r + 13;
    const ax1 = x + Math.sin(tiltRad) * axisLen;
    const ay1 = y - Math.cos(tiltRad) * axisLen;
    const ax2 = x - Math.sin(tiltRad) * axisLen;
    const ay2 = y + Math.cos(tiltRad) * axisLen;

    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(ax1, ay1);
    ctx.lineTo(ax2, ay2);
    ctx.stroke();

    // North (N) Axis Marker
    ctx.fillStyle = '#fee2e2';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('N', ax1 + Math.sin(tiltRad) * 8, ay1 - Math.cos(tiltRad) * 4);

    // Position Label
    ctx.fillStyle = isSelected ? '#fbbf24' : '#ffffff';
    ctx.font = isSelected ? 'bold 11px sans-serif' : '10px sans-serif';
    ctx.fillText(label, x, y + r + 16);
    ctx.restore();
  }

  drawActiveOrbitingEarth(ctx, x, y) {
    ctx.save();
    // Glowing tracker on moving earth
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 32, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  /**
   * 하단: 우리나라(서울 37.5°N) 위치 그림자 판 클로즈업 뷰 (잘림 100% 제거)
   */
  renderKoreaView() {
    if (!this.ctxKorea) return;
    const ctx = this.ctxKorea;
    const w = this.canvasKorea.width;
    const h = this.canvasKorea.height;

    ctx.clearRect(0, 0, w, h);

    // Deep Dark Room / Ground
    ctx.fillStyle = '#0b1120';
    ctx.fillRect(0, 0, w, h);

    const data = this.getCurrentData();
    const alt = data.altitude;
    const shadowLen = data.shadowLen;

    const groundY = h - 28;
    const centerX = w * 0.46;

    // Ground Plate
    ctx.save();
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, groundY, w, h - groundY);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(w, groundY);
    ctx.stroke();

    // Woodrock / Measuring Disc on Korea (원형 태양 고도 측정기 받침판)
    const discRx = Math.min(w * 0.32, 140);
    const discRy = 18;

    const discGrad = ctx.createRadialGradient(centerX, groundY - 5, 10, centerX, groundY, discRx);
    discGrad.addColorStop(0, '#e0f2fe');
    discGrad.addColorStop(0.8, '#7dd3fc');
    discGrad.addColorStop(1, '#0284c7');
    ctx.fillStyle = discGrad;
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(centerX, groundY, discRx, discRy, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Concentric Angle Guide Rings
    ctx.strokeStyle = 'rgba(2, 132, 199, 0.4)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(centerX, groundY, discRx * 0.65, discRy * 0.65, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(centerX, groundY, discRx * 0.35, discRy * 0.35, 0, 0, Math.PI * 2);
    ctx.stroke();

    // 10cm Stick in Korea Center
    const stickH = 42;
    const stickTopY = groundY - stickH;

    // Sunlight Ray coming from Sun
    const rad = (alt * Math.PI) / 180;
    const rayLen = 130;
    const sunX = centerX - Math.cos(rad) * rayLen;
    const sunY = stickTopY - Math.sin(rad) * rayLen;

    ctx.strokeStyle = 'rgba(251, 191, 36, 0.65)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(sunX, sunY);
    ctx.lineTo(centerX, stickTopY);
    ctx.stroke();

    // Mini Sun Bulb
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 3, sunX, sunY, 20);
    sunGlow.addColorStop(0, '#fff');
    sunGlow.addColorStop(0.4, '#fde047');
    sunGlow.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 20, 0, Math.PI * 2);
    ctx.fill();

    // Real-time Shadow on Disc
    const pxPerCm = discRx / 20; // 20cm max
    const shadowPx = shadowLen * pxPerCm;
    const shadowEndX = centerX + shadowPx;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.beginPath();
    ctx.ellipse((centerX + shadowEndX) / 2, groundY, shadowPx / 2, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Stick Body
    const stickGrad = ctx.createLinearGradient(centerX - 3, 0, centerX + 3, 0);
    stickGrad.addColorStop(0, '#facc15');
    stickGrad.addColorStop(1, '#ca8a04');
    ctx.fillStyle = stickGrad;
    ctx.strokeStyle = '#a16207';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(centerX - 3, stickTopY, 6, stickH, 2);
    ctx.fill();
    ctx.stroke();

    // Red Pin Head
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(centerX, stickTopY, 4, 0, Math.PI * 2);
    ctx.fill();

    // Right-side Info Card inside Canvas
    const cardX = w - 170;
    const cardY = 12;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, 158, h - 24, 8);
    ctx.fill();
    ctx.stroke();

    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(`현재: ${data.name}`, cardX + 12, cardY + 20);

    ctx.fillStyle = '#e11d48';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(`고도: ${alt.toFixed(1)}°`, cardX + 12, cardY + 42);

    ctx.fillStyle = '#059669';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(`그림자: ${shadowLen.toFixed(1)}cm`, cardX + 12, cardY + 64);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText(`자전축: ${this.mode === 'tilted' ? '23.5° 기울어짐' : '0° 수직'}`, cardX + 12, cardY + 86);
    ctx.restore();
  }
}
