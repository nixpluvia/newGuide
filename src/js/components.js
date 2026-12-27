/*===========================================================
	@분류그룹 : cui / Core
===========================================================*/
(function(global){
    var cui = (function(){
        const cores = {
            resize : {
                isRegistered : false,
                handlers : [],
                eventHandler : null,
                countId : 0,
                useDebounce : true,
                useThrottle : false,
                timeout : {
                    timer : null,
                    delay : 150,
                },                
            },
            docClick : {
                isRegistered : false,
                handlers : [],
                eventHandler : null,
                countId : 0,  
            },
            win : {
                width: null,
                height: null,
                bottom: null,
                top: null,
            },
            doc : {
                height : null,
            }
        };
        
        /**
         * 윈도우 기본 정보 설정
         */
        function setWindow(){ 
            cores.win.width = document.documentElement.clientWidth;
            cores.win.height = window.innerHeight;
            cores.win.top = window.scrollY || document.documentElement.scrollTop;
            cores.win.bottom = cores.win.top + cores.win.height;
        };
        /**
         * 윈도우 정보 가져오기
         * @param {boolean} isReset //정보 재설정
         * @returns 
         */
        function getWindow(isReset){
            if (isReset) setWindow();
            return {
                width : cores.win.width,
                height : cores.win.height,
                top : cores.win.top,
                bottom : cores.win.bottom,
            }
        }
        /**
         * 윈도우 position 정보만 재설정
         */
        function setWindowPosition(){
            cores.win.top = window.scrollY || document.documentElement.scrollTop;
            cores.win.bottom = cores.win.top + cores.win.height;
        }
        /**
         * Document 기본 정보 설정
         */
        function setDocument() {
            cores.doc.height = document.documentElement.scrollHeight;
        }
        /**
         * Document 정보 가져오기
         * @param {boolean} isReset //정보 재설정
         * @returns {Object}
         */
        function getDocument(isReset){
            if (isReset) setDocument();
            return {
                height : cores.doc.height,
            }
        }

        /**
         * 객체 깊은 복사
         * @param {Object} obj 
         * @returns 
         */
        function deepCopyObject(obj){
            return JSON.parse(JSON.stringify(obj));
        }

        /**
         * 디바운스
         * @param {*} func //실행함수
         * @param {*} timer //타이머 변수
         * @param {*} delay //실행 딜레이
         */
        function debounce (func, timeout) {
            clearTimeout(timeout.timer);
            timeout.timer = setTimeout(func, timeout.delay);
        };
        /**
         * 쓰로틀링
         * @param {*} func //실행함수
         * @param {*} timer //타이머 변수
         * @param {*} delay //실행 딜레이
         */
        function throttle (func, timeout) {
            if (!timeout.timer) {
                timeout.timer = setTimeout(function(){
                    timeout.timer = null;
                    func();
                }, timeout.delay);
            }
        };

        /**
         * 윈도우 리사이즈 이벤트
         */
        function _setWindowResize(){ 
            if (cores.resize.handlers.length < 1) return false;
            if (cores.resize.isRegistered == true) return false;
            cores.resize.isRegistered = true;
            
            if (cores.resize.useDebounce) { //디바운스 사용 (Default)
                cores.resize.eventHandler = debounce.bind(this, _resizeHandler, cores.resize.timeout);
            } else if (cores.resize.useThrottle){ //쓰로틀 사용
                cores.resize.eventHandler = throttle.bind(this, _resizeHandler, cores.resize.timeout);
            } else {
                cores.resize.eventHandler = _resizeHandler;
            }

            window.addEventListener('resize', cores.resize.eventHandler);
        };
        /**
         * 리사이즈 핸들러 실행
         */
        function _resizeHandler(){
            setWindow();
            cores.resize.handlers.forEach(obj=>obj.handler());
        };

        /**
         * 리사이즈 핸들러 등록
         * @param {function} handler 
         */
        function setResize(handler){
            var obj;
            if (typeof handler === 'object') {
                obj = handler;
            } else if (typeof handler == 'function'){
                obj = {
                    id : ++cores.resize.countId, //핸들러 아이디 생성
                    handler : handler,
                }
            }
            // 핸들러 등록, 이벤트 등록
            cores.resize.handlers.push(obj);
            _setWindowResize();
            // 핸들러 아이디 반환
            return obj.id;
        }
        /**
         * 리사이즈 핸들러 및 이벤트 삭제
         * @param {String, Number} handlerId //삭제할 Handler Id
         * @param {String} handlerName //삭제할 Handler 함수명
         */
        function removeResizeHandler(handlerId, handlerName){
            var flag = false;
            var handlerArr = cores.resize.handlers;
            for (let i = 0; i < handlerArr.length; i++) {
                if (handlerArr[i].id == handlerId || (typeof handlerArr[i].handler === 'function' && handlerArr[i].handler.name === handlerName)) {
                    handlerArr.splice(i, 1);
                    flag = true;
                    break;
                }
            }
            if (flag && handlerArr.length < 1) { // 등록된 handler 없을 경우
                window.removeEventListener('resize', cores.resize.eventHandler);
                cores.resize.isRegistered = false;
            }
        }



        /**
         * DOC 클릭 이벤트
         */
        function _setDocumentClick(){ 
            if (cores.docClick.isRegistered == true) return false;
            if (cores.docClick.handlers.length < 1) return false;
            cores.docClick.isRegistered = true;
            cores.docClick.eventHandler = _docClickHandler;

            document.addEventListener('click', cores.docClick.eventHandler);
        };
        /**
         * DOC 클릭 핸들러 실행
         */
        function _docClickHandler(event){
            const targetElement = event.target;

            cores.docClick.handlers.some(obj=> {
                try {
                    if (targetElement.closest(obj.target)) {
                        obj.handler.call(targetElement.closest(obj.target), event);
                        return true;
                    } else if (obj.target == null) {
                        obj.params ? obj.handler.call(this, event, obj.params) : obj.handler.call(this, event);
                    }
                } catch (error) {
                    console.error('Error executing click handler:', error);
                }
                return false;
            });
        };

        /**
         * DOC 클릭 핸들러 등록
         * @param {function} handler 
         */
        function setDocClick(target, handler, params){
            var obj;
            if (typeof handler === 'object') {
                obj = handler;
            } else if (typeof handler == 'function'){
                obj = {
                    id : ++cores.docClick.countId, //핸들러 아이디 생성
                    target : target || null,
                    handler : handler,
                    params : params,
                }
            }
            // 핸들러 등록, 이벤트 등록
            cores.docClick.handlers.push(obj);
            _setDocumentClick();
            // 핸들러 아이디 반환
            return obj.id;
        }
        /**
         * DOC 클릭 핸들러 및 이벤트 삭제
         * @param {String, Number} handlerId //삭제할 Handler Id
         * @param {String} functionName //삭제할 Handler 함수명
         */
        function removeDocClickHandler(handlerId, handlerName){
            var handlerArr = cores.docClick.handlers;
            var flag = false;
            for (let i = 0; i < handlerArr.length; i++) {
                if (handlerArr[i].id == handlerId || (typeof handlerArr[i].handler === 'function' && handlerArr[i].handler.name === handlerName)) {
                    handlerArr.splice(i, 1);
                    flag = true;
                    break; // 일치하는 핸들러를 찾으면 즉시 중단
                }
            }
            // 모든 핸들러가 제거되었을 경우 이벤트 리스너 제거
            if (flag && handlerArr.length < 1) {
                document.removeEventListener('click', cores.docClick.eventHandler);
                cores.docClick.isRegistered = false;
            }
        }


        function _ready(){
            document.addEventListener('DOMContentLoaded', ()=>{
                setWindow();
                setDocument();
            });
        }
        _ready();

        /*===========================================================
        	@분류그룹 : public
        ===========================================================*/
        var public = {
            win : cores.win,
            setWindow : setWindow,
            getWindow : getWindow,
            setWindowPosition : setWindowPosition,
            setDocument : setDocument,
            getDocument : getDocument,
            deepCopyObject : deepCopyObject,
            debounce : debounce,
            throttle : throttle,
            setResize : setResize,
            removeResizeHandler :removeResizeHandler,
            setDocClick : setDocClick,
            removeDocClickHandler :removeDocClickHandler,
        }

        return public;
    })();
    
    global.cui = cui;
})(window);


// @@include('./_include/componets/image.js')
// @@include('./_include/componets/scroll.js')
// @@include('./_include/componets/tab-box.js')
// @@include('./_include/componets/modal.js')
// @@include('./_include/componets/accordion.js')
// @@include('./_include/componets/check-all.js')
// @@include('./_include/componets/breadcrumb.js')
// @@include('./_include/componets/expand.js')
// @@include('./_include/componets/dropbox.js')
// @@include('./_include/componets/loading.js')
// @@include('./_include/componets/toast.js')
// @@include('./_include/componets/draggable.js')
// @@include('./_include/componets/floating.js')
