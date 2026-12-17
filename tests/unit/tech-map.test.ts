import { describe, expect, it } from 'vitest';
import {
  HOME_CAPACITY,
  crowdedPairs,
  LABEL_LINES,
  homeMapSvg,
  layoutHomeMap,
  validateMap,
  type Box,
  type TechMap,
} from '../../src/lib/tech-map';

const SRC = { title: 'A report', publisher: 'A public body', url: 'https://example.org/report' };

// A small, valid map. `df` is the core.
const VALID: TechMap = {
  core: 'df',
  technologies: [
    { id: 'df', name: 'Data foundations', topic: 'data-foundations' },
    { id: 'ai', name: 'AI and analytics', topic: 'ai-and-analytics' },
    { id: 'iot', name: 'Industrial IoT', topic: 'iot-and-connectivity' },
    { id: 'edge', name: 'Edge computing' },
  ],
  problems: [
    {
      id: 'down',
      name: 'Unplanned downtime',
      problem: 'unplanned-downtime',
      benefits: [
        { id: 'b-stop', name: 'Fewer stoppages', sources: [SRC] },
        { id: 'b-plan', name: 'Planned maintenance', sources: [SRC] },
      ],
    },
    {
      id: 'qual',
      name: 'Quality and scrap',
      problem: 'quality-and-scrap',
      benefits: [{ id: 'b-scrap', name: 'Less scrap', sources: [SRC] }],
    },
  ],
  links: [
    { technology: 'iot', problem: 'down', sources: [SRC] },
    { technology: 'ai', problem: 'down', sources: [SRC] },
    { technology: 'ai', problem: 'qual', sources: [SRC] },
    { technology: 'df', problem: 'qual', sources: [SRC] },
  ],
  home: {
    technologies: ['ai', 'iot', 'edge'],
    problems: ['down', 'qual'],
    benefits: ['b-stop', 'b-scrap'],
    highlight: ['iot', 'down', 'b-stop'],
  },
};

/** A copy of the valid map with one thing broken. */
function broken(change: (map: TechMap) => void): TechMap {
  const map = structuredClone(VALID);
  change(map);
  return map;
}

const errorsFor = (map: TechMap) => validateMap(map).join('\n');

/** The widest label a ring takes: every line full. */
function longest(kind: keyof typeof LABEL_LINES): string {
  const { chars, lines } = LABEL_LINES[kind];
  const line = 'Mmwqbdkpha Mmwqbdkpha'.slice(0, chars);
  return Array.from({ length: lines }, () => line).join(' ');
}

describe('validateMap', () => {
  it('accepts a valid map', () => {
    expect(validateMap(VALID)).toEqual([]);
  });

  const cases: [string, (map: TechMap) => void, RegExp][] = [
    ['a link to an unknown technology', (m) => m.links.push({ technology: 'ghost', problem: 'down', sources: [SRC] }), /ghost/],
    ['a link to an unknown problem', (m) => m.links.push({ technology: 'ai', problem: 'phantom', sources: [SRC] }), /phantom/],
    ['an unknown topic slug', (m) => Object.assign(m.technologies[3], { topic: 'blockchain' }), /edge.*blockchain|blockchain.*edge/],
    ['an unknown problem slug', (m) => Object.assign(m.problems[1], { problem: 'boredom' }), /qual.*boredom|boredom.*qual/],
    ['a link with no sources', (m) => (m.links[0].sources = []), /iot.*down|down.*iot/],
    ['a benefit with no sources', (m) => (m.problems[0].benefits[1].sources = []), /b-plan/],
    ['a source that is not https', (m) => (m.problems[1].benefits[0].sources = [{ ...SRC, url: 'http://example.org/x' }]), /b-scrap.*https|https.*b-scrap/],
    ['a source with no title', (m) => (m.links[2].sources = [{ ...SRC, title: ' ' }]), /ai.*qual|qual.*ai/],
    ['a home list naming an unknown id', (m) => m.home.problems.push('nowhere'), /nowhere/],
    ['a home benefit whose problem is not on the home map', (m) => (m.home.problems = ['down']), /b-scrap/],
    ['a duplicate id', (m) => m.problems[1].benefits.push({ id: 'ai', name: 'Twin', sources: [SRC] }), /"ai"/],
    ['the core shown again on the technology ring', (m) => m.home.technologies.push('df'), /df/],
    ['a core with no topic', (m) => delete m.technologies[0].topic, /df/],
    ['a core that is not a technology', (m) => (m.core = 'down'), /down/],
    ['a highlight with no link between its technology and problem', (m) => (m.home.highlight = ['edge', 'down', 'b-stop']), /edge/],
    ['a highlight benefit from another problem', (m) => (m.home.highlight = ['iot', 'down', 'b-scrap']), /b-scrap/],
    ['a highlight item not on the home map', (m) => (m.home.highlight = ['ai', 'down', 'b-plan']), /b-plan/],
    ['a home label longer than the ring allows', (m) => (m.problems[0].name = 'x'.repeat(LABEL_LINES.problem.chars + 1)), /down.*too long|too long.*down/],
    ['a home label with too many lines', (m) => (m.problems[1].benefits[0].name = `${longest('benefit')} more`), /b-scrap.*too long/],
  ];

  // Within HOME_CAPACITY and the label rules nothing can touch (measured
  // below), so this check is a safety net for later changes to the sizes.
  // It names both items.
  it('names any two items that would touch', () => {
    const layout = layoutHomeMap(VALID);
    const [first, second] = layout.nodes.filter((n) => n.kind === 'problem');
    const moved = { ...layout, nodes: layout.nodes.map((n) => (n.id === second.id ? { ...n, box: { ...first.box, x: first.box.x + 2 } } : n)) };
    expect(crowdedPairs(moved)).toContainEqual([first.id, second.id]);
    expect(crowdedPairs(layout)).toEqual([]);
  });

  for (const [name, change, mentions] of cases) {
    it(`reports ${name}, naming the item`, () => {
      const errors = validateMap(broken(change));
      expect(errors.length, 'expected an error').toBeGreaterThan(0);
      expect(errors.join('\n')).toMatch(mentions);
    });
  }

  it('reports a home ring over capacity and says how many fit', () => {
    const map = broken((m) => {
      for (let k = 0; k <= HOME_CAPACITY.technologies; k++) {
        m.technologies.push({ id: `t${k}`, name: `Tech ${k}` });
        m.home.technologies.push(`t${k}`);
      }
    });
    expect(errorsFor(map)).toMatch(new RegExp(`technolog.*${HOME_CAPACITY.technologies}`, 'i'));
  });
});

