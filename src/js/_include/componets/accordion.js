/**
 * 아코디언 컴포넌트
 * @return {instance} 인스턴스
 * @example
 * //사용법
 * const accordion = cui.accordion();
 * accordion.open(id); //열기
 * accordion.close(id); //닫기
 */
cui.accordion = (function(){
    function accordion(options){
        var options = options || null;
        return new accordion.fn.init(options);
    }

    /*===========================================================
    	@분류그룹 : private
    ===========================================================*/
    // 기본 옵션
    const defaultOptions = {
        attr : {
            group : 'data-acr-group',
            list : 'data-acr-list',
            con : 'data-acr-con',
            item : 'data-acr-item',
            btn : 'data-acr-btn',
            depth : 'data-acr-depth',
            speed : 'data-acr-speed',
            indie : 'data-acr-indie',
            closeAll : 'data-acr-close-all',
        },
        activeClass : 'active',
        foldClass : 'fold',
        linkClass : 'link',
        isCloseAll : false,
        isIndie : false,
        speed: 400,
        access : {
            active : "접기",
            inactive : "펼치기",
        },
    };

    /*===========================================================
    	@분류그룹 : private > 초기화
    ===========================================================*/
    // 하위 요소 체크
    function _initFoldState(){
        const ins = this;
        const options = ins.options;
        const attr = options.attr;
        document.querySelectorAll('[' + attr.list + ']').forEach((list) => {
            const parentLists = list.closest('[' + attr.list + ']') ? list.closest('[' + attr.list + ']') : null;
            let parentListCount = 0;
            if (parentLists) {
                parentListCount = parseInt(parentLists.getAttribute(attr.depth)) || 0;
            }
            list.setAttribute(attr.depth, parentListCount + 1);

            list.querySelectorAll('[' + attr.item + ']').forEach((item) => {
                const btn = item.querySelector('[' + attr.btn + ']');
                // sub
                const subList = item.querySelector('[' + attr.list + ']');
                const subCon = item.querySelector(':scope > [' + attr.con + ']');
                if (!subList && !subCon) return;

                if (btn) {
                    btn.setAttribute('title', options.access.inactive);
                    btn.setAttribute('role', 'button');
                    btn.classList.add(options.foldClass);
                }
            });
        });
    }
    // active 상태 체크
    function _initListActive(){
        var ins = this;
        var options = ins.options;
        var attr = options.attr;

        var lists = document.querySelectorAll('[' + attr.list + ']');
        lists.forEach(function(lists) {
            var activeBtns = lists.querySelectorAll('[' + attr.btn + '].' + options.activeClass);
            // 아코디언 형식 여부
            var group = lists.closest('[' + attr.group + ']');
            var isIndie = false;
            if (group) {
                isIndie = group.getAttribute(attr.indie) === undefined ? options.isIndie : isIndie;
            }

            if (isIndie == false || isIndie === 'false') {
                if (activeBtns.length > 0) {
                    var i = activeBtns.length - 1;
                    _openSub.call(ins, activeBtns[i]);
                }
            } else {
                activeBtns.forEach(function(btn) {
                    _openSub.call(ins, btn);
                });
            }
        });
    }
    function _showPanel(panel, activeClass){
        panel.classList.add(activeClass);
        panel.setAttribute('aria-hidden', 'false');
        panel.style.removeProperty('display');
        if (getComputedStyle(panel).display === 'none') panel.style.display = 'block';
    }

    // 리스트 전체 오픈
    function _openSub(el){
        var options = this.options;
        var attr = options.attr;
        var btn = typeof el === 'string' ? document.querySelector(el) : el;
        var id = btn.getAttribute(attr.btn);

        // 상위 요소 open
        var con = btn.nextElementSibling && btn.nextElementSibling.getAttribute(attr.con) === id
            ? btn.nextElementSibling
            : null;
        var lists = [];
        var parent = btn.parentElement;
        while (parent) {
            if (parent.hasAttribute && parent.getAttribute(attr.list) === id && parent.getAttribute(attr.depth) !== "1") {
                lists.push(parent);
            }
            parent = parent.parentElement;
        }
        var items = [];
        parent = btn.parentElement;
        while (parent) {
            if (parent.hasAttribute && parent.getAttribute(attr.item) === id) {
                items.push(parent);
            }
            parent = parent.parentElement;
        }
        items.forEach(function(item) {
            var childBtn = item.querySelector('[' + attr.btn + ']');
            if (childBtn) {
                childBtn.setAttribute('title', options.access.active);
                childBtn.setAttribute('aria-expanded', true);
                childBtn.classList.add(options.activeClass);
            }
        });
        lists.forEach(function(list) {
            _showPanel(list, options.activeClass);
        });
        if (con) {
            _showPanel(con, options.activeClass);
        }

        // 현재, 하위 요소 open
        var nowList = btn.closest('[' + attr.list + '="' + id + '"]');
        var depth = nowList ? parseInt(nowList.getAttribute(attr.depth)) : 1;
        var nowItem = btn.closest('[' + attr.item + '="' + id + '"]');
        var subList = nowItem ? nowItem.querySelector('[' + attr.list + '="' + id + '"][' + attr.depth + '="' + (depth + 1) + '"]') : null;
        if (subList) {
            _showPanel(subList, options.activeClass);
        } else if (!con) {
            btn.removeAttribute('title');
            btn.removeAttribute('aria-expanded');
        }
    }

    /*===========================================================
    	@분류그룹 : private > 클릭이벤트
    ===========================================================*/
    function _setClickEvent(ins){
        var options = ins.options;
        var attr = options.attr;
        document.addEventListener('click', function(e) {
            var btn = e.target.closest('[' + attr.btn + '].' + options.foldClass);
            if (!btn) return;
            e.preventDefault();
            if (btn.classList.contains(options.activeClass)) {
                close.call(ins, btn);
            } else {
                open.call(ins, btn);
            }
        });
    }
    /*===========================================================
    	@분류그룹 : private > 클릭이벤트 > 실행 정보
    ===========================================================*/
    function _getInfo(btn) {
        var options = this.options;
        var attr = options.attr;

        var groupId = btn.getAttribute(attr.btn);
        var group = btn.closest('[' + attr.group + '="' + groupId + '"]');
        var list = btn.closest('[' + attr.list + '="' + groupId + '"]');
        var depth = list ? parseInt(list.getAttribute(attr.depth)) : 1;
        var item = btn.closest('[' + attr.item + '="' + groupId + '"]');
        var con = Array.from(btn.parentNode.children).find(
            el => el !== btn && el.hasAttribute(attr.con) && el.getAttribute(attr.con) === groupId
        );
        var subList = item
            ? item.querySelectorAll('[' + attr.list + '="' + groupId + '"][' + attr.depth + '="' + (depth + 1) + '"]')
            : [];

        // 아코디언 형식 여부
        var isIndie = group ? group.getAttribute(attr.indie) : undefined;
        isIndie = isIndie === undefined ? options.isIndie : isIndie;
        // 현재 그룹의 slide 속도
        var speed = group ? group.getAttribute(attr.speed) : undefined;
        speed = speed === undefined ? options.speed : speed;
        // 하위 메뉴 전체 닫기 여부
        var closeAll = group ? group.getAttribute(attr.closeAll) : undefined;
        closeAll = closeAll === undefined ? options.isCloseAll : closeAll;

        return {
            id: groupId,
            isIndie: isIndie,
            speed: speed,
            closeAll: closeAll,
            depth: depth, // 현재 버튼의 리스트의 depth
            group: group, // 아코디언 그룹
            list: list, // 현재 버튼의 리스트
            item: item, // 현재 버튼의 아이템
            con: con ? [con] : [],
            subList: subList // 현재 버튼의 하위 리스트 (NodeList)
        };
    }

    /*===========================================================
    	@분류그룹 : private > ready
    ===========================================================*/
    function _ready(ins){
        document.addEventListener('DOMContentLoaded', ()=>{
            _initFoldState.call(ins);
            _initListActive.call(ins);
        });
        _setClickEvent(ins);
    }


    /*===========================================================
    	@분류그룹 : public
    ===========================================================*/
    /*===========================================================
    	@분류그룹 : public > 열기, 닫기
    ===========================================================*/
    function open(btn){
        // 설정
        var btnEl = typeof btn === 'string' ? document.querySelector(btn) : btn;
        var options = this.options;
        var attr = options.attr;
        var info = _getInfo.call(this, btnEl);

        // 독립실행 X
        if (info.isIndie == false || info.isIndie === 'false') {
            // 현재 리스트의 아이템들
            var items = info.item?.parentElement?.querySelectorAll('[' + attr.item + '="' + info.id + '"]') || [];
            var activeBtns = [];
            var activeLists = [];
            var activeCons = [];

            if (info.closeAll == false || info.closeAll === 'false') {
                // 전체 닫기 X (기본)
                items.forEach(function(item) {
                    var childBtn = item.querySelector('[' + attr.btn + '="' + info.id + '"].' + options.activeClass);
                    if (childBtn && childBtn !== btnEl) activeBtns.push(childBtn);

                    var childList = item.querySelector('[' + attr.list + '="' + info.id + '"][' + attr.depth + '="' + (Number(info.depth) + 1) + '"].' + options.activeClass);
                    if (childList) activeLists.push(childList);
                });
            } else {
                // 전체 닫기 O
                items.forEach(function(item) {
                    var childBtns = item.querySelectorAll('[' + attr.btn + '="' + info.id + '"].' + options.activeClass);
                    childBtns.forEach(function(childBtn) {
                        if (childBtn !== btnEl) activeBtns.push(childBtn);
                    });
                    var childLists = item.querySelectorAll('[' + attr.list + '="' + info.id + '"].' + options.activeClass);
                    childLists.forEach(function(childList) {
                        activeLists.push(childList);
                    });
                });
            }

            items.forEach(function(item) {
                var cons = item.querySelectorAll('[' + attr.con + '="' + info.id + '"].' + options.activeClass);
                cons.forEach(function(con) {
                    activeCons.push(con);
                });
            });

            activeBtns.forEach(function(b) {
                b.setAttribute('title', options.access.inactive);
                b.classList.remove(options.activeClass);
            });
            activeLists.forEach(function(l) {
                l.classList.remove(options.activeClass);
                core.animation.slideUp(l, info.speed);
            });
            activeCons.forEach(function(c) {
                c.classList.remove(options.activeClass);
                core.animation.slideUp(c, info.speed);
            });
        }

        // Default
        btnEl.setAttribute('title', options.access.active);
        btnEl.setAttribute('aria-expanded', true);
        btnEl.classList.add(options.activeClass);

        if (info.subList && info.subList.length > 0) {
            info.subList.forEach(function(sub) {
                sub.classList.add(options.activeClass);
                core.animation.slideDown(sub, info.speed);
                sub.setAttribute('aria-hidden', 'false');
            });
        } else if (info.con && info.con.length > 0) {
            info.con.forEach(function(con) {
                con.classList.add(options.activeClass);
                core.animation.slideDown(con, info.speed);
                con.setAttribute('aria-hidden', 'false');
            });
        }
    }

    function close(btn){
        // 설정
        var btnEl = typeof btn === 'string' ? document.querySelector(btn) : btn;
        var options = this.options;
        var attr = options.attr;
        var info = _getInfo.call(this, btnEl);

        // 전체 닫기 O
        if (info.closeAll == true || info.closeAll === 'true') {
            var items = info.item?.parentElement?.querySelectorAll('[' + attr.item + '="' + info.id + '"]') || [];
            items.forEach(function(item) {
                var subBtns = item.querySelectorAll('[' + attr.btn + '="' + info.id + '"].' + options.activeClass);
                subBtns.forEach(function(subBtn) {
                    subBtn.classList.remove(options.activeClass);
                    subBtn.setAttribute('title', options.access.inactive);
                    subBtn.setAttribute('aria-expanded', false);
                });

                var subLists = item.querySelectorAll('[' + attr.list + '="' + info.id + '"]');
                subLists.forEach(function(subList) {
                    subList.classList.remove(options.activeClass);
                    core.animation.slideDown(subList, info.speed);
                });
            });
        }

        // Default
        btnEl.setAttribute('title', options.access.inactive);
        btnEl.setAttribute('aria-expanded', false);
        btnEl.classList.remove(options.activeClass);

        if (info.subList && info.subList.length > 0) {
            info.subList.forEach(function(sub) {
                sub.classList.remove(options.activeClass);
                core.animation.slideDown(sub, info.speed);
                sub.setAttribute('aria-hidden', 'true');
            });
        } else if (info.con && info.con.length > 0) {
            info.con.forEach(function(con) {
                con.classList.remove(options.activeClass);
                core.animation.slideUp(con, info.speed);
                con.setAttribute('aria-hidden', 'true');
            });
        }
    }

    /*===========================================================
    	@분류그룹 : public > init
    ===========================================================*/
    accordion.fn = accordion.prototype = {
        constructor: accordion,
        // 초기화
        init : function(options){
            this.options = cui.deepCopyObject(defaultOptions); //옵션 카피
            if (options == null) {
                _ready(this);
                return this;
            }
            if (options.namespace == undefined) { //네임 커스텀
                if (options.attr) {
                    options.attr.group != undefined ? this.options.attr.group = options.attr.group : null;
                    options.attr.list != undefined ? this.options.attr.list = options.attr.list : null;
                    options.attr.item != undefined ? this.options.attr.item = options.attr.item : null;
                    options.attr.btn != undefined ? this.options.attr.btn = options.attr.btn : null;
                    options.attr.depth != undefined ? this.options.attr.depth = options.attr.depth : null;
                    options.attr.speed != undefined ? this.options.attr.speed = options.attr.speed : null;
                    options.attr.indie != undefined ? this.options.attr.indie = options.attr.indie : null;
                    options.attr.closeAll != undefined ? this.options.attr.closeAll = options.attr.closeAll : null;
                }
            } else { //공통 네임
                this.options.attr.group = 'data-'+ options.namespace +'-group';
                this.options.attr.list = 'data-'+ options.namespace +'-list';
                this.options.attr.item = 'data-'+ options.namespace +'-item';
                this.options.attr.btn = 'data-'+ options.namespace +'-btn';
                this.options.attr.depth = 'data-'+ options.namespace +'-depth';
                this.options.attr.speed = 'data-'+ options.namespace +'-speed';
                this.options.attr.indie = 'data-'+ options.namespace +'-indie';
                this.options.attr.closeAll = 'data-'+ options.namespace +'-close-all';
            }
            options.activeClass != undefined ? this.options.activeClass = options.activeClass : null;
            options.foldClass != undefined ? this.options.foldClass = options.foldClass : null;
            options.linkClass != undefined ? this.options.linkClass = options.linkClass : null;
            options.isCloseAll != undefined ? this.options.isCloseAll = options.isCloseAll : null;
            options.isIndie != undefined ? this.options.isIndie = options.isIndie : null;
            options.speed != undefined ? this.options.speed = options.speed : null;

            _ready(this);
            return this;
        },
        open : open,
        close : close,
    };
    accordion.fn.init.prototype = accordion.fn;

    return accordion;
})();
