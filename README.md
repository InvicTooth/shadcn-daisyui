# shadcn → daisyUI

shadcn/create의 디자인을 실제 daisyUI 컴포넌트로 미리 보고, 다른 프로젝트에 적용할 테마 CSS를 생성하는 정적 앱입니다. 기존 `daisy-shadcn-theme-builder.html`의 화면과 생성기를 Vite + TypeScript 프로젝트로 옮겼습니다.

## 개발

```sh
mise install
bun install --frozen-lockfile
bunx --bun @puppeteer/browsers install chrome@stable --path "$HOME/.cache/chrome-for-testing"
mise run dev
```

일상적인 코드 검사는 저장소 루트에서 `mise run check:fast`로 실행합니다. 브라우저를 실행하지 않고 Biome, TypeScript, Bun 테스트, 프로덕션 빌드를 확인합니다. 테마 변수·번역·프리셋, HTML 구조의 컴포넌트 누락과 공식 원본에서 재컴파일한 생성 CSS의 일치를 검사합니다. 구조 검사는 Bun의 HTMLRewriter를 사용하며 별도 DOM 라이브러리는 설치하지 않습니다.

전체 검사는 `mise run check`로 실행합니다. 빠른 검사 다음에 Playwright를 실행하며, `mise run check:browser`도 같은 사전 검사와 빌드를 포함합니다. UI·어댑터·스타일·의존성 변경을 검토할 때 전체 검사를 실행합니다. 업데이트 직후에는 빠른 검사를, 배포 전에는 전체 검사를 실행합니다. 글자 잘림·겹침·포커스·실제 CSS 적용 결과는 브라우저 검사 범위입니다.

브라우저 시험은 설치된 Chrome for Testing을 사용하며 `CHROME_EXECUTABLE_PATH`로 실행 파일을 지정할 수도 있습니다. 공식 원본 CSS의 비교 기준은 `tests/fixtures/shadcn/`에 보관하므로 검사에 네트워크가 필요하지 않습니다.

## 업데이트

```sh
mise run update
```

- 패키지: Bun으로 최신 버전을 갱신하고 `bun.lock`에 고정합니다.
- `scripts/sync-shadcn.ts`가 shadcn 공식 저장소에서 Create 기본 스타일, 스타일 표시 순서, 팔레트, 반경과 프리셋 값의 인코딩 순서를 읽습니다. 사용 커밋과 검토한 컴포넌트 규칙의 지문은 `src/data/themes.json`이 소유합니다. 특정 커밋은 `bun run scripts/sync-shadcn.ts <전체 SHA>`로 지정합니다.
- `scripts/compile-profile.ts`가 shadcn의 `style-*.css`에서 컴포넌트 치수, 반경, 여백, 아이콘 크기, 그림자, 포커스와 오류 상태 등을 추출합니다. 동기화 시 설치된 Tailwind로 치수를 계산해 `src/data/profiles.json`을 생성합니다. 매핑을 변경할 때는 생성기와 `src/adapter.ts`를 수정합니다.
- 추출 대상 값만 바뀌면 기존 지문과 대조한 원본을 기준으로 자동 갱신합니다. 매핑 밖의 규칙이 바뀌면 파일을 쓰기 전에 중단됩니다. 이 경우 기존 `tests/fixtures/shadcn/style-*.css`와 새 원본의 차이를 검토하고, 필요한 매핑을 반영한 뒤 해당 스타일의 `styleHashes`를 갱신해 동기화를 다시 실행합니다. 빠른 검사는 저장한 원본에서 프로필과 컴포넌트 CSS를 재생성해 두 결과를 비교합니다.
- 추가 컴포넌트: 대응하는 원본 규칙을 재컴파일합니다. 기존 대응 규칙이 삭제되면 `componentRules` 검사에서 중단합니다. 프리셋 형식이 바뀌면 `presetFormatHash` 검사에서 중단하므로 `src/presets.ts`의 호환성을 검토해야 합니다.
- 검증 기준: 동기화한 커밋의 원본 스타일 8개와 카드 목록도 함께 갱신합니다. 설치된 daisyUI 모듈의 예제 누락, 공식 카드의 추가·삭제, 원본과 매핑한 외형의 차이는 전체 검사에서 확인합니다. 원본 파일을 직접 수정해 검사에 맞추지 않습니다.

업데이트한 의존성·데이터·생성물·lockfile은 함께 관리합니다. 일반 빌드는 네트워크에서 최신 데이터를 읽지 않습니다.

## Cloudflare 정적 배포

```sh
mise run deploy:check
```

Vite의 `dist/`를 Cloudflare CLI의 assets-only 배포로 검증합니다. 이 명령은 업로드하거나 배포하지 않으며 계정 인증이 필요하지 않습니다.

실제 배포 시 `cloudflare.config.ts`의 Worker 이름을 확인하고 다음을 실행합니다.

```sh
node node_modules/cf/bin/cf auth login
mise run deploy
```