/** A map whose home rings are full, every label at its longest. */
function fullMap(fill: { technologies: number; problems: number; benefits: number } = HOME_CAPACITY): TechMap {
  const map: TechMap = {
    core: 'core',
    technologies: [{ id: 'core', name: 'Data foundations', topic: 'data-foundations' }],
    problems: [],
    links: [],
    home: { technologies: [], problems: [], benefits: [] },
  };
  for (let k = 0; k < fill.technologies; k++) {
    map.technologies.push({ id: `t${k}`, name: longest('technology') });
    map.home.technologies.push(`t${k}`);
  }
  for (let k = 0; k < fill.problems; k++) {
    map.problems.push({ id: `p${k}`, name: longest('problem'), benefits: [] });
    map.home.problems.push(`p${k}`);
    if (fill.technologies) map.links.push({ technology: `t${k % fill.technologies}`, problem: `p${k}`, sources: [SRC] });
  }
  for (let k = 0; k < fill.benefits; k++) {
    map.problems[k % fill.problems].benefits.push({ id: `b${k}`, name: longest('benefit'), sources: [SRC] });
    map.home.benefits.push(`b${k}`);
  }
  return map;
}

const gap = (a: Box, b: Box) =>
  Math.max(b.x - (a.x + a.w), a.x - (b.x + b.w), b.y - (a.y + a.h), a.y - (b.y + b.h));

/** The gap from the core's disc to a box. */
function discGap(centre: { x: number; y: number }, r: number, b: Box) {
  const nx = Math.max(b.x, Math.min(centre.x, b.x + b.w));
  const ny = Math.max(b.y, Math.min(centre.y, b.y + b.h));
  return Math.hypot(centre.x - nx, centre.y - ny) - r;
}

/** The smallest gap between any two items, on any rings, or between an item and a ring label. The core is a disc. */
function smallestGap(map: TechMap): number {
  const layout = layoutHomeMap(map);
  const boxes = [...layout.nodes.filter((n) => n.kind !== 'core').map((n) => n.box), ...layout.ringLabels.map((l) => l.box)];
  let smallest = Infinity;
  for (let a = 0; a < boxes.length; a++) {
    smallest = Math.min(smallest, discGap(layout.centre, layout.radii.core, boxes[a]));
    for (let b = a + 1; b < boxes.length; b++) smallest = Math.min(smallest, gap(boxes[a], boxes[b]));
  }
  return smallest;
}

