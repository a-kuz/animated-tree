import P5 from "p5";

export type ParticleType = "leaf" | "petal" | "snow" | "firefly";

export interface ParticleConfig {
  type: ParticleType;
  colors: string[];
  count: number;
  sizeRange: [number, number];
  speedRange: [number, number];
  windAffected: boolean;
}

class Particle {
  x: number;
  y: number;
  size: number;
  speed: number;
  angle: number;
  rotationSpeed: number;
  color: string;
  type: ParticleType;
  opacity: number;
  life: number;
  maxLife: number;
  swayOffset: number;
  swaySpeed: number;
  glowPhase: number;

  constructor(
    p5: P5,
    width: number,
    height: number,
    config: ParticleConfig
  ) {
    this.x = p5.random(width);
    this.y = p5.random(-100, height);
    this.size = p5.random(config.sizeRange[0], config.sizeRange[1]);
    this.speed = p5.random(config.speedRange[0], config.speedRange[1]);
    this.angle = p5.random(Math.PI * 2);
    this.rotationSpeed = p5.random(-0.05, 0.05);
    this.color = config.colors[Math.floor(p5.random(config.colors.length))];
    this.type = config.type;
    this.opacity = p5.random(0.6, 1);
    this.life = 0;
    this.maxLife = p5.random(200, 500);
    this.swayOffset = p5.random(Math.PI * 2);
    this.swaySpeed = p5.random(0.02, 0.05);
    this.glowPhase = p5.random(Math.PI * 2);
  }

  update(p5: P5, windStrength: number, width: number, height: number) {
    this.life++;

    if (this.type === "firefly") {
      // Fireflies float around randomly
      this.x += Math.sin(this.life * 0.02 + this.swayOffset) * 1.5;
      this.y += Math.cos(this.life * 0.015 + this.swayOffset) * 1;
      this.glowPhase += 0.05;
      this.opacity = 0.3 + Math.sin(this.glowPhase) * 0.7;
    } else {
      // Falling particles
      this.y += this.speed;
      this.x += Math.sin(this.life * this.swaySpeed + this.swayOffset) * 1.5;
      this.x += windStrength * 2;
      this.angle += this.rotationSpeed;

      if (this.type === "snow") {
        this.x += Math.sin(this.life * 0.05) * 0.5;
      }
    }

    // Wrap around screen
    if (this.y > height + 50) {
      this.y = -50;
      this.x = p5.random(width);
    }
    if (this.x > width + 50) this.x = -50;
    if (this.x < -50) this.x = width + 50;

    // Fireflies wrap vertically too
    if (this.type === "firefly") {
      if (this.y < 100) this.y = height - 200;
      if (this.y > height - 100) this.y = 100;
    }
  }

  draw(p5: P5) {
    p5.push();
    p5.translate(this.x, this.y);
    p5.rotate(this.angle);

    const c = p5.color(this.color);
    c.setAlpha(this.opacity * 255);

    switch (this.type) {
      case "leaf":
        this.drawLeaf(p5, c);
        break;
      case "petal":
        this.drawPetal(p5, c);
        break;
      case "snow":
        this.drawSnowflake(p5, c);
        break;
      case "firefly":
        this.drawFirefly(p5);
        break;
    }

    p5.pop();
  }

  private drawLeaf(p5: P5, c: P5.Color) {
    p5.noStroke();
    p5.fill(c);
    p5.beginShape();
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const angle = t * Math.PI * 2;
      const r = this.size * (0.5 + 0.5 * Math.sin(angle * 2));
      p5.vertex(Math.cos(angle) * r * 0.6, Math.sin(angle) * r);
    }
    p5.endShape(p5.CLOSE);

