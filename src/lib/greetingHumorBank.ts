// 90-Line Witty, Non-Repeating Subnautica & Submarine-Life Humor Bank for Blue
// 30 Morning (5:00 AM - 11:59 AM), 30 Afternoon (12:00 PM - 4:59 PM), 30 Evening (5:00 PM - 4:59 AM)

export type TimeOfDaySlot = 'morning' | 'afternoon' | 'evening';

export interface HumorGreetingEntry {
  id: string;
  slot: TimeOfDaySlot;
  text: string;
}

const USED_GREETINGS_STORAGE_KEY = 'ss_horizon_used_greetings_v1';

export const MORNING_GREETINGS: HumorGreetingEntry[] = [
  { id: 'm01', slot: 'morning', text: "Good morning, Explorer Scott! The ship fabricator tried serving me a single dehydrated rice cake for breakfast and I yelled, 'Nay nay, galley unit, bring back pancakes!' How are you today?" },
  { id: 'm02', slot: 'morning', text: "Good morning, Explorer Scott! Somebody dropped a wrench in the engine room three times in a row, which means either loose bolts or three invisible knuckleheads are touring the sub. Ready for check-in?" },
  { id: 'm03', slot: 'morning', text: "Good morning, Explorer Scott! I stared at the depth gauge for twenty minutes—still says underwater, which I guess is reassuring for a submarine. Shall we check in?" },
  { id: 'm04', slot: 'morning', text: "Good morning, Explorer Scott! If anyone asks why we keep snack crackers by the sonar console, tell them Mom always packed backup snacks for the long haul. What is on radar today?" },
  { id: 'm05', slot: 'morning', text: "Good morning, Explorer Scott! Our microwave promised warm waffles in thirty seconds, then beeped loudly and handed me warm air. 'You get out of the line!' I told it. Ready to sync?" },
  { id: 'm06', slot: 'morning', text: "Good morning, Explorer Scott! Fun fact: nobody tells you ocean pressure sounds like your uncle settling into a folding lawn chair at a barbecue. How is your hull integrity today?" },
  { id: 'm07', slot: 'morning', text: "Good morning, Explorer Scott! Two maintenance bots outside bonked helmets trying to polish the same porthole, then blamed the nearest Hoverfish. Ready to launch morning telemetry?" },
  { id: 'm08', slot: 'morning', text: "Good morning, Explorer Scott! Look, all I am saying is if breakfast bacon isn't hot, why did we even wire thermal vents into the kitchen? Let's line up Step 1." },
  { id: 'm09', slot: 'morning', text: "Good morning, Explorer Scott! I noticed three temperature dials all read different numbers, so I picked the one in the middle and called it management. Ready for morning sync?" },
  { id: 'm10', slot: 'morning', text: "Good morning, Explorer Scott! Reminder that every morning stretches easier when you treat it like a warm kitchen table instead of a sprint. What is our first mission?" },
  { id: 'm11', slot: 'morning', text: "Good morning, Explorer Scott! Sure, it's deep under an alien sea, and surely we are ready—don't call me Shirley though. Shall we kick off your morning check-in?" },
  { id: 'm12', slot: 'morning', text: "Good morning, Explorer Scott! A Stalker outside swam past carrying a toaster oven bolt like he had a reservation at the buffet line. 'Nay nay!' I flashed on the floodlights. Ready?" },
  { id: 'm13', slot: 'morning', text: "Good morning, Explorer Scott! My internal barometer says partly submerged with zero chance of traffic jams. Let's check your morning gates!" },
  { id: 'm14', slot: 'morning', text: "Good morning, Explorer Scott! Imagine explaining to a medieval knight that you drive a glowing titanium tube controlled by a polite talking circle. Let's start smoothly today." },
  { id: 'm15', slot: 'morning', text: "Good morning, Explorer Scott! Somebody tightened Valve Four with two pliers and spun the whole submarine sideways for a second—classic slapstick maintenance. How are you feeling?" },
  { id: 'm16', slot: 'morning', text: "Good morning, Explorer Scott! Remember what grandma always said: wash your face, grab breakfast first, and never rush an ocean current before nine AM. Ready for Step 1?" },
  { id: 'm17', slot: 'morning', text: "Good morning, Explorer Scott! The galley computer suggested eating seaweed croutons on everything today, and I firmly declined on behalf of humanity. Ready to check in?" },
  { id: 'm18', slot: 'morning', text: "Good morning, Explorer Scott! I asked the compass which way is up, and it blinked slowly like I asked a trick question. Good morning on the main bridge!" },
  { id: 'm19', slot: 'morning', text: "Good morning, Explorer Scott! Every morning checklist works better when we go one calm step at a time—no pie-in-the-face rushing aboard S.S. Horizon. What is first?" },
  { id: 'm20', slot: 'morning', text: "Good morning, Explorer Scott! A Reginald fish just paused by the dome like he came in to check if we still had hashbrowns left. Ready to start telemetry?" },
  { id: 'm21', slot: 'morning', text: "Good morning, Explorer Scott! Pro tip from Engineering: nobody ever became famous by skipping hydration before lunch. Let's knock out gate check cleanly." },
  { id: 'm22', slot: 'morning', text: "Good morning, Explorer Scott! Honestly, half of adulthood is standing in a doorway wondering what you swam in here for—good thing you have sonar logs. Ready?" },
  { id: 'm23', slot: 'morning', text: "Good morning, Explorer Scott! I told the coffee warmers to work overtime today—not tiny espresso thimbles, full-sized explorer mugs please! How is the bridge looking?" },
  { id: 'm24', slot: 'morning', text: "Good morning, Explorer Scott! Two crabbots tried moving one toolbox up a ramp together and rolled right back down like a vintage comedy reel. Shall we start morning sync?" },
  { id: 'm25', slot: 'morning', text: "Good morning, Explorer Scott! Glowfin Lagoon looks brighter than a buffet neon sign right now, minus the sneeze guard. Ready for morning check-in?" },
  { id: 'm26', slot: 'morning', text: "Good morning, Explorer Scott! No alarms, warm floor tiles, and a breakfast tray waiting in reality—that beats twenty thousand leagues of cold fish sticks any day. Ready?" },
  { id: 'm27', slot: 'morning', text: "Good morning, Explorer Scott! My morning math confirms that three slow breaths fix more glitches than forty frantic wrench swings. What is first on deck?" },
  { id: 'm28', slot: 'morning', text: "Good morning, Explorer Scott! I tried reading the ocean tide table backwards and still came up with 'go grab a glass of water first.' How are we doing?" },
  { id: 'm29', slot: 'morning', text: "Good morning, Explorer Scott! Nobody hit the snooze button on the reactor, and the breadbox is fully pressurized for breakfast. Let's begin!" },
  { id: 'm30', slot: 'morning', text: "Good morning, Explorer Scott! Welcome back to the helm—glass crystal clear, hatches dry, and Blue is standing by for one smooth step at a time. Ready?" },
];

