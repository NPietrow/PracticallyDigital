/*
  The technology map (spec: "Home page map" and "The map file").

  The map's content lives in src/data/tech-map.ts. This module checks that
  file, lays the home version out on rings and draws it as SVG markup, put
  into the page at build time. Nothing here runs in the browser.

  The rings, from the centre out: the core technology (data foundations), the
  other technologies, the problems they tackle and what you gain. Items sit at
  even angles on their ring; the ring labels sit at the bottom of each ring,
  where no item is. Label sizes are estimated from their length, so the
  capacity of each ring (HOME_CAPACITY) is measured by the tests with every
  label at its longest (LABEL_LINES).
*/
import { PALETTE } from './iso.ts';
import { ICONS } from '../data/icons.ts';
import { TOPIC_ICONS } from '../data/visuals.ts';
import { PROBLEM_SLUGS, TOPIC_SLUGS, type ProblemSlug, type TopicSlug } from '../data/taxonomy.ts';

export interface Source {
  title: string;
  publisher: string;
  url: string;
}

export interface MapTechnology {
  id: string;
  name: string;
  /** The site topic it matches, if any. */
  topic?: TopicSlug;
}

export interface MapBenefit {
  id: string;
  name: string;
  sources: Source[];
}

export interface MapProblem {
  id: string;
  name: string;
  /** The site problem it matches, if any. */
  problem?: ProblemSlug;
  benefits: MapBenefit[];
}

/** "This technology helps with this problem", and the sources that say so. */
export interface MapLink {
  technology: string;
  problem: string;
  sources: Source[];
}

export interface TechMap {
  /** The id of the technology at the centre. */
  core: string;
  technologies: MapTechnology[];
  problems: MapProblem[];
  links: MapLink[];
  /** What the home page shows, by id. `highlight` is [technology, problem, benefit]. */
  home: {
    technologies: string[];
    problems: string[];
    benefits: string[];
    highlight?: [string, string, string];
  };
}

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type NodeKind = 'core' | 'technology' | 'problem' | 'benefit';

export interface MapNode {
  id: string;
  kind: NodeKind;
  x: number;
  y: number;
  label: string;
  /** The label as drawn, wrapped onto its lines. */
  lines: string[];
  /** The space the item and its label take up. */
  box: Box;
  /** The core only: its disc. */
  disc?: { x: number; y: number; r: number };
  /** Where the label's text sits, and how it lines up there. */
  text: Box;
  anchor: 'start' | 'middle' | 'end';
}

export interface RingLabel {
  kind: 'technology' | 'problem' | 'benefit';
  x: number;
  y: number;
  label: string;
  box: Box;
}

export interface HomeLayout {
  width: number;
  height: number;
  centre: { x: number; y: number };
  radii: { core: number; technology: number; problem: number; benefit: number };
  nodes: MapNode[];
  ringLabels: RingLabel[];
}

/**
 * How long a home label can be: up to `lines` lines of `chars` characters,
 * wrapped between words. Technology pills take one line; problems and
 * benefits wrap onto two, which keeps them narrow enough for the rings.
 * The capacity below assumes labels this long.
 */
export const LABEL_LINES = {
  core: { chars: 11, lines: 2 },
  technology: { chars: 16, lines: 1 },
  problem: { chars: 14, lines: 2 },
  benefit: { chars: 14, lines: 2 },
} as const;

