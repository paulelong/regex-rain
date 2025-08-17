// Entities for Regex Rain: Columns, Drops, Lasers

export type Drop = {
  id: number;
  text: string;
  col: number;
  x: number;
  y: number;           // pixels from top
  speed: number;       // px/sec
  width: number;       // measured text width (for lasers)
  height: number;      // font size baseline
};

export type Laser = {
  x: number;
  y: number;
  tEnd: number;
};

// Utility to create a new Drop
export function createDrop(
  id: number,
  text: string,
  col: number,
  x: number,
  y: number,
  speed: number,
  width: number,
  height: number
): Drop {
  return { id, text, col, x, y, speed, width, height };
}
