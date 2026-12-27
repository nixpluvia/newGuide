/*===========================================================
	@분류그룹 : 드래그
===========================================================*/
cui.draggable = (function(){
    const selector = '.draggable, .draggable-fixed, .ui-drag';
    let drag = null;

    function init(){
        document.addEventListener('pointerdown', start);
    }

    function start(event){
        if (drag || !event.isPrimary || event.button !== 0) return;
        const el = event.target.closest(selector);
        if (!el) return;

        const rect = el.getBoundingClientRect();
        drag = {
            el, id: event.pointerId,
            startX: event.clientX, startY: event.clientY,
            grabX: event.clientX - rect.left, grabY: event.clientY - rect.top,
            moving: false
        };
        document.addEventListener('pointermove', move);
        document.addEventListener('pointerup', end);
        document.addEventListener('pointercancel', end);
        el.addEventListener('lostpointercapture', end);
        el.addEventListener('dragstart', preventNativeDrag);
        window.addEventListener('blur', end);
    }

    function preventNativeDrag(event){
        event.preventDefault();
    }

    // absolute는 기준 부모의 테두리 안쪽, fixed는 브라우저 화면을 사용합니다.
    function bounds(el){
        const parent = el.offsetParent;
        if (getComputedStyle(el).position === 'fixed' || !parent ||
            (parent === document.body && getComputedStyle(parent).position === 'static')) {
            return {left: 0, top: 0, width: document.documentElement.clientWidth,
                height: document.documentElement.clientHeight};
        }
        const rect = parent.getBoundingClientRect();
        return {
            left: rect.left + parent.clientLeft,
            top: rect.top + parent.clientTop,
            width: parent.clientWidth,
            height: parent.clientHeight
        };
    }

    function move(event){
        if (!drag || event.pointerId !== drag.id) return;
        const {el, startX, startY, grabX, grabY} = drag;
        if (!el.isConnected) return end(event);
        if (!drag.moving) {
            if (Math.hypot(event.clientX - startX, event.clientY - startY) < 4) return;
            drag.moving = true;
            el.setPointerCapture(event.pointerId);
        }

        const area = bounds(el);
        const rect = el.getBoundingClientRect();
        const left = Math.max(area.left, Math.min(event.clientX - grabX, area.left + area.width - rect.width));
        const top = Math.max(area.top, Math.min(event.clientY - grabY, area.top + area.height - rect.height));

        // 현재 위치와의 차이만 반영해 부모 스크롤과 기존 transform을 유지합니다.
        const style = getComputedStyle(el);
        const x = el.offsetLeft - parseFloat(style.marginLeft) + left - rect.left;
        const y = el.offsetTop - parseFloat(style.marginTop) + top - rect.top;
        el.style.right = 'auto';
        el.style.bottom = 'auto';
        el.style.left = x + 'px';
        el.style.top = y + 'px';
    }

    function end(event){
        if (!drag || (event.type !== 'blur' && event.pointerId !== drag.id)) return;
        const {el, id} = drag;
        drag = null;
        document.removeEventListener('pointermove', move);
        document.removeEventListener('pointerup', end);
        document.removeEventListener('pointercancel', end);
        el.removeEventListener('lostpointercapture', end);
        el.removeEventListener('dragstart', preventNativeDrag);
        window.removeEventListener('blur', end);
        if (el.hasPointerCapture(id)) el.releasePointerCapture(id);
    }

    return { init };
})();
