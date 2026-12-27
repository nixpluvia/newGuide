/**
 * expand 컴포넌트
 * @description 클릭 이벤트에 따른 확장 기능
 * @return {instance} 인스턴스
 */
cui.expand = (function(){
    const attr = {
        target : 'data-expand-target',
        trigger : 'data-expand-trigger',
    }
    /**
     * 확장 열기
     * @param {String} targetAttr 
     * @param {Function} callback 
     */
    function open(targetAttr, callback){
        const trigger = document.querySelector(`[${attr.trigger}="${targetAttr}"]`);
        const target = document.querySelector(`[${attr.target}="${targetAttr}"]`);

        if (trigger) {
            trigger.classList.add('active');
            trigger.setAttribute('title', '접기');
            trigger.setAttribute('aria-expanded', true);
        }
        if (target) {
            target.classList.add('active');
            target.setAttribute('aria-hidden', false);
        }
        // 콜백함수 실행
        if (callback) callback.call(target);
    }
    /**
     * 확장 닫기
     * @param {String} targetAttr 
     * @param {Function} callback 
     */
    function close(targetAttr, callback){
        const trigger = document.querySelector(`[${attr.trigger}="${targetAttr}"]`);
        const target = document.querySelector(`[${attr.target}="${targetAttr}"]`);

        if (trigger) {
            trigger.classList.remove('active');
            trigger.setAttribute('title', '펼치기');
            trigger.setAttribute('aria-expanded', false);
        }
        if (target) {
            target.classList.remove('active');
            target.setAttribute('aria-hidden', true);
        }
        // 콜백함수 실행
        if (callback) callback.call(target);
    }
    function init(){
        const triggers = document.querySelectorAll(`[${attr.trigger}]`);
        if (triggers.length > 0) {
            triggers.forEach(function(el){
                el.addEventListener('click', function(){
                    const targetAttr = this.getAttribute(attr.trigger);
                    const target = document.querySelector(`[${attr.target}="${targetAttr}"]`);
                    if (target && target.classList.contains('active')) {
                        this.classList.remove('active');
                        this.setAttribute('title', '펼치기');
                        this.setAttribute('aria-expanded', false);
                        target.classList.remove('active');
                        target.setAttribute('aria-hidden', true);
                    } else {
                        this.classList.add('active');
                        this.setAttribute('title', '접기');
                        this.setAttribute('aria-expanded', true);
                        target.classList.add('active');
                        target.setAttribute('aria-hidden', false);
                    }
                });
            });
        }
    }

    return {
        init : init,
        open : open,
        close : close,
    }
})();
