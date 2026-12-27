/**
 * Breadcrumb
 * @return {function}
 * @example
 * //사용법
 * cui.breadcrumb(); //class명 breadcrumb 사용시
 * cui.breadcrumb('breadcrumb id');
 */
cui.breadcrumb = (function(){
    var el = null;
    function breadcrumb(element){
        el = element == undefined ? '.breadcrumb' : element;
        if (document.querySelector(el) == null) return false;
        _checkOverflow(el);
        cui.setResize(_checkOverflow);
    }

    function _checkOverflow(){
        var wrap = document.querySelector(el);
        var list = wrap.querySelector('.list');
        var lis = list.querySelectorAll('li');
        if (lis.length < 6 && list.scrollWidth > list.clientWidth != true) {
            wrap.classList.remove('skip');
        } else {
            wrap.classList.add('skip');
        }
    }

    return breadcrumb;
})();
