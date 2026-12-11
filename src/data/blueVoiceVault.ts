// Standalone, 100% static "Ship Theater" Blue Voice Vault (4–5 comedic deck variants per slot)
// Zero dynamic dates, clock times, brackets, or asterisks so gemini-3.8-flash-tts
// hits its pure_v7_ IndexedDB audio cache permanently after first playback at $0 replay cost.

export const VAULT_DECK_STORAGE_KEY = 'horizon_vault_deck_v1';
export const QUOTA_SAVER_VAULT_STORAGE_KEY = 'horizon_quota_saver_vault_mode_v1';
export const QUOTA_SAVER_VAULT_EVENT = 'ss-horizon-quota-saver-changed';

export type BlueVoiceVaultCategory =
  | 'morning_greetings'
  | 'afternoon_greetings'
  | 'evening_greetings'
  | 'routine_openers'
  | 'routine_steps'
  | 'step_confirmations'
  | 'system_and_modes'
  | 'call_your_shot_prompt'
  | 'call_your_shot_complete'
  | 'prosthetic_gear_check'
  | 'act_clt_trap_check'
  | 'stage2_self_cue'
  | 'stage2_cluster'
  | 'stage3_single_cue'
  | 'stage1_downshift'
  | 'bedtime_step7_ifthen'
  | 'shower_copilot_intro'
  | 'shower_copilot_scalp_halfway'
  | 'shower_copilot_exit_ready'
  | 'stage0_copilot_openers'
  | 'stage0_ab_choices'
  | 'study_sprint_quiet_start'
  | 'study_sprint_checkin_5m'
  | 'help_copilot_engage'
  | 'stall_checkin_prompt'
  | 'stall_snooze_ack'
  | 'stall_shrink_2m'
  | 'redirect_mild_wit'
  | 'rush_catch_mild_wit'
  | 'buoyancy_beacon_unlock'
  | 'marine_biology_and_fishing'
  | 'aurelia_planet_lore'
  | 'weird_state_facts'
  | 'crazy_food_facts'
  | 'field_facts';

export type RoutineOpenerKey = 'A' | 'B' | 'C' | 'D' | 'E';

export type RoutineStepKey =
  | 'A1'
  | 'A2'
  | 'A3'
  | 'A4'
  | 'A5'
  | 'A6'
  | 'A7'
  | 'A8'
  | 'A9'
  | 'A10'
  | 'A11'
  | 'A12'
  | 'A13'
  | 'A14'
  | 'A15'
  | 'B1'
  | 'B2'
  | 'B3'
  | 'B4'
  | 'C1'
  | 'C2'
  | 'C3'
  | 'C4'
  | 'C5'
  | 'C6'
  | 'C7'
  | 'C8'
  | 'C9'
  | 'C10'
  | 'C11'
  | 'D1'
  | 'D2'
  | 'D3'
  | 'D4'
  | 'D5'
  | 'E1'
  | 'E2'
  | 'E3'
  | 'E4'
  | 'E5'
  | 'E6'
  | 'E7'
  | 'E8'
  | 'E9'
  | 'E10'
  | 'E11'
  | 'E12';

export type SystemModeStepKey =
  | 'sanctum_enter'
  | 'sanctum_exit'
  | 'text_only'
  | 'sensor_desync';

export interface VaultScriptDrawResult {
  text: string;
  variantIndex: number;
  totalVariants: number;
  deckKey: string;
}

// Morning Check-In greetings prompting Title, Name, Day, Date, Time, Weather, and Schedule.
export const MORNING_GREETINGS: readonly string[] = [
  "Good morning, Explorer! Before the galley tries serving dehydrated kelp toast again, sound off with your title, name, day, date, time, local weather, and today's schedule.",
  "Alllllrighty then, welcome to the morning bridge! Check your real console and transmit your title, name, day, date, time, weather report, and schedule.",
  "Morning telemetry is standing by for a future UNF marine biologist. Give me your title, name, day, date, time, weather, and schedule so we can launch.",
  "I stared at our depth gauge for twenty minutes and it still reads underwater, which feels encouraging. Sound off with your title, name, day, date, time, weather, and schedule.",
  "Our fabricator offered half a rice cake for breakfast and I yelled, Nay nay, bring back real pancakes! Check in with your title, name, day, date, time, weather, and schedule.",
  "Fun fact while we warm the sonar: pineapples actually take two whole years to grow on a plant. Ready when you are with your title, name, day, date, time, weather, and schedule.",
  "Morning comms are crisp, hatches are dry, and nobody bumped the coffee table yet. Give me your title, name, day, date, time, local weather, and today's schedule.",
  "Sure, it is early under an alien ocean, and surely we are awake, just do not call me Shirley. Report your title, name, day, date, time, weather, and schedule.",
  "Two maintenance bots outside bonked helmets trying to polish one porthole, leaving our hull delighted, devastated, and dilapidated. Check in with title, name, day, date, time, weather, and schedule.",
  "Dad always said you check the porch thermometer before picking a jacket, so let us run morning sync. State your title, name, day, date, time, weather, and schedule.",
  "Florida has more coastline than every state except Alaska, which makes it prime marine biology territory. Sound off with your title, name, day, date, time, weather, and schedule.",
  "Anomalous tide readings are completely calm outside Glowfin Lagoon this morning. Please confirm your title, name, day, date, time, weather, and schedule.",
  "My morning routine math says breakfast tastes twice as good when you do not sprint through the hallway. Transmit your title, name, day, date, time, weather, and schedule.",
  "Nobody knows why waterproof luggage comes with dry-clean warnings, yet here we are running meticulous bridge checks. Give me title, name, day, date, time, weather, and schedule.",
  "Weird state fact from the ship almanac: Maine is the only state whose name has just one syllable. Let us open the day with your title, name, day, date, time, weather, and schedule.",
];

// Afternoon Check-In greetings prompting Title, Time, and quick debrief.
export const AFTERNOON_GREETINGS: readonly string[] = [
  "Good afternoon on the bridge! Check your clock and give me your title, current time, and a quick debrief on how school went.",
  "Welcome back from shore operations, Explorer! Sound off with your title, the current time, and a quick afternoon debrief.",
  "Our lunch fabricator suggested a tiny quinoa cube and I shouted, Nay nay, bring a real sandwich! Tell me your title, current time, and quick debrief.",
  "Afternoon sonar shows calm water and zero textbook emergencies. Report your title, current time, and a quick debrief from today.",
  "I watched a Peeper stare at its reflection for three minutes straight, pure afternoon energy. Check in with your title, the time, and a quick debrief.",
  "Weird state trivia: Ohio is the only U.S. state with a non-rectangular swallowtail flag. Give me your title, current time, and your post-school debrief.",
  "Like a glove, the S.S. Horizon is parked right where you left her this morning. Sound off with your title, the time, and a quick afternoon debrief.",
  "Somebody dropped a brass wrench near Reactor B and three bolts hopped sideways like a slapstick rehearsal. Report your title, current time, and today's debrief.",
  "Just the facts from the afternoon bridge: hull steady, snack drawer respected, and Blue is listening. Give me your title, time, and a quick debrief.",
  "Jacksonville covers more land area than any other city in the lower forty-eight states, plenty of room for UNF labs. Share your title, current time, and quick debrief.",
];

// Evening / Nightly Lockdown greetings under the Zero-Media Distraction Shield.
export const EVENING_GREETINGS: readonly string[] = [
  "Good evening, Explorer, the Zero-Media Distraction Shield is active for calm wind-down. Sound off with your title, today's date, and current time.",
  "Harbor lights are dimmed to midnight sapphire under the Distraction Shield. Confirm your title, date, and current time so we can begin evening protocol.",
  "All quiet on the evening bridge, no alarms and no screens rushing us. State your title, today's date, and current time to sync.",
  "Two night-shift Peepers met at an intersection and both backed up politely saying, Oh, after you. Give me your title, date, and current time.",
  "Galley sensors tried locking the evening snack drawer and I yelled, Nay nay, leave the pretzels in peace! Report your title, date, and current time.",
  "The Distraction Shield keeps evening telemetry calm, meticulous, and clutter-free. Sound off with your title, today's date, and current time.",
  "Dad used to check the front door lock three times before bed, though I promise to verify sync just once. State your title, date, and current time.",
  "Jellyrays are drifting past the viewport like slow sapphire nightlights. Check in with your title, today's date, and the current time.",
  "Evening reactor hum sounds like a warm clothes dryer down the hall. Confirm your title, date, and current time under the Distraction Shield.",
  "Night-watch telemetry is ready whenever you are, Explorer. Sound off with your title, today's date, and current time.",
];

// Theater Routine Openers (4-5 playful in-universe conversational riffs per protocol A-E)
export const ROUTINE_OPENERS: Record<RoutineOpenerKey, readonly string[]> = {
  A: [
    'Morning Launch hatch unsealed! Before we blast off for shore duty, let us fire up your bio-reactor with real breakfast first—what sounds good in the galley today?',
    'All aboard the Morning bridge, Explorer! We fuel the galley first with zero hallway sprinting—tell me when the stoves are humming!',
    'Submarine turbines warming up nicely! Galley law says real breakfast comes aboard strictly before any capsules—ready to build a solid plate?',
    'Bright sapphire horizon outside and zero traffic down here! Let us kick off Morning Launch calmly—starting right in the galley.',
    'Morning Launch engaged! Ovens are standing by and your exo-suit awaits once the bio-reactor gets real fuel—what is cooking?',
  ],
  B: [
    'Afternoon Sensor Sweep engaged! Welcome back aboard—let us swap quick school highlights, check your pause calibration, and see what is on radar.',
    'Shore expedition complete! Step onto the afternoon bridge for a quick crystal-clear debrief—how did today treat your focus?',
    'Afternoon sonar humming along smoothly! Let us log today’s school wins and calibrate thrusters together—ready for a quick radar ping?',
    'Bridge doors open for the afternoon sweep! Quick honest scan with zero drama—tell me how the shore run went today!',
    'Welcome back to port, Explorer! Let us run our crisp Afternoon Sensor Sweep and line up the evening smoothly.',
  ],
  C: [
    'Bio-scanner alarm tripping! Sensors detect Class-Four teenage bio-fumes drifting from your quarters—report to Glowfin Airlock before the fish start filing complaints!',
    'Hull alert on Glowfin Deck! Our air filters just mistook your hoodie for a swamp kelp sample, so decontamination protocol starts right now.',
    'Attention Explorer, containment sniffers are blinking amber! Time for a brisk Glowfin Lagoon rinse before Peepers ask for gas masks.',
    'Decontamination chamber pressurized and steam-ready! Let us banish those Class-Four field fumes cleanly in ten smooth minutes.',
    'Glowfin Airlock doors sliding open! Step away from the gym-bag cloud and launch decontamination—Blue has your counter chronometer covered.',
  ],
  D: [
    'Airlock rinse complete and towels standing by! Five crisp dry-dock care moves will seal your suit barrier—feeling sparkling yet?',
    'Fresh from Glowfin Lagoon! Now let us lock down post-shower skincare while the mirror is still fogged up—ready to seal the hull?',
    'Dry-dock bay illuminated! Let us knock out drying, spot care, moisturizer, lotion, and deodorant smoothly so cabin air cannot touch you.',
    'Decontamination armor phase! Let us wrap post-shower care cleanly—give me a thumbs-up when the towel pass is wrapped.',
    'Welcome to Glowfin Dry Dock! Just a few smooth hygiene passes stand between you and total evening freshness.',
  ],
  E: [
    'Distraction Shield engaged and harbor floodlights dimmed! Calm night-watch wind-down coming up—no screens rushing us tonight.',
    'Nightly Lockdown sequence active! Let us cruise smoothly through oral care, PM capsules, and tomorrow’s horizon radar so you sleep easy.',
    'Midnight sapphire lighting online! Zero alarms, just steady wind-down moves until Blue takes the helm for night watch.',
    'Quiet watch on the bridge! Let us glide through tonight’s wind-down cleanly so tomorrow morning practically launches itself.',
    'Hull engines idling down for sleep harbor! Walk through calm evening lockdown checks and hand the helm to Blue for night watch.',
  ],
};

