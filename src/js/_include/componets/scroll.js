/*===========================================================
	@분류그룹 : 스크롤 관련 함수
===========================================================*/
cui.scroll = (function(){
    // 스크롤 코어 변수
    const cores = {
        scroll : {
            isRegistered : false,
            handlers : [],
            eventHandler : null,
            countId : 0,
            useDebounce : false,
            useThrottle : false,
            timeout : {
                timer : null,
                delay : 20,
            },
        },
        move: {
            animationFrameId : null,
            isAnimating: false,
        },
        toggle : {
            use : false,
            els : null,
            targetClass : '.scroll-toggle',
            activeClass : 'finded',
            resizeHandlerId : null,
            breakpoint : null,
        },
        loopToggle : {
            use : false,
            els : null,
            targetClass : '.scroll-loop-toggle',
            activeClass : 'finded',
            breakpoint : null,
        },
    }

    /**
     * 요소 위치 정보 - 절대좌표
     * @param {Element, String} element // 요소ID
     * @returns {Object} //절대값 top, left
     */
    function getOffset(element) {
        var el = element instanceof Element ? element : document.querySelector(element);
        var rect = el.getBoundingClientRect();
        var scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;
        var scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        return {
            top: rect.top + scrollTop,
            left: rect.left + scrollLeft,
            bottom : rect.top + rect.height + scrollTop,
            width : rect.width,
            height : rect.height,
        };
    }
    /**
     * 요소 위치 정보 - 상대좌표
     * @param {Element, String} element // 요소ID
     * @returns {Object} //절대값 top, left
     */
    function getPosition(element) {
        var el = element instanceof Element ? element : document.querySelector(element);
        var rect = el.getBoundingClientRect();
        return {
            top: rect.top,
            left: rect.left,
            bottom : rect.top + rect.height,
            width : rect.width,
            height : rect.height,
        };
    }
    /**
     * 요소 좌표 Dataset 설정 (절대좌표)
     * @param {NodeList} elements
     */
    function _setElementsDataOffset(elements, targetObj){
        targetObj.posArr = [];
        elements.forEach(el=>{
            var pos = getOffset(el);
            el.setAttribute('data-pos-top', pos.top);
            el.setAttribute('data-pos-left', pos.left);
            el.setAttribute('data-pos-bottom', pos.bottom);
            targetObj.posArr.push({
                top: pos.top,
                left: pos.left,
                bottom: pos.bottom,
                offset : el.getAttribute('data-scroll-offset'),
            })
        });
    }

    /**
     * 스크롤 이벤트 등록
     */
    function _setScrollEvent(){ 
        if (cores.scroll.isRegistered == true) return false;
        if (cores.scroll.handlers.length < 1) return false;
        cores.scroll.isRegistered = true;
        cui.getDocument();
        
        if (cores.scroll.useDebounce) { //디바운스 사용 (Default)
            cores.scroll.eventHandler = cui.debounce.bind(this, _scrollHandler, cores.scroll.timeout);
        } else if (cores.scroll.useThrottle){ //쓰로틀 사용
            cores.scroll.eventHandler = cui.throttle.bind(this, _scrollHandler, cores.scroll.timeout);
        } else {
            cores.scroll.eventHandler = _scrollHandler;
        }
        window.addEventListener('scroll', cores.scroll.eventHandler);
    };
    /**
     * 스크롤 핸들러 실행
     */
    function _scrollHandler(){
        cui.setWindowPosition();
        cores.scroll.handlers.forEach(obj => obj.handler());
    };

    /**
     * 스크롤 이벤트 핸들러 등록
     * @param {function} handler // function handler
     */
    function setScroll(handler){
        var obj;
        if (typeof handler === 'object') {
            obj = handler;
        } else if (typeof handler === 'function'){
            ++cores.scroll.countId;
            obj = {
                id : cores.scroll.countId,
                handler : handler,
            }
        }
        // 핸들러 등록, 이벤트 등록
        cores.scroll.handlers.push(obj);
        _setScrollEvent();
        // 핸들러 아이디 반환
        return cores.scroll.countId;
    }

    /**
     * 스크롤 이벤트 핸들러 및 이벤트 삭제
     * @param {String, Number} handlerId //삭제할 Handler ID
     * @param {String} handlerName //삭제할 Handler 함수명
     */
    function removeScrollHandler(handlerId, handlerName){
        var flag = false;
        var handlerArr = cores.scroll.handlers;
        for (let i = 0; i < handlerArr.length; i++) {
            if (handlerArr[i].id === handlerId || (typeof handlerArr[i].handler === 'function' && handlerArr[i].handler.name === handlerName)) {
                handlerArr.splice(i, 1);
                flag = true;
                break;
            }
        }
        if (flag && handlerArr.length < 1) { // 등록된 handler 없을 경우
            window.removeEventListener('scroll', cores.scroll.eventHandler);
            cores.scroll.isRegistered = false;
        }
    }

    /**
     * 토글 클래스 스크롤
     * @param {Object} options 
     * @returns 
     */
    function toggleClass(options){
        if (options != null) {
            options.targetClass != undefined ? cores.toggle.targetClass = options.targetClass : null;
            options.activeClass != undefined ? cores.toggle.activeClass = options.activeClass : null;
        }
        cores.toggle.els = document.querySelectorAll(cores.toggle.targetClass);
        if (cores.toggle.els.length < 1) return false;

        cui.setWindow();
        // 요소 포지션 설정
        _setElementsDataOffset(cores.toggle.els, cores.toggle);
        // 리사이즈 이벤트 등록
        cores.toggle.resizeHandlerId = cui.setResize(_setElementsDataOffset.bind(null, cores.toggle.els, cores.toggle));
        // 스크롤 이벤트 등록
        setScroll(_toggleScrollHandler);
        // 기본시작
        _toggleScrollHandler();
    }
    /**
     * 토글 클래스 이벤트 핸들러
     */
    function _toggleScrollHandler(){
        var win = cui.getWindow();
        var doc = cui.getDocument();
        if (win.bottom >= parseInt(doc.height)) { //최하단
            cores.toggle.els.forEach(el =>{
                el.classList.add(cores.toggle.activeClass);
            });
            removeScrollHandler(null, '_toggleScrollHandler');
            cui.removeResizeHandler(cores.toggle.resizeHandlerId);
            return;
        }
        
        cores.toggle.posArr = cores.toggle.posArr.filter((el, idx) => {
            var top = el.offset != null ? el.top + Number(el.offset) : el.top;
            if (win.bottom >= top) {
                document.querySelectorAll(cores.toggle.targetClass+'[data-pos-top="'+ el.top +'"]').forEach(element => {
                    element.classList.add(cores.toggle.activeClass);
                });
                return false;
            }
            return true;
        });
        if (cores.toggle.posArr.length < 1) {
            removeScrollHandler(null, '_toggleScrollHandler');
            cui.removeResizeHandler(null, cores.toggle.resizeHandlerId);
        }
    }

    /**
     * 반복 토글 클래스 스크롤
     * @param {Object} options 
     * @returns 
     */
    function loopToggleClass(options){
        if (options != null) {
            options.targetClass != undefined ? cores.loopToggle.targetClass = options.targetClass : null;
            options.activeClass != undefined ? cores.loopToggle.activeClass = options.activeClass : null;
        }
        cores.loopToggle.els = document.querySelectorAll(cores.loopToggle.targetClass);
        if (cores.loopToggle.els.length < 1) return false;

        cui.setWindow();
        // 요소 포지션 설정
        _setElementsDataOffset(cores.loopToggle.els, cores.loopToggle);
        // 리사이즈 이벤트 등록
        cui.setResize(_setElementsDataOffset.bind(null, cores.loopToggle.els, cores.loopToggle.arr));
        // 스크롤 이벤트 등록
        setScroll(_loopToggleScrollHandler);
        // 기본시작
        _loopToggleScrollHandler();
    }
    /**
     * 반복 토글 클래스 이벤트 핸들러
     */
    function _loopToggleScrollHandler(){
        var win = cui.getWindow();
        cores.loopToggle.posArr.filter((el, idx) => {
            var top = el.offset != null ? el.top + Number(el.offset) : el.top;
            var targets = document.querySelectorAll(cores.loopToggle.targetClass+'[data-pos-top="'+ el.top +'"]');
            if (win.bottom >= top) {
                targets.forEach(element => {
                    element.classList.add(cores.loopToggle.activeClass);
                });
            } else {
                targets.forEach(element => {
                    element.classList.remove(cores.loopToggle.activeClass);
                });
            }
        });
    }
    /**
     * 토글 스크롤 포지션 수동 업데이트
     */
    function updateTogglePosition(){
        if (cores.toggle.els != null && cores.toggle.els.length > 0) {
            if (cores.toggle.posArr.length > 0) _setElementsDataOffset(cores.toggle.els, cores.toggle);
        }
        if (cores.loopToggle.els != null && cores.loopToggle.els.length > 0) {
            _setElementsDataOffset(cores.loopToggle.els, cores.loopToggle);
        }
    }


    /**
     * Animation Bezier Calc
     * @param {Number} progress 
     * @returns {Number}
     */
    function _easeInOutCubic(progress) {
        return progress < 0.5 ? 4 * progress ** 3 : 1 - Math.pow(-2 * progress + 2, 3) / 2;
    }
    /**
     * 화면 이동 이벤트
     * @param {String, Number} target // 요소ID || 위치값
     * @param {*} time // 진행시간
     */
    function move(target, time, bumper){
        var top;
        if (isNaN(Number(target))) {
            top = this.getOffset(target).top;
        } else {
            top = target;
        }
        if (bumper != undefined) top += Number(bumper);
        var duration = time == undefined && isNaN(Number(time)) ? 600 : time;

        const startPosition = document.documentElement.scrollTop;
        const distance = top - startPosition;
        const startTime = performance.now();
      
        function scrollAnimation(currentTime) {
            const elapsedTime = currentTime - startTime;
            const progress = Math.min(elapsedTime / duration, 1);
            const easedProgress = _easeInOutCubic(progress);
            const nextPosition = startPosition + distance * easedProgress;
      
            document.documentElement.scrollTop = nextPosition;
      
            if (progress < 1 && cores.move.isAnimating) {
                cores.move.animationFrameId = requestAnimationFrame(scrollAnimation);
            } else {
                cores.move.isAnimating = false;
            }
        }

        if (cores.move.isAnimating) {
            cancelAnimationFrame(cores.move.animationFrameId);
        }
        
        cores.move.isAnimating = true;
        cores.move.animationFrameId = requestAnimationFrame(scrollAnimation); 
    }
    /**
     * 애니메이션 중단 함수
     */
    function stopMove(){
        if (cores.move.isAnimating) {
            cancelAnimationFrame(cores.move.animationFrameId);
            cores.move.isAnimating = false;
        }
    }

    return {
        getOffset : getOffset,
        getPosition : getPosition,
        setScroll : setScroll,
        removeScrollHandler : removeScrollHandler,
        toggleClass : toggleClass,
        loopToggleClass : loopToggleClass,
        updateTogglePosition : updateTogglePosition,
        move : move,
        stopMove : stopMove,
    };
})();
