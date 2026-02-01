import P5 from "p5";

export type SeasonType = "spring" | "summer" | "autumn" | "winter";
export type TimeOfDay = "day" | "sunset" | "night";

export interface SeasonTheme {
  name: SeasonType;
  skyColors: {
    day: [string, string, string];
    sunset: [string, string, string];
    night: [string, string, string];
  };
  groundColors: [string, string];
  grassColors: string[];
  branchColor: string;
  leafColors: string[];
  sunColor: string;
  moonColor: string;
}

export const SEASONS: Record<SeasonType, SeasonTheme> = {
  spring: {
    name: "spring",
    skyColors: {
      day: ["#87CEEB", "#B0E0E6", "#E6F3FF"],
      sunset: ["#FF7F50", "#FFB6C1", "#DDA0DD"],
      night: ["#191970", "#483D8B", "#2F2F4F"]
    },
    groundColors: ["#228B22", "#2E8B57"],
    grassColors: ["#32CD32", "#3CB371", "#2E8B57", "#228B22"],
    branchColor: "#4A3728",
    leafColors: ["#FFB7C5", "#FFC0CB", "#FF69B4", "#FFE4E1", "#98FB98"],
    sunColor: "#FFD700",
    moonColor: "#F5F5DC"
  },
  summer: {
    name: "summer",
    skyColors: {
      day: ["#1E90FF", "#87CEEB", "#E0F7FA"],
      sunset: ["#FF4500", "#FF8C00", "#FFD700"],
      night: ["#0D1B2A", "#1B263B", "#2D3A4A"]
    },
    groundColors: ["#228B22", "#006400"],
    grassColors: ["#32CD32", "#00FF00", "#7CFC00", "#228B22"],
    branchColor: "#3D2914",
    leafColors: ["#228B22", "#32CD32", "#00FF00", "#2E8B57", "#3CB371"],
    sunColor: "#FFD700",
    moonColor: "#FFFACD"
  },
  autumn: {
    name: "autumn",
    skyColors: {
      day: ["#87CEEB", "#B0C4DE", "#F5DEB3"],
      sunset: ["#8B0000", "#FF4500", "#FFD700"],
      night: ["#1A1A2E", "#16213E", "#0F3460"]
    },
    groundColors: ["#8B4513", "#A0522D"],
    grassColors: ["#DAA520", "#B8860B", "#8B7355", "#6B4423"],
    branchColor: "#2F1810",
    leafColors: ["#FF6347", "#FF4500", "#DC143C", "#FFD700", "#DAA520", "#B8860B"],
    sunColor: "#FFA500",
    moonColor: "#FFE4B5"
  },
  winter: {
    name: "winter",
    skyColors: {
      day: ["#B0C4DE", "#E6E6FA", "#F5F5F5"],
      sunset: ["#708090", "#C0C0C0", "#FFE4E1"],
      night: ["#0A0A23", "#1A1A3A", "#2A2A4A"]
    },
    groundColors: ["#FFFAFA", "#F0F8FF"],
    grassColors: ["#DCDCDC", "#D3D3D3", "#C0C0C0", "#A9A9A9"],
    branchColor: "#2F4F4F",
    leafColors: ["#F0F8FF", "#E6E6FA", "#B0C4DE"], // Frost/ice on branches
    sunColor: "#FFFACD",
    moonColor: "#F0FFFF"
  }
};

export class SeasonRenderer {
  p5: P5;
  width: number;
  height: number;
  stars: { x: number; y: number; size: number; twinkle: number }[] = [];
  clouds: { x: number; y: number; size: number; speed: number }[] = [];
  hills: { points: number[]; color: string }[] = [];

  constructor(p5: P5, width: number, height: number) {
    this.p5 = p5;
    this.width = width;
    this.height = height;
    this.generateStars();
    this.generateClouds();
    this.generateHills();
  }