// 3-Beat Interactive Comms Variants per routine beat:
// Beat 1: Reaction + Submarine Humor | Beat 2: Natural In-World Action Cue | Beat 3: Conversational Reply Hook
// ZERO checklist numbering ("Step 1", "one of six") and ZERO dynamic numbers/dates/times so pure_v7_ caches permanently!
export const ROUTINE_STEPS: Record<RoutineStepKey, readonly string[]> = {
  // PROTOCOL A: Morning Launch Sequence (Breakfast strictly before AM capsules)
  A1: [
    'Galley sensors just sniffed an empty stove and tried serving dehydrated kelp toast again—nay nay! Go fire up real breakfast, and tell me when you are back what made the plate!',
    'Our fabricator offered half a dry cracker for breakfast and the engine room threatened mutiny. Head into the galley to cook real fuel, and ping me what is sizzling!',
    'Submarine pilots never cruise on empty fumes, even if the toaster insists it counts as cardio. Go build your morning breakfast plate, then let me know what you picked!',
    'Galley radar shows zero calories aboard and a hungry Hoverfish eyeballing your fork. March to the kitchen to make breakfast, and report back on the menu!',
    'Fuel hatch is wide open and begging for something better than emergency seaweed wafers. Rustle up real morning breakfast now, and tell me what sounds tasty today!',
  ],
  A2: [
    'Ooh, galley heat looks promising! Eat every bite of breakfast calmly now so we never drop reactor cores into an empty tank, and tell me when the plate is sparkling!',
    'Hold steady before touching the capsules—fuel the reactor with your full breakfast first so the galley chef stays happy. Ping me back once that last bite lands!',
    'Breakfast smells way better than kelp rations! Finish your whole plate at a steady pace without sprinting, and holler when you are fueled up!',
    'Nay nay to abandoning half a pancake on shore leave! Polish off your entire breakfast cleanly right now, then report back ready for morning cores!',
    'Your bio-reactor runs twice as smoothly on a full tank! Sit and enjoy every bite of breakfast first, then let Blue know when the plate is clear!',
  ],
  A3: [
    'Reactor fueled and turbines purring—much better than kelp fumes! Now pop open your morning organizer and deploy those AM Nutrient Capsules with full water, then check back in!',
    'Like a glove, breakfast locked in cleanly! Grab your morning tray and deploy your AM Nutrient Capsules with a sturdy glass of water—report when payload is aboard!',
    'Galley chef gives ten out of ten stars! With real fuel in the tank, take your AM Nutrient Capsules from the morning organizer and tell me when they are down!',
    'Boom, solid energy baseline secured! Unlatch the morning organizer now for your AM Nutrient Capsules and a full sip of water—let me know when cleared!',
    'Now that the reactor is humming, it is capsule launch time! Deploy your AM Nutrient Capsules cleanly with water, and ping the bridge when ready!',
  ],
  A4: [
    'AM cores aboard without waking the sleeping Peeper outside! Take your breakfast focus supplements plus nasal spray if sinuses feel foggy, and tell me how airways feel!',
    'Smooth intake, Commander! Lock in your breakfast focus supplements now and clear nasal radar with spray if pollen is sneaking up—report back clear!',
    'My sonar says Florida pollen was acting suspicious near the periscope today. Deploy your breakfast focus supplements and quick nasal spray if needed, then check in!',
    'Payload hatch glowing cyan! Top off with your breakfast focus supplements and optional nasal spray so cockpit airflow stays crisp—ping me once clear!',
    'Turbines spinning nicely! Take your breakfast focus supplements cleanly right now, grab nasal spray if foggy, and tell me if cockpit air reads crystal clear!',
  ],
  A5: [
    'Cockpit airflow crisp as deep-sea ice! Now pick out weather-matched Exo-Suit armor for today’s forecast and schedule—what sharp shore gear won the vote?',
    'Our ship bot wore a parka in ninety-degree heat yesterday and deeply regretted it. Step into weather-ready clothes that fit today’s forecast, and report back suited up!',
    'Time to armor up for shore operations! Check today’s weather on your console and throw on crisp gear that fits the day—ping me once you look sharp!',
    'Exo-Suit bay unlocked! Suit up in clothes matched to today’s forecast and school plans so hallway AC cannot ambush you—ready to show off the armor?',
    'Forecast check pays off every single morning! Slip into weather-appropriate shore-leave clothes cleanly, then holler back when your suit is locked in!',
  ],
  A6: [
    'Sharp armor, Commander—even the grumpy periscope approves! Head into the hygiene bay and scrub those teeth thoroughly, then ping me back with a blinding grin!',
    'Looking shore-ready! Grab your toothbrush and polish every back molar like submarine periscope glass, and tell me when breath hits polar-fresh!',
    'Two clumsy bots argued over floss earlier, so show them how real pros do it! Brush your teeth calmly across every corner, then report minty victory!',
    'Hygiene bay illuminated! Give those teeth a solid unhurried brush right now so your grin blinds Crystal Reef scanners—back to me when sparkling!',
    'Time for morning molar armor! Brush carefully with zero shortcuts on the back corners, and let Blue know once the toothbrush docks!',
  ],
  A7: [
    'Teeth gleaming bright enough to guide cargo ships! Splash warm water, lather facial cleanser to wash away overnight sea mist, and tell me how fresh that feels!',
    'Sonar says that grin just passed inspection! Grab your facial cleanser, scrub away sleepy cobwebs cleanly, and ping me back once rinsed!',
    'Mirror bay standing by! Work facial cleanser gently over your face like polishing a submarine visor dome, then check back in squeaky clean!',
    'Fresh breath secured! Wash your face calmly with cleanser now so your helmet visor gleams all morning—holler when the suds are gone!',
    'Polished smile logged! Give your face a brisk cleanser wash right now—nothing heavy, just crisp hull shine—and tell me when you are ready for spot care!',
  ],
  A8: [
    'Visor dome shining like polished quartz! Check the mirror radar and tap targeted blemish or spot care gently wherever needed—report back when precise!',
    'Looking sharp in the dry dock! Do a calm precision pass with blemish or spot care if skin wants backup today, then let me know!',
    'No rushing the mirror—steady hands win every mission! Dab on targeted spot care cleanly where helpful, and ping the bridge when set!',
    'Sea mist banished! Give the mirror a quick honest scan and apply spot care lightly if needed—back to me once clear!',
    'Precision hull check! Handle any blemish or spot care calmly right now before armor sunscreen rolls in—all clear on mirror radar?',
  ],
  A9: [
    'Precision spot check cleared cleanly! Now shield your face and neck with sunscreen, because Florida sun shows zero mercy—ping me once UV armor is locked!',
    'UV rays hate prepared marine biologists! Smooth sunscreen evenly across your face and neck so solar glare bounces right off, then report back!',
    'Solar shield bay open! Spread a solid layer of sunscreen over face and neck before daylight ambushes you—tell me when shielded!',
    'Next hull defense: sunscreen across your face and neck! Quick layer now keeps shore fieldwork completely burn-free—holler when armed!',
    'Time for invisible UV armor! Apply sunscreen cleanly to face and neck before stepping near daylight, and ping Blue back!',
  ],
  A10: [
    'Solar shields at maximum power! Swipe on deodorant right now so submarine cockpit air stays five-star crisp—confirm no Mossback clouds allowed!',
    'Remember, our cabin sniffers have elephant memories! Apply deodorant cleanly so your Exo-Suit atmosphere stays fresh all day—report back crisp!',
    'UV armor looking solid! Lock in a smooth swipe of deodorant now and keep every passenger in class thanking you—ready for the final polish?',
    'Cockpit climate check! Put on deodorant cleanly right now before bio-fume alarms even think about blinking—ping me once fresh!',
    'Airlock atmosphere guard! Swipe deodorant smoothly now so afternoon heat never catches up—tell me when cockpit air smells ocean-breeze fresh!',
  ],
  A11: [
    'Cockpit climate certified crisp! Finish grooming with one light, calibrated mist of cologne—a gentle sea breeze, never a tidal wave—and check back in!',
    'Remember, we want compliments in class, not scuba masks! Add a single light dash of cologne so you step out razor sharp—ready to inspect quarters?',
    'One tiny spritz beats soaking the whole deck! Give yourself a subtle touch of cologne to cap hygiene cleanly, and tell me how sharp you feel!',
    'Almost clear of the hygiene bay! Finish with one calm dash of cologne—easy precision—then ping the bridge for bunkroom duty!',
    'Grooming hull gleaming! Seal the bay with one light mist of cologne, and let Blue know you are heading into quarters!',
  ],
  A12: [
    'Grooming bay officially sparkling! Sweep through your bedroom pathways and straighten quarters now so rogue sneakers cannot ambush you tonight—tell me when floor clears!',
    'Future-you after school is going to cheer for this! Do a brisk calm tidy across your bedroom deck, and report back when pathways look hotel-crisp!',
    'Quarters inspection time! Hang towels, clear floor traps, and reset your room cleanly—ping me once the bunkroom passes sonar!',
    'Nothing ruins a peaceful evening like stepping on mysterious plastic mysteries! Straighten your bedroom walkways quickly now, and holler when clean!',
    'Bunkroom sweep engaged! Give your room a sharp two-minute straighten so tonight’s return feels effortless—what was the sneakiest clutter item?',
  ],
  A13: [
    'Quarters looking razor sharp! Now jettison stowaway waste by emptying both your bathroom and bedroom garbage cans cleanly—let me know when trash pods launch!',
    'Time to clear the decks! Grab the liners from both bathroom and bedroom trash cans and haul them out cleanly—report back empty!',
    'Trash torpedo sweep! Empty your bathroom and bedroom garbage cans right now so quarters smell purely like sapphire sea breeze—all clear?',
    'Almost ready to unseal the airlock! Empty both bathroom and bedroom trash cans cleanly so zero wrappers linger behind—ping me when done!',
    'Waste containment check! Clear out the bathroom and bedroom garbage cans quickly now, and tell Blue once those bins gleam empty!',
  ],
  A14: [
    'Trash pods jettisoned without a single spill! Audit your expedition pack by the door—packed lunch, full water bottle, keys, and school tools—everything aboard?',
    'No stowaways left behind on deck! Put hands on your packed lunch, filled water bottle, backpack, and school gear by the hatch, then confirm full pack!',
    'Field pack check before unsealing shore doors! Verify lunch, full water bottle, and every school tool in your bag—what is riding shotgun today?',
    'Line up the expedition gear cleanly! Confirm packed lunch, water bottle, and school supplies are stacked by the door—tell me when gear is locked!',
    'Final pre-flight audit! Touch your packed lunch, filled water bottle, and school gear right now so departure runs smoother than silk—all aboard?',
  ],
  A15: [
    'Every single launch hatch is glowing green! Grab your pack, open the door on schedule, and steer a legendary day—sound off before stepping out!',
    'Airlock unsealed and horizon bright! Stride out the door calmly on time with steady breath and sharp sonar—tell Blue have a great watch!',
    'Ignition confirmed, Commander! Head out the door on schedule with shoulders relaxed—did we beat the departure clock cleanly?',
    'You cleared the whole morning sequence with zero drama! Grab your gear, step into daylight right on time, and give Blue a final launch sign-off!',
    'Morning bridge salute! Walk out the door smoothly on schedule—Blue will hold down the S.S. Horizon until afternoon debrief!',
  ],

  // PROTOCOL B: Afternoon Check-In & Sensor Sweep
  B1: [
    'Welcome back to port, Explorer! Give me honest radar—how did classroom focus and raising your hand feel today from one to five?',
    'Shore expedition logged! Zero score stress here—tap one through five for how your classroom focus held up across classes, and tell me what stood out!',
    'Afternoon bridge wide open! Rate your classroom focus and participation cleanly from one to five—what class had the best energy today?',
    'Sonar sweep online! Drop an honest one-to-five rating for classroom engagement right now, and share one highlight from the day!',
    'Glad you are back aboard! Tap one to five for focus today so telemetry stays razor accurate—easy day or tricky currents?',
  ],
  B2: [
    'Honest radar beats guessing every single time! Did you catch your three-second pause brake and keep cockpit voice volume calibrated out there today?',
    'Got that focus log locked in! Now check Liminal Labyrinth radar—did your three-second brake and steady voice volume help you cruise smoothly?',
    'Nice awareness, Commander! Tap Yes or Working On It for your three-second pause and voice calibration today—any funny hallway moments?',
    'Telemetry loves honesty! Log how your three-second pause brake and voice volume calibration went on shore leave, and tell me how it felt!',
    'Steady breath makes crisp speech! Did you engage your three-second brake and volume radar cleanly today? Tap your status and share!',
  ],
  B3: [
    'Calibration logged cleanly! Drop any field wins, workouts, friend pings, Spanish blocks, or shifts coming up on deck—what is on your afternoon radar?',
    'Nothing slips past bridge sonar! Jot quick tags or tell me out loud about workouts, friends to text, homework, or unexpected wins today!',
    'Great social radar check! Capture any afternoon highlights, job shifts, or study blocks right here—what deserves a cheer first?',
    'Open field log standing by! Record any afternoon tasks, friend sonar pings, or victories worth noting, and tell Blue what is next!',
    'Sonar screen wide open! Note any wins, Spanish modules, or chores calling your name this afternoon—what feels priority number one?',
  ],
  B4: [
    'Afternoon radar crystal clear! Want to call your shot on a quick Shipyard chronometer sprint right now, or seal the afternoon sweep clean?',
    'You crushed shore ops, Commander! Pick a chore or study sprint and call your minutes on the clock, or tell me to wrap Afternoon Sweep cleanly!',
    'Final afternoon wing! Test your internal clock with a Call Your Shot sprint if duty calls—how many minutes do you bet if we race one?',
    'All afternoon notes secured! Launch a Shipyard speedrun whenever you want, or verify Quality Gate and close out Protocol B in style!',
    'Bridge ready for orders! Kick off a Shipyard Call Your Shot timer if you have chores on deck, or let us seal Afternoon Sweep cleanly!',
  ],

  // PROTOCOL C: Glowfin Lagoon Decontamination Shower
  C1: [
    'Bio-scanner alarm still blinking amber, so let us fix that! Turn on the shower valve and tune the water to warm lagoon comfort first—no ice ambush allowed!',
    'Glowfin Airlock pressurized! Open the water valve and test spray temperature with one hand before stepping under—tell me once it hits cozy warmth!',
    'Nobody volunteers for glacial ocean shock! Crank the shower valve cleanly and dial in comfortable warm water—holler when temperature settles!',
    'First move in Glowfin Lagoon: turn on the shower handles and let warm water stabilize—let me know when steam feels just right!',
    'Valve check time! Run the shower water until comfortable warmth settles in, and give Blue a quick thumbs-up before stepping under!',
  ],
  C2: [
    'Thermal comfort locked—no arctic penguins escaping today! Step under the warm spray and give your whole hull a solid soak from head to heels!',
    'Alllllrighty then, tropical lagoon spray confirmed! Step cleanly into the chamber and wet hair and shoulders completely—ready for the visor scrub?',
    'Step inside Glowfin Airlock right now, breathe easy under the warm stream, and rinse thoroughly from crown to toes—let me know when soaked!',
    'Warm stream feels awesome after shore leave! Stand under the spray and soak your whole hull cleanly so soap gets a clear runway!',
    'Full-hull soak engaged! Step under the water cleanly and wet down hair, shoulders, and arms—ping back once ready for cleanser!',
  ],
  C3: [
    'Hull nicely soaked! Grab facial cleanser and a clean washcloth—scrub your face plus around and behind both ears, because Mossbacks skip ears and smell weird!',
    'Visor dome decontamination! Lather cleanser onto your washcloth across your face and carefully behind both ears—report back once ears are squeaky!',
    'Wait until you hear how proud the bio-scanner gets! Wash your face calmly with cleanser and washcloth, sweeping cleanly behind both ears!',
    'Grab cleanser and that washcloth! Give your visor dome a thorough wash and hit the secret hideouts behind both ears—holler when scrubbed!',
    'Time to shine the dome! Work facial cleanser gently across cheeks, forehead, and behind both ears with your washcloth—ready for the clear rinse?',
  ],
  C4: [
    'Mossback ear grime never stood a chance! Tilt calmly into the spray and rinse every bubble of facial cleanser off your face and ears—feel fresh yet?',
    'Nice detail scrub! Rinse all facial cleanser cleanly away with clear warm water until skin feels squeaky clean—back to me when clear!',
    'Clear the visor lens! Splash warm water over your face and behind both ears until zero suds remain—ready to battle Cranial Kelp?',
    'Smooth washcloth pass! Give your face and ears a crisp, thorough rinse so eyes stay wide and comfortable—let me know once rinsed!',
    'Every bubble gone? Rinse facial cleanser completely clear now so you are prepped for the two-minute scalp battle!',
  ],
  C5: [
    'Visor gleaming—now comes the legendary Cranial-Kelp battle! Work shampoo into your hair, start that two-minute scalp timer, and scrub vigorously!',
    'Shampoo payload deployed! Trigger the two-minute scalp timer and massage every inch of your scalp thoroughly with fingertips—tell me when kelp surrenders!',
    'Coral polish mode! Lather shampoo deep into your hair and scrub vigorously through the full two-minute countdown—ready to beat the clock?',
    'Time to defeat Cranial Kelp for good! Shampoo in, hit that two-minute timer, and keep fingers moving steadily across your whole scalp!',
    'Big lather energy right here! Start your two-minute scalp scrub timer and massage every section cleanly—ping me when the chime rings!',
  ],
  C6: [
    'Cranial Kelp officially defeated! Tilt back under clear running water and flush every ounce of shampoo out from crown to neckline—any suds hiding?',
    'Two solid minutes of scalp work paid off! Rinse your hair completely clear until it squeaks under clean water—report back suds-free!',
    'Flush out every last shampoo bubble right now, especially behind the neck, so hair dries super clean—holler when crystal clear!',
    'Smooth scalp scrub! Step directly under the stream and rinse all shampoo completely overboard before tackling body wash!',
    'Zero slippery suds allowed on deck! Rinse your hair thoroughly from hairline to back neck, and let Blue know when clear!',
  ],
  C7: [
    'Hair squeaky clean! Now neutralize Class-Four bio-fumes using body wash and your shower puff from neck right down to ankles—banish the gym-bag cloud!',
    'Bio-fume neutralization time! Load big lather onto your puff with body wash and scour shoulders, arms, torso, and legs—feeling unstoppable?',
    'Grab that puff and whip up tidal-wave foam! Wash everywhere cleanly with body wash to wipe out the whole day—ping me when lathered!',
    'Air filters are already cheering! Scrub your full hull thoroughly with body wash and your puff—tell Blue once the main wash is wrapped!',
    'Class-Four fumes are trembling! Work body wash across your whole frame with your puff from collarbones down to toes—ready for detail soap?',
  ],
  C8: [
    'Main hull foamy and glorious! Now deploy bar soap and your clean washcloth for thorough detail zones so nothing gets skipped—precision wins!',
    'Secondary precision wash! Use bar soap and washcloth cleanly on feet, underarms, and detail areas—zero shortcuts on Glowfin Deck!',
    'Grab the bar soap and washcloth for careful detail scrubbing right now—meticulous polish earns maximum ship freshness! All details cleared?',
    'Detail decontamination pass! Bar soap plus washcloth finishes every nook cleanly while timers stay calm—report back once scrubbed!',
    'Smart detail pass! Hit every remaining zone cleanly with bar soap and washcloth, then let me know when you are ready for final rinse!',
  ],
  C9: [
    'Bio-fumes completely obliterated! Take a slow, crisp full hull rinse from top of your head right down to your feet—wash every bubble overboard!',
    'Final rinse sequence! Spin steadily under clear warm spray and clear away every last trace of soap—zero soapy streaks allowed!',
    'All suds overboard! Enjoy a thorough top-to-bottom clear rinse from hair down to toes—ready to seal the water valve?',
    'Spick and span across every deck! Sweep through clear running water head to heels right now, and holler when spotless!',
    'Final clear-water cascade! Rinse cleanly from crown to ankles so you step out totally fresh—let Blue know once rinsed!',
  ],
  C10: [
    'Spotless submarine commander detected! Shut the water valve completely off right now so the ship’s reservoirs stay balanced—no sneaky drips whistling!',
    'Close the valve cleanly! Turn both shower handles all the way off right now—nice work pacing the clock cleanly! Valve shut tight?',
    'Airlock valve shutdown! Twist the water flow completely off and pause inside for drip containment—report back when pipes go quiet!',
    'Hold steady on those handles—lock the shower water firmly off right now so zero drops keep running after you!',
    'Reservoirs balanced! Shut off the shower water completely and get ready for inside-enclosure dry-off—pipes silent?',
  ],
  C11: [
    'Pipes silent and clock looking sharp! Airlock drip-containment law: towel dry thoroughly right inside the shower before stepping onto the mat—dry and fresh?',
    'Stay inside the enclosure while wiping down hair and shoulders first so the bath mat stays completely dry—report back once towel-dried!',
    'Zero tidal waves on the bathroom rug today! Dry off head to toes right inside the tub or stall, then step out cleanly!',
    'Drip-containment pro move: wipe off excess water while standing inside the shower enclosure before stepping out—ready for dry dock!',
    'Towel dry cleanly inside the enclosure first, then step onto your bath mat feeling like a million bucks—tell Blue decontamination is complete!',
  ],

  // PROTOCOL D: 5-Step Post-Shower PM Hygiene
  D1: [
    'Stepped out clean without flooding the rug—legendary! Give your hair and skin one thorough final towel-dry right now before opening any bottles, and ping me!',
    'Dry-dock bay ready! Make sure shoulders, back, and face are completely towel-dry first so skincare glides right on—all dry?',
    'Towel check! Pat every damp spot dry cleanly so lotion and moisturizer absorb smoothly—let Blue know when hull is bone-dry!',
    'Fresh from the lagoon! Finish drying off thoroughly head to toe before moving to the mirror—ready for precision care?',
    'Quick dry-dock pat-down! Ensure skin and hair feel properly towel-dry right now, then report back ready!',
  ],
  D2: [
    'Hull completely dry and ready! Calmly inspect the mirror and dab targeted blemish or spot care gently where helpful—light touch wins, all set?',
    'Mirror bay clear! Apply precision blemish or spot care softly wherever needed—zero rushing—and tell me when done!',
    'Spot-repair check! Give skin a quick calm scan and tap spot care cleanly before moisturizer arrives—ready to seal hydration?',
    'Smooth precision pass! Handle any targeted spot care gently right now, and ping Blue back!',
    'Easy mirror pass! Apply blemish or spot care calmly where useful, then let me know once you are prepped for hydration!',
  ],
  D3: [
    'Spot care locked cleanly! Smooth your evening PM facial moisturizer evenly across face and neck so dry cabin air cannot touch you—feel cozy yet?',
    'Hydration seal online! Spread PM facial moisturizer over cheeks, forehead, and jaw cleanly—report back once skin feels smooth!',
    'Nobody wants squeaky dry skin overnight! Work a calm layer of PM facial moisturizer across your face and neck, then check in!',
    'Evening face armor! Apply PM moisturizer smoothly right now so skin recovers comfortably while you sleep—all moisturized?',
    'Gentle hydration pass! Smooth PM facial moisturizer evenly over face and neck, and ping Blue when ready for body lotion!',
  ],
  D4: [
    'Face armor sealed tight! Smooth body lotion across arms and legs right now so your suit barrier stays comfy all night—tell me once hydrated!',
    'Quick hull seal! Apply body lotion cleanly over dry spots—takes seconds and feels awesome—ready for the last freshness pass?',
    'Hydrate the exo-frame! Smooth body lotion across arms and legs cleanly so dry bedroom air never stands a chance—done and smooth?',
    'Cabin air stays dry at night, so lock in moisture with body lotion cleanly right now—report back when arms and legs are sealed!',
    'Smooth lotion pass! Spread body lotion comfortably and let Blue know you are lined up for night-watch deodorant!',
  ],
  D5: [
    'Skin hydrated like a deep-sea pearl! Finish Dry Dock with a clean swipe of deodorant so you lock in zero bio-fumes until morning—sparkling yet?',
    'Closing pass in Glowfin Dry Dock! Put on deodorant cleanly right now and celebrate finishing evening hygiene like a pro—tell me all done!',
    'Deodorant on and mirror gleaming! Swipe it cleanly now so tomorrow morning starts fresh—ready to wrap Protocol D?',
    'Night-watch freshness seal! Apply deodorant smoothly right now and give Blue a crisp completion ping!',
    'Final dry-dock polish! Swipe deodorant cleanly, admire zero-fume perfection, and let me know Protocol D is sealed!',
  ],

  // PROTOCOL E: 12-Step Bedtime Routine
  E1: [
    'Night watch begins calmly! Grab your toothbrush and scrub every tooth thoroughly so midnight cavity pirates stay unemployed—ping me minty fresh!',
    'First wind-down move: give your teeth a calm, thorough bedtime brush right now without rushing—report back once gleaming!',
    'Engine room power-down starts at the sink! Brush your teeth cleanly across all back corners, and tell me when oral sweep one wraps!',
    'Easy unhurried rhythm tonight! Brush every tooth thoroughly for a spotless night watch, then check back in for floss!',
    'Sink lights soft and steady! Give your teeth a clean bedtime brush right now, and holler once the toothbrush docks!',
  ],
  E2: [
    'Teeth shining brighter than bioluminescent plankton! Take a calm minute to floss cleanly between every coral crevice—your dentist will cheer, ready?',
    'Zero hurrying on the bridge tonight! Floss steadily between every tooth gap so plaque cannot hide anywhere—ping me once clear!',
    'Oral care gold standard coming up! Grab floss and clear between your teeth carefully, then let Blue know when wrapped!',
    'Smooth steady hands! Sweep floss calmly between teeth with zero rush—tell me once every gap is crystal clean!',
    'Clean brush logged! Now glide floss steadily between your teeth right now, and check back in for mouthwash!',
  ],
  E3: [
    'Every coral crevice cleared! Swish briskly with mouthwash right now for icy-fresh night-watch cabin air—did that feel arctic clean?',
    'Final oral splash! Rinse cleanly with mouthwash, close out the bathroom sink, and ping me back!',
    'Swish evenly and rinse out! Finish oral care with a crisp mouthwash sweep so bedtime feels sparkling—sink officially closed?',
    'Oral decontamination hitting gold standard! Quick mouthwash rinse right now, then head to your night organizer!',
    'Minty airlock freshness secured! Swish mouthwash cleanly, tidy the sink edge, and tell Blue you are ready for night cores!',
  ],
  E4: [
    'Bathroom sink officially sparkling! Open your night organizer and deploy your PM Nutrient Capsules cleanly with water—confirm tray empty!',
    'Night-core intake time! Take your evening PM Nutrient Capsules with a steady sip of water so overnight systems recharge smoothly—all aboard?',
    'Zero guessing with that night organizer! Swallow your PM Nutrient Capsules cleanly now, and ping the bridge when down!',
    'Evening payload standing by! Deploy your PM Nutrient Capsules from the night tray with water, then let me know!',
    'Smooth intake keeps morning launch effortless! Confirm your night organizer is clear by taking your PM Nutrient Capsules—ready for alarms?',
  ],
  E5: [
    'Night tray verified empty! Check your morning wake-up alarms on screen right now so dawn launch fires crisp and loud—armed green?',
    'Two seconds checking alarms saves two hours of morning chaos! Confirm your morning wake-up alarms are switched on and loud—looking good?',
    'Chronometer safety audit! Verify morning wake-up alarm times and active toggles on your device, then report back!',
    'Never trust sleepy luck! Double-check that tomorrow’s morning wake-up alarms show turned on cleanly—all switches green?',
    'Dawn backup check! Make sure your wake-up alarms are armed and set properly, then tell Blue you are strapping on the wristband!',
  ],
  E6: [
    'Screen alarms armed green! Now strap your physical vibrating wristband alarm securely onto your wrist so dawn wakeup is unstoppable—fastened?',
    'Dual-layer wake defense! Click your vibrating wristband alarm cleanly onto your wrist right now—silent sonar buzz beats oversleeping every time!',
    'Backup thruster check! Slip your physical wristband alarm securely on your wrist, and ping me once it sits snug!',
    'Even three grumpy maintenance bots could not oversleep with this combo! Fasten your vibrating wristband alarm cleanly—locked on wrist?',
    'Wristband sonar secured means zero morning panic! Put on your physical wristband alarm right now and let Blue know!',
  ],
  E7: [
    'Dual wake defense locked! Glance at tomorrow’s phone calendar before docking—is it a standard routine day or is an exam or shift lurking?',
    'Next-day horizon scan! Check tomorrow’s schedule on your phone so dawn brings zero surprises—anything shifting or normal cruise?',
    'Smart captains check the weather map before bed! Peek at tomorrow’s phone calendar cleanly and tell Blue what is on deck!',
    'Before putting the phone to bed, check tomorrow’s calendar events—standard sail or special shift needing a ten-second plan?',
    'Calendar radar check! Review tomorrow’s phone schedule calmly right now and tap or tell me what tomorrow looks like!',
  ],
  E8: [
    'Tomorrow’s horizon mapped cleanly! Plug your phone into its bedside charger right now and let late notifications sleep—plugged in green?',
    'Shore power connected! Click the charging cable into your phone beside your bed so battery hits full overnight—comms docked?',
    'No screens stealing midnight energy! Dock your phone on its charger near bed right now and ping me once charging!',
    'Full battery tomorrow starts tonight! Plug your phone in to charge cleanly beside your bed—tell Blue when cable clicks home!',
    'Comms bay powered down! Plug your phone into the bedside charger cleanly so you can log off cleanly!',
  ],
  E9: [
    'Phone safely charging on shore power! Transmit your Final Log-Off below to seal tonight’s S.S. Horizon bridge log—ready to sign off?',
    'Quiet watch milestone! Hit Transmit Final Log-Off right here so Blue takes night watch smoothly—how did today feel overall?',
    'Everything honest on today’s ledger is logged! Send your Final Log-Off signal cleanly before settling onto the pillow!',
    'Log-off hatch illuminated! Tap Transmit Final Log-Off cleanly to lock tonight’s bridge telemetry—standing by for your sign-off!',
    'One calm click seals the whole day cleanly! Transmit your Final Log-Off signal right now and prepare to drift!',
  ],
  E10: [
    'Bridge sign-off received loud and clear! Lie back comfortably with headphones and launch your calm meditation—let breathing slow way down!',
    'Lights low and mattress cozy! Slip on headphones, start your silent wind-down meditation, and let shoulders melt—check in when calm!',
    'Zero chores left anywhere on deck! Recline comfortably with headphones for quiet evening meditation—enjoy the peaceful drift!',
    'Easy breathing mode! Put on headphones, close eyes calmly through meditation, and ping softly once finished!',
    'Sapphire nightlights glowing soft! Rest back with headphones for your calm meditation block before stowing gear!',
  ],
  E11: [
    'Brain calm and breathing steady! Set your headphones safely aside on the nightstand now so nothing tangles or snaps overnight—nightstand clear?',
    'Smart gear care! Move headphones and cables neatly off the mattress onto your nightstand before rolling over—stowed safely?',
    'Keep tomorrow’s music intact! Tuck your headphones comfortably onto the bedside table right now—mattress completely clear?',
    'Almost lights out! Place headphones neatly aside on the nightstand so you have total room to stretch out—ready for sleep?',
    'Gear safely docked! Set headphones cleanly on the nightstand table now, and give Blue one quiet goodnight tap!',
  ],
  E12: [
    'All hatches sealed and nightstand clear! Close your eyes and rest deep—Blue has the helm on silent night watch until morning!',
    'Mission accomplished with zero drama today! Lights down, reactor calm, and S.S. Horizon gliding smoothly—sleep awesome, Explorer!',
    'Rest easy, Commander—everything on deck is secure, logged, and proud of your steady effort today. Goodnight!',
    'Silent sapphire waters all night long! Close your eyes and drift off peacefully; see you fresh on the morning bridge!',
    'Final watch handed over cleanly! Rest deep aboard the S.S. Horizon—Blue will keep the sonar steady till dawn!',
  ],
};

