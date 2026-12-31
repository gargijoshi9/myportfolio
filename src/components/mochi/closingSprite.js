import { frames, sheets, visualSize } from "./mochiConfig";
import { closingPath, sampleClosing } from "./closingJourney";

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
  const button = sprite.closest("button");
  const visual = window.visualViewport;
  const abort = new AbortController();
  const listen = (el, event, handler) => el?.addEventListener(event,handler,{signal:abort.signal});
  let geometry, path, anchor, current, size, nav, blocked = false;
  let action, timer, stopTyping, dismiss, deliveredTimer, delivered = false, raf, lastPaint;

  function paint(pose, frame = 0) {
    const [sheet, source, w, h, feet, coords] = frames[pose];
    const [cx,cy] = coords[frame];
    const factor = anchor.width / (pose === "sit" ? visualSize.seatedPixels : pose === "wave" ? (current === "achievements" ? 208 : 248) : w);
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
      if (pose === "sit") sequence("blink",pose,[1,2,2,3],60);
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
    if (blocked || action === "success") return;
    if (current === "achievements") {
      if (!reduced && action !== "waving") sequence("waving","wave",[1,0,2,3],135);
      return;
    }
    if (!messages[current]) return;
    if (current === "contact" && !reduced && action !== "typing") {
      sequence("tap","contact",[1,3,1,3],165);
    }
    if (current === "art") {
      if (action === "painting") return;
      if (!reduced) sequence("painting","art",[0,1,2,3,1,0],155);
    }
    const list = messages[current];
    say(list[Math.floor(Math.random()*list.length)],current === "art" ? 1800 : 2000);
  }

  function input(event) {
    if (!event.target.matches('input[name="name"],input[name="email"],textarea[name="message"]') ||
        blocked || current !== "contact" || reduced) return;
    if (action === "success") {
      clearTimeout(deliveredTimer);
      delivered = false;
      hideNote();
    }
    if (action !== "typing") sequence("typing","contact",[1,3,0,3],170);
    clearTimeout(stopTyping);
    stopTyping = setTimeout(idle,600);
  }
  function success() {
    if (blocked || !path) return;
    reset();
    hideNote();
    clearTimeout(deliveredTimer);
    delivered = true;
    current = "contact";
    sprite.hidden = false;
    action = "success";
    redraw();
    if (!reduced) sequence("success","wave",[1,0,1,2,3,1,0,1,2,3],220);
    heart.hidden = false;
    say("i'll let gargi know!",2800);
    deliveredTimer = setTimeout(() => {
      delivered = false;
      if (action === "success") idle();
      redraw();
    }, 3000);
  }
  function render(place) {
    if (!path || blocked) return false;
    let point = delivered ? path.anchors.at(-1) : sampleClosing(path,scrollY,place,reduced);
    // On short screens a visitor may start typing before the laptop
    // perch has entered the viewport.
    const field = document.activeElement;
    if (!delivered && innerWidth < 1024 && form.contains(field) && field.matches("input,textarea")) {
      const box = field.getBoundingClientRect();
      const top = Math.max(nav, visual?.offsetTop ?? 0);
      const bottom = (visual?.height ?? innerHeight) + (visual?.offsetTop ?? 0);
      if (box.bottom > top && box.top < bottom) {
        const desk = path.anchors.at(-1);
        point = desk.y-scrollY-desk.width >= top && desk.y-scrollY <= bottom
          ? desk : { ...desk, width: innerWidth < 768 ? Math.max(68, desk.width * 0.9) : 50, y: box.top+scrollY-2 };
      }
    }
    if (!point && !current) return false;
    const changed = current !== point?.name;
    if (changed) {
      reset();
      hideNote();
      current = point?.name;
      sprite.hidden = !point;
    }
    if (!point) return false;
    anchor = point;
    // On short landscape screens the form can scroll entirely past the navbar.
    if (current === "contact" && anchor.y-scrollY < nav+anchor.width && innerHeight < 500 && !form.contains(field)) {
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
    clearTimeout(deliveredTimer);
    cancelAnimationFrame(raf);
    resize.disconnect();
    dialog.disconnect();
    transforms.disconnect();
    sprite.hidden = true;
  }};
}

