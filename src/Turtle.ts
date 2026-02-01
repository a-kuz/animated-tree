import P5 from "p5";

export interface TurtleState {
  x: number;
  y: number;
  angle: number;
  size: number;
  color: string;
  depth: number;
}

export class Turtle {
  static p5: P5;
  x = 0;
  y = 0;
  angle = -Math.PI / 2;
  size = 5;
  color = "#111";
  depth = 0;

  // Wind and animation parameters
  static windStrength = 0;
  static windPhase = 0;
  static time = 0;

  setHeading(heading: number) {
    this.angle = heading;
  }

  right(angle: number) {
    this.angle += (angle / 180) * Math.PI * 2;
  }

  left(angle: number) {
    this.angle -= (angle / 180) * Math.PI * 2;
  }

  // Get wind offset based on position and depth
  getWindOffset(): number {
    const heightFactor = Math.abs(this.y) / 700; // Higher = more sway
    const depthFactor = Math.max(0.3, 1 - this.depth * 0.1);
    const wave = Math.sin(Turtle.windPhase + this.x * 0.01 + this.y * 0.005);
    return wave * Turtle.windStrength * heightFactor * depthFactor * 15;
  }

  forward(len: number, mul = 6, isLeaf = false) {
    const p5 = Turtle.p5;
    let x1 = this.x;
    let y1 = this.y;

    // Calculate new position
    this.x += len * Math.cos(this.angle);
    this.y += len * Math.sin(this.angle);

    // Apply wind offset
    const windOffset = this.getWindOffset();
    const x1Wind = x1 + windOffset * 0.8;
    const x2Wind = this.x + windOffset;

    // Set stroke
    p5.strokeWeight(this.size * mul);
    p5.strokeCap(p5.ROUND);
    p5.stroke(this.color);

    // Draw line with wind effect
    p5.line(x1Wind, y1, x2Wind, this.y);

    // Draw leaf/flower at endpoints
    if (isLeaf && len > 2) {
      this.drawLeaf(x2Wind, this.y, mul);
    }
  }

  drawLeaf(x: number, y: number, size: number) {
    const p5 = Turtle.p5;
    p5.push();
    p5.translate(x, y);
    p5.rotate(this.angle + Math.PI / 2);
    p5.noStroke();
    p5.fill(this.color);

    // Draw an organic leaf shape
    p5.beginShape();
    const leafSize = size * 2.5;
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const angle = t * Math.PI * 2;
      const r = leafSize * (0.5 + 0.5 * Math.sin(angle * 2));
      p5.vertex(Math.cos(angle) * r * 0.6, Math.sin(angle) * r);
    }
    p5.endShape(p5.CLOSE);
    p5.pop();
  }

  pensize(size?: number): number {
    if (size === undefined) return this.size;
    this.size = size;
    return this.size;
  }

  pencolor(color?: string): string {
    if (!color) return this.color;
    this.color = color;
    return this.color;
  }

  saveState(): TurtleState {
    return {
      x: this.x,
      y: this.y,
      angle: this.angle,
      size: this.size,
      color: this.color,
      depth: this.depth
    };
  }

  restoreState(state: TurtleState) {
    this.x = state.x;
    this.y = state.y;
    this.angle = state.angle;
    this.size = state.size;
    this.color = state.color;
    this.depth = state.depth;
  }
}