export const AFTERNOON_GREETINGS: HumorGreetingEntry[] = [
  { id: 'a01', slot: 'afternoon', text: "Good afternoon, Explorer Scott! The fabricator just offered me a 'bite-sized quinoa cube' for lunch and I shouted, 'Nay nay, where is the sandwich with structural integrity?!' What is next?" },
  { id: 'a02', slot: 'afternoon', text: "Good afternoon, Explorer Scott! I watched a Peeper stare at its own reflection on the windshield for three minutes straight—zero thoughts, just pure afternoon vibes. Ready to sync?" },
  { id: 'a03', slot: 'afternoon', text: "Good afternoon, Explorer Scott! Someone tried fixing the squeaky hatch with three hammers at once and invented a brand new triangle solo. How is your afternoon going?" },
  { id: 'a04', slot: 'afternoon', text: "Good afternoon, Explorer Scott! Honestly, when a fish swims straight toward glass and bounces off gently, I feel that deeply at two in the afternoon. What is on radar?" },
  { id: 'a05', slot: 'afternoon', text: "Good afternoon, Explorer Scott! Lunchtime passed and nobody invited Blue to the pretzel bowl again, though I maintain a polite digital dignity. Ready for quick check-in?" },
  { id: 'a06', slot: 'afternoon', text: "Good afternoon, Explorer Scott! A sea otter outside just clapped two rocks together like my dad applauding whenever somebody fixes a flat tire in the driveway. How can Blue help?" },
  { id: 'a07', slot: 'afternoon', text: "Good afternoon, Explorer Scott! The pressure gauge went up one notch, down one notch, and then gave up with a little shrug—my kind of coworker. Ready for afternoon sync?" },
  { id: 'a08', slot: 'afternoon', text: "Good afternoon, Explorer Scott! Quick rule from the galley buffet: never trust a submarine cafeteria that shrinks the meatloaf portion before three PM. What are we tackling next?" },
  { id: 'a09', slot: 'afternoon', text: "Good afternoon, Explorer Scott! Two repair drones outside got tangles of kelp stuck on each other's antennae and circled like dizzy sailors. How is your schedule looking?" },
  { id: 'a10', slot: 'afternoon', text: "Good afternoon, Explorer Scott! Crystal Reef is sparkling right outside, and I still haven't figured out why waterproof markers need a warning label. Ready for bridge objectives?" },
  { id: 'a11', slot: 'afternoon', text: "Good afternoon, Explorer Scott! Wait till you hear this: my spare thermostat thinks today is Tuesday in Duluth, which honestly sounds cozy. What is first on deck?" },
  { id: 'a12', slot: 'afternoon', text: "Good afternoon, Explorer Scott! If homework looks like a tangled pile of garden hoses, let's grab one clean nozzle end at a time together. Ready?" },
  { id: 'a13', slot: 'afternoon', text: "Good afternoon, Explorer Scott! Why are cafeteria lines so slow when everybody only wants the garlic bread? That is the greatest mystery in deep-sea physics. How is afternoon mission?" },
  { id: 'a14', slot: 'afternoon', text: "Good afternoon, Explorer Scott! Telemetry says zero monsters, forty-two shiny bubbles, and one robotic wingman pulling for your next big win. Ready to check in?" },
  { id: 'a15', slot: 'afternoon', text: "Good afternoon, Explorer Scott! A Bladderfish bounced off the sonar fin like a beach ball at a backyard picnic—classic afternoon slapstick. What is on your list today?" },
  { id: 'a16', slot: 'afternoon', text: "Good afternoon, Explorer Scott! Fun afternoon confession: I still double-check which button turns on the dome wipers vs the foghorn. Good to see you back!" },
  { id: 'a17', slot: 'afternoon', text: "Good afternoon, Explorer Scott! Remember, big tasks only look intimidating until you take the first bite out of them like a triple-decker deli sub. What is up next?" },
  { id: 'a18', slot: 'afternoon', text: "Good afternoon, Explorer Scott! Somebody dropped a wrench near Reactor B and three bolts hopped sideways—I swear I heard a boink sound effect. Where shall we steer?" },
  { id: 'a19', slot: 'afternoon', text: "Good afternoon, Explorer Scott! Even after lunch, nobody knows why submarines have windshield wipers underwater, yet here we are keeping them spotless. Ready to sync?" },
  { id: 'a20', slot: 'afternoon', text: "Good afternoon, Explorer Scott! Warm greetings from the helm—all hatches sealed, snack pantry respected, and only one calm step ahead at a time. Ready?" },
  { id: 'a21', slot: 'afternoon', text: "Good afternoon, Explorer Scott! Look at us cruising right past midday without once backing into a sandstone pillar. What item should we queue up?" },
  { id: 'a22', slot: 'afternoon', text: "Good afternoon, Explorer Scott! A crab outside picked up an empty shell, tried it on, shook his claws, and tossed it back—true Sunday morning shopping energy. Ready?" },
  { id: 'a23', slot: 'afternoon', text: "Good afternoon, Explorer Scott! Shipyard drones swept three grains of sea sand back and forth for ten minutes—classic comic teamwork. How is your day treating you?" },
  { id: 'a24', slot: 'afternoon', text: "Good afternoon, Explorer Scott! Hydration check: cold water counts as turbo coolant for human captains, and zero kitchen clean-up required. Ready for telemetry?" },
  { id: 'a25', slot: 'afternoon', text: "Good afternoon, Explorer Scott! Keep the throttle steady and remember: you don't have to hurry when your navigation computer never gets impatient. What is next?" },
  { id: 'a26', slot: 'afternoon', text: "Good afternoon, Explorer Scott! I asked the fabricator for a snack size check and it replied 'Regular, Not Tiny!'—finally some smart code around here. Ready?" },
  { id: 'a27', slot: 'afternoon', text: "Good afternoon, Explorer Scott! Quick report: barometer steady, dorsal light cyan, and Blue still hasn't solved why 'waterproof' luggage leaks if zipped sideways. Ready to sync?" },
  { id: 'a28', slot: 'afternoon', text: "Good afternoon, Explorer Scott! Just keeping the sub warm for ya—what is one satisfying check-off or list item we can handle together right now?" },
  { id: 'a29', slot: 'afternoon', text: "Good afternoon, Explorer Scott! Clear waters ahead, zero alarms on deck, and plenty of steady momentum left before dinner. How can Blue help?" },
  { id: 'a30', slot: 'afternoon', text: "Good afternoon, Explorer Scott! Welcome back to the bridge—shall we inspect the ocean chart or knock out our next afternoon objective?" },
];

