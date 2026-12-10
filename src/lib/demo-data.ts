import type {
  DailyPulse,
  DinnerOption,
  DinnerVote,
  GroceryItem,
  Household,
  HouseholdMember,
} from "@/types/supabase";

export const DEMO_HOUSEHOLD: Household = {
  id: "11111111-1111-1111-1111-111111111111",
  name: "The Van Der Merwe / Boraine Household",
  invite_code: "KBY402",
  table_lock_streak: 4,
  created_at: new Date(Date.now() - 86400000 * 14).toISOString(),
};

export const DEMO_MEMBERS: HouseholdMember[] = [
  {
    id: "m-pieter",
    household_id: DEMO_HOUSEHOLD.id,
    user_id: null,
    display_name: "Pieter",
    role: "parent",
    age_bracket: "adult",
    current_status: "Home Safe",
    battery_level: 88,
    last_location_label: "Monument Heights, Kimberley",
    last_lat: -28.7383,
    last_lng: 24.7637,
    medical_notes: "Discovery Health Classic • No known allergies",
    blood_type: "O+",
    allergies: "None",
    medical_aid: "Discovery Health #DH-884920",
    phone: "+27 82 555 0101",
    updated_at: new Date(Date.now() - 180000).toISOString(),
  },
  {
    id: "m-lerato",
    household_id: DEMO_HOUSEHOLD.id,
    user_id: null,
    display_name: "Lerato",
    role: "parent",
    age_bracket: "adult",
    current_status: "Heading Home — 12m",
    battery_level: 64,
    last_location_label: "Oliver Rd, Kimberley",
    last_lat: -28.7412,
    last_lng: 24.7581,
    medical_notes: "Bonitas • Mild penicillin sensitivity",
    blood_type: "A+",
    allergies: "Penicillin",
    medical_aid: "Bonitas #BN-441092",
    phone: "+27 83 555 0144",
    updated_at: new Date(Date.now() - 120000).toISOString(),
  },
  {
    id: "m-liam",
    household_id: DEMO_HOUSEHOLD.id,
    user_id: null,
    display_name: "Liam",
    role: "kid",
    age_bracket: "teen",
    current_status: "At School",
    battery_level: 42,
    last_location_label: "Kimberley Boys' High",
    last_lat: -28.7455,
    last_lng: 24.7701,
    medical_notes: "Asthma inhaler in school bag",
    blood_type: "O+",
    allergies: "Dust mites",
    medical_aid: "Discovery Health #DH-884920-02",
    phone: "+27 72 555 0189",
    updated_at: new Date(Date.now() - 480000).toISOString(),
  },
  {
    id: "m-zoe",
    household_id: DEMO_HOUSEHOLD.id,
    user_id: null,
    display_name: "Zoe",
    role: "kid",
    age_bracket: "kid",
    current_status: "Home Safe",
    battery_level: 95,
    last_location_label: "Monument Heights, Kimberley",
    last_lat: -28.7383,
    last_lng: 24.7637,
    medical_notes: "Peanut-free",
    blood_type: "A+",
    allergies: "Peanuts",
    medical_aid: "Discovery Health #DH-884920-03",
    phone: "+27 82 555 0101",
    updated_at: new Date(Date.now() - 60000).toISOString(),
  },
];

const todayStr = new Date().toISOString().slice(0, 10);