/** A name split between words onto lines of up to `chars` characters (a longer word gets a line of its own). */
export function wrapLabel(name: string, chars: number): string[] {
  const lines: string[] = [];
  for (const word of name.trim().split(/\s+/)) {
    const last = lines.at(-1);
    if (last !== undefined && `${last} ${word}`.length <= chars) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

const fitsLabel = (name: string, kind: keyof typeof LABEL_LINES) => {
  const lines = wrapLabel(name, LABEL_LINES[kind].chars);
  return lines.length <= LABEL_LINES[kind].lines && lines.every((line) => line.length <= LABEL_LINES[kind].chars);
};
const labelRule = (kind: keyof typeof LABEL_LINES) =>
  LABEL_LINES[kind].lines === 1
    ? `one line of up to ${LABEL_LINES[kind].chars} characters`
    : `${LABEL_LINES[kind].lines} lines of up to ${LABEL_LINES[kind].chars} characters`;

/**
 * The most items each home ring takes. Measured by tests/unit/tech-map.test.ts:
 * with every label at its longest, every combination up to these numbers lays
 * out with no two items closer than 4px, and one more on any ring breaks at
 * least one combination. (validateMap still lays out the real map and names
 * any items that would touch.)
 */
export const HOME_CAPACITY = { technologies: 4, problems: 4, benefits: 7 } as const;

// ---------- Drawing sizes, in SVG units ----------

const FONT = { technology: 13, problem: 13, benefit: 12.5, core: 10.5, ring: 10 } as const;
/** Average character width as a share of the font size (IBM Plex Sans; a little generous). */
const CHAR = { regular: 0.56, semibold: 0.59, mono: 0.6 } as const;
const RING_LETTER_SPACING = 1.2;
const RADII = { core: 44, technology: 112, problem: 190, benefit: 254 } as const;
const PILL = { h: 26, padX: 14 } as const;
const PROBLEM_BOX = { padY: 6, padX: 10 } as const;
const LINE_GAP = 3; // between lines of a wrapped label
const DOT = 7;
const DOT_GAP = 5; // between a benefit's dot and its label
const RING_LABEL = { h: 18, padX: 9 } as const;
const MARGIN = 6;
const RING_TITLES = {
  technology: 'TECHNOLOGIES',
  problem: 'PROBLEMS THEY TACKLE',
  benefit: 'WHAT YOU GAIN',
} as const;

const textWidth = (text: string, size: number, weight: keyof typeof CHAR) => text.length * size * CHAR[weight];
const blockWidth = (lines: string[], size: number, weight: keyof typeof CHAR) =>
  Math.max(...lines.map((line) => textWidth(line, size, weight)));
const blockHeight = (lines: string[], size: number) => lines.length * size + (lines.length - 1) * LINE_GAP;

/** Labels closer than this touch (crowdedPairs, and the layout search). */
const MIN_GAP = 4;

/** Does the straight line from a to b cross the box? (Liang–Barsky clipping.) */
function segmentHitsBox(a: { x: number; y: number }, b: { x: number; y: number }, box: Box): boolean {
  let t0 = 0;
  let t1 = 1;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const sides: [number, number][] = [
    [-dx, a.x - box.x],
    [dx, box.x + box.w - a.x],
    [-dy, a.y - box.y],
    [dy, box.y + box.h - a.y],
  ];
  for (const [p, q] of sides) {
    if (p === 0) {
      if (q < 0) return false;
      continue;
    }
    const t = q / p;
    if (p < 0) t0 = Math.max(t0, t);
    else t1 = Math.min(t1, t);
    if (t0 > t1) return false;
  }
  return true;
}

/** Every ordering of the items, the given order first. */
function permutations<T>(items: T[]): T[][] {
  if (items.length <= 1) return [items];
  return items.flatMap((item, k) => permutations([...items.slice(0, k), ...items.slice(k + 1)]).map((rest) => [item, ...rest]));
}

const rad = (deg: number) => (deg * Math.PI) / 180;
const sum = (values: number[]) => values.reduce((total, v) => total + v, 0);
/** Angle difference folded into 0–180 degrees. */
const angleGap = (a: number, b: number) => {
  const d = Math.abs((((a - b) % 360) + 360) % 360);
  return d > 180 ? 360 - d : d;
};

const boxesGap = (a: Box, b: Box) =>
  Math.max(b.x - (a.x + a.w), a.x - (b.x + b.w), b.y - (a.y + a.h), a.y - (b.y + b.h));

/** Something on the map that takes up space: a box, or (the core) a disc. */
interface Shape {
  box: Box;
  disc?: { x: number; y: number; r: number };
}

/** The gap between two shapes; negative when they overlap. */
function shapesGap(a: Shape, b: Shape): number {
  if (a.disc && b.disc) return Math.hypot(a.disc.x - b.disc.x, a.disc.y - b.disc.y) - a.disc.r - b.disc.r;
  if (b.disc) return shapesGap(b, a);
  if (a.disc) {
    const { x, y, r } = a.disc;
    const nx = Math.max(b.box.x, Math.min(x, b.box.x + b.box.w));
    const ny = Math.max(b.box.y, Math.min(y, b.box.y + b.box.h));
    return Math.hypot(x - nx, y - ny) - r;
  }
  return boxesGap(a.box, b.box);
}

// ---------- Checks ----------

/** Everything wrong with the map file, one plain-English message per problem, each naming the item. */
export function validateMap(map: TechMap): string[] {
  const errors: string[] = [];
  const technologies = new Map(map.technologies.map((t) => [t.id, t]));
  const problems = new Map(map.problems.map((p) => [p.id, p]));
  const benefitOwner = new Map<string, string>();
  const benefits = new Map<string, MapBenefit>();
  for (const problem of map.problems)
    for (const benefit of problem.benefits) {
      benefitOwner.set(benefit.id, problem.id);
      benefits.set(benefit.id, benefit);
    }

  // Ids are shared across technologies, problems and benefits.
  const seen = new Set<string>();
  const ids = [...map.technologies.map((t) => t.id), ...map.problems.map((p) => p.id), ...map.problems.flatMap((p) => p.benefits.map((b) => b.id))];
  for (const id of ids) {
    if (seen.has(id)) errors.push(`The id "${id}" is used more than once; every technology, problem and benefit needs its own.`);
    seen.add(id);
  }

  for (const t of map.technologies)
    if (t.topic !== undefined && !(TOPIC_SLUGS as readonly string[]).includes(t.topic))
      errors.push(`Technology "${t.id}" names topic "${t.topic}", which isn't a site topic.`);
  for (const p of map.problems)
    if (p.problem !== undefined && !(PROBLEM_SLUGS as readonly string[]).includes(p.problem))
      errors.push(`Problem "${p.id}" names site problem "${p.problem}", which doesn't exist.`);

  const core = technologies.get(map.core);
  if (!core) errors.push(`The core "${map.core}" isn't one of the technologies.`);
  else {
    if (!core.topic) errors.push(`The core "${core.id}" needs a topic: its icon is that topic's icon.`);
    if (!fitsLabel(core.name, 'core'))
      errors.push(`The core "${core.id}" name "${core.name}" doesn't fit its disc: ${labelRule('core')}.`);
  }

  const checkSources = (what: string, sources: Source[]) => {
    if (sources.length === 0) errors.push(`${what} has no source. Every link and benefit needs at least one.`);
    for (const s of sources) {
      if (!s.title.trim() || !s.publisher.trim()) errors.push(`${what} has a source with no title or publisher (${s.url}).`);
      if (!/^https:\/\/[^\s]+$/.test(s.url)) errors.push(`${what} has a source whose link isn't https: "${s.url}".`);
    }
  };

  for (const link of map.links) {
    const what = `The link from "${link.technology}" to "${link.problem}"`;
    if (!technologies.has(link.technology)) errors.push(`${what} names technology "${link.technology}", which doesn't exist.`);
    if (!problems.has(link.problem)) errors.push(`${what} names problem "${link.problem}", which doesn't exist.`);
    checkSources(what, link.sources);
  }
  for (const [id, benefit] of benefits) checkSources(`The benefit "${id}"`, benefit.sources);

  // The home map.
  const home = map.home;
  const rings = [
    ['technologies', home.technologies, technologies, 'technology'],
    ['problems', home.problems, problems, 'problem'],
    ['benefits', home.benefits, benefits, 'benefit'],
  ] as const;
  for (const [ring, ids, known, kind] of rings) {
    for (const id of ids) {
      const item = known.get(id);
      if (!item) {
        errors.push(`The home ${ring} list names "${id}", which isn't one of the ${ring}.`);
        continue;
      }
      if (!fitsLabel(item.name, kind))
        errors.push(`"${id}" is shown on the home map, but its name "${item.name}" is too long: the ${ring} ring takes ${labelRule(kind)}.`);
    }
    if (ids.length > HOME_CAPACITY[ring])
      errors.push(`The home map shows ${ids.length} ${ring}, but only ${HOME_CAPACITY[ring]} fit on that ring.`);
    if (new Set(ids).size !== ids.length) errors.push(`The home ${ring} list names an item twice.`);
  }
  if (home.technologies.includes(map.core))
    errors.push(`The core "${map.core}" is drawn at the centre, so it can't also be on the home technologies ring.`);
  for (const id of home.benefits) {
    const owner = benefitOwner.get(id);
    if (owner && !home.problems.includes(owner))
      errors.push(`The home map shows benefit "${id}", but not its problem "${owner}".`);
  }

  if (home.highlight) {
    const [t, p, b] = home.highlight;
    const shown = [map.core, ...home.technologies, ...home.problems, ...home.benefits];
    for (const id of home.highlight)
      if (!shown.includes(id)) errors.push(`The highlight names "${id}", which isn't on the home map.`);
    if (!map.links.some((link) => link.technology === t && link.problem === p))
      errors.push(`The highlight runs from "${t}" to "${p}", but there's no link between them.`);
    if (benefitOwner.get(b) !== p) errors.push(`The highlight ends at benefit "${b}", which isn't one of "${p}"'s benefits.`);
  }

  // Lay the home map out only once the file itself is sound, and report any labels that would touch.
  if (errors.length === 0)
    for (const [a, b] of crowdedPairs(layoutHomeMap(map)))
      errors.push(`On the home map, "${a}" and "${b}" would touch. Show fewer items or shorten a name.`);

  return errors;
}

// ---------- Layout ----------

const nameOf = (map: TechMap, id: string): string =>
  map.technologies.find((t) => t.id === id)?.name ??
  map.problems.find((p) => p.id === id)?.name ??
  map.problems.flatMap((p) => p.benefits).find((b) => b.id === id)?.name ??
  id;

function centredBox(x: number, y: number, w: number, h: number): Box {
  return { x: x - w / 2, y: y - h / 2, w, h };
}

function union(a: Box, b: Box): Box {
  const x = Math.min(a.x, b.x);
  const y = Math.min(a.y, b.y);
  return { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y };
}

/** A benefit's dot at `angle`, with its label beside it (or above or below it near the top and bottom). */
function benefitNode(id: string, label: string, angle: number): MapNode {
  const x = RADII.benefit * Math.cos(rad(angle));
  const y = RADII.benefit * Math.sin(rad(angle));
  const lines = wrapLabel(label, LABEL_LINES.benefit.chars);
  const w = blockWidth(lines, FONT.benefit, 'regular');
  const h = blockHeight(lines, FONT.benefit);
  const dot = centredBox(x, y, DOT * 2, DOT * 2);
  const cos = Math.cos(rad(angle));
  let text: Box;
  let anchor: MapNode['anchor'];
  if (Math.abs(cos) < 0.3) {
    anchor = 'middle';
    const above = Math.sin(rad(angle)) < 0;
    text = { x: x - w / 2, y: above ? y - DOT - DOT_GAP - h : y + DOT + DOT_GAP, w, h };
  } else if (cos > 0) {
    anchor = 'start';
    text = { x: x + DOT + DOT_GAP, y: y - h / 2, w, h };
  } else {
    anchor = 'end';
    text = { x: x - DOT - DOT_GAP - w, y: y - h / 2, w, h };
  }
  return { id, kind: 'benefit', x, y, label, lines, box: union(dot, text), text, anchor };
}

function ringLabel(kind: RingLabel['kind']): RingLabel {
  const label = RING_TITLES[kind];
  const w = label.length * (FONT.ring * CHAR.mono + RING_LETTER_SPACING) + RING_LABEL.padX * 2;
  const y = RADII[kind];
  return { kind, x: 0, y, label, box: centredBox(0, y, w, RING_LABEL.h) };
}

/** The items of one ring at even angles, in order, the first at `-90 + offset` degrees. */
function ringAt<T>(items: T[], node: (item: T, angle: number) => MapNode, offset: number): { nodes: MapNode[]; angles: number[] } {
  const step = 360 / items.length;
  const angles = items.map((_, k) => -90 + offset + k * step);
  return { nodes: items.map((item, k) => node(item, angles[k])), angles };
}

/** The least room around `nodes`: between each other and from `fixed`, capped at ROOMY. */
function roomAround(nodes: MapNode[], fixed: Shape[], cap: number): number {
  let room = cap;
  for (let a = 0; a < nodes.length; a++) {
    for (const shape of fixed) room = Math.min(room, shapesGap(nodes[a], shape));
    for (let b = a + 1; b < nodes.length; b++) room = Math.min(room, shapesGap(nodes[a], nodes[b]));
  }
  return room;
}

/** Turning a ring: every `step` degrees from 0 up to one item's spacing. */
const turns = (count: number, step: number) =>
  count === 0 ? [] : Array.from({ length: Math.ceil(360 / count / step) }, (_, k) => k * step);

/**
 * Rings keep even spacing but turn as a whole. A layout scores on the least
 * room around its items, up to ROOMY (more than that doesn't matter), and
 * then on `cost`: technologies and problems want their first item near the
 * top, benefits want to be near their problem.
 */
const ROOMY = 10;

function pillNode(id: string, label: string, angle: number): MapNode {
  const x = RADII.technology * Math.cos(rad(angle));
  const y = RADII.technology * Math.sin(rad(angle));
  const lines = [label];
  const w = blockWidth(lines, FONT.technology, 'semibold');
  const text = centredBox(x, y, w, FONT.technology);
  return { id, kind: 'technology', x, y, label, lines, box: centredBox(x, y, w + PILL.padX * 2, PILL.h), text, anchor: 'middle' };
}

function problemNode(id: string, label: string, angle: number): MapNode {
  const x = RADII.problem * Math.cos(rad(angle));
  const y = RADII.problem * Math.sin(rad(angle));
  const lines = wrapLabel(label, LABEL_LINES.problem.chars);
  const text = centredBox(x, y, blockWidth(lines, FONT.problem, 'regular'), blockHeight(lines, FONT.problem));
  const box = centredBox(x, y, text.w + PROBLEM_BOX.padX * 2, text.h + PROBLEM_BOX.padY * 2);
  return { id, kind: 'problem', x, y, label, lines, box, text, anchor: 'middle' };
}

/** The core's name, as drawn: centred, starting just above the disc's centre, below the icon. */
function centredText(lines: string[]): Box {
  const w = blockWidth(lines, FONT.core, 'semibold');
  return { x: -w / 2, y: -6, w, h: blockHeight(lines, FONT.core) };
}

/** Where everything on the home map goes. Coordinates are SVG units, with the drawing sized to fit. */
export function layoutHomeMap(map: TechMap): HomeLayout {
  const core = map.technologies.find((t) => t.id === map.core);
  const coreLines = wrapLabel(core?.name ?? map.core, LABEL_LINES.core.chars);
  const coreNode: MapNode = {
    id: map.core,
    kind: 'core',
    x: 0,
    y: 0,
    label: core?.name ?? map.core,
    lines: coreLines,
    box: centredBox(0, 0, RADII.core * 2, RADII.core * 2),
    disc: { x: 0, y: 0, r: RADII.core },
    // Just below the centre, under the icon (tests check the corners stay inside the ring).
    text: centredText(coreLines),
    anchor: 'middle',
  };
  const labels = [ringLabel('technology'), ringLabel('problem'), ringLabel('benefit')];
  const fixed: Shape[] = [coreNode, ...labels];
  const nearTop = (angles: number[]) => (angles.length ? angleGap(angles[0], -90) / 360 : 0);
  const problemNodeFor = (id: string, a: number) => problemNode(id, nameOf(map, id), a);
  const pillNodeFor = (id: string, a: number) => pillNode(id, nameOf(map, id), a);

  // Technologies go round the ring in the order of the problems they link to
  // (the average direction of those problems), so links cross less.
  const fromTop = (angle: number) => (((angle + 90) % 360) + 360) % 360;
  const canonical = new Map(ringAt(map.home.problems, problemNodeFor, 0).angles.map((a, k) => [map.home.problems[k], a]));
  const homeLinks = map.links.filter((l) => map.home.technologies.includes(l.technology) && map.home.problems.includes(l.problem));
  const direction = (id: string) => {
    const angles = homeLinks.filter((l) => l.technology === id).map((l) => rad(canonical.get(l.problem)!));
    if (angles.length === 0) return Infinity; // unlinked: after the rest, in file order
    return fromTop((Math.atan2(sum(angles.map(Math.sin)), sum(angles.map(Math.cos))) * 180) / Math.PI);
  };
  const techOrder = map.home.technologies
    .map((id, order) => ({ id, order, direction: direction(id) }))
    .sort((a, b) => a.direction - b.direction || a.order - b.order)
    .map((t) => t.id);
  /** Shorter links score better: the angle between each linked technology and problem. */
  const linkCost = (techs: MapNode[], problems: MapNode[]) => {
    const angle = (n: MapNode) => (Math.atan2(n.y, n.x) * 180) / Math.PI;
    const at = new Map([...techs, ...problems].map((n) => [n.id, angle(n)]));
    return sum(homeLinks.map((l) => angleGap(at.get(l.technology)!, at.get(l.problem)!) / 180));
  };

  /** How many drawn lines run under a technology or problem they don't join (they read as if they start there). */
  const drawnLinks = map.links.filter(
    (l) => (l.technology === map.core || map.home.technologies.includes(l.technology)) && map.home.problems.includes(l.problem),
  );
  const linesUnder = (techs: MapNode[], problems: MapNode[]) => {
    const at = new Map([coreNode, ...techs, ...problems].map((n) => [n.id, n]));
    const edges = [...techs.map((t) => [coreNode, t]), ...drawnLinks.map((l) => [at.get(l.technology)!, at.get(l.problem)!])];
    const items = [...techs, ...problems];
    let count = 0;
    for (const [a, b] of edges) for (const n of items) if (n !== a && n !== b && segmentHitsBox(a, b, n.box)) count++;
    return count;
  };

  // Problems and technologies turn together, in whole degrees.
  type Best = { score: number; under: number; problems: MapNode[]; technologies: MapNode[] };
  const problemTurns = map.home.problems.length ? turns(map.home.problems.length, 1) : [0];
  const techTurns = map.home.technologies.length ? turns(map.home.technologies.length, 1) : [0];
  const search = (order: string[], best: Best): Best => {
    for (const po of problemTurns) {
      const p = map.home.problems.length ? ringAt(map.home.problems, problemNodeFor, po) : { nodes: [], angles: [] };
      const roomP = roomAround(p.nodes, fixed, ROOMY);
      if ((roomP >= MIN_GAP ? 1e7 : 0) + roomP * 1e4 < best.score - 1e4) continue; // can't beat the best so far
      for (const to of techTurns) {
        const t = order.length ? ringAt(order, pillNodeFor, to) : { nodes: [], angles: [] };
        const room = Math.min(roomP, roomAround(t.nodes, [...fixed, ...p.nodes], ROOMY));
        // In order: nothing touching; no line under an item it doesn't join; more room (each pixel up to ROOMY);
        // shorter links; the first problem near the top.
        let score = (room >= MIN_GAP ? 1e7 : 0) + room * 1e4 - linkCost(t.nodes, p.nodes) * 100 - nearTop(p.angles) - nearTop(t.angles);
        if (score <= best.score) continue;
        const under = linesUnder(t.nodes, p.nodes);
        score -= under * 2e5;
        if (score > best.score) best = { score, under, problems: p.nodes, technologies: t.nodes };
      }
    }
    return best;
  };
  let best = search(techOrder, { score: -Infinity, under: 0, problems: [], technologies: [] });
  // If a line still runs under an item, try the technologies in other orders (at most 4! = 24).
  if (best.under > 0) for (const order of permutations(techOrder).slice(1)) best = search(order, best);
  const { problems, technologies } = best;

  // Benefits go in the order of their problems around the ring, each as near its problem as the room allows.
  const problemAngle = new Map(problems.map((n) => [n.id, (Math.atan2(n.y, n.x) * 180) / Math.PI]));
  const owner = (id: string) => map.problems.find((p) => p.benefits.some((b) => b.id === id))?.id ?? '';
  const benefitOrder = map.home.benefits
    .map((id, order) => ({ id, order, parent: problemAngle.get(owner(id)) ?? -90 }))
    .sort((a, b) => fromTop(a.parent) - fromTop(b.parent) || a.order - b.order);
  let benefits: MapNode[] = [];
  let bestBenefits = -Infinity;
  for (const bo of turns(benefitOrder.length, 0.5)) {
    const r = ringAt(benefitOrder, (b, a) => benefitNode(b.id, nameOf(map, b.id), a), bo);
    const room = roomAround(r.nodes, [...fixed, ...problems, ...technologies], ROOMY);
    const score = room * 1e4 - benefitOrder.reduce((sum, b, k) => sum + angleGap(r.angles[k], b.parent), 0);
    if (score > bestBenefits) {
      bestBenefits = score;
      benefits = r.nodes;
    }
  }

  const nodes = [coreNode, ...technologies, ...problems, ...benefits];

  // Fit the drawing to what's in it.
  const all = [...nodes.map((n) => n.box), ...labels.map((l) => l.box)];
  const minX = Math.min(...all.map((b) => b.x)) - MARGIN;
  const minY = Math.min(...all.map((b) => b.y)) - MARGIN;
  const maxX = Math.max(...all.map((b) => b.x + b.w)) + MARGIN;
  const maxY = Math.max(...all.map((b) => b.y + b.h)) + MARGIN;
  const move = (b: Box): Box => ({ ...b, x: b.x - minX, y: b.y - minY });
  const shift = <T extends { x: number; y: number; box: Box; text?: Box; disc?: MapNode['disc'] }>(item: T): T => ({
    ...item,
    x: item.x - minX,
    y: item.y - minY,
    box: move(item.box),
    ...(item.text ? { text: move(item.text) } : {}),
    ...(item.disc ? { disc: { ...item.disc, x: item.disc.x - minX, y: item.disc.y - minY } } : {}),
  });
  return {
    width: Math.ceil(maxX - minX),
    height: Math.ceil(maxY - minY),
    centre: { x: -minX, y: -minY },
    radii: { ...RADII },
    nodes: nodes.map(shift),
    ringLabels: labels.map(shift),
  };
}

/** Pairs of home items that would touch (under 4px apart), by id. */
export function crowdedPairs(layout: HomeLayout): [string, string][] {
  const items: (Shape & { id: string })[] = [
    ...layout.nodes,
    ...layout.ringLabels.map((l) => ({ id: `the "${l.label}" ring label`, box: l.box })),
  ];
  const pairs: [string, string][] = [];
  for (let a = 0; a < items.length; a++)
    for (let b = a + 1; b < items.length; b++)
      if (shapesGap(items[a], items[b]) < MIN_GAP) pairs.push([items[a].id, items[b].id]);
  return pairs;
}

// ---------- Drawing ----------

const n2 = (n: number) => Math.round(n * 10) / 10;
const escapeXml = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

const EDGE = `stroke="${PALETTE.muted}" stroke-opacity="0.45" stroke-width="1.5"`;
const HIGHLIGHT = `stroke="${PALETTE.signal}" stroke-width="3.5" stroke-linecap="round" data-highlight="true"`;

/** The text a screen reader gets: everything the picture shows, and how it connects. */
function describe(map: TechMap): string {
  const name = (id: string) => nameOf(map, id);
  const list = (items: string[]) => items.join(', ');
  const linkedTo = (problemId: string) =>
    map.links
      .filter((l) => l.problem === problemId && (l.technology === map.core || map.home.technologies.includes(l.technology)))
      .map((l) => name(l.technology));
  const owner = (id: string) => map.problems.find((p) => p.benefits.some((b) => b.id === id));
  const parts = [
    `${name(map.core)} at the centre.`,
    `Technologies: ${list(map.home.technologies.map(name))}.`,
    `Problems they tackle: ${list(map.home.problems.map((id) => {
      const by = linkedTo(id);
      return by.length ? `${name(id)} (helped by ${list(by)})` : name(id);
    }))}.`,
    `What you gain: ${list(map.home.benefits.map((id) => `${name(id)} (from ${owner(id)?.name.toLowerCase()})`))}.`,
  ];
  if (map.home.highlight) parts.push(`Highlighted: ${map.home.highlight.map(name).join(' to ')}.`);
  return parts.join(' ');
}

/** The home page map as a complete `<svg>`, with a title and description that list what it shows. */
export function homeMapSvg(map: TechMap): string {
  const layout = layoutHomeMap(map);
  const { centre: c } = layout;
  const at = new Map(layout.nodes.map((n) => [n.id, n]));
  const [hTech, hProblem, hBenefit] = map.home.highlight ?? [];
  const out: string[] = [];

  out.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${layout.width} ${layout.height}" role="img" aria-labelledby="home-map-title home-map-desc" font-family="'IBM Plex Sans', system-ui, sans-serif">`,
    `<title id="home-map-title">How data foundations, technologies, problems and benefits connect</title>`,
    `<desc id="home-map-desc">${escapeXml(describe(map))}</desc>`,
  );

  // Rings.
  out.push(`<g fill="none" stroke="${PALETTE.stoneLine}" stroke-width="1.2">`);
  out.push(`<circle cx="${n2(c.x)}" cy="${n2(c.y)}" r="${RADII.technology}"/>`);
  out.push(`<circle cx="${n2(c.x)}" cy="${n2(c.y)}" r="${RADII.problem}" stroke-dasharray="3 5"/>`);
  out.push(`<circle cx="${n2(c.x)}" cy="${n2(c.y)}" r="${RADII.benefit}" stroke-dasharray="1 6"/>`);
  out.push(`</g>`);

  // Edges: core to technologies, technologies to problems, problems to benefits.
  const line = (a: MapNode, b: MapNode, style: string) =>
    `<line x1="${n2(a.x)}" y1="${n2(a.y)}" x2="${n2(b.x)}" y2="${n2(b.y)}" ${style}/>`;
  const coreNode = at.get(map.core)!;
  for (const id of map.home.technologies) out.push(line(coreNode, at.get(id)!, EDGE));
  for (const link of map.links) {
    const from = at.get(link.technology);
    const to = at.get(link.problem);
    if (!from || !to || to.kind !== 'problem') continue;
    if (link.technology === hTech && link.problem === hProblem) continue; // drawn on top, below
    out.push(line(from, to, from.kind === 'core' ? `${EDGE} stroke-dasharray="2 4"` : EDGE));
  }
  for (const problem of map.problems)
    for (const benefit of problem.benefits) {
      const from = at.get(problem.id);
      const to = at.get(benefit.id);
      if (!from || !to || benefit.id === hBenefit) continue;
      out.push(line(from, to, `${EDGE} stroke-dasharray="4 4"`));
    }
  if (hTech && at.get(hTech) && at.get(hProblem!) && at.get(hBenefit!)) {
    out.push(line(at.get(hTech)!, at.get(hProblem!)!, HIGHLIGHT));
    out.push(line(at.get(hProblem!)!, at.get(hBenefit!)!, HIGHLIGHT));
  }

  // Ring labels, on a stone backing so the rings and edges pass behind them.
  for (const label of layout.ringLabels) {
    const b = label.box;
    out.push(
      `<rect x="${n2(b.x)}" y="${n2(b.y)}" width="${n2(b.w)}" height="${b.h}" rx="${b.h / 2}" fill="${PALETTE.stone}" stroke="${PALETTE.stoneLine}"/>`,
      `<text x="${n2(label.x)}" y="${n2(label.y + FONT.ring * 0.35)}" text-anchor="middle" font-family="'IBM Plex Mono', ui-monospace, monospace" font-size="${FONT.ring}" letter-spacing="${RING_LETTER_SPACING}" fill="${PALETTE.inkSoft}">${label.label}</text>`,
    );
  }

  // Items, each with its label as a block of lines.
  const textBlock = (node: MapNode, size: number, attrs: string) => {
    const x = node.anchor === 'start' ? node.text.x : node.anchor === 'end' ? node.text.x + node.text.w : node.text.x + node.text.w / 2;
    const first = node.text.y + size * 0.8;
    const spans = node.lines
      .map((line, k) => `<tspan x="${n2(x)}" ${k === 0 ? `y="${n2(first)}"` : `dy="${size + LINE_GAP}"`}>${escapeXml(line)}</tspan>`)
      .join('');
    return `<text text-anchor="${node.anchor}" font-size="${size}" ${attrs}>${spans}</text>`;
  };
  for (const node of layout.nodes) {
    const b = node.box;
    if (node.kind === 'technology') {
      out.push(
        `<rect x="${n2(b.x)}" y="${n2(b.y)}" width="${n2(b.w)}" height="${n2(b.h)}" rx="${b.h / 2}" fill="${PALETTE.ink}"/>`,
        textBlock(node, FONT.technology, `font-weight="600" fill="${PALETTE.stone}"`),
      );
    } else if (node.kind === 'problem') {
      out.push(
        `<rect x="${n2(b.x)}" y="${n2(b.y)}" width="${n2(b.w)}" height="${n2(b.h)}" rx="3" fill="${PALETTE.paper}" stroke="${PALETTE.ink}"/>`,
        textBlock(node, FONT.problem, `fill="${PALETTE.ink}"`),
      );
    } else if (node.kind === 'benefit') {
      out.push(
        `<circle cx="${n2(node.x)}" cy="${n2(node.y)}" r="${DOT}" fill="${PALETTE.signal}" stroke="${PALETTE.ink}" stroke-width="1.2"/>`,
        textBlock(node, FONT.benefit, `fill="${PALETTE.inkSoft}" paint-order="stroke" stroke="${PALETTE.stone}" stroke-width="4" stroke-linejoin="round"`),
      );
    }
  }

  // The core: an ink disc with a signal ring, its topic's icon and its name.
  const core = map.technologies.find((t) => t.id === map.core);
  const icon = core?.topic ? ICONS[TOPIC_ICONS[core.topic]] : '';
  out.push(
    `<circle cx="${n2(c.x)}" cy="${n2(c.y)}" r="${RADII.core - 1.5}" fill="${PALETTE.ink}" stroke="${PALETTE.signal}" stroke-width="3"/>`,
    `<svg x="${n2(c.x - 9)}" y="${n2(c.y - 27)}" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" color="${PALETTE.stone}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icon}</svg>`,
    textBlock(coreNode, FONT.core, `font-weight="600" fill="${PALETTE.stone}"`),
  );

  out.push('</svg>');
  return out.join('');
}
