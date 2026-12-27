/**
 * 드롭박스
 * @return {instance} 인스턴스
 * @example
 * //사용법
 * const dropbox = cui.dropbox();
 * dropbox.toggle(id, toggle); //전체체크, 해제
 */
cui.dropbox = (function(){
    function dropbox(options){
        var options = options || null;
        return new dropbox.fn.init(options);
    }

    /*===========================================================
    	@분류그룹 : private
    ===========================================================*/
    // 기본 옵션
    const defaultOptions = {
        attr : {
            wrap : 'data-dropbox-wrap',
            box : 'data-dropbox-target',
            button : 'data-dropbox-trigger',
        },
        animation : false,
        activeClass : 'active',
        isClicked : false,
    };

    /**
     * 이벤트 등록
     * @param {*} ins 
     */
    function _setEvent(ins){
        cui.setDocClick(null, _clickOutHandler, ins);
    }
    /**
     * 클릭 핸들러
     * @param {*} event 
     * @param {*} ins 
     */
    function _clickOutHandler(event, ins) {
        var btn = event.target.closest('[' + ins.options.attr.button + ']');
        if (btn) {
            event.preventDefault();
            ins.isClicked = true;
            var exceptId = btn.getAttribute(ins.options.attr.button);
            _handleDropbox(btn, ins);
            _foldAll(ins, exceptId);
        } else if (ins.isClicked) {
            if (!event.target.closest('[' + ins.options.attr.box + ']')) {
                _foldAll(ins);
                ins.isClicked = false;
            }
        }
    }
    /**
     * 드롭박스 컨트롤
     * @param {*} ins 
     */
    function _handleDropbox(el, ins) {
        var options = ins.options;
        var attr = options.attr;

        var id = el.getAttribute(attr.button);
        var btn = document.querySelector('[' + attr.button + '="' + id + '"]');
        var wrap = btn.closest('[' + attr.wrap + '="' + id + '"]');
        var box = wrap ? wrap.querySelector('[' + attr.box + '="' + id + '"]') : document.querySelector('[' + attr.box + '="' + id + '"]');

        if (box.classList.contains(options.activeClass)) {
            btn.setAttribute('title', '펼치기');
            btn.setAttribute('aria-expanded', false);
            btn.classList.remove(options.activeClass);
            box.setAttribute('aria-hidden', true);
            box.classList.remove(options.activeClass);
            if (options.animation) core.animation.slideUp(box);
        } else {
            btn.setAttribute('title', '접기');
            btn.setAttribute('aria-expanded', true);
            btn.classList.add(options.activeClass);
            box.setAttribute('aria-hidden', false);
            box.classList.add(options.activeClass);
            if (options.animation) core.animation.slideDown(box);
        }
    }

    /**
     * 드롭박스 전체 닫기
     * @param {*} ins 
     * @param {*} exceptId 
     */
    function _foldAll(ins, exceptId) {
        var options = ins.options;
        var attr = options.attr;
        var btnSelector = exceptId === undefined
            ? '[' + attr.button + ']'
            : '[' + attr.button + ']:not([' + attr.button + '="' + exceptId + '"])';
        var boxSelector = exceptId === undefined
            ? '[' + attr.box + ']'
            : '[' + attr.box + ']:not([' + attr.box + '="' + exceptId + '"])';

        var btns = document.querySelectorAll(btnSelector);
        var boxes = document.querySelectorAll(boxSelector);

        btns.forEach(function(el) {
            el.setAttribute('title', '펼치기');
            el.classList.remove(options.activeClass);
        });
        boxes.forEach(function(el) {
            if (el.classList.contains(options.activeClass)) {
                el.setAttribute('aria-hidden', true);
                el.classList.remove(options.activeClass);
                if (options.animation) core.animation.slideUp(el);
            }
        });
    }

    /**
     * 접근성 처리
     * @param {*} ins 
     */
    function _setAccess(ins) {
        var options = ins.options;
        var attr = options.attr;
        var btns = document.querySelectorAll('[' + attr.button + ']');
        var boxes = document.querySelectorAll('[' + attr.box + ']');
        btns.forEach(function(el) {
            if (el.classList.contains(options.activeClass)) {
                el.setAttribute('title', '접기');
                el.setAttribute('aria-expanded', true);
            } else {
                el.setAttribute('title', '펼치기');
                el.setAttribute('aria-expanded', false);
            }
        });
        boxes.forEach(function(el) {
            if (el.classList.contains(options.activeClass)) {
                el.setAttribute('aria-hidden', false);
                if (options.animation && el.style.display !== 'block') el.style.display = 'block';
            } else {
                el.setAttribute('aria-hidden', true);
                if (options.animation && el.style.display !== 'none') el.style.display = 'none';
            }
        });
    }

    /**
     * loaded
     * @param {*} ins 
     */
    function _ready(ins){
        document.addEventListener("DOMContentLoaded", function(){
            _setEvent(ins);
            _setAccess(ins);
        });
    }

    /*===========================================================
    	@분류그룹 : public > init
    ===========================================================*/
    dropbox.fn = dropbox.prototype = {
        constructor: dropbox,
        // 초기화
        init : function(options){
            this.options = cui.deepCopyObject(defaultOptions); //옵션 카피
            if (options == null) {
                _ready(this);
                return this;
            }

            if (options.namespace == undefined) { //네임 커스텀
                if (options.attr) {
                    options.attr.wrap != undefined ? this.options.attr.wrap = options.attr.wrap : null;
                    options.attr.box != undefined ? this.options.attr.box = options.attr.box : null;
                    options.attr.button != undefined ? this.options.attr.button = options.attr.button : null;
                }
            } else { //공통 네임
                this.options.attr.wrap = 'data-'+ options.namespace +'-wrap';
                this.options.attr.box = 'data-'+ options.namespace;
                this.options.attr.button = 'data-'+ options.namespace +'-btn';
            }
            options.animation != undefined ? this.options.animation = options.animation : null;
            options.activeClass != undefined ? this.options.activeClass = options.activeClass : null;
            
            _ready(this);
            return this;
        },
        toggle : function (id, toggle){
            if (id === undefined || toggle === undefined) return false;
            var options = this.options;
            var attr = options.attr;
            var btn = document.querySelector('[' + attr.button + '="' + id + '"]');
            var box = document.querySelector('[' + attr.box + '="' + id + '"]');

            if (!btn || !box) return false;

            if (toggle) {
                this.isClicked = false;
                btn.setAttribute('title', '펼치기');
                btn.setAttribute('aria-expanded', false);
                box.classList.remove(options.activeClass);
                box.setAttribute('aria-hidden', true);
                if (options.animation) core.animation.slideUp(box);
            } else {
                this.isClicked = true;
                btn.setAttribute('title', '접기');
                btn.setAttribute('aria-expanded', true);
                box.classList.add(options.activeClass);
                box.setAttribute('aria-hidden', false);
                if (options.animation) core.animation.slideDown(box);
            }
            return this;
        },
    };
    dropbox.fn.init.prototype = dropbox.fn;

    return dropbox;
})();
