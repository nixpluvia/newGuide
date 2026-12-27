# Nix UI 가이드 관리

`npm run dev`로 작업하고 `npm run build`로 배포 파일을 만듭니다. 메뉴를 수정할 때는 `dist` 대신 `pages/guide`의 원본을 편집하세요.

## 페이지 추가

1. 간단한 예시는 `pages/guide/type.html`, 옵션이 있는 예시는 `button.html`, 동작이 있는 예시는 `tabs.html`을 같은 폴더에 복사합니다.
2. 파일 이름을 바꾸고 최상단 주석을 수정합니다. 파일 이름은 페이지 주소가 됩니다.
3. 소개, 예시, 사용 방법을 작성하고 저장합니다. 메뉴와 검색 대상, 이전·다음 링크는 Vite가 생성합니다.

```html
<!--
  @title : 링크
  @name : Link
  @group : 컴포넌트
  @icon : arrow-right
  @order : 65
-->
@@include('include/guide/header.html')

<div class="g-intro">
  <h1>@@title <span>@@name</span></h1>
  <p>다른 페이지로 이동하는 링크입니다.</p>
</div>

<section class="g-example">
  <h2>기본 링크</h2>
  <p>이동할 주소를 href에 지정합니다.</p>
  <div data-preview>
    <a class="btn" href="./start.html">사용 가이드</a>
  </div>
</section>

@@include('include/guide/footer.html')
```

- `@title`, `@group`, `@order`는 필수입니다. 순서는 전체 문서 기준으로 숫자가 작을수록 앞에 옵니다. 예를 들어 65는 버튼(60)과 배지(70) 사이입니다.
- `@name`은 영문명, `@icon`은 `src/js/guide/icons.js`의 아이콘 키입니다. 없는 아이콘은 layers로 대체합니다.
- 시작 페이지 `start.html`은 상단 사용 가이드 링크로 제공하고, 첫 화면 `button.html`은 `pages/index.html`에서 연결합니다.

## 예시 추가

한 페이지에 여러 개의 `section.g-example`을 둘 수 있습니다. 각 영역에서 다음 요소를 사용합니다.

- `<div data-preview>` 안에 실제 태그를 작성합니다. 전체 너비가 필요한 경우 이 div에 `class="wide"`를 붙입니다.
- `<div data-controls>` 안에 `<select data-target=".btn" data-attr="data-size">`처럼 작성합니다. 선택한 값이 대상 속성에 반영되고 빈 값이면 속성을 제거합니다. 대상 탐색은 현재 예시에 한정됩니다.
- `<script data-preview-js>` 안에 실행 코드를 작성합니다. Vite가 실행을 잠시 보류하고 가이드가 모든 예시의 원본을 저장한 뒤 한 번씩 실행합니다. 문서 전체를 초기화하는 코드는 한 페이지에서 중복 호출하지 마세요.
- 실행 없이 코드만 보여줄 때는 `<pre data-source>`에 태그의 꺾쇠를 `&lt;`, `&gt;`로 바꿔 작성합니다.

## 공통 파일

| 용도 | 위치 |
| --- | --- |
| 머리말, 사이드바, 예시 카드, 하단 | `include/guide/` |
| 메뉴와 페이지 정보 생성 | `guide-pages.js` |
| 검색, 테마, 복사, 팔레트 | `src/js/guide/guide.js` |
| 미리보기, 옵션, 코드 강조 | `src/js/guide/preview.js` |
| 가이드 스타일 | `src/css/guide.css` |