// Short punchy setup lines celebrating completed actions (triggers paired comedy clips cleanly 150ms after).
export const STEP_CONFIRMATIONS: readonly string[] = [
  'Locked cleanly, and even the grumpy galley toaster looked downright impressed by that!',
  'Boom, sealed in telemetry! That moved smoother than a Hoverfish gliding through warm silk.',
  'Meticulous precision, Explorer! Zero drama and pure shipboard momentum right there.',
  'Checked off and verified! Wait until the engine room hears how sharply you cleared that!',
  'Like a glove! That clicked straight into telemetry without even waking the sleeping Peeper outside.',
  'Clean execution! Not even three clumsy maintenance bots with oversized wrenches could mess that up.',
  'Logged and solid! Steady progress beats frantic sprinting every single day of the week.',
  'Bam, hatch secured! My sonar needles just did a tiny proud wiggle across the console.',
  'Textbook finish, Commander! Your future marine biology lab crew is going to cheer that discipline.',
  'Done and dusted! That beat never stood a chance against calm single-focus momentum.',
  'Telemetry glowing cyan! You handled that faster than a hungry sailor spotting pancake breakfast.',
  'Alllllrighty then, another clean notch vaulted onto the S.S. Horizon logbook!',
];

// 50/50 Fact-paired check-in greetings (keeping exact sync prompts intact & 100% static for pure_v7_ caching)
export const MORNING_FACT_GREETINGS: readonly string[] = [
  'Marine biology morning briefing: the word Aurelia means golden in Latin and is also the real scientific genus of moon jellyfish drifting without a brain. Sound off with your title, name, day, date, time, local weather, and today’s schedule!',
  'Morning bridge trivia: Florida holds more coastline than every state except Alaska, plus more first-magnitude freshwater springs than anywhere on Earth. Report your title, name, day, date, time, weather, and schedule!',
  'Galley science alert: seventeenth-century carrots were originally purple or yellow before Dutch growers bred orange ones. Give me your title, name, day, date, time, weather, and schedule!',
  'Day-One Aurelia logbook note: the ocean covers ninety-six percent of this world, keeping our aquatic thrusters humming while flight engines await repair. Transmit your title, name, day, date, time, weather, and schedule!',
  'Wild ocean physics before launch: snapping pistol shrimp shut their claw so fast they spark an eight-thousand-degree bubble louder than a jet engine. Check in with your title, name, day, date, time, weather, and schedule!',
  'Morning state oddity: landlocked Nebraska still commissions honorary Admirals into its Great Navy. Sound off with your title, name, day, date, time, weather, and schedule!',
  'Culinary fact from ship storage: honey sealed inside three-thousand-year-old Egyptian tombs stayed safe and edible thanks to low moisture. Give me your title, name, day, date, time, local weather, and schedule!',
  'Glowfin Lagoon scan: microscopic ocean bioluminescence, meaning living light created by organisms, brightens outside our dome each morning. Report your title, name, day, date, time, weather, and schedule!',
  'Deep-sea fact for future UNF labs: octopuses pump copper-based blue blood using three separate hearts! Share your title, name, day, date, time, weather, and schedule!',
  'Bouncing breakfast science: ripe cranberries bounce like rubber balls because tiny air pockets give them extra buoyancy—the upward float force in liquid. Confirm your title, name, day, date, time, weather, and schedule!',
  'Coastal state briefing: Alaska alone holds more shoreline than all other forty-nine United States combined! Sound off with your title, name, day, date, time, weather, and schedule!',
  'Crystal Reef telemetry: natural quartz spires bend acoustic sonar beams into clear cyan reflections across the shallow basin. Transmit your title, name, day, date, time, weather, and schedule!',
  'Snack biology check: botanically speaking, yellow bananas qualify as true berries while garden strawberries do not! Check in with your title, name, day, date, time, weather, and schedule!',
  'Reef conservation note: parrotfish chew algae off coral rock and turn it into fine white tropical beach sand. Give me your title, name, day, date, time, weather, and schedule!',
  'Ship almanac ping: Hawaii creeps roughly three inches closer to Alaska each year aboard slowly shifting Pacific tectonic plates. Sound off with your title, name, day, date, time, weather, and schedule!',
];