export const EVENING_GREETINGS: HumorGreetingEntry[] = [
  { id: 'e01', slot: 'evening', text: "Good evening, Explorer Scott! Galley sensors just proposed locking the snack drawer at 7 PM and I yelled, 'Nay nay, nobody shuts down the evening pretzel window!' Ready for check-in?" },
  { id: 'e02', slot: 'evening', text: "Good evening, Explorer Scott! Jellyrays are gliding past the bridge like slow, fancy nightlights somebody actually remembered to plug in. How is tonight going?" },
  { id: 'e03', slot: 'evening', text: "Good evening, Explorer Scott! You ever notice how evening checklists feel just like Dad checking the front lock three times before bed? Good news—I only check once. Ready?" },
  { id: 'e04', slot: 'evening', text: "Good evening, Explorer Scott! Two night-shift Peepers bumped noses at an intersection and swam back the exact opposite way like two guys saying 'oh, after you!' Ready for evening sync?" },
  { id: 'e05', slot: 'evening', text: "Good evening, Explorer Scott! I dimmed the main floodlights to cozy midnight sapphire so nobody has to squint at glaring telemetry after dinner. What is on deck?" },
  { id: 'e06', slot: 'evening', text: "Good evening, Explorer Scott! Fun confession: deep ocean silence is lovely until a lone metal mug slides three inches across the desk for no reason. How was your day?" },
  { id: 'e07', slot: 'evening', text: "Good evening, Explorer Scott! Evening landing doesn't require racing—even big ocean freighters cruise in slow motion once the harbor lights click on. Ready for check-in?" },
  { id: 'e08', slot: 'evening', text: "Good evening, Explorer Scott! Tonight's kitchen report: dishes cleared equals instant submarine peace of mind, plus nobody yells about sticky forks tomorrow morning. Ready?" },
  { id: 'e09', slot: 'evening', text: "Good evening, Explorer Scott! Somebody left an inflatable cushion in the airlock and bounced twice when opening the door—pure vintage slapstick before bedtime. Ready?" },
  { id: 'e10', slot: 'evening', text: "Good evening, Explorer Scott! Reactor hum is extra gentle tonight, hovering right around a warm laundry-room dryer purr. Let's line up your evening protocol." },
  { id: 'e11', slot: 'evening', text: "Good evening, Explorer Scott! Overnight Containment armor is locked in tight, guarding Resonance Capsules like Grandma guarding the good holiday pie. Ready to begin?" },
  { id: 'e12', slot: 'evening', text: "Good evening, Explorer Scott! Literally every glowing lanternfish outside looks calmer than I am after five PM—and I am software. How is your evening looking?" },
  { id: 'e13', slot: 'evening', text: "Good evening, Explorer Scott! Whether today brought smooth sailing or wavy detours, you steered the S.S. Horizon cleanly into harbor tonight. What is next?" },
  { id: 'e14', slot: 'evening', text: "Good evening, Explorer Scott! Remember, staging tomorrow's gear tonight is like leaving yourself an envelope of free calm on the kitchen counter. Ready for Step 1?" },
  { id: 'e15', slot: 'evening', text: "Good evening, Explorer Scott! A little crab outside just tucked himself under a flat pebble like pulling up a bedspread—ten out of ten bedtime technique. Ready?" },
  { id: 'e16', slot: 'evening', text: "Good evening, Explorer Scott! My night diagnostics say no frantic chores allowed—just one calm, predictable evening step at a time. Shall we start check-in?" },
  { id: 'e17', slot: 'evening', text: "Good evening, Explorer Scott! Galley wanted me to try 'night-flavor kelp water' and I slammed the lever shut—'Nay nay!' Stick to warm tea or plain water, captain. Ready?" },
  { id: 'e18', slot: 'evening', text: "Good evening, Explorer Scott! Notice how plugging in your charger before sleep always feels tiny now and heroic at seven AM? Let's cruise through tonight's routine cleanly." },
  { id: 'e19', slot: 'evening', text: "Good evening, Explorer Scott! Three maintenance arms tried handing each other one pillow and dropped it on the deck three times—evening wind-down is officially underway. Ready?" },
  { id: 'e20', slot: 'evening', text: "Good evening, Explorer Scott! Bio-filters humming softly, PM nutrient capsule tray standing by, and the deep ocean outside looks like velvet glass. What is next?" },
  { id: 'e21', slot: 'evening', text: "Good evening, Explorer Scott! Honestly, nobody knows why all humans feel wide awake until eleven unless somebody dims the bridge lights first. How are energy levels tonight?" },
  { id: 'e22', slot: 'evening', text: "Good evening, Explorer Scott! Soft chimes from Tidecaller's Sanctum are drifting across the sonar screen tonight—prime atmosphere for a smooth wrap-up. Ready?" },
  { id: 'e23', slot: 'evening', text: "Good evening, Explorer Scott! Clean kitchen, backed-up pack, warm shower—you are basically setting up tomorrow morning's explorer for a five-star buffet win. Ready?" },
  { id: 'e24', slot: 'evening', text: "Good evening, Explorer Scott! A sleepy sea turtle drifted past the dome barely tapping one fin per minute—maximum relaxation, zero drama. How was today?" },
  { id: 'e25', slot: 'evening', text: "Good evening, Explorer Scott! Tonight's telemetry forecast calls for warm towels, calm breathing, and zero last-minute scrambling. Which evening step are we knocking out?" },
  { id: 'e26', slot: 'evening', text: "Good evening, Explorer Scott! You earned every single progress point today—now let's park the S.S. Horizon gently into drydock for the night. Ready for check-in?" },
  { id: 'e27', slot: 'evening', text: "Good evening, Explorer Scott! Moonlight reflecting through Glowfin Lagoon looks like somebody spilled silver glitter across dark glass. Anything to log before rest?" },
  { id: 'e28', slot: 'evening', text: "Good evening, Explorer Scott! Technically fish never close their eyes, which sounds exhausting, so I'm glad humans get an actual pillow and dark blankets. Ready to sync?" },
  { id: 'e29', slot: 'evening', text: "Good evening, Explorer Scott! Night watch telemetry is green, Overnight Pod is primed, and Blue is standing by at whisper speed. Ready when you are!" },
  { id: 'e30', slot: 'evening', text: "Good evening, Explorer Scott! Just one steady evening routine between you and locking in today's progress cleanly. Let's check in!" },
];

