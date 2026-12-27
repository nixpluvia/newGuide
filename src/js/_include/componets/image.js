/*===========================================================
	@분류그룹 : 이미지 관련 함수
===========================================================*/
/**
 * 대체 이미지 설정
 * @param {instance} el // 이미지 element
 * @param {String} src // 이미지 경로
 */
cui.imgError = function(el, src){
    el.onerror= null;
    el.src= src;
}

/**
 * WIDE 이미지 체크
 * @param {string|HTMLImageElement|NodeList|HTMLCollection|HTMLImageElement[]} target 이미지 선택자 또는 요소
 */
cui.findWideImg = function(target){
    const images = typeof target === 'string'
        ? document.querySelectorAll(target)
        : target?.nodeType === 1 ? [target] : Array.from(target || []);

    images.forEach(function(image){
        if (image.naturalWidth > image.naturalHeight) {
            image.classList.add('wide');
        }
    });
}