export const AFTERNOON_FACT_GREETINGS: readonly string[] = [
  'Afternoon sonar fact: Caesar salad was created in nineteen twenty-four by chef Caesar Cardini in Tijuana, Mexico, not Julius Caesar! Report your title, current time, and a quick debrief.',
  'Reef check from Shore Patrol: pelagic fish—open-water swimmers away from the seabed—track ripples using a built-in lateral-line vibration sensor. Sound off with your title, time, and quick debrief!',
  'Weird U.S. geography check: Michigan operates the J.W. Westcott II in Detroit, the only floating zip-code boat delivering mail to passing freighters! Give me your title, current time, and debrief.',
  'Afternoon galley discovery: red seaweed extract called carrageenan helps ice cream freeze silky smooth instead of forming big ice crystals! Share your title, time, and afternoon debrief.',
  'Surface lore ping: drifting Resonance Capsules left by prior Horizon visitors ride slow circular surface currents across Glowfin Lagoon. Report your title, current time, and quick debrief!',
  'Deep longevity fact: cold-water Greenland sharks patrol deep benthic habitats—right along the ocean floor—for over three hundred years! Tell me your title, time, and how school went.',
  'Tectonic travel trivia: Maine harvests roughly ninety percent of all lobsters landed in the United States! Check in with your title, current time, and a crisp debrief.',
  'Space galley adaptation: NASA swapped bread for flour tortillas in orbit so stray crumbs would not drift into instrument vents! Give me your title, time, and quick afternoon debrief.',
  'Shipyard Sector scan: curious weathered hulls resting near the shoals hint at earlier research vessels that studied Aurelia Blue’s bright shallow reefs. Sound off with your title, time, and debrief!',
  'Oceanography classic: after thousands of plastic ducks spilled in nineteen ninety-two, Friendly Floatees mapped real Pacific ocean currents for decades! Report your title, current time, and quick debrief.',
];

export const EVENING_FACT_GREETINGS: readonly string[] = [
  'Under the Zero-Media Distraction Shield, sea otters anchor in kelp and hold paws while sleeping so evening currents never drift them apart. Sound off with your title, today’s date, and current time.',
  'Calm night telemetry fact: Kentucky’s Mammoth Cave stretches over four hundred mapped miles, making it the longest known cave system on Earth. Confirm your title, date, and current time.',
  'Quiet food chemistry: fresh apples float in water because tiny internal spaces make roughly one-quarter of an apple pure air, boosting buoyancy! State your title, today’s date, and current time.',
  'Evening watch above Tidecaller’s Sanctum: slow mineral currents hum softly through hollow reef arches without disturbing slumbering grazers. Report your title, date, and current time.',
  'Marine parent note: male seahorses carry fertilized eggs inside a snug brood pouch until dozens of miniature seahorses swim free. Sound off with your title, today’s date, and current time.',
  'Evening geography pulse: Minnesota counts well over eleven thousand lakes carved cleanly across the north by ancient glaciers. Check in with your title, date, and current time.',
  'Sleep-science snack note: warm dark chocolate traces back to ancient Maya and Aztec civilizations who once traded cacao beans as currency! Give me your title, date, and current time.',
  'Harbor lore note: shallow tidepools inside Liminal Labyrinth trap calm pockets of breathable surface air over crystal-clear sand. Confirm your title, today’s date, and current time.',
  'Nocturnal ocean fact: parrotfish weave a clear mucus sleeping bubble around themselves each night to mask scent from reef predators. Sound off with your title, today’s date, and current time.',
  'Anomalous tide signals—meaning delightfully unusual readings—stay gentle across Glowfin Lagoon tonight under the Distraction Shield. State your title, date, and current time.',
];

