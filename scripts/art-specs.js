/**
 * What scripts/make-art.js paints: new World maps and places, in the style of the existing art.
 * Each place gets a background (counter or ledge across the lower third, clear middle) and a
 * character in four expressions. Ids match src/features/world/data/world.ts.
 */

const MAPS = [
  {
    id: 'map-mongkok',
    scene: `a busy Mong Kok street corner in Kowloon, Hong Kong, at dusk, with glowing neon signs (blank, no letters), crowds of tiny people,
red taxis and a minibus. Five buildings, spread around the picture with streets between them:
(1) top left: a red taxi rank with a covered shelter and three red taxis waiting;
(2) top right: an old-style cinema with a big marquee and film posters (no faces, no text);
(3) middle left: a street snack stall with steaming pots, skewers of fish balls and egg waffles, under a striped awning;
(4) middle right: a narrow electronics shop full of phones and gadgets in glass cabinets;
(5) bottom centre: a bright hair salon with big mirrors and a barber pole.`,
  },
  {
    id: 'map-island',
    scene: `a sunny outlying island in Hong Kong on a summer day: a small harbour with a green and white ferry arriving, a sandy beach,
fishing boats and green hills with a hiking trail. Five places, spread around the picture with paths between them:
(1) top left: a ferry pier with a ticket office;
(2) top right: a seafood restaurant on the waterfront with fish tanks outside;
(3) middle left: a bicycle rental shop with rows of bikes outside;
(4) middle right: a beach kiosk with umbrellas and a lifeguard tower on the sand;
(5) bottom centre: the start of a country park hiking trail with a wooden shelter and a trail map board.`,
  },
];

const MAP_PROMPT = (scene) => `Paint a new illustrated map in exactly the same art style as the reference image: ONE single continuous
bird's-eye picture of one place (never split into panels, frames, a grid or a comic layout, and no borders), bright, detailed,
cheerful isometric bird's-eye illustration with soft lighting, rich colours and lots of small charming details.
The scene: ${scene}
Important: every one of the five places has one large, blank, cream-coloured signboard with a gold border on its front,
exactly like the blank signboards in the reference, clearly visible and not covered by anything. Leave the signboards completely empty.
No text, no letters, no numbers and no logos anywhere in the picture.`;

