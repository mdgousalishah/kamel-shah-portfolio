import Hero from './Hero';
import Statement from './Statement';

export default function HeroAbout() {
  return (
    <div className="w-full flex flex-col">
      <Hero />
      <Statement />
    </div>
  );
}
