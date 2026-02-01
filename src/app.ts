import P5 from "p5";
import "p5/lib/addons/p5.dom";
import "./styles.scss";
import { drawTree, drawBackgroundTree } from "./drawing";
import { Turtle } from "./Turtle";
import { SeasonRenderer, SEASONS, SeasonType, TimeOfDay } from "./Season";
import { ParticleSystem, PARTICLE_CONFIGS } from "./Particles";

const WIDTH = 1000;
const HEIGHT = 700;

const sketch = (p5: P5) => {
  let seed = Math.random() * 1000;
  let dl = 0.1;
  let axiom = "22220";
  let frame = 0;

  // Current settings
  let currentSeason: SeasonType = "spring";
  let currentTime: TimeOfDay = "day";
  let windStrength = 0.5;
  let autoRotate = true;

  // Systems
  let seasonRenderer: SeasonRenderer;
  let particleSystem: ParticleSystem;

  // Background tree seeds
  const bgTreeSeeds = [42, 137, 256, 89, 314];

  p5.setup = () => {
    const canvas = p5.createCanvas(WIDTH, HEIGHT);
    canvas.parent("app");

    // Initialize systems
    seasonRenderer = new SeasonRenderer(p5, WIDTH, HEIGHT);
    particleSystem = new ParticleSystem(WIDTH, HEIGHT, PARTICLE_CONFIGS[currentSeason]);
    particleSystem.init(p5);

    // Create controls
    createControls(p5);

    p5.loop();
  };

  function createControls(p5: P5) {
    const controlsDiv = p5.select("#controls");
    if (!controlsDiv) return;

    // Season selector
    const seasonSelect = p5.createSelect();
    seasonSelect.parent("controls");
    seasonSelect.option("Spring", "spring");
    seasonSelect.option("Summer", "summer");
    seasonSelect.option("Autumn", "autumn");
    seasonSelect.option("Winter", "winter");
    seasonSelect.selected(currentSeason);
    seasonSelect.changed(() => {
      currentSeason = seasonSelect.value() as SeasonType;
      particleSystem.setConfig(PARTICLE_CONFIGS[currentSeason], p5);
      axiom = "22220"; // Reset tree
      dl = 0.1;
    });

    // Time of day selector
    const timeSelect = p5.createSelect();
    timeSelect.parent("controls");
    timeSelect.option("Day", "day");
    timeSelect.option("Sunset", "sunset");
    timeSelect.option("Night", "night");
    timeSelect.selected(currentTime);
    timeSelect.changed(() => {
      currentTime = timeSelect.value() as TimeOfDay;
    });

    // Wind slider
    const windLabel = p5.createSpan("Wind: ");
    windLabel.parent("controls");
    windLabel.class("control-label");

    const windSlider = p5.createSlider(0, 2, windStrength, 0.1);
    windSlider.parent("controls");
    windSlider.class("slider");
    windSlider.input(() => {
      windStrength = Number(windSlider.value());
    });

    // Auto-rotate checkbox
    const autoLabel = p5.createSpan(" Auto-cycle: ");
    autoLabel.parent("controls");
    autoLabel.class("control-label");

    const autoCheck = p5.createCheckbox("", autoRotate);
    autoCheck.parent("controls");
    autoCheck.changed(() => {
      autoRotate = (autoCheck as any).checked();
    });

    // New tree button
    const newTreeBtn = p5.createButton("New Tree");
    newTreeBtn.parent("controls");
    newTreeBtn.class("btn");
    newTreeBtn.mousePressed(() => {
      seed = Math.random() * 1000;
      axiom = "22220";
      dl = 0.1;
      p5.loop();
    });
  }

  p5.mouseClicked = () => {
    // Only respond to clicks on the canvas
    if (p5.mouseX >= 0 && p5.mouseX <= WIDTH && p5.mouseY >= 0 && p5.mouseY <= HEIGHT) {
      seed = Math.random() * 1000;
      axiom = "22220";
      dl = 0.1;
      p5.loop();
    }
  };

  p5.draw = () => {
    frame++;

    // Auto-rotate through seasons and times
    if (autoRotate) {
      if (frame % 600 === 0) {
        const times: TimeOfDay[] = ["day", "sunset", "night"];
        const currentTimeIndex = times.indexOf(currentTime);
        currentTime = times[(currentTimeIndex + 1) % times.length];

        // Change season at midnight
        if (currentTime === "day") {
          const seasons: SeasonType[] = ["spring", "summer", "autumn", "winter"];
          const currentSeasonIndex = seasons.indexOf(currentSeason);
          currentSeason = seasons[(currentSeasonIndex + 1) % seasons.length];
          particleSystem.setConfig(PARTICLE_CONFIGS[currentSeason], p5);
        }
      }
    }

    // Update wind
    Turtle.windStrength = windStrength;
    Turtle.windPhase = frame * 0.02;
    Turtle.time = frame;

    const theme = SEASONS[currentSeason];
    const hasLeaves = currentSeason !== "winter";

    // Draw background (sky, ground, grass)
    seasonRenderer.drawFullScene(theme, currentTime, frame, windStrength);

    // Draw background trees (silhouettes)
    p5.push();
    p5.translate(0, HEIGHT - 60);
    const bgAlpha = currentTime === "night" ? 40 : 80;
    bgTreeSeeds.forEach((treeSeed, i) => {
      const x = 100 + i * 200;
      const scale = 0.4 + Math.random() * 0.2;
      const color = `rgba(30, 40, 30, ${bgAlpha / 255})`;
      drawBackgroundTree(p5, x, scale, color, treeSeed);
    });
    p5.pop();

    // Draw main tree
    p5.push();
    p5.randomSeed(seed);
    p5.translate(WIDTH / 2, HEIGHT - 60);
    axiom = drawTree(p5, dl, axiom, theme, hasLeaves);
    p5.pop();

    // Update and draw particles
    particleSystem.update(p5, windStrength);
    particleSystem.draw(p5);

    // Grow tree
    if (dl < 11.3) {
      dl = p5.lerp(1, 12, dl / 12 + 0.002);
    }

    // Draw vignette
    drawVignette(p5);

    // Draw title
    drawTitle(p5);
  };

  function drawVignette(p5: P5) {
    const gradient = p5.drawingContext as CanvasRenderingContext2D;
    const radialGradient = gradient.createRadialGradient(
      WIDTH / 2, HEIGHT / 2, HEIGHT * 0.3,
      WIDTH / 2, HEIGHT / 2, HEIGHT * 0.9
    );
    radialGradient.addColorStop(0, "rgba(0,0,0,0)");
    radialGradient.addColorStop(1, "rgba(0,0,0,0.4)");
    gradient.fillStyle = radialGradient;
    gradient.fillRect(0, 0, WIDTH, HEIGHT);
  }

  function drawTitle(p5: P5) {
    const seasonNames: Record<SeasonType, string> = {
      spring: "Spring Blossoms",
      summer: "Summer Dreams",
      autumn: "Autumn Whispers",
      winter: "Winter Silence"
    };

    const timeEmoji: Record<TimeOfDay, string> = {
      day: "",
      sunset: "",
      night: ""
    };

    p5.push();
    p5.noStroke();

    // Title shadow
    p5.fill(0, 0, 0, 100);
    p5.textSize(28);
    p5.textFont("Georgia");
    p5.textAlign(p5.LEFT, p5.TOP);
    p5.text(seasonNames[currentSeason], 32, 22);

    // Title
    p5.fill(255, 255, 255, 220);
    p5.text(seasonNames[currentSeason], 30, 20);

    // Subtitle
    p5.textSize(14);
    p5.fill(255, 255, 255, 150);
    p5.text("Click anywhere for a new tree", 30, 55);

    p5.pop();
  }
};

new P5(sketch);
