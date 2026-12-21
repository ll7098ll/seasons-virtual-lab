<div align="center">

![계절의 변화 가상 실험실 Banner](./docs/assets/banner.svg)

# 계절의 변화 가상 실험실

**초등 6학년 과학 「계절의 변화」 태양 고도 · 그림자 · 남중고도 · 낮의 길이 인터랙티브 천문 실험실**  
*Interactive Astronomy Virtual Lab for Seasons, Solar Altitude & Day Length*

![HTML5](https://img.shields.io/badge/HTML5-Zero_Dependency-E34F26?style=flat-square&logo=html5&logoColor=white) ![Astronomy](https://img.shields.io/badge/Astronomy-5_Virtual_Labs-D97706?style=flat-square) ![Grade](https://img.shields.io/badge/Grade-초등_6학년_2학기-0284C7?style=flat-square) [![License: MIT](https://img.shields.io/badge/License-MIT-D97706?style=flat-square)](./LICENSE) [![Deploy](https://github.com/ll7098ll/seasons-virtual-lab/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/ll7098ll/seasons-virtual-lab/actions/workflows/deploy-pages.yml) [![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-D97706?style=flat-square&logo=githubpages&logoColor=white)](https://ll7098ll.github.io/seasons-virtual-lab/)

[🌐 라이브 데모](https://ll7098ll.github.io/seasons-virtual-lab/) · [✨ 핵심 기능](#-핵심-기능) · [🔄 아키텍처](#-아키텍처-및-워크플로) · [🚀 빠른 시작](#-빠른-시작-getting-started) · [📁 프로젝트 구조](#-프로젝트-구조)

</div>

---

## ✨ 핵심 기능

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="./docs/assets/icons/f1.svg" width="32" align="left" hspace="10" alt="교과서 5대 핵심 실험 완벽 구현" />
      <strong>교과서 5대 핵심 실험 완벽 구현</strong><br/><br/>
      태양 고도 측정, 하루 동안의 변화, 계절별 남중고도, 태양 에너지 면적 비교, 자전축 기울기(23.5°) 실험을 모두 수록했습니다.
    </td>
    <td width="50%" valign="top">
      <img src="./docs/assets/icons/f2.svg" width="32" align="left" hspace="10" alt="실시간 태양 고도·그림자·기온 상관 분석" />
      <strong>실시간 태양 고도·그림자·기온 상관 분석</strong><br/><br/>
      시간과 절기(춘분·하지·추분·동지)를 슬라이더로 움직이며 그림자 길이와 낮의 길이 변화를 즉시 비교합니다.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="./docs/assets/icons/f3.svg" width="32" align="left" hspace="10" alt="단위 면적당 태양 에너지 직관 시각화" />
      <strong>단위 면적당 태양 에너지 직관 시각화</strong><br/><br/>
      빛의 입사각에 따라 지표면에 도달하는 태양 복사 에너지 밀도가 달라지는 원리를 애니메이션으로 증명합니다.
    </td>
    <td width="50%" valign="top">
      <img src="./docs/assets/icons/f4.svg" width="32" align="left" hspace="10" alt="내장형 탐구 워크북 &amp; 무빌드 초고속 로드" />
      <strong>내장형 탐구 워크북 & 무빌드 초고속 로드</strong><br/><br/>
      의존성 없는 순수 HTML/CSS/JS 구조로 어떤 학교 기기에서도 1초 이내에 로드되며 워크북으로 학습을 정리합니다.
    </td>
  </tr>
</table>

---

## 🔄 아키텍처 및 워크플로

<div align="center">

![계절의 변화 가상 실험실 Architecture & Workflow](./docs/assets/architecture.svg)

</div>

---

## 🌟 프로젝트 특징

- 📐 **100% 무설치 웹 구동**: 별도 앱이나 플러그인 설치 없이 태블릿, PC, 스마트폰 브라우저에서 즉시 실행
- 🖐️ **직접 조작하는 인터랙티브 실험**: 마우스 드래그 및 터치로 태양의 위치, 각도기, 시간 슬라이더, 지구 궤도를 직접 조작
- 📊 **실시간 데이터 동기화**: 조작하는 즉시 태양 고도각, 그림자 길이, 지표면 온도, 천구 궤적이 실시간으로 계산 및 그래프 연동
- 📝 **디지털 실험관찰 활동지 탑재**: 교과서 실험관찰 필수 핵심 개념을 퀴즈로 풀고 즉시 자동 채점 및 피드백 제공
- 🔊 **교과 핵심 TTS 음성 안내**: 초등학생의 눈높이에 맞춘 Web Speech API 음성 나레이션 지원
- ⚡ **외부 의존성 제로(Zero-dependency)**: 순수 HTML5, CSS3, Vanilla JavaScript(ES6+)로 제작되어 로딩 속도가 매우 빠르고 안정적

---

## 🧪 5대 가상 실험실 안내

| 실험 번호 | 실험실 이름 | 교과서 연계 | 핵심 탐구 내용 및 인터랙션 |
| :---: | :--- | :--- | :--- |
| **Lab 1** | **태양 고도 측정** | 과학 14~15쪽<br>실관 6~8쪽 | • 막대와 그림자, 실, 각도기를 직접 드래그하여 각도 측정<br>• 『그림자 끝 맞추기』 자동 스냅 기능 지원<br>• 삼각비(\(\tan\theta = h/L\)) 기반의 정밀한 고도각 실시간 계산 |
| **Lab 2** | **고도 · 그림자 · 기온** | 과학 16~17쪽<br>실관 9~10쪽 | • 하루(06:00~18:00) 동안의 변화를 타임 슬라이더로 탐색<br>• 태양의 방위각 궤적과 지표면 그림자 3D 투영 시뮬레이션<br>• 고도-그림자-기온 간의 위상차(남중 12:30 ↔ 최고기온 14:30) 꺾은선 그래프 |
| **Lab 3** | **계절별 남중고도** | 과학 18~21쪽<br>실관 11~13쪽 | • 춘분/추분, 하지, 동지의 태양 궤적을 3차원 반구(천구 돔)에 시각화<br>• 계절별 남중고도 비교: 하지(76.5°) > 춘·추분(53.0°) > 동지(29.5°)<br>• 계절에 따른 낮의 길이(일조 시간) 및 출몰 방위각 변화 확인 |
| **Lab 4** | **태양 에너지양** | 과학 22~23쪽<br>실관 14쪽 | • 전등(태양)의 경사각에 따른 지표면 도달 면적 및 모래 가열 실험<br>• 동일한 빛 에너지가 닿는 면적비(\(1/\sin\theta\)) 인터랙티브 렌더링<br>• 고도가 높을수록 단위 면적당 에너지가 집중되어 기온이 높아지는 원리 증명 |
| **Lab 5** | **계절 변화의 까닭** | 과학 24~29쪽<br>실관 15~16쪽 | • 지구의 공전 궤도 및 자전축 기울기(23.5°) 토글 시뮬레이션<br>• 자전축이 수직일 때 vs 기울어진 채 공전할 때의 계절별 남중고도 비교<br>• 북반구와 남반구의 계절 반대 현상 직관적 확인 |

---

## 💻 빠른 시작 (Getting Started)

### 1. 로컬에서 바로 실행하기
본 프로젝트는 순수 정적 웹 애플리케이션이므로 별도의 빌드 과정이 필요 없습니다.

```bash
# 1) 저장소 복제 (Clone)
git clone https://github.com/ll7098ll/seasons-virtual-lab.git

# 2) 디렉토리 이동
cd seasons-virtual-lab

# 3) 브라우저로 index.html 파일 바로 열기
# (Windows)
start index.html
# (macOS)
open index.html
```

### 2. 로컬 개발 서버 실행 (선택 사항)
Node.js 내장 서버를 이용해 로컬 포트에서 구동할 수도 있습니다.
```bash
# 로컬 개발 서버 시작 (포트 3000 기본)
npm start
# 브라우저에서 http://localhost:3000 접속
```

---

## 🚀 Netlify에 10초 만에 무료 배포하기

### 방법 A. Netlify 드래그 앤 드롭 (가장 쉬움)
1. [Netlify](https://www.netlify.com/)에 로그인합니다.
2. Netlify 대시보드의 **Sites** 메뉴로 이동합니다.
3. 이 레포지토리의 `github-upload` 폴더(또는 루트 폴더)를 화면 하단의 **"Drag and drop your site output folder here"** 영역에 끌어다 놓습니다.
4. 10초 내로 전 세계에 서비스되는 고유 URL(`https://random-name.netlify.app`)이 즉시 생성됩니다!

### 방법 B. GitHub 저장소 연동 (추천: 자동 배포/CI-CD)
1. 이 프로젝트를 본인의 GitHub 저장소에 푸시합니다.
2. Netlify에서 **"Add new site" > "Import an existing project"** 클릭 후 **GitHub**를 선택합니다.
3. 해당 저장소를 선택하고 다음 설정으로 배포합니다:
   - **Base directory**: (공백)
   - **Build command**: (공백)
   - **Publish directory**: `.`
4. **Deploy** 버튼을 누르면 배포 완료! 이후 GitHub에 코드를 `git push`할 때마다 Netlify가 자동으로 사이트를 갱신합니다.

> 📖 더욱 자세한 배포 팁과 커스텀 도메인 설정은 [배포 가이드(docs/DEPLOYMENT_GUIDE.md)](docs/DEPLOYMENT_GUIDE.md)를 참고하세요.

---

## 📂 프로젝트 구조

```text
seasons-virtual-lab/
├── index.html                   # 메인 애플리케이션 진입점 (대시보드 UI)
├── package.json                 # 프로젝트 메타데이터 및 로컬 실행 스크립트
├── netlify.toml                 # Netlify 호스팅 배포 및 보안/캐시 설정
├── .gitignore                   # Git 추적 제외 목록
├── LICENSE                      # MIT 라이선스
├── README.md                    # 프로젝트 메인 문서
├── css/
│   └── style.css                # 모던 반응형 테마 및 레이아웃 스타일시트
├── js/
│   ├── data.js                  # 서울 기준 일출/일몰, 고도, 기온 관측 데이터셋
│   ├── lab1_altitude.js         # [Lab 1] 태양 고도 측정기 인터랙션 로직
│   ├── lab2_daily_change.js     # [Lab 2] 고도·그림자·기온 일변화 그래프 및 3D 뷰
│   ├── lab3_seasonal_altitude.js# [Lab 3] 계절별 천구 돔 궤적 및 일조 시뮬레이션
│   ├── lab4_solar_energy.js     # [Lab 4] 고도별 단위 면적당 빛 에너지 분산 모델
│   ├── lab5_season_cause.js     # [Lab 5] 자전축 기울기와 지구 공전 궤도 모델
│   └── workbook.js              # 디지털 실험관찰 퀴즈 모달 및 채점 엔진
└── docs/                        # 상세 개발 및 교육 연계 문서
    ├── ARCHITECTURE.md          # 시스템 아키텍처 및 캔버스 렌더링 엔진 명세
    ├── CURRICULUM_GUIDE.md      # 초등 6-2 과학 교과 연계 교수학습 지도안
    ├── DEPLOYMENT_GUIDE.md      # GitHub 업로드 및 Netlify 배포 매뉴얼
    └── CONTRIBUTING.md          # 오픈소스 기여 가이드 및 코드 컨벤션
```

---

## 📚 개발 및 교육 관련 상세 문서

- 🏗️ **[시스템 아키텍처 문서 (ARCHITECTURE.md)](docs/ARCHITECTURE.md)**: 모듈 분리 원칙, 반응형 캔버스 DPI 스케일링, 천문 좌표 수학 공식 안내
- 👩‍🏫 **[교과 연계 지도서 (CURRICULUM_GUIDE.md)](docs/CURRICULUM_GUIDE.md)**: 2015/2022 개정 교육과정 성취기준, 차시별 지도 흐름, 핵심 오개념 해설
- 🚢 **[배포 가이드 (DEPLOYMENT_GUIDE.md)](docs/DEPLOYMENT_GUIDE.md)**: Git CLI/GitHub Desktop 업로드부터 Netlify 커스텀 도메인 연결까지
- 🤝 **[기여 가이드 (CONTRIBUTING.md)](docs/CONTRIBUTING.md)**: 버그 제보, 기능 개선 요청 및 코드 스타일 규칙

---

## 🎯 교육과정 연계

- **대상 학년**: 초등학교 6학년 2학기
- **교과 및 단원**: 과학 1단원 「계절의 변화」
- **관련 성취기준**:
  - `[6과09-01]` 하루 동안 태양의 고도, 그림자 길이, 기온을 측정하여 이들 사이의 관계를 찾을 수 있다.
  - `[6과09-02]` 계절에 따른 태양의 남중 고도, 낮과 밤의 길이, 기온의 변화를 설명할 수 있다.
  - `[6과09-03]` 지구 자전축의 기울기에 따른 계절의 변화를 모형실험을 통해 설명할 수 있다.

---

## 📄 라이선스 (License)

본 프로젝트는 **[MIT License](LICENSE)** 를 따릅니다. 교육적 목적 및 비상업적/상업적 용도로 자유롭게 수정, 활용 및 배포하실 수 있습니다.
