import { sheets } from "./mochiConfig";
import { closingPath, sampleClosing } from "./closingJourney";

// [sheet, source size, view width, view height, baseline, [centre x, baseline y][]].
// Every frame of a pose uses the same window. The painter's lowest stroke
// extends below the feet, and the third leap has a raised baseline.
const frames = {
  sit: ["base",384,66,74,74,[[48,96],[144,96],[240,96],[336,96]]],
  art: ["personality",1254,302,276,258,[[156,1224],[469,1224],[783,1224],[1096,1224]]],
  contact: ["personality",1254,248,236,234,[[157,572],[470,572],[784,572],[1097,572]]],
  wave: ["personality",1254,276,250,246,[[154,895],[467,895],[781,895],[1094,895]]],
  flight: ["movement",1254,250,220,214,[[159,1199],[465,1199],[782,1161],[1096,1199]]],
};
const messages = {
  art: ["i helped with this one.", "where's my portrait?", "trust the process.",
    "that paint was expensive.", "just one more stroke."],
  contact: ["i handle the emails.", "yes, she's available!", "typing...", "let's build something.",
    "i'll let gargi know.", "my inbox is open.", "professional email assistant."],
};

export function closingSprite(node, sprite, note, heart, reduced, redraw) {
  const awards = document.getElementById("achievements");
  const art = document.getElementById("art");
  const contact = document.getElementById("contact");
  const form = contact.querySelector("form");
  const button = sprite.parentElement;
  const visual = window.visualViewport;
  const abort = new AbortController();
  const listen = (el, event, handler) => el?.addEventListener(event,handler,{signal:abort.signal});
  let geometry, path, anchor, current, size, nav, blocked = false;
  let action, timer, stopTyping, dismiss, raf, lastPaint;

  function paint(pose, frame = 0) {
    const [sheet, source, w, h, feet, coords] = frames[pose];
    const [cx,cy] = coords[frame];
    const factor = anchor.width / (pose === "sit" ? 62 : pose === "wave" ? 248 : w);
    const key = [pose,frame,factor,size,anchor.direction].join("/");
    if (key === lastPaint) return;
    lastPaint = key;
    Object.assign(sprite.style, {
      width: w*factor+"px", height: h*factor+"px",
      left: (size-w*factor)/2+"px", top: size-feet*factor+"px",
      backgroundImage: `url("${sheets[sheet].url}")`,
      backgroundSize: source*factor+"px auto",
      backgroundPosition: `${(w/2-cx)*factor}px ${(feet-cy)*factor}px`,
      transform: anchor.direction === -1 ? "scaleX(-1)" : "",
    });
    sprite.dataset.frame = pose+":"+frame;
    heart.style.bottom = feet*factor+4+"px";
  }

  function hideNote() {
    clearTimeout(dismiss);
    note.hidden = heart.hidden = true;
  }
  function positionNote() {
    const box = sprite.getBoundingClientRect();
    const space = visual?.width ?? innerWidth;
    const left = Math.max(6, box.left-note.offsetWidth-7);
    const top = box.bottom-note.offsetHeight-4;
    if (left+note.offsetWidth > space-4 || top < nav || top > innerHeight) return hideNote();
    note.style.left = left-anchor.x+size/2+"px";
    note.style.top = top-anchor.y+scrollY+size+"px";
  }
  function say(text, duration) {
    if (!note.hidden) return;
    note.textContent = text;
    note.style.setProperty("--duration",duration+"ms");
    note.hidden = false;
    positionNote();
    dismiss = setTimeout(hideNote,duration);
  }
  function reset() {
    clearTimeout(timer);
    clearTimeout(stopTyping);
    action = null;
  }
  function idle() {
    reset();
    if (blocked || !current) return;
    const pose = current === "achievements" || current === "corner" ? "sit" : current;
    paint(pose,anchor.frame);
    if (reduced || !["contact","achievements"].includes(current)) return;
    timer = setTimeout(() => {
      if (pose === "sit") sequence("blink",pose,[1,2,3],60);
      else sequence("blink",pose,[2],130);
    },4000+Math.random()*4000);
  }
  function sequence(kind, pose, order, delay) {
    reset();
    action = kind;
    let index = 0;
    function next() {
      if (index === order.length) {
        if (kind !== "typing") return idle();
        index = 0;
      }
      paint(pose,order[index++]);
      timer = setTimeout(next,delay);
    }
    next();
  }

  function click() {
    if (blocked || !messages[current] || action === "success") return;
    if (current === "art") {
      if (action === "painting") return;
      if (!reduced) sequence("painting","art",[0,1,2,3,1,0],155);
      if (Math.random() >= .4) return;
    }
    const list = messages[current];
    say(list[Math.floor(Math.random()*list.length)],current === "art" ? 1800 : 2000);
  }

  function input(event) {
    if (!event.target.matches('input[name="name"],input[name="email"],textarea[name="message"]') ||
        blocked || current !== "contact" || reduced || action === "success") return;
    if (action !== "typing") sequence("typing","contact",[1,3,0,3],170);
    clearTimeout(stopTyping);
    stopTyping = setTimeout(idle,600);
  }
  function success() {
    if (current !== "contact" || blocked) return;
    reset();
    hideNote();
    if (!reduced) sequence("success","wave",[1,0,1,2,3,1,0,1,2,3],220);
    heart.hidden = false;
    say("delivered with love!",2200);
  }
  function render(place) {
    if (!path || blocked) return false;
    const point = sampleClosing(path,scrollY,place,reduced);
    if (!point && !current) return false;
    const changed = current !== point?.name;
    if (changed) {
      reset();
      hideNote();
      current = point?.name;
      sprite.hidden = !point;
      button.disabled = !!point && !messages[current];
    }
    if (!point) return false;
    // Mobile browser toolbars can scroll the first field out of view.
    // Use the focused field's existing label row as a fallback shelf.
    if (current === "contact" && innerWidth < 1024 && form.contains(document.activeElement)) {
      const field = document.activeElement;
      const ceiling = Math.max(nav, visual?.offsetTop ?? 0);
      if (field.matches("input,textarea") && (point.y-scrollY-point.width < ceiling || point.y-scrollY > (visual?.height ?? innerHeight)+(visual?.offsetTop ?? 0))) {
        const box = field.getBoundingClientRect();
        anchor = { ...point, width: Math.min(40,point.width), y: box.top+scrollY-2 };
      } else anchor = point;
    } else anchor = point;
    // On short landscape screens the form can scroll entirely past the navbar.
    if (current === "contact" && anchor.y-scrollY < nav+anchor.width && innerHeight < 500) {
      anchor = { ...point, width: 38, y: contact.querySelector("footer").getBoundingClientRect().top+scrollY-2 };
    }
    node.dataset.stage = current;
    node.style.transform = `translate3d(${anchor.x-size/2}px,${anchor.y-size}px,0)`;
    if (changed) idle();
    else if (current === "flight") paint("flight",point.frame);
    else {
      const [pose,frame] = sprite.dataset.frame.split(":");
      paint(pose,Number(frame));
    }
    if (!note.hidden) positionNote();
    return true;
  }

  function measure(g) {
    geometry = g;
    size = g.size;
    nav = g.nav;
    path = closingPath({awards,art,contact,keyboard:g.route.keyboard,size,nav});
  }
  function update() {
    if (raf || blocked || !geometry) return;
    raf = requestAnimationFrame(() => {
      raf = null;
      if (!blocked) {
        measure(geometry);
        redraw();
      }
    });
  }
  const resize = new ResizeObserver(update);
  for (const el of [awards,art,contact,form,...art.querySelectorAll(".art-print")]) resize.observe(el);
  const dialog = new MutationObserver(() => {
    const open = !!art.querySelector("dialog[open]");
    if (blocked === open) return;
    blocked = open;
    if (blocked) {
      reset();
      hideNote();
    } else {
      current = undefined;
      sprite.hidden = true;
      button.disabled = false;
      update();
    }
  });
  dialog.observe(art,{subtree:true,childList:true,attributes:true,attributeFilter:["open"]});
  const transforms = new MutationObserver(update);
  for (const el of art.querySelectorAll(".print-slot")) transforms.observe(el,{attributes:true,attributeFilter:["style"]});
  listen(art,"transitionend",update);
  listen(document.fonts,"loadingdone",update);
  listen(visual,"resize",update);
  listen(visual,"scroll",update);
  listen(button,"click",click);
  listen(button,"pointerdown",event => {
    if (current === "contact" && form.contains(document.activeElement)) event.preventDefault();
  });
  listen(form,"input",input);
  listen(form,"focusin",update);
  listen(form,"focusout",()=>{ if (action === "typing") idle(); update(); });
  listen(form,"mochi:delivered",success);
  return { measure, render, destroy() {
    abort.abort();
    reset();
    hideNote();
    cancelAnimationFrame(raf);
    resize.disconnect();
    dialog.disconnect();
    transforms.disconnect();
    button.disabled = false;
    sprite.hidden = true;
  }};
}