    // Leaf vein
    p5.stroke(p5.red(c) * 0.7, p5.green(c) * 0.7, p5.blue(c) * 0.7, this.opacity * 200);
    p5.strokeWeight(0.5);
    p5.line(0, -this.size * 0.8, 0, this.size * 0.8);
  }

  private drawPetal(p5: P5, c: P5.Color) {
    p5.noStroke();
    p5.fill(c);

    // Soft petal shape
    p5.beginShape();
    const petalWidth = this.size * 0.7;
    const petalHeight = this.size;
    p5.vertex(0, -petalHeight);
    p5.bezierVertex(petalWidth, -petalHeight * 0.5, petalWidth, petalHeight * 0.3, 0, petalHeight * 0.5);
    p5.bezierVertex(-petalWidth, petalHeight * 0.3, -petalWidth, -petalHeight * 0.5, 0, -petalHeight);
    p5.endShape();

    // Inner gradient
    const innerC = p5.color(p5.red(c) + 30, p5.green(c) + 20, p5.blue(c) + 20, this.opacity * 150);
    p5.fill(innerC);
    p5.ellipse(0, -petalHeight * 0.2, petalWidth * 0.5, petalHeight * 0.4);
  }

  private drawSnowflake(p5: P5, c: P5.Color) {
    p5.noFill();
    p5.stroke(c);
    p5.strokeWeight(1);

    // Simple snowflake with 6 arms
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const x1 = Math.cos(angle) * this.size;
      const y1 = Math.sin(angle) * this.size;
      p5.line(0, 0, x1, y1);

      // Small branches
      const branchLen = this.size * 0.4;
      const bx = Math.cos(angle) * this.size * 0.6;
      const by = Math.sin(angle) * this.size * 0.6;
      p5.line(bx, by, bx + Math.cos(angle + 0.5) * branchLen, by + Math.sin(angle + 0.5) * branchLen);
      p5.line(bx, by, bx + Math.cos(angle - 0.5) * branchLen, by + Math.sin(angle - 0.5) * branchLen);
    }

    // Center dot
    p5.fill(c);
    p5.noStroke();
    p5.ellipse(0, 0, this.size * 0.3);
  }

  private drawFirefly(p5: P5) {
    // Outer glow
    const glowSize = this.size * (3 + Math.sin(this.glowPhase) * 1.5);
    for (let i = 3; i > 0; i--) {
      const alpha = this.opacity * (50 / i);
      p5.fill(255, 255, 150, alpha);
      p5.noStroke();
      p5.ellipse(0, 0, glowSize * i * 0.5);
    }

    // Core
    p5.fill(255, 255, 200, this.opacity * 255);
    p5.ellipse(0, 0, this.size);
  }
}

export class ParticleSystem {
  particles: Particle[] = [];
  config: ParticleConfig;
  width: number;
  height: number;

  constructor(width: number, height: number, config: ParticleConfig) {
    this.width = width;
    this.height = height;
    this.config = config;
  }

  init(p5: P5) {
    this.particles = [];
    for (let i = 0; i < this.config.count; i++) {
      this.particles.push(new Particle(p5, this.width, this.height, this.config));
    }
  }

  update(p5: P5, windStrength: number) {
    for (const particle of this.particles) {
      particle.update(p5, windStrength, this.width, this.height);
    }
  }

  draw(p5: P5) {
    for (const particle of this.particles) {
      particle.draw(p5);
    }
  }

  setConfig(config: ParticleConfig, p5: P5) {
    this.config = config;
    this.init(p5);
  }
}

// Predefined particle configs for each season
export const PARTICLE_CONFIGS: Record<string, ParticleConfig> = {
  spring: {
    type: "petal",
    colors: ["#FFB7C5", "#FFC0CB", "#FF69B4", "#FFE4E1", "#FFDAB9"],
    count: 60,
    sizeRange: [4, 10],
    speedRange: [1, 3],
    windAffected: true
  },
  summer: {
    type: "firefly",
    colors: ["#FFFF99"],
    count: 25,
    sizeRange: [3, 6],
    speedRange: [0.5, 1],
    windAffected: false
  },
  autumn: {
    type: "leaf",
    colors: ["#FF6B35", "#D2691E", "#B8860B", "#CD853F", "#8B0000", "#DAA520"],
    count: 45,
    sizeRange: [6, 14],
    speedRange: [1.5, 4],
    windAffected: true
  },
  winter: {
    type: "snow",
    colors: ["#FFFFFF", "#F0F8FF", "#E6E6FA"],
    count: 100,
    sizeRange: [3, 8],
    speedRange: [1, 3],
    windAffected: true
  }
};