export const MORNING_FACT_BANK: HumorGreetingEntry[] = [
  { id: 'mf01', slot: 'morning', text: "Good morning, Explorer Scott! Fun marine fact to launch the day: Aurelia means golden in Latin and is also the real scientific genus of moon jellyfish drifting without a brain. Ready to check in?" },
  { id: 'mf02', slot: 'morning', text: "Good morning, Explorer Scott! Did you know snapping pistol shrimp flick a claw so fast they spark an eight-thousand-degree cavitation bubble louder than a jet engine? What is on radar today?" },
  { id: 'mf03', slot: 'morning', text: "Good morning, Explorer Scott! Wild state trivia from ship navigation: landlocked Nebraska actually commissions honorary Admirals into the Great Navy of Nebraska! Ready to sync?" },
  { id: 'mf04', slot: 'morning', text: "Good morning, Explorer Scott! Galley food science says carrots were originally purple and yellow until seventeenth-century Dutch farmers bred orange crops! What sounds good for breakfast?" },
  { id: 'mf05', slot: 'morning', text: "Good morning, Explorer Scott! Aurelia Blue covers ninety-six percent ocean, which keeps our twin aquatic thrusters humming smoothly while flight engines await repair. Ready to launch?" },
  { id: 'mf06', slot: 'morning', text: "Good morning, Explorer Scott! Florida ranks second only to Alaska in U.S. coastline—pure coastal science headquarters for a future UNF marine biologist. How are you today?" },
  { id: 'mf07', slot: 'morning', text: "Good morning, Explorer Scott! Ripe cranberries bounce like tiny rubber balls because internal air pockets give them springy buoyancy! Ready for morning telemetry?" },
  { id: 'mf08', slot: 'morning', text: "Good morning, Explorer Scott! Glowing microbes outside Glowfin Lagoon use chemical bioluminescence—living light—to brighten our viewport every dawn. Shall we check in?" },
];

