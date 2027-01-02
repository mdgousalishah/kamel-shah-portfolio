/**
 * Light mode, generated at build time.
 *
 * The site is designed dark. For every CSS rule that sets a colour, this adds a twin rule under
 * `html[data-mode='light']` with each colour converted to its light-mode partner:
 * dark navy surfaces become soft white, light text becomes navy ink, pale blues become deep blues,
 * and shadows become lighter. The twin sits right after its original (same @media / @layer), one step
 * more specific, so the cascade between rules stays exactly as designed.
 *
 * Brand pieces that should look the same in both modes (the blue panel, ribbons, graph line) are skipped.
 */
import postcss, { type Rule, type Declaration, type Root } from 'postcss';

const KEEP = /glass-toggle|ed-panel|ed-ribbon|nums__line|nums__glow|scroll-path|ed-sign|ed-archperson|kb__key--accent|tool-pit__tag--accent|pmodal__backdrop/;

const COLOR_PROPS = /^(color|background(-[a-z-]+)?|-webkit-background-clip|border|border-(top|right|bottom|left|color|block|inline)(-color)?|outline|outline-color|box-shadow|text-shadow|fill|stroke|caret-color|text-decoration|text-decoration-color|-webkit-text-stroke|-webkit-text-stroke-color|-webkit-text-fill-color|column-rule|filter|accent-color|scrollbar-color|--.*)$/;
const SHADOW_PROPS = /^(box-shadow|text-shadow|filter)$/;

// ── colour maths ───────────────────────────────────────────
type RGB = [number, number, number];
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

function rgbToHsl([r, g, b]: RGB): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
function hslToRgb(h: number, s: number, l: number): RGB {
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0) * 255, f(8) * 255, f(4) * 255];
}

/** The light-mode partner of one colour. */
function mapRGB(rgb: RGB, shadow: boolean): RGB {
  const [h, s, l] = rgbToHsl(rgb);
  if (shadow) return rgb; // shadows keep their colour; their strength is reduced via alpha
  let nl: number;
  if (l < 0.5) nl = 1 - l * 0.55; // dark surfaces → soft, slightly tinted whites
  else nl = clamp(1 - l + (s > 0.6 ? 0.08 : 0), 0.06, 0.6); // light inks & pale blues → deep
  return hslToRgb(h, s, clamp(nl));
}

const hex2 = (n: number) => Math.round(clamp(n, 0, 255)).toString(16).padStart(2, '0');
const fmt = ([r, g, b]: RGB, a: number) =>
  a >= 1 ? `#${hex2(r)}${hex2(g)}${hex2(b)}` : `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${+a.toFixed(3)})`;

function parseHex(h: string): [RGB, number] | null {
  let x = h.slice(1);
  if (x.length === 3 || x.length === 4) x = [...x].map((c) => c + c).join('');
  if (x.length !== 6 && x.length !== 8) return null;
  const n = (i: number) => parseInt(x.slice(i, i + 2), 16);
  return [[n(0), n(2), n(4)], x.length === 8 ? n(6) / 255 : 1];
}

// oklch → sRGB (for Tailwind's palette colours)
function oklchToRgb(L: number, C: number, H: number): RGB {
  const a = C * Math.cos((H * Math.PI) / 180), b = C * Math.sin((H * Math.PI) / 180);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ ** 3, m = m_ ** 3, s = s_ ** 3;
  const lin = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
  const g = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055) * 255;
  return [g(lin[0]), g(lin[1]), g(lin[2])];
}

const NAMED: Record<string, RGB> = { white: [255, 255, 255], black: [0, 0, 0] };

const COLOR_RE = /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|oklch\([^)]*\)|\b(?:white|black)\b/g;

