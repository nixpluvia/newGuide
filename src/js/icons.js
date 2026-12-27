class MyIcon extends HTMLElement {
    constructor() {
        super();
    }

    connectedCallback() {
        this.style.display = "inline-flex";
        this.render();
    }

    static get observedAttributes() {
        return ["name", "size"];
    }

    attributeChangedCallback() {
        this.render();
    }

    render() {
        const name = this.getAttribute("name") || "home";
        let size = this.getAttribute("size");
        switch(size) {
            case 'xs': size = 16;
              break;
            case 'sm': size = 18;
              break;
            case 'md': size = 20;
              break;
            case 'lg': size = 24;
              break;
            case 'xl': size = 32;
              break;
            default: size;
              break;
        }

        const icons = {
        next : `<svg width="${size || 24}" height="${size || 24}" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                <path d="M12.9498 12.364L8 7.41421L9.41422 6L15.7782 12.364L9.41422 18.7279L8 17.3137L12.9498 12.364Z"/>
                </svg>`,
        prev : `<svg width="${size || 24}" height="${size || 24}" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                <path d="M10.8284 12.3639L15.7782 17.3137L14.364 18.7279L8.00002 12.3639L14.364 6.00003L15.7782 7.41423L10.8284 12.3639Z"/>
                </svg>`,
        };

        // 기존 요소를 제거하고 새로운 요소로 대체 (내부 구조를 유지)
        this.replaceChildren(...new DOMParser().parseFromString(icons[name] || icons["next"], "text/html").body.childNodes);
    }
}

// 커스텀 태그 등록
customElements.define("g-icon", MyIcon);