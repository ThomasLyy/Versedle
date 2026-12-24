// Couleur dominante du pelage ou du plumage de chaque villageois (nom anglais), hors vêtements.
// Classée à l'œil sur les icônes du jeu, puis recoupée avec un calcul de surface et les descriptions du wiki Fandom français.
// Turquoise : vert ou bleu selon la teinte ; crème : beige.
import { l } from "../lib.mjs";

const COLORS = [
  [l("Blanc", "White"), [
    "Tulin", "Annalisa", "Apollo", "Astrid", "Bella", "Bianca", "Blanche", "Bones", "Bree", "Celia", "Chelsea", "Chester", "Chevre", "Colton",
    "Cranston", "Diana", "Dora", "Flurry", "Gabi", "Genji", "Gladys", "Goose", "Greta", "Iggly", "Jacob", "Kabuki", "Lucky", "Lucy",
    "Margie", "Marshal", "Merry", "Mitzi", "Monique", "Muffy", "Olivia", "Pekoe", "Petri", "Pierce", "Pietro", "Piper", "Pompom", "Portia",
    "Purrl", "Rolf", "Ruby", "Savannah", "Tia", "Tiffany", "Tipper", "Tutu", "Whitney", "Willow",
  ]],
  [l("Beige", "Beige"), [
    "Ava", "Coco", "Daisy", "Deli", "Eugene", "Felicity", "Goldie", "Rhonda", "Shep", "Shino", "Tammi", "Zoe",
  ]],
  [l("Gris", "Gray"), [
    "Avery", "Barold", "Blaire", "Cephalobot", "Curt", "Deirdre", "Fang", "Gonzo", "Huck", "Marlo", "Mathilda", "Monty", "Nan", "Olive",
    "Ozzie", "Raymond", "Ribbot", "Rodeo", "Shari", "Sterling", "Walt",
  ]],
  [l("Noir", "Black"), [
    "Agnes", "Antonio", "Aurora", "Cole", "Cube", "Dotty", "Hamphrey", "Hopper", "Ken", "Kiki", "Punchy", "Raddle", "Roscoe", "Tasha",
    "Wade", "Walker",
  ]],
  [l("Marron", "Brown"), [
    "Anchovy", "Annalise", "Baabara", "Bangle", "Bea", "Billy", "Bonbon", "Boone", "Boyd", "Bud", "Butch", "Buzz", "Cally", "Carmen",
    "Claude", "Clay", "Ellie", "Elmer", "Elvis", "Erik", "Fauna", "Frita", "Grizzly", "Ike", "June", "Katt", "Kitty", "Kyle", "Lionel",
    "Louie", "Mac", "Maddie", "Maple", "Melba", "Molly", "O'Hare", "Papi", "Pashmina", "Patty", "Pecan", "Peck", "Plucky", "Reneigh", "Rex",
    "Roswell", "Rudy", "Sparro", "Sylvana", "Vic", "Victoria", "Vivian", "Weber", "Winnie", "Zell", "Zucker",
  ]],
  [l("Rouge", "Red"), [
    "Amelia", "Apple", "Benedict", "Biff", "Bill", "Caroline", "Cheri", "Cherry", "Cyd", "Ketchup", "Kid Cat", "Lucha", "Maelle",
    "Octavian", "Poppy", "Rasher", "Rio", "Rory",
  ]],
  [l("Orange", "Orange"), [
    "Alfonso", "Alice", "Anabelle", "Angus", "Audie", "Beau", "Bettina", "Biskit", "Broffina", "Bubbles", "Bunnie", "Carrie", "Cesar",
    "Chief", "Croque", "Cyrano", "Drift", "Faith", "Flip", "Hazel", "Kevin", "Lopez", "Maggie", "Olaf", "Pancetti", "Phoebe", "Pudge",
    "Rowan", "Sally", "Sandy", "Sheldon", "Simon", "Sly", "Soleil", "Spike", "Spork", "Stitches", "Tabby", "Tangy", "Teddy", "Tiansheng",
    "Timbra", "Tucker", "Wart Jr.", "Wendy",
  ]],
  [l("Jaune", "Yellow"), [
    "Viché", "Al", "Ankha", "Benjamin", "Chadder", "Chops", "Clyde", "Coach", "Cousteau", "Curlos", "Egbert", "Eloise", "Frett", "Gaston", "Graham",
    "Hamlet", "Harry", "Hippeux", "Joey", "Kitt", "Knox", "Leonardo", "Limberg", "Marty", "Mira", "Mott", "Nate", "Paula", "Pippy", "Ricky",
    "Stinky", "Tammy", "Toby", "Twiggy", "Tybalt",
  ]],
  [l("Vert", "Green"), [
    "Mineru", "Admiral", "Anicotti", "Big Top", "Boomer", "Boots", "Buck", "Camofrog", "Cashmere", "Charlise", "Cobb", "Deena", "Dobie", "Drago",
    "Drake", "Elise", "Frank", "Frobert", "Gruff", "Henry", "Jambette", "Jitters", "Julia", "Leopold", "Lily", "Lyman", "Marcel", "Mint",
    "Murphy", "Nibbles", "Opal", "Pango", "Prince", "Quillson", "Rocco", "Sasha", "Scoot", "Sprocket", "Tad",
  ]],
  [l("Bleu", "Blue"), [
    "Ace", "Agent S", "Alli", "Axel", "Azalea", "Bam", "Beardo", "Bertha", "Bluebear", "Boris", "Broccolo", "Bruce", "Chabwick", "Chai",
    "Derwin", "Dizzy", "Doc", "Ed", "Filbert", "Francine", "Friga", "Groucho", "Hans", "Hopkins", "Hornsby", "Hugh", "Ione", "Jacques",
    "Jay", "Jeremiah", "Julian", "Keaton", "Klaus", "Kody", "Lobo", "Lolly", "Moe", "Moose", "Naomi", "Pate", "Peewee", "Poncho", "Roald",
    "Robin", "Rodney", "Rooney", "Rosie", "Samson", "Sherb", "Skye", "Snake", "Sprinkle", "Stu", "T-Bone", "Tank", "Tex", "Tom", "Wolfgang",
    "Yuka",
  ]],
  [l("Violet", "Purple"), [
    "Cece", "Becky", "Bob", "Cleo", "Del", "Diva", "Flo", "Gigi", "Gloria", "Gwen", "Judy", "Kidd", "Mallary", "Megan", "Phil", "Queenie", "Quinn",
    "Renée", "Rizzo", "Rod", "Static", "Sydney", "Sylvia", "Vesta", "Violet",
  ]],
  [l("Rose", "Pink"), [
    "Bitty", "Canberra", "Candi", "Chow", "Chrissy", "Claudia", "Cookie", "Curly", "Dom", "Eunice", "Flora", "Freckles", "Freya", "Fuchsia",
    "Gala", "Gayle", "Marcie", "Marina", "Merengue", "Midge", "Miranda", "Nana", "Norma", "Paolo", "Peaches", "Peanut", "Peggy", "Penelope",
    "Pinky", "Puck", "Puddles", "Rilla", "Rocket", "Snooty", "Stella", "Truffles", "Ursala", "Velma", "Vladimir", "Étoile",
  ]],
];

