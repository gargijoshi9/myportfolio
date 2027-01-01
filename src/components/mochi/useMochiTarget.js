import { useLayoutEffect } from "react";
import { visualSize } from "./mochiConfig";

// Keep the drawing coordinate system fixed. Only the native button's bounds
// change as the active crop changes, including during crossfades.
export function useMochiTarget(root, reduced) {
  useLayoutEffect(() => {
    const framesHeight = 74/visualSize.cellPixels;
    const node = root.current;
    const button = node.querySelector(".mochi-pet");
    const canvas = button.firstElementChild;
    const heart = button.lastElementChild;
    const nav = document.querySelector('nav[aria-label="Main"]');
    let pulse, peek, press;
    function align() {
      const origin = node.getBoundingClientRect();
      if (!origin.width) return;
      const scale = origin.width/node.offsetWidth;
      let best = 0, box;
      for (const layer of canvas.querySelectorAll(".mochi-sprite,.project-pose,.hero-mochi-sprite,.mochi-closing")) {
        if (layer.closest("[hidden]")) continue;
        const opacity = (layer.style.opacity || 1)*(layer.parentElement.style.opacity || 1);
        if (opacity <= best) continue;
        const r = layer.getBoundingClientRect();
        if (!r.width) continue;
        best = opacity;
        box = r;
        if (layer.matches(".mochi-sprite")) {
          const sleep = layer.dataset.frame?.startsWith("3:");
          const height = r.height*(sleep ? .58 : framesHeight);
          box = { left: origin.left, top: r.bottom-height, width: origin.width, height };
        }
      }
      if (!box) return;
      const visual = window.visualViewport;
      const right = (visual?.offsetLeft ?? 0)+(visual?.width ?? innerWidth);
      const bottom = (visual?.offsetTop ?? 0)+(visual?.height ?? innerHeight);
      const ceiling = Math.max(nav?.getBoundingClientRect().bottom ?? 0,visual?.offsetTop ?? 0);
      const w = Math.max(44,box.width), h = Math.max(44,box.height);
      const x = Math.max(visual?.offsetLeft ?? 0,Math.min(right-w,box.left+(box.width-w)/2));
      const center = box.top+(box.height-h)/2;
      const y = box.top >= bottom ? box.top :
        Math.min(bottom-h,node.dataset.stage === "contact" ? box.top+box.height-h : center);
      const set = (name,n) => button.style.setProperty(name,n/scale+"px");
      set("--hit-x",x-origin.left);
      set("--hit-y",y-origin.top);
      set("--hit-w",w);
      set("--hit-h",h);
      set("--heart-x",Math.max(2,Math.min(right-21,x+w*.63))-x);
      set("--heart-y",Math.min(bottom-22,Math.max(ceiling+28,y-15))-y);
      set("--heart-size",18);
    }
    // Observe drawing writes only. Button geometry never feeds back into
    // the sprite observer or the scroll controller.
    const observer = new MutationObserver(align);
    observer.observe(canvas,{subtree:true,childList:true,attributes:true,attributeFilter:["style","hidden","data-frame"]});
    observer.observe(node,{attributes:true,attributeFilter:["style","data-stage","hidden"]});
    align();
    function down(e) {
      press = { x:e.clientX, y:e.clientY, scroll:scrollY };
      if (e.isPrimary && e.button === 0 && e.isTrusted) button.setPointerCapture(e.pointerId);
    }
    function move(e) {
      if (press && Math.hypot(e.clientX-press.x,e.clientY-press.y)>10) press.swipe = true;
    }
    function cancel() { press = null; }
    function activate(e) {
      const swipe = press && (press.swipe || Math.abs(scrollY-press.scroll)>10);
      press = null;
      if (e.detail && swipe) {
        e.stopImmediatePropagation();
        return;
      }
      align();
      pulse?.cancel();
      pulse = heart.animate([
        {opacity:1,translate:"0 0"}, {opacity:1,offset:.45},
        {opacity:0,translate:reduced ? "0 0" : "0 -24px"},
      ],{duration:800,easing:"ease-out"});
      const featured = canvas.querySelector(".featured-peek:not([hidden])");
      if (!reduced && featured && !node.dataset.stage) {
        peek?.cancel();
        peek = featured.animate([{translate:"0 0"},{translate:"0 -6px"},{translate:"0 0"}],
          {duration:580,easing:"ease-in-out"});
      }
    }
    const events = {pointerdown:down,pointermove:move,pointercancel:cancel,click:activate};
    for (const [type,fn] of Object.entries(events)) button.addEventListener(type,fn,true);
    window.visualViewport?.addEventListener("resize",align);
    return () => {
      observer.disconnect();
      for (const [type,fn] of Object.entries(events)) button.removeEventListener(type,fn,true);
      window.visualViewport?.removeEventListener("resize",align);
      pulse?.cancel();
      peek?.cancel();
    };
  },[root,reduced]);
}
