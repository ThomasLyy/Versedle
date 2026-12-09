// Catégories de pouvoir des persos comics (Marvel, X-Men, DC), écrites à la main : superhero-api ne les donne pas.
// Une ou deux catégories par perso (deux = indice partiel possible). Un perso absent d'ici est retiré du jeu :
// c'est voulu pour les persos trop obscurs pour être classés sans doute.
// n : aucun pouvoir (entraînement, gadgets simples)   t : technologie (armure, cybernétique, gadgets avancés)
// p : physique (force, résistance, agilité, sens, régénération)   s : vitesse / déplacement (vitesse, téléportation, vol)
// y : psychique (télépathie, télékinésie, contrôle mental)   e : élémentaire (feu, glace, foudre, météo, eau, plantes, magnétisme)
// g : énergie (projection, absorption, son, lumière)   m : métamorphose (forme, taille, élasticité, intangibilité, duplication)
// k : magie / mystique   c : cosmique (réalité, matière, puissance cosmique)
export const POWER_NAMES = {
  n: ["Aucun pouvoir", "No powers"], t: ["Technologie", "Technology"], p: ["Physique", "Physical"], s: ["Vitesse / déplacement", "Speed / movement"],
  y: ["Psychique", "Psychic"], e: ["Élémentaire", "Elemental"], g: ["Énergie", "Energy"], m: ["Métamorphose", "Shapeshifting"],
  k: ["Magie", "Magic"], c: ["Cosmique", "Cosmic"],
};

