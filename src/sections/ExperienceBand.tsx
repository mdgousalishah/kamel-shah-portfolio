import Experience from './Experience';
import Education from './Education';

/** Experience and education share one dark band: the page's single change of rhythm. */
export default function ExperienceBand() {
  return (
    <div className="band-dark">
      <Experience />
      <Education />
    </div>
  );
}