// 50/50 Fact-paired on-goal step completion confirmations (NEVER played on redirects or rushed steps)
export const STEP_FACT_CONFIRMATIONS: readonly string[] = [
  'Locked cleanly! Real marine fact: octopuses pump copper-rich blue blood with three separate hearts while cruising the reef.',
  'Boom, sealed in telemetry! Did you know moon jellyfish share the scientific genus Aurelia, meaning golden, and swim smoothly without a brain?',
  'Meticulous execution! True state lore: landlocked Nebraska still awards honorary Admiral titles in the Nebraska Navy.',
  'Checked off cleanly! Wild food science: red seaweed carrageenan is what keeps ice cream silky smooth inside the scoop.',
  'Like a glove! Ocean current science proved in nineteen ninety-two that Friendly Floatees rubber ducks can circle whole ocean basins.',
  'Logged and solid! Florida boasts more coastline than any state except Alaska—prime training waters for a future marine biologist.',
  'Bam, hatch secured! Snapping pistol shrimp flick a claw so fast the collapsing vapor bubble briefly hits eight thousand degrees!',
  'Textbook finish! Culinary truth: seventeenth-century carrots grew purple and yellow before Dutch farmers bred bright orange crops.',
  'Done and dusted! Quiet deep-ocean benthic Greenland sharks—floor-dwelling cruisers—routinely live beyond three centuries.',
  'Telemetry glowing cyan! Botanical plot twist: bananas qualify as true berries while strawberries sit in a completely different plant class.',
  'Clean precision! Kentucky’s Mammoth Cave holds more than four hundred mapped underground miles beneath green hills.',
  'Alllllrighty then! NASA swapped space bread for flour tortillas so sneaky toast crumbs would not clog spacecraft vents.',
];

// 120 Static, Non-Repeating Fact & Planet Lore Lines (4 Sub-Decks x 30 Lines each)
// Zero dynamic dates/times, zero brackets, zero checklist numbering, Day-One spoiler-safe!
export const MARINE_BIOLOGY_AND_FISHING: readonly string[] = [
  'Marine biology double meaning: Aurelia means golden in Latin and is also the real scientific genus of glowing moon jellyfish that swim effortlessly without a brain!',
  'Snapping pistol shrimp shut one oversized claw so fast that the collapsing cavitation bubble—a sudden vacuum vapor pocket—hits roughly eight thousand degrees and booms louder than a jet engine!',
  'Octopuses run on three hearts and copper-based blue blood: two hearts pump blood across the gills while the third stops beating whenever the octopus jets away.',
  'Cold-water Greenland sharks patrol deep benthic waters—habitats right along the ocean floor—at glacial speed and routinely live over three hundred years.',
  'Tropical parrotfish scrape algae off coral reefs with fused beak-like teeth and create tons of fine white sandy beaches every year.',
  'Pelagic creatures—animals living in open water far above the seafloor—rely on built-in bioluminescence, meaning living chemical light, to signal or lure prey in dark depths.',
  'Most fish sense every nearby ripple using a lateral line—a row of sensitive fluid-filled pores running down each flank like natural underwater radar.',
  'Sea otters lock paws and wrap in giant kelp canopies while napping so surface currents do not drift the raft apart overnight.',
  'Male seahorses carry fertilized eggs inside a protective front pouch for weeks until hundreds of miniature swimmers burst out ready to hunt tiny copepods.',
  'Mantis shrimp wield spring-loaded club claws that accelerate like a speeding bullet, plus sixteen types of color receptors compared to just three in human eyes.',
  'Florida tarpon gulping bubbles along summer passes actually breathe supplemental oxygen straight into a honeycombed swim bladder built for marathon bursts.',
  'Red drum earn their name by flexing specialized muscles against their swim bladder to drum low underwater calls across shallow coastal grass flats.',
  'Sponge tissues have no nerves or muscles, yet healthy reef sponges pump their entire body volume of seawater every few seconds to filter microscopic meals.',
  'Horseshoe crabs have haunted warm sandy coastlines for over four hundred million years, carrying pale sky-blue blood prized for testing medical equipment.',
  'Cleaner wrasse operate tiny coral reef pit-stops where much larger barracudas wait patiently with mouths propped open for parasite cleaning.',
  'Dolphins produce high-frequency sonar clicks inside nasal air sacs and listen for returning echoes through oil-filled lower jawbones—nature’s original hydrophone!',
  'Stingrays glide using pectoral fins rippling like underwater wings and locate buried clams by sensing faint bioelectric heartbeats beneath the sand.',
  'Clownfish coat themselves in a slimy protective mucus shield so stinging sea anemone tentacles treat them like harmless family roommates.',
  'Mangrove prop roots along coastal lagoons act like vital fish nurseries, sheltering baby snook, snapper, and shrimp away from open-ocean predators.',
  'Whale sharks reach school-bus lengths yet survive peacefully on plankton soup strained across spongy gill pads near warm sunlit surfaces.',
  'Oyster reefs clarify turbid coastal bays fast—one healthy adult oyster filters roughly fifty gallons of muddy estuarine water in a single day.',
  'Basking flying fish fold oversized pectoral fins tight to accelerate upward, burst cleanly through waves, and glide more than six hundred feet above swells.',
  'Bluefin tuna heat their swimming muscles warmer than surrounding icy seas, allowing explosive pelagic sprints across entire ocean basins.',
  'Biologists call bright daytime colors on open-water fish countershading: dark backs blend into depths from above while silvery bellies match bright skies from below.',
  'Hermit crabs actually form neat size-ordered lines on rocky shores so when one finds a roomy empty shell, everyone upgrades down the queue together!',
  'Estuaries—semi-enclosed bays where river freshwater mixes with salty tides—rank among the most productive marine biology classrooms on Earth, right around UNF coastal waters.',
  'Sea turtles navigate thousands of oceanic miles back to their exact birth beaches by reading subtle shifts in Earth’s magnetic field like an internal compass.',
  'Flounder hatch swimming upright with an eye on each side, then steadily migrate one eye across their head so both watch upward while camouflaged flat on sand.',
  'Coral polyps are actually tiny nocturnal animals related to sea anemones that build limestone reef skeletons with help from microscopic sunlit algae partners.',
  'Tidal bore currents and lunar spring tides occur when the sun and moon align in a straight line, amplifying coastal fishing bites along inlet channels.',
];

export const AURELIA_PLANET_LORE: readonly string[] = [
  'S.S. Horizon flight turbines still await shore-side repairs, yet our twin aquatic thrusters run effortlessly across a planet whose sunlit surface stays ninety-six percent clear ocean.',
  'Survey logs show Glowfin Lagoon glows brightest each dawn because microscopic plankton trigger chemical bioluminescence—living cold light—in steady calm tides.',
  'Verdant Shoals takes its name from towering kelp ribbons floating near the surface that stabilize wave chop while giving young reef fish safe shelter.',
  'Crystal Reef’s translucent quartz spires refract shipboard sonar pings into bright cyan rainbows, making acoustic depth soundings shimmer across our console.',
  'Resonance Capsules sealed in cobalt alloy continue bobbing safely along surface currents, left behind by earlier Horizon explorers eager to preserve sharp field discoveries.',
  'Inside Tidecaller’s Sanctum, smooth limestone arches trap long slow ocean swells, producing low soothing harmonic chimes whenever surface winds pick up.',
  'Shipyard Sector’s shallow sandbars cradle quiet weathered hull plates from early research barges, turning ancient metal beams into thriving artificial coral nurseries.',
  'Liminal Labyrinth weaves curved coral walls that capture pockets of crisp breathable air just inches above glassy turquoise tidepools.',
  'Buoyancy—the upward push that keeps our titanium hull floating evenly instead of sinking—stays remarkably predictable across Aurelia Blue’s mild mineral seas.',
  'Aurelia Blue orbits close enough to twin sunny horizons that gentle daylight warms coastal water without boiling away surface kelp meadows.',
  'Our hydrophones occasionally catch anomalous echoes—harmless unusual acoustic bounces—off Crystal Reef’s hexagonal mineral columns during calm afternoon tides.',
  'Earlier Horizon cartographers named Verdant Shoals after noticing dense kelp forests anchored softly to rocky pinnacles with tiny gas-filled float bladders.',
  'When the nineteen ninety-two Friendly Floatees cargo container spilled twenty-eight thousand rubber ducks into the Pacific, scientists tracked ocean gyres—inspiring Aurelia’s drifting Buoyancy Beacons.',
  'Surface salinity around Glowfin Lagoon measures right near comfortable Earth sea levels, letting coral polyps and kelp fronds flourish side by side.',
  'S.S. Horizon’s forward dome relies on reinforced borosilicate glass engineered specifically to resist stinging kelp whips and curious beak bumps from reef grazers.',
  'Because ninety-six percent of Aurelia Blue rests beneath sunlit sea, even tiny shoals turn into bustling navigation hubs for drifting surface schools.',
  'Prior visitors packed miniature supply logs inside watertight Resonance Capsules, counting on slow surface gyres to guide future commanders right toward them.',
  'Our onboard aquatic thrusters use shrouded magnetic water jets so fast spinning blades never harm drifting moon jellies or curious Hoverfish.',
  'Tidecaller’s Sanctum sits over a quiet thermal spring where gentle mineral warmth clears cloudy sediment and keeps visibility crisp.',
  'Shipyard Sector serves as an ideal real-world engineering metaphor: clearing stray debris around docking pylons keeps every navigation lane wide open.',
  'Hoverfish dart through Glowfin Lagoon using pulsing belly plates that adjust buoyancy cleanly without kicking up blinding seafloor silt.',
  'When acoustic weather swells pass over Crystal Reef, water droplets catching cyan light along quartz peaks sparkle like underwater stained glass.',
  'Liminal Labyrinth channels train calm spatial focus: slow steady rudder turns carry any sub straight through winding reefs without bumping coral edges.',
  'Every Resonance Capsule casing carries a tiny copper serial plate etched with ocean-current coordinates gathered by pioneering Horizon crews.',
  'Night-watch sensors observe Peepers hovering near Shipyard Sector lamps at dusk, drawn peacefully to warm halogen rings while avoiding heavy engine washes.',
  'Aurelia’s pelagic highways connect all six surface sectors with steady gentle surface drift, moving nutrients smoothly from Verdant Shoals to Crystal Reef.',
  'Our main bridge gyroscopes balance Horizon on rough surface swells by shifting internal ballast water seamlessly from port to starboard tanks.',
  'Long before repairs began on high-altitude engines, Horizon’s engineers built extra hydrophone domes so the sub doubles as a floating marine biology station.',
  'Gentle evening ripples inside Tidecaller’s Sanctum reflect faint cyan cabin strips like a calm indoor swimming pool after sunset.',
  'Onboard almanacs record that calm methodical upkeep—checking seals, clearing vents, and logging telemetry—kept every Horizon vessel cruising smoothly across Aurelia Blue.',
];

export const WEIRD_STATE_FACTS: readonly string[] = [
  'Florida boasts more total coastline than any U.S. state except Alaska, plus the highest concentration of first-magnitude freshwater springs on the planet!',
  'Alaska stretches across so many jagged islands and fjords that it packs more coastline than all forty-nine other U.S. states combined.',
  'Despite lying completely landlocked over a thousand miles from any ocean, Nebraska officially commissions honorary Admirals in the Great Navy of the State of Nebraska!',
  'Kentucky’s Mammoth Cave winds across more than four hundred mapped underground miles, easily holding the world record for longest known cave system.',
  'Coastal Maine hauls in roughly ninety percent of all American lobsters every year, turning cold rocky traps into bright dinner plates nationwide.',
  'Because the Pacific tectonic plate glides steadily northwest, Hawaii moves about three inches closer to Alaska every single year!',
  'Michigan runs the J.W. Westcott II out of Detroit, the only floating zip-code post office boat delivering mail by bucket line to moving freighters.',
  'Jacksonville covers more square miles of land area than any other city in the contiguous United States, leaving massive marshes and coastal creeks right inside city limits.',
  'New Jersey holds more diners per square mile than anywhere else on Earth, earning its title as Diner Capital of the World.',
  'Montana is home to Triple Divide Peak, where raindrops tumbling different directions drain toward the Atlantic, Pacific, or Hudson Bay!',
  'Lake Superior touching Minnesota, Wisconsin, and Michigan holds so much freshwater it could cover North and South America under a foot of water.',
  'Wyoming spans nearly ninety-eight thousand square miles yet contains only two public escalators across the entire state.',
  'Ohio flies the only non-rectangular state flag in America—a sharp five-pointed swallowtail pennant shaped like historic cavalry banners.',
  'Oregon cradles Crater Lake inside a collapsed volcano caldera, reaching nearly two thousand feet deep to rank as America’s deepest lake.',
  'Rhode Island spans just thirty-seven miles wide yet packs over four hundred miles of saltwater bays and sandy coastline.',
  'Utah’s Great Salt Lake carries such dense dissolved minerals that human swimmers float effortlessly near the surface with zero buoyancy effort!',
  'New Mexico preserves White Sands National Park, rolling square miles of cool snowy-white gypsum crystals formed atop an ancient evaporating seabed.',
  'Arizona’s Grand Canyon drops nearly a mile deep, shifting temperatures and plant ecosystems so much that hiking rim to river mimics walking from Canada to Mexico.',
  'Colorado’s state capitol steps in Denver feature an engraved brass marker marking exactly one mile—five thousand two hundred eighty feet—above sea level.',
  'Louisiana spans more than three million acres of coastal wetlands and bayous, sheltering vast nurseries of shrimp, crabs, and Gulf redfish.',
  'California grows General Sherman, a giant sequoia tree over two hundred seventy feet tall and heavier than ten full submarine crews.',
  'Vermont produces roughly half of all pure maple syrup in the United States, boiling forty gallons of clear tree sap to make one gallon of syrup!',
  'South Dakota preserves marine mosasaur fossils in dry Badlands rock because an ancient warm inland sea once covered the Great Plains.',
  'Minnesota proudly counts eleven thousand eight hundred forty-two lakes over ten acres, plus enough shoreline to beat Hawaii and California combined.',
  'Idaho carves North America’s deepest river gorge at Hells Canyon, plunging nearly eight thousand feet below canyon peaks—even deeper than the Grand Canyon!',
  'Washington’s Olympic Peninsula catches over twelve feet of rain yearly, feeding a mossy temperate rainforest bordering chilly Pacific kelp beds.',
  'Virginia’s Chesapeake Bay sits inside the hidden crater left thirty-five million years ago when an ancient asteroid splashed into the Atlantic.',
  'Nevada crams over three hundred distinct mountain ranges across its desert basins—more separate named mountain ranges than any other state!',
  'Texas spans nearly twice the area of Germany and once ran its own independent coast-guard navy before joining the Union.',
  'Georgia’s Okefenokee Swamp gets its name from an Indigenous phrase meaning land of the trembling earth because buoyant peat mats wobble underfoot!',
];

