# 🚀 GitHub 업로드 및 Netlify 배포 가이드 (DEPLOYMENT_GUIDE.md)

본 문서는 **「계절의 변화 가상 실험실」** 프로젝트를 GitHub에 안전하게 업로드하고, **Netlify**를 통해 전 세계 학생들이 접속할 수 있는 무료 웹 사이트로 배포하는 전체 과정을 초보자도 쉽게 따라 할 수 있도록 정리한 매뉴얼입니다.

---

## 📌 배포 전 준비 사항 및 폴더 선택

본 프로젝트에는 교과서 PDF 및 스캔 이미지 등의 대용량 참고자료가 제외된 **GitHub/Netlify 배포 전용 폴더(`github-upload/`)**가 준비되어 있습니다.

- **권장 사항**:
  - GitHub에 리포지토리를 만들 때는 **`github-upload` 폴더 내부의 내용**을 올리거나,
  - 프로젝트 루트를 올릴 경우 이미 준비된 `.gitignore`를 통해 대용량 PDF와 불필요한 파일이 자동으로 제외되도록 설정되어 있습니다.

---

## Part 1. GitHub에 소스코드 업로드하기

### 방법 1. Git 커맨드라인(CLI)으로 업로드 (가장 권장)

터미널(PowerShell, CMD 또는 Git Bash)을 열고 아래 명령어를 순서대로 실행합니다.

```bash
# 1. 배포 전용 폴더로 이동 (또는 프로젝트 루트에서 실행)
cd github-upload

# 2. 로컬 Git 저장소 초기화
git init

# 3. 모든 파일 스테이징
git add .

# 4. 첫 번째 커밋 생성
git commit -m "feat: Initial release of Seasons Virtual Lab for Elementary Science 6-2"

# 5. 기본 브랜치를 main으로 설정
git branch -M main

# 6. GitHub에서 새로 생성한 원격 저장소 주소 연결
# (예: https://github.com/<your-username>/seasons-virtual-lab.git)
git remote add origin https://github.com/<your-username>/seasons-virtual-lab.git

# 7. GitHub로 푸시
git push -u origin main
```

---

### 방법 2. GitHub Desktop 프로그램을 이용한 업로드 (GUI 방식)

