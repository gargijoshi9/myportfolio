import { useLayoutEffect, useRef } from "react";
import { preload } from "react-dom";
import { animations, sheets } from "./mochiConfig";

export default function MochiSprite({ pose, paused, reduced }) {
  const sprite = useRef(null);
  const animation = animations[pose] ?? animations.idle;
  const sheet = sheets[animation.sheet];
  preload(sheet.url, { as: "image" });

  useLayoutEffect(() => {
    const element = sprite.current;
    const { row, frames, durations, loop, blink } = animation;
    const percent = (index, count) => 100 * index / Math.max(1, count - 1);
    let timer;

    function draw(i) {
      const column = frames[i];
      element.style.backgroundPosition = `${percent(column, sheet.columns)}% ${percent(row, sheet.rows)}%`;
      element.dataset.frame = `${row}:${column}`;
      if (paused || reduced || (!loop && i === frames.length - 1)) return;
      let delay = durations[i];
      if (blink && i === 0) {
        delay = blink[0] + Math.random() * (blink[1] - blink[0]);
      }
      timer = setTimeout(() => draw((i + 1) % frames.length), delay);
    }
    draw(0);
    return () => clearTimeout(timer);
  }, [animation, sheet, reduced, paused]);

  return (
    <span className="mochi-sprite" aria-hidden="true" ref={sprite}
      style={{
        backgroundImage: `url("${sheet.url}")`,
        backgroundSize: `${sheet.columns * 100}% ${sheet.rows * 100}%`,
      }} />
  );
}
