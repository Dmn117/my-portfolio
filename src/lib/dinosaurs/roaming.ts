export interface RoamingPoint {
  x: number;
  y: number;
}

export interface RoamingRect extends RoamingPoint {
  width: number;
  height: number;
}

export interface RoamingArea {
  width: number;
  height: number;
  bodyWidth: number;
  bodyHeight: number;
  padding: number;
  obstacles: RoamingRect[];
  groundPreference?: number;
}

function crossesRectangle(from: RoamingPoint, to: RoamingPoint, rect: RoamingRect) {
  let first = 0;
  let last = 1;
  for (const [start, delta, min, max] of [
    [from.x, to.x - from.x, rect.x, rect.x + rect.width],
    [from.y, to.y - from.y, rect.y, rect.y + rect.height],
  ]) {
    if (Math.abs(delta) < 0.00001) {
      if (start < min || start > max) return false;
    } else {
      const a = (min - start) / delta;
      const b = (max - start) / delta;
      first = Math.max(first, Math.min(a, b));
      last = Math.min(last, Math.max(a, b));
      if (first > last) return false;
    }
  }
  return true;
}

export function createRoamingArea(area: RoamingArea, random = Math.random) {
  const halfWidth = area.bodyWidth / 2;
  const halfHeight = area.bodyHeight / 2;
  const minX = halfWidth + area.padding;
  const minY = halfHeight + area.padding;
  const maxX = area.width - minX;
  const maxY = area.height - minY;
  const obstacles = area.obstacles.map((rect) => ({
    x: rect.x - halfWidth - 8,
    y: rect.y - halfHeight - 8,
    width: rect.width + area.bodyWidth + 16,
    height: rect.height + area.bodyHeight + 16,
  }));

  function canTravel(from: RoamingPoint, to: RoamingPoint) {
    for (const point of [from, to]) {
      if (point.x < minX || point.x > maxX || point.y < minY || point.y > maxY) return false;
    }
    return !obstacles.some((rect) => crossesRectangle(from, to, rect));
  }

  const columns = Math.max(2, Math.ceil((maxX - minX) / 28) + 1);
  const rows = Math.max(2, Math.ceil((maxY - minY) / 28) + 1);
  const nodes: (RoamingPoint | null)[] = Array.from({ length: columns * rows }, (_, index) => {
    const point = {
      x: minX + (index % columns) * (maxX - minX) / (columns - 1),
      y: minY + Math.floor(index / columns) * (maxY - minY) / (rows - 1),
    };
    return canTravel(point, point) ? point : null;
  });

  function nearest(point: RoamingPoint) {
    let result = -1;
    let distance = Infinity;
    nodes.forEach((candidate, index) => {
      if (!candidate) return;
      const next = Math.hypot(candidate.x - point.x, candidate.y - point.y);
      if (next < distance) { distance = next; result = index; }
    });
    return result;
  }

  /** Free nodes reachable from `index` walking straight left or right. */
  function run(index: number) {
    const row = Math.floor(index / columns);
    let first = index;
    let last = index;
    while (first % columns > 0 && nodes[first - 1] && canTravel(nodes[first - 1]!, nodes[first]!)) first--;
    while (last % columns < columns - 1 && nodes[last + 1] && canTravel(nodes[last]!, nodes[last + 1]!)) last++;
    return { row, first, last };
  }

  return {
    canTravel,
    /** Usable distance on the current ground line, before choosing a direction. */
    travelSpan(from: RoamingPoint) {
      const start = nearest(from);
      if (start < 0 || Math.abs(nodes[start]!.y - from.y) > 1) return 0;
      const { first, last } = run(start);
      return nodes[last]!.x - nodes[first]!.x;
    },
    /**
     * Picks a ground line: a long free row near the preferred point, so the
     * creature can walk side to side instead of drifting up or down the page.
     */
    place(preferred: RoamingPoint) {
      let best: RoamingPoint | null = null;
      let score = -Infinity;
      const seen = new Set<number>();
      nodes.forEach((node, index) => {
        if (!node || seen.has(index)) return;
        const { first, last } = run(index);
        for (let item = first; item <= last; item++) seen.add(item);
        const length = nodes[last]!.x - nodes[first]!.x;
        const x = Math.min(Math.max(preferred.x, nodes[first]!.x), nodes[last]!.x);
        const candidate = nodes[nearest({ x, y: node.y })]!;
        const next = length - Math.abs(node.y - preferred.y) * (area.groundPreference ?? 0.5) - Math.abs(candidate.x - preferred.x) * 0.1;
        if (next > score) { score = next; best = candidate; }
      });
      return best;
    },
    /**
     * A full lap along the current ground line: one edge (coin toss), the
     * opposite edge, then back to the centre of the stage where it appeared.
     */
    route(from: RoamingPoint): RoamingPoint[] {
      const start = nearest(from);
      if (start < 0 || Math.abs(nodes[start]!.y - from.y) > 1) return [];
      const { first, last } = run(start);
      const left = { x: nodes[first]!.x, y: from.y };
      const right = { x: nodes[last]!.x, y: from.y };
      if (right.x - left.x < 1) return [];
      const middle = { x: nodes[nearest({ x: Math.min(Math.max(area.width / 2, left.x), right.x), y: from.y })]!.x, y: from.y };
      const edges = random() < 0.5 ? [left, right] : [right, left];
      const lap: RoamingPoint[] = [];
      let previous = from;
      for (const point of [...edges, middle]) {
        if (Math.abs(point.x - previous.x) < 1 || !canTravel(previous, point)) continue;
        lap.push(point);
        previous = point;
      }
      return lap;
    },
  };
}

/** Roaming creatures walk in near-profile so travel matches their facing. */
export const ROAMING_PROFILE = 80;

/** Signed shortest angle in degrees from `from` to `to`. */
export function headingDelta(from: number, to: number) {
  return ((to - from + 540) % 360) - 180;
}