/** Map nom anglais → couleur. */
export const COLOR = new Map(COLORS.flatMap(([color, names]) => names.map((n) => [n, color])));

// Villageois des mises à jour 1.9 (Sanrio) et 2.0, absents d'ACNHAPI. Source : wiki Fandom français ; loisir et photo : jeu.
// Nom anglais, nom français, espèce, personnalité, genre, loisir, anniversaire (jour/mois), photo.
export const EXTRA = [
  ["Quinn", "Astair", "Eagle", "Uchi", "Female", "Education", "20/1", "NpcNmlPbr10"],
  ["Rio", "Estrella", "Ostrich", "Peppy", "Female", "Music", "10/9", "NpcNmlOst04"],
  ["Chelsea", "Chelsea", "Deer", "Normal", "Female", "Play", "18/1", "NpcNmlDer10"],
  ["Shino", "Shino", "Deer", "Peppy", "Female", "Education", "31/10", "NpcNmlDer11"],
  ["Frett", "Foufou", "Dog", "Cranky", "Male", "Music", "30/10", "NpcNmlDog11"],
  ["Roswell", "Roswell", "Alligator", "Smug", "Male", "Nature", "2/5", "NpcNmlCrd05"],
  ["Ione", "Terra", "Squirrel", "Normal", "Female", "Fashion", "11/9", "NpcNmlSqu21"],
  ["Chai", "Chaï", "Elephant", "Peppy", "Female", "Play", "6/3", "NpcNmlElp11"],
  ["Zoe", "Cléo", "Anteater", "Normal", "Female", "Education", "10/2", "NpcNmlAnt05"],
  ["Rilla", "Rilla", "Gorilla", "Peppy", "Female", "Nature", "1/11", "NpcNmlGor11"],
  ["Marlo", "Marlou", "Hamster", "Cranky", "Male", "Education", "26/6", "NpcNmlHam09"],
  ["Faith", "Kolette", "Koala", "Uchi", "Female", "Music", "21/3", "NpcNmlKal07"],
  ["Sasha", "Alix", "Rabbit", "Lazy", "Male", "Fashion", "19/5", "NpcNmlRbt21"],
  ["Toby", "Toby", "Rabbit", "Smug", "Male", "Music", "10/7", "NpcNmlRbt20"],
  ["Étoile", "Étoile", "Sheep", "Normal", "Female", "Music", "25/12", "NpcNmlShp14"],
  ["Ace", "Boumboum", "Bird", "Jock", "Male", "Nature", "11/8", "NpcNmlBrd09"],
  ["Marty", "Marty", "Cub", "Lazy", "Male", "Play", "16/4", "NpcNmlCbr18"],
  ["Cephalobot", "Octoborg", "Octopus", "Smug", "Male", "Play", "1/4", "NpcNmlOcp04"],
  ["Chabwick", "Zinzin", "Penguin", "Lazy", "Male", "Play", "24/12", "NpcNmlPgn07"],
  ["Azalea", "Azalée", "Rhino", "Snooty", "Female", "Nature", "18/12", "NpcNmlRhn05"],
  ["Tiansheng", "Tiansheng", "Monkey", "Jock", "Male", "Fitness", "18/8", "NpcNmlMnk09"],
  ["Petri", "Shimi", "Mouse", "Snooty", "Female", "Education", "23/10", "NpcNmlMus19"],
  // Mise à jour 3.0 (Zelda et Splatoon). Source et photos : Nookipedia.
  ["Mineru", "Mineru", "Deer", "Snooty", "Female", "Education", "12/5", "https://dodo.ac/np/images/d/d2/Mineru_NH.png"],
  ["Tulin", "Babil", "Bird", "Jock", "Male", "Play", "3/3", "https://dodo.ac/np/images/f/f7/Tulin_NH.png"],
  ["Cece", "Kala", "Squirrel", "Peppy", "Female", "Play", "28/5", "https://dodo.ac/np/images/9/91/Cece_NH.png"],
  ["Viché", "Mara", "Squirrel", "Normal", "Female", "Music", "7/7", "https://dodo.ac/np/images/8/81/Vich%C3%A9_NH.png"],
];
