// What the memory of uCity 1.3 means. The names in capitals between brackets are those of its source.

const SIDE = 64; // squares on each side of the city
const SQUARES = SIDE * SIDE;

const HANDLER = [0xc4e5, 2]; // what the game runs at each frame, one per screen [VBL_handler]
const TYPES = [0x11000, SQUARES]; // [CITY_MAP_TYPE], bank 3
const TRAFFIC = [0x12000, SQUARES]; // [CITY_MAP_TRAFFIC], bank 4
const FLAGS = [0x13000, SQUARES]; // [CITY_MAP_FLAGS], bank 5
const SIZE = [0xc42e, 1]; // [city_class]
const PEOPLE = [0xc42f, 5]; // [city_population]
const FUNDS = [0xc565, 5]; // [MoneyWRAM]
const YEAR = [0xc583, 2]; // [date_year]
const MONTH = [0xc585, 1]; // [date_month], January is 0

const CITY_SCREEN = 0x2137; // [RoomGameVBLHandler]
const TITLE_SCREEN = 0x3c78; // [RoomTitleVBLHandler]

const SIZES = ["Village", "Town", "City", "Metropolis", "Capital"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// By number of the game, from TYPE_FIELD to TYPE_RADIATION.
const KINDS = [
  "field", "forest", "water", "homes", "industry", "shops",
  "service", "service", "service", "park", "service", // police, fire, hospital, park, stadium
  "service", "service", "service", "service", "service", // school, high school, university, museum, library
  "transport", "transport", "dock", "power", "fire", "radiation", // airport, port
];
const OPEN = ["field", "forest", "water", "dock", "fire", "radiation"]; // nobody lives or works there

const KIND_BITS = 0x1f, ROAD = 0x80, RAIL = 0x40, LINE = 0x20;
const kindOf = (type) => KINDS[type & KIND_BITS];
const isBuilding = (type) => !OPEN.includes(kindOf(type));

const JAM = 42; // from here the game counts a road as jammed [TRAFFIC_MAX_LEVEL]

// The bit is 0 where it goes wrong. The first one wins: without electricity, nothing else matters.
const PROBLEMS = [
  { id: "dark", bit: 1, name: "No electricity" },
  { id: "unserved", bit: 2, name: "No services" },
  { id: "unschooled", bit: 4, name: "No schools" },
  { id: "polluted", bit: 8, name: "Too polluted" },
];
const problemOf = (type, flags) => (isBuilding(type) ? PROBLEMS.find(({ bit }) => !(flags & bit)) : undefined);

/** The number written with two decimal digits a byte, the lowest byte first. */
const decimal = (bytes) => bytes.reduceRight((sum, byte) => sum * 100 + (byte >> 4) * 10 + (byte & 15), 0);

/** The funds: a debt counts down from the largest number, 9999999999 is -1. */
function fundsOf(bytes) {
  const number = decimal(bytes);
  return number >= 5e9 ? number - 1e10 : number;
}