export const MARVEL = {
  "A-Bomb": "p", Abomination: "p", Abraxas: "c", "Absorbing Man": "m", "Agent Bob": "n", "Agent Zero": "g", "Air-Walker": "c",
  Ajax: "p", Angel: "s", "Angel Dust": "p", "Angel Salvadore": "s", Annihilus: "tc", "Ant-Man": "m", "Ant-Man II": "m", "Anti-Venom": "pm",
  Apocalypse: "mp", Arachne: "p", Arclight: "g", Ardina: "c", Ares: "pk", Ariel: "s", Armor: "p", Atlas: "m", Aurora: "sg", Azazel: "s",
  Banshee: "g", Battlestar: "p", Beast: "p", "Beta Ray Bill": "pe", Beyonder: "c", "Big Man": "n", Bishop: "g", "Black Bolt": "g",
  "Black Cat": "n", "Black Knight III": "k", "Black Mamba": "y", "Black Panther": "pt", "Black Widow": "n", Blackout: "g", Blade: "p",
  "Bling!": "pg", Blink: "s", "Blizzard II": "e", Blob: "p", "Box IV": "t", Bullseye: "n", Cable: "yt", Callisto: "p", Cannonball: "g",
  "Captain America": "p", "Captain Britain": "kp", "Captain Marvel": "g", Carnage: "pm", Chamber: "g", Changeling: "m", Cloak: "s",
  Colossus: "p", Copycat: "m", Cottonmouth: "p", Crystal: "e", Cyclops: "g", Dagger: "g", Daredevil: "p", Darkhawk: "t", Darkstar: "g",
  Dazzler: "g", Deadpool: "p", Deathlok: "t", Demogoblin: "k", Destroyer: "kt", Diamondback: "n", "Doc Samson": "p", "Doctor Doom": "tk",
  "Doctor Octopus": "t", "Doctor Strange": "k", Domino: "y", Dormammu: "k", "Drax the Destroyer": "p", Ego: "c", Electro: "e", Elektra: "n",
  "Emma Frost": "yp", Exodus: "y", Falcon: "t", Feral: "p", "Fin Fang Foom": "p", Firebird: "e", Firelord: "ce", Firestar: "g", Forge: "t",
  "Franklin Richards": "c", "Franklin Storm": "n", Frenzy: "p", Galactus: "c", Gambit: "g", Gamora: "p", "Ghost Rider": "k", Gladiator: "p",
  "Goblin Queen": "ky", Gravity: "g", "Green Goblin": "tp", "Green Goblin II": "tp", Groot: "pm", Havok: "g", Hawkeye: "n", "Hawkeye II": "n",
  Hela: "k", Hellcat: "n", Hercules: "p", "Hope Summers": "y", Hulk: "p", "Human Torch": "e", Husk: "m", "Hydro-Man": "em", Hyperion: "pc",
  Iceman: "e", "Invisible Woman": "mg", "Iron Fist": "kp", "Iron Man": "t", "Iron Monger": "t", "Jack of Hearts": "g", "Jean Grey": "y",
  "Jennifer Kale": "k", "Jessica Jones": "p", "John Wraith": "s", Jolt: "g", Jubilee: "g", Juggernaut: "pk", Justice: "y", Kang: "t",
  Kingpin: "n", Klaw: "g", "Kraven II": "n", "Kraven the Hunter": "p", "Lady Deathstrike": "tp", Leader: "y", Legion: "y", "Living Brain": "t",
  "Living Tribunal": "c", Lizard: "mp", Loki: "km", "Luke Cage": "p", "Mach-IV": "t", "Machine Man": "t", Magneto: "e", Magus: "c",
  "Man-Thing": "km", "Man-Wolf": "mp", Mandarin: "tk", Mantis: "y", "Marvel Girl": "y", Maverick: "g", Medusa: "m", Mephisto: "k", Mimic: "m",
  "Mister Fantastic": "m", "Mister Sinister": "my", Mockingbird: "n", MODOK: "yt", "Molten Man": "pe", "Moon Knight": "nk", Moonstone: "g",
  Morlun: "p", "Mr Immortal": "p", "Multiple Man": "m", Mysterio: "t", Mystique: "m", Namor: "p", Namora: "p", Namorita: "p", Nebula: "tp",
  "Negasonic Teenage Warhead": "g", "Nick Fury": "n", Nightcrawler: "s", Northstar: "s", "Nova (Richard Rider)": "cg", "Nova (Frankie Raye)": "ce",
  Odin: "kc", "One-Above-All": "c", Onslaught: "y", Plantman: "t", Polaris: "e", "Professor X": "y", Psylocke: "y", Punisher: "n",
  "Purple Man": "y", Pyro: "e", Quicksilver: "s", "Red Hulk": "pe", "Red Skull": "n", Rhino: "p", "Rocket Raccoon": "t", Rogue: "gp",
  Ronin: "n", Sabretooth: "p", Sage: "y", Sandman: "m", Sasquatch: "mp", "Scarlet Spider": "p", "Scarlet Spider II": "p", "Scarlet Witch": "k",
  Scorpia: "t", "Sebastian Shaw": "gp", Sentry: "pc", "Shadow King": "y", Shadowcat: "m", "Shang-Chi": "n", Shatterstar: "p", "She-Hulk": "p",
  Shocker: "t", Shriek: "g", Sif: "p", Silk: "p", "Silver Surfer": "c", Silverclaw: "m", Siryn: "g", Skaar: "p", Snowbird: "m", Songbird: "g",
  "Spider-Girl": "p", "Spider-Gwen": "p", "Spider-Man": "p", "Spider-Woman": "pg", "Spider-Woman III": "p", Spyke: "p", "Star-Lord": "t",
  Stardust: "c", Storm: "e", Sunspot: "gp", Swarm: "m", Synch: "m", Taskmaster: "n", Thanos: "pc", Thing: "p", Thor: "pe", "Thor Girl": "pe",
  Thunderbird: "p", Thunderstrike: "pe", Thundra: "p", "Tiger Shark": "p", Tigra: "pm", Tinkerer: "t", Toad: "p",
  "Toxin (Patrick Mulligan)": "pm", "Toxin (Eddie Brock)": "pm", Triton: "p", Ultragirl: "p", Ultron: "t", "Utgard-Loki": "k", Vanisher: "s",
  Venom: "pm", "Venom II": "pm", Vindicator: "t", Vision: "tm", Vulture: "t", Walrus: "p", "War Machine": "t", Warlock: "c", Warpath: "p",
  Wasp: "m", Watcher: "c", "Winter Soldier": "t", Wolfsbane: "m", Wolverine: "p", "Wonder Man": "pg", "Wyatt Wingfoot": "n", "X-23": "p",
  "X-Man": "y", Yellowjacket: "m", "Yellowjacket II": "m", Ymir: "pe",
};

