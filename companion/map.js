// Draws the city from above, 8 points a square.

const POINTS = 8;
const COLOURS = {
  field: "#e9e4cf", forest: "#7fa877", water: "#8cc3dd", dock: "#8cc3dd",
  homes: "#d9503f", shops: "#2f62c4", industry: "#e5a91f", service: "#8a4fb0", park: "#3f9b4d",
  transport: "#1f8a8a", power: "#2d3142", fire: "#ff6a00", radiation: "#c6e800",
  road: "#6d7178", rail: "#8a5a3a", line: "#4a4d57",
};
const QUIET = "#cfcbbd"; // a building that is not the subject of the view
const LEVELS = [
  { id: "light", name: "Light", colour: "#7c8790" },
  { id: "busy", name: "Busy", colour: "#e0a100" },
  { id: "jammed", name: "Jammed", colour: "#c8102e" },
];
const TROUBLE = { dark: "#22242e", unserved: "#1f6fd0", unschooled: "#8a4fb0", polluted: "#b0561c" };

const canvas = document.getElementById("map");
const pen = canvas.getContext("2d");
canvas.width = canvas.height = SIDE * POINTS;

const levelOf = (traffic) => LEVELS[traffic >= JAM ? 2 : traffic >= JAM / 2 ? 1 : 0];

/** Whether the square on each side goes on in the same way: up, right, down, left. */
function around(types, i, isSame) {
  const x = i % SIDE;
  return [
    i >= SIDE && isSame(types[i - SIDE]), x < SIDE - 1 && isSame(types[i + 1]),
    i < SQUARES - SIDE && isSame(types[i + SIDE]), x > 0 && isSame(types[i - 1]),
  ];
}

/** A way through a square, joined to the squares that have one too. */
function way(types, i, bit, width, colour) {
  const x = (i % SIDE) * POINTS, y = Math.floor(i / SIDE) * POINTS, edge = (POINTS - width) / 2;
  const [up, right, down, left] = around(types, i, (type) => type & bit);
  pen.fillStyle = colour;
  pen.fillRect(x + edge, y + edge, width, width);
  if (up) pen.fillRect(x + edge, y, width, edge);
  if (down) pen.fillRect(x + edge, y + POINTS - edge, width, edge);
  if (left) pen.fillRect(x, y + edge, edge, width);
  if (right) pen.fillRect(x + POINTS - edge, y + edge, edge, width);
}

/** A block of one kind, with a light line where it ends. */
function block(types, i, colour) {
  const x = (i % SIDE) * POINTS, y = Math.floor(i / SIDE) * POINTS;
  const [up, right, down, left] = around(types, i, (type) => (type & KIND_BITS) === (types[i] & KIND_BITS));
  pen.fillStyle = colour;
  pen.fillRect(x, y, POINTS, POINTS);
  pen.fillStyle = COLOURS.field;
  if (!up) pen.fillRect(x, y, POINTS, 1);
  if (!down) pen.fillRect(x, y + POINTS - 1, POINTS, 1);
  if (!left) pen.fillRect(x, y, 1, POINTS);
  if (!right) pen.fillRect(x + POINTS - 1, y, 1, POINTS);
}

/** What each view does with a building and with a road or a rail. `ways` null: their usual colours. */
const VIEWS = {
  city: { building: (city, i) => COLOURS[kindOf(city.types[i])], ways: null },
  traffic: { building: () => QUIET, ways: (city, i) => levelOf(city.traffic[i]).colour },
  problems: {
    building: (city, i) => {
      const problem = problemOf(city.types[i], city.flags[i]);
      return problem ? TROUBLE[problem.id] : QUIET;
    },
    ways: () => QUIET,
  },
};

function drawCity(city, view) {
  const { building, ways } = VIEWS[view];
  city.types.forEach((type, i) => {
    const kind = kindOf(type);
    if (isBuilding(type)) {
      block(city.types, i, building(city, i));
    } else {
      pen.fillStyle = COLOURS[kind];
      pen.fillRect((i % SIDE) * POINTS, Math.floor(i / SIDE) * POINTS, POINTS, POINTS);
    }
    if (type & LINE && view !== "traffic") way(city.types, i, LINE, 2, COLOURS.line);
    if (type & RAIL) way(city.types, i, RAIL, 4, ways ? ways(city, i) : COLOURS.rail);
    if (type & ROAD) way(city.types, i, ROAD, 6, ways ? ways(city, i) : COLOURS.road);
  });
}
