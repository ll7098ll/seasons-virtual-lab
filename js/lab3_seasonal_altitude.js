/**
 * [실험 3] 계절별 남중 고도와 낮의 길이 (Next-Gen 크리스탈 천구 돔 & 태양 일주 운동)
 * - 리얼 크리스탈 3D 유리 반구 돔 (Glass Sheen, 지평선 낮/밤 공간 분리)
 * - 여름(레드)·봄가을(골드)·겨울(시안) 3색 네온 궤적 링
 * - 태양 마우스/터치 직접 드래그 (Direct Interactive Sun Dragging)
 * - 하루 일주 운동 자동 재생 (동쪽 일출 ➔ 남쪽 남중 ➔ 서쪽 일몰 60fps 애니메이션)
 * - 계절/월별 선택 시 즉각적인 데이터 & 궤적 동기화
 * - 시간대별 실시간 태양 고도, 방위, 바닥 그림자 실시간 투영
 */

class Lab3SeasonalAltitude {
  constructor() {
    this.canvasDome = document.getElementById('canvas-lab3-dome');
    this.ctxDome = this.canvasDome ? this.canvasDome.getContext('2d') : null;

    this.canvasGraph = document.getElementById('canvas-lab3-graph');
    this.ctxGraph = this.canvasGraph ? this.canvasGraph.getContext('2d') : null;

    this.data = SEASONS_DATA.seasonalData;

    // Month Index State (0: 3월 ~ 3: 6월 하지 ~ 9: 12월 동지)
    this.monthProg = 3.0; // 6월 (하지) 기본값
    this.targetMonthProg = 3.0;
    this.displayedAltitude = 75.9;
    this.displayedDaylight = 14 * 60 + 46;

    // Time of Day State (in decimal hours, e.g. 12.5 = 12:30 noon)
    this.timeHour = 12.5;
    this.targetTimeHour = 12.5;
    this.isPlaying = false;
    this.playSpeed = 1.6; // hours per second in simulation

    // Drag & Interactive State
    this.isDraggingSun = false;
    this.isSunHovered = false;
    this.currentSunPos = { x: 0, y: 0, radius: 20 };
    this.pulsePhase = 0;

    this.showAllSeasonTracks = true;
    this.isGraphOpen = false;

    // Stars in night sky (horizon below)
    this.stars = [];
    for (let i = 0; i < 35; i++) {
      this.stars.push({
        xRel: Math.random(),
        yRel: Math.random(),
        size: 0.8 + Math.random() * 1.5,
        alpha: 0.3 + Math.random() * 0.7
      });
    }

    window.lab3Instance = this;

    this.initControls();
    this.setupCanvasInteractions();
    this.resizeCanvases();
    window.addEventListener('resize', () => this.resizeCanvases());
    this.updateDisplays();

    // 60fps Smooth Animation Loop
    this.lastTime = performance.now();
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  // Parse "HH:MM" string to decimal hour
  parseTimeToHours(timeStr) {
    if (!timeStr) return 12.0;
    const parts = timeStr.split(':');
    return parseInt(parts[0], 10) + parseInt(parts[1], 10) / 60;
  }

  formatHourMin(hVal) {
    let totalMin = Math.round(hVal * 60);
    totalMin = (totalMin + 24 * 60) % (24 * 60);
    const h = Math.floor(totalMin / 60);
    const m = totalMin % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  animate(now) {
    const dt = Math.min(0.1, (now - this.lastTime) / 1000);
    this.lastTime = now;

    let needsRender = false;
    this.pulsePhase += dt * 3;

    // Smooth lerp if slight offset
    if (Math.abs(this.targetMonthProg - this.monthProg) > 0.005) {
      this.monthProg += (this.targetMonthProg - this.monthProg) * 0.25;
      needsRender = true;
    } else {
      this.monthProg = this.targetMonthProg;
    }

    const cur = this.getInterpolatedData(this.monthProg);

    if (Math.abs(cur.altitude - this.displayedAltitude) > 0.05) {
      this.displayedAltitude += (cur.altitude - this.displayedAltitude) * 0.25;
      needsRender = true;
    } else {
      this.displayedAltitude = cur.altitude;
    }

    const curDayMinutes = cur.daylightH * 60 + cur.daylightM;
    if (Math.abs(curDayMinutes - this.displayedDaylight) > 0.5) {
      this.displayedDaylight += (curDayMinutes - this.displayedDaylight) * 0.25;
      needsRender = true;
    } else {
      this.displayedDaylight = curDayMinutes;
    }

    // Time Progress & Sun Movement Animation
    const tRise = this.parseTimeToHours(cur.sunrise);
    const tSet = this.parseTimeToHours(cur.sunset);

    if (this.isPlaying) {
      this.timeHour += dt * this.playSpeed;
      if (this.timeHour > tSet + 0.6) {
        this.timeHour = Math.max(4.5, tRise - 0.5);
      }
      this.targetTimeHour = this.timeHour;
      needsRender = true;
      this.syncSlider();
    } else if (!this.isDraggingSun) {
      if (Math.abs(this.targetTimeHour - this.timeHour) > 0.02) {
        this.timeHour += (this.targetTimeHour - this.timeHour) * 0.2;
        needsRender = true;
      } else {
        this.timeHour = this.targetTimeHour;
      }
    }

    if (needsRender || this.isPlaying || this.isDraggingSun || this.isSunHovered) {
      this.updateDisplays();
      this.render();
    }

    requestAnimationFrame(this.animate);
  }

  syncSlider() {
    const slider = document.getElementById('lab3-time-slider');
    if (slider && !this.isDraggingSun) {
      slider.value = this.timeHour.toFixed(1);
    }
  }

  initControls() {
    // 1. Month buttons
    const monthBtns = document.querySelectorAll('.btn-month-select');
    monthBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mIdx = parseInt(btn.dataset.m, 10);
        this.selectMonth(isNaN(mIdx) ? 0 : mIdx);
      });
    });

    // 2. Season quick buttons
    const seasonBtns = document.querySelectorAll('.btn-season-quick');
    seasonBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const s = btn.dataset.season;
        if (s === 'spring') this.selectMonth(0); // 3월 춘분
        else if (s === 'summer') this.selectMonth(3); // 6월 하지
        else if (s === 'autumn') this.selectMonth(6); // 9월 추분
        else if (s === 'winter') this.selectMonth(9); // 12월 동지
      });
    });

    // 3. Play / Pause Button
    const playBtn = document.getElementById('lab3-play-btn');
    if (playBtn) {
      playBtn.addEventListener('click', () => {
        this.togglePlay();
      });
    }

    // 4. Time of Day Slider
    const timeSlider = document.getElementById('lab3-time-slider');
    if (timeSlider) {
      timeSlider.addEventListener('input', (e) => {
        this.targetTimeHour = parseFloat(e.target.value);
        this.timeHour = this.targetTimeHour;
        if (this.isPlaying) this.pause();
        this.updateDisplays();
        this.render();
      });
    }

    // 5. Snap to Noon Button
    const btnNoon = document.getElementById('btn-snap-noon');
    if (btnNoon) {
      btnNoon.addEventListener('click', () => {
        this.targetTimeHour = 12.5;
        this.timeHour = 12.5;
        if (this.isPlaying) this.pause();
        this.syncSlider();
        this.updateDisplays();
        this.render();
      });
    }

    // 6. Checkbox tracks
    const chkTracks = document.getElementById('chk-all-tracks');
    if (chkTracks) {
      chkTracks.addEventListener('change', (e) => {
        this.showAllSeasonTracks = e.target.checked;
        this.render();
      });
    }

    // 7. Graph Drawer Toggle
    const toggleBtn = document.getElementById('btn-toggle-lab3-graph');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        this.toggleGraph();
      });
    }

    const closeBtn = document.getElementById('btn-close-lab3-drawer');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        this.toggleGraph(false);
      });
    }

    // Graph click interaction
    if (this.canvasGraph) {
      this.canvasGraph.addEventListener('click', (e) => {
        const geom = this.getGraphGeometry();
        if (!geom) return;
        const rect = this.canvasGraph.getBoundingClientRect();
        const clientX = e.clientX - rect.left;
        const clickX = (clientX / rect.width) * this.canvasGraph.width;

        let closestIdx = 0;
        let minDist = 9999;
        this.data.forEach((_, i) => {
          const gx = geom.padL + i * geom.xStep;
          const dist = Math.abs(clickX - gx);
          if (dist < minDist) {
            minDist = dist;
            closestIdx = i;
          }
        });
        this.selectMonth(closestIdx);
      });
    }
  }

  setupCanvasInteractions() {
    if (!this.canvasDome) return;

    const getCanvasPoint = (e) => {
      const rect = this.canvasDome.getBoundingClientRect();
      const clientX = e.clientX ?? (e.touches && e.touches[0] ? e.touches[0].clientX : 0);
      const clientY = e.clientY ?? (e.touches && e.touches[0] ? e.touches[0].clientY : 0);
      return {
        x: ((clientX - rect.left) / rect.width) * this.canvasDome.width,
        y: ((clientY - rect.top) / rect.height) * this.canvasDome.height
      };
    };

    const handlePointerDown = (e) => {
      const pt = getCanvasPoint(e);
      const dist = Math.hypot(pt.x - this.currentSunPos.x, pt.y - this.currentSunPos.y);

      // Hit area for sun (38px radius)
      if (dist <= 38) {
        this.isDraggingSun = true;
        if (this.isPlaying) this.pause();
        this.canvasDome.style.cursor = 'grabbing';
        e.preventDefault();
      }
    };

    const handlePointerMove = (e) => {
      const pt = getCanvasPoint(e);
      const dist = Math.hypot(pt.x - this.currentSunPos.x, pt.y - this.currentSunPos.y);

      if (!this.isDraggingSun) {
        if (dist <= 38) {
          if (!this.isSunHovered) {
            this.isSunHovered = true;
            this.canvasDome.style.cursor = 'grab';
          }
        } else {
          if (this.isSunHovered) {
            this.isSunHovered = false;
            this.canvasDome.style.cursor = 'default';
          }
        }
        return;
      }

      // Dragging sun along current season track
      const cur = this.getInterpolatedData(this.monthProg);
      const tRise = this.parseTimeToHours(cur.sunrise);
      const tSet = this.parseTimeToHours(cur.sunset);

      const w = this.canvasDome.width;
      const h = this.canvasDome.height;
      const cx = w / 2;
      const groundY = h * 0.76;

      const dx = pt.x - cx;
      const dy = pt.y - groundY;

      let angle = Math.atan2(dy, dx);
      if (angle < 0) angle += Math.PI * 2;

      // Clamp to upper hemisphere (Math.PI to 2 * Math.PI)
      angle = Math.max(Math.PI, Math.min(2 * Math.PI, angle));

      const progress = (angle - Math.PI) / Math.PI;
      this.targetTimeHour = tRise + progress * (tSet - tRise);
      this.timeHour = this.targetTimeHour;

      this.syncSlider();
      this.updateDisplays();
      this.render();
      e.preventDefault();
    };

    const handlePointerUp = () => {
      if (this.isDraggingSun) {
        this.isDraggingSun = false;
        this.canvasDome.style.cursor = this.isSunHovered ? 'grab' : 'default';
      }
    };

    this.canvasDome.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
  }

  play() {
    this.isPlaying = true;
    const btn = document.getElementById('lab3-play-btn');
    if (btn) {
      btn.innerHTML = '<span>⏸ 일시 정지</span>';
      btn.style.background = '#e11d48';
      btn.style.borderColor = '#be123c';
    }
  }

  pause() {
    this.isPlaying = false;
    const btn = document.getElementById('lab3-play-btn');
    if (btn) {
      btn.innerHTML = '<span>▶ 하루 일주 운동 재생</span>';
      btn.style.background = '#2563eb';
      btn.style.borderColor = '#1d4ed8';
    }
  }

  togglePlay() {
    if (this.isPlaying) this.pause();
    else this.play();
  }

  toggleGraph(forceState) {
    this.isGraphOpen = typeof forceState === 'boolean' ? forceState : !this.isGraphOpen;
    const content = document.getElementById('lab3-graph-content');
    const toggleBtn = document.getElementById('btn-toggle-lab3-graph');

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

  selectMonth(idx) {
    const validIdx = Math.max(0, Math.min(11, idx));
    this.targetMonthProg = validIdx;
    this.monthProg = validIdx; // 즉시 반영!

    const cur = this.data[validIdx];
    this.displayedAltitude = cur.altitude;
    this.displayedDaylight = cur.daylightH * 60 + cur.daylightM;

    // UI Month buttons toggle
    const monthBtns = document.querySelectorAll('.btn-month-select');
    monthBtns.forEach((b) => {
      const mVal = parseInt(b.dataset.m, 10);
      b.classList.toggle('active', mVal === validIdx);
    });

    // UI Season quick buttons toggle
    const curSeason = cur.season;
    const seasonBtns = document.querySelectorAll('.btn-season-quick');
    seasonBtns.forEach(b => {
      const match = (curSeason === '봄' && b.dataset.season === 'spring') ||
                    (curSeason === '여름' && b.dataset.season === 'summer') ||
                    (curSeason === '가을' && b.dataset.season === 'autumn') ||
                    (curSeason === '겨울' && b.dataset.season === 'winter');
      b.classList.toggle('active', match);
    });

    this.updateDisplays();
    this.render();
  }

  resizeCanvases() {
    if (this.canvasDome && this.canvasDome.parentElement) {
      const rect = this.canvasDome.parentElement.getBoundingClientRect();
      this.canvasDome.width = rect.width;
      this.canvasDome.height = rect.height > 100 ? rect.height : 460;
    }
    if (this.canvasGraph && this.canvasGraph.parentElement) {
      const rect = this.canvasGraph.parentElement.getBoundingClientRect();
      this.canvasGraph.width = rect.width;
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

    const closestIdx = Math.min(this.data.length - 1, Math.round(clampedProg));

    if (!d2 || frac === 0) {
      return { 
        ...d1, 
        exactProg: clampedProg, 
        closestIdx 
      };
    }

    const altitude = d1.altitude + (d2.altitude - d1.altitude) * frac;
    const shadowLen = d1.shadowLen + (d2.shadowLen - d1.shadowLen) * frac;
    const dayM1 = d1.daylightH * 60 + d1.daylightM;
    const dayM2 = d2.daylightH * 60 + d2.daylightM;
    const totalDayM = dayM1 + (dayM2 - dayM1) * frac;

    return {
      ...d1,
      name: frac > 0.5 ? d2.name : d1.name,
      season: frac > 0.5 ? d2.season : d1.season,
      altitude,
      shadowLen,
      daylightH: Math.floor(totalDayM / 60),
      daylightM: Math.round(totalDayM % 60),
      exactProg: clampedProg,
      closestIdx
    };
  }

  // Calculate live sun position and metrics based on timeHour
  calculateLiveMetrics() {
    const cur = this.getInterpolatedData(this.monthProg);
    const tRise = this.parseTimeToHours(cur.sunrise);
    const tSet = this.parseTimeToHours(cur.sunset);
    const tNoon = (tRise + tSet) / 2; // local noon

    const isDay = (this.timeHour >= tRise && this.timeHour <= tSet);
    let progress = 0.5; // default noon

    if (this.timeHour < tRise) {
      progress = 0;
    } else if (this.timeHour > tSet) {
      progress = 1.0;
    } else {
      progress = (this.timeHour - tRise) / (tSet - tRise);
    }

    // Live altitude: maximum at progress = 0.5 (noon), 0 at sunrise & sunset
    let liveAlt = 0;
    if (isDay) {
      liveAlt = Math.max(0, Math.sin(progress * Math.PI) * this.displayedAltitude);
    }

    // Live shadow length for 10cm stick
    let liveShadow = 99.9;
    if (liveAlt > 1.0) {
      liveShadow = 10 / Math.tan((liveAlt * Math.PI) / 180);
    }

    // Solar azimuth description
    let azimuthText = '정남 (남중)';
    let solarStatus = '하루 중 태양 고도 최고';
    if (!isDay) {
      azimuthText = '지평선 아래 (밤)';
      solarStatus = '태양이 뜨지 않은 시간';
    } else if (progress < 0.15) {
      azimuthText = '동 (일출)';
      solarStatus = '태양이 막 떠오르는 시각';
    } else if (progress < 0.42) {
      azimuthText = '남동쪽';
      solarStatus = '오전, 고도가 높아지는 중';
    } else if (progress <= 0.58) {
      azimuthText = '정남 (남중)';
      solarStatus = '★ 남중 시각! 그림자 최단';
    } else if (progress < 0.85) {
      azimuthText = '남서쪽';
      solarStatus = '오후, 고도가 낮아지는 중';
    } else {
      azimuthText = '서 (일몰)';
      solarStatus = '태양이 지는 시각';
    }

    return {
      tRise,
      tSet,
      tNoon,
      isDay,
      progress,
      liveAlt,
      liveShadow,
      azimuthText,
      solarStatus
    };
  }

  updateDisplays() {
    const cur = this.getInterpolatedData(this.monthProg);
    const live = this.calculateLiveMetrics();
    const activeData = this.data[cur.closestIdx] || cur;

    const titleEl = document.getElementById('lab3-cur-title');
    const seasonBadge = document.getElementById('lab3-season-badge');
    const altEl = document.getElementById('lab3-cur-alt');
    const liveAltEl = document.getElementById('lab3-live-alt');
    const daylightEl = document.getElementById('lab3-cur-daylight');
    const sunTimesEl = document.getElementById('lab3-cur-suntimes');
    const shadowEl = document.getElementById('lab3-cur-shadow');
    const timeValEl = document.getElementById('lab3-time-val');
    const azimuthEl = document.getElementById('lab3-cur-azimuth');
    const solarStatusEl = document.getElementById('lab3-solar-status');
    const daylightSubEl = document.getElementById('lab3-daylight-sub');

    if (titleEl) titleEl.textContent = activeData.name;
    if (seasonBadge) {
      seasonBadge.textContent = cur.season;
      seasonBadge.style.background = cur.season === '여름' ? '#fee2e2' : (cur.season === '겨울' ? '#e0f2fe' : '#fef3c7');
      seasonBadge.style.color = cur.season === '여름' ? '#b91c1c' : (cur.season === '겨울' ? '#0369a1' : '#b45309');
    }

    if (altEl) altEl.textContent = `${this.displayedAltitude.toFixed(1)}°`;
    if (liveAltEl) liveAltEl.textContent = `${live.liveAlt.toFixed(1)}°`;

    if (daylightEl) {
      const h = Math.floor(this.displayedDaylight / 60);
      const m = Math.round(this.displayedDaylight % 60);
      daylightEl.textContent = `${h}h ${m}m`;
    }

    if (daylightSubEl) {
      if (cur.season === '여름') daylightSubEl.textContent = '1년 중 가장 긺 (약 14h 46m)';
      else if (cur.season === '겨울') daylightSubEl.textContent = '1년 중 가장 짧음 (약 9h 34m)';
      else daylightSubEl.textContent = '낮과 밤 거의 같음 (약 12h)';
    }

    if (sunTimesEl) sunTimesEl.textContent = `일출 ${activeData.sunrise} / 일몰 ${activeData.sunset}`;

    if (shadowEl) {
      shadowEl.textContent = live.liveAlt > 1.0 ? `${live.liveShadow.toFixed(1)} cm` : '그림자 없음';
    }

    if (timeValEl) {
      const timeStr = this.formatHourMin(this.timeHour);
      timeValEl.textContent = `${timeStr} ${live.azimuthText === '정남 (남중)' ? '(남중)' : ''}`;
    }

    if (azimuthEl) azimuthEl.textContent = live.azimuthText;
    if (solarStatusEl) solarStatusEl.textContent = live.solarStatus;

    this.updateDayNightBar();
  }

  updateDayNightBar() {
    const barDay = document.getElementById('bar-daylight');
    const barNight = document.getElementById('bar-night');

    const dayMinutes = this.displayedDaylight;
    const totalMinutes = 24 * 60;
    const dayPct = ((dayMinutes / totalMinutes) * 100).toFixed(1);
    const nightPct = (100 - dayPct).toFixed(1);

    const h = Math.floor(dayMinutes / 60);
    const m = Math.round(dayMinutes % 60);

    if (barDay) {
      barDay.style.width = `${dayPct}%`;
      barDay.textContent = `낮 ☀️ (${h}시간 ${m}분)`;
    }
    if (barNight) {
      barNight.style.width = `${nightPct}%`;
    }
  }

  render() {
    this.renderDomeView();
    if (this.isGraphOpen) this.renderGraphView();
  }

  renderDomeView() {
    if (!this.ctxDome) return;
    const ctx = this.ctxDome;
    const w = this.canvasDome.width;
    const h = this.canvasDome.height;

    ctx.clearRect(0, 0, w, h);

    const cx = w / 2;
    const groundY = h * 0.76;
    const rx = Math.min(w * 0.44, 340);
    const ry = Math.min(h * 0.62, 280);
    const discH = 26;

    const live = this.calculateLiveMetrics();
    const cur = this.getInterpolatedData(this.monthProg);

    // 1. Dynamic Sky & Night Divide
    const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
    if (live.isDay) {
      const noonRatio = live.liveAlt / Math.max(1, this.displayedAltitude);
      skyGrad.addColorStop(0, noonRatio > 0.6 ? '#38bdf8' : '#60a5fa');
      skyGrad.addColorStop(0.5, noonRatio > 0.6 ? '#bae6fd' : '#fed7aa');
      skyGrad.addColorStop(1, '#f1f5f9');
    } else {
      skyGrad.addColorStop(0, '#1e293b');
      skyGrad.addColorStop(0.7, '#334155');
      skyGrad.addColorStop(1, '#64748b');
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, groundY);

    // Lower Space (Night darkness below horizon)
    const nightGrad = ctx.createLinearGradient(0, groundY, 0, h);
    nightGrad.addColorStop(0, '#1e293b');
    nightGrad.addColorStop(1, '#090d16');
    ctx.fillStyle = nightGrad;
    ctx.fillRect(0, groundY, w, h - groundY);

    // Star particles in night space
    this.stars.forEach(st => {
      const sx = st.xRel * w;
      const sy = groundY + 12 + st.yRel * (h - groundY - 16);
      ctx.fillStyle = `rgba(255, 255, 255, ${st.alpha})`;
      ctx.beginPath();
      ctx.arc(sx, sy, st.size, 0, Math.PI * 2);
      ctx.fill();
    });

    // 2. Horizon Disc (지평선 타원 판)
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.beginPath();
    ctx.ellipse(cx, groundY + 6, rx + 4, discH + 4, 0, 0, Math.PI * 2);
    ctx.fill();

    const discGrad = ctx.createRadialGradient(cx, groundY - 5, 20, cx, groundY, rx);
    discGrad.addColorStop(0, '#f8fafc');
    discGrad.addColorStop(0.85, '#cbd5e1');
    discGrad.addColorStop(1, '#94a3b8');
    ctx.fillStyle = discGrad;
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(cx, groundY, rx, discH, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Compass Direction Badges on Horizon
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = '#b45309';
    ctx.fillText('동 (일출)', cx - rx + 38, groundY);
    ctx.fillText('서 (일몰)', cx + rx - 38, groundY);

    ctx.fillStyle = '#b91c1c';
    ctx.fillText('남 (남쪽 지평선)', cx, groundY + discH - 9);

    ctx.fillStyle = '#1e3a8a';
    ctx.fillText('북 (뒤쪽)', cx, groundY - discH + 9);

    // Center Observer Post & Real-time Projected Shadow on Disc
    const normAlt = (this.displayedAltitude - 29.0) / (75.9 - 29.0);
    const activeRyScale = 0.36 + normAlt * (0.96 - 0.36);
    const trackRx = rx * 0.96;
    const trackRy = ry * activeRyScale;

    // Active Sun Position Calculation
    const theta = Math.PI + live.progress * Math.PI;
    const sunX = cx + trackRx * Math.cos(theta);
    const sunY = groundY + trackRy * Math.sin(theta);
    this.currentSunPos = { x: sunX, y: sunY, radius: 20 };

    // Real-time Shadow of stick on horizon ground disc
    if (live.isDay && live.liveAlt > 2.0) {
      ctx.save();
      const shadowDirX = (cx - sunX) / trackRx; // -1 to 1
      const shadowLengthPx = Math.min(rx * 0.55, (10 / Math.tan((live.liveAlt * Math.PI) / 180)) * 4.5);

      const shadowEndX = cx + shadowDirX * shadowLengthPx;
      const shadowEndY = groundY - (discH * 0.45) * Math.sin(live.progress * Math.PI);

      ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx, groundY);
      ctx.lineTo(shadowEndX, shadowEndY);
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 9px sans-serif';
      ctx.fillText(`${live.liveShadow.toFixed(1)}cm`, shadowEndX + (shadowDirX > 0 ? 14 : -14), shadowEndY);
      ctx.restore();
    }

    // Observer Stick / Avatar
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, groundY);
    ctx.lineTo(cx, groundY - 14);
    ctx.stroke();

    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(cx, groundY - 14, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(cx, groundY, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 3. 3D Crystal Dome Glass Sphere
    ctx.save();
    const glassGrad = ctx.createRadialGradient(cx - rx * 0.3, groundY - ry * 0.5, 20, cx, groundY - ry * 0.3, rx);
    glassGrad.addColorStop(0, 'rgba(255, 255, 255, 0.45)');
    glassGrad.addColorStop(0.6, 'rgba(224, 242, 254, 0.25)');
    glassGrad.addColorStop(0.95, 'rgba(186, 230, 253, 0.35)');
    glassGrad.addColorStop(1, 'rgba(125, 211, 252, 0.55)');
    ctx.fillStyle = glassGrad;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.ellipse(cx, groundY, rx, ry, 0, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Specular Reflection Highlight
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx - rx * 0.45, groundY - ry * 0.65, 38, Math.PI * 1.1, Math.PI * 1.6);
    ctx.stroke();

    // Latitude & Longitude Dome Grid Lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.ellipse(cx, groundY - ry * 0.45, rx * 0.85, discH * 0.85, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx, groundY - ry * 0.75, rx * 0.55, discH * 0.55, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 4. Three Distinct Season Track Rings
    const tracks = [
      { name: '여름 하지 (75.9°)', ryScale: 0.96, color: '#f43f5e', glowColor: 'rgba(244, 63, 94, 0.35)', season: '여름' },
      { name: '봄·가을 춘추분 (52.5°)', ryScale: 0.66, color: '#f59e0b', glowColor: 'rgba(245, 158, 11, 0.35)', season: '봄' },
      { name: '겨울 동지 (29.0°)', ryScale: 0.36, color: '#0ea5e9', glowColor: 'rgba(14, 165, 233, 0.35)', season: '겨울' }
    ];

    tracks.forEach(tr => {
      const isCurSeason = (cur.season === tr.season) || (cur.season === '가을' && tr.season === '봄');
      const shouldDraw = this.showAllSeasonTracks || isCurSeason;
      if (!shouldDraw) return;

      const trackRyItem = ry * tr.ryScale;

      ctx.save();
      if (isCurSeason) {
        ctx.strokeStyle = tr.glowColor;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.ellipse(cx, groundY, rx * 0.96, trackRyItem, 0, Math.PI, 0);
        ctx.stroke();
      }

      ctx.strokeStyle = tr.color;
      ctx.lineWidth = isCurSeason ? 3.5 : 1.5;
      if (!isCurSeason) ctx.setLineDash([4, 4]);

      ctx.beginPath();
      ctx.ellipse(cx, groundY, rx * 0.96, trackRyItem, 0, Math.PI, 0);
      ctx.stroke();
      ctx.restore();
    });

    // 5. Active Gliding Sun
    ctx.save();

    if (live.isDay) {
      const rayGrad = ctx.createLinearGradient(sunX, sunY, cx, groundY);
      rayGrad.addColorStop(0, 'rgba(251, 191, 36, 0.7)');
      rayGrad.addColorStop(1, 'rgba(245, 158, 11, 0.08)');
      ctx.strokeStyle = rayGrad;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(sunX, sunY);
      ctx.lineTo(cx, groundY);
      ctx.stroke();
    }

    // Drag Hint Pulse Ring
    const pulseSize = 24 + Math.sin(this.pulsePhase) * 5;
    ctx.strokeStyle = this.isDraggingSun ? 'rgba(239, 68, 68, 0.8)' : 'rgba(251, 191, 36, 0.75)';
    ctx.lineWidth = this.isDraggingSun ? 3 : 2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.arc(sunX, sunY, pulseSize, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Flare on Sun
    const flareRadius = this.isSunHovered || this.isDraggingSun ? 54 : 46;
    const flare = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, flareRadius);
    flare.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
    flare.addColorStop(0.3, 'rgba(254, 240, 138, 0.85)');
    flare.addColorStop(0.7, 'rgba(245, 158, 11, 0.35)');
    flare.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = flare;
    ctx.beginPath();
    ctx.arc(sunX, sunY, flareRadius, 0, Math.PI * 2);
    ctx.fill();

    // Sun Core
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Floating Info Pill above Sun
    const timeStr = this.formatHourMin(this.timeHour);
    const pillText = `☀️ ${timeStr} | 고도: ${live.liveAlt.toFixed(1)}°`;
    ctx.font = 'bold 11px sans-serif';
    const textW = ctx.measureText(pillText).width;
    const pillW = textW + 24;
    const pillH = 24;

    const pillX = Math.max(10, Math.min(w - pillW - 10, sunX - pillW / 2));
    const pillY = Math.max(10, sunY - 38);

    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, 12);
    ctx.fill();
    ctx.strokeStyle = this.isDraggingSun ? '#ef4444' : '#fbbf24';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#fbbf24';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pillText, pillX + pillW / 2, pillY + pillH / 2);

    ctx.restore();
  }

  getGraphGeometry() {
    if (!this.canvasGraph) return null;
    const w = this.canvasGraph.width;
    const h = this.canvasGraph.height;
    const padL = 46;
    const padR = 46;
    const padT = 28;
    const padB = 34;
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

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, geom.w, geom.h);

    // Month Grid lines
    this.data.forEach((d, i) => {
      const x = geom.padL + i * geom.xStep;
      ctx.strokeStyle = '#f1f5f9';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, geom.padT);
      ctx.lineTo(x, geom.h - geom.padB);
      ctx.stroke();

      ctx.fillStyle = '#475569';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${d.month}월`, x, geom.h - geom.padB + 16);
    });

    // Altitude Line (Red)
    ctx.save();
    ctx.strokeStyle = '#e11d48';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    this.data.forEach((d, i) => {
      const x = geom.padL + i * geom.xStep;
      const norm = (d.altitude - 25) / (80 - 25);
      const y = geom.h - geom.padB - norm * geom.plotH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Daylight Line (Blue)
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    this.data.forEach((d, i) => {
      const x = geom.padL + i * geom.xStep;
      const dayM = d.daylightH * 60 + d.daylightM;
      const norm = (dayM - 540) / (900 - 540);
      const y = geom.h - geom.padB - norm * geom.plotH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Current Month Indicator
    const curX = geom.padL + this.monthProg * geom.xStep;
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(curX, geom.padT);
    ctx.lineTo(curX, geom.h - geom.padB);
    ctx.stroke();
    ctx.restore();
  }
}