배포 명령은 전체 검사를 먼저 실행합니다. Cloudflare CLI는 Node.js로 실행하며, 앱 개발·패키지·동기화 작업은 Bun을 사용합니다. CI에서는 `bun install --frozen-lockfile` 후 `mise run deploy`를 실행하고 `CLOUDFLARE_API_TOKEN`과 `CLOUDFLARE_ACCOUNT_ID`를 환경 변수로 제공합니다. 토큰은 소스에 넣지 않습니다.

## 지원 범위

이 도구는 daisyUI가 제공하는 컴포넌트와 테마 설정에 shadcn 디자인을 대응시킵니다. daisyUI에 없는 위젯을 새로 구현하거나 별도 컴포넌트 라이브러리를 생성하지 않습니다.

- Nova, Vega, Maia, Lyra, Mira, Luma, Rhea, Sera와 7개 기본색, 17개 강조색을 라이트·다크 모드에서 지원합니다. 첫 실행과 초기화는 shadcn Create의 기본 스타일을 따릅니다. Lyra와 Sera는 직각으로 표시하고, 다른 스타일로 돌아가면 선택한 반경을 다시 적용합니다.
- 반경, 메뉴 4종(기본·반전·각 반투명), 강조 방식, RTL, 버튼 포인터 설정. 글꼴·아이콘 라이브러리·별도 차트 색상 선택은 제공하지 않습니다. 내보낸 테마는 대상 프로젝트의 글꼴을 상속합니다.
- 설치된 daisyUI 테마의 공통 변수 28개를 모든 스타일·모드에서 제공합니다. 공통 색상은 `--color-primary` 등 daisyUI 변수를 직접 참조하므로 대상 테마에서 해당 변수를 덮어쓰면 보정 컴포넌트에도 반영됩니다. 대응 관계는 `src/tokens.ts`가 소유합니다. 카드·팝오버의 바탕과 글자색, 보조 글자색·테두리·입력 테두리·포커스 링·기준 반경은 daisyUI에 같은 역할의 공통 변수가 없어 `--sc-*` 확장 변수로 유지합니다.
- ‘테마 변수만’은 daisyUI 공통 변수 28개로 구성하며, 반경 계산식에 기준값을 직접 넣습니다. 기본 내보내기는 버튼·입력·카드·알림·채팅·표·모달·메뉴·OTP 등의 외형 보정도 포함합니다. daisyUI에만 있는 요소는 공통 토큰과 프로젝트의 보완 규칙을 사용합니다.
- 전체 CSS는 `@scope`로 중첩된 `data-theme` 경계에서 보정 규칙을 끊습니다. 원본의 다크 모드 전용 규칙은 `@container style(--ad-mode: dark)`로 현재 테마를 따릅니다. 두 기능을 지원하는 브라우저에서 전체 보정을 사용할 수 있습니다. 포커스·그림자에 필요한 Tailwind 속성 등록은 전역에 유지합니다.
- `scripts/component-map.ts`는 shadcn 원본 규칙과 실제 daisyUI 선택자의 대응을 소유합니다. `scripts/sync-shadcn.ts`는 이를 컴파일해 `src/data/component-styles.json`에 저장합니다. 모든 컴포넌트의 치수를 shadcn과 동일하게 재현하는 것은 아니며 별도 매핑이 없는 부분은 daisyUI의 기본 구조를 사용합니다.
- Calendar는 daisyUI의 cally/react-day-picker/vc 통합 선택자에 CSS만 대응합니다. 달력 라이브러리를 내장하거나 자체 달력을 구현하지 않습니다. 미리보기의 날짜 선택은 공식 문서에 안내된 native date input을 사용하며 펼침 화면은 브라우저가 담당합니다.
- 콤보박스·Command·Context Menu·Resizable·Hover Card·별도 Sheet 위젯을 제공하지 않습니다. 모달과 드로어는 daisyUI의 `modal`, `drawer` 구조를 사용합니다. 표 정렬·검색·페이지 데이터 처리 등 서비스 동작도 추가하지 않습니다.
- shadcn 예제 탭은 공식 조합 예제를 daisyUI로 재구성한 화면입니다. shadcn React 컴포넌트를 실행하는 원본 비교 화면은 아닙니다. 01에는 공식 33개 중 31개, 02에는 공식 31개 중 23개 조합을 제공합니다. 폼·카드·목록·알림·빈 상태 등 기본 요소의 조합을 포함합니다. QR·별도 차트·실시간 파형·폰트/아이콘 선택 예제의 제외 이유는 `src/data/preview-exclusions.json`, `composition-exclusions.json`이 소유합니다.
- daisyUI 예제 탭에는 46개 예제가 있습니다. 단일 버튼·토글 등 작은 예제는 내용 폭대로 모아 배치하고, 폼·표 등은 다단으로 쌓습니다. 버튼 변형은 넓은 영역에서 함께 비교합니다. 설치된 61개 daisyUI 컴포넌트 모듈과 join·theme-controller의 예제 누락을 검사하며, Calendar는 위의 CSS 통합 범위로 구분합니다. 새 모듈이 설치되면 대응 예제를 추가해야 검사가 통과합니다.
- Join의 `--join-r`와 모서리별 반경 설정, 탭의 `aria-current` 활성 상태를 보존합니다. 메뉴 예제는 페이지형 하위 메뉴와 메가메뉴의 일반 링크·버튼·팝오버 조합을 포함하며, 아이콘 없는 알림과 동작 버튼도 제공합니다. 모션 감소 환경에서는 보정한 전환을 끄고, 고대비 환경에서는 시스템 색상으로 포커스·비활성 상태·체크 표시를 구분합니다. 검증은 Chrome의 환경 에뮬레이션 범위입니다.
- CSS 가져오기, 옵션 잠금·Shuffle·초기화·자동 저장, 실행 취소·다시 실행, 동작 검색을 제공합니다.
- 영어·한국어 UI와 HTML 예제를 제공합니다. 저장한 언어를 우선하고, 처음 방문하면 브라우저의 첫 지원 언어를 따르며 그 외에는 영어로 표시합니다. globe 아이콘 메뉴에서 언어를 선택하며, 언어 설정은 테마 프리셋과 별도로 저장합니다. 번역 원본은 `src/locales/ko-KR.json`, `en-US.json`입니다.
- 프리셋 JSON 저장·파일 불러오기, `dc1.` 코드·공유 URL, 공식 shadcn `a`/`b` 프리셋 코드를 지원합니다. JSON의 `ui-sdk-vega`와 같은 스타일 이름은 접두사를 제거해 적용합니다. 입력과 압축 해제 결과는 각각 250KB까지 허용합니다. 대응하지 않는 폰트·아이콘·차트 설정은 무시합니다. 공유 설정은 URL fragment에 담습니다.
- 내보내기: Tailwind + daisyUI 테마 플러그인 CSS, Plain CSS, 테마 변수만, daisyUI HTML 예제. CSS의 보정 규칙은 선택한 테마에 한정됩니다. 프레임워크 선택·프로젝트 생성·ZIP·아이콘 내보내기는 제공하지 않습니다.
- shadcn에 없는 상태색과 추가 크기는 daisyUI용 매퍼 정책입니다. `success`·`warning` 등의 명시적인 색상 변형, soft·outline 버튼/배지, 추가 선택자 크기를 보존합니다. 테마 컨트롤러는 플러그인 CSS와 Plain CSS에서 사용할 수 있습니다. 미리보기의 배치·차트·사이드바 장식용 토큰은 테마 CSS에 포함되지 않습니다.
- 설정과 CSS 생성은 브라우저에서 처리합니다. 계정·DB·서버 API는 사용하지 않습니다.
- 일반 폼 편집, 텍스트 선택·복사, 스크롤과 브라우저 확대를 유지합니다. Chrome 데스크톱 및 모바일 viewport를 시험하며 iOS/Safari 실기기는 별도 검증이 필요합니다.