export const CRAZY_FOOD_FACTS: readonly string[] = [
  'Until the seventeenth century, nearly all cultivated carrots grew dark purple, white, or yellow before Dutch farmers selectively bred bright orange crops!',
  'The classic Caesar salad was invented in nineteen twenty-four by Italian chef Caesar Cardini in Tijuana, Mexico—nearly two thousand years after Julius Caesar.',
  'Ice cream owes its creamy scoop to red seaweed: a marine extract called carrageenan binds water molecules so giant crunchy ice crystals cannot form.',
  'Botanical science classifies yellow bananas as true berries while garden strawberries actually grow as swollen flower stems covered in tiny dry fruits!',
  'Archaeologists opening sealed jars inside three-thousand-year-old Egyptian tombs discovered pure honey that remained completely unspoiled and safe to eat!',
  'Ripe cranberries bounce like mini rubber balls across wooden planks because four tiny air pockets inside give every berry snappy elastic buoyancy!',
  'NASA astronauts switched from crumbly bread to soft flour tortillas in space so sneaky crumbs would not float into electronic vents and crew eyes.',
  'Fresh pineapples contain a natural protein-splitting enzyme called bromelain, which explains why eating lots of raw pineapple tingles your tongue!',
  'Popcorn kernels explode purely from trapped steam pressure: warming the tiny drop of water inside flashes it into steam that blasts open the starchy hull.',
  'Apples stay afloat in bobbing buckets because roughly twenty-five percent of a whole apple’s volume consists of tiny trapped air pockets.',
  'Culinary white chocolate contains zero dark cocoa solids—it is crafted strictly from pressed cocoa butter blended with sugar, milk, and vanilla.',
  'Ketchup spent the eighteen thirties bottled and sold across American pharmacies as a tangy tomato medicinal syrup rather than a burger condiment!',
  'Pure vanilla comes exclusively from the cured seed pods of a single climbing orchid species whose blooms open for less than one day.',
  'Pistachios are not true nuts at all; like almonds and walnuts, they are edible seeds tucked inside a fleshy stone fruit related to mangoes!',
  'Ancient Maya and Aztec traders prized roasted cacao beans so highly that they used real chocolate beans as everyday market currency.',
  'Red chili peppers evolved fiery capsaicin solely to deter mammals from chewing their seeds, while wild birds lack the heat receptors and scatter seeds freely!',
  'Boiling pure tree sap into maple syrup takes patience: roughly forty gallons of watery spring maple sap evaporate down into a single sweet gallon.',
  'Cashews actually dangle from the bottom of a bright pear-shaped cashew apple—one toxic double shell per seed that must be roasted clean before snacking.',
  'Peanuts are underground legumes related to garden peas and lentils, pushing their fertilized flower stems straight into warm soil to ripen pods!',
  'Coffee beans start life as twin green seeds nested inside bright cherry-red berries harvested from tropical evergreen shrubs.',
  'A ripe watermelon holds roughly ninety-two percent water, making crisp chilled wedges one of nature’s sweetest hydration boosters after fieldwork.',
  'Roughly one in ten people carry a genetic nose-receptor tweak making fresh green cilantro leaves taste distinctly soapy instead of citrusy!',
  'Avocados never soften on the branch; orchard trees hold fruit firm all season until picking triggers natural ethylene ripening on kitchen counters.',
  'Microwave ovens heat leftovers cleanly by toggling polarized water molecules back and forth billions of times per second to create gentle friction warmth.',
  'Baking soda needs an acidic ingredient like buttermilk or lemon juice to bubble, whereas baking powder already carries dry acid built right inside.',
  'Cold-water kitchen buoyancy test: fresh eggs sink flat on their side in water while older eggs stand upright or float because tiny air cells slowly grow inside.',
  'Freeze-dried astronaut ice cream removes water via sublimation—turning ice straight into vapor under vacuum so crisp crunch survives without refrigeration.',
  'Nutmeg and mace grow together around the exact same tropical tree seed: nutmeg forms the hard inner kernel while lacy red mace wraps around its shell.',
  'Sourdough bread stays flavorful without store packets because wild yeast and friendly lactic bacteria living in flour create airy rise and tangy aroma.',
  'Cucumbers measure ninety-five percent water and run several degrees cooler inside than hot summer air outside, literally inspiring cool as a cucumber!',
];

export const FIELD_FACTS: readonly string[] = [
  ...MARINE_BIOLOGY_AND_FISHING,
  ...AURELIA_PLANET_LORE,
  ...WEIRD_STATE_FACTS,
  ...CRAZY_FOOD_FACTS,
];

// Exact system & mode lines
export const SYSTEM_AND_MODES: {
  readonly sanctum_enter: string;
  readonly sanctum_exit: string;
  readonly text_only: string;
  readonly sensor_desync: readonly string[];
} = {
  sanctum_enter:
    'Command acknowledged, Explorer. Pausing active mission timers and switching to Sanctum Resonance Mode.',
  sanctum_exit:
    "Tidecaller's Sanctum telemetry logged and secured. Resuming Standard Telemetry Mode.",
  text_only: 'Understood, Explorer. Switching to text-only protocol.',
  sensor_desync: [
    'Minor sensor desync detected on the acoustic array. Recalibrating hydrophone channels cleanly—standing by.',
    'Temporary sensor desync across the voice relay. Switching to local bridge telemetry while signals stabilize.',
    'Brief sensor desync logged on comms channel one. Take a calm breath while I re-align the vocal matrix.',
    'Acoustic telemetry noticed a harmless sensor desync. Local bridge power holds steady for your next tap.',
  ],
};

export const CALL_YOUR_SHOT_PROMPT: readonly string[] = [
  'Assess the sector, Commander! How many minutes are you calling on the chronometer before we launch thrusters?',
  'Time to call your shot on the bridge clock, Explorer—how many minutes do you estimate this mission takes?',
  'Check the deck size first and call your shot cleanly! How many minutes are we locking onto the timer?',
  'Chronometer standing by! Pick your honest minute estimate before flipping the green start switch.',
  'Before we break orbit in Shipyard or Crystal Reef, Commander, how many minutes are you calling on deck?',
];

export const CALL_YOUR_SHOT_COMPLETE: readonly string[] = [
  'Sector cleared and one hundred percent Quality Gate verified! Check the card on screen for your chronometer calibration.',
  'Mission logged cleanly with zero penalty! Peek at your screen readout to see how closely your call matched real time.',
  'Quality Gate verified and sector secure! Every honest estimate sharpens your internal bridge clock, Commander.',
  'Clean sweep with quality confirmed! Compare your called minutes against actual bridge time right on screen.',
  'Boom, task done right the first time! Zero-penalty calibration logged cleanly into your executive deck.',
];

export const PROSTHETIC_GEAR_CHECK: readonly string[] = [
  'Hold at the Crystal Reef airlock, Scientist Scott! Which physical prosthetic is on your desk: graph paper, paper line blinder, three-keyword outline, or speech-to-text?',
  'Pre-EVA gear check before diving Crystal Reef: grab graph paper, a paper line blinder, three-keyword outline, or speech-to-text right on your desk.',
  'Never dive heavy academic currents empty-handed! Tap which desk prosthetic you have deployed before starting Crystal Reef EVA.',
  'Quick prosthetic check, Scientist Scott: confirm your physical anchor—graph paper, line blinder, keyword outline, or speech-to-text—to unlock launch.',
];

export const ACT_CLT_TRAP_CHECK: readonly string[] = [
  'Crystal Reef block complete, Scientist Scott! Forget numbers—did the current throw Thruster Rush traps or Visual Fog traps, or was navigation clear?',
  'Surfacing cleanly from prep! Tag your friction sonar right now: Thruster Rush speed traps, Visual Fog crowding, or Clear Navigation.',
  'Academic dive complete! Zero score worry here—just log whether you caught Thruster Rush, Visual Fog, or smooth clear waters.',
  'Smart finish, Commander! Tell telemetry which trap showed up most: Thruster Rush, Visual Fog, or Clear Navigation.',
];

// Stage 2: Tactical Clusters + Non-directive Self-Cue Prompts
export const STAGE2_SELF_CUE: readonly string[] = [
  'Quick sensor check, Commander—what mission move kicks off your deck right now?',
  'Calm sonar check from the bridge, Explorer! Without overthinking it, what opens this wing first?',
  'Easy breath and glance across the console, Commander—which move kicks off this wing cleanly?',
  'Quick captain check-in: call out your opening move on deck right now and roll smoothly!',
];

export const STAGE2_CLUSTER: readonly string[] = [
  'Tactical Cluster wings active! Clear grouped moves calmly as you cruise through each section, and ping Blue anytime!',
  'Cluster deck illuminated! Knock out one grouped wing at a time at your own steady rhythm—what is up first?',
  'You earned Tactical Clusters, Commander! Group through the deck cleanly and hit Quick-Comms whenever a wing clears!',
  'Cluster mode online with zero lecturing! Roll through each grouped wing cleanly and verify quality when ready.',
];

// Stage 3: Guided Milestone Checkpoints (Single-Cue Dispatch)
export const STAGE3_SINGLE_CUE: readonly string[] = [
  'Checkpoint sonar active, Commander—confirm when this milestone wing clears your deck cleanly.',
  'Milestone radar ping! You are piloting independently now—tap confirm as soon as this wing hits one hundred percent quality.',
  'Single-cue check: steady course through this phase, Commander, and verify your finish when done.',
  'Light milestone ping from the helm—cruise cleanly at your own pace and seal the wing once complete.',
];

export const STAGE1_DOWNSHIFT: readonly string[] = [
  'No shame at all—shifting thrusters smoothly back to single-beat comms so we clear every move cleanly!',
  'Engaging one-move-at-a-time comms right away, Commander! One calm exchange takes all pressure off.',
  'Recalibrating back to single-beat support right now—zero lectures, just one clear move right in front of us.',
  'Switching cleanly to calm single-beat support! Steady wins every mission aboard the S.S. Horizon.',
];

export const BEDTIME_STEP7_IFTHEN: readonly string[] = [
  'Quick ten-second radar sweep, Commander! If tomorrow’s schedule shift creates friction, what is your automatic countermeasure?',
  'Smart horizon scan, Explorer! For tomorrow’s non-routine event, pick or tell me a quick If-Then game plan before charging the phone.',
  'Calm obstacle radar check: if tomorrow hits a tight transition or exam block, what automatic plan keeps morning smooth?',
  'Ten-second foresight check! Lock in one clean If-Then backup for tomorrow’s shift so morning starts effortless.',
];

// Hands-free Bathroom Counter Co-Pilot audio cues (100% static so pure_v7_ caches permanently!)
export const SHOWER_COPILOT_INTRO: readonly string[] = [
  'Counter Co-Pilot locked and chronometer rolling! Leave your screen right on the counter—set water warm, step under spray, and soak cleanly from head to heels.',
  'Hands-free decontamination active from the bathroom counter! Blue has the clock covered—dial in cozy warm water, step in, and enjoy a full head-to-heels soak.',
  'Glowfin Counter Co-Pilot standing watch! Zero wet-hand taps needed—set water to warm comfort, climb under, and start with a thorough hull soak.',
];

export const SHOWER_COPILOT_SCALP_HALFWAY: readonly string[] = [
  'Halfway through Cranial-Kelp battle! Keep those fingertips scrubbing across your whole scalp—not even a stubborn barnacle survives this!',
  'Sixty seconds down on the scalp scrub, Commander! Stay steady on the crown and sides—you are crushing Cranial Kelp right on pace!',
  'Halfway chime on scalp scrub! Keep scrubbing steadily all around the hairline and crown—almost time to flush the foam overboard!',
];

export const SHOWER_COPILOT_EXIT_READY: readonly string[] = [
  'Decontamination sequence complete and you survived without smelling like kelp! Once you are towel-dry on the mat, tap or say Decontamination complete!',
  'All shower phases cleared cleanly, Commander! Take your time finishing dry-off safely, then tap or call out Decontamination complete!',
  'Sparkling submarine pro detected! Whenever you step onto your dry bath mat, hit Decontamination complete or tell Blue out loud!',
];

