/**
 * 플로팅 박스
 * @return {instance} 인스턴스
 */
cui.floating = (function(){
    const _private = {
        attr : {
            target : 'data-floating-target',
            trigger : 'data-floating-trigger',
            position : 'data-position',
        },
        activeClass : 'active',
        isOver : false,
        trigger : null,
    }

    /**
     * 이벤트 등록
     */
    function _setEvent(){
        document.addEventListener('mouseover', _onMouseover);
        document.addEventListener('mouseout', _onMouseout);
    }
    /**
     * 마우스 Over 핸들러
     * @param {*} event
     */
    function _onMouseover(event){
        if (_private.isOver) return;
        let trigger = event.target.closest('['+ _private.attr.trigger +']');
        let target = event.target.closest('['+ _private.attr.target +']');
        if (trigger) {
            _private.trigger = trigger;
            _private.isOver = true;
            // var exceptId = trigger.getAttribute(_private.attr.trigger);
            _handleFloatbox.call(trigger, event);
        } else if (target) {
            _private.isOver = true;
            trigger = _private.trigger;
            _handleFloatbox.call(trigger, event);
        }
    }
    /**
     * 마우스 Out 핸들러
     * @param {*} event
     */
    function _onMouseout(event){
        if (_private.isOver) {
            let trigger = event.target.closest('['+ _private.attr.trigger +']');
            let targetBox = event.target.closest('['+ _private.attr.target +']');

            if (!trigger || !targetBox) {
                _closeAll();
                _private.isOver = false;
            }
        }
    }
    /**
     * 드롭박스 컨트롤
     */
    function _handleFloatbox(event){
        let el = this;
        let id = el.getAttribute(_private.attr.trigger);
        let trigger = document.querySelector('['+ _private.attr.trigger +'="'+ id +'"]');
        let target = document.querySelector('['+ _private.attr.target +'="'+ id +'"]');
        let position = target.getAttribute(_private.attr.position);
        position = position == null ? "left" : position;

        target.style.top = "";
        target.style.bottom = "";
        let bound = el.getBoundingClientRect();
        let tW = target.offsetWidth;
        let tH = target.offsetHeight;
        let bt = bound.top;
        let bb = bound.bottom;
        let bl = bound.left;
        let br = cui.win.width - bound.right;
        let dir = 'left';
        trigger.classList.add(_private.activeClass);
        trigger.setAttribute('title', '접기');
        target.classList.add(_private.activeClass);

        
        if (bb + tH > cui.win.height) {
            if (bb > cui.win.height - tH) {//겹침
                target.style.bottom = cui.win.height - bt + "px";
            } else {
                target.style.bottom = "0px";
            }
        } else {
            target.style.top = bb +'px';
        }
        
        let move = '';
        if (position == "center") {
            bl = (bl + (bound.width / 2)) - (tW / 2);
            br = cui.win.width - (bl + tW);
            move = bl;
            if (bl < 0) {
                move = 0;
            } else if (br < 0) {
                dir = 'right';
                move = 0;
            }
        } else if (position == "right") {
            dir = "right";
            bl = br + tW;
            move = br;
            if (bl > cui.win.width) return target.style.left = '0px';
        } else {
            br = bl + tW;
            move = bl;
            if (br > cui.win.width) return target.style.right = '0px';
        }

        target.style[dir] = move+'px';
        target.setAttribute('aria-hidden', false);
    }

    /**
     * 전체 닫기
     * @param {*} exceptId 
     */
    function _closeAll(exceptId){
        let trigger;
        let target;
        if (exceptId == undefined) {
            trigger = document.querySelectorAll('['+ _private.attr.trigger +']');
            target = document.querySelectorAll('['+ _private.attr.target +']');
        } else {
            trigger = document.querySelectorAll('['+ _private.attr.trigger +']:not(['+ _private.attr.trigger +'="'+ exceptId +'"]');
            target = document.querySelectorAll('['+ _private.attr.target +']:not(['+ _private.attr.target +'="'+ exceptId +'"]');
        }

        trigger.forEach((el)=>{
            el.setAttribute('title', '펼치기');
            el.classList.remove(_private.activeClass);
        });
        target.forEach((el)=>{
            if (el.classList.contains(_private.activeClass)) {
                el.setAttribute('aria-hidden', true);
                el.classList.remove(_private.activeClass);
            }
        });
    }

    /**
     * 초기화
     */
    function init(){
        _setEvent();
    }

    return {
        init : init,
    }
})();
