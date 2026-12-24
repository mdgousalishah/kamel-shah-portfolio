import { useEffect, useRef } from 'react';
import { isTouch } from '../../lib/device';
// The plain functions are used instead of the React entry, which bundles all 33 figures.
import { branches, exploded, router } from '@lucasmarkes/hairline';

/** Isometric line figures (Hairline) that answer the pointer. With a mouse they also play on their own;
    on phones they rest until touched, because three loops at once made scrolling stutter. */
const FIGURES = [
  { draw: exploded, title: 'Interfaces', text: 'React and TypeScript, built layer by layer.' },
  { draw: branches, title: 'Version control', text: 'Every project tracked in Git and GitHub.' },
  { draw: router, title: 'Networks & support', text: 'Wi-Fi, LAN and devices across the schools.' },
];

function Figure({ draw }: { draw: typeof exploded }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const figure = draw(ref.current, { play: !isTouch, theme: 'dark', intensity: 0.6 });
    return () => figure.destroy();
  }, [draw]);
  return <div ref={ref} className="craft__fig" aria-hidden="true" />;
}

export default function CraftFigures() {
  return (
    <ul className="craft">
      {FIGURES.map(({ draw, title, text }) => (
        <li key={title} className="craft__item">
          <Figure draw={draw} />
          <h4 className="craft__title">{title}</h4>
          <p className="craft__text">{text}</p>
        </li>
      ))}
    </ul>
  );
}