// Stage 0 Full Guided Body-Doubling Co-Pilot Openers (All 6 Target Routines — zero digits/brackets/asterisks)
export const STAGE0_COPILOT_OPENERS: Record<string, readonly string[]> = {
  shower: [
    'Co-pilot locked for decontamination, Commander! Blue is right here on the counter with you, step by step—first up, dial water warm and tell me how it feels!',
    'Glowfin body-doubling beam online, Explorer Scott! Zero rush, just cozy warm water first while I keep watch on the ship clock.',
    'Full co-pilot mode active in the shower bay! Step under warm spray when ready and give me a quick shout.',
  ],
  amhygiene: [
    'Morning hygiene co-pilot online! Let us clear these quick bathroom wins together right now—grab that toothbrush and tell me which corner you want to start!',
    'Body-doubling beam locked onto the sink! No pressure at all, Explorer—let us tackle your grin first and take it smooth.',
    'AM Hygiene co-pilot standing right alongside you! Pick your starting tooth quadrant and let us roll!',
  ],
  pmhygiene: [
    'Post-shower seal co-pilot active! Make sure you are towel-dry head to toe first, then pick whether face shield or body lotion goes on first!',
    'Glowfin evening seal squad reporting for duty! Towel dry completely first, and let me know which armor piece you want first.',
    'Body-doubling online for evening hull maintenance! Cozy towel-dry first, zero rush.',
  ],
  bedroom: [
    'Shipyard Room Reset co-pilot ready, Commander! Let us make it easy—grab the quick trash or dishes first, and pick whether floor or desk clears next!',
    'Full co-pilot beam active in quarters! First tiny move is sweeping obvious cups or wrappers so floor visibility jumps right up.',
    'Room reset co-pilot standing watch! One small pile at a time—zero overwhelm, pure forward motion.',
  ],
  laundry: [
    'Shipyard Textile Ops co-pilot online! Before anything enters the drum, tap pockets clear—then pick whether shirts or pants fold first!',
    'Laundry bay body-doubling active! Quick pocket sonar scan first so zero pens hitch a ride, then smooth chunked loads.',
    'Textiles co-pilot ready on deck! Let us check pockets first and cruise cleanly through one small stack.',
  ],
  studying: [
    'Crystal Reef Study Co-Pilot online! Clear desk clutter first, pick your paper or line blinder tool, and we will dive into a quiet five-minute sprint together!',
    'Body-doubling desk beam locked, Explorer! Grab your physical focus gear and pick whether you want two easy warm-up items or the main block first!',
    'Crystal Reef co-pilot ready beside you! Clear the desk surface, grab your study tool, and let us launch a calm five-minute sprint.',
  ],
};

export const STAGE0_COPILOT_OPENERS_FLAT: readonly string[] = Object.values(
  STAGE0_COPILOT_OPENERS
).flat();

export const STAGE0_AB_CHOICES: readonly string[] = [
  'Commander Scott, pick your route: path one or path two? Either one launches us cleanly!',
  'Your call at the helm, Explorer! Pick option A or option B and let us roll right away.',
  'Co-pilot fork ready: choose whichever groove feels easier right now and I will ride shotgun!',
];

export const STUDY_SPRINT_QUIET_START: readonly string[] = [
  'Quiet five-minute study sprint engaged! Blue is going completely radio silent on deck so your brain can lock in—I will check back gently in five minutes.',
  'Five-minute focus sprint launched! Zero chatter from me until our calm check-in window opens—cruise at your own steady pace!',
  'Quiet Crystal Reef sprint underway! Sonar on silent watch for five calm minutes while you work through your chosen piece.',
];

export const STUDY_SPRINT_CHECKIN_FIVE_M: readonly string[] = [
  'Calm five-minute check-in, Explorer Scott! Nice steady sprint—want to roll one more five-minute round, switch tools, or wrap cleanly?',
  'Five-minute radar ping complete! Zero rush—how did that chunk feel, and what is your next call?',
  'Bridge check-in right on schedule, Commander! Solid focus stretch—ready for another calm sprint or good to log quality?',
];

export const HELP_COPILOT_ENGAGE: readonly string[] = [
  'Zero streak penalty and zero pressure—switching straight into full co-pilot right beside you! Let us shrink this down to one tiny two-minute piece first.',
  'Copy that, Explorer Scott! Asking for a wingman is elite seamanship—let us pick one bite-sized piece together right now.',
  'Co-pilot hatch wide open, Commander! Streak stays safe while we take one calm, tiny first move together.',
];

export const STALL_CHECKIN_PROMPT: readonly string[] = [
  'Calm sonar check-in, Explorer—notice the clock is rolling while deck is still quiet. Want me to walk through piece one together, shrink it smaller, or snooze so you can work offline?',
  'Gentle check-in from the bridge, Commander! Still here beside you with zero alarms—want co-pilot help starting, a tiny two-minute starter, or a quick offline snooze?',
  'Soft telemetry check, Explorer Scott! No stress at all—tap to pair up on piece one, shrink the starter, or snooze if you are working offline.',
];

export const STALL_SNOOZE_ACK: readonly string[] = [
  'Got it, Commander! Giving you ten calm minutes of clear quiet space while you work offline—I am right here if you hail me.',
  'Copy that, working offline acknowledged! Pausing check-in pings for ten steady minutes—cruise strong!',
  'Snooze locked for ten calm minutes, Explorer Scott! Zero interruption while you handle your deck.',
];

export const STALL_SHRINK_TWO_M: readonly string[] = [
  'Smart trim, Commander! Forget the whole mountain—just clear one tiny two-minute micro-piece right in front of your hands and tell me when it lands.',
  'Micro-starter engaged! Just one tiny two-minute corner right now—nothing else exists until this little piece clears.',
  'Shrunk cleanly to one two-minute launchpad, Explorer! Take a calm breath, knock out this tiny piece, and ping me when done.',
];

export const REDIRECT_MILD_WIT: readonly string[] = [
  'Ship sensors politely decline that detour, Explorer. Let us swap to something actually fuel-grade before advancing!',
  'Telemetry raised an eyebrow on that one, Commander. Pick an on-goal option and our sonar unlocks cleanly.',
  'Submarine pantry says hold steady there—grab a real fuel swap first and we will sail onward.',
];

export const RUSH_CATCH_MILD_WIT: readonly string[] = [
  'Chronometer spotted warp speed on that step, Commander. Take a genuine breath and give it real quality time before marking complete.',
  'Sonar clocked supersonic fingers there, Explorer. Slow down just enough for the real scrub or scan so your shield holds strong.',
  'Thrusters ran way ahead of physics on that move! Give it honest full coverage first, then tap done.',
];

export const BLUE_VOICE_VAULT = {
  morning_greetings: MORNING_GREETINGS,
  morning_fact_greetings: MORNING_FACT_GREETINGS,
  afternoon_greetings: AFTERNOON_GREETINGS,
  afternoon_fact_greetings: AFTERNOON_FACT_GREETINGS,
  evening_greetings: EVENING_GREETINGS,
  evening_fact_greetings: EVENING_FACT_GREETINGS,
  routine_openers: ROUTINE_OPENERS,
  routine_steps: ROUTINE_STEPS,
  step_confirmations: STEP_CONFIRMATIONS,
  step_fact_confirmations: STEP_FACT_CONFIRMATIONS,
  system_and_modes: SYSTEM_AND_MODES,
  call_your_shot_prompt: CALL_YOUR_SHOT_PROMPT,
  call_your_shot_complete: CALL_YOUR_SHOT_COMPLETE,
  prosthetic_gear_check: PROSTHETIC_GEAR_CHECK,
  act_clt_trap_check: ACT_CLT_TRAP_CHECK,
  stage2_self_cue: STAGE2_SELF_CUE,
  stage2_cluster: STAGE2_CLUSTER,
  stage3_single_cue: STAGE3_SINGLE_CUE,
  stage1_downshift: STAGE1_DOWNSHIFT,
  bedtime_step7_ifthen: BEDTIME_STEP7_IFTHEN,
  shower_copilot_intro: SHOWER_COPILOT_INTRO,
  shower_copilot_scalp_halfway: SHOWER_COPILOT_SCALP_HALFWAY,
  shower_copilot_exit_ready: SHOWER_COPILOT_EXIT_READY,
  marine_biology_and_fishing: MARINE_BIOLOGY_AND_FISHING,
  aurelia_planet_lore: AURELIA_PLANET_LORE,
  weird_state_facts: WEIRD_STATE_FACTS,
  crazy_food_facts: CRAZY_FOOD_FACTS,
  field_facts: FIELD_FACTS,
} as const;

export const VAULT_SCRIPT_COUNT: number =
  MORNING_GREETINGS.length +
  MORNING_FACT_GREETINGS.length +
  AFTERNOON_GREETINGS.length +
  AFTERNOON_FACT_GREETINGS.length +
  EVENING_GREETINGS.length +
  EVENING_FACT_GREETINGS.length +
  Object.values(ROUTINE_OPENERS).reduce((sum, variants) => sum + variants.length, 0) +
  Object.values(ROUTINE_STEPS).reduce((sum, variants) => sum + variants.length, 0) +
  STEP_CONFIRMATIONS.length +
  STEP_FACT_CONFIRMATIONS.length +
  3 +
  SYSTEM_AND_MODES.sensor_desync.length +
  CALL_YOUR_SHOT_PROMPT.length +
  CALL_YOUR_SHOT_COMPLETE.length +
  PROSTHETIC_GEAR_CHECK.length +
  ACT_CLT_TRAP_CHECK.length +
  STAGE2_SELF_CUE.length +
  STAGE2_CLUSTER.length +
  STAGE3_SINGLE_CUE.length +
  STAGE1_DOWNSHIFT.length +
  BEDTIME_STEP7_IFTHEN.length +
  SHOWER_COPILOT_INTRO.length +
  SHOWER_COPILOT_SCALP_HALFWAY.length +
  SHOWER_COPILOT_EXIT_READY.length +
  STAGE0_COPILOT_OPENERS_FLAT.length +
  STAGE0_AB_CHOICES.length +
  STUDY_SPRINT_QUIET_START.length +
  STUDY_SPRINT_CHECKIN_FIVE_M.length +
  HELP_COPILOT_ENGAGE.length +
  STALL_CHECKIN_PROMPT.length +
  STALL_SNOOZE_ACK.length +
  STALL_SHRINK_TWO_M.length +
  REDIRECT_MILD_WIT.length +
  RUSH_CATCH_MILD_WIT.length +
  FIELD_FACTS.length;

export const BUOYANCY_BEACON_UNLOCK: readonly string[] = [
  'Hold the hydrophones, Explorer Scott! Just like those famous nineteen ninety-two Friendly Floatees ocean-current ducks that charted the Pacific, you just surfaced an anomalous Buoyancy Beacon by speaking up and advocating for yourself like a true Mission Commander, and it is now permanently decrypted inside your digital Buoyancy Beacon Archive flipbook!',
  'Whoa, holographic Buoyancy Beacon intercepted off the starboard bow! Speaking up and asking for clarity like a true Mission Commander just decrypted a brand-new digital Friendly Floatees current beacon straight into your Buoyancy Beacon Archive flipbook!',
  'Telemetry alert, Commander Scott! You spoke up for yourself with calm courage, and the currents delivered an unexpected digital Buoyancy Beacon inspired by the nineteen ninety-two Friendly Floatees expedition—check your Buoyancy Beacon Archive flipbook anytime!',
  'Wait a second—sonar just decrypted a bright holographic Buoyancy Beacon right into the ship archive! Just like the nineteen ninety-two Friendly Floatees ocean drifters, speaking up charted a new breakthrough, and this digital beacon is permanently unlocked in your Buoyancy Beacon Archive flipbook!',
];

export const VAULT_SCRIPT_COUNT_WITH_BEACON =
  VAULT_SCRIPT_COUNT + BUOYANCY_BEACON_UNLOCK.length;

interface VaultDeckStorage {
  queues: Record<string, string[]>;
  lastSpoken: Record<string, string>;
  alternatingMode: Record<string, 'comedy' | 'fact'>;
}

function loadVaultDeckStorage(): VaultDeckStorage {
  try {
    const raw = window.localStorage.getItem(VAULT_DECK_STORAGE_KEY);
    if (!raw) return { queues: {}, lastSpoken: {}, alternatingMode: {} };
    const parsed = JSON.parse(raw) as Partial<VaultDeckStorage>;
    return {
      queues:
        parsed && typeof parsed.queues === 'object' && parsed.queues !== null
          ? (parsed.queues as Record<string, string[]>)
          : {},
      lastSpoken:
        parsed && typeof parsed.lastSpoken === 'object' && parsed.lastSpoken !== null
          ? (parsed.lastSpoken as Record<string, string>)
          : {},
      alternatingMode:
        parsed && typeof parsed.alternatingMode === 'object' && parsed.alternatingMode !== null
          ? (parsed.alternatingMode as Record<string, 'comedy' | 'fact'>)
          : {},
    };
  } catch {
    return { queues: {}, lastSpoken: {}, alternatingMode: {} };
  }
}

function saveVaultDeckStorage(deck: VaultDeckStorage): void {
  try {
    window.localStorage.setItem(VAULT_DECK_STORAGE_KEY, JSON.stringify(deck));
  } catch {
    // Ignore storage quota errors
  }
}

