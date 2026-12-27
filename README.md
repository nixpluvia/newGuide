# Nix UI Guide

HTML, CSS, JavaScript로 만든 UI 컴포넌트를 직접 실행하고 사용 코드를 복사할 수 있는 Vite 기반 퍼블리싱 프로젝트입니다. 가이드는 컴포넌트별 HTML 파일로 관리하고, 배포할 때는 공통 HTML 조각과 기능별 CSS·JS를 결합해 정적 파일을 생성합니다.

[빠른 시작](#빠른-시작) · [작업 위치](#작업-위치) · [페이지 만들기](#페이지-만들기) · [컴포넌트 관리](#컴포넌트-관리) · [빌드와 배포](#빌드와-배포) · [가이드 작성 매뉴얼](GUIDE.md)

## 빠른 시작

Node.js 22.12 이상과 npm을 권장합니다. 프로젝트 루트에서 다음 명령을 실행합니다.

```sh
npm ci
npm run dev
```

터미널에 표시된 **Local** 주소를 엽니다. 기본 주소는 [http://localhost:5173/](http://localhost:5173/)이며 포트가 사용 중이면 달라질 수 있습니다.

| 명령어 | 용도 |
| --- | --- |
| `npm ci` | 최초 설치 또는 `package-lock.json` 변경 후 의존성 설치 |
| `npm run dev` | 개발 서버 실행 및 변경 사항 자동 반영 |
| `npm run build` | `dist/`를 비우고 정적 배포 파일 생성 |
| `npm run preview` | 마지막으로 빌드한 결과를 로컬 서버에서 확인 |

첫 화면은 [버튼 가이드](pages/guide/button.html)입니다. 상단 **사용 가이드**에서 공통 파일 연결 방법을 확인할 수 있습니다. 기존 `/?view=button` 형식의 링크도 개별 HTML 페이지로 연결됩니다.

- **검색**에서 한글명, 영문명, 파일명 또는 그룹명으로 찾습니다. 단축키는 macOS에서 `⌘ K`, Windows에서 `Ctrl K`입니다.
- **미리보기**에서 크기와 스타일을 변경하면 HTML도 함께 바뀝니다.
- **태그 복사**는 HTML만, **JS 복사**는 초기화 코드만 복사합니다. **전체 복사**는 HTML과 실행 스크립트를 함께 가져옵니다. 공통 CSS·JS 파일은 별도로 연결해야 합니다.

## 작업 위치

| 작업 | 수정할 파일 |
| --- | --- |
| 컴포넌트의 설명, 예시, 옵션 | [pages/guide/](pages/guide/) |
| 가이드의 헤더, 사이드바, 코드 카드, 푸터 | [include/guide/](include/guide/) |
| 일반 페이지의 공통 `<head>` | [include/header.html](include/header.html) |
| 색상, 기본 스타일, 공통 유틸리티 | [common.css](src/css/common.css), [공통 CSS 조각](src/css/_include/common/) |
| 컴포넌트 스타일과 결합 순서 | [components.css](src/css/components.css), [컴포넌트 CSS 조각](src/css/_include/components/) |
| 공통 함수와 컴포넌트 초기화 기반 | [core.js](src/js/core.js), [components.js](src/js/components.js) |
| 컴포넌트별 동작 | [src/js/_include/componets/](src/js/_include/componets/) |
| 가이드 디자인, 검색, 코드 강조 및 복사 | [guide.css](src/css/guide.css), [가이드 전용 JS](src/js/guide/) |

JS 조각 폴더의 실제 이름은 `componets`입니다. CSS 조각 폴더는 `components`이므로 경로를 구분하세요.

## 페이지 만들기

### 일반 HTML 페이지

`pages/` 아래에 HTML 파일을 만들면 빌드 대상으로 자동 등록됩니다. 예를 들어 `pages/example.html`에 아래 내용을 작성하면 개발 서버의 `/example.html`에서 확인할 수 있습니다.

```html
@@include('include/header.html')
<body>
  <main id="wrap">
    <button type="button" class="btn" data-level="1" data-size="lg" data-s="outline">
      저장하기
    </button>
  </main>
</body>
</html>
```

- `@@include()`는 프로젝트 루트의 `include/`를 기준으로 작성합니다. 하위 페이지에서도 같은 경로를 사용하며 중첩할 수 있습니다.
- HTML과 CSS에서 `@@root/`는 `src/`에 있는 정적 리소스의 시작 경로입니다. 예를 들어 `@@root/css/common.css`는 `pages/guide/button.html`을 빌드할 때 `../css/common.css`로 바뀝니다.
- 일반 헤더에는 공통 CSS와 JS, jQuery UI 날짜 선택기, Swiper, Day.js, GSAP 등이 포함됩니다. 새 사이트에 적용할 때는 제목과 메타 태그를 수정하고 사용하는 라이브러리를 확인하세요.

### 컴포넌트 가이드 페이지

[버튼](pages/guide/button.html), [탭](pages/guide/tabs.html), [타이포그래피](pages/guide/type.html) 중 가까운 예시를 골라 `pages/guide/` 바로 아래에 복사합니다. 파일명과 첫 주석을 바꾸면 메뉴, 검색 목록, 현재 위치 및 이전·다음 링크가 갱신됩니다.

```html
<!--
  @title : 링크
  @name : Link
  @group : 컴포넌트
  @icon : arrow-right
  @order : 65
-->
```

`@title`, `@group`, 숫자형 `@order`는 필수입니다. `@order`가 작을수록 앞에 표시됩니다. `@name`은 영문명, `@icon`은 [아이콘 목록](src/js/guide/icons.js)의 키입니다.

실제 태그는 `data-preview`, 조작 옵션은 `data-controls`, 초기화 코드는 `<script data-preview-js>`에 작성합니다. 가이드는 초기화 전에 원본 태그를 저장하므로 실행 중 추가된 클래스와 속성이 복사 코드에 섞이지 않습니다. 전체 템플릿과 작성 예시는 [GUIDE.md](GUIDE.md)를 참고하세요.

## 컴포넌트 관리

### CSS 결합과 스타일 규칙

[components.css](src/css/components.css)에서 필요한 순서대로 CSS를 가져옵니다.

```css
@import "./_include/components/buttons.css";
@import "./_include/components/controls.css";
```

`src/css/_include/` 안의 파일은 개발 서버와 빌드에서 본문으로 결합됩니다. 그 밖의 CSS는 브라우저의 일반 `@import`로 유지됩니다. 조각 내부의 상대 이미지·폰트 경로는 결합된 CSS 위치에 맞게 보정됩니다.

| 속성 | 역할 | 예시 |
| --- | --- | --- |
| `data-level` | 색상과 강조 단계 | `1`, `2`, `3`, `4` |
| `data-size` | 구성 요소의 크기 | `xs`, `sm`, `lg`, `xl` |
| `data-s` | 모양이나 배치 변형 | `outline fill`, `round`, `half` |
| `data-type` | 파일이나 알림창의 종류 | `pdf`, `confirm` |
| `data-status` | 토스트의 상태 | `info`, `success`, `warning`, `error` |

지원하는 값은 컴포넌트마다 다릅니다. 예를 들어 버튼의 `data-s="outline fill"`은 테두리와 전체 너비를 함께 적용합니다. JS가 요소를 연결하는 `data-tab-id`, `data-modal-open` 등은 스타일 옵션과 구분합니다.

- 공통 색상은 `--color-lv1-50` 형식입니다. **lv 숫자가 낮을수록 메인 컬러에 가깝고** 마지막 숫자는 명도 단계입니다. 기본 파랑은 `lv1-60`, 초록은 `lv2-50`, 주황은 `lv3-50`입니다.
- 회색, 흰색, 검은색은 `--color-gray-50`, `--color-white`, `--color-black`을 사용합니다. 토스트의 경고·오류 색상은 `.toast` 안에서만 관리합니다.
- 컴포넌트의 크기와 여백은 주로 px를 사용합니다. 공통 부모에 선언한 지역 변수를 재정의하면 하위 요소에 반영됩니다. 예를 들어 `.modal.custom { --modal-max-width: 600px; }`은 해당 모달의 최대 너비만 바꿉니다.

### JavaScript 결합과 초기화

공통 초기화는 메인 파일에 두고 독립 기능은 `src/js/_include/` 아래에 분리합니다. [components.js](src/js/components.js)에서 아래처럼 한 줄 주석으로 필요한 조각을 연결합니다.

```js
// @@include('./_include/componets/tab-box.js')
// @@include('./_include/componets/accordion.js')
```

경로는 주석이 있는 JS 파일 기준입니다. 작성한 순서대로 결합되며 중첩 include도 가능합니다. `src/js/libs/`의 라이브러리는 원본 그대로 복사됩니다.

`core.js`를 먼저, `components.js`를 다음으로 로드합니다. 해당 페이지에서 사용하는 기능만 본문 끝에서 `DOMContentLoaded` 전에 초기화하세요. 아래 예시는 [드래그 가이드](pages/guide/drag.html)에서 확인할 수 있습니다.

```html
<div class="draggable-area">
  <button type="button" class="btn draggable">부모 영역에서 이동</button>
</div>
<button type="button" class="btn draggable-fixed">화면에서 이동</button>

<script>
  cui.draggable.init();
</script>
```

`cui` 컴포넌트는 jQuery 없이 동작합니다. 일반 헤더에서 불러오는 날짜 선택기는 jQuery와 jQuery UI를 사용합니다. 토스트와 로딩은 `#wrap` 안에 표시 요소를 추가하므로 페이지에 해당 요소를 준비하세요.

## 빌드와 배포

```sh
npm run build
npm run preview
```

미리보기 서버에서 주요 페이지와 리소스를 확인한 뒤 **`dist/` 안의 파일과 폴더를 함께 배포**합니다. 빌드할 때마다 기존 출력이 초기화되므로 수정은 원본에서 진행하세요.

| 원본 | 결과 |
| --- | --- |
| `pages/guide/button.html` | `dist/guide/button.html` |
| `include/` | 각 HTML에 삽입되며 별도 배포되지 않음 |
| `src/css/components.css`와 CSS 조각 | `dist/css/components.css` |
| `src/js/components.js`와 JS 조각 | `dist/js/components.js` |
| `src/font/`, `src/images/`, `src/js/libs/` | `dist/` 아래 같은 폴더 구조로 복사 |

개발 중에는 결합된 JS에 인라인 소스맵이 추가됩니다. Chrome 개발자 도구의 Sources에서 원본 조각을 열어 중단점을 설정할 수 있습니다. 빌드에서는 이 소스맵과 CSS·JS의 `_include` 폴더가 제외됩니다.

### 문제 해결

- **가이드가 열리지 않을 때** — 원본 HTML에는 Vite가 처리할 지시문이 있습니다. 개발 서버에서 열거나 빌드 후 `dist/index.html`을 확인하세요.
- **메뉴가 생성되지 않을 때** — 파일이 `pages/guide/` 바로 아래에 있는지, 첫 주석의 필수 항목과 공통 헤더·푸터 include가 있는지 확인하세요.
- **이미지가 보이지 않을 때** — 일부 컴포넌트는 `src/images/site/kor/` 아래의 외부 이미지 파일을 참조합니다. 현재 저장소에는 해당 원본이 없으며 가이드에서만 일부 대체 표시를 사용합니다. 실제 적용 전에 이미지 경로와 파일을 확인하세요.

빌드 동작은 [Vite 설정](vite.config.js), [가이드 메뉴 생성](guide-pages.js), [CSS 결합](css-include.js), [JS 결합](js-include.js)에서 관리합니다.