function mapValue(value: string, shadow: boolean): string {
  return value.replace(COLOR_RE, (m) => {
    let rgb: RGB | null = null;
    let alpha = 1;
    if (m[0] === '#') {
      const p = parseHex(m);
      if (!p) return m;
      [rgb, alpha] = p;
    } else if (m.startsWith('rgb')) {
      const parts = m.slice(m.indexOf('(') + 1, -1).split(/[\s,/]+/).filter(Boolean);
      if (parts.length < 3 || parts.some((x) => x.startsWith('var'))) return m;
      rgb = parts.slice(0, 3).map((x) => (x.endsWith('%') ? (parseFloat(x) * 255) / 100 : parseFloat(x))) as RGB;
      if (parts[3]) alpha = parts[3].endsWith('%') ? parseFloat(parts[3]) / 100 : parseFloat(parts[3]);
    } else if (m.startsWith('oklch')) {
      const parts = m.slice(6, -1).split(/[\s/]+/).filter(Boolean);
      if (parts.length < 3 || parts.some((x) => x.startsWith('var'))) return m;
      const L = parts[0].endsWith('%') ? parseFloat(parts[0]) / 100 : parseFloat(parts[0]);
      rgb = oklchToRgb(L, parseFloat(parts[1]), parseFloat(parts[2]) || 0);
      if (parts[3]) alpha = parts[3].endsWith('%') ? parseFloat(parts[3]) / 100 : parseFloat(parts[3]);
    } else {
      rgb = NAMED[m];
    }
    if (!rgb || rgb.some(Number.isNaN)) return m;
    if (shadow) {
      const [, , l] = rgbToHsl(rgb);
      // Dark shadows get softer; coloured glows stay but fainter.
      return fmt(l < 0.3 ? [15, 30, 80] : rgb, alpha * (l < 0.3 ? 0.32 : 0.6));
    }
    return fmt(mapRGB(rgb, false), alpha);
  });
}

// ── selector rewriting ─────────────────────────────────────
const LIGHT = "[data-mode='light']";
function lightSelector(sel: string): string {
  return sel
    .split(',')
    .map((part) => {
      const s = part.trim();
      if (!s) return s;
      // Rules already scoped to the html element: join the compound (…[data-theme='dark'] .x → html[…][data-mode])
      const lead = s.match(/^(html|:root)?((?:\[data-theme=['"]?dark['"]?\]|:root)+)?/);
      if (lead && (lead[1] || lead[2]) && lead[0].length) {
        const head = lead[0].replace(/^:root/, 'html').replace(/^\[/, 'html[');
        return `${head.startsWith('html') ? head : 'html' + head}${LIGHT}${s.slice(lead[0].length)}`;
      }
      return `html${LIGHT} ${s}`;
    })
    .join(', ');
}

export function addLightMode(css: string): string {
  const root: Root = postcss.parse(css);
  root.walkRules((rule: Rule) => {
    // Skip keyframe steps and rules that already target light mode.
    if (rule.parent && rule.parent.type === 'atrule' && /keyframes/.test((rule.parent as postcss.AtRule).name)) return;
    if (rule.selector.includes(LIGHT)) return;
    // Brand pieces keep their colours: drop them from the twin (skip the rule if nothing is left).
    const parts = rule.selector.split(',').map((x) => x.trim()).filter((x) => x && !KEEP.test(x));
    if (!parts.length) return;
    if ((rule as Rule & { __light?: boolean }).__light) return;
    // Every colour declaration gets a twin (changed or not), so the twins keep the original cascade.
    const decls: Declaration[] = [];
    let changed = false;
    rule.each((node) => {
      if (node.type !== 'decl' || !COLOR_PROPS.test(node.prop)) return;
      const shadow = SHADOW_PROPS.test(node.prop);
      const v = mapValue(node.value, shadow);
      if (v !== node.value) changed = true;
      decls.push(postcss.decl({ prop: node.prop, value: v, important: node.important }));
    });
    if (!decls.length || !changed && !decls.some((d) => /background|color|border|fill|stroke|shadow/.test(d.prop))) return;
    const twin = postcss.rule({ selector: lightSelector(parts.join(', ')) });
    (twin as Rule & { __light?: boolean }).__light = true;
    decls.forEach((d) => twin.append(d));
    rule.after(twin);
  });
  return root.toString();
}
