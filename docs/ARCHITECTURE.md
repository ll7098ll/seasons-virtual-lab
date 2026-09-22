# 🏗️ 계절의 변화 가상 실험실 시스템 아키텍처 (ARCHITECTURE.md)

본 문서는 **「계절의 변화 가상 실험실」**의 내부 설계 구조, 캔버스 2D 렌더링 파이프라인, 모듈 간 상호작용 및 물리·천문 시뮬레이션 알고리즘을 상세히 기술합니다.

---

## 1. 설계 철학 및 핵심 원칙

1. **Zero-Dependency (외부 의존성 제로)**
   - 프레임워크(React, Vue 등)나 무거운 그래픽 라이브러리(Three.js, PixiJS 등) 없이 **순수 Vanilla JS(ES6+)**와 **HTML5 Canvas 2D API**로만 구축되었습니다.
   - 학교 현장의 방화벽, 느린 네트워크 환경, 구형 태블릿에서도 1초 미만의 초고속 로딩과 60FPS의 부드러운 인터랙션을 보장합니다.
2. **Deterministic Mathematical Modeling (결정론적 천문·물리 모델)**
   - 단순 애니메이션이 아닌 서울 위도(37.5°N) 기준의 실제 천문 데이터와 삼각비, 태양광 입사각 복사 에너지 모델을 수학적으로 엄밀히 시뮬레이션합니다.
3. **Responsive High-DPI Canvas Rendering**
   - 레티나(Retina) 디스플레이 및 고해상도 태블릿(iPad, Galaxy Tab) 환경에서 흐려짐 없이 선명한 그래픽을 유지하도록 `window.devicePixelRatio` 기반 스케일링을 지원합니다.
4. **Declarative State & URL Deep-Linking**
   - URL 파라미터(`?tab=lab3`, `?alt=45`, `?graph=1`) 및 해시 라우팅을 지원하여 교사가 특정 실험 상태를 학생들에게 링크로 바로 공유할 수 있습니다.

---

## 2. 전체 시스템 구조도 (System Architecture)

```mermaid
graph TD
    subgraph UI_Layer ["사용자 인터페이스 계층 (Presentation Layer)"]
        Header["Slim Header (네비게이션, TTS, 전체화면)"]
        TabRouter["Tab & Route Controller"]
        ModalHUD["HUD 사이드바 & 퀴즈 모달"]
    end

    subgraph Simulation_Engine ["시뮬레이션 모듈 계층 (Canvas 2D Engine)"]
        Lab1["Lab 1: 태양 고도 측정기<br/>(Stick, Shadow, Protractor Drag)"]
        Lab2["Lab 2: 일변화 시뮬레이터<br/>(24h Timeline, 3D Horizon, Multi-Chart)"]
        Lab3["Lab 3: 계절별 남중고도<br/>(Celestial Sphere Dome, Day Length)"]
        Lab4["Lab 4: 태양 에너지양<br/>(Lambert Cosine Law, Sand Heat)"]
        Lab5["Lab 5: 계절 변화의 원인<br/>(Orbital Mechanics, 23.5° Axial Tilt)"]
    end

    subgraph Domain_Core ["핵심 도메인 및 데이터 (Domain & Data Layer)"]
        DataStore["Data Store (data.js)<br/>• 서울 태양 궤적 데이터<br/>• 계절별 일출/일몰 시간<br/>• 시간별 기온/그림자 실측치"]
        WorkbookEngine["Workbook Engine (workbook.js)<br/>• 실험관찰 퀴즈 은행<br/>• 자동 채점 및 해설 피드백"]
        TTS["Web Speech API TTS Guide"]
    end

    Header --> TabRouter
    TabRouter --> Lab1
    TabRouter --> Lab2
    TabRouter --> Lab3
    TabRouter --> Lab4
    TabRouter --> Lab5
    Lab1 & Lab2 & Lab3 & Lab4 & Lab5 <--> DataStore
    ModalHUD <--> WorkbookEngine
    Header --> TTS
```

---

## 3. 핵심 시뮬레이션 알고리즘 및 수학 모델

### 3.1 Lab 1: 태양 고도각 삼각비 계산
- 막대의 높이 \(H\)와 지표면에 생기는 그림자의 길이 \(L\) 사이의 기하학적 관계:
  $$\tan(\theta) = \frac{H}{L} \implies \theta = \arctan\left(\frac{H}{L}\right) \times \frac{180^\circ}{\pi}$$
- 각도기 가상 교구는 그림자 끝 지점 \((X_s, Y_s)\)에 대한 히트 테스트 및 자석 스냅(Magnetic Snap) 반경(25px) 알고리즘이 적용되어 있습니다.

