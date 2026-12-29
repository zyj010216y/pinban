// 跟手机打交道：是不是从主屏幕开的、怎么放到主屏幕、请浏览器长期留着进度
const U = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(U) || /Macintosh/.test(U) && navigator.maxTouchPoints > 1, wx = /MicroMessenger/i.test(U);
export const isStand = () => matchMedia('(display-mode:standalone)').matches || navigator.standalone === true;
export const how = () => (wx ? '现在是在微信里打开的：点右上角三个点，选“在浏览器打开”，再放。' : ios ? '在 Safari 里点“分享”，再点“添加到主屏幕”。' : '在浏览器菜单里点“添加到主屏幕”或者“安装”。') + (ios || wx ? '以后从图标进来是整屏的，进度也不容易被系统清掉。图标里的进度跟浏览器里的是两份：先在上面抄走，再到那边放回来。' : '以后从图标进来是整屏的。');
/** 请浏览器别自己清掉进度；答不答应看浏览器 */
export const keep = () => { try { navigator.storage?.persist?.().catch(() => {}); } catch { /* 没有这个本事的浏览器 */ } };
/** 抄到剪贴板，抄不了回 false */
export const copy = async x => { try { await navigator.clipboard.writeText(x); return true; } catch { return false; } };
