/**
 * loading
 */
cui.loading = (function(){
    const _private = {
        loading : null,
        isRenderd : false,
    }
    
    function _render(){
        const html = `
        <div class="loading-dialog">
            <div class="loader-1"><span></span></div>
            <strong>Loading</strong>
        </div>
        `
        document.querySelector('#wrap').insertAdjacentHTML('beforeend', html);
        _private.loading = document.querySelector('.loading-dialog');
    }
    function show(){
        if (!_private.isRenderd) {
            _private.isRenderd = true;
            _render();
        }
        _private.loading.classList.add('active');
    }
    function hide(){
        _private.loading.classList.remove('active');
    }

    return {
        show : show,
        hide : hide,
    }
})();