1. [GitHub Desktop](https://desktop.github.com/)을 다운로드하여 설치하고 로그인합니다.
2. 상단 메뉴에서 **File > Add Local Repository...**를 클릭합니다.
3. `github-upload` 폴더를 선택합니다. ("This directory does not appear to be a Git repository" 경고가 뜨면 **Create a Repository** 링크를 클릭합니다).
4. 좌측 하단 Summary에 `Initial commit`을 입력하고 **Commit to main**을 클릭합니다.
5. 상단의 **Publish repository** 버튼을 클릭하여 GitHub에 공개(Public)로 게시합니다.

---

## Part 2. Netlify로 웹 사이트 무료 배포하기

Netlify는 정적 웹사이트를 가장 빠르고 안정적으로 호스팅해주는 글로벌 클라우드 플랫폼으로, **무료 요금제(Free Tier)**로도 학교 및 개인 프로젝트에 충분한 트래픽을 지원합니다.

---

### 🌟 옵션 A: 드래그 앤 드롭으로 10초 만에 배포 (가장 빠름!)

Git 명령어나 계정 연동 없이 즉시 웹 사이트를 생성하는 방법입니다.

1. 웹 브라우저에서 **[Netlify 공식 홈페이지](https://www.netlify.com/)**에 접속하여 무료 회원가입/로그인합니다.
2. 로그인 후 상단 **Sites** 탭으로 이동합니다.
3. 탐색기에서 작업 폴더의 **`github-upload` 폴더**를 마우스로 잡고, Netlify 화면 아래의 **"Drag and drop your site output folder here"** 박스 안으로 끌어다 놓습니다.
4. 업로드가 즉시 진행되며, **10초 이내에 라이브 URL이 생성**됩니다! (예: `https://quirky-curie-12345.netlify.app`)

---

### 🌟 옵션 B: GitHub 저장소 연동 CI/CD 배포 (추천!)

코드를 수정하고 `git push`할 때마다 Netlify가 알아서 자동으로 사이트를 최신 상태로 업데이트해 줍니다.

1. Netlify 대시보드에서 **"Add new site" > "Import an existing project"**를 클릭합니다.
2. Git 프로바이더로 **GitHub**를 선택하고 계정을 인증합니다.
3. Part 1에서 생성한 `seasons-virtual-lab` 저장소를 검색하여 선택합니다.
4. 배포 설정을 확인합니다:
   - **Branch to deploy**: `main`
   - **Base directory**: (비워둠)
   - **Build command**: (비워둠 - 정적 사이트이므로 빌드 불필요)
   - **Publish directory**: `.`
5. **[Deploy site]** 버튼을 클릭합니다.
6. 10~20초 후 배포가 완료되며 고유 URL이 생성됩니다.

---

### 🌟 옵션 C: Netlify CLI 명령어로 배포

```bash
# 1. Netlify CLI 글로벌 설치
npm install -g netlify-cli

# 2. Netlify 로그인
netlify login

# 3. 배포 폴더로 이동하여 즉시 프로덕션 배포
cd github-upload
netlify deploy --prod --dir=.
```

---

## Part 3. 배포 후 설정 및 학교 현장 활용 팁

### 1. 사이트 이름(서브도메인) 예쁘게 변경하기
기본 생성되는 임의의 주소(예: `brave-raman-a1b2c3.netlify.app`)를 기억하기 쉬운 주소로 바꿀 수 있습니다.

1. Netlify 대시보드의 **Site configuration** > **General** > **Site details**로 이동합니다.
2. **"Change site name"** 버튼을 클릭합니다.
3. 원하는 주소 입력: 예) `seasons-lab-6-2`  
   👉 이제 **`https://seasons-lab-6-2.netlify.app`** 으로 접속할 수 있습니다!

### 2. HTTPS (SSL 보안 인증서) 자동 적용 확인
- Netlify는 Let's Encrypt 무료 SSL 인증서를 자동 발급하므로 모든 학생 기기에서 `https://` 보안 연결이 완벽 지원됩니다.
- 카메라, 마이크를 요구하지 않는 순수 학습 도구이므로 학생 프라이버시 보호 규정을 준수합니다.

### 3. 교실 수업용 QR 코드 생성 요령
1. 완성된 Netlify 사이트 URL을 복사합니다.
2. 크롬(Chrome) 브라우저 주소창 우측의 **[QR 코드 만들기]** 아이콘을 클릭하거나, 네이버/구글 QR코드 생성기를 이용합니다.
3. 생성된 QR 코드를 인쇄하여 교실 칠판에 부착하거나 학습지에 인쇄하면 학생들이 크롬북/태블릿 카메라로 1초 만에 실험실에 입장할 수 있습니다.

---

## 🛠️ 문제 해결 (Troubleshooting)

| 문제 상황 | 원인 | 해결 방법 |
| :--- | :--- | :--- |
| **사이트 접속 시 404 Page Not Found** | 루트에 `index.html`이 없거나 Publish directory가 잘못 지정됨 | `netlify.toml`의 `publish = "."` 설정을 확인하고, 드래그 앤 드롭 시 `index.html`이 바로 들어있는 폴더를 올렸는지 확인합니다. |
| **스타일이나 스크립트가 깨짐** | 파일 경로 대소문자 불일치 또는 캐시 문제 | 파일명이 `css/style.css`, `js/data.js` 등 상대경로로 정확히 작성되어 있습니다. 브라우저에서 강력 새로고침(`Ctrl + F5` 또는 `Cmd + Shift + R`)을 시도합니다. |
| **GitHub에 파일이 안 올라가요** | 파일 용량이 100MB를 초과하는 대용량 파일 존재 | 원본 폴더의 `science_6-2-1.pdf` 등 무거운 PDF가 포함되지 않도록 꼭 `github-upload` 폴더를 사용하세요. |
