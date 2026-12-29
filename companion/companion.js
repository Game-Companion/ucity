const $ = (id) => document.getElementById(id);
const city = { types: null, traffic: null, flags: null };
let view = "city";
let isMeasured = false; // the game measures traffic and problems month after month

const LEGENDS = {
  city: () => [
    ["Homes", COLOURS.homes], ["Shops", COLOURS.shops], ["Industry", COLOURS.industry], ["Services", COLOURS.service],
    ["Parks", COLOURS.park], ["Power", COLOURS.power], ["Air, sea", COLOURS.transport],
  ],
  traffic: () => LEVELS.map(({ id, name, colour }) => {
    const count = city.types.filter((type, i) => type & (ROAD | RAIL) && levelOf(city.traffic[i]).id === id).length;
    return [name, colour, count];
  }),
  problems: () => PROBLEMS.map(({ id, name }) => {
    const count = city.types.filter((type, i) => problemOf(type, city.flags[i])?.id === id).length;
    return [name, TROUBLE[id], count];
  }),
};

function showLegend(items) {
  $("legend").textContent = "";
  $("legend").append(...items.map(([name, colour, count]) => {
    const item = document.createElement("li"), mark = document.createElement("i");
    mark.style.background = colour;
    item.append(mark, count === undefined ? name : `${name} ${count}`);
    return item;
  }));
}

function redraw() {
  if (!city.types) return;
  if (view !== "city" && !isMeasured) {
    drawCity(city, "city");
    $("legend").textContent = "Shows after a month in the game.";
    return;
  }
  drawCity(city, view);
  showLegend(LEGENDS[view]());
}

/** Traffic and flags change bit by bit while the game computes a month: they are whole when the month ends. */
async function measure() {
  try {
    const [traffic, flags] = await game.read([TRAFFIC, FLAGS]);
    Object.assign(city, { traffic: [...traffic], flags: [...flags] });
    isMeasured = flags.some((flag) => flag !== 0);
    redraw();
  } catch (error) {
    console.log(`The city cannot be measured: ${error.message}`);
  }
}

game.watchMemory([HANDLER, TYPES], ([handler, types]) => {
  const screen = handler[0] + handler[1] * 256;
  if (screen === TITLE_SCREEN) document.body.classList.add("waiting");
  // The other screens borrow this memory: the last city stays shown.
  if (screen !== CITY_SCREEN) return;
  city.types = [...types];
  if (document.body.classList.contains("waiting")) {
    document.body.classList.remove("waiting");
    measure();
  }
  redraw();
}, { rate: 10 });

game.watchMemory([YEAR, MONTH], ([year, [month]]) => {
  $("date").textContent = `${MONTHS[month] ?? ""} ${decimal([...year])}`;
  measure();
}, { rate: 30 });

game.watchMemory([SIZE, PEOPLE, FUNDS], ([[size], people, funds]) => {
  $("size").textContent = SIZES[size] ?? "–";
  $("people").textContent = decimal([...people]).toLocaleString("en");
  $("funds").textContent = fundsOf([...funds]).toLocaleString("en");
  $("funds").classList.toggle("debt", fundsOf([...funds]) < 0);
});

function tell(text) {
  $("now").textContent = text;
  $("now").style.animation = "none";
  $("now").offsetWidth; // starts the animation again
  $("now").style.animation = "told 2.5s";
}

const buttons = [...document.querySelectorAll("[data-view]")];
function choose(button) {
  view = button.dataset.view;
  for (const one of buttons) one.setAttribute("aria-pressed", one === button);
  tell(view === "city" || isMeasured ? button.textContent : "After a month");
  redraw();
}
for (const button of buttons) button.addEventListener("click", () => choose(button));
$("next").addEventListener("click", () => {
  const index = buttons.findIndex((one) => one.dataset.view === view);
  choose(buttons[(index + 1) % buttons.length]);
});
game.on("pause", () => document.body.classList.add("asleep"));
game.on("resume", () => document.body.classList.remove("asleep"));