  generateStars() {
    this.stars = [];
    for (let i = 0; i < 150; i++) {
      this.stars.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height * 0.6,
        size: Math.random() * 2 + 0.5,
        twinkle: Math.random() * Math.PI * 2
      });
    }
  }

  generateClouds() {
    this.clouds = [];
    for (let i = 0; i < 8; i++) {
      this.clouds.push({
        x: Math.random() * this.width,
        y: Math.random() * 200 + 50,
        size: Math.random() * 80 + 40,
        speed: Math.random() * 0.3 + 0.1
      });
    }
  }

  generateHills() {
    this.hills = [];
    // Background hills (darker, further)
    const bgHill: number[] = [];
    for (let x = 0; x <= this.width; x += 20) {
      const y = this.height - 150 + Math.sin(x * 0.008) * 40 + Math.sin(x * 0.015) * 20;
      bgHill.push(y);
    }
    this.hills.push({ points: bgHill, color: "rgba(60, 80, 60, 0.5)" });

    // Foreground hills (lighter, closer)
    const fgHill: number[] = [];
    for (let x = 0; x <= this.width; x += 20) {
      const y = this.height - 80 + Math.sin(x * 0.01 + 2) * 30 + Math.sin(x * 0.02) * 15;
      fgHill.push(y);
    }
    this.hills.push({ points: fgHill, color: "rgba(80, 100, 80, 0.4)" });
  }

  drawSky(theme: SeasonTheme, time: TimeOfDay, frame: number) {
    const p5 = this.p5;
    const colors = theme.skyColors[time];

    // Gradient sky
    for (let y = 0; y < this.height; y++) {
      const t = y / this.height;
      let c: P5.Color;

      if (t < 0.5) {
        c = p5.lerpColor(p5.color(colors[0]), p5.color(colors[1]), t * 2);
      } else {
        c = p5.lerpColor(p5.color(colors[1]), p5.color(colors[2]), (t - 0.5) * 2);
      }
      p5.stroke(c);
      p5.line(0, y, this.width, y);
    }

    // Stars (only at night)
    if (time === "night") {
      this.drawStars(frame);
    }

    // Sun or Moon
    if (time === "day") {
      this.drawSun(theme.sunColor, 750, 100, frame);
    } else if (time === "sunset") {
      this.drawSun(theme.sunColor, 150, 200, frame);
    } else {
      this.drawMoon(theme.moonColor, 700, 120, frame);
    }

    // Clouds (not at night)
    if (time !== "night") {
      this.drawClouds(frame, time === "sunset");
    }
  }

  drawStars(frame: number) {
    const p5 = this.p5;
    for (const star of this.stars) {
      const twinkle = Math.sin(frame * 0.05 + star.twinkle) * 0.5 + 0.5;
      const alpha = 100 + twinkle * 155;
      p5.noStroke();
      p5.fill(255, 255, 255, alpha);
      p5.ellipse(star.x, star.y, star.size * (0.8 + twinkle * 0.4));
    }
  }

  drawSun(color: string, x: number, y: number, frame: number) {
    const p5 = this.p5;

    // Glow layers
    for (let i = 5; i > 0; i--) {
      const c = p5.color(color);
      c.setAlpha(30 / i);
      p5.noStroke();
      p5.fill(c);
      p5.ellipse(x, y, 80 + i * 30);
    }

    // Sun core
    p5.fill(color);
    p5.noStroke();
    p5.ellipse(x, y, 80);

    // Inner glow
    const innerGlow = p5.color(255, 255, 255, 100);
    p5.fill(innerGlow);
    p5.ellipse(x - 10, y - 10, 30);

    // Rays
    p5.stroke(color);
    p5.strokeWeight(2);
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2 + frame * 0.01;
      const innerR = 50;
      const outerR = 70 + Math.sin(frame * 0.1 + i) * 10;
      p5.line(
        x + Math.cos(angle) * innerR,
        y + Math.sin(angle) * innerR,
        x + Math.cos(angle) * outerR,
        y + Math.sin(angle) * outerR
      );
    }
  }

  drawMoon(color: string, x: number, y: number, frame: number) {
    const p5 = this.p5;

    // Glow
    for (let i = 4; i > 0; i--) {
      const c = p5.color(color);
      c.setAlpha(20 / i);
      p5.noStroke();
      p5.fill(c);
      p5.ellipse(x, y, 70 + i * 25);
    }

    // Moon
    p5.fill(color);
    p5.noStroke();
    p5.ellipse(x, y, 60);

    // Craters
    p5.fill(p5.red(p5.color(color)) - 20, p5.green(p5.color(color)) - 20, p5.blue(p5.color(color)) - 10, 80);
    p5.ellipse(x - 10, y - 5, 15, 12);
    p5.ellipse(x + 12, y + 10, 10, 8);
    p5.ellipse(x - 5, y + 15, 8, 6);
  }

  drawClouds(frame: number, sunset: boolean) {
    const p5 = this.p5;

    for (const cloud of this.clouds) {
      // Move clouds
      cloud.x += cloud.speed;
      if (cloud.x > this.width + 100) cloud.x = -100;

      const baseColor = sunset ? p5.color(255, 180, 150, 180) : p5.color(255, 255, 255, 200);

      p5.noStroke();
      p5.fill(baseColor);

      // Draw fluffy cloud
      const cx = cloud.x;
      const cy = cloud.y;
      const s = cloud.size;

      p5.ellipse(cx, cy, s * 1.2, s * 0.6);
      p5.ellipse(cx - s * 0.4, cy + s * 0.1, s * 0.8, s * 0.5);
      p5.ellipse(cx + s * 0.4, cy + s * 0.05, s * 0.9, s * 0.55);
      p5.ellipse(cx - s * 0.2, cy - s * 0.15, s * 0.6, s * 0.4);
      p5.ellipse(cx + s * 0.2, cy - s * 0.1, s * 0.7, s * 0.45);
    }
  }

  drawGround(theme: SeasonTheme, time: TimeOfDay) {
    const p5 = this.p5;

    // Draw distant hills
    for (const hill of this.hills) {
      p5.fill(hill.color);
      p5.noStroke();
      p5.beginShape();
      p5.vertex(0, this.height);
      hill.points.forEach((y, i) => {
        p5.vertex(i * 20, y);
      });
      p5.vertex(this.width, this.height);
      p5.endShape(p5.CLOSE);
    }

    // Main ground
    const groundY = this.height - 60;
    for (let y = groundY; y < this.height; y++) {
      const t = (y - groundY) / (this.height - groundY);
      const c = p5.lerpColor(p5.color(theme.groundColors[0]), p5.color(theme.groundColors[1]), t);
      p5.stroke(c);
      p5.line(0, y, this.width, y);
    }
  }

  drawGrass(theme: SeasonTheme, frame: number, windStrength: number) {
    const p5 = this.p5;
    const groundY = this.height - 60;

    p5.strokeWeight(2);
    p5.strokeCap(p5.ROUND);

    // Draw grass blades
    for (let x = 0; x < this.width; x += 8) {
      const grassColor = theme.grassColors[Math.floor(Math.random() * theme.grassColors.length)];
      p5.stroke(grassColor);

      const height = 15 + Math.random() * 25;
      const sway = Math.sin(frame * 0.03 + x * 0.05) * windStrength * 8;

      p5.noFill();
      p5.beginShape();
      p5.vertex(x, groundY);
      p5.quadraticVertex(
        x + sway * 0.5,
        groundY - height * 0.5,
        x + sway,
        groundY - height
      );
      p5.endShape();
    }
  }

  drawFullScene(theme: SeasonTheme, time: TimeOfDay, frame: number, windStrength: number) {
    this.drawSky(theme, time, frame);
    this.drawGround(theme, time);
    this.drawGrass(theme, frame, windStrength);
  }
}