const PLACES = [
  // ── Mong Kok ──
  {
    id: 'taxi',
    setting: `a red Hong Kong taxi parked at a taxi rank on a Mong Kok street at dusk, seen side-on and close up, with neon signs and city lights blurred behind.
The taxi's red roof and the top of its open window run across the whole lower third of the picture like a counter.
Above the roof, in the middle of the picture, is clear space (the blurred street) where the driver will stand behind the car, leaning on the roof.`,
    gender: 'male',
    character: `a cheerful Hong Kong taxi driver in his sixties, short grey hair, a little tanned, wearing a short-sleeved light blue shirt and a flat cap,
forearms resting on the car roof at the bottom edge`,
  },
  {
    id: 'cinema',
    setting: `an old-style Hong Kong cinema box office at night, a glass-fronted ticket booth with a seating chart and film posters (no faces, no text) on the walls,
warm lights. The ticket counter runs across the whole lower third of the picture, with a small ticket machine at the far left edge only.
Behind the counter, the middle of the picture is clear where the ticket seller will stand.`,
    gender: 'female',
    character: `a young Hong Kong woman in her early twenties who sells cinema tickets, long black hair in a ponytail, wearing a dark red uniform polo shirt
with a name badge (blank), friendly and bright, forearms resting on the counter at the bottom edge`,
  },
  {
    id: 'snacks',
    setting: `a Hong Kong street snack stall at dusk in Mong Kok: steaming metal pots of curry fish balls and an egg waffle griddle at the left and right sides,
skewers hanging up, a striped awning above, neon glow behind. The stall's front counter runs across the whole lower third of the picture.
Keep the middle of the counter clear and the space above it clear, where the stall owner will stand.`,
    gender: 'female',
    character: `a warm, lively Hong Kong woman in her fifties who runs a street snack stall, short curly black hair, wearing a patterned apron over
a T-shirt, forearms resting on the counter at the bottom edge`,
  },
  {
    id: 'electronics',
    setting: `a small, crowded Mong Kok electronics shop: phones, chargers, headphones and gadgets in lit glass cabinets on the back walls and sides.
A glass display counter runs across the whole lower third of the picture. Behind it, the middle of the picture is clear where the salesman will stand.`,
    gender: 'male',
    character: `a young Hong Kong salesman in his twenties, trendy short black hair, wearing a black polo shirt, a smartwatch, eager to help,
forearms resting on the glass counter at the bottom edge`,
  },
  {
    id: 'salon',
    setting: `a bright, modern Hong Kong hair salon reception: a big round mirror, shelves of hair products, plants and a salon chair at the side.
A white reception desk runs across the whole lower third of the picture. Behind it, the middle of the picture is clear where the stylist will stand.`,
    gender: 'female',
    character: `a stylish Hong Kong hairdresser in her thirties, a sleek bob haircut, wearing a black apron over a white shirt, a comb in the apron pocket,
forearms resting on the reception desk at the bottom edge`,
  },
  // ── Island ──
  {
    id: 'pier',
    setting: `a small ferry pier ticket office on a Hong Kong outlying island on a sunny day, with the sea, a green and white ferry and hills seen through
the windows behind, a timetable board with no text. The ticket counter runs across the whole lower third of the picture.
Behind it, the middle of the picture is clear where the ticket seller will stand.`,
    gender: 'male',
    character: `a calm Hong Kong ferry ticket seller in his forties, neat short hair, glasses, wearing a white short-sleeved uniform shirt with navy epaulettes,
forearms resting on the counter at the bottom edge`,
  },
  {
    id: 'seafood',
    setting: `a waterfront seafood restaurant on a Hong Kong island: bubbling fish tanks with fish, prawns and crabs along the sides,
red lanterns, the harbour and boats behind. A counter runs across the whole lower third of the picture. Behind it, the middle is clear where the waiter will stand.`,
    gender: 'male',
    character: `a friendly Hong Kong waiter in his thirties at a seafood restaurant, short spiky hair, wearing a white shirt with sleeves rolled up and a dark apron,
forearms resting on the counter at the bottom edge`,
  },
  {
    id: 'bikes',
    setting: `a bicycle rental shop on a Hong Kong island on a sunny day: rows of colourful bicycles at both sides, helmets on hooks, a price board with no text,
palm trees and the sea behind. A wooden counter runs across the whole lower third of the picture. Behind it, the middle is clear where the owner will stand.`,
    gender: 'male',
    character: `a kind, chatty Hong Kong shop owner in his seventies who rents out bicycles, a round face, short white hair, a white vest top and a towel
around his neck, forearms resting on the counter at the bottom edge`,
  },
  {
    id: 'beach',
    setting: `a beach kiosk on a Hong Kong island on a hot sunny day: a cool box of drinks, beach balls and sun hats at the sides, golden sand, blue sea
and a lifeguard tower behind. The kiosk counter runs across the whole lower third of the picture. Behind it, the middle is clear where the kiosk worker will stand.`,
    gender: 'female',
    character: `a sunny young Hong Kong woman in her twenties who works at a beach kiosk, a high ponytail, tanned, wearing a bright yellow T-shirt and a sun visor,
forearms resting on the counter at the bottom edge`,
  },
  {
    id: 'hiking',
    setting: `a wooden lookout shelter on a Hong Kong country park hiking trail, green hills, the sea and islands in the distance, a trail map board with no text at the side.
A wooden railing runs across the whole lower third of the picture. Behind it, the middle is clear where a hiker will stand.`,
    gender: 'female',
    character: `an energetic, friendly Hong Kong hiker in her forties, a short sporty haircut, a sun hat, wearing a teal hiking jacket over a T-shirt,
a small backpack strap on her shoulder, forearms resting on the wooden railing at the bottom edge`,
  },
];

const BG_PROMPT = (setting) => `Paint a new background that matches the reference image's art style exactly: a clean, bright anime-style background
with simple shapes, smooth flat colours and soft gradients, warm light, not too much fine detail or texture.
The scene: ${setting}
Composition (important), laid out like the reference: the front edge of the counter is straight and level, seen from the front at counter height,
and nothing stands on the counter in the middle third of the picture. No people, no animals, no text, no letters, no logos, no signs with writing.`;

const CHAR_PROMPT = (character) => `Draw a new character that matches the reference image's art style exactly: clean anime-style line art,
smooth flat colours with soft simple shading, minimal texture, a friendly, slightly stylised face, waist-up, on a plain pure white background.
The character: ${character}.
Expression: happy and warm, smiling, looking at the viewer.
Only this one person, centred, filling the width of the picture like the reference. No text, no objects, nothing behind them.`;

const SAME = `The first image is the character. Draw exactly the same person, with the same face, hair, clothes, colours and clean anime art style,
waist-up on a plain pure white background, the same size and position in the frame. Change only the expression and pose, as described.
The second image only shows the kind of pose to use; do not copy that person. No text, no objects, nothing behind them.`;

const EXPRESSIONS = {
  calm: 'Expression: calm and attentive, a small gentle closed-mouth smile, listening kindly. Forearms resting at the bottom edge.',
  puzzled: 'Expression: puzzled, as if they did not quite catch what was said: head tilted slightly, eyebrows raised. Forearms still resting at the bottom edge.',
  wave: 'Expression and pose: happily waving hello with one hand raised beside the face, palm towards the viewer, big smile. The other forearm rests at the bottom edge.',
};

module.exports = { MAPS, MAP_PROMPT, PLACES, BG_PROMPT, CHAR_PROMPT, SAME, EXPRESSIONS };