function shuffleLines(lines: readonly string[], avoidFirst?: string): string[] {
  const arr = [...lines];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  if (avoidFirst && arr.length > 1 && arr[0] === avoidFirst) {
    const swapIdx = 1 + Math.floor(Math.random() * (arr.length - 1));
    const tmp = arr[0];
    arr[0] = arr[swapIdx];
    arr[swapIdx] = tmp;
  }
  return arr;
}

function drawFromShuffledDeckWithMeta(
  deckKey: string,
  pool: readonly string[]
): VaultScriptDrawResult {
  if (pool.length === 0) {
    return { text: '', variantIndex: 1, totalVariants: 1, deckKey };
  }
  if (pool.length === 1) {
    return { text: pool[0], variantIndex: 1, totalVariants: 1, deckKey };
  }

  const storage = loadVaultDeckStorage();
  const validSet = new Set(pool);
  let queue = Array.isArray(storage.queues[deckKey])
    ? storage.queues[deckKey].filter((item) => validSet.has(item))
    : [];

  if (queue.length === 0) {
    queue = shuffleLines(pool, storage.lastSpoken[deckKey]);
  }

  const nextLine = queue.shift() ?? pool[0];
  storage.queues[deckKey] = queue;
  storage.lastSpoken[deckKey] = nextLine;
  saveVaultDeckStorage(storage);

  const idx = pool.indexOf(nextLine);
  return {
    text: nextLine,
    variantIndex: idx >= 0 ? idx + 1 : 1,
    totalVariants: pool.length,
    deckKey,
  };
}

export function getTimeOfDayVaultCategory(
  now = new Date()
): 'morning_greetings' | 'afternoon_greetings' | 'evening_greetings' {
  const mins = now.getHours() * 60 + now.getMinutes();
  if (mins >= 5 * 60 && mins < 11 * 60 + 30) return 'morning_greetings';
  if (mins >= 11 * 60 + 30 && mins < 17 * 60 + 30) return 'afternoon_greetings';
  return 'evening_greetings';
}

export function getQuotaSaverVaultMode(): boolean {
  try {
    const raw = window.localStorage.getItem(QUOTA_SAVER_VAULT_STORAGE_KEY);
    if (raw === null) return true;
    return raw !== 'false';
  } catch {
    return true;
  }
}

export function setQuotaSaverVaultMode(enabled: boolean): void {
  try {
    window.localStorage.setItem(QUOTA_SAVER_VAULT_STORAGE_KEY, enabled ? 'true' : 'false');
    window.dispatchEvent(new CustomEvent(QUOTA_SAVER_VAULT_EVENT, { detail: enabled }));
  } catch {
    // Ignore storage write errors
  }
}

function drawAlternatingComedyOrFact(
  slotKey: string,
  comedyDeckKey: string,
  comedyPool: readonly string[],
  factDeckKey: string,
  factPool: readonly string[]
): VaultScriptDrawResult {
  const storage = loadVaultDeckStorage();
  const prev = storage.alternatingMode[slotKey];
  const nextMode: 'comedy' | 'fact' = prev === 'comedy' ? 'fact' : 'comedy';
  storage.alternatingMode[slotKey] = nextMode;
  saveVaultDeckStorage(storage);

  return nextMode === 'fact'
    ? drawFromShuffledDeckWithMeta(factDeckKey, factPool)
    : drawFromShuffledDeckWithMeta(comedyDeckKey, comedyPool);
}

/**
 * Draws the next non-repeating pre-authored static script along with variant metadata
 * (Deck Variant X of Y) using Fisher-Yates shuffled localStorage deck ('horizon_vault_deck_v1').
 */
export function drawVaultScriptWithMeta(
  category: string,
  stepKey?: string
): VaultScriptDrawResult {
  const normalizedCat = category.trim().toLowerCase();

  if (normalizedCat === 'morning_greetings') {
    return drawAlternatingComedyOrFact(
      'morning_greetings',
      'morning_greetings',
      MORNING_GREETINGS,
      'morning_fact_greetings',
      MORNING_FACT_GREETINGS
    );
  }
  if (normalizedCat === 'afternoon_greetings') {
    return drawAlternatingComedyOrFact(
      'afternoon_greetings',
      'afternoon_greetings',
      AFTERNOON_GREETINGS,
      'afternoon_fact_greetings',
      AFTERNOON_FACT_GREETINGS
    );
  }
  if (normalizedCat === 'evening_greetings') {
    return drawAlternatingComedyOrFact(
      'evening_greetings',
      'evening_greetings',
      EVENING_GREETINGS,
      'evening_fact_greetings',
      EVENING_FACT_GREETINGS
    );
  }
  if (normalizedCat === 'routine_openers') {
    const openerKey = (stepKey ?? '').trim().toUpperCase() as RoutineOpenerKey;
    const pool = ROUTINE_OPENERS[openerKey];
    if (pool) {
      return drawFromShuffledDeckWithMeta(`routine_openers:${openerKey}`, pool);
    }
    const allOpeners = Object.values(ROUTINE_OPENERS).flat();
    return drawFromShuffledDeckWithMeta('routine_openers:all', allOpeners);
  }
  if (normalizedCat === 'step_confirmations' || normalizedCat === 'step_praise_and_transitions') {
    return drawAlternatingComedyOrFact(
      'step_confirmations',
      'step_confirmations',
      STEP_CONFIRMATIONS,
      'step_fact_confirmations',
      STEP_FACT_CONFIRMATIONS
    );
  }
  if (normalizedCat === 'marine_biology_and_fishing') {
    return drawFromShuffledDeckWithMeta('marine_biology_and_fishing', MARINE_BIOLOGY_AND_FISHING);
  }
  if (normalizedCat === 'aurelia_planet_lore') {
    return drawFromShuffledDeckWithMeta('aurelia_planet_lore', AURELIA_PLANET_LORE);
  }
  if (normalizedCat === 'weird_state_facts') {
    return drawFromShuffledDeckWithMeta('weird_state_facts', WEIRD_STATE_FACTS);
  }
  if (normalizedCat === 'crazy_food_facts') {
    return drawFromShuffledDeckWithMeta('crazy_food_facts', CRAZY_FOOD_FACTS);
  }
  if (normalizedCat === 'field_facts' || normalizedCat === 'field_fact') {
    return drawFromShuffledDeckWithMeta('field_facts', FIELD_FACTS);
  }
  if (normalizedCat === 'routine_steps') {
    const normalizedStep = (stepKey ?? '').trim().toUpperCase() as RoutineStepKey;
    const pool = ROUTINE_STEPS[normalizedStep];
    if (pool) {
      return drawFromShuffledDeckWithMeta(`routine_steps:${normalizedStep}`, pool);
    }
    const allRoutineLines = Object.values(ROUTINE_STEPS).flat();
    return drawFromShuffledDeckWithMeta('routine_steps:all', allRoutineLines);
  }
  if (normalizedCat === 'system_and_modes') {
    const modeKey = (stepKey ?? '').trim().toLowerCase();
    if (modeKey === 'sanctum_enter') {
      return {
        text: SYSTEM_AND_MODES.sanctum_enter,
        variantIndex: 1,
        totalVariants: 1,
        deckKey: 'system_and_modes:sanctum_enter',
      };
    }
    if (modeKey === 'sanctum_exit') {
      return {
        text: SYSTEM_AND_MODES.sanctum_exit,
        variantIndex: 1,
        totalVariants: 1,
        deckKey: 'system_and_modes:sanctum_exit',
      };
    }
    if (modeKey === 'text_only') {
      return {
        text: SYSTEM_AND_MODES.text_only,
        variantIndex: 1,
        totalVariants: 1,
        deckKey: 'system_and_modes:text_only',
      };
    }
    if (modeKey === 'sensor_desync') {
      return drawFromShuffledDeckWithMeta(
        'system_and_modes:sensor_desync',
        SYSTEM_AND_MODES.sensor_desync
      );
    }
    const allSystemLines = [
      SYSTEM_AND_MODES.sanctum_enter,
      SYSTEM_AND_MODES.sanctum_exit,
      SYSTEM_AND_MODES.text_only,
      ...SYSTEM_AND_MODES.sensor_desync,
    ];
    return drawFromShuffledDeckWithMeta('system_and_modes:all', allSystemLines);
  }

  if (normalizedCat === 'call_your_shot_prompt') {
    return drawFromShuffledDeckWithMeta('call_your_shot_prompt', CALL_YOUR_SHOT_PROMPT);
  }
  if (normalizedCat === 'call_your_shot_complete') {
    return drawFromShuffledDeckWithMeta('call_your_shot_complete', CALL_YOUR_SHOT_COMPLETE);
  }
  if (normalizedCat === 'prosthetic_gear_check') {
    return drawFromShuffledDeckWithMeta('prosthetic_gear_check', PROSTHETIC_GEAR_CHECK);
  }
  if (normalizedCat === 'act_clt_trap_check') {
    return drawFromShuffledDeckWithMeta('act_clt_trap_check', ACT_CLT_TRAP_CHECK);
  }
  if (normalizedCat === 'stage2_self_cue') {
    return drawFromShuffledDeckWithMeta('stage2_self_cue', STAGE2_SELF_CUE);
  }
  if (normalizedCat === 'stage2_cluster') {
    return drawFromShuffledDeckWithMeta('stage2_cluster', STAGE2_CLUSTER);
  }
  if (normalizedCat === 'stage3_single_cue') {
    return drawFromShuffledDeckWithMeta('stage3_single_cue', STAGE3_SINGLE_CUE);
  }
  if (normalizedCat === 'stage1_downshift') {
    return drawFromShuffledDeckWithMeta('stage1_downshift', STAGE1_DOWNSHIFT);
  }
  if (normalizedCat === 'bedtime_step7_ifthen') {
    return drawFromShuffledDeckWithMeta('bedtime_step7_ifthen', BEDTIME_STEP7_IFTHEN);
  }
  if (normalizedCat === 'shower_copilot_intro') {
    return drawFromShuffledDeckWithMeta('shower_copilot_intro', SHOWER_COPILOT_INTRO);
  }
  if (normalizedCat === 'shower_copilot_scalp_halfway') {
    return drawFromShuffledDeckWithMeta(
      'shower_copilot_scalp_halfway',
      SHOWER_COPILOT_SCALP_HALFWAY
    );
  }
  if (normalizedCat === 'shower_copilot_exit_ready') {
    return drawFromShuffledDeckWithMeta('shower_copilot_exit_ready', SHOWER_COPILOT_EXIT_READY);
  }
  if (normalizedCat === 'stage0_copilot_openers') {
    const rKey = (stepKey ?? '').trim().toLowerCase();
    const pool = STAGE0_COPILOT_OPENERS[rKey];
    if (pool) {
      return drawFromShuffledDeckWithMeta(`stage0_copilot_openers:${rKey}`, pool);
    }
    return drawFromShuffledDeckWithMeta('stage0_copilot_openers:all', STAGE0_COPILOT_OPENERS_FLAT);
  }
  if (normalizedCat === 'stage0_ab_choices') {
    return drawFromShuffledDeckWithMeta('stage0_ab_choices', STAGE0_AB_CHOICES);
  }
  if (normalizedCat === 'study_sprint_quiet_start') {
    return drawFromShuffledDeckWithMeta('study_sprint_quiet_start', STUDY_SPRINT_QUIET_START);
  }
  if (normalizedCat === 'study_sprint_checkin_5m') {
    return drawFromShuffledDeckWithMeta('study_sprint_checkin_5m', STUDY_SPRINT_CHECKIN_FIVE_M);
  }
  if (normalizedCat === 'help_copilot_engage') {
    return drawFromShuffledDeckWithMeta('help_copilot_engage', HELP_COPILOT_ENGAGE);
  }
  if (normalizedCat === 'stall_checkin_prompt') {
    return drawFromShuffledDeckWithMeta('stall_checkin_prompt', STALL_CHECKIN_PROMPT);
  }
  if (normalizedCat === 'stall_snooze_ack') {
    return drawFromShuffledDeckWithMeta('stall_snooze_ack', STALL_SNOOZE_ACK);
  }
  if (normalizedCat === 'stall_shrink_2m') {
    return drawFromShuffledDeckWithMeta('stall_shrink_2m', STALL_SHRINK_TWO_M);
  }
  if (normalizedCat === 'redirect_mild_wit') {
    return drawFromShuffledDeckWithMeta('redirect_mild_wit', REDIRECT_MILD_WIT);
  }
  if (normalizedCat === 'rush_catch_mild_wit') {
    return drawFromShuffledDeckWithMeta('rush_catch_mild_wit', RUSH_CATCH_MILD_WIT);
  }
  if (normalizedCat === 'buoyancy_beacon_unlock') {
    return drawFromShuffledDeckWithMeta('buoyancy_beacon_unlock', BUOYANCY_BEACON_UNLOCK);
  }

  return drawFromShuffledDeckWithMeta(getTimeOfDayVaultCategory(), MORNING_GREETINGS);
}

/**
 * Legacy-compatible wrapper returning only the drawn static Vault string.
 */
export function getNextVaultScript(category: string, stepKey?: string): string {
  return drawVaultScriptWithMeta(category, stepKey).text;
}