검사는 예제에 선언된 각 daisyUI 모듈이 HTML 구조에 있는지 브라우저 없이 확인하고, 브라우저에서 전체 갤러리가 렌더링되는지도 확인합니다. Calendar는 CSS 통합 예외로 명시합니다. 전체 갤러리의 색상·반경·폰트와 내보낸 CSS를 8개 스타일의 라이트·다크에서 비교하며, Stack·OTP·Countdown·Diff·Hover gallery는 같은 가용 폭에서 자식 요소의 상대 위치와 크기도 비교합니다. 갤러리 배치 자체는 내보내는 CSS의 일부가 아닙니다.

공식 원본 CSS를 독립 컴파일해 주요 외형·포커스 링·오류·미선택/선택·손잡이·표의 44개 비교 조건을 검사합니다. 버튼은 같은 커밋의 기본 컴포넌트 클래스도 포함합니다. 투명한 그림자 레이어는 제거해 비교하되 실제로 그려지는 그림자는 유지합니다. 영어·한국어, 390/768/1440px 화면 폭, 일반 모션에서의 키보드·팝업·Diff·Hover gallery 동작도 검사합니다.

이 검사는 모든 변형·브라우저·실제 shadcn React 컴포넌트를 검증하는 것은 아닙니다. 원본 비교는 명시된 CSS 조건과 최소 DOM에 한정되며, 실제 요소 조합과 상호작용은 daisyUI/HTML 계약을 따릅니다. 모든 팔레트·반경·RTL 조합을 곱한 전수 검사와 Safari/Firefox 실기기 검증은 포함하지 않습니다.

키보드: ⌘/Ctrl+K는 동작 검색, ⌘/Ctrl+Z와 Shift+⌘/Ctrl+Z는 설정 실행 취소·다시 실행입니다. 입력 중이 아닐 때 O는 프리셋 열기, R은 Shuffle, Shift+R은 초기화, D는 모드 전환입니다. 입력창의 편집·IME·기본 단축키는 보존합니다.

공식 기준: [daisyUI components](https://daisyui.com/components/), [themes](https://daisyui.com/docs/themes/), [calendar](https://daisyui.com/components/calendar/), [OTP](https://daisyui.com/components/otp/).

디자인 데이터와 어댑터는 shadcn의 MIT 라이선스 조건을 유지합니다.