describe('layoutHomeMap', () => {
  it('places every home item once, with the core at the centre', () => {
    const layout = layoutHomeMap(VALID);
    const ids = layout.nodes.map((n) => n.id).sort();
    expect(ids).toEqual(['ai', 'b-scrap', 'b-stop', 'df', 'down', 'edge', 'iot', 'qual'].sort());
    const core = layout.nodes.find((n) => n.kind === 'core')!;
    expect(core.id).toBe('df');
    expect([core.x, core.y]).toEqual([layout.centre.x, layout.centre.y]);
  });

  it('puts a ring with one item at the top', () => {
    const layout = layoutHomeMap(broken((m) => (m.home = { technologies: ['ai'], problems: ['down'], benefits: ['b-stop'] })));
    for (const node of layout.nodes.filter((n) => n.kind !== 'core')) {
      expect(node.x, node.id).toBeCloseTo(layout.centre.x, 5);
      expect(node.y, node.id).toBeLessThan(layout.centre.y);
    }
  });

  it('keeps everything inside the drawing', () => {
    const layout = layoutHomeMap(fullMap());
    for (const { box, id } of [...layout.nodes, ...layout.ringLabels.map((l) => ({ ...l, id: l.label }))]) {
      expect(box.x, id).toBeGreaterThanOrEqual(0);
      expect(box.y, id).toBeGreaterThanOrEqual(0);
      expect(box.x + box.w, id).toBeLessThanOrEqual(layout.width);
      expect(box.y + box.h, id).toBeLessThanOrEqual(layout.height);
    }
  });

  it('keeps labels at least 4px apart on the small map', () => {
    expect(smallestGap(VALID)).toBeGreaterThanOrEqual(4);
  });

  // HOME_CAPACITY is measured, not guessed: with every label at its longest,
  // every combination up to it fits, and one more on any ring breaks one.
  const combinations = (cap: { technologies: number; problems: number; benefits: number }) => {
    const all: { technologies: number; problems: number; benefits: number }[] = [];
    for (let technologies = 0; technologies <= cap.technologies; technologies++)
      for (let problems = 1; problems <= cap.problems; problems++)
        for (let benefits = 0; benefits <= cap.benefits; benefits++) all.push({ technologies, problems, benefits });
    return all;
  };
  const failing = (cap: { technologies: number; problems: number; benefits: number }) =>
    combinations(cap)
      .filter((fill) => smallestGap(fullMap(fill)) < 4)
      .map((f) => `${f.technologies}/${f.problems}/${f.benefits}`);

  it('fits every combination up to HOME_CAPACITY with the longest labels', () => {
    expect(failing(HOME_CAPACITY)).toEqual([]);
  }, 30_000);

  for (const ring of ['technologies', 'problems', 'benefits'] as const) {
    it(`HOME_CAPACITY.${ring} is the most that fit`, () => {
      expect(failing({ ...HOME_CAPACITY, [ring]: HOME_CAPACITY[ring] + 1 }).length).toBeGreaterThan(0);
    }, 30_000);
  }
});

describe('homeMapSvg', () => {
  const svg = homeMapSvg(VALID);

  it('is an image with a title and a description listing every item shown', () => {
    expect(svg).toMatch(/^<svg [^>]*role="img"/);
    const labelledBy = svg.match(/aria-labelledby="([^"]+)"/)![1].split(' ');
    for (const id of labelledBy) expect(svg).toContain(`id="${id}"`);
    expect(svg).toMatch(/<title id="[^"]+">[^<]+<\/title>/);
    const desc = svg.match(/<desc id="[^"]+">([^<]+)<\/desc>/)![1];
    for (const name of ['Data foundations', 'AI and analytics', 'Industrial IoT', 'Edge computing', 'Unplanned downtime', 'Quality and scrap', 'Fewer stoppages', 'Less scrap'])
      expect(desc).toContain(name);
    expect(desc).not.toContain('Planned maintenance'); // not on the home map
  });

  it('labels each ring', () => {
    for (const label of ['TECHNOLOGIES', 'PROBLEMS THEY TACKLE', 'WHAT YOU GAIN']) expect(svg).toContain(`>${label}</text>`);
  });

  it('draws the core with its topic icon and the highlight in signal yellow', () => {
    expect(svg).toContain('<ellipse cx="12" cy="5" rx="9" ry="3"/>'); // Lucide database
    expect(svg).toMatch(/stroke="#f2b705"[^>]*data-highlight|data-highlight[^>]*stroke="#f2b705"/);
  });

  it('uses only the palette colours', () => {
    const colours = new Set(svg.match(/#[0-9a-f]{6}/gi)!.map((c) => c.toLowerCase()));
    for (const colour of colours) expect(['#ecece7', '#d5d5ce', '#ffffff', '#1b1f23', '#3c413b', '#62675f', '#f2b705']).toContain(colour);
  });

  it('escapes names', () => {
    const map = broken((m) => (m.technologies[3].name = 'Edge & <fog>'));
    expect(homeMapSvg(map)).toContain('Edge &amp; &lt;fog&gt;');
  });

  it('stays under 30,000 characters at full capacity', () => {
    expect(homeMapSvg(fullMap()).length).toBeLessThan(30_000);
  });

  // Valid XML, so the same markup works as a standalone .svg (as the og script uses).
  it('is well-formed XML: every attribute has a value', () => {
    const tags = svg.match(/<[a-z][^>]*>/g)!;
    for (const tag of tags) expect(tag, tag).not.toMatch(/\s[a-z-]+(?=[\s/>])(?!=)/);
  });

  it('is the same every time', () => {
    expect(homeMapSvg(VALID)).toBe(svg);
  });
});
