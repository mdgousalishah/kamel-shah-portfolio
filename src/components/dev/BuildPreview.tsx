import { motion, useReducedMotion } from 'motion/react';

/**
 * Looping motion graphic: a website builds itself inside a browser window, a cursor
 * clicks "Publish", it goes live, and the phone version slides in.
 * Every element shares one 10s cycle; `at(start, end)` gives keyframes inside that cycle.
 */
const CYCLE = 10;
const OUT = 0.93;

function at(start: number, end = start + 0.05) {
  return {
    times: [0, start, end, OUT, 1],
    duration: CYCLE,
    repeat: Infinity,
    ease: 'easeOut' as const,
  };
}

export default function BuildPreview() {
  const reduce = useReducedMotion();
  // Reduced motion: show the finished state, no loop.
  const k = (from: number, to: number) => (reduce ? to : [from, from, to, to, from]);
  const T = (start: number, end?: number) => (reduce ? { duration: 0 } : at(start, end));

  return (
    <div className="build">
      <svg viewBox="0 0 520 360" className="build__svg" role="img" aria-label="Animation: a website is designed, built and published">
        <defs>
          <linearGradient id="bp-img" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#F0884F" stopOpacity=".85" />
            <stop offset="1" stopColor="#C59BFF" stopOpacity=".6" />
          </linearGradient>
        </defs>

        {/* window frame draws itself */}
        <motion.rect
          x="6" y="6" width="420" height="300" rx="14"
          fill="#161A23" stroke="#2E3544" strokeWidth="1.5"
         
          animate={{ pathLength: k(0, 1), fillOpacity: k(0, 1) }}
          transition={T(0.02, 0.14)}
        />
        <motion.g animate={{ opacity: k(0, 1) }} transition={T(0.12)}>
          <rect x="6" y="6" width="420" height="34" rx="14" fill="#1C212C" />
          <rect x="6" y="26" width="420" height="14" fill="#1C212C" />
          <circle cx="28" cy="23" r="5" fill="#FF6B5E" />
          <circle cx="45" cy="23" r="5" fill="#F2CC60" />
          <circle cx="62" cy="23" r="5" fill="#9FD48A" />
          <rect x="120" y="15" width="200" height="16" rx="8" fill="#10131A" />
          <motion.text
            x="220" y="27" textAnchor="middle" fontSize="9" fontFamily="JetBrains Mono, monospace" fill="#8B93A7"
           
            animate={{ opacity: reduce ? 0 : [1, 1, 0, 0, 1] }}
            transition={T(0.72, 0.74)}
          >localhost:5173</motion.text>
          <motion.text
            x="220" y="27" textAnchor="middle" fontSize="9" fontFamily="JetBrains Mono, monospace" fill="#9FD48A"
           
            animate={{ opacity: k(0, 1) }}
            transition={T(0.74, 0.76)}
          >your-business.com</motion.text>
        </motion.g>

        {/* nav */}
        <motion.g animate={{ opacity: k(0, 1), y: k(-6, 0) }} transition={T(0.18)}>
          <rect x="26" y="56" width="54" height="10" rx="5" fill="#F0884F" />
          <rect x="250" y="58" width="34" height="6" rx="3" fill="#3A4152" />
          <rect x="294" y="58" width="34" height="6" rx="3" fill="#3A4152" />
          <rect x="338" y="54" width="68" height="14" rx="7" fill="#2A3140" />
        </motion.g>

        {/* hero copy lines grow in */}
        {[
          { y: 92, w: 190, h: 14, c: '#E6E8EE', s: 0.24 },
          { y: 112, w: 150, h: 14, c: '#E6E8EE', s: 0.27 },
          { y: 136, w: 170, h: 7, c: '#5C6577', s: 0.3 },
          { y: 149, w: 130, h: 7, c: '#5C6577', s: 0.32 },
        ].map((l) => (
          <motion.rect
            key={l.y}
            x="26" y={l.y} height={l.h} rx={l.h / 2} fill={l.c}
           
            animate={{ width: k(0, l.w) }}
            transition={T(l.s, l.s + 0.06)}
          />
        ))}

        {/* publish button */}
        <motion.g animate={{ opacity: k(0, 1), scale: k(0.6, 1) }} transition={T(0.34)} style={{ transformOrigin: '70px 178px' }}>
          <motion.rect
            x="26" y="168" width="88" height="22" rx="11" fill="#F0884F"
           
            animate={{ scale: reduce ? 1 : [1, 1, 0.9, 1, 1] }}
            transition={{ ...T(0.66, 0.7), times: [0, 0.66, 0.68, 0.7, 1] }}
            style={{ transformOrigin: '70px 179px' }}
          />
          <text x="70" y="183" textAnchor="middle" fontSize="10" fontWeight="600" fontFamily="Inter, sans-serif" fill="#10131A">Publish</text>
        </motion.g>

        {/* image block */}
        <motion.rect
          x="250" y="86" width="156" height="104" rx="10" fill="url(#bp-img)"
         
          animate={{ opacity: k(0, 1), scale: k(0.85, 1) }}
          transition={T(0.38, 0.45)}
          style={{ transformOrigin: '328px 138px' }}
        />

        {/* three cards */}
        {[26, 160, 294].map((x, i) => (
          <motion.g key={x} animate={{ opacity: k(0, 1), y: k(16, 0) }} transition={T(0.46 + i * 0.04)}>
            <rect x={x} y="210" width="112" height="78" rx="9" fill="#1C212C" stroke="#2A3140" />
            <rect x={x + 12} y="222" width="26" height="26" rx="7" fill={['#7AB8FF', '#9FD48A', '#C59BFF'][i]} fillOpacity=".8" />
            <rect x={x + 12} y="258" width="70" height="6" rx="3" fill="#3A4152" />
            <rect x={x + 12} y="270" width="50" height="6" rx="3" fill="#2E3544" />
          </motion.g>
        ))}

        {/* cursor travels to Publish and clicks */}
        {!reduce && (
          <motion.g
            initial={{ x: 300, y: 260, opacity: 0 }}
            animate={{ x: [300, 300, 300, 82, 82, 82, 300], y: [260, 260, 260, 176, 176, 176, 260], opacity: [0, 0, 1, 1, 1, 0, 0] }}
            transition={{ duration: CYCLE, repeat: Infinity, times: [0, 0.55, 0.57, 0.65, 0.7, 0.74, 1], ease: 'easeInOut' }}
          >
            <path d="M0 0 L0 17 L5 12 L9 20 L12 18.5 L8 11 L15 11 Z" fill="#E6E8EE" stroke="#10131A" strokeWidth="1.2" />
          </motion.g>
        )}

        {/* live toast */}
        <motion.g animate={{ opacity: k(0, 1), y: k(10, 0) }} transition={T(0.72, 0.77)}>
          <rect x="124" y="320" width="196" height="30" rx="15" fill="#132018" stroke="#2F5A3A" />
          <circle cx="143" cy="335" r="7" fill="#9FD48A" />
          <path d="M139.5 335 l2.5 2.5 l4.5 -5" stroke="#132018" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          <text x="158" y="339" fontSize="11" fontFamily="JetBrains Mono, monospace" fill="#C9EBC0">Live · site published</text>
        </motion.g>

        {/* phone version slides in */}
        <motion.g animate={{ opacity: k(0, 1), x: k(40, 0) }} transition={T(0.78, 0.86)}>
          <rect x="420" y="118" width="94" height="186" rx="16" fill="#10131A" stroke="#3A4152" strokeWidth="1.5" />
          <rect x="452" y="126" width="30" height="5" rx="2.5" fill="#2A3140" />
          <rect x="432" y="142" width="30" height="7" rx="3.5" fill="#F0884F" />
          <rect x="432" y="158" width="70" height="9" rx="4.5" fill="#E6E8EE" />
          <rect x="432" y="172" width="54" height="9" rx="4.5" fill="#E6E8EE" />
          <rect x="432" y="190" width="70" height="46" rx="7" fill="url(#bp-img)" />
          <rect x="432" y="244" width="50" height="14" rx="7" fill="#F0884F" />
          <rect x="432" y="266" width="70" height="26" rx="6" fill="#1C212C" />
        </motion.g>
      </svg>

      {/* steps that light up in sync */}
      <ol className="build__steps" aria-hidden="true">
        {[
          ['design', 0.12],
          ['build', 0.46],
          ['publish', 0.72],
          ['mobile ✓', 0.84],
        ].map(([label, s]) => (
          <motion.li
            key={label as string}
           
            animate={{ opacity: reduce ? 1 : [0.3, 0.3, 1, 1, 0.3], color: reduce ? '#9FD48A' : ['#5C6577', '#5C6577', '#9FD48A', '#9FD48A', '#5C6577'] }}
            transition={T(s as number)}
          >
            {label}
          </motion.li>
        ))}
      </ol>
    </div>
  );
}
