import type { ChildLesson } from "./lessons";

export type Semester = "fall" | "spring";

export type InteractiveStep =
  | {
      type: "welcome";
      badge: string;
      word: string;
      hint: string;
      say: string;
      emojis: string[];
    }
  | {
      type: "count";
      num: number;
      word: string;
      emoji: string;
      color: string;
      intro: string;
      outro: string;
    }
  | {
      type: "spotlight";
      badge: string;
      word: string;
      subtitle: string;
      hint: string;
      say: string;
      cards: Array<{ icon: string; label: string; speak: string; tapSpeak?: string; color: string }>;
    }
  | {
      type: "quiz";
      starIndex: 1 | 2 | 3;
      badge: string;
      word: string;
      prompt: string;
      correct: string;
      choices: string[];
      emojis: string[];
      winSay: string;
    }
  | {
      type: "trace";
      badge: string;
      word: string;
      hint: string;
      letter: string;
      say: string;
      winSay: string;
    }
  | {
      type: "hunt";
      badge: string;
      word: string;
      hint: string;
      letter: string;
      count: number;
      say: string;
      winSay: string;
    }
  | {
      type: "finale";
      badge: string;
      word: string;
      hint: string;
      say: string;
    };

export type ScheduledDayMeta = {
  dayNumber: number; // 1..180
  semester: Semester;
  semesterDay: number; // 1..90
  weekNumber: number; // 1..36
  date: string; // YYYY-MM-DD
  theme: string;
  lessons: Array<{
    id: string;
    subject: string;
    title: string;
    minutes: number;
    summary: string;
    notes: string;
  }>;
};

export const DEFAULT_SCHOOL_START_DATE = "2027-09-01";
export const SCHOOL_YEAR_START = DEFAULT_SCHOOL_START_DATE;
export const TOTAL_SCHOOL_DAYS = 180;
export const FALL_DAYS = 90;

/** Returns standard US/winter/spring break dates for a school year starting on startIso. */
function buildBreaksForYear(startIso: string): Set<string> {
  const startYear = Number(startIso.slice(0, 4)) || 2027;
  const nextYear = startYear + 1;
  const breaks = new Set<string>();

  // 4th Thursday & Friday of November (Thanksgiving Break)
  const nov1 = new Date(Date.UTC(startYear, 10, 1, 12));
  const firstThuOffset = (4 - nov1.getUTCDay() + 7) % 7;
  const fourthThuDay = 1 + firstThuOffset + 21;
  breaks.add(`${startYear}-11-${String(fourthThuDay).padStart(2, "0")}`);
  breaks.add(`${startYear}-11-${String(fourthThuDay + 1).padStart(2, "0")}`);

  // Winter Break: Dec 20 through Jan 1
  for (let d = 20; d <= 31; d++) {
    breaks.add(`${startYear}-12-${String(d).padStart(2, "0")}`);
  }
  breaks.add(`${nextYear}-01-01`);

  // Spring Break: 3rd Monday-Friday of March in the following calendar year
  const mar1 = new Date(Date.UTC(nextYear, 2, 1, 12));
  const firstMonOffset = (1 - mar1.getUTCDay() + 7) % 7;
  const thirdMonDay = 1 + firstMonOffset + 14;
  for (let i = 0; i < 5; i++) {
    breaks.add(`${nextYear}-03-${String(thirdMonDay + i).padStart(2, "0")}`);
  }

  return breaks;
}

