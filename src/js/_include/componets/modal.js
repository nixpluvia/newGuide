/**
 * 모달 컴포넌트
 * @return {instance} 인스턴스
 * @example
 * //사용법
 * const modal = cui.modal();
 * modal.open(id); //열기
 * modal.close(id); //닫기
 */
cui.modal = (function(){
    function modal(options){
        var options = options || null;
        return new modal.fn.init(options);
    }

    /*===========================================================
    	@분류그룹 : private
    ===========================================================*/
    // 기본 옵션
    const defaultOptions = {
        el : {
            focus : null,
        },
        attr : {
            modal : 'data-modal', //모달 요소
            btnOpen : 'data-modal-open', //열기 버튼
            btnClose : 'data-modal-close', //닫기 버튼
            prevent : "data-prevent-scroll",
        },
        activeClass : "active", //탭 액티브 클래스(노말)
        access : {
            active : "선택됨",
            inactive : "선택되지 않음",
        },
        callback : {
            open : {},
            close : {},
        },
        callbackParams : {
        }
    };
    // esc 이벤트 정보
    const escInfo = {
        ids : [],
        handlers : [],
    };
    // 스크롤 방지 정보
    const preventInfo = {
        count : 0,
    }
    
    /*===========================================================
    	@분류그룹 : private > ESC 이벤트
    ===========================================================*/
    function _escEvent(e){
        var keyCode = e.keyCode || e.which;
        if (keyCode == 27) {
            var idx = escInfo.handlers.length - 1;
            escInfo.handlers[idx]();
        }
    }
    function _setEscHandler(ins, modalId){
        if (escInfo.handlers.length < 1) document.addEventListener('keydown', _escEvent); //이벤트 등록
        escInfo.ids.push(modalId);
        escInfo.handlers.push(close.bind(ins, '['+ ins.options.attr.modal + '="' + modalId + '"]'));
    }
    function _removeEscHandler(){
        escInfo.ids.pop();
        escInfo.handlers.pop();
        if (escInfo.handlers.length < 1) document.removeEventListener('keydown', _escEvent); //이벤트 해제
    }

    /*===========================================================
    	@분류그룹 : private > 열기 클릭 이벤트
    ===========================================================*/
    function _setOpenEvent(ins){
        var option = ins.options;
        var attr = ins.options.attr;
        document.addEventListener('click', function(e) {
            let btnOpen = e.target.closest('['+attr.btnOpen+']'); // 가장 가까운 .btn 부모 요소 찾기
            if (btnOpen == null) return;
            let modalId = btnOpen.getAttribute(attr.btnOpen);
            let modal = document.querySelector('['+ attr.modal + '="' + modalId + '"]')
            if (modal.classList.contains(option.activeClass)) {
                close.call(ins, '['+ attr.modal + '="' + modalId + '"]');
            } else {
                open.call(ins, '['+ attr.modal + '="' + modalId + '"]', btnOpen);
            }
        });
    }

    /*===========================================================
    	@분류그룹 : private > 닫기 클릭 이벤트
    ===========================================================*/
    function _setCloseEvent(ins){
        var attr = ins.options.attr;
        document.addEventListener('click', function(e) {
            let btnClose = e.target.closest('['+attr.btnClose+']');
            if (btnClose == null) return;
            e.preventDefault();
            var modalId = btnClose.getAttribute(attr.btnClose);

            close.call(ins, '['+ attr.modal + '="' + modalId + '"]');
        });
    }
    
    /*===========================================================
    	@분류그룹 : private > focus 가두기 이벤트
    ===========================================================*/
    function _onFirstKeydown(focusEls, e){
        if (_getTabKeyup(e) === "prev") {
            e.preventDefault();
            focusEls[focusEls.length - 1].focus();
        }
    }
    function _onLastKeydown(focusEls, e){
        if (_getTabKeyup(e) === "next") { //마지막
            e.preventDefault();
            focusEls[0].focus();
        }
    }

    function _setFocusEvent(el, state){
        var modal = document.querySelector(el);
        var focusEls = modal.querySelectorAll('a, input, select, textarea, button');
        
        if (state != false || state == undefined) {
            // 첫요소
            focusEls[0].addEventListener('keydown', _onFirstKeydown.bind(this, focusEls));
            focusEls[focusEls.length - 1].addEventListener('keydown', _onLastKeydown.bind(this, focusEls));
        } else {
            if (focusEls.length > 1) focusEls[0].removeEventListener('keydown', _onFirstKeydown);
            focusEls[focusEls.length - 1].removeEventListener('keydown', _onLastKeydown);
        }
    }
    function _getTabKeyup(e){
        var keyCode = e.keyCode || e.which;
        if (keyCode == 9) {
            return e.shiftKey ? "prev" : "next";
        }
        return false;
    }

    /*===========================================================
    	@분류그룹 : private > prevent
    ===========================================================*/
    function _toggleScrollPrevent(trigger, attr) {
        if (trigger) {
            preventInfo.count += 1;
            document.querySelector('body').setAttribute(attr, 'on');
        } else {
            preventInfo.count -= 1;
            if (preventInfo.count <= 0) {
                preventInfo.count = 0;
                document.querySelector('body').setAttribute(attr, 'off');
            };
        }
    }

    /*===========================================================
    	@분류그룹 : private > 접근성 처리
    ===========================================================*/
    function _setAccess(options){
        var attr = options.attr;
        var modals = Array.from(document.querySelectorAll('['+ attr.modal +']'));
        modals.forEach((el)=>{
            el.setAttribute("role", "dialog");
            if (el.getAttribute("aria-hidden") == null) el.setAttribute("aria-hidden", "true");
        });
    }
    
    /*===========================================================
    	@분류그룹 : private > ready
    ===========================================================*/
    function _ready(ins){
        document.addEventListener('DOMContentLoaded', ()=>{
            _setAccess(ins.options);
        });
        _setOpenEvent(ins);
        _setCloseEvent(ins);
    }


    /*===========================================================
    	@분류그룹 : public
    ===========================================================*/
    /*===========================================================
    	@분류그룹 : public > 열기, 닫기
    ===========================================================*/
    function open(modalElement, focusTarget) {
        var ins = this;
        var options = this.options;
        var modal = document.querySelector(modalElement);
        var modalId = modal.getAttribute(options.attr.modal);
        if (modalId == undefined || modal.classList.contains(options.activeClass)) return false;
        var btnOpen = document.querySelector('['+options.attr.btnOpen+'="' + modalId + '"]');
    
        modal.classList.add(options.activeClass);
        modal.setAttribute('aria-hidden', "false");
        modal.setAttribute('tabindex', 0);
        if (btnOpen) btnOpen.classList.add(options.activeClass);
        _toggleScrollPrevent(true, options.attr.prevent);
        // 이벤트
        options.el.focus = focusTarget;
        _setEscHandler(this, modalId);
        _setFocusEvent(modalElement, true);
        setTimeout(function(){
            modal.focus();

            // 콜백함수 실행
            if (ins.options.callback["open"][modal.id] != undefined) {
                let callbackParams = options.callbackParams?.[modal.id]?.open;
                if (callbackParams == undefined) callbackParams = null;
                ins.options.callback["open"][modal.id].call(ins, modalId, callbackParams);
            }
        }, 0);
    }
    
    function close(modalElement, focusTarget) {
        var ins = this;
        var options = this.options;
        var modal = document.querySelector(modalElement);
        var modalId = modal.getAttribute(options.attr.modal);
        if (modalId == undefined || !modal.classList.contains(options.activeClass)) return false;
        var btnOpen = document.querySelector('['+options.attr.btnOpen+'="' + modalId + '"]');

        if (options.el.focus) {
            if (options.el.focus instanceof Element) {
                options.el.focus.focus();
            } else {
                document.querySelector(options.el.focus).focus();
            }
        } else {
            if (focusTarget != undefined) {
                if (focusTarget instanceof Element) { //element 요소
                    focusTarget.focus();
                } else {
                    document.querySelector(focusTarget).focus();
                }
            } else {
                if (btnOpen){
                    btnOpen.focus();
                } else {
                    // document의 가장 첫번째 a나 button 태그로 이동
                    var firstFocusable = document.querySelector('a, button');
                    firstFocusable.focus();
                }
            }
        }
        modal.classList.remove(options.activeClass);
        modal.setAttribute('aria-hidden', "true");
        modal.setAttribute('tabindex', '-1');
        if (btnOpen) btnOpen.classList.remove(options.activeClass);
        _toggleScrollPrevent(false, options.attr.prevent);
        // 이벤트
        _removeEscHandler();
        _setFocusEvent(modalElement, false);

        if (modal.querySelector("#map")) {
            let prevModalId = escInfo.ids.length > 0 ? escInfo.ids[escInfo.ids.length - 1] : null;
            cui.map.relocate(null, prevModalId);
        }

        // 콜백함수 실행
        if (ins.options.callback["close"][modal.id] != undefined) {
            let callbackParams = options.callbackParams?.[modal.id]?.close;
            if (callbackParams == undefined) callbackParams = null;
            ins.options.callback["close"][modal.id].call(ins, modalId, callbackParams);
        }
    }

    function setCallback(id, type, callback, {key, params} = {}){
        if (id == undefined || id == null) return false;
        if (type == undefined || type == null) return false;
        if (typeof callback === 'function') {
            const callbackId = id.replace('#', '');

            // 콜백 파라미터 설정
            if (key != undefined && params != undefined) {
                if (this.options.callbackParams[key] == undefined) {
                    this.options.callbackParams[key] = {
                        key : params != undefined ? {...params} : {},
                    }
                } else {
                    this.options.callbackParams[key][type] = params != undefined ? {...params} : {};
                }
            }

            this.options.callback[type][callbackId] = callback;
        } else {
            console.error('Callback function is not valid.');
        }
    }

    /*===========================================================
    	@분류그룹 : public > 초기화
    ===========================================================*/
    modal.fn = modal.prototype = {
        constructor: modal,
        // 초기화
        init : function(options){
            this.options = cui.deepCopyObject(defaultOptions);
            if (options == null) {
                _ready(this);
                return this;
            }

            if (options.namespace == undefined) { //네임 커스텀
                if (options.attr) {
                    options.attr.group != undefined ? this.options.attr.group = options.attr.group : null;
                }
            } else { //공통 네임
                this.options.attr.modal = 'data-'+ options.namespace;
                this.options.attr.btnOpen = 'data-'+ options.namespace +'-open';
                this.options.attr.btnClose = 'data-'+ options.namespace +'-close';
            }
            options.activeClass != undefined ? this.options.activeClass = options.activeClass : null;

            _ready(this);
            return this;
        },
        // 모달 수동 열기
        open : open,
        // 모달 수동 닫기
        close : close,
        // 모달 콜백 설정
        setCallback : setCallback,
    };
    modal.fn.init.prototype = modal.fn;

    return modal;
})();