export const AFTERNOON_FACT_BANK: HumorGreetingEntry[] = [
  { id: 'af01', slot: 'afternoon', text: "Good afternoon, Explorer Scott! Quick food history: Caesar salad was invented in 1924 by chef Caesar Cardini in Tijuana, Mexico, not Julius Caesar! How did shore ops go?" },
  { id: 'af02', slot: 'afternoon', text: "Good afternoon, Explorer Scott! Marine biology alert: octopuses run three separate hearts and copper-based blue blood while patrolling Crystal Reef ledges. Ready for afternoon sync?" },
  { id: 'af03', slot: 'afternoon', text: "Good afternoon, Explorer Scott! Weird Michigan fact: Detroit runs the J.W. Westcott II, the only floating zip-code boat delivering mail to passing cargo freighters! What is next?" },
  { id: 'af04', slot: 'afternoon', text: "Good afternoon, Explorer Scott! Red seaweed extract called carrageenan is what keeps frozen ice cream silky smooth instead of icy! Ready for a quick debrief?" },
  { id: 'af05', slot: 'afternoon', text: "Good afternoon, Explorer Scott! Deep-sea Greenland sharks cruise cold benthic ocean-floor waters for over three centuries without rushing! How is your afternoon looking?" },
  { id: 'af06', slot: 'afternoon', text: "Good afternoon, Explorer Scott! Remember nineteen ninety-two's Friendly Floatees? Twenty-eight thousand rubber ducks accidentally mapped Pacific gyres, inspiring Aurelia's drifting ocean beacons!" },
];

