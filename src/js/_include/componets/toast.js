/**
 * Toast 컴포넌트
 * @description 사용자에게 알림 메시지를 표시하는 컴포넌트
 */
cui.toast = (function(){
    const _private = {
        toasts : {},
        isRenderd : false,
        count : 0,
        container : null,
        toasts : {},
        name : {
            toast : 'toast_',
        }
    }
    
    function _init(){
        const html = `<div id="toastContainer" class="toast-container"></div>`;
        document.querySelector('#wrap').insertAdjacentHTML('beforeend', html);
        _private.container = document.querySelector('#toastContainer');
        _private.isRenderd = true;
    }
    function _render(status, type){
        const id = _private.name.toast + _private.count;
        const nowStatus = status || 'info'; // 기본값 설정
        let html = '';
        if (type && type === 'mini') {
            html = `
            <div class="toast mini" data-toast-id="${id}" data-status="${nowStatus}" role="alert" aria-live="assertive" aria-atomic="true">
                <strong class="title"></strong>
            </div>
            `;
            _private.container.insertAdjacentHTML('beforeend', html);
            _private.toasts[id] = {};
            _private.toasts[id].toast = document.querySelector(`.toast[data-toast-id="${id}"]`);
            _private.toasts[id].content = _private.toasts[id].toast.querySelector('.title');
        } else {
            html = `
            <div class="toast" data-toast-id="${id}" data-status="${nowStatus}" role="alert" aria-live="assertive" aria-atomic="true">
                <div class="toast-head">
                    <strong class="title"></strong>
                    <small class="time"></small>
                    <button type="button" class="btn-close" aria-label="Close" onclick="cui.toast.close('${id}')"></button>
                </div>
                <div class="toast-body"></div>
            </div>
            `;
            _private.container.insertAdjacentHTML('beforeend', html);
            _private.toasts[id] = {};
            _private.toasts[id].toast = document.querySelector(`.toast[data-toast-id="${id}"]`);
            _private.toasts[id].title = _private.toasts[id].toast.querySelector('.toast-head .title');
            _private.toasts[id].time = _private.toasts[id].toast.querySelector('.toast-head .time');
            _private.toasts[id].content = _private.toasts[id].toast.querySelector('.toast-body');
        }
        

        ++_private.count;
        return id;
    }
    /**
     * 토스트 메시지 실행
     * @param {Object} Object
     * @returns 
     */
    function action({title, time, message, status, type}){
        if (message == undefined) return false;
        if (_private.isRenderd == false) _init();
        const id = _render(status, type);

        if (_private.toasts[id].title) _private.toasts[id].title.innerText = title;
        if (time && _private.toasts[id].time) { //상대시간 설정
            const now = dayjs();
            const pastTime = dayjs(time);
            _private.toasts[id].time.innerText = pastTime.from(now);
        } else {
            delete _private.toasts[id].time;
        }
        if (_private.toasts[id].content) _private.toasts[id].content.innerText = message;
        _private.container.classList.add('active');
        _private.toasts[id].toast.classList.add('active');

        // 자동으로 닫기
        _private.toasts[id].timer = setTimeout(function(){
            close(id);
        }, 3000);

        // 마우스 호버시 자동 닫기 해제
        _private.toasts[id].enter = function(){
            clearTimeout(_private.toasts[id].timer);
            _private.toasts[id].timer = null;
        }
        _private.toasts[id].toast.addEventListener('mouseenter', _private.toasts[id].enter);
        // 마우스 아웃시 자동 닫기 재설정
        _private.toasts[id].leave = function(){
            if (_private.toasts[id].timer == null) {
                _private.toasts[id].timer = setTimeout(()=>{
                    close(id);
                }, 3000);
            }
        }
        _private.toasts[id].toast.addEventListener('mouseleave', _private.toasts[id].leave);
    }

    /**
     * 토스트 메시지 닫기 및 삭제
     * @param {String} id 
     * @returns 
     */
    function close(id){
        if (id == undefined || !_private.toasts[id]) return false;

        _private.toasts[id].toast.classList.remove('active');
        setTimeout(function(){
            _private.toasts[id].toast.removeEventListener('mouseenter', _private.toasts[id].enter);
            _private.toasts[id].toast.removeEventListener('mouseleave', _private.toasts[id].leave);
            
            _private.toasts[id].toast.remove();
            delete _private.toasts[id];
            if (Object.keys(_private.toasts).length < 1) _private.container.classList.remove('active');
        }, 500);
    }

    return {
        action : action,
        close : close,
    }
})();
