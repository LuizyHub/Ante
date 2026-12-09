# Ante — Poetic Primitivism

핸드포크 타투이스트 **Ante**의 포트폴리오 프로토타입.
가격·일정·예약 등은 모두 목(mock) 데이터이며, 예약 폼은 실제로 전송되지 않습니다.

## 구성

- Vite + React + TypeScript, `motion`(애니메이션), `lenis`(부드러운 스크롤)
- `assets/` — 원본 사진 (도안 5, 작업 5)
- `scripts/process-images.mjs` — 원본 사진 → 웹용 이미지
  - 도안: 크라프트지 사진에서 **잉크 선만 투명하게 추출** (배경 평탄화 → 임계값 → 먼지 제거 → 자동 크롭)
  - 작업 사진: 640/1080/1600 반응형 WebP + 블러 플레이스홀더
  - 공유용 OG 이미지
- `scripts/fonts.mjs` — 사용하는 굵기·woff2만 담은 폰트 CSS 생성 (한글은 unicode-range 분할 로딩)
- `src/data/content.ts` — 모든 문구와 목 데이터
- `docs/` — **빌드 결과물 (GitHub Pages가 서빙)**

## 명령어

```bash
npm install
npm run dev       # 개발 서버
npm run images    # assets/ 사진을 다시 처리
npm run build     # 타입체크 후 docs/ 로 빌드
```

## GitHub Pages

Settings → Pages → Build and deployment → **Deploy from a branch** → `main` / `/docs` → Save.
잠시 후 https://luizyhub.github.io/Ante/ 에서 열립니다.
