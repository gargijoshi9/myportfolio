import { useRef } from "react";
import { ArrowLeft, ArrowRight, ArrowDownRight } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { keyboardRows, keys } from "../data/skillsKeyboard";

function SkillKey({ skill, selected, onSelect, register }) {
  const Icon = skill.icon;
  return (
    <button ref={register} type="button" className="cap technology" aria-pressed={selected}
      aria-label={skill.displayName === skill.name ? skill.name : `${skill.displayName} — ${skill.name}`} onClick={() => onSelect(skill, true)}>
      {Icon ? <Icon aria-hidden="true" color={skill.color} /> :
        <img alt="" draggable="false" src={import.meta.env.BASE_URL + "skills/" + skill.logo} />}
      <span>{skill.displayName}</span>
    </button>
  );
}

export default function SkillsKeyboard({ selected, onSelect, children }) {
  const buttons = useRef(new Map());
  const reduced = useReducedMotion();
  const index = keys.indexOf(selected);

  function move(step, focus = false) {
    const skill = keys[(index + step + keys.length) % keys.length];
    const button = buttons.current.get(skill);
    onSelect(skill);
    if (focus) button.focus();
    if (!reduced) {
      button.animate([
        { transform: "translateY(0)" },
        { transform: "translateY(var(--travel))", boxShadow: "var(--pressed-shadow)" },
        { transform: "translateY(0)" },
      ], { duration: 190, easing: "ease-out" });
    }
  }

  function handleKey(event) {
    if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const columns = window.matchMedia("(max-width: 47.999rem)").matches ? 4 : keyboardRows[0].keys.length;
    const steps = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns };
    if (event.key === "Escape") {
      event.preventDefault();
      move(-index, true);
    } else if (Object.hasOwn(steps, event.key)) {
      event.preventDefault();
      const focused = keys.findIndex(skill => buttons.current.get(skill) === event.target);
      move(steps[event.key] + (focused < 0 ? 0 : focused - index), true);
    }
  }

  return (
    <div className="skills-board" role="group" aria-label="Skills keyboard" onKeyDown={handleKey}>
      <div className="board-brand" aria-hidden="true">
        <span>GJ / TOOLBOX.EXE</span>
        <div><span>ON</span><span>CAPS</span><span>CAT</span></div>
      </div>
      {keyboardRows.map(({ category, keys: row }, i) => (
        <div className="board-row" key={category} role="group" aria-label={category}>
          <button className="cap modifier" type="button" onClick={() => onSelect(row[0], true)}>
            <span aria-hidden="true">{String(i + 1).padStart(2, "0")} <ArrowDownRight size={14} /></span>
            {category}
          </button>
          {row.map(skill => (
            <SkillKey key={skill.id} skill={skill} selected={selected === skill} onSelect={onSelect}
              register={node => {
                if (node) buttons.current.set(skill, node);
                else buttons.current.delete(skill);
              }} />
          ))}
          {row.includes(selected) && children}
        </div>
      ))}
      <div className="board-row controls">
        <button className="cap modifier" type="button" onClick={() => onSelect(keys[0])}>esc <small>reset</small></button>
        <button className="cap spacebar" type="button"
          onClick={() => move(1 + Math.floor(Math.random() * (keys.length - 1)))}>discover a skill</button>
        <button className="cap" type="button" aria-label="Previous skill" onClick={() => move(-1)}><ArrowLeft size={21} /></button>
        <button className="cap" type="button" aria-label="Next skill" onClick={() => move(1)}><ArrowRight size={21} /></button>
      </div>
    </div>
  );
}