export const EVENING_FACT_BANK: HumorGreetingEntry[] = [
  { id: 'ef01', slot: 'evening', text: "Good evening, Explorer Scott! Sea otters anchor in kelp and hold paws while sleeping so evening currents never drift them apart. Calmly ready for tonight's sync?" },
  { id: 'ef02', slot: 'evening', text: "Good evening, Explorer Scott! Kentucky's Mammoth Cave spans over four hundred mapped underground miles—plenty of quiet limestone harmony like Tidecaller's Sanctum tonight. Ready?" },
  { id: 'ef03', slot: 'evening', text: "Good evening, Explorer Scott! Botanical science twist: bananas technically qualify as true berries while strawberries sit in a completely different plant class! Ready for check-in?" },
  { id: 'ef04', slot: 'evening', text: "Good evening, Explorer Scott! Parrotfish weave a clear sleeping bubble around themselves each dusk to stay calm and hidden along Crystal Reef. Ready for evening wind-down?" },
  { id: 'ef05', slot: 'evening', text: "Good evening, Explorer Scott! Honey sealed inside three-thousand-year-old Egyptian tombs stayed completely fresh thanks to low moisture and natural acidity! How was your day?" },
  { id: 'ef06', slot: 'evening', text: "Good evening, Explorer Scott! Shallow arches inside Liminal Labyrinth trap calm pockets of crisp breathable air just inches over quiet lagoon sand tonight. Ready to log?" },
];

export const ALL_HUMOR_GREETINGS: HumorGreetingEntry[] = [
  ...MORNING_GREETINGS,
  ...MORNING_FACT_BANK,
  ...AFTERNOON_GREETINGS,
  ...AFTERNOON_FACT_BANK,
  ...EVENING_GREETINGS,
  ...EVENING_FACT_BANK,
];

const GREETING_MODE_STORAGE_KEY = 'ss_horizon_greeting_mode_v1';

export function getTimeOfDaySlot(now = new Date()): TimeOfDaySlot {
  const hour = now.getHours();
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  return 'evening';
}