function toIso(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function generateSchoolDates(startIso: string, count: number): string[] {
  const validStart = /^\d{4}-\d{2}-\d{2}$/.test(startIso) ? startIso : DEFAULT_SCHOOL_START_DATE;
  const breaks = buildBreaksForYear(validStart);
  const dates: string[] = [];
  const cur = new Date(`${validStart}T12:00:00Z`);
  while (dates.length < count) {
    const dow = cur.getUTCDay();
    const iso = toIso(cur);
    if (dow !== 0 && dow !== 6 && !breaks.has(iso)) {
      dates.push(iso);
    }
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  return dates;
}

// ---------------------------------------------------------------------------
// 1. ENGLISH (Reading & Writing) — 180 Daily Lessons
// ---------------------------------------------------------------------------
const ENGLISH_LETTERS: Array<{
  letter: string;
  sound: string;
  words: Array<{ word: string; emoji: string }>;
}> = [
  { letter: "A", sound: "ah", words: [{ word: "Apple", emoji: "🍎" }, { word: "Ant", emoji: "🐜" }, { word: "Alligator", emoji: "🐊" }] },
  { letter: "B", sound: "buh", words: [{ word: "Ball", emoji: "⚽" }, { word: "Bear", emoji: "🐻" }, { word: "Banana", emoji: "🍌" }] },
  { letter: "C", sound: "kuh", words: [{ word: "Cat", emoji: "🐱" }, { word: "Car", emoji: "🚗" }, { word: "Cupcake", emoji: "🧁" }] },
  { letter: "D", sound: "duh", words: [{ word: "Duck", emoji: "🦆" }, { word: "Drum", emoji: "🥁" }, { word: "Dolphin", emoji: "🐬" }] },
  { letter: "E", sound: "eh", words: [{ word: "Elephant", emoji: "🐘" }, { word: "Egg", emoji: "🥚" }, { word: "Envelope", emoji: "✉️" }] },
  { letter: "F", sound: "fff", words: [{ word: "Fish", emoji: "🐟" }, { word: "Flower", emoji: "🌸" }, { word: "Frog", emoji: "🐸" }] },
  { letter: "G", sound: "guh", words: [{ word: "Grapes", emoji: "🍇" }, { word: "Giraffe", emoji: "🦒" }, { word: "Gift", emoji: "🎁" }] },
  { letter: "H", sound: "huh", words: [{ word: "Hat", emoji: "👒" }, { word: "Heart", emoji: "❤️" }, { word: "Horse", emoji: "🐴" }] },
  { letter: "I", sound: "ih", words: [{ word: "Igloo", emoji: "🧊" }, { word: "Insect", emoji: "🐞" }, { word: "Island", emoji: "🏝️" }] },
  { letter: "J", sound: "juh", words: [{ word: "Juice", emoji: "🧃" }, { word: "Jellyfish", emoji: "🪼" }, { word: "Jacket", emoji: "🧥" }] },
  { letter: "K", sound: "kuh", words: [{ word: "Kite", emoji: "🪁" }, { word: "Key", emoji: "🔑" }, { word: "Koala", emoji: "🐨" }] },
  { letter: "L", sound: "lll", words: [{ word: "Lion", emoji: "🦁" }, { word: "Leaf", emoji: "🍃" }, { word: "Lamp", emoji: "💡" }] },
  { letter: "M", sound: "mmm", words: [{ word: "Moon", emoji: "🌙" }, { word: "Monkey", emoji: "🐒" }, { word: "Milk", emoji: "🥛" }] },
  { letter: "N", sound: "nnn", words: [{ word: "Nest", emoji: "🪺" }, { word: "Nut", emoji: "🥜" }, { word: "Notebook", emoji: "📓" }] },
  { letter: "O", sound: "aw", words: [{ word: "Octopus", emoji: "🐙" }, { word: "Orange", emoji: "🍊" }, { word: "Owl", emoji: "🦉" }] },
  { letter: "P", sound: "puh", words: [{ word: "Penguin", emoji: "🐧" }, { word: "Pencil", emoji: "✏️" }, { word: "Pear", emoji: "🍐" }] },
  { letter: "Q", sound: "kwuh", words: [{ word: "Queen", emoji: "👑" }, { word: "Quilt", emoji: "🧶" }, { word: "Quail", emoji: "🐦" }] },
  { letter: "R", sound: "rrr", words: [{ word: "Rainbow", emoji: "🌈" }, { word: "Rabbit", emoji: "🐰" }, { word: "Rocket", emoji: "🚀" }] },
  { letter: "S", sound: "sss", words: [{ word: "Sun", emoji: "☀️" }, { word: "Star", emoji: "⭐" }, { word: "Strawberry", emoji: "🍓" }] },
  { letter: "T", sound: "tuh", words: [{ word: "Tree", emoji: "🌳" }, { word: "Turtle", emoji: "🐢" }, { word: "Train", emoji: "🚂" }] },
  { letter: "U", sound: "uh", words: [{ word: "Umbrella", emoji: "☂️" }, { word: "Up", emoji: "⬆️" }, { word: "Unicorn", emoji: "🦄" }] },
  { letter: "V", sound: "vvv", words: [{ word: "Violin", emoji: "🎻" }, { word: "Van", emoji: "🚐" }, { word: "Volcano", emoji: "🌋" }] },
  { letter: "W", sound: "wuh", words: [{ word: "Whale", emoji: "🐳" }, { word: "Watermelon", emoji: "🍉" }, { word: "Watch", emoji: "⌚" }] },
  { letter: "X", sound: "ks", words: [{ word: "Xylophone", emoji: "🎼" }, { word: "Box", emoji: "📦" }, { word: "Fox", emoji: "🦊" }] },
  { letter: "Y", sound: "yuh", words: [{ word: "Yarn", emoji: "🧶" }, { word: "Yo-yo", emoji: "🪀" }, { word: "Yellow", emoji: "💛" }] },
  { letter: "Z", sound: "zzz", words: [{ word: "Zebra", emoji: "🦓" }, { word: "Zipper", emoji: "🤐" }, { word: "Zoo", emoji: "🦁" }] },
];

const SPRING_ENGLISH_UNITS: Array<{
  unit: string;
  topics: Array<{ title: string; focus: string; words: Array<{ word: string; emoji: string }> }>;
}> = [
  {
    unit: "Short A Word Families",
    topics: [
      { title: "The -at Family", focus: "-at", words: [{ word: "Cat", emoji: "🐱" }, { word: "Hat", emoji: "👒" }, { word: "Bat", emoji: "🦇" }] },
      { title: "The -an Family", focus: "-an", words: [{ word: "Fan", emoji: "🪭" }, { word: "Van", emoji: "🚐" }, { word: "Pan", emoji: "🍳" }] },
      { title: "The -ap Family", focus: "-ap", words: [{ word: "Map", emoji: "🗺️" }, { word: "Cap", emoji: "🧢" }, { word: "Nap", emoji: "😴" }] },
      { title: "The -am Family", focus: "-am", words: [{ word: "Jam", emoji: "🍓" }, { word: "Ram", emoji: "🐏" }, { word: "Clam", emoji: "🐚" }] },
      { title: "Short A Story & Review", focus: "Short A", words: [{ word: "Cat", emoji: "🐱" }, { word: "Map", emoji: "🗺️" }, { word: "Jam", emoji: "🍓" }] },
    ],
  },
  {
    unit: "Short E & Short I Families",
    topics: [
      { title: "The -en Family", focus: "-en", words: [{ word: "Hen", emoji: "🐔" }, { word: "Pen", emoji: "🖊️" }, { word: "Ten", emoji: "🔟" }] },
      { title: "The -et Family", focus: "-et", words: [{ word: "Net", emoji: "🥅" }, { word: "Jet", emoji: "✈️" }, { word: "Pet", emoji: "🐶" }] },
      { title: "The -ig Family", focus: "-ig", words: [{ word: "Big", emoji: "🐘" }, { word: "Dig", emoji: "🪏" }, { word: "Fig", emoji: "🍈" }] },
      { title: "The -in Family", focus: "-in", words: [{ word: "Pin", emoji: "📌" }, { word: "Fin", emoji: "🐟" }, { word: "Win", emoji: "🏆" }] },
      { title: "Short E & I Story Review", focus: "Short E/I", words: [{ word: "Hen", emoji: "🐔" }, { word: "Jet", emoji: "✈️" }, { word: "Fig", emoji: "🍈" }] },
    ],
  },
  {
    unit: "Short O & Short U Families",
    topics: [
      { title: "The -op Family", focus: "-op", words: [{ word: "Mop", emoji: "🧹" }, { word: "Top", emoji: "🪀" }, { word: "Hop", emoji: "🐰" }] },
      { title: "The -ot Family", focus: "-ot", words: [{ word: "Pot", emoji: "🍲" }, { word: "Hot", emoji: "🔥" }, { word: "Dot", emoji: "🔴" }] },
      { title: "The -ug Family", focus: "-ug", words: [{ word: "Bug", emoji: "🐞" }, { word: "Mug", emoji: "☕" }, { word: "Hug", emoji: "🤗" }] },
      { title: "The -un Family", focus: "-un", words: [{ word: "Sun", emoji: "☀️" }, { word: "Run", emoji: "🏃" }, { word: "Bun", emoji: "🥯" }] },
      { title: "Short O & U Blending Party", focus: "Short O/U", words: [{ word: "Sun", emoji: "☀️" }, { word: "Bug", emoji: "🐞" }, { word: "Hop", emoji: "🐰" }] },
    ],
  },
  {
    unit: "Digraphs & Blends",
    topics: [
      { title: "The SH Sound", focus: "sh", words: [{ word: "Ship", emoji: "🚢" }, { word: "Shell", emoji: "🐚" }, { word: "Fish", emoji: "🐟" }] },
      { title: "The CH Sound", focus: "ch", words: [{ word: "Chair", emoji: "🪑" }, { word: "Cheese", emoji: "🧀" }, { word: "Chick", emoji: "🐥" }] },
      { title: "The TH Sound", focus: "th", words: [{ word: "Thumb", emoji: "👍" }, { word: "Three", emoji: "3️⃣" }, { word: "Think", emoji: "💭" }] },
      { title: "The WH Sound", focus: "wh", words: [{ word: "Whale", emoji: "🐳" }, { word: "Wheel", emoji: "🛞" }, { word: "Whistle", emoji: "🪈" }] },
      { title: "Digraphs Treasure Hunt", focus: "sh/ch/th", words: [{ word: "Ship", emoji: "🚢" }, { word: "Chick", emoji: "🐥" }, { word: "Whale", emoji: "🐳" }] },
    ],
  },
  {
    unit: "Sight Words & Sentences",
    topics: [
      { title: "Sight Words: I, see, the", focus: "I see", words: [{ word: "I see a sun", emoji: "☀️" }, { word: "I see a cat", emoji: "🐱" }, { word: "I see a star", emoji: "⭐" }] },
      { title: "Sight Words: like, to, play", focus: "like to", words: [{ word: "Play", emoji: "⚽" }, { word: "Read", emoji: "📖" }, { word: "Draw", emoji: "🎨" }] },
      { title: "Sight Words: we, can, go", focus: "we can", words: [{ word: "Go", emoji: "🚗" }, { word: "Help", emoji: "🤝" }, { word: "Share", emoji: "🎁" }] },
      { title: "Building Full Sentences", focus: "Sentences", words: [{ word: "Capital Letter", emoji: "🔠" }, { word: "Finger Spaces", emoji: "👆" }, { word: "Period", emoji: "⚫" }] },
      { title: "Reading Our First Mini-Book", focus: "Mini-Book", words: [{ word: "Title", emoji: "📕" }, { word: "Pictures", emoji: "🖼️" }, { word: "The End", emoji: "🎉" }] },
    ],
  },
  {
    unit: "Storytelling & Reading Fluency",
    topics: [
      { title: "Beginning, Middle & End", focus: "Story", words: [{ word: "First", emoji: "1️⃣" }, { word: "Next", emoji: "2️⃣" }, { word: "Last", emoji: "3️⃣" }] },
      { title: "Characters & Setting", focus: "Who/Where", words: [{ word: "Who?", emoji: "👧" }, { word: "Where?", emoji: "🏡" }, { word: "When?", emoji: "🌤️" }] },
      { title: "Rhyming Poems & Songs", focus: "Rhymes", words: [{ word: "Star & Car", emoji: "⭐" }, { word: "Bee & Tree", emoji: "🐝" }, { word: "Moon & Spoon", emoji: "🌙" }] },
      { title: "Writing About My Family", focus: "Writing", words: [{ word: "Mama", emoji: "💐" }, { word: "Baba", emoji: "🌟" }, { word: "Home", emoji: "🏡" }] },
      { title: "Kindergarten Reader Celebration", focus: "Graduate!", words: [{ word: "Phonics", emoji: "🔤" }, { word: "Stories", emoji: "📚" }, { word: "Gold Star", emoji: "🏆" }] },
    ],
  },
];

function getEnglishLesson(dayNum: number) {
  if (dayNum <= 78) {
    // Days 1-78: All 26 letters (3 days per letter: Meet, Phonics & Words, Trace & Game)
    const letterIdx = Math.floor((dayNum - 1) / 3);
    const phase = (dayNum - 1) % 3;
    const item = ENGLISH_LETTERS[letterIdx];
    const phaseTitles = [
      `Meet Letter ${item.letter}: The "${item.sound}" Sound`,
      `Letter ${item.letter} Word Builders (${item.words.map((w) => w.word).join(", ")})`,
      `Write & Play with Letter ${item.letter}`,
    ];
    return {
      title: `English: ${phaseTitles[phase]}`,
      summary: `Letter ${item.letter} ("${item.sound}")`,
      notes: `Focus letter: ${item.letter} (sound: "${item.sound}"). Words: ${item.words.map((w) => `${w.emoji} ${w.word}`).join(", ")}. Practice tracing uppercase ${item.letter} and lowercase ${item.letter.toLowerCase()} together.`,
      letter: item.letter,
      sound: item.sound,
      words: item.words,
    };
  }
  if (dayNum <= 90) {
    // Days 79-90: Fall Alphabet Mastery, Vowels, Rhyming & Syllables
    const reviews = [
      { title: "Alphabet Song Review (A–M)", badge: "A–M", words: [{ word: "Apple", emoji: "🍎" }, { word: "Bear", emoji: "🐻" }, { word: "Moon", emoji: "🌙" }] },
      { title: "Alphabet Song Review (N–Z)", badge: "N–Z", words: [{ word: "Nest", emoji: "🪺" }, { word: "Sun", emoji: "☀️" }, { word: "Zebra", emoji: "🦓" }] },
      { title: "Meet the 5 Vowels (A, E, I, O, U)", badge: "AEIOU", words: [{ word: "Apple", emoji: "🍎" }, { word: "Egg", emoji: "🥚" }, { word: "Umbrella", emoji: "☂️" }] },
      { title: "Clapping Syllables in Words", badge: "Clap!", words: [{ word: "Sun (1)", emoji: "☀️" }, { word: "Ap-ple (2)", emoji: "🍎" }, { word: "But-ter-fly (3)", emoji: "🦋" }] },
      { title: "Fun Rhyming Pairs", badge: "Rhyme", words: [{ word: "Cat & Hat", emoji: "🐱" }, { word: "Bee & Tree", emoji: "🐝" }, { word: "Star & Car", emoji: "⭐" }] },
      { title: "Listening for Beginning Sounds", badge: "Start", words: [{ word: "Fish (F)", emoji: "🐟" }, { word: "Lion (L)", emoji: "🦁" }, { word: "Moon (M)", emoji: "🌙" }] },
    ];
    const r = reviews[(dayNum - 79) % reviews.length];
    return {
      title: `English: ${r.title}`,
      summary: r.badge,
      notes: `Fall Semester review — ${r.title}. Practice aloud with examples: ${r.words.map((w) => `${w.emoji} ${w.word}`).join(", ")}.`,
      letter: r.badge,
      sound: r.title,
      words: r.words,
    };
  }

  // Spring Semester (Days 91-180): 90 days across 6 rich units (15 days per unit, 3 days per topic)
  const springIdx = dayNum - 91; // 0..89
  const unitIdx = Math.min(SPRING_ENGLISH_UNITS.length - 1, Math.floor(springIdx / 15));
  const withinUnit = springIdx % 15;
  const topicIdx = Math.floor(withinUnit / 3);
  const stepIdx = withinUnit % 3;
  const unit = SPRING_ENGLISH_UNITS[unitIdx];
  const topic = unit.topics[topicIdx];
  const stepSuffix = ["Explore", "Practice & Blend", "Read & Play"][stepIdx];
  return {
    title: `English: ${topic.title} (${stepSuffix})`,
    summary: `${unit.unit} · ${topic.focus}`,
    notes: `${unit.unit}: ${topic.title} — ${stepSuffix}. Practice reading and sounding out: ${topic.words.map((w) => `${w.emoji} ${w.word}`).join(", ")}.`,
    letter: topic.focus,
    sound: topic.title,
    words: topic.words,
  };
}

// ---------------------------------------------------------------------------
// 2. MATH — 180 Daily Lessons
// ---------------------------------------------------------------------------
const MATH_OBJECTS = [
  { emoji: "☀️", name: "bright suns" },
  { emoji: "🍎", name: "red apples" },
  { emoji: "⭐", name: "golden stars" },
  { emoji: "🦋", name: "butterflies" },
  { emoji: "🌸", name: "pink flowers" },
  { emoji: "🐟", name: "swimming fish" },
  { emoji: "🎈", name: "colorful balloons" },
  { emoji: "🌙", name: "crescent moons" },
  { emoji: "🍓", name: "sweet strawberries" },
  { emoji: "🧁", name: "yummy cupcakes" },
];

function getMathLesson(dayNum: number) {
  if (dayNum <= 30) {
    // Days 1-30: Numbers 1 to 10 (3 days per number: Meet, Count & Write, Play)
    const num = Math.floor((dayNum - 1) / 3) + 1; // 1..10
    const phase = (dayNum - 1) % 3;
    const obj = MATH_OBJECTS[num - 1];
    const phaseTitle = [
      `Learning Number ${num} (${obj.name})`,
      `Counting & Tracing Number ${num}`,
      `Number ${num} Counting Game`,
    ][phase];
    return {
      title: `Math: ${phaseTitle}`,
      summary: `Number ${num}`,
      notes: `Kindergarten Math — Focus on number ${num}. Count ${num} ${obj.name} (${obj.emoji}) together, practice writing ${num}, and complete the interactive counting game.`,
      kind: "count" as const,
      targetNum: num,
      emoji: obj.emoji,
      objName: obj.name,
    };
  }
  if (dayNum <= 45) {
    // Days 31-45: Zero, Counting 1-10 Mastery, Comparing More / Less / Equal
    const sub = dayNum - 31;
    const topics = [
      { title: "Meet Number 0 (None at All!)", num: 1, emoji: "🧺", name: "empty basket" },
      { title: "Counting Forward 1 to 10", num: 5, emoji: "⭐", name: "golden stars" },
      { title: "Counting Backward 10 to 1 Blastoff!", num: 5, emoji: "🚀", name: "rockets" },
      { title: "Which Group Has MORE?", num: 6, emoji: "🍎", name: "apples" },
      { title: "Which Group Has LESS?", num: 4, emoji: "🎈", name: "balloons" },
      { title: "Equal Groups (The Same!)", num: 4, emoji: "🦋", name: "butterflies" },
      { title: "One More Than a Number", num: 7, emoji: "🌸", name: "flowers" },
      { title: "One Less Than a Number", num: 6, emoji: "🍓", name: "strawberries" },
      { title: "Missing Numbers on the Number Line", num: 8, emoji: "🚂", name: "train cars" },
      { title: "Counting Fingers to 10", num: 10, emoji: "🖐️", name: "happy hands" },
      { title: "Sorting by Color", num: 6, emoji: "🎨", name: "paint dots" },
      { title: "Sorting by Size (Big & Small)", num: 5, emoji: "🐻", name: "bears" },
      { title: "Matching Numbers to Quantities", num: 7, emoji: "🐟", name: "fish" },
      { title: "First, Second, Third (Ordinal Numbers)", num: 3, emoji: "🏅", name: "medals" },
      { title: "Numbers 0–10 Celebration Check-In", num: 10, emoji: "🏆", name: "trophy stars" },
    ];
    const t = topics[sub];
    return {
      title: `Math: ${t.title}`,
      summary: "Comparing & Order",
      notes: `${t.title}. Use household objects to compare groups, count aloud, and play the interactive lesson above.`,
      kind: "count" as const,
      targetNum: t.num,
      emoji: t.emoji,
      objName: t.name,
    };
  }
  if (dayNum <= 65) {
    // Days 46-65: 2D Shapes & Patterns
    const shapesAndPatterns = [
      { title: "Meet the Circle (Round & Smooth)", badge: "⭕", word: "Circle", emoji: "🔵", num: 3 },
      { title: "Meet the Square (4 Equal Sides)", badge: "🟦", word: "Square", emoji: "🟦", num: 4 },
      { title: "Meet the Triangle (3 Sides & Corners)", badge: "🔺", word: "Triangle", emoji: "🔺", num: 3 },
      { title: "Meet the Rectangle (2 Long, 2 Short)", badge: "🟩", word: "Rectangle", emoji: "🟩", num: 4 },
      { title: "Meet the Star & Crescent Shapes", badge: "🌙", word: "Crescent", emoji: "🌙", num: 5 },
      { title: "Meet the Hexagon (6 Sides Like a Honeycomb!)", badge: "⬡", word: "Hexagon", emoji: "🐝", num: 6 },
      { title: "Shape Hunt Around the House", badge: "🔍", word: "Shapes", emoji: "🏡", num: 4 },
      { title: "AB Patterns (Red, Blue, Red, Blue)", badge: "AB", word: "AB Pattern", emoji: "🔴", num: 4 },
      { title: "AAB & ABB Patterns", badge: "AAB", word: "Patterns", emoji: "⭐", num: 6 },
      { title: "ABC Rainbow Patterns", badge: "ABC", word: "ABC Pattern", emoji: "🌈", num: 6 },
    ];
    const sp = shapesAndPatterns[(dayNum - 46) % shapesAndPatterns.length];
    return {
      title: `Math: ${sp.title}`,
      summary: sp.word,
      notes: `Geometry & Patterns — ${sp.title}. Look around the room to spot matching shapes and build patterns with toys or snacks!`,
      kind: "count" as const,
      targetNum: sp.num,
      emoji: sp.emoji,
      objName: sp.word.toLowerCase(),
    };
  }
  if (dayNum <= 90) {
    // Days 66-90: Teen Numbers 11-20
    const teen = 11 + Math.floor(((dayNum - 66) * 10) / 25); // 11..20
    const obj = MATH_OBJECTS[(teen - 1) % MATH_OBJECTS.length];
    const extra = teen - 10;
    return {
      title: `Math: Teen Numbers — 10 and ${extra} Makes ${teen}`,
      summary: `Number ${teen}`,
      notes: `Build number ${teen} as one full group of 10 plus ${extra} more ${obj.name} (${obj.emoji}). Practice counting up to ${teen}!`,
      kind: "count" as const,
      targetNum: Math.min(10, extra || 10),
      emoji: obj.emoji,
      objName: `${teen} (${obj.name})`,
    };
  }
  if (dayNum <= 125) {
    // Spring Days 91-125: Addition within 5 and 10
    const pairs: Array<[number, number]> = [
      [1, 1], [1, 2], [2, 1], [2, 2], [3, 1], [2, 3], [4, 1],
      [3, 3], [4, 2], [5, 1], [4, 3], [5, 2], [4, 4], [5, 3],
      [6, 2], [5, 4], [6, 3], [5, 5], [7, 3], [8, 2],
    ];
    const [a, b] = pairs[(dayNum - 91) % pairs.length];
    const sum = a + b;
    const obj = MATH_OBJECTS[(dayNum - 91) % MATH_OBJECTS.length];
    return {
      title: `Math: Adding Together — ${a} + ${b} = ${sum}`,
      summary: `${a} + ${b} = ${sum}`,
      notes: `Addition adventure! Put ${a} ${obj.name} and ${b} more ${obj.name} together to make ${sum} in all (${a} + ${b} = ${sum}).`,
      kind: "count" as const,
      targetNum: sum,
      emoji: obj.emoji,
      objName: `${a} + ${b} = ${sum}`,
    };
  }
  if (dayNum <= 155) {
    // Spring Days 126-155: Subtraction within 10
    const pairs: Array<[number, number]> = [
      [3, 1], [4, 1], [5, 2], [5, 1], [4, 2], [6, 2], [6, 3],
      [7, 2], [7, 3], [8, 3], [8, 4], [9, 3], [9, 4], [10, 2], [10, 5],
    ];
    const [a, b] = pairs[(dayNum - 126) % pairs.length];
    const diff = a - b;
    const obj = MATH_OBJECTS[(dayNum - 126) % MATH_OBJECTS.length];
    return {
      title: `Math: Take Away Subtraction — ${a} − ${b} = ${diff}`,
      summary: `${a} − ${b} = ${diff}`,
      notes: `Start with ${a} ${obj.name}, gently take away ${b}, and count how many are left: ${diff}!`,
      kind: "count" as const,
      targetNum: diff,
      emoji: obj.emoji,
      objName: `${diff} left`,
    };
  }
  // Spring Days 156-180: 3D Shapes, Measurement, Skip Counting to 100, Time & Review
  const finaleUnits = [
    { title: "3D Shapes: Sphere & Cube", num: 4, emoji: "🧊", name: "cubes" },
    { title: "3D Shapes: Cone & Cylinder", num: 4, emoji: "🍦", name: "cones" },
    { title: "Measuring Length: Longer & Shorter", num: 5, emoji: "📏", name: "measuring blocks" },
    { title: "Measuring Weight: Heavier & Lighter", num: 4, emoji: "⚖️", name: "scales" },
    { title: "Skip Counting by 10s to 100!", num: 10, emoji: "🔟", name: "tens" },
    { title: "Skip Counting by 5s to 50!", num: 5, emoji: "🖐️", name: "fives" },
    { title: "Skip Counting by 2s (Pairs of Socks!)", num: 6, emoji: "🧦", name: "pairs" },
    { title: "Telling Time to the Hour", num: 6, emoji: "🕐", name: "clock hours" },
    { title: "Simple Story Word Problems", num: 7, emoji: "🧺", name: "story items" },
    { title: "Kindergarten Math Super-Star Review!", num: 10, emoji: "🏆", name: "gold stars" },
  ];
  const f = finaleUnits[(dayNum - 156) % finaleUnits.length];
  return {
    title: `Math: ${f.title}`,
    summary: "Spring Mastery",
    notes: `${f.title}. Explore with real objects at home and celebrate how far your math skills have grown this year!`,
    kind: "count" as const,
    targetNum: f.num,
    emoji: f.emoji,
    objName: f.name,
  };
}

// ---------------------------------------------------------------------------
// 3. ARABIC — 180 Daily Lessons (All 28 Letters + Vowels + Words)
// ---------------------------------------------------------------------------
const ARABIC_LETTERS: Array<{
  char: string;
  name: string;
  word: string;
  meaning: string;
  emoji: string;
}> = [
  { char: "أ", name: "Alif", word: "أَسَد (Asad)", meaning: "Lion", emoji: "🦁" },
  { char: "ب", name: "Ba", word: "بَيْت (Bayt)", meaning: "House", emoji: "🏡" },
  { char: "ت", name: "Ta", word: "تُفَّاح (Tuffah)", meaning: "Apple", emoji: "🍎" },
  { char: "ث", name: "Tha", word: "ثَعْلَب (Tha'lab)", meaning: "Fox", emoji: "🦊" },
  { char: "ج", name: "Jeem", word: "جَمَل (Jamal)", meaning: "Camel", emoji: "🐪" },
  { char: "ح", name: "Ha", word: "حُوت (Hoot)", meaning: "Whale", emoji: "🐳" },
  { char: "خ", name: "Kha", word: "خَرُوف (Kharoof)", meaning: "Sheep", emoji: "🐑" },
  { char: "د", name: "Dal", word: "دُبّ (Dubb)", meaning: "Bear", emoji: "🐻" },
  { char: "ذ", name: "Dhal", word: "ذُرَة (Dhurah)", meaning: "Corn", emoji: "🌽" },
  { char: "ر", name: "Ra", word: "رُمَّان (Rumman)", meaning: "Pomegranate", emoji: "🍎" },
  { char: "ز", name: "Zay", word: "زَرَافَة (Zarafah)", meaning: "Giraffe", emoji: "🦒" },
  { char: "س", name: "Seen", word: "سَمَكَة (Samakah)", meaning: "Fish", emoji: "🐟" },
  { char: "ش", name: "Sheen", word: "شَمْس (Shams)", meaning: "Sun", emoji: "☀️" },
  { char: "ص", name: "Sad", word: "صَقْر (Saqr)", meaning: "Falcon", emoji: "🦅" },
  { char: "ض", name: "Dad", word: "ضِفْدَع (Difda')", meaning: "Frog", emoji: "🐸" },
  { char: "ط", name: "Taa", word: "طَائِر (Ta'ir)", meaning: "Bird", emoji: "🐦" },
  { char: "ظ", name: "Dhaa", word: "ظَرْف (Dharf)", meaning: "Envelope", emoji: "✉️" },
  { char: "ع", name: "Ayn", word: "عِنَب (Inab)", meaning: "Grapes", emoji: "🍇" },
  { char: "غ", name: "Ghayn", word: "غَزَال (Ghazal)", meaning: "Gazelle", emoji: "🦌" },
  { char: "ف", name: "Fa", word: "فِيل (Feel)", meaning: "Elephant", emoji: "🐘" },
  { char: "ق", name: "Qaf", word: "قَمَر (Qamar)", meaning: "Moon", emoji: "🌙" },
  { char: "ك", name: "Kaf", word: "كِتَاب (Kitab)", meaning: "Book", emoji: "📖" },
  { char: "ل", name: "Lam", word: "لَيْمُون (Laymoon)", meaning: "Lemon", emoji: "🍋" },
  { char: "م", name: "Meem", word: "مَسْجِد (Masjid)", meaning: "Mosque", emoji: "🕌" },
  { char: "ن", name: "Noon", word: "نَجْمَة (Najmah)", meaning: "Star", emoji: "⭐" },
  { char: "ه", name: "Haa", word: "هِلَال (Hilal)", meaning: "Crescent", emoji: "🌙" },
  { char: "و", name: "Waw", word: "وَرْدَة (Wardah)", meaning: "Flower", emoji: "🌸" },
  { char: "ي", name: "Ya", word: "يَد (Yad)", meaning: "Hand", emoji: "🖐️" },
];

const SPRING_ARABIC_THEMES: Array<{
  title: string;
  badge: string;
  words: Array<{ icon: string; label: string; speak: string }>;
}> = [
  {
    title: "Short Vowel Fatha (فَتْحَة — 'a' sound)",
    badge: "ـَ",
    words: [
      { icon: "أَ", label: "أَ (A)", speak: "Alif with Fatha says Ah!" },
      { icon: "بَ", label: "بَ (Ba)", speak: "Ba with Fatha says Ba!" },
      { icon: "تَ", label: "تَ (Ta)", speak: "Ta with Fatha says Ta!" },
    ],
  },
  {
    title: "Short Vowel Kasra (كَسْرَة — 'i' sound)",
    badge: "ـِ",
    words: [
      { icon: "إِ", label: "إِ (I)", speak: "Alif with Kasra says Ee!" },
      { icon: "بِ", label: "بِ (Bi)", speak: "Ba with Kasra says Bee!" },
      { icon: "تِ", label: "تِ (Ti)", speak: "Ta with Kasra says Tee!" },
    ],
  },
  {
    title: "Short Vowel Damma (ضَمَّة — 'u' sound)",
    badge: "ـُ",
    words: [
      { icon: "أُ", label: "أُ (U)", speak: "Alif with Damma says Oo!" },
      { icon: "بُ", label: "بُ (Bu)", speak: "Ba with Damma says Boo!" },
      { icon: "تُ", label: "تُ (Tu)", speak: "Ta with Damma says Too!" },
    ],
  },
  {
    title: "Arabic Numbers 1–5 (واحد إلى خمسة)",
    badge: "١–٥",
    words: [
      { icon: "١", label: "وَاحِد (Wahid — 1)", speak: "Wahid means one!" },
      { icon: "٢", label: "إِثْنَان (Ithnan — 2)", speak: "Ithnan means two!" },
      { icon: "٣", label: "ثَلَاثَة (Thalathah — 3)", speak: "Thalathah means three!" },
    ],
  },
  {
    title: "Arabic Numbers 6–10 (ستة إلى عشرة)",
    badge: "٦–١٠",
    words: [
      { icon: "٦", label: "سِتَّة (Sittah — 6)", speak: "Sittah means six!" },
      { icon: "٨", label: "ثَمَانِيَة (Thamaniyah — 8)", speak: "Thamaniyah means eight!" },
      { icon: "١٠", label: "عَشَرَة (Asharah — 10)", speak: "Asharah means ten!" },
    ],
  },
  {
    title: "Arabic Colors (الأَلْوَان)",
    badge: "🎨",
    words: [
      { icon: "🔴", label: "أَحْمَر (Ahmar — Red)", speak: "Ahmar means red!" },
      { icon: "🔵", label: "أَزْرَق (Azraq — Blue)", speak: "Azraq means blue!" },
      { icon: "🟢", label: "أَخْضَر (Akhdar — Green)", speak: "Akhdar means green!" },
    ],
  },
  {
    title: "My Family in Arabic (أُسْرَتِي)",
    badge: "🏡",
    words: [
      { icon: "💐", label: "أُمِّي (Ummi — My Mom)", speak: "Ummi means my mom!" },
      { icon: "🌟", label: "أَبِي (Abi — My Dad)", speak: "Abi means my dad!" },
      { icon: "🏡", label: "بَيْتِي (Bayti — My Home)", speak: "Bayti means my home!" },
    ],
  },
  {
    title: "Connected Letter Shapes (Beginning & Middle)",
    badge: "بـ ـبـ",
    words: [
      { icon: "بـ", label: "Beginning (بـ)", speak: "Look how Ba reaches out to hold hands at the beginning!" },
      { icon: "ـبـ", label: "Middle (ـبـ)", speak: "In the middle, Ba holds hands on both sides!" },
      { icon: "ـب", label: "End (ـب)", speak: "At the end, Ba closes up nicely!" },
    ],
  },
  {
    title: "Joining Simple 3-Letter Words",
    badge: "كَتَبَ",
    words: [
      { icon: "✏️", label: "كَتَبَ (Kataba — Wrote)", speak: "Ka, ta, ba! Kataba means he wrote!" },
      { icon: "📖", label: "قَرَأَ (Qara'a — Read)", speak: "Qa, ra, a! Qara'a means he read!" },
      { icon: "😊", label: "شَكَرَ (Shakara — Thanked)", speak: "Sha, ka, ra! Shakara means he thanked!" },
    ],
  },
  {
    title: "Everyday Arabic Greetings & Kind Words",
    badge: "سَلَام",
    words: [
      { icon: "👋", label: "السَّلَامُ عَلَيْكُمْ (Peace be upon you)", speak: "Assalamu alaikum! Peace be upon you!" },
      { icon: "💛", label: "شُكْرًا (Shukran — Thank you)", speak: "Shukran means thank you!" },
      { icon: "✨", label: "عَفْوًا (Afwan — You're welcome)", speak: "Afwan means you're welcome!" },
    ],
  },
];

function getArabicLesson(dayNum: number) {
  if (dayNum <= 84) {
    // Days 1-84: All 28 Arabic letters (3 days per letter!)
    const idx = Math.floor((dayNum - 1) / 3);
    const phase = (dayNum - 1) % 3;
    const item = ARABIC_LETTERS[idx];
    const phaseTitle = [
      `Arabic Letter ${item.name} (${item.char})`,
      `${item.name} (${item.char}) — Word: ${item.word}`,
      `Trace & Play with ${item.name} (${item.char})`,
    ][phase];
    return {
      title: `Arabic: ${phaseTitle}`,
      summary: `${item.char} · ${item.name}`,
      notes: `Letter ${item.char} (${item.name}). Vocabulary word: ${item.emoji} ${item.word} = ${item.meaning}. Practice tracing from right to left!`,
      char: item.char,
      name: item.name,
      cards: [
        { icon: item.char, label: `${item.name} (${item.char})`, speak: `This Arabic letter is ${item.name}!`, color: "bg-amber-100 border-amber-300" },
        { icon: item.emoji, label: `${item.word}`, speak: `${item.word} means ${item.meaning}!`, color: "bg-emerald-100 border-emerald-300" },
        { icon: "✍️", label: `Trace ${item.char} right-to-left`, speak: `Let's trace ${item.name} in the air from right to left!`, color: "bg-sky-100 border-sky-300" },
      ],
    };
  }
  if (dayNum <= 90) {
    // Days 85-90: Fall Arabic Alphabet Celebration & Song
    const groupIdx = dayNum - 85;
    const start = groupIdx * 4;
    const slice = ARABIC_LETTERS.slice(start, start + 4);
    return {
      title: `Arabic: Alphabet Song Review (${slice.map((l) => l.char).join(" ")})`,
      summary: "Fall Review",
      notes: `Sing the Arabic alphabet song and review letters: ${slice.map((l) => `${l.char} (${l.name})`).join(", ")}.`,
      char: slice[0].char,
      name: "Alphabet Review",
      cards: slice.slice(0, 3).map((l) => ({
        icon: l.char,
        label: `${l.name} — ${l.meaning}`,
        speak: `${l.name}! Like ${l.word}, which means ${l.meaning}!`,
        color: "bg-amber-100 border-amber-300",
      })),
    };
  }

  // Spring Days 91-180: Harakat (vowels), Arabic numbers, colors, family, connected forms, 3-letter words
  const springIdx = dayNum - 91;
  const theme = SPRING_ARABIC_THEMES[Math.floor(springIdx / 9) % SPRING_ARABIC_THEMES.length];
  const subStep = (springIdx % 3) + 1;
  return {
    title: `Arabic: ${theme.title} (Part ${subStep})`,
    summary: theme.badge,
    notes: `${theme.title}. Practice aloud together: ${theme.words.map((w) => w.label).join(" · ")}.`,
    char: theme.badge,
    name: theme.title,
    cards: theme.words.map((w) => ({ ...w, color: "bg-amber-100 border-amber-300" })),
  };
}

// ---------------------------------------------------------------------------
// 4. QURAN, ISLAMIC STUDIES, SCIENCE & ART — Daily 4th Subject Block
// ---------------------------------------------------------------------------
const QURAN_LESSONS = [
  { title: "Bismillah & Surah Al-Fatihah (Ayah 1–2)", badge: "الفاتحة", cards: [{ icon: "📖", label: "Bismillahir Rahmanir Raheem", speak: "We start everything good by saying Bismillahir Rahmanir Raheem!", color: "bg-emerald-100 border-emerald-300" }, { icon: "💚", label: "Alhamdulillahi Rabbil Alameen", speak: "All praise belongs to Allah, Lord of all the worlds!", color: "bg-amber-100 border-amber-300" }] },
  { title: "Surah Al-Fatihah (Ayah 3–5)", badge: "الفاتحة", cards: [{ icon: "🌟", label: "Ar-Rahmanir Raheem", speak: "Allah is the Most Merciful and Most Kind!", color: "bg-emerald-100 border-emerald-300" }, { icon: "🤲", label: "Iyyaka na'budu wa iyyaka nasta'een", speak: "You alone we worship, and You alone we ask for help!", color: "bg-sky-100 border-sky-300" }] },
  { title: "Surah Al-Fatihah (Ayah 6–7 & Ameen)", badge: "الفاتحة", cards: [{ icon: "🧭", label: "Ihdinas-siratal mustaqeem", speak: "Guide us to the straight, good path, O Allah!", color: "bg-emerald-100 border-emerald-300" }, { icon: "✨", label: "Ameen!", speak: "Ameen! MashaAllah, you finished Surah Al-Fatihah!", color: "bg-amber-100 border-amber-300" }] },
  { title: "Surah Al-Ikhlas (Allah Is One)", badge: "الإخلاص", cards: [{ icon: "☝️", label: "Qul Huwallahu Ahad", speak: "Say: He is Allah, the One and Only!", color: "bg-emerald-100 border-emerald-300" }, { icon: "🌙", label: "Allahus-Samad", speak: "Allah is Eternal and everyone depends on Him!", color: "bg-indigo-100 border-indigo-300" }] },
  { title: "Surah Al-Falaq (Allah Protects Us)", badge: "الفلق", cards: [{ icon: "🌅", label: "Qul a'udhu bi Rabbil-falaq", speak: "I ask Allah, Lord of the bright morning, to keep me safe!", color: "bg-amber-100 border-amber-300" }, { icon: "🛡️", label: "Morning & Bedtime Protection", speak: "We recite Surah Al-Falaq before bedtime!", color: "bg-emerald-100 border-emerald-300" }] },
  { title: "Surah An-Nas (Peaceful Hearts)", badge: "الناس", cards: [{ icon: "❤️", label: "Qul a'udhu bi Rabbin-nas", speak: "I ask Allah, Lord of all people, to protect my heart!", color: "bg-rose-100 border-rose-300" }, { icon: "🌙", label: "Three Quls Before Sleep", speak: "Al-Ikhlas, Al-Falaq, and An-Nas keep us peaceful at night!", color: "bg-indigo-100 border-indigo-300" }] },
  { title: "Surah Al-Kawthar (Abundant Blessings)", badge: "الكوثر", cards: [{ icon: "🌊", label: "Inna a'taynaka al-Kawthar", speak: "Allah gave Prophet Muhammad, peace be upon him, abundant blessings!", color: "bg-sky-100 border-sky-300" }, { icon: "🙏", label: "Pray & Be Thankful", speak: "We pray to Allah and thank Him every day!", color: "bg-emerald-100 border-emerald-300" }] },
  { title: "Surah Al-Asr (Using Time Well)", badge: "العصر", cards: [{ icon: "⏰", label: "Wal-Asr (By Time)", speak: "Time is precious! Let's use our time to do good deeds!", color: "bg-amber-100 border-amber-300" }, { icon: "🤝", label: "Kindness & Patience", speak: "We remind each other of truth and patience!", color: "bg-emerald-100 border-emerald-300" }] },
  { title: "Daily Duas: Before Eating & After Eating", badge: "دُعَاء", cards: [{ icon: "🍽️", label: "Bismillah before eating", speak: "Before we eat, we say Bismillah!", color: "bg-amber-100 border-amber-300" }, { icon: "😊", label: "Alhamdulillah after eating", speak: "When we finish eating, we say Alhamdulillah!", color: "bg-emerald-100 border-emerald-300" }] },
  { title: "Daily Duas: Waking Up & Going to Sleep", badge: "دُعَاء", cards: [{ icon: "☀️", label: "Morning Gratitude Dua", speak: "When we wake up, we thank Allah for a brand new day!", color: "bg-amber-100 border-amber-300" }, { icon: "🌙", label: "Bismika Allahumma amootu wa ahya", speak: "Before sleeping, we remember Allah peacefully!", color: "bg-indigo-100 border-indigo-300" }] },
  { title: "Surah Quraysh & Gratitude for Food & Safety", badge: "قريش", cards: [{ icon: "🏡", label: "Safe Homes & Warm Food", speak: "Allah feeds us when we are hungry and keeps us safe!", color: "bg-emerald-100 border-emerald-300" }, { icon: "🤲", label: "Alhamdulillah Always", speak: "Let's say Alhamdulillah for our home and family!", color: "bg-amber-100 border-amber-300" }] },
  { title: "Surah Al-Fil (The Year of the Elephant)", badge: "الفيل", cards: [{ icon: "🐘", label: "Allah Protected the Ka'bah", speak: "Allah protected the holy Ka'bah with little birds!", color: "bg-sky-100 border-sky-300" }, { icon: "🕋", label: "The Noble Ka'bah", speak: "Muslims all around the world face the Ka'bah when they pray!", color: "bg-amber-100 border-amber-300" }] },
];

const ISLAMIC_STUDIES_LESSONS = [
  { title: "Allah Al-Khaliq: The Creator of Everything", badge: "الخالق", icon: "🌍", speak: "Allah created the sky, the trees, the oceans, and you!" },
  { title: "Allah Ar-Rahman: The Most Kind & Loving", badge: "الرحمن", icon: "💖", speak: "Allah loves us more than anyone in the whole world!" },
  { title: "The 5 Pillars of Islam: Shahadah & Salah", badge: "5 Pillars", icon: "🕌", speak: "We believe in One Allah and pray five times each day!" },
  { title: "The 5 Pillars: Zakah, Ramadan & Hajj", badge: "5 Pillars", icon: "🌙", speak: "We share with others, love Ramadan, and visit the Ka'bah!" },
  { title: "Loving & Respecting Mama and Baba", badge: "Adab", icon: "💐", speak: "Being gentle, helpful, and respectful to parents makes Allah happy!" },
  { title: "Prophet Adam (AS) & Caring for the Earth", badge: "Prophets", icon: "🌱", speak: "Prophet Adam was the very first person Allah created!" },
  { title: "Prophet Nuh (AS) & Building the Big Ark", badge: "Prophets", icon: "⛵", speak: "Prophet Nuh trusted Allah and saved the animals on the ark!" },
  { title: "Prophet Ibrahim (AS) & Building the Ka'bah", badge: "Prophets", icon: "🕋", speak: "Prophet Ibrahim and Ismail built the Ka'bah together!" },
  { title: "Prophet Muhammad ﷺ: Kindness to Children & Animals", badge: "Seerah", icon: "🐈", speak: "Prophet Muhammad, peace be upon him, was always gentle and kind!" },
  { title: "Good Manners (Adab): Sharing & Speaking Kindly", badge: "Adab", icon: "🤝", speak: "A warm smile and kind words are charity in Islam!" },
  { title: "Cleanliness & Wudu Steps", badge: "Wudu", icon: "💧", speak: "Cleanliness is part of faith! Let's practice washing neatly for wudu!" },
  { title: "Ramadan, Laylatul Qadr & Eid Joy", badge: "Eid", icon: "🎉", speak: "Eid is a joyful day of thanking Allah, sharing gifts, and smiling!" },
];

const SCIENCE_LESSONS = [
  { title: "Our 5 Amazing Senses (Allah's Gift!)", badge: "Senses", icon: "👀", speak: "We explore Allah's world with our eyes, ears, nose, tongue, and hands!" },
  { title: "Seeds, Sprouts & How Plants Grow", badge: "Plants", icon: "🌱", speak: "With water, sunlight, and soil, a tiny seed grows into a big green plant!" },
  { title: "The 4 Seasons: Fall, Winter, Spring, Summer", badge: "Seasons", icon: "🍂", speak: "Allah changes the seasons so the earth rests and blooms again!" },
  { title: "Weather Watchers: Sun, Clouds, Rain & Snow", badge: "Weather", icon: "🌦️", speak: "Rain falls from clouds to give thirsty trees and flowers a drink!" },
  { title: "Day, Night & Phases of the Crescent Moon", badge: "Space", icon: "🌙", speak: "The moon changes shape each night—from a thin crescent to a bright full moon!" },
  { title: "Animals & Their Homes (Habitats)", badge: "Animals", icon: "🦁", speak: "Fish live in water, birds build nests in trees, and camels walk in the desert!" },
  { title: "Busy Bees & Butterflies (Pollinators)", badge: "Insects", icon: "🐝", speak: "Allah inspired the honeybee to make sweet, healing honey!" },
  { title: "Sink or Float Water Experiment", badge: "Water", icon: "⛵", speak: "Let's predict which toys float on top of water and which ones sink!" },
  { title: "Healthy Foods & Strong Bodies", badge: "Health", icon: "🥦", speak: "Colorful fruits, vegetables, and water help our bodies grow strong!" },
  { title: "Push, Pull & Magnets at Play", badge: "Forces", icon: "🧲", speak: "A push moves something away, and a pull brings it closer!" },
];

const ART_LIFE_LESSONS = [
  { title: "Color Mixing Magic (Red, Blue & Yellow)", badge: "Colors", icon: "🎨", speak: "Mix red and yellow to make orange, or blue and yellow to make green!" },
  { title: "Islamic Geometric Star Patterns", badge: "Patterns", icon: "✨", speak: "Let's color a beautiful repeating star pattern!" },
  { title: "Nature Leaf & Flower Collage", badge: "Nature", icon: "🍁", speak: "Collect fallen leaves outside and glue them into a nature picture!" },
  { title: "My Gratitude Jar Drawing", badge: "Shukr", icon: "💛", speak: "Draw three blessings you want to say Alhamdulillah for today!" },
  { title: "Helping Hands at Home (Life Skills)", badge: "Helper", icon: "🧹", speak: "Putting away toys and setting the table makes our home peaceful!" },
  { title: "Clay & Playdough Letter Sculpting", badge: "Sculpt", icon: "🧸", speak: "Roll playdough snakes to build English and Arabic letters!" },
  { title: "Making a Kindness Card for Family", badge: "Kindness", icon: "💌", speak: "Decorate a cheerful card to make Mama, Baba, or grandparents smile!" },
  { title: "Paper Lantern Craft for Celebrations", badge: "Craft", icon: "🏮", speak: "Fold and color a bright paper lantern together!" },
];

function getFourthBlockLesson(dayNum: number, isoDate: string) {
  const dow = new Date(`${isoDate}T12:00:00Z`).getUTCDay(); // 1=Mon..5=Fri
  if (dow === 1 || dow === 3) {
    const q = QURAN_LESSONS[Math.floor(dayNum / 2) % QURAN_LESSONS.length];
    return {
      subject: "quran",
      title: `Quran & Duas: ${q.title}`,
      summary: q.badge,
      notes: `${q.title}. Listen, repeat softly verse by verse, and talk about what it means in everyday life.`,
    };
  }
  if (dow === 2) {
    const isl = ISLAMIC_STUDIES_LESSONS[Math.floor(dayNum / 5) % ISLAMIC_STUDIES_LESSONS.length];
    return {
      subject: "islamic-studies",
      title: `Islamic Studies: ${isl.title}`,
      summary: isl.badge,
      notes: `${isl.title}. ${isl.speak}`,
    };
  }
  if (dow === 4) {
    const sci = SCIENCE_LESSONS[Math.floor(dayNum / 5) % SCIENCE_LESSONS.length];
    return {
      subject: "science",
      title: `Science & Creation: ${sci.title}`,
      summary: sci.badge,
      notes: `${sci.title}. ${sci.speak}`,
    };
  }
  const art = ART_LIFE_LESSONS[Math.floor(dayNum / 5) % ART_LIFE_LESSONS.length];
  return {
    subject: "art",
    title: `Art & Life Skills: ${art.title}`,
    summary: art.badge,
    notes: `${art.title}. ${art.speak}`,
  };
}

// ---------------------------------------------------------------------------
// Dynamic Per-Child 180-Day Schedule Generator (cached by start date)
// ---------------------------------------------------------------------------
export type KindergartenSchedule = {
  startDate: string;
  fallStartDate: string;
  fallEndDate: string;
  springStartDate: string;
  springEndDate: string;
  days: ScheduledDayMeta[];
  byDate: Map<string, ScheduledDayMeta>;
  byLessonId: Map<string, { day: ScheduledDayMeta; lesson: ScheduledDayMeta["lessons"][number] }>;
};

const SCHEDULE_CACHE = new Map<string, KindergartenSchedule>();

export function getKindergartenSchedule(startIso?: string | null): KindergartenSchedule {
  const key = startIso && /^\d{4}-\d{2}-\d{2}$/.test(startIso) ? startIso : DEFAULT_SCHOOL_START_DATE;
  const cached = SCHEDULE_CACHE.get(key);
  if (cached) return cached;

  const dates = generateSchoolDates(key, TOTAL_SCHOOL_DAYS);
  const days: ScheduledDayMeta[] = dates.map((date, idx) => {
    const dayNumber = idx + 1;
    const semester: Semester = dayNumber <= FALL_DAYS ? "fall" : "spring";
    const semesterDay = semester === "fall" ? dayNumber : dayNumber - FALL_DAYS;
    const weekNumber = Math.floor(idx / 5) + 1;

    const eng = getEnglishLesson(dayNumber);
    const math = getMathLesson(dayNumber);
    const ar = getArabicLesson(dayNumber);
    const fourth = getFourthBlockLesson(dayNumber, date);

    return {
      dayNumber,
      semester,
      semesterDay,
      weekNumber,
      date,
      theme: `Day ${dayNumber} · ${eng.summary} · ${math.summary} · ${ar.summary}`,
      lessons: [
        {
          id: `k180-d${dayNumber}-reading`,
          subject: "reading",
          title: eng.title,
          minutes: 15,
          summary: eng.summary,
          notes: eng.notes,
        },
        {
          id: `k180-d${dayNumber}-math`,
          subject: "math",
          title: math.title,
          minutes: 15,
          summary: math.summary,
          notes: math.notes,
        },
        {
          id: `k180-d${dayNumber}-arabic`,
          subject: "arabic",
          title: ar.title,
          minutes: 15,
          summary: ar.summary,
          notes: ar.notes,
        },
        {
          id: `k180-d${dayNumber}-${fourth.subject}`,
          subject: fourth.subject,
          title: fourth.title,
          minutes: 15,
          summary: fourth.summary,
          notes: fourth.notes,
        },
      ],
    };
  });

  const byDate = new Map<string, ScheduledDayMeta>(days.map((d) => [d.date, d]));
  const byLessonId = new Map<
    string,
    { day: ScheduledDayMeta; lesson: ScheduledDayMeta["lessons"][number] }
  >();
  for (const day of days) {
    for (const lesson of day.lessons) {
      byLessonId.set(lesson.id, { day, lesson });
    }
  }

  const schedule: KindergartenSchedule = {
    startDate: key,
    fallStartDate: days[0].date,
    fallEndDate: days[FALL_DAYS - 1].date,
    springStartDate: days[FALL_DAYS].date,
    springEndDate: days[TOTAL_SCHOOL_DAYS - 1].date,
    days,
    byDate,
    byLessonId,
  };
  SCHEDULE_CACHE.set(key, schedule);
  return schedule;
}

export const isCurriculumLessonId = (id: string) => id.startsWith("k180-");

export function getScheduledDay(date: string, startIso?: string | null): ScheduledDayMeta | undefined {
  return getKindergartenSchedule(startIso).byDate.get(date);
}

export function getCurriculumLessonById(lessonId: string, startIso?: string | null) {
  return getKindergartenSchedule(startIso).byLessonId.get(lessonId);
}

export function getCurriculumLessonsForRange(
  childId: string,
  filter?: { date?: string; monthStart?: string; monthEnd?: string; startIso?: string | null },
): ChildLesson[] {
  const schedule = getKindergartenSchedule(filter?.startIso);
  if (filter?.date) {
    const day = schedule.byDate.get(filter.date);
    if (!day) return [];
    return day.lessons.map((l) => ({
      id: l.id,
      child_id: childId,
      lesson_date: day.date,
      subject: l.subject,
      title: l.title,
      notes: l.notes,
      status: "planned",
    }));
  }

  const results: ChildLesson[] = [];
  for (const day of schedule.days) {
    if (filter?.monthStart && day.date < filter.monthStart) continue;
    if (filter?.monthEnd && day.date > filter.monthEnd) continue;
    for (const l of day.lessons) {
      results.push({
        id: l.id,
        child_id: childId,
        lesson_date: day.date,
        subject: l.subject,
        title: l.title,
        notes: l.notes,
        status: "planned",
      });
    }
  }
  return results;
}

// ---------------------------------------------------------------------------
// Build Tailored Interactive Ms. Rachel–Style Episode Steps for ANY Lesson!
// ---------------------------------------------------------------------------
export function buildInteractiveStepsForLesson(
  lesson: {
    id: string;
    subject: string;
    title: string;
    lesson_date: string;
    notes: string | null;
  },
  startIso?: string | null,
): {
  badgeLabel: string;
  skyClass: string;
  steps: InteractiveStep[];
} {
  // Check if this matches a day in this child's 180-day Kindergarten curriculum
  const dayMeta = getScheduledDay(lesson.lesson_date, startIso);
  const dayNum = dayMeta?.dayNumber;

  // Special full Numbers 1-10 episode for the Dec 22 sample Math lesson (or generic Math Lesson 1)
  if (
    lesson.id === "starter-math-2026-12-22" ||
    (lesson.subject === "math" && lesson.title.toLowerCase().includes("numbers 1–10"))
  ) {
    return {
      badgeLabel: "Kindergarten Math · Numbers 1–10",
      skyClass: "from-sky-200 via-sky-100 to-emerald-100",
      steps: [
        {
          type: "welcome",
          badge: "Hi!",
          word: "Let's Count!",
          hint: "Wave hello to Teacher Amina!",
          say: "Assalamu alaikum, friend! Hi! I'm Teacher Amina! Are you ready to learn numbers one to ten with me? Yay! Let's go!",
          emojis: ["☀️", "🍎", "⭐", "🦋"],
        },
        ...MATH_OBJECTS.map((obj, idx) => ({
          type: "count" as const,
          num: idx + 1,
          word: ["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"][idx],
          emoji: obj.emoji,
          color: "bg-amber-100 border-amber-300",
          intro: `Look! This is the number ${idx + 1}! Let's count the ${obj.name} together!`,
          outro: `${idx + 1} ${obj.name}! Yay! Great counting!`,
        })),
        {
          type: "quiz",
          starIndex: 1,
          badge: "Game 1",
          word: "Pop the Bubble!",
          prompt: "Can you find the number THREE? Tap the bubble with number three!",
          correct: "3",
          choices: ["1", "3", "2"],
          emojis: ["⭐", "⭐", "⭐"],
          winSay: "Yaaay! You found number three! You earned a gold star!",
        },
        {
          type: "quiz",
          starIndex: 2,
          badge: "Game 2",
          word: "Count & Match!",
          prompt: "How many pretty butterflies do you see? Tap the matching number!",
          correct: "5",
          choices: ["4", "5", "6"],
          emojis: ["🦋", "🦋", "🦋", "🦋", "🦋"],
          winSay: "Woohoo! Five butterflies! You earned your second gold star!",
        },
        {
          type: "quiz",
          starIndex: 3,
          badge: "Final Game",
          word: "Star Challenge!",
          prompt: "Last challenge! Tap the bubble with the big number TEN!",
          correct: "10",
          choices: ["8", "9", "10"],
          emojis: ["🌟", "🌟", "🌟", "🌟", "🌟", "🌟", "🌟", "🌟", "🌟", "🌟"],
          winSay: "Yaaay! You found number ten and won all three gold stars! I am so proud of you!",
        },
        {
          type: "finale",
          badge: "🎉",
          word: "MashaAllah!",
          hint: "You finished Numbers 1–10! Click Mark lesson complete below!",
          say: "MashaAllah, friend! You counted all the way from one to ten! Give yourself a giant clap!",
        },
      ],
    };
  }

  // Subject-specific tailored interactive episodes for every day of the 180-day year!
  if (lesson.subject === "reading") {
    const eng = getEnglishLesson(dayNum ?? 1);
    const targetWord = eng.words[0];
    const targetWord2 = eng.words[1] ?? eng.words[0];
    const targetWord3 = eng.words[2] ?? eng.words[0];
    const otherLetters = ENGLISH_LETTERS.filter((x) => x.letter !== eng.letter);
    const pickOther = (offset: number) => otherLetters[((dayNum ?? 1) + offset) % otherLetters.length].letter;
    const d1 = pickOther(3);
    const d2 = pickOther(8);
    const d3 = pickOther(12);
    const d4 = pickOther(17);
    const d5 = pickOther(5);
    const d6 = pickOther(14);
    const isSingleLetter = /^[A-Z]$/.test(eng.letter);
    const learningPhrase = isSingleLetter
      ? `the letter ${eng.letter}`
      : lesson.title.replace(/^English:\s*/, "");
    const letterIntroStep: InteractiveStep[] = isSingleLetter
      ? [
          {
            type: "spotlight",
            badge: `${eng.letter}${eng.letter.toLowerCase()}`,
            word: `Letter ${eng.letter}`,
            subtitle: `Big ${eng.letter} & Little ${eng.letter.toLowerCase()}`,
            hint: `Tap each card to practice big ${eng.letter} and little ${eng.letter.toLowerCase()}!`,
            say: `This is the letter ${eng.letter}! Big ${eng.letter}, and little ${eng.letter}.`,
            cards: [
              {
                icon: eng.letter,
                label: "",
                speak: `This is big ${eng.letter}! Now say it with me: ${eng.letter}!`,
                tapSpeak: `${eng.letter}.`,
                color: "bg-amber-100 border-amber-300",
              },
              {
                icon: eng.letter.toLowerCase(),
                label: "",
                speak: `This is little ${eng.letter}! Now say it with me: ${eng.letter}!`,
                tapSpeak: `${eng.letter}.`,
                color: "bg-emerald-100 border-emerald-300",
              },
              {
                icon: "🗣️",
                label: `"${eng.sound}"`,
                speak: `The letter ${eng.letter} makes the "${eng.sound}" sound! Say it with me: ${eng.sound}!`,
                tapSpeak: `${eng.sound}!`,
                color: "bg-sky-100 border-sky-300",
              },
            ],
          },
          {
            type: "trace",
            badge: eng.letter,
            word: `Draw Big ${eng.letter}`,
            hint: `Use your finger or mouse to trace big ${eng.letter}!`,
            letter: eng.letter,
            say: `Now let's focus on big ${eng.letter}! Use your finger or mouse to trace the letter ${eng.letter}!`,
            winSay: `Awesome job drawing big ${eng.letter}!`,
          },
          {
            type: "trace",
            badge: eng.letter.toLowerCase(),
            word: `Draw Little ${eng.letter.toLowerCase()}`,
            hint: `Use your finger or mouse to trace little ${eng.letter.toLowerCase()}!`,
            letter: eng.letter.toLowerCase(),
            say: `Now let's focus on little ${eng.letter}! Use your finger or mouse to trace little ${eng.letter}!`,
            winSay: `Wonderful job drawing little ${eng.letter}!`,
          },
          {
            type: "hunt",
            badge: `🔍 ${eng.letter}`,
            word: `Find Big ${eng.letter}!`,
            hint: `Tap all 5 big ${eng.letter}'s hiding in the sunny park!`,
            letter: eng.letter,
            count: 5,
            say: `Yay! Now let's play a park game! Can you find all five big ${eng.letter}'s hiding in the sunny park? Tap each one you see!`,
            winSay: `Great job! You found all five big ${eng.letter}'s in the park! Now let's learn words that start with ${eng.letter}!`,
          },
        ]
      : [];
    return {
      badgeLabel: dayNum ? `Day ${dayNum} · English (15 min)` : "Kindergarten English",
      skyClass: "from-amber-100 via-rose-50 to-sky-100",
      steps: [
        {
          type: "welcome",
          badge: eng.letter,
          word: "English Time!",
          hint: "Listen and get ready to learn!",
          say: `Assalamu alaikum, friend! Welcome to English time! We are learning ${learningPhrase}! Are you ready? Let's go!`,
          emojis: eng.words.map((w) => w.emoji),
        },
        ...letterIntroStep,
        {
          type: "spotlight",
          badge: eng.letter,
          word: isSingleLetter ? `Words with ${eng.letter}` : `"${eng.sound}"`,
          subtitle: lesson.title.replace(/^English:\s*/, ""),
          hint: "Tap each picture card to hear the word!",
          say: isSingleLetter
            ? `Now let's practice words that start with the letter ${eng.letter}!`
            : `Look closely! Today's focus is ${eng.letter}. Tap each picture card and say the words out loud with me!`,
          cards: eng.words.map((w) => ({
            icon: w.emoji,
            label: w.word,
            speak: `${w.word}! Say it with me: ${w.word}!`,
            tapSpeak: `${w.word}!`,
            color: "bg-rose-100 border-rose-300",
          })),
        },
        {
          type: "quiz",
          starIndex: 1,
          badge: "Game 1 of 3",
          word: "Find It!",
          prompt: isSingleLetter
            ? `Can you find big ${eng.letter}? Tap the bubble with ${eng.letter}!`
            : `Can you find ${eng.letter}? Tap the bubble with ${eng.letter}!`,
          correct: eng.letter,
          choices: [d1, eng.letter, d2],
          emojis: [targetWord.emoji, targetWord.emoji, targetWord.emoji],
          winSay: `Yaaay! You found ${eng.letter}, like ${targetWord.word}! You earned your first gold star!`,
        },
        {
          type: "quiz",
          starIndex: 2,
          badge: "Game 2 of 3",
          word: "Find It!",
          prompt: isSingleLetter
            ? `Awesome! Now can you find little ${eng.letter}? Tap the bubble with little ${eng.letter}!`
            : `Let's try another one! Can you find ${eng.letter}? Tap the matching bubble!`,
          correct: isSingleLetter ? eng.letter.toLowerCase() : eng.letter,
          choices: isSingleLetter
            ? [eng.letter.toLowerCase(), d3.toLowerCase(), d4.toLowerCase()]
            : [eng.letter, d3, d4],
          emojis: [targetWord2.emoji, targetWord2.emoji, targetWord2.emoji],
          winSay: isSingleLetter
            ? `Woohoo! You found little ${eng.letter}, like ${targetWord2.word}! You earned your second gold star!`
            : `Woohoo! You found ${eng.letter} again! You earned your second gold star!`,
        },
        {
          type: "quiz",
          starIndex: 3,
          badge: "Game 3 of 3",
          word: "Final Star!",
          prompt: isSingleLetter
            ? `Last challenge! Can you find big ${eng.letter} one more time to win all three gold stars?`
            : `Last challenge! Tap the bubble with ${eng.letter} to win all three gold stars!`,
          correct: eng.letter,
          choices: [d5, d6, eng.letter],
          emojis: [targetWord3.emoji, targetWord3.emoji, targetWord3.emoji],
          winSay: `Yay! You found ${eng.letter}, like ${targetWord3.word}, and won all three gold stars!`,
        },
        {
          type: "finale",
          badge: "📚",
          word: "Super Reader!",
          hint: "Great job! Click Mark lesson complete when you're done!",
          say: `MashaAllah! You did such an amazing job in English today with ${eng.letter}! Give yourself a big cheer!`,
        },
      ],
    };
  }

  if (lesson.subject === "arabic") {
    const ar = getArabicLesson(dayNum ?? 1);
    const otherA = ARABIC_LETTERS[((dayNum ?? 1) + 5) % ARABIC_LETTERS.length].char;
    const otherB = ARABIC_LETTERS[((dayNum ?? 1) + 11) % ARABIC_LETTERS.length].char;
    return {
      badgeLabel: dayNum ? `Day ${dayNum} · Arabic (15 min)` : "Kindergarten Arabic",
      skyClass: "from-amber-200/80 via-yellow-50 to-emerald-100",
      steps: [
        {
          type: "welcome",
          badge: ar.char,
          word: "Arabic Time!",
          hint: "Assalamu alaikum! Ready for Arabic?",
          say: `Assalamu alaikum, friend! Ahlan wa sahlan! Welcome to Arabic time! Today we are learning ${ar.name}!`,
          emojis: ["🌙", "🕌", "⭐", "📖"],
        },
        {
          type: "spotlight",
          badge: ar.char,
          word: ar.name,
          subtitle: lesson.title.replace(/^Arabic:\s*/, ""),
          hint: "Tap each card to hear the Arabic sound and meaning!",
          say: `Look at this beautiful Arabic letter: ${ar.name}! Tap each card with me to practice!`,
          cards: ar.cards,
        },
        {
          type: "quiz",
          starIndex: 1,
          badge: "Arabic Game",
          word: "Find the Letter!",
          prompt: `Can you find ${ar.name}? Tap the bubble with ${ar.char}!`,
          correct: ar.char,
          choices: [otherA, ar.char, otherB].filter((v, i, arr) => arr.indexOf(v) === i),
          emojis: ["🌙", "⭐", "🌙"],
          winSay: `Mumtaz! You found ${ar.name}! You earned a gold star!`,
        },
        {
          type: "finale",
          badge: "🌟",
          word: "Mumtaz!",
          hint: "MashaAllah! Click Mark lesson complete below!",
          say: `Mumtaz, friend! You did a wonderful job practicing Arabic today! BarakAllahu feek!`,
        },
      ],
    };
  }

  if (lesson.subject === "math") {
    const m = getMathLesson(dayNum ?? 1);
    const n = Math.max(1, Math.min(10, m.targetNum));
    const alt1 = n > 1 ? String(n - 1) : "2";
    const alt2 = n < 10 ? String(n + 1) : "8";
    return {
      badgeLabel: dayNum ? `Day ${dayNum} · Math (15 min)` : "Kindergarten Math",
      skyClass: "from-sky-200 via-sky-100 to-emerald-100",
      steps: [
        {
          type: "welcome",
          badge: String(n),
          word: "Math Time!",
          hint: "Let's count and play with Teacher Amina!",
          say: `Assalamu alaikum, friend! It's Math time! Today we are exploring ${lesson.title.replace(/^Math:\s*/, "")}! Let's count together!`,
          emojis: [m.emoji, "⭐", m.emoji, "🎈"],
        },
        {
          type: "count",
          num: n,
          word: m.summary,
          emoji: m.emoji,
          color: "bg-amber-100 border-amber-300",
          intro: `Let's count ${n} together right now! Ready?`,
          outro: `Yay! ${n} in all! Super counting!`,
        },
        {
          type: "quiz",
          starIndex: 1,
          badge: "Math Game",
          word: "Count & Match!",
          prompt: `How many do you see? Tap the bubble with the number ${n}!`,
          correct: String(n),
          choices: [alt1, String(n), alt2],
          emojis: Array.from({ length: n }, () => m.emoji),
          winSay: `Woohoo! ${n}! You are a math superstar! You earned a gold star!`,
        },
        {
          type: "finale",
          badge: "🏆",
          word: "Math Star!",
          hint: "Click Mark lesson complete when you're finished!",
          say: `MashaAllah, friend! You finished today's math lesson! Give yourself a giant high five!`,
        },
      ],
    };
  }

  // Quran, Islamic Studies, Science, Art & Other
  const qItem = QURAN_LESSONS[Math.floor((dayNum ?? 1) / 2) % QURAN_LESSONS.length];
  const isQuran = lesson.subject === "quran";
  const isIslamic = lesson.subject === "islamic-studies";
  const isScience = lesson.subject === "science";

  const cards = isQuran
    ? qItem.cards
    : [
        {
          icon: isIslamic ? "🕌" : isScience ? "🌱" : "🎨",
          label: lesson.title.replace(/^[^:]+:\s*/, ""),
          speak: lesson.notes || `Let's explore ${lesson.title} together!`,
          color: "bg-emerald-100 border-emerald-300",
        },
        {
          icon: "🤲",
          label: "Say Bismillah & Alhamdulillah",
          speak: "We always start with Bismillah and thank Allah by saying Alhamdulillah!",
          color: "bg-amber-100 border-amber-300",
        },
      ];

  return {
    badgeLabel: dayNum ? `Day ${dayNum} · ${lesson.subject.replace("-", " ")} (15 min)` : "Daily Discovery",
    skyClass: isQuran || isIslamic
      ? "from-emerald-100 via-teal-50 to-amber-100"
      : isScience
        ? "from-sky-100 via-emerald-50 to-lime-100"
        : "from-pink-100 via-amber-50 to-sky-100",
    steps: [
      {
        type: "welcome",
        badge: isQuran ? "📖" : isIslamic ? "🕌" : isScience ? "🌱" : "🎨",
        word: "Let's Learn!",
        hint: "Listen warmly with Teacher Amina!",
        say: `Assalamu alaikum, friend! Bismillah! Today we are learning ${lesson.title}!`,
        emojis: isQuran ? ["📖", "🌙", "⭐"] : isScience ? ["🌱", "☀️", "🦋"] : ["🎨", "🌟", "💛"],
      },
      {
        type: "spotlight",
        badge: isQuran ? qItem.badge : "✨",
        word: lesson.title.split(":")[0] || "Discovery",
        subtitle: lesson.title.replace(/^[^:]+:\s*/, ""),
        hint: "Tap each card to hear Teacher Amina!",
        say: lesson.notes || `Let's explore ${lesson.title} together!`,
        cards,
      },
      {
        type: "quiz",
        starIndex: 1,
        badge: "Check-In",
        word: "What Do We Say?",
        prompt: "What beautiful word do we say to thank Allah?",
        correct: "Alhamdulillah",
        choices: ["Alhamdulillah", "Sleepy", "Rainy"],
        emojis: ["💛", "🌟", "🤲"],
        winSay: "Yaaay! Alhamdulillah! Thank you, Allah! You earned a gold star!",
      },
      {
        type: "finale",
        badge: "🌟",
        word: "MashaAllah!",
        hint: "Great learning today! Click Mark lesson complete below!",
        say: "MashaAllah, friend! You did a wonderful job today! May Allah bless your learning!",
      },
    ],
  };
}