export const DEMO_DINNER_OPTIONS: DinnerOption[] = [
  {
    id: "d-boerewors",
    household_id: DEMO_HOUSEHOLD.id,
    title: "Boerewors & Pap Bake",
    prep_time_mins: 35,
    tags: ["SA Classic", "Budget Friendly", "Family Fav"],
    ingredients: [
      "500g Grabouw Boerewors",
      "2 cups Maize Meal (Braaipap)",
      "1 tin Chakalaka (Mild)",
      "150g Cheddar Cheese (grated)",
      "1 Onion & 2 Tomatoes",
    ],
    vote_date: todayStr,
  },
  {
    id: "d-wraps",
    household_id: DEMO_HOUSEHOLD.id,
    title: "Chicken Mayo Wraps",
    prep_time_mins: 20,
    tags: ["Quick 20m", "Kid Friendly"],
    ingredients: [
      "400g Chicken Breast Strips",
      "6 Large Flour Tortillas",
      "Tangy Mayonnaise",
      "Crisp Lettuce & Cucumber",
      "1 Avocado",
    ],
    vote_date: todayStr,
  },
  {
    id: "d-stirfry",
    household_id: DEMO_HOUSEHOLD.id,
    title: "Beef Stir-Fry & Noodles",
    prep_time_mins: 25,
    tags: ["High Protein", "1-Pan"],
    ingredients: [
      "450g Beef Strips",
      "Egg Noodles (250g)",
      "Mixed Stir-Fry Veg",
      "Soy Sauce & Honey",
      "Garlic & Ginger",
    ],
    vote_date: todayStr,
  },
  {
    id: "d-braai",
    household_id: DEMO_HOUSEHOLD.id,
    title: "Friday Braai & Roosterkoek",
    prep_time_mins: 50,
    tags: ["Braai", "Weekend Vibe"],
    ingredients: [
      "Lamb Chops & Sosaties",
      "Roosterkoek Dough Balls",
      "Mrs Ball's Chutney",
      "Potato Salad",
      "Charcoal & Firelighters",
    ],
    vote_date: todayStr,
  },
  {
    id: "d-pasta",
    household_id: DEMO_HOUSEHOLD.id,
    title: "Creamy Bacon & Mushroom Pasta",
    prep_time_mins: 30,
    tags: ["Comfort Food", "30m"],
    ingredients: [
      "500g Penne Pasta",
      "200g Diced Bacon",
      "250g Button Mushrooms",
      "250ml Fresh Cream",
      "Parmesan & Black Pepper",
    ],
    vote_date: todayStr,
  },
];

export const DEMO_DINNER_VOTES: DinnerVote[] = [
  { id: "v-1", dinner_option_id: "d-boerewors", member_id: "m-pieter", vote: "yes" },
  { id: "v-2", dinner_option_id: "d-boerewors", member_id: "m-lerato", vote: "yes" },
  { id: "v-3", dinner_option_id: "d-wraps", member_id: "m-zoe", vote: "yes" },
];

export const DEMO_GROCERIES: GroceryItem[] = [
  { id: "g-1", household_id: DEMO_HOUSEHOLD.id, item_name: "2L Full Cream Milk", is_checked: false },
  { id: "g-2", household_id: DEMO_HOUSEHOLD.id, item_name: "Albany Superior Brown Bread", is_checked: true },
  { id: "g-3", household_id: DEMO_HOUSEHOLD.id, item_name: "Rooibos Tea (80s)", is_checked: false },
];

export const DAILY_PULSE_QUESTIONS = [
  "What made you laugh today?",
  "Who helped you out this week?",
  "What is one thing you're looking forward to this weekend?",
  "If we could braai anywhere in South Africa tomorrow, where would it be?",
];

export const DEMO_PULSES: DailyPulse[] = [
  {
    id: "p-1",
    household_id: DEMO_HOUSEHOLD.id,
    member_id: "m-pieter",
    question: DAILY_PULSE_QUESTIONS[0],
    answer: "Zoe trying to teach the dog how to sit in Afrikaans and English!",
    pulse_date: todayStr,
  },
  {
    id: "p-2",
    household_id: DEMO_HOUSEHOLD.id,
    member_id: "m-lerato",
    question: DAILY_PULSE_QUESTIONS[0],
    answer: "A funny voice note from my sister about load-shedding cooking.",
    pulse_date: todayStr,
  },
  {
    id: "p-3",
    household_id: DEMO_HOUSEHOLD.id,
    member_id: "m-zoe",
    question: DAILY_PULSE_QUESTIONS[0],
    answer: "My friend dropped her pencil case and all 30 crayons rolled down the stairs!",
    pulse_date: todayStr,
  },
];