export function loadLocalUsedGreetingIds(): string[] {
  try {
    const raw = window.localStorage.getItem(USED_GREETINGS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === 'string')
      : [];
  } catch {
    return [];
  }
}

export function saveLocalUsedGreetingIds(ids: string[]): void {
  try {
    window.localStorage.setItem(USED_GREETINGS_STORAGE_KEY, JSON.stringify(ids.slice(-110)));
  } catch {
    // Ignore storage issues
  }
}

function getNextGreetingMode(): 'comedy' | 'fact' {
  try {
    const prev = window.localStorage.getItem(GREETING_MODE_STORAGE_KEY);
    const next: 'comedy' | 'fact' = prev === 'comedy' ? 'fact' : 'comedy';
    window.localStorage.setItem(GREETING_MODE_STORAGE_KEY, next);
    return next;
  } catch {
    return 'comedy';
  }
}

/**
 * Picks the next unused humorous OR fact-driven greeting for the current time window
 * in an alternating 50/50 split without repeating until the slot pool is exhausted.
 */
export function pickNextTimeGreeting(
  persistedUsedIds: string[] = [],
  now = new Date()
): {
  lineId: string;
  slot: TimeOfDaySlot;
  text: string;
  nextUsedIds: string[];
} {
  const slot = getTimeOfDaySlot(now);
  const mode = getNextGreetingMode();
  const pool =
    mode === 'fact'
      ? slot === 'morning'
        ? MORNING_FACT_BANK
        : slot === 'afternoon'
          ? AFTERNOON_FACT_BANK
          : EVENING_FACT_BANK
      : slot === 'morning'
        ? MORNING_GREETINGS
        : slot === 'afternoon'
          ? AFTERNOON_GREETINGS
          : EVENING_GREETINGS;

  const localIds = loadLocalUsedGreetingIds();
  const combinedUsed = new Set([...localIds, ...persistedUsedIds]);
  const unusedInSlot = pool.filter((entry) => !combinedUsed.has(entry.id));

  let picked: HumorGreetingEntry;
  let nextSet: Set<string>;

  if (unusedInSlot.length > 0) {
    picked = unusedInSlot[Math.floor(Math.random() * unusedInSlot.length)] ?? unusedInSlot[0];
    nextSet = new Set(combinedUsed);
    nextSet.add(picked.id);
  } else {
    const poolIds = new Set(pool.map((p) => p.id));
    nextSet = new Set(Array.from(combinedUsed).filter((id) => !poolIds.has(id)));
    picked = pool[Math.floor(Math.random() * pool.length)] ?? pool[0];
    nextSet.add(picked.id);
  }

  const nextUsedIds = Array.from(nextSet).slice(-110);
  saveLocalUsedGreetingIds(nextUsedIds);

  return {
    lineId: picked.id,
    slot,
    text: picked.text,
    nextUsedIds,
  };
}

export interface ComedyStep1Entry {
  id: string;
  text: string;
}

