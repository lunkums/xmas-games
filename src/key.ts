/**
 * Stores answers for the various puzzles
 */

const CATEGORIES = [
	{
		class: "yellow",
		title: "OLI'S FRAGRANT INTERESTS",
		items: ["INCENSE", "LAVENDER", "LUSH", "TEA"],
	},
	{
		class: "green",
		title: "STOPS BETWEEN CBUS AND CHICAGO",
		items: ["BUC-EE'S", "LAFAYETTE", "LUKE", "SUBWAY"],
	},
	{
		class: "blue",
		title: "MICHAEL ___",
		items: ["CENTER", "JACKSON", "PLASTIC", "WAVE"],
	},
	{
		class: "purple",
		title: "START WITH NAMES OF OLI'S FRIENDS",
		items: ["BASELESS", "BLUE LINE", "DANCING", "K-POP"],
	},
] as const

const SONGS: { title: string; alias?: string[]; plays: number }[] = [
	/// SONGS FOR LUKE (MIXTAPE 4 LUKE VERSION #1)

	{ title: "Spit on a Stranger", plays: 25100021 },
	{ title: "You Make Me Weak At the Knees", plays: 3101144 },
	{ title: "Basically", plays: 12604621 },
	{ title: "Idle I'm", plays: 695803 },
	{ title: "Unlit Hallway", plays: 889225 },
	{ title: "Stealing Time", plays: 1686310 },
	{ title: "Playground Love", plays: 176406218 },
	{ title: "Secret Tongues", plays: 852903 },
	{ title: "Cannock Chase", plays: 114267813 },
	{ title: "Dream A Little Dream Of Me", plays: 401316391 },
	{ title: "Waters of March", plays: 2815027 },
	{ title: "Higher Power", plays: 4031 },
	{ title: "Heavy Head", plays: 66883 },
	{ title: "Birds", plays: 7646303 },
	{ title: "Everybody's Stalking", plays: 2122687 },
	{ title: "Rabbit in Your Headlights", plays: 23882075 },
	{ title: "I Mean It", plays: 198822 },
	{ title: "Bruise Cruise", plays: 5708334 },
	{
		title: "I Want You (She's So Heavy)",
		alias: ["I Want You", "She's So Heavy"],
		plays: 109755683,
	},

	/// 65.4 - The Isness

	{ title: "Hey", plays: 237182582 },
	// Intro (skit)
	{ title: "Paper Planes", plays: 1092687692 },
	{ title: "Summertime", plays: 4989249 },
	{ title: "Threat of Joy", plays: 91036807 },
	{ title: "Foolish and Fast", plays: 539356 },
	{ title: "Then I'd Be Satisfied with My Life", plays: 386595 },
	// Interlude (skit)
	//{ title: "I Want You (She's So Heavy)", plays: 109755683 }, (repeat)
	{ title: "In The Mouth A Desert", plays: 8605833 },
	{ title: "Letting Go", plays: 8297887 },
	{ title: "Mutilated Lips", plays: 12387243 },
	{ title: "I Won't Be There", plays: 139 },
	// Happy Birthday (skit)
	//{ title: "Happy Birthday, Oli!", plays: 3 },
	// Brain Stew (skit)
	{
		title: "25 or 6 to 4",
		alias: ["Brain Stew", "Twenty-Five or Six to Four"],
		plays: 167377081,
	},
	{ title: "Cigarettes and Coffee", plays: 94723567 },
	{
		title: "It Smells Like Bootyhole On Mars...Bring Me Back To Earth!",
		alias: ["It Smells Like Bootyhole On Mars"],
		plays: 135187,
	},
	{ title: "Stone Or Lavender", plays: 2794225 },
	{ title: "Earth it Shakes", plays: 66 },
	// Outro (skit)

	/// No Dawg, This Is Chicago!

	// In the Beginning... (skit)
	//{ title: "Chicago!", plays: 2 },
	{ title: "What A Wonderful World", plays: 856052006 },
	{
		title: "I Can't Help Myself (Sugar Pie, Honey Bunch)",
		alias: ["I Can't Help Myself", "Sugar Pie, Honey Bunch"],
		plays: 701054392,
	},
	{ title: "Video Killed the Radio Star", plays: 517594610 },
	{ title: "Ripped Pants", plays: 36061368 },
	{ title: "Chop Suey!", plays: 2169041051 },
	{ title: "Iris", plays: 3835305009 },
	{ title: "Here", plays: 9644342 },
	{ title: "Bethlehem-Hel Express", plays: 10067 },
	// Never Gonna Walk Again (skit)
	{ title: "The Distance", plays: 325334044 },
	{
		title: "Dev Lemons Eminem Impression",
		alias: ["Dev Lemons", "Eminem Impression"],
		plays: 610935,
	},
	{ title: "Didn't I", plays: 143807622 },
	{ title: "Carmen", alias: ["Opera Song"], plays: 36597057 },
	{ title: "The Weight", plays: 445681802 },
	{
		title: "Oh Jerusalem (Live)",
		alias: ["Oh Jerusalem"],
		plays: 5714149,
	},
	{ title: "12:51", alias: ["Twelve Fifty One"], plays: 159747815 },
	{ title: "Getting Up And Leaving", plays: 2492449 },
	{
		title: "Big Girls Don't Cry (Personal)",
		alias: ["Big Girls Don't Cry", "Personal"],
		plays: 833374063,
	},
	{ title: "Winter", plays: 9226024 },
	{ title: "I'm Making Believe", plays: 8802333 },
	// She-cago! (skit)

	/// COSMIC

	{ title: "Title", plays: 5532578 },
	{ title: "Water", plays: 20060 },
	{ title: "It's Something I Do", plays: 1184582 },
	{ title: "Steve's Boogie", plays: 840443 },
	{ title: "One of These Days", plays: 9113621 },
	{ title: "So Much Depends Upon", plays: 2528 },
	{ title: "Shades of Blue", plays: 438 },
	{ title: "See You Around", plays: 945707 },
	{ title: "Behind Glass", plays: 5964 },
	{ title: "I'm Batman", plays: 44428 },
	{ title: "Fragments 1A", plays: 4523 },
	{ title: "Leave It In My Dreams", plays: 48340489 },
	{ title: "Wind in Our Sail", plays: 9799667 },
	{ title: "Under Control", plays: 57918647 },
	{ title: "Bad Boys", plays: 25169 },
	{
		title: "Midnight Dipper - Soulwax Remix",
		alias: ["Midnight Dipper", "Soulwax Remix"],
		plays: 3336887,
	},
	{ title: "Big Time Nothing", plays: 8018247 },
	{ title: "Neon Roses", plays: 26655368 },
	{ title: "Condemned To Be Freaky", plays: 6144530 },
	{ title: "Ice Melt", plays: 45805603 },

	/// One Year With You

	{
		title: "Shadows feat. Jordan Rakei (Lehto Remix)",
		alias: ["Shadows"],
		plays: 304,
	},
	{ title: "sour diesel", plays: 1213534 },
	{ title: "Spunion", plays: 120277 },
	{ title: "soup", plays: 411277 },
	{ title: "Burndt Jamb", plays: 14157754 },
	{ title: "Gilded Age", plays: 11921 },
	{ title: "She Ain't Speakin' Now", plays: 592295 },
	{ title: "Rabbit Run", plays: 159078 },
	{ title: "Running", plays: 14728852 },
	{ title: "Fish Sticks", plays: 227526 },
	{ title: "Waving Flags", plays: 3436682 },
	{ title: "You Said", plays: 12244461 },
	{ title: "Last Train to London", plays: 451269018 },
	{ title: "The World, So Madly", plays: 550116 },
	{ title: "Kids", plays: 488089549 },
	{ title: "Gratisfaction", plays: 32600610 },
	{ title: "Maybe, This Time", plays: 1370149 },
	{ title: "February Stars", plays: 16701661 },
	{ title: "Misty", plays: 64287 },

	/// MY FAVORITE STORY IS YOU

	{
		title: "Undone - The Sweater Song",
		alias: ["Undone", "The Sweater Song"],
		plays: 311936247,
	},
	{ title: "Big Ears", alias: ["Track 9"], plays: 50 },
	//{ title: "I Wield The Hammer", plays: 0 },
	{ title: "Pets", plays: 42443283 },
	{ title: "The First Taste", plays: 36923461 },
	{ title: "Louise", plays: 43214 },
	{ title: "99.9F", alias: ["Ninety Nine Point Nine Degrees"], plays: 2718484 },
	{ title: "Ancient Walls of Flowers", plays: 15355624 },
	{ title: "Hot Knife", plays: 14839245 },
	{ title: "Girl of My Dreams", plays: 4442714 },
	{ title: "You and Me Song", plays: 81123110 },
	{ title: "Supernova", plays: 10264986 },
	{ title: "My Dearest Darling", plays: 18817673 },
	{ title: "Dedicated To the One I Love", plays: 106517708 },
	{
		title: "Nothing Even Matters (feat. D'Angelo)",
		alias: ["Nothing Even Matters"],
		plays: 120841220,
	},
	{ title: "I've Got To See You Again", plays: 41765961 },
	{ title: "Bold as a River", plays: 492 },
	//{ title: "Bless The Telephone", plays: 0 },
] as const

const NAME_GAME: Record<string, string[]> = {
	"Hanby ⟷ Great Honor": ["Lori", "Lorilei", "Glory"],
	"Theatre ⟷ British TV": ["Nellie", "Genie", "Telly"],
	"Marshmallows ⟷ Alien": ["Lauren", "Tucker", "Foreign"],
	"Oberlin ⟷ Butt": ["Danny", "Dani", "Fanny"],
	"Roommates ⟷ Desire to Harm": ["Alice", "Malice"],
	"Collective ⟷ Very Good": ["Randi", "Randy", "Dandy"],
	"Tattoo ⟷ Country Estate": ["Willa", "Villa"],
	"Duet ⟷ Tropical Fruit": ["Maya", "Papaya"],
	"Dancing ⟷ Extravagant Exaggeration": ["WD", "Hyperbole"],
	"Caprese ⟷ Drive Away": ["Blue", "Shoo"],
} as const

export { CATEGORIES, NAME_GAME, SONGS }
