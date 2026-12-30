import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { topics, type Topic } from './workbench';

type Props = {
  label: string;
  prompts: Record<Topic, [string, string]>;
  value: Topic;
  onChange: (topic: Topic) => void;
};

export default function TopicPicker({ label, prompts, value, onChange }: Props) {
  const id = useId();
  const [active, setActive] = useState<Topic | null>(null);
  const option = useRef<HTMLDivElement>(null);

  // Scroll only the options, never the letter or its heading.
  useEffect(() => {
    const row = option.current;
    const list = row?.parentElement;
    if (!row || !list) return;
    const bottom = row.offsetTop + row.offsetHeight;
    if (row.offsetTop < list.scrollTop) list.scrollTop = row.offsetTop;
    else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight;
  }, [active]);

  function choose(topic: Topic) {
    onChange(topic);
    setActive(null);
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>) {
    const { key } = event;
    if (key === 'Tab') {
      if (active) choose(active);
      return;
    }
    if (key === 'Escape' && active) {
      event.preventDefault();
      event.stopPropagation();
      setActive(null);
    } else if (key === 'ArrowDown' || key === 'ArrowUp') {
      event.preventDefault();
      const next = topics.indexOf(active ?? value) + (key === 'ArrowDown' ? 1 : -1);
      setActive(active ? topics[next] ?? active : value);
    } else if (key === 'Home' || key === 'End') {
      event.preventDefault();
      setActive(key === 'Home' ? topics[0] : topics[topics.length - 1]);
    } else if (key.length === 1 && key !== ' ' && !event.metaKey && !event.ctrlKey && !event.altKey) {
      const start = topics.indexOf(active ?? value) + 1;
      const match = [...topics.slice(start), ...topics.slice(0, start)]
        .find(topic => prompts[topic][0].toLowerCase().startsWith(key.toLowerCase()));
      if (match) setActive(match);
    }
  }

  return <div className="letter-topic">
    <label htmlFor={id} id={id + '-label'}>{label}</label>
    <button type="button" id={id} role="combobox" aria-expanded={!!active}
      aria-controls={id + '-list'} aria-activedescendant={active ? id + '-' + active : undefined}
      onBlur={() => setActive(null)} onKeyDown={navigate}
      onClick={event => {
        event.currentTarget.focus({ preventScroll: true });
        if (active) choose(active);
        else setActive(value);
      }}>
      {prompts[value][0]}
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none">
        <path d="m5 8 5 5 5-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
    <div role="listbox" id={id + '-list'} aria-labelledby={id + '-label'} hidden={!active}
      onMouseDown={event => event.preventDefault()}>
      {topics.map(topic => <div key={topic} id={id + '-' + topic} role="option"
        ref={active === topic ? option : null} aria-selected={topic === value}
        data-active={active === topic} onClick={() => choose(topic)}>
        {prompts[topic][0]}
        {value === topic && <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none">
          <path d="m4 10 4 4 8-9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>}
      </div>)}
    </div>
  </div>;
}
