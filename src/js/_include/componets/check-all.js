/**
 * 전체 체크박스 컴포넌트
 * @return {instance} 인스턴스
 * @example
 * //사용법
 * const checkAll = cui.checkAll();
 * checkAll.toggleAll(id, toggle); //전체체크, 해제
 */
cui.checkAll = (function(){
    function checkAll(options, call){
        var options = options || null;
        return new checkAll.fn.init(options, call);
    }

    /*===========================================================
    	@분류그룹 : private
    ===========================================================*/
    // 기본 옵션
    const defaultOptions = {
        attr : {
            wrap : 'data-check-wrap',
            el : 'data-check',
            all : 'data-check-all',
        },
        activeClass : 'active',
    };

    /*===========================================================
    	@분류그룹 : private > 체크박스 이벤트
    ===========================================================*/
    function _setEvent(ins){
        document.addEventListener('change', function(event) {
            var target = event.target;
            if (target.matches('[' + ins.options.attr.all + ']')) {
                _handleCheckAll.call(target, ins);
            } else if (target.matches('[' + ins.options.attr.el + ']')) {
                _handleCheckbox.call(target, ins);
            }
        });
    }

    // 전체 체크박스
    function _handleCheckAll(ins){
        var options = ins.options;
        var attr = options.attr;

        var all = this;
        var id = all.getAttribute(attr.all);
        var wrap = all.closest('[' + attr.wrap + '="' + id + '"]');
        var els = wrap ? wrap.querySelectorAll('[' + attr.el + '="' + id + '"]') : document.querySelectorAll('[' + attr.el + '="' + id + '"]');

        // 체크여부 확인
        if (all.checked) {
            all.checked = true;
            els.forEach(function(el) { el.checked = true; });
        } else {
            all.checked = false;
            els.forEach(function(el) { el.checked = false; });
        }

        if (ins.options.callback) ins.options.callback();
    }

    // 일반 체크박스
    function _handleCheckbox(ins){
        var options = ins.options;
        var attr = options.attr;

        var ck = this;
        var id = ck.getAttribute(attr.el);
        var wrap = ck.closest('[' + attr.wrap + '="' + id + '"]');
        var all, cks;
        if (wrap) {
            all = wrap.querySelector('[' + attr.all + '="' + id + '"]');
            cks = wrap.querySelectorAll('[' + attr.el + '="' + id + '"]');
        } else {
            all = document.querySelector('[' + attr.all + '="' + id + '"]');
            cks = document.querySelectorAll('[' + attr.el + '="' + id + '"]');
        }

        if (!ck.checked) {
            // 체크 해제일 경우
            if (all) all.checked = false;
        } else {
            var flag = true;
            cks.forEach(function(el) {
                if (!el.checked) flag = false;
            });

            if (flag) {
                if (all) all.checked = true;
            } else {
                if (all) all.checked = false;
            }
        }

        if (ins.options.callback) ins.options.callback();
    }

    

    function _ready(ins){
        document.addEventListener("DOMContentLoaded", function(){
            _setEvent(ins);
        });
    }

    /*===========================================================
    	@분류그룹 : public > init
    ===========================================================*/
    checkAll.fn = checkAll.prototype = {
        constructor: checkAll,
        // 초기화
        init: function(options, call) {
            this.options = cui.deepCopyObject(defaultOptions); //옵션 카피
            if (call !== undefined) this.options.callback = call;
            if (options == null) {
                _ready(this);
                return this;
            }

            if (options.namespace === undefined) { //네임 커스텀
                if (options.attr) {
                    if (options.attr.wrap !== undefined) this.options.attr.wrap = options.attr.wrap;
                    if (options.attr.el !== undefined) this.options.attr.el = options.attr.el;
                    if (options.attr.all !== undefined) this.options.attr.all = options.attr.all;
                }
            } else { //공통 네임
                this.options.attr.wrap = 'data-' + options.namespace + '-wrap';
                this.options.attr.el = 'data-' + options.namespace;
                this.options.attr.all = 'data-' + options.namespace + '-all';
            }

            _ready(this);
            return this;
        },
        toggleAll: function(id, toggle) {
            if (id === undefined || toggle === undefined) return false;
            var options = this.options;
            var attr = options.attr;
            var cks = document.querySelectorAll('[' + attr.el + '="' + id + '"]');
            var alls = document.querySelectorAll('[' + attr.all + '="' + id + '"]');

            if (toggle === true) {
                cks.forEach(function(el) { el.checked = true; });
                alls.forEach(function(el) { el.checked = true; });
            } else {
                cks.forEach(function(el) { el.checked = false; });
                alls.forEach(function(el) { el.checked = false; });
            }
        },
        getChecked: function(id) {
            var options = this.options;
            var attr = options.attr;
            var result = {
                count: 0,
                valueArray: [],
            };
            var alls = document.querySelectorAll('[' + attr.all + '="' + id + '"]');
            var cks = document.querySelectorAll('[' + attr.el + '="' + id + '"]');
            alls.forEach(function(el) {
                if (el.checked) {
                    result.valueArray.push(el.value);
                }
            });
            cks.forEach(function(el) {
                if (el.checked) {
                    result.valueArray.push(el.value);
                    result.count++;
                }
            });
            return result;
        }
    };
    checkAll.fn.init.prototype = checkAll.fn;

    return checkAll;
})();
