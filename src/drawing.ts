import P5 from "p5";
import { Turtle, TurtleState } from "./Turtle";
import { SeasonTheme } from "./Season";

export function drawTree(
  p5: P5,
  dl: number,
  axiom: string,
  theme: SeasonTheme,
  hasLeaves: boolean = true
): string {
  const startDl = dl;
  const maxDl = 12;
  Turtle.p5 = p5;

  let axmTemp = "";
  const iterations = 11;
  const stateStack: TurtleState[] = [];
  const turtle = new Turtle();

  const translate: Record<string, string> = {
    "1": "21",
    "0": "1[-20]+20"
  };

  // Expand L-system only once
  if (axiom === "22220") {
    for (let k = 0; k < iterations; k++) {
      for (const ch of axiom) {
        axmTemp += translate[ch] || ch;
      }
      axiom = axmTemp;
      axmTemp = "";
    }
  }

  const mul = p5.map(startDl, 0, maxDl, 0, 3);

  // Draw the tree
  for (const ch of axiom) {
    switch (ch) {
      case "+":
        turtle.right(p5.random(-16, 16));
        break;

      case "-":
        turtle.left(p5.random(-16, 16));
        break;

      case "2":
        if (p5.random(0, 10) > 5) {
          turtle.pencolor(theme.branchColor);
          turtle.forward(dl, mul * 2.1);
        }
        break;

      case "1":
        if (p5.random(0, 10) > 5) {
          turtle.pencolor(theme.branchColor);
          turtle.forward(dl, mul * 2);
        }
        break;

      case "0":
        if (hasLeaves) {
          const savedSize = turtle.pensize();
          turtle.pensize(mul);

          // Pick a random leaf color from the season theme
          const leafColor = theme.leafColors[
            Math.floor(p5.random(0, theme.leafColors.length))
          ];
          turtle.pencolor(leafColor);

          const leafLen = dl - p5.map(startDl, 0, maxDl, 0, 2);
          turtle.forward(leafLen, mul, true);

          turtle.pensize(savedSize);
          turtle.pencolor(theme.branchColor);
        } else {
          // Winter - draw frost tips
          if (p5.random(0, 10) > 7) {
            const savedSize = turtle.pensize();
            turtle.pensize(mul * 0.5);
            turtle.pencolor(theme.leafColors[0]);
            turtle.forward(dl * 0.3, mul * 0.5);
            turtle.pensize(savedSize);
            turtle.pencolor(theme.branchColor);
          }
        }
        break;

      case "[":
        turtle.pensize(turtle.pensize() * 0.79);
        turtle.depth++;
        stateStack.push(turtle.saveState());
        break;

      case "]":
        const state = stateStack.pop();
        if (state) {
          turtle.restoreState(state);
        }
        break;
    }
  }

  return axiom;
}

// Draw background trees (silhouettes)
export function drawBackgroundTree(
  p5: P5,
  x: number,
  scale: number,
  color: string,
  seed: number
) {
  p5.push();
  p5.translate(x, 0);
  p5.scale(scale);

  p5.randomSeed(seed);
  Turtle.p5 = p5;

  const turtle = new Turtle();
  turtle.pencolor(color);

  let axiom = "220";
  let axmTemp = "";
  const iterations = 8;
  const stateStack: TurtleState[] = [];

  const translate: Record<string, string> = {
    "1": "21",
    "0": "1[-20]+20"
  };

  for (let k = 0; k < iterations; k++) {
    for (const ch of axiom) {
      axmTemp += translate[ch] || ch;
    }
    axiom = axmTemp;
    axmTemp = "";
  }

  const dl = 8;
  const mul = 1.5;

  for (const ch of axiom) {
    switch (ch) {
      case "+":
        turtle.right(p5.random(-20, 20));
        break;
      case "-":
        turtle.left(p5.random(-20, 20));
        break;
      case "2":
      case "1":
        if (p5.random(0, 10) > 4) {
          turtle.forward(dl, mul);
        }
        break;
      case "0":
        turtle.forward(dl * 0.5, mul * 0.5);
        break;
      case "[":
        turtle.pensize(turtle.pensize() * 0.8);
        stateStack.push(turtle.saveState());
        break;
      case "]":
        const state = stateStack.pop();
        if (state) turtle.restoreState(state);
        break;
    }
  }

  p5.pop();
}