### 3.2 Lab 2: 하루 동안의 태양 위치 및 지표면 투영
- 태양의 일주운동 고도 \(h(t)\)와 방위각 \(A(t)\)는 남중 시각 \(T_{\text{noon}} = 12.5\) (12시 30분)을 정점으로 하는 코사인 스플라인 모델을 사용합니다:
  $$h(t) = h_{\max} \cdot \cos\left(\frac{\pi (t - T_{\text{noon}})}{D}\right)$$
  *(여기서 \(D\)는 낮의 길이, \(h_{\max}\)는 당일 남중고도)*
- 기온 곡선 \(T(t)\)는 지표면이 태양 에너지를 흡수하여 가열되는 열관성(Thermal Inertia) 지연 시간(\(\approx 2\)시간)을 반영하여 14시 30분경 최고치에 도달하도록 모델링되었습니다:
  $$T(t) = T_{\min} + (T_{\max} - T_{\min}) \cdot \cos^{1.2}\left(\frac{\pi (t - 14.5)}{D + 2}\right)$$

### 3.3 Lab 3: 천구 돔(Celestial Sphere Dome) 3차원 투영
- 지평면 중심 관측자를 기준으로 반구형 천구를 2.5D 등각 투영(Isometric / Oblique Projection)으로 렌더링합니다:
  $$X_{\text{screen}} = X_c + R \cdot \cos(h) \cdot \sin(A)$$
  $$Y_{\text{screen}} = Y_c - R \cdot \left(\sin(h) \cdot \cos(\text{tilt}) - \cos(h) \cdot \cos(A) \cdot \sin(\text{tilt})\right)$$
- 춘분·추분(고도 53.0°), 하지(76.5°), 동지(29.5°)의 일주 경로를 독립된 천구 궤적 베지어 곡선으로 병렬 렌더링합니다.

### 3.4 Lab 4: 램버트 코사인 법칙(태양 고도와 단위 면적당 에너지)
- 태양 빛의 빔 폭이 \(W\)일 때, 지표면 경사각(고도 \(\theta\))에 따라 퍼지는 빛의 면적 \(S\)는:
  $$S(\theta) = \frac{W}{\sin\theta}$$
- 따라서 지표면 단위 면적당 도달하는 복사 에너지 밀도 \(I(\theta)\)는:
  $$I(\theta) = I_0 \cdot \sin\theta$$
- 시뮬레이터는 이 수식을 기반으로 고도가 낮을수록 빛이 넓게 퍼져 어두워지고, 모래의 승온 속도(\(\Delta T/\Delta t\))가 \(\sin\theta\)에 비례하도록 동역학 방정식을 구현했습니다.

### 3.5 Lab 5: 지구 자전축 경사(23.5°)와 공전 역학
- 태양을 중심으로 한 1년 공전 궤도 상의 진근점각(위치각) \(\phi \in [0, 2\pi]\):
  - 춘분(\(\phi = 0\)), 하지(\(\phi = \pi/2\)), 추분(\(\phi = \pi\)), 동지(\(\phi = 3\pi/2\))
- 자전축 벡터 \(\vec{A} = (\sin 23.5^\circ, -\cos 23.5^\circ, 0)\)가 공간상에서 평행을 유지한 채 공전함에 따라, 대한민국 위도(\(\lambda = 37.5^\circ\))에서의 남중고도:
  $$h_{\text{noon}} = 90^\circ - \lambda + \delta(\phi)$$
  *(여기서 적위 \(\delta(\phi) = 23.5^\circ \cdot \sin\phi\))*

---

## 4. 캔버스 고해상도(High-DPI) 렌더링 파이프라인

모든 실험실 캔버스는 브라우저 리사이즈 시 다음 파이프라인을 거칩니다:

```javascript
function resizeCanvas(canvas, ctx) {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  
  // 실제 물리 픽셀 버퍼 크기 확장
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  
  // 렌더링 컨텍스트 스케일 보정
  ctx.resetTransform();
  ctx.scale(dpr, dpr);
}
```

- 이를 통해 모바일/태블릿 레티나 디스플레이에서도 텍스트와 곡선이 깨짐 없이 1:1 픽셀 매핑 수준으로 선명하게 렌더링됩니다.

---

## 5. 이벤트 및 생명주기(Lifecycle) 관리

1. **Lazy Initialization (지연 초기화)**
   - 초기 진입 시에는 활성화된 탭(`lab1`)만 인스턴스를 생성하고, 다른 탭(`lab2`~`lab5`, `workbook`)은 사용자가 해당 탭을 최초로 클릭할 때 인스턴스화하여 메모리 및 초기 구동 시간을 극소화합니다.
2. **Animation Loop Control**
   - 애니메이션이 필요한 모듈(`lab4` 모래 가열 타이머, `lab5` 지구 자전/공전 루프)은 해당 탭이 활성화되어 있을 때만 `requestAnimationFrame` 또는 `setInterval`을 가동하고, 탭 전환 시 즉시 일시정지하여 CPU/배터리 소모를 방지합니다.
