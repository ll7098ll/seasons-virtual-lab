# 🤝 기여 가이드라인 (CONTRIBUTING.md)

**「계절의 변화 가상 실험실」** 프로젝트에 관심을 가져주셔서 감사합니다!  
본 프로젝트는 전국의 초등학교 교사, 에듀테크 개발자, 학생들이 함께 참여하여 더 나은 디지털 과학 교육 환경을 만들어가는 오픈소스 프로젝트입니다.

---

## 💡 기여할 수 있는 분야

- 🐛 **버그 제보**: 시뮬레이션 계산 오차, 브라우저 화면 깨짐, 모바일 터치 오작동 제보
- ✨ **새로운 기능 제안**: 추가 탐구 기능, 교사용 대시보드 연동, 새로운 퀴즈 문항 추가
- 📖 **문서 개선**: 교과 지도 팁, 오개념 설명 보완, 오탈자 수정
- 🎨 **디자인 및 사용성 개선**: 접근성(Accessibility) 향상, UI 인터랙션 피드백 개선

---

## 🛠️ 개발 환경 설정 및 로컬 실행

1. 저장소를 포크(Fork)하고 로컬에 클론합니다.
   ```bash
   git clone https://github.com/<your-username>/seasons-virtual-lab.git
   cd seasons-virtual-lab
   ```
2. 별도의 `npm install`이나 빌드 단계가 필요 없습니다.
3. 로컬 서버를 실행하여 실시간으로 확인합니다:
   ```bash
   npm start
   # http://localhost:3000 접속
   ```

---

## 📜 코드 스타일 및 컨벤션

### 1. 외부 의존성 지양 (Zero-Dependency)
- CDN이나 외부 npm 라이브러리 추가는 지양하며, 브라우저 표준 Web API(Canvas 2D, Web Speech API 등)를 우선 활용합니다.

### 2. JavaScript 규칙
- ES6+ 문법(Class, const/let, Arrow Function, Template Literals)을 준수합니다.
- 각 실험실 모듈(`Lab1`~`Lab5`)은 독립된 클래스로 캡슐화되어야 하며, 다른 실험 모듈에 직접 의존하지 않고 `data.js`를 통해 데이터를 공유합니다.
- 천문/물리 계산에는 단위(도: °, 센티미터: cm, 섭씨: ℃)를 명시적으로 주석 처리합니다.

### 3. CSS 규칙
- 가독성 높은 클래스 네이밍(`btn-header-tool`, `lab-panel`, `stage-card`)을 유지합니다.
- 고정 픽셀 높이 대신 CSS Flexbox 및 Grid 기반으로 다양한 화면 크기에 유연하게 반응하도록 작성합니다.

---

## 🔀 Pull Request (PR) 절차

1. 새로운 작업을 위한 기능 브랜치를 생성합니다.
   ```bash
   git checkout -b feature/awesome-feature
   # 또는
   git checkout -b fix/canvas-touch-bug
   ```
2. 변경 사항을 커밋합니다. (Conventional Commits 권장)
   - `feat: 새로운 기능 추가`
   - `fix: 버그 수정`
   - `docs: 문서 수정`
   - `style: 코드 스타일/서식 수정`
   - `refactor: 코드 리팩토링`
3. 원격 저장소로 푸시하고 GitHub에서 **Pull Request**를 생성합니다:
   ```bash
   git push origin feature/awesome-feature
   ```
4. PR 템플릿에 따라 변경 내용과 테스트 결과를 명확히 작성해 주세요.

---

## 💬 문의 및 피드백

질문이나 제안 사항이 있으시면 GitHub **Issues** 탭에 등록해 주시면 빠르게 검토 후 답변드리겠습니다. 학생들을 위한 교육 나눔에 함께해 주셔서 진심으로 감사드립니다!
