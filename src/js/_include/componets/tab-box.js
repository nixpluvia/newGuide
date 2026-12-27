/*===========================================================
	@분류그룹 : 탭박스
===========================================================*/
cui.tabBox = (function(){
    function tabBox(options){
        var options = options || null;
        return new tabBox.fn.init(options);
    }

    /*===========================================================
    	@분류그룹 : private
    ===========================================================*/
    var defaultOptions = {
        attr : {
            head : 'data-tab-head', //탭 wrap elements
            body : 'data-tab-body', //탭 컨텐츠 wrap
            type : 'data-tab-type', //탭 타입 (노말, 링크)
            con : 'data-tab-con', //탭 컨텐츠 wrap
            id : 'data-tab-id', //탭 구분 id값
            btn : 'data-tab', //탭 버튼 & 탭 컨텐츠
            trigger : 'data-tab-trigger',
        },
        type : ['default','drop'],
        activeClass : "active", //탭 액티브 클래스(노말)
        dropClass : "drop", //탭 액티브 클래스(링크)
        startWidth : 768, //드롭탭 변환 시작 클래스
        access : {
            active : "선택됨",
            inactive : "선택되지 않음",
        }
    }
    
    /*===========================================================
    	@분류그룹 : private > 접근성 처리
    ===========================================================*/
    function _setAccess(options){
        var option = options;
        var attr = options.attr;
        // 탭버튼
        var heads = document.querySelectorAll('['+ attr.head +']');
        heads.forEach((el)=>{
            el.setAttribute("role", "tablist");
        });
        var btns = Array.from(document.querySelectorAll('['+ attr.btn +']'));
        btns.forEach((el)=>{
            var id = el.getAttribute(attr.id);
            el.setAttribute("role", "tab");
            el.setAttribute("id", id);
            el.setAttribute("aria-controls", id+'Pannel');
            if (el.classList.contains(option.activeClass)) {
                el.setAttribute("title", option.access.active);
                el.setAttribute("aria-selected", "true");
                return;
            }
            el.setAttribute("title", option.access.inactive);
            el.setAttribute("aria-selected", "false");
        });
        // 탭패널
        var pannels = Array.from(document.querySelectorAll('['+ attr.con +']'));
        pannels.forEach((el)=>{
            var id = el.getAttribute(attr.id);
            el.setAttribute("role", "tabpannel");
            el.setAttribute("id", id+'Pannel');
            el.setAttribute("aria-labelledby", id);
            if (el.classList.contains(option.activeClass)) {
                el.setAttribute("aria-hidden", "false");
                return;
            }
            el.setAttribute("aria-hidden", "true");
        });
    }

    /*===========================================================
    	@분류그룹 : private > 클릭이벤트
    ===========================================================*/
    function _setClickEvent(ins){
        var option = ins.options;
        var attr = ins.options.attr;
        document.addEventListener('click', function(e) {
            const btn = e.target.closest('[' + attr.btn + '], [' + attr.trigger + ']');
            if (!btn) return;
            let tabName = btn.getAttribute(attr.btn);
            if (tabName !== null) {
                const tabId = btn.getAttribute(attr.id);
                // head
                const head = document.querySelector('[' + attr.head + '="' + tabName + '"]');
                const tabType = head ? head.getAttribute(attr.type) : undefined;
                const btns = head ? head.querySelectorAll('[' + attr.btn + ']') : [];
                // body
                const body = document.querySelector('[' + attr.body + '="' + tabName + '"]');
                const cons = body ? body.querySelectorAll('[' + attr.con + '="' + tabName + '"]') : [];
                const nowCon = body ? body.querySelector('[' + attr.con + '="' + tabName + '"][' + attr.id + '="' + tabId + '"]') : null;

                if (tabType === undefined) e.preventDefault(); // 클릭방지
                if (head) head.classList.remove(option.dropClass);
                if (!btn.classList.contains(option.activeClass)) {
                    btns.forEach(function(b) {
                        b.classList.remove(option.activeClass);
                        b.setAttribute('title', option.access.inactive);
                        b.setAttribute('aria-selected', 'false');
                    });
                    cons.forEach(function(c) {
                        c.classList.remove(option.activeClass);
                        c.setAttribute('aria-hidden', 'true');
                    });

                    btn.classList.add(option.activeClass);
                    btn.setAttribute('title', option.access.active);
                    btn.setAttribute('aria-selected', 'true');
                    if (nowCon) {
                        nowCon.classList.add(option.activeClass);
                        nowCon.setAttribute('aria-hidden', 'false');
                    }

                    if (tabType === "drop") {
                        const trigger = document.querySelector('[' + attr.trigger + '="' + tabName + '"]');
                        if (trigger) trigger.textContent = btn.textContent;
                    }
                }
            } else { // drop type
                tabName = btn.getAttribute(attr.trigger);
                const head = document.querySelector('[' + attr.head + '="' + tabName + '"]');
                if (cui.win.width <= option.startWidth) {
                    e.preventDefault(); // 클릭방지
                    if (head) {
                        if (head.classList.contains(option.dropClass)) {
                            head.classList.remove(option.dropClass);
                        } else {
                            head.classList.add(option.dropClass);
                        }
                    }
                }
            }
        });
    }

    /**
     * DROP 형식 탭 타입 설정
     * @param {*} options 
     */
    function _setTabType(options){
        var option = options;
        var attr = options.attr;
        var heads = Array.from(document.querySelectorAll('['+ attr.head +']'));
        heads.forEach((el)=>{
            var type = el.getAttribute(attr.type);
            if (type == undefined) return;
            var group = el.getAttribute(attr.head);
            const item = document.createElement('li');
            el.querySelectorAll('[' + attr.btn + '].' + option.activeClass).forEach(function(button){
                if (button.getAttribute(attr.btn) !== group) return;
                const trigger = button.cloneNode(true);
                trigger.setAttribute(attr.trigger, group);
                trigger.removeAttribute('id');
                trigger.removeAttribute(attr.id);
                trigger.removeAttribute(attr.btn);
                trigger.classList.remove(option.activeClass);
                item.append(trigger);
            });
            el.prepend(item);
        });
    }

    /*===========================================================
    	@분류그룹 : private > ready
    ===========================================================*/
    function _ready(ins){
        document.addEventListener('DOMContentLoaded', ()=>{
            _setAccess(ins.options);
            _setTabType(ins.options);
            _setClickEvent(ins);
        });
    }

    
    /*===========================================================
    	@분류그룹 : public
    ===========================================================*/
    tabBox.fn = tabBox.prototype = {
        constructor: tabBox,
        // 초기화
        init : function(options){
            this.options = cui.deepCopyObject(defaultOptions);
            if (options == null) {
                _ready(this);
                return this;
            }

            if (options.namespace == undefined) { //네임 커스텀
                if (options.attr) {
                    options.attr.head != undefined ? this.attr.head = options.attr.head : null;
                    options.attr.btn != undefined ? this.attr.btn = options.attr.btn: null;
                    options.attr.type != undefined ? this.attr.type = options.attr.type : null;
                    options.attr.body != undefined ? this.attr.body = options.attr.body : null;
                    options.attr.con != undefined ? this.attr.con = options.attr.con : null;
                    options.attr.id != undefined ? this.attr.id = options.attr.id : null;
                }
            } else { //공통 네임
                this.attr.group = 'data-'+ namespace +'-group';
                this.attr.head = 'data-'+ namespace +'-head';
                this.attr.body = 'data-'+ namespace +'-body';
                this.attr.type = 'data-'+ namespace +'-type';
                this.attr.btn = 'data-'+ namespace;
                this.attr.con = 'data-'+ namespace +'-con';
                this.attr.id = 'data-'+ namespace +'-id';
            }
            if (options.access) { //접근성 변경
                options.access.active != undefined ? this.access.active : null;
                options.access.inactive != undefined ? this.access.inactive : null;
            }
            
            options.startWidth != undefined ? this.startWidth = options.startWidth : null;
            options.activeClass != undefined ? this.activeClass = options.activeClass : null;
            options.dropClass != undefined ? this.dropClass = options.dropClass : null;

            _ready(this);
            return this;
        },
        active : function(tabName, tabId){
            var option = this.options;
            var attr = this.options.attr;
            if (tabName == undefined || tabId == undefined) return false;
            // head
            var head = document.querySelector('['+attr.head+'="'+tabName+'"]');
            if (!head) return false;
            var tabType = head.getAttribute(attr.type);
            var btns = head.querySelectorAll('['+attr.btn+'="'+tabName+'"]');
            var btn = head.querySelector('['+attr.btn+'="'+tabName+'"]['+attr.id+'="'+ tabId +'"]');
            // body
            var body = document.querySelector('['+ attr.body +'="'+tabName+'"]');
            var cons = body ? body.querySelectorAll('['+attr.con+'="'+tabName+'"]') : [];
            var nowCon = body ? body.querySelector('['+attr.con+'="'+tabName+'"]['+attr.id+'="'+tabId+'"]') : null;

            head.classList.remove(option.activeClass);
            btns.forEach(function(b){
                b.classList.remove(option.activeClass);
                b.setAttribute('title', option.access.inactive);
                b.setAttribute('aria-selected', 'false');
            });
            cons.forEach(function(c){
                c.classList.remove(option.activeClass);
                c.setAttribute('aria-hidden', 'true');
            });

            if (btn) {
                btn.classList.add(option.activeClass);
                btn.setAttribute('title', option.access.active);
                btn.setAttribute('aria-selected', 'true');
            }
            if (nowCon) {
                nowCon.classList.add(option.activeClass);
                nowCon.setAttribute('aria-hidden', 'false');
            }

            if (tabType == "drop") {
                var trigger = document.querySelector('['+attr.trigger+'="'+tabName+'"]');
                if (trigger && btn) trigger.textContent = btn.textContent;
            }
        }
    };
    tabBox.fn.init.prototype = tabBox.fn;

    return tabBox;
})();
