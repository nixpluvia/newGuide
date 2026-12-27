/*===========================================================
	@분류그룹 : 익스플로러 전환 엣지로 전환
===========================================================*/
if(/MSIE \d|Trident.*rv:/.test(navigator.userAgent)) {
    window.location = 'microsoft-edge:' + window.location;

    setTimeout(function() {
        window.location = 'https://go.microsoft.com/fwlink/?linkid=2135547';
    }, 1);
}