export const DC = {
  "Abin Sur": "g", "Adam Strange": "t", "Alan Scott": "kg", "Alfred Pennyworth": "n", Amazo: "tm", "Animal Man": "m", "Anti-Monitor": "c",
  Aqualad: "pe", Aquaman: "p", Atlas: "p", "Atom Girl": "m", "Atom II": "m", Azrael: "nt", Bane: "p", Batgirl: "n", "Batgirl IV": "n",
  "Batgirl VI": "n", "Batman (Terry McGinnis)": "t", "Batman (Bruce Wayne)": "n", "Batwoman V": "n", "Beast Boy": "m", "Big Barda": "p",
  Bizarro: "p", "Black Adam": "kp", "Black Canary (Laurel Lance)": "g", "Black Canary (Dinah Drake Lance)": "g", "Black Flash": "c",
  "Black Lightning": "e", "Black Manta": "t", "Blue Beetle III": "t", Brainiac: "ty", "Brainiac 5": "t", Bumblebee: "tm", "Captain Atom": "g",
  "Captain Cold": "t", "Captain Marvel": "kp", "Captain Marvel II": "kp", Catwoman: "n", Chameleon: "m", Cheetah: "p", "Cheetah III": "p",
  "Citizen Steel": "p", "Clock King": "n", Cyborg: "t", "Cyborg Superman": "tp", Darkseid: "cp", Deadman: "y", Deadshot: "n", Deathstroke: "p",
  "Doctor Fate": "k", Doomsday: "p", "Dr Manhattan": "c", "Elongated Man": "m", Enchantress: "k", Etrigan: "k", Faora: "p",
  "Firestorm (Jason Rusch)": "c", "Firestorm (Ronald Raymond)": "c", Flash: "s", "Flash II": "s", "Flash III": "s", "General Zod": "p",
  Giganta: "m", Gog: "c", "Gorilla Grodd": "y", "Green Arrow": "n", "Guy Gardner": "g", "Hal Jordan": "g", "Harley Quinn": "n", Hawk: "p",
  Hawkgirl: "t", "Heat Wave": "t", Huntress: "n", Impulse: "s", Indigo: "t", Isis: "ke", "Jessica Cruz": "g", "John Constantine": "k",
  Joker: "n", "Kid Flash": "s", "Killer Croc": "p", "Killer Frost": "e", Kilowog: "g", "King Shark": "p", Krypto: "p", "Kyle Rayner": "g",
  "Lex Luthor": "nt", "Light Lass": "g", "Lightning Lad": "e", "Lightning Lord": "e", Lobo: "p", Magog: "gp", "Man-Bat": "m",
  "Martian Manhunter": "my", Match: "p", Maxima: "yp", Mera: "e", Metallo: "t", Metron: "tc", "Micro Lad": "m", Misfit: "s", "Miss Martian": "my",
  "Mister Freeze": "t", "Mister Mxyzptlk": "c", "Mister Zsasz": "n", Nightwing: "n", Offspring: "m", Osiris: "kp", Ozymandias: "n",
  Parademon: "p", Penguin: "n", "Phantom Girl": "m", "Plastic Man": "m", Plastique: "g", "Poison Ivy": "e", "Power Girl": "p",
  "Professor Zoom": "s", Question: "n", "Ra's Al Ghul": "n", Raven: "ky", Ray: "g", "Red Arrow": "n", "Red Hood": "n", "Red Robin": "n",
  "Red Tornado": "et", "Rick Flag": "n", Riddler: "n", "Rip Hunter": "t", "Robin V": "n", "Robin VI": "n", Rorschach: "n", Scarecrow: "t",
  "Shadow Lass": "g", "Simon Baz": "g", Sinestro: "g", Sobek: "p", "Solomon Grundy": "p", Spectre: "kc", Speedy: "n", Starfire: "gp",
  Stargirl: "t", Static: "e", Steel: "t", Steppenwolf: "p", Superboy: "p", "Superboy-Prime": "p", Supergirl: "p", Superman: "p",
  "Swamp Thing": "em", "The Comedian": "n", "Triplicate Girl": "m", "Two-Face": "n", Vibe: "g", Vixen: "p", Warp: "s", "White Canary": "n",
  Wildfire: "g", "Wonder Girl": "p", "Wonder Woman": "pk", Zatanna: "k", Zoom: "s",
};
