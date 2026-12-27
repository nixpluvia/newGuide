/**
 * 슬라이드 accessibility
 * @param {String} slideId
 */
function _slideMutipleFocus(slideId, slideView){
    var activeIndex = $(slideId + " .swiper-slide-active").index() + 1;
    $(slideId + " .swiper-slide a").attr({"tabindex":"-1","aria-hidden" : true});
    $(slideId + " .swiper-slide-active a").attr({"tabindex" : "0","aria-hidden" : false});
    if (slideView == "auto") return;
    var slideView = parseInt(slideView);
    $(slideId + " .swiper-slide:nth-child(n+"+activeIndex+"):nth-child(-n+"+(activeIndex+slideView-1)+") a").attr({"tabindex" : "0","aria-hidden" : false});
}
/**
 * 슬라이드 accessibility
 * @param {String} slideId
 */
function _slideFocus(slideId){
    $(slideId + " .swiper-slide a").attr({"tabindex":"-1","aria-hidden" : true});
    $(slideId + " .swiper-slide-active a").attr({"tabindex" : "0","aria-hidden" : false});
}

/**
 * 슬라이드 정지 토글
 * @param {Instance} slide
 * @param {Boolean} isStop
 */
function toggleAutoPlay(slide, isStop){
    if (isStop == true) {
        slide.autoplay.stop();
    } else {
        slide.autoplay.start();
    }
}

document.addEventListener("DOMContentLoaded", function(){
    document.documentElement.style.setProperty('--vw', (window.innerWidth * 0.01) + "px");// 모바일 100vw 대응
    document.documentElement.style.setProperty('--vh', (window.innerHeight * 0.01) + "px");// 모바일 100vh 대응
    document.documentElement.style.setProperty('--scrollbar-width', (window.innerWidth - document.documentElement.clientWidth) + "px");// 브라우저 스크롤바 너비 계산
});