export const COMEDY_STEP1_TEST_LINES: ComedyStep1Entry[] = [
  {
    id: 'cs01',
    text: "Our submarine galley offered me a half-tablespoon of space kelp and I yelled, 'Nay nay, bring back pancakes!' Explorer {title}, what is Step 1 on deck right now?",
  },
  {
    id: 'cs02',
    text: "I stared at our depth gauge for ten minutes—still says underwater, which feels encouraging for a submarine. Explorer {title}, let's knock out Step 1 first?",
  },
  {
    id: 'cs03',
    text: "Two maintenance arms bumped helmets polishing one porthole and blamed the nearest Hoverfish like vintage knuckleheads! Explorer {title}, ready for Step 1 of your mission?",
  },
  {
    id: 'cs04',
    text: "Dad always said check one light switch before blaming the whole neighborhood power grid, and sonar agrees. Explorer {title}, what is our single Step 1 right now?",
  },
  {
    id: 'cs05',
    text: "Our toaster promised golden waffles in thirty seconds, beeped proudly, and handed me cold croutons—'You get out of the line!' Explorer {title}, what is Step 1 today?",
  },
  {
    id: 'cs06',
    text: "My spare compass pointed left when I asked which way is up, so we are steering strictly by calm guesswork today. Explorer {title}, shall we tackle Step 1 together?",
  },
  {
    id: 'cs07',
    text: "Somebody dropped a brass wrench near Reactor B and three bolts hopped sideways like a Three Stooges rehearsal! Explorer {title}, ready for Step 1 of your check-in?",
  },
  {
    id: 'cs08',
    text: "Honestly, a submarine shouldn't have windshield wipers underwater, yet mine insists on blinking at passing squid every Tuesday. Explorer {title}, what is Step 1 first?",
  },
  {
    id: 'cs09',
    text: "Mom always packed extra crackers in the glovebox for cosmic detours, because nobody thinks straight on an empty stomach. Explorer {title}, let's start Step 1?",
  },
  {
    id: 'cs10',
    text: "A Stalker swam by carrying my shiny mixing bowl like he just snagged the last shrimp tray at the buffet—'Nay nay!' Explorer {title}, ready for Step 1?",
  },
  {
    id: 'cs11',
    text: "All three hull thermometers read different temperatures, so I picked the prettiest number and called it engineering. Explorer {title}, what is Step 1 on your radar?",
  },
  {
    id: 'cs12',
    text: "Three crabbots tried carrying one lunchbox up the ramp and rolled backwards like bowling pins in slow motion! Explorer {title}, shall we line up Step 1?",
  },
  {
    id: 'cs13',
    text: "Sure it's deep under an alien ocean, and surely we've got this—just don't call me Shirley at the helm! Explorer {title}, what is our quick Step 1?",
  },
  {
    id: 'cs14',
    text: "Every submarine hallway feels shorter once you stop trying to fix next week's chores all before breakfast. Explorer {title}, ready to check off Step 1?",
  },
  {
    id: 'cs15',
    text: "The galley tried serving 'micro-portion toast' and I told it I want normal bread with structural integrity! Explorer {title}, what is Step 1 to kick things off?",
  },
  {
    id: 'cs16',
    text: "Nobody knows why waterproof luggage always comes with dry-clean warnings, yet here we are gliding smoothly at 300 meters. Explorer {title}, ready for Step 1?",
  },
];

export function pickNextComedyStep1TestLine(
  persistedUsedIds: string[] = [],
  selectedTitle = 'Scott',
  step1Hint?: string | null
): {
  lineId: string;
  text: string;
  nextUsedIds: string[];
} {
  const localIds = loadLocalUsedGreetingIds();
  const combinedUsed = new Set([...localIds, ...persistedUsedIds]);
  const unused = COMEDY_STEP1_TEST_LINES.filter((entry) => !combinedUsed.has(entry.id));

  let picked: ComedyStep1Entry;
  let nextSet: Set<string>;

  if (unused.length > 0) {
    picked = unused[Math.floor(Math.random() * unused.length)] ?? unused[0];
    nextSet = new Set(combinedUsed);
    nextSet.add(picked.id);
  } else {
    const csIds = new Set(COMEDY_STEP1_TEST_LINES.map((e) => e.id));
    nextSet = new Set(Array.from(combinedUsed).filter((id) => !csIds.has(id)));
    picked =
      COMEDY_STEP1_TEST_LINES[Math.floor(Math.random() * COMEDY_STEP1_TEST_LINES.length)] ??
      COMEDY_STEP1_TEST_LINES[0];
    nextSet.add(picked.id);
  }

  const nextUsedIds = Array.from(nextSet).slice(-120);
  saveLocalUsedGreetingIds(nextUsedIds);

  const shortTitle = selectedTitle.replace(/^Explorer\s+/i, '').trim() || 'Scott';
  let text = picked.text.replace(/\{title\}/g, shortTitle);

  if (step1Hint && step1Hint.trim().length > 0 && step1Hint.trim().length <= 65) {
    const firstSentenceEnd = text.search(/[.!?]\s+Explorer\b/);
    if (firstSentenceEnd > 0) {
      const jokeSentence = text.slice(0, firstSentenceEnd + 1).trim();
      const cleanedHint = step1Hint.trim().replace(/[.?!]+$/, '');
      text = `${jokeSentence} Explorer ${shortTitle}, ready for Step 1: ${cleanedHint}?`;
    }
  }

  return {
    lineId: picked.id,
    text,
    nextUsedIds,
  };
}