// Game 1: 30 Seconds — Mzansi Edition
export const THIRTY_SECONDS_DECKS: Record<string, string[][]> = {
  "Braai & Food": [
    ["Boerewors", "Chakalaka", "Biltong", "Koeksister", "Melktert"],
    ["Pap & Wors", "Roosterkoek", "Bunny Chow", "Bobotie", "Mrs Ball's Chutney"],
    ["Sosatie", "Potjiekos", "Vetkoek", "Malva Pudding", "Ouma Rusks"],
    ["Braaibroodjie", "Droëwors", "Amasi", "Samp & Beans", "Peppermint Crisp Tart"],
  ],
  "SA Landmarks & Big Hole": [
    ["The Big Hole", "Table Mountain", "Kruger National Park", "Robben Island", "Blyde River Canyon"],
    ["Kimberley", "Cape Point", "Drakensberg", "Sun City", "Garden Route"],
    ["Sutherland", "Addo Elephant Park", "Augrabies Falls", "Soweto Towers", "uShaka Marine World"],
  ],
  "Mzansi Slang & Pop Culture": [
    ["Lekker", "Now-now", "Eish", "Howzit", "Braai"],
    ["Shap-shap", "Bakkie", "Robot", "Takkies", "Mzansi"],
    ["Jol", "Sarmie", "Padkos", "Yebo", "Load-shedding"],
  ],
  "School & Sport": [
    ["Springboks", "Proteas", "Bafana Bafana", "Siya Kolisi", "Netball"],
    ["Cricket", "Rugby", "Athletics", "Tuckshop", "Matric"],
    ["Homework", "Assembly", "Sports Day", "Swimming Gala", "Prefect"],
  ],
};

// Game 3: Buzzer Trivia Blitz (Age-Balanced)
export interface TriviaQuestion {
  q: string;
  options: string[];
  answer: number;
}

export const BUZZER_TRIVIA: Record<"kid" | "teen" | "adult", TriviaQuestion[]> = {
  kid: [
    { q: "Which animal is the tallest on the African savanna?", options: ["Elephant", "Giraffe", "Lion", "Zebra"], answer: 1 },
    { q: "What colours are on the South African flag?", options: ["6 colours", "3 colours", "2 colours", "10 colours"], answer: 0 },
    { q: "Which Big Five animal has a horn on its nose?", options: ["Leopard", "Buffalo", "Rhino", "Lion"], answer: 2 },
    { q: "What do we call a South African barbecue?", options: ["Picnic", "Braai", "Roast", "Camp"], answer: 1 },
  ],
  teen: [
    { q: "In which South African city is The Big Hole located?", options: ["Bloemfontein", "Kimberley", "Polokwane", "Gqeberha"], answer: 1 },
    { q: "How many official languages does South Africa have?", options: ["9", "11", "12", "7"], answer: 2 },
    { q: "Which rugby team won the 2023 Rugby World Cup?", options: ["All Blacks", "Springboks", "France", "Ireland"], answer: 1 },
    { q: "What does 'padkos' mean in South Africa?", options: ["Road snacks", "School shoes", "Traffic light", "Rainy day"], answer: 0 },
  ],
  adult: [
    { q: "In what year was the Kimberley Big Hole diamond rush sparked?", options: ["1871", "1899", "1910", "1852"], answer: 0 },
    { q: "Which river forms the northern border of the Northern Cape with Namibia?", options: ["Vaal River", "Orange (Gariep) River", "Limpopo River", "Tugela River"], answer: 1 },
    { q: "Who was the first democratically elected President of South Africa?", options: ["Thabo Mbeki", "Nelson Mandela", "Desmond Tutu", "Cyril Ramaphosa"], answer: 1 },
    { q: "Which SA province is home to the Augrabies Falls?", options: ["Western Cape", "Northern Cape", "Free State", "North West"], answer: 1 },
  ],
};

// Game 4: Forehead Charades (Heads-Up Mode)
export const CHARADES_DECKS: Record<string, string[]> = {
  "African Wildlife": [
    "Charging Rhino",
    "Sneaky Leopard",
    "SpringbokPronking",
    "Flapping Flamingo",
    "Trumpeting Elephant",
    "Meerkat on Lookout",
    "Sleepy Lion",
  ],
  "SA Adverts & Catchphrases": [
    "Yebo Gogo!",
    "Nando's Peri-Peri",
    "Checkers Sixty60 Scooter",
    "Load-shedding Candle",
    "Lighting the Braai",
    "Making Rooibos Tea",
  ],
  "Sports & Actions": [
    "Scoring a Try",
    "Bowling a Yorker",
    "Riding a Bicycle",
    "Flipping a Braaibroodjie",
    "Doing the Makarena",
    "Swimming Freestyle",
  ],
  "Kids' Animals": [
    "Hopping Frog",
    "Waddling Penguin",
    "Barking Puppy",
    "Slithering Snake",
    "Galloping Horse",
    "Roaring Tiger",
  ],
};
