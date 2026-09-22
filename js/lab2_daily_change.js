/**
 * [실험 2] 하루 동안 태양 고도, 그림자 길이, 기온의 관계 (Next-Gen 3D & 60fps 연속 보간)
 * - 3D 아이소메트릭 학교 운동장 방위판 (동·남·서·북)
 * - 시간대별 동적 대기 산란 (Atmospheric Scattering) 하늘 그라데이션
 * - 태양 일주 운동 & 3D 그림자 실시간 연속 보간 (Silky Smooth Motion)
 * - 2시간 시차 (12:30 고도 최고 vs 14:30 기온 최고) 직관적 시각화
 */

class Lab2DailyChange {
  constructor() {
    this.canvasSky = document.getElementById('canvas-lab2-sky');
    this.ctxSky = this.canvasSky ? this.canvasSky.getContext('2d') : null;

    this.canvasGraph = document.getElementById('canvas-lab2-graph');
    this.ctxGraph = this.canvasGraph ? this.canvasGraph.getContext('2d') : null;

    this.data = SEASONS_DATA.dailyData;
    
    // Continuous Smooth Time State (0.0 to 6.0)
    this.timeProgress = 3.0; // 기본: 12:30 남중
    this.targetProgress = 3.0;

    this.isPlaying = false;
    this.playSpeed = 0.65; // speed of playback

    // Interactive Dragging & Hover State
    this.isDraggingSun = false;
    this.isDraggingSlider = false;
    this.isDraggingGraph = false;
    this.hoverMarkerIdx = -1;
    this.isHoveringSun = false;

    this.isGraphOpen = false;
    this.showAltLayer = true;
    this.showShadowLayer = true;
    this.showTempLayer = true;

    window.lab2Instance = this;

    this.setupInteractions();
    this.initControls();
    this.resizeCanvases();
    window.addEventListener('resize', () => this.resizeCanvases());
    this.renderTable();
    this.updateDisplays();

    // Start 60fps Animation Loop
    this.lastTime = performance.now();
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  getSkyGeometry() {
    if (!this.canvasSky) return { w: 800, h: 460, cx: 400, groundY: 330, arcRx: 340, arcRy: 240 };
    const w = this.canvasSky.width > 50 ? this.canvasSky.width : 800;
    const h = this.canvasSky.height > 50 ? this.canvasSky.height : 460;
    const groundY = h * 0.72;
    const cx = w / 2;
    const arcRx = Math.min(w * 0.44, 380);
    const arcRy = Math.min(h * 0.58, 260);
    return { w, h, groundY, cx, arcRx, arcRy };
  }

  getSunPosition(prog = this.timeProgress) {
    const geom = this.getSkyGeometry();
    const progFrac = Math.max(0, Math.min(1, prog / (this.data.length - 1)));
    const sunAngle = Math.PI - progFrac * Math.PI;
    const x = geom.cx + geom.arcRx * Math.cos(sunAngle);
    const y = geom.groundY - geom.arcRy * Math.sin(sunAngle);
    return { x, y, angle: sunAngle, progFrac };
  }

  calculateProgressFromPos(px, py) {
    const geom = this.getSkyGeometry();
    const dx = px - geom.cx;
    const dy = geom.groundY - py;
    const nx = dx / geom.arcRx;
    const ny = Math.max(0, dy / geom.arcRy);
    let angle = Math.atan2(ny, nx);
    let frac = (Math.PI - angle) / Math.PI;
    frac = Math.max(0, Math.min(1, frac));
    return frac * (this.data.length - 1);
  }

  setupInteractions() {
    if (!this.canvasSky) return;

    const getSkyPos = (e) => {
      const rect = this.canvasSky.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return {
        x: (clientX - rect.left) * (this.canvasSky.width / rect.width),
        y: (clientY - rect.top) * (this.canvasSky.height / rect.height)
      };
    };

    // 1. Pointer Down (Sun, Marker, or Arc Click/Drag Start)
    const handlePointerDown = (e) => {
      const pos = getSkyPos(e);
      const geom = this.getSkyGeometry();
      const sun = this.getSunPosition();

      // Check Sun Hit
      const distSun = Math.hypot(pos.x - sun.x, pos.y - sun.y);
      const isSunLabelHit = Math.abs(pos.x - sun.x) < 55 && pos.y >= sun.y - 48 && pos.y <= sun.y + 25;
      const isHitSun = distSun < 58 || isSunLabelHit;

      // Check Time Markers Hit
      let hitMarkerIdx = -1;
      this.data.forEach((_, i) => {
        const frac = i / (this.data.length - 1);
        const angle = Math.PI - frac * Math.PI;
        const mx = geom.cx + geom.arcRx * Math.cos(angle);
        const my = geom.groundY - geom.arcRy * Math.sin(angle);
        if (Math.hypot(pos.x - mx, pos.y - my) < 24) {
          hitMarkerIdx = i;
        }
      });

      // Check Arc Orbit Hit (Near ellipse boundary)
      const dx = pos.x - geom.cx;
      const dy = geom.groundY - pos.y;
      const rNorm = Math.hypot(dx / geom.arcRx, dy / geom.arcRy);
      const isHitArc = pos.y <= geom.groundY + 30 && rNorm >= 0.55 && rNorm <= 1.45;

      if (hitMarkerIdx !== -1) {
        this.selectIndex(hitMarkerIdx);
        this.isDraggingSun = true;
        this.canvasSky.style.cursor = 'grabbing';
        if (e.cancelable) e.preventDefault();
        return;
      }

      if (isHitSun || isHitArc) {
        this.isDraggingSun = true;
        if (this.isPlaying) this.pause();
        this.targetProgress = this.calculateProgressFromPos(pos.x, pos.y);
        this.timeProgress = this.targetProgress;
        this.canvasSky.style.cursor = 'grabbing';
        this.updateDisplays();
        this.render();
        if (e.cancelable) e.preventDefault();
      }
    };

    // 2. Pointer Move (Drag Sun or Hover Feedback)
    const handlePointerMove = (e) => {
      const pos = getSkyPos(e);

      if (this.isDraggingSun) {
        this.targetProgress = this.calculateProgressFromPos(pos.x, pos.y);
        this.timeProgress = this.targetProgress;
        this.updateDisplays();
        this.render();
        if (e.cancelable) e.preventDefault();
        return;
      }

      // Hover Feedback
      const geom = this.getSkyGeometry();
      const sun = this.getSunPosition();
      const distSun = Math.hypot(pos.x - sun.x, pos.y - sun.y);
      const isSunLabelHit = Math.abs(pos.x - sun.x) < 55 && pos.y >= sun.y - 48 && pos.y <= sun.y + 25;

      let hitMarkerIdx = -1;
      this.data.forEach((_, i) => {
        const frac = i / (this.data.length - 1);
        const angle = Math.PI - frac * Math.PI;
        const mx = geom.cx + geom.arcRx * Math.cos(angle);
        const my = geom.groundY - geom.arcRy * Math.sin(angle);
        if (Math.hypot(pos.x - mx, pos.y - my) < 22) {
          hitMarkerIdx = i;
        }
      });

      const dx = pos.x - geom.cx;
      const dy = geom.groundY - pos.y;
      const rNorm = Math.hypot(dx / geom.arcRx, dy / geom.arcRy);
      const isHitArc = pos.y <= geom.groundY + 30 && rNorm >= 0.65 && rNorm <= 1.35;

      this.isHoveringSun = distSun < 58 || isSunLabelHit;
      this.hoverMarkerIdx = hitMarkerIdx;

      if (this.isHoveringSun) {
        this.canvasSky.style.cursor = 'grab';
      } else if (hitMarkerIdx !== -1) {
        this.canvasSky.style.cursor = 'pointer';
      } else if (isHitArc) {
        this.canvasSky.style.cursor = 'pointer';
      } else {
        this.canvasSky.style.cursor = 'default';
      }
    };

    // 3. Pointer Up
    const handlePointerUp = () => {
      if (this.isDraggingSun) {
        this.isDraggingSun = false;
        this.canvasSky.style.cursor = this.isHoveringSun ? 'grab' : 'default';
        this.render();
      }
    };

    this.canvasSky.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('mousemove', handlePointerMove);
    window.addEventListener('mouseup', handlePointerUp);

    this.canvasSky.addEventListener('touchstart', handlePointerDown, { passive: false });
    window.addEventListener('touchmove', handlePointerMove, { passive: false });
    window.addEventListener('touchend', handlePointerUp);
  }

  animate(now) {
    const dt = Math.min(0.1, (now - this.lastTime) / 1000);
    this.lastTime = now;

    let needsRender = false;

    if (this.isDraggingSun) {
      needsRender = true;
    } else if (this.isPlaying) {
      this.targetProgress += dt * this.playSpeed;
      if (this.targetProgress > this.data.length - 1) {
        this.targetProgress = 0; // loop
      }
      this.timeProgress = this.targetProgress;
      needsRender = true;
    } else {
      // Smooth Lerp towards target
      if (Math.abs(this.targetProgress - this.timeProgress) > 0.005) {
        this.timeProgress += (this.targetProgress - this.timeProgress) * 0.14;
        needsRender = true;
      } else {
        this.timeProgress = this.targetProgress;
      }
    }

    if (needsRender || this.isPlaying || this.isDraggingSun) {
      this.updateDisplays();
      this.render();
    }

    requestAnimationFrame(this.animate);
  }

  initControls() {
    const slider = document.getElementById('lab2-time-slider');
    if (slider) {
      slider.addEventListener('mousedown', () => { this.isDraggingSlider = true; });
      slider.addEventListener('touchstart', () => { this.isDraggingSlider = true; }, { passive: true });
      window.addEventListener('mouseup', () => { this.isDraggingSlider = false; });
      window.addEventListener('touchend', () => { this.isDraggingSlider = false; });

      slider.addEventListener('input', (e) => {
        this.targetProgress = parseFloat(e.target.value);
        this.timeProgress = this.targetProgress;
        if (this.isPlaying) this.pause();
        this.updateDisplays();
        this.render();
      });
    }

    const playBtn = document.getElementById('lab2-play-btn');
    if (playBtn) {
      playBtn.addEventListener('click', () => {
        if (this.isPlaying) this.pause();
        else this.play();
      });
    }

    const toggleBtn = document.getElementById('btn-toggle-lab2-graph');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        this.toggleGraph();
      });
    }

    const closeBtn = document.getElementById('btn-close-lab2-drawer');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        this.toggleGraph(false);
      });
    }

    const chkAlt = document.getElementById('chk-layer-alt');
    const chkShadow = document.getElementById('chk-layer-shadow');
    const chkTemp = document.getElementById('chk-layer-temp');
    if (chkAlt) chkAlt.addEventListener('change', (e) => { this.showAltLayer = e.target.checked; this.renderGraphView(); });
    if (chkShadow) chkShadow.addEventListener('change', (e) => { this.showShadowLayer = e.target.checked; this.renderGraphView(); });
    if (chkTemp) chkTemp.addEventListener('change', (e) => { this.showTempLayer = e.target.checked; this.renderGraphView(); });

    if (this.canvasGraph) {
      const handleGraphScrub = (e) => {
        const geom = this.getGraphGeometry();
        if (!geom) return;
        const rect = this.canvasGraph.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clickX = (clientX - rect.left) * (this.canvasGraph.width / rect.width);

        const frac = Math.max(0, Math.min(1, (clickX - geom.padL) / geom.plotW));
        this.targetProgress = frac * (this.data.length - 1);
        this.timeProgress = this.targetProgress;
        if (this.isPlaying) this.pause();
        this.updateDisplays();
        this.render();
      };

      this.canvasGraph.addEventListener('mousedown', (e) => {
        this.isDraggingGraph = true;
        handleGraphScrub(e);
      });
      window.addEventListener('mousemove', (e) => {
        if (this.isDraggingGraph) handleGraphScrub(e);
      });
      window.addEventListener('mouseup', () => {
        this.isDraggingGraph = false;
      });

      this.canvasGraph.addEventListener('touchstart', (e) => {
        this.isDraggingGraph = true;
        handleGraphScrub(e);
      }, { passive: true });
      window.addEventListener('touchmove', (e) => {
        if (this.isDraggingGraph) handleGraphScrub(e);
      }, { passive: true });
      window.addEventListener('touchend', () => {
        this.isDraggingGraph = false;
      });
    }
  }

  toggleGraph(forceState) {
    this.isGraphOpen = typeof forceState === 'boolean' ? forceState : !this.isGraphOpen;
    const content = document.getElementById('lab2-graph-content');
    const toggleBtn = document.getElementById('btn-toggle-lab2-graph');

    if (content) content.classList.toggle('open', this.isGraphOpen);
    if (toggleBtn) {
      toggleBtn.classList.toggle('open', this.isGraphOpen);
      const arrow = toggleBtn.querySelector('.chip-arrow');
      if (arrow) arrow.textContent = this.isGraphOpen ? '▼' : '▲';
    }

    setTimeout(() => {
      this.resizeCanvases();
      if (this.isGraphOpen) this.renderGraphView();
    }, 150);
  }

  selectIndex(idx) {
    this.targetProgress = Math.max(0, Math.min(this.data.length - 1, idx));
    if (this.isPlaying) this.pause();
  }

  play() {
    this.isPlaying = true;
    const playBtn = document.getElementById('lab2-play-btn');
    if (playBtn) playBtn.innerHTML = '<span>⏸ 일시정지</span>';
  }

  pause() {
    this.isPlaying = false;
    const playBtn = document.getElementById('lab2-play-btn');
    if (playBtn) playBtn.innerHTML = '<span>▶ 하루 연속 재생</span>';
  }

  resizeCanvases() {
    if (this.canvasSky && this.canvasSky.parentElement) {
      const rect = this.canvasSky.parentElement.getBoundingClientRect();
      this.canvasSky.width = rect.width > 50 ? rect.width : (this.canvasSky.parentElement.clientWidth || 800);
      this.canvasSky.height = rect.height > 100 ? rect.height : (this.canvasSky.parentElement.clientHeight || 460);
    }
    if (this.canvasGraph && this.canvasGraph.parentElement) {
      const rect = this.canvasGraph.parentElement.getBoundingClientRect();
      this.canvasGraph.width = rect.width > 50 ? rect.width : (this.canvasGraph.parentElement.clientWidth || 800);
      this.canvasGraph.height = rect.height > 50 ? rect.height : 240;
    }
    this.render();
  }

  getInterpolatedData(prog) {
    const clampedProg = Math.max(0, Math.min(this.data.length - 1, prog));
    const idx = Math.floor(clampedProg);
    const frac = clampedProg - idx;
    const d1 = this.data[idx];
    const d2 = this.data[Math.min(this.data.length - 1, idx + 1)];
    const closestIdx = Math.max(0, Math.min(this.data.length - 1, Math.round(clampedProg)));

    if (!d2 || frac === 0) return { ...d1, exactProg: clampedProg, closestIdx };

    const altitude = d1.altitude + (d2.altitude - d1.altitude) * frac;
    const shadowLen = d1.shadowLen + (d2.shadowLen - d1.shadowLen) * frac;
    const temp = d1.temp + (d2.temp - d1.temp) * frac;
    const azimuth = d1.azimuth + (d2.azimuth - d1.azimuth) * frac;

    // Time string
    const totalMinutes = 9 * 60 + 30 + Math.round(clampedProg * 60);
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;
    const timeStr = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;

    return {
      time: timeStr,
      altitude,
      shadowLen,
      temp,
      azimuth,
      exactProg: clampedProg,
      closestIdx
    };
  }

  updateDisplays() {
    const cur = this.getInterpolatedData(this.timeProgress);
    const timeVal = document.getElementById('lab2-time-val');
    const curAlt = document.getElementById('lab2-cur-alt');
    const curShadow = document.getElementById('lab2-cur-shadow');
    const curTemp = document.getElementById('lab2-cur-temp');
    const descBox = document.getElementById('lab2-desc-box');
    const slider = document.getElementById('lab2-time-slider');

    if (slider && !this.isDraggingSlider) {
      slider.value = this.timeProgress;
    }
    if (timeVal) timeVal.textContent = cur.time;
    if (curAlt) curAlt.textContent = `${cur.altitude.toFixed(1)}°`;
    if (curShadow) curShadow.textContent = `${cur.shadowLen.toFixed(1)} cm`;
    if (curTemp) curTemp.textContent = `${cur.temp.toFixed(1)} °C`;

    if (descBox) {
      const closest = this.data[cur.closestIdx];
      let badge = `<strong>[${cur.time}]</strong> ${closest.desc}`;
      descBox.innerHTML = badge;
    }

    this.renderTable(cur.closestIdx);
  }

  renderTable(highlightIdx) {
    const tbody = document.getElementById('lab2-data-tbody');
    if (!tbody) return;

    tbody.innerHTML = this.data.map((d, i) => {
      const isCur = i === highlightIdx;
      let label = d.time;
      if (i === 3) label += ' <span style="color:#e11d48; font-size:0.72rem;">★남중</span>';
      if (i === 5) label += ' <span style="color:#0284c7; font-size:0.72rem;">★최고기온</span>';

      return `
        <tr class="${isCur ? 'selected' : ''}" style="cursor:pointer;" onclick="window.lab2Instance && window.lab2Instance.selectIndex(${i})">
          <td><strong>${label}</strong></td>
          <td style="color:#e11d48; font-weight:${isCur ? '900' : '600'}">${d.altitude.toFixed(1)}°</td>
          <td style="color:#059669; font-weight:${isCur ? '900' : '600'}">${d.shadowLen.toFixed(1)} cm</td>
          <td style="color:#0284c7; font-weight:${isCur ? '900' : '600'}">${d.temp.toFixed(1)} °C</td>
        </tr>
      `;
    }).join('');
  }

  render() {
    this.renderSkyView();
    if (this.isGraphOpen) this.renderGraphView();
  }

  renderSkyView() {
    if (!this.ctxSky) return;
    const ctx = this.ctxSky;
    const w = this.canvasSky.width;
    const h = this.canvasSky.height;

    ctx.clearRect(0, 0, w, h);

    const cur = this.getInterpolatedData(this.timeProgress);
    const progFrac = this.timeProgress / (this.data.length - 1); // 0.0 to 1.0

    // 1. Dynamic Atmospheric Scattering Sky
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.7);
    if (progFrac < 0.3) {
      // Early morning golden atmosphere
      skyGrad.addColorStop(0, '#38bdf8');
      skyGrad.addColorStop(0.6, '#bae6fd');
      skyGrad.addColorStop(1, '#fed7aa');
    } else if (progFrac < 0.6) {
      // Pure midday high-noon cobalt blue
      skyGrad.addColorStop(0, '#0284c7');
      skyGrad.addColorStop(0.5, '#38bdf8');
      skyGrad.addColorStop(1, '#e0f2fe');
    } else {
      // Late afternoon golden amber dusk
      skyGrad.addColorStop(0, '#2563eb');
      skyGrad.addColorStop(0.5, '#60a5fa');
      skyGrad.addColorStop(0.85, '#fde68a');
      skyGrad.addColorStop(1, '#fed7aa');
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. 3D Isometric Compass Playground Floor (학교 운동장 나침반 방위판)
    const groundY = h * 0.72;
    const cx = w / 2;
    const compassRx = Math.min(w * 0.44, 340);
    const compassRy = Math.min(h * 0.24, 90);

    ctx.save();
    // School playground grass / track surrounding
    const floorGrad = ctx.createLinearGradient(0, groundY, 0, h);
    floorGrad.addColorStop(0, '#475569');
    floorGrad.addColorStop(0.1, '#334155');
    floorGrad.addColorStop(1, '#1e293b');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, groundY, w, h - groundY);

    // Compass Base Plate Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.beginPath();
    ctx.ellipse(cx, groundY + 8, compassRx + 6, compassRy + 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Compass Base Outer Ring (3D Metal Bevel)
    const plateGrad = ctx.createRadialGradient(cx, groundY - 10, 20, cx, groundY, compassRx);
    plateGrad.addColorStop(0, '#ffffff');
    plateGrad.addColorStop(0.85, '#f1f5f9');
    plateGrad.addColorStop(1, '#cbd5e1');
    ctx.fillStyle = plateGrad;
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(cx, groundY, compassRx, compassRy, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Concentric Compass Grid Circles
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(cx, groundY, compassRx * 0.65, compassRy * 0.65, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx, groundY, compassRx * 0.35, compassRy * 0.35, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Direction Axis Lines (Crosshair)
    ctx.beginPath();
    ctx.moveTo(cx - compassRx, groundY);
    ctx.lineTo(cx + compassRx, groundY);
    ctx.moveTo(cx, groundY - compassRy);
    ctx.lineTo(cx, groundY + compassRy);
    ctx.stroke();

    // 4 Cardinal Direction Badges on Compass
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // East (Left on sky view)
    ctx.fillStyle = '#b45309';
    ctx.fillText('동 (09:30)', cx - compassRx + 32, groundY);

    // West (Right on sky view)
    ctx.fillStyle = '#b45309';
    ctx.fillText('서 (15:30)', cx + compassRx - 32, groundY);

    // South (Facing observer / front of stick)
    ctx.fillStyle = '#b91c1c';
    ctx.fillText('남 (태양 남중)', cx, groundY + compassRy - 12);

    // North (Back of stick, where shadows cast)
    ctx.fillStyle = '#1e3a8a';
    ctx.fillText('북 (그림자 방향)', cx, groundY - compassRy + 14);
    ctx.restore();

    // 3. Solar Arc in the Sky (하늘을 가로지르는 황금빛 일주 호)
    const arcRx = Math.min(w * 0.44, 380);
    const arcRy = Math.min(h * 0.58, 260);

    ctx.save();
    ctx.strokeStyle = this.isDraggingSun ? 'rgba(56, 189, 248, 0.6)' : 'rgba(251, 191, 36, 0.45)';
    ctx.lineWidth = this.isDraggingSun ? 3 : 2.5;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.ellipse(cx, groundY, arcRx, arcRy, 0, Math.PI, 0);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 4. Past & Future Time Markers along Arc
    this.data.forEach((d, i) => {
      const frac = i / (this.data.length - 1);
      const angle = Math.PI - frac * Math.PI;
      const px = cx + arcRx * Math.cos(angle);
      const py = groundY - arcRy * Math.sin(angle);
      const isHovered = this.hoverMarkerIdx === i;
      const isClosest = Math.round(this.timeProgress) === i;

      ctx.save();
      if (isHovered || isClosest) {
        ctx.strokeStyle = isHovered ? '#38bdf8' : '#fbbf24';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px, py, 7.5, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = isHovered ? '#38bdf8' : (isClosest ? '#f59e0b' : 'rgba(254, 240, 138, 0.75)');
      ctx.beginPath();
      ctx.arc(px, py, isHovered ? 5.5 : 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = isClosest ? '#1e293b' : 'rgba(15, 23, 42, 0.75)';
      ctx.font = isClosest ? 'bold 10px sans-serif' : 'bold 9px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(d.time, px, py - (isClosest ? 10 : 8));
      ctx.restore();
    });

    // 5. Active Sun Position (Smooth Interpolation)
    const sunAngle = Math.PI - progFrac * Math.PI;
    const sunX = cx + arcRx * Math.cos(sunAngle);
    const sunY = groundY - arcRy * Math.sin(sunAngle);

    // 6. Central Measuring Stick & 3D Shadow on Compass
    const stickH = 46;
    const stickTopY = groundY - stickH;

    // 3D Shadow Calculation:
    // When Sun is South (12:30), shadow points North (negative Y, into distance).
    // Azimuth shifts from South-East (132°) -> South (184°) -> South-West (236°).
    // In our perspective, Azimuth offset from 180° drives X, and elevation drives shadow length.
    const azRad = ((cur.azimuth - 180) * Math.PI) / 180;
    const shadowScaleX = 5.2;
    const shadowScaleY = 2.2;
    // Shadow direction is OPPOSITE to sun azimuth
    const shadowDeltaX = -Math.sin(azRad) * cur.shadowLen * shadowScaleX;
    const shadowDeltaY = -Math.cos(azRad) * cur.shadowLen * shadowScaleY; // North is negative Y

    const shadowEndX = cx + shadowDeltaX;
    const shadowEndY = groundY + shadowDeltaY;

    // Draw Realistic 3D Shadow
    ctx.save();
    const shadowGrad = ctx.createRadialGradient(cx, groundY, 4, shadowEndX, shadowEndY, 35);
    shadowGrad.addColorStop(0, 'rgba(15, 23, 42, 0.75)');
    shadowGrad.addColorStop(0.7, 'rgba(30, 41, 59, 0.45)');
    shadowGrad.addColorStop(1, 'rgba(51, 65, 85, 0)');
    ctx.fillStyle = shadowGrad;

    ctx.beginPath();
    ctx.ellipse((cx + shadowEndX) / 2, (groundY + shadowEndY) / 2, Math.hypot(shadowDeltaX, shadowDeltaY) / 2, 4.5, Math.atan2(shadowDeltaY, shadowDeltaX), 0, Math.PI * 2);
    ctx.fill();

    // Shadow length indicator badge
    ctx.fillStyle = '#059669';
    ctx.beginPath();
    ctx.arc(shadowEndX, shadowEndY, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.beginPath();
    ctx.roundRect(shadowEndX - 28, shadowEndY - 20, 56, 16, 8);
    ctx.fill();
    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 9px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${cur.shadowLen.toFixed(1)}cm`, shadowEndX, shadowEndY - 12);
    ctx.restore();

    // Sunlight Ray to Stick
    ctx.save();
    ctx.strokeStyle = this.isDraggingSun ? 'rgba(56, 189, 248, 0.5)' : 'rgba(251, 191, 36, 0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sunX, sunY);
    ctx.lineTo(cx, stickTopY);
    ctx.stroke();
    ctx.restore();

    // 3D Stick
    ctx.save();
    const stickGrad = ctx.createLinearGradient(cx - 4, 0, cx + 4, 0);
    stickGrad.addColorStop(0, '#ca8a04');
    stickGrad.addColorStop(0.3, '#fef08a');
    stickGrad.addColorStop(0.8, '#facc15');
    stickGrad.addColorStop(1, '#a16207');
    ctx.fillStyle = stickGrad;
    ctx.strokeStyle = '#713f12';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(cx - 4, stickTopY, 8, stickH, 2);
    ctx.fill();
    ctx.stroke();

    // Stick Pin Top
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(cx, stickTopY, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('10cm 막대', cx, groundY + 18);
    ctx.restore();

    // 7. Active Sun Rendering with Flare
    ctx.save();
    const flare = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 52);
    flare.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
    flare.addColorStop(0.2, 'rgba(254, 240, 138, 0.85)');
    flare.addColorStop(0.6, 'rgba(245, 158, 11, 0.35)');
    flare.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = flare;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 52, 0, Math.PI * 2);
    ctx.fill();

    // Interactive Dragging Guide Ring
    if (this.isDraggingSun) {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(sunX, sunY, 30, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (this.isHoveringSun) {
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 26, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = this.isDraggingSun ? '#0284c7' : '#d97706';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Floating Sun Info Pill
    ctx.fillStyle = this.isDraggingSun ? 'rgba(15, 23, 42, 0.94)' : 'rgba(15, 23, 42, 0.88)';
    ctx.beginPath();
    ctx.roundRect(sunX - 48, sunY - 38, 96, 22, 11);
    ctx.fill();
    ctx.strokeStyle = this.isDraggingSun ? '#38bdf8' : (this.isHoveringSun ? '#fef08a' : '#fbbf24');
    ctx.lineWidth = this.isDraggingSun ? 2 : 1.5;
    ctx.stroke();

    ctx.fillStyle = this.isDraggingSun ? '#38bdf8' : '#fbbf24';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`☀️ ${cur.time} (${cur.altitude.toFixed(1)}°)`, sunX, sunY - 27);
    ctx.restore();
  }

  getGraphGeometry() {
    if (!this.canvasGraph) return null;
    const w = this.canvasGraph.width;
    const h = this.canvasGraph.height;
    const padL = 72;
    const padR = 48;
    const padT = 26;
    const padB = 32;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const xStep = plotW / (this.data.length - 1);
    return { w, h, padL, padR, padT, padB, plotW, plotH, xStep };
  }

  renderGraphView() {
    if (!this.ctxGraph) return;
    const ctx = this.ctxGraph;
    const geom = this.getGraphGeometry();
    if (!geom) return;

    ctx.clearRect(0, 0, geom.w, geom.h);

    // Background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, geom.w, geom.h);

    // Grid Lines
    ctx.strokeStyle = '#f1f5f9';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const y = geom.padT + (geom.plotH / 5) * i;
      ctx.beginPath();
      ctx.moveTo(geom.padL, y);
      ctx.lineTo(geom.w - geom.padR, y);
      ctx.stroke();
    }

    // Time X-Axis
    this.data.forEach((d, i) => {
      const x = geom.padL + i * geom.xStep;
      ctx.strokeStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.moveTo(x, geom.padT);
      ctx.lineTo(x, geom.h - geom.padB);
      ctx.stroke();

      ctx.fillStyle = '#475569';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(d.time, x, geom.h - geom.padB + 16);
    });

    // Vertical Current Time Line
    const curX = geom.padL + this.timeProgress * geom.xStep;
    ctx.save();
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(curX, geom.padT);
    ctx.lineTo(curX, geom.h - geom.padB);
    ctx.stroke();
    ctx.restore();

    // 1. Altitude Line (Red)
    if (this.showAltLayer) {
      this.drawSeries(ctx, geom, this.data.map(d => d.altitude), 20, 60, '#e11d48', '태양 고도(°)');
    }

    // 2. Shadow Line (Green)
    if (this.showShadowLayer) {
      this.drawSeries(ctx, geom, this.data.map(d => d.shadowLen), 5, 20, '#059669', '그림자(cm)');
    }

    // 3. Temp Line (Blue)
    if (this.showTempLayer) {
      this.drawSeries(ctx, geom, this.data.map(d => d.temp), 20, 30, '#0284c7', '기온(°C)');
    }
  }

  drawSeries(ctx, geom, values, minVal, maxVal, color, label) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();

    values.forEach((v, i) => {
      const x = geom.padL + i * geom.xStep;
      const norm = (v - minVal) / (maxVal - minVal);
      const y = geom.h - geom.padB - norm * geom.plotH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Points
    values.forEach((v, i) => {
      const x = geom.padL + i * geom.xStep;
      const norm = (v - minVal) / (maxVal - minVal);
      const y = geom.h - geom.padB - norm * geom.plotH;

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x, y, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.stroke();
    });
    ctx.restore();
  }
}
