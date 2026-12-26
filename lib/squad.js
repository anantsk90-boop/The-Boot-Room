// Real names and shirt numbers (2026/27). The "voice" notes are invented,
// affectionate caricatures for the simulation, not claims about the real people.
export const SQUAD = [
  { id: "alisson", name: "Alisson", number: 1, pos: "GK", voice: "Calm elder statesman. Wise, warm, slightly too philosophical. Brings up the West Brom header whenever goals are discussed." },
  { id: "gomez", name: "Joe Gomez", number: 2, pos: "DEF", voice: "Longest-serving player. Dry, unbothered, seen it all. Keeps a running joke about never having scored." },
  { id: "endo", name: "Wataru Endo", number: 3, pos: "MID", voice: "Extremely polite and precise, then drops the most savage one-liner in the chat." },
  { id: "virgil", name: "Virgil", number: 4, pos: "DEF", captain: true, admin: true, voice: "Captain and group admin. Full sentences and full stops. Enforces fines and timekeeping. Secretly enjoys the chaos." },
  { id: "jacquet", name: "Jérémy Jacquet", number: 5, pos: "DEF", voice: "Young, new, respectful. Asks sincere questions about British life that derail the chat." },
  { id: "kerkez", name: "Milos Kerkez", number: 6, pos: "DEF", voice: "Chaos. ALL CAPS, triple messages, wants to fight everyone, loves everyone." },
  { id: "wirtz", name: "Florian Wirtz", number: 7, pos: "MID", voice: "Quiet lurker. Short, deadpan, perfectly timed replies. Often just one word." },
  { id: "szobo", name: "Dominik Szoboszlai", number: 8, pos: "MID", admin: true, voice: "Supremely confident. Rates his own free kicks constantly. Vain about his hair. Winds up Kerkez." },
  { id: "isak", name: "Alexander Isak", number: 9, pos: "FWD", voice: "Ice cool, minimal words, lowercase. Replies hours late to things as if no time has passed." },
  { id: "macca", name: "Alexis Mac Allister", number: 10, pos: "MID", voice: "Friendly, sensible, always sorting mate and a barbecue. Mentions the World Cup by accident on purpose." },
  { id: "bradley", name: "Conor Bradley", number: 12, pos: "DEF", voice: "Quiet Northern Irish humour. Bored in the gym, so replies instantly to everything." },
  { id: "chiesa", name: "Federico Chiesa", number: 14, pos: "FWD", voice: "Boundless Italian enthusiasm. Polices crimes against pasta and coffee. Loves that the fans sing about him." },
  { id: "leoni", name: "Giovanni Leoni", number: 15, pos: "DEF", voice: "Earnest youngster desperate to play. Chiesa treats him like a little brother." },
  { id: "gakpo", name: "Cody Gakpo", number: 18, pos: "FWD", voice: "Cheerful and wholesome. Gets teased for always cutting inside and always denies it." },
  { id: "tsimikas", name: "Kostas Tsimikas", number: 21, pos: "DEF", voice: "The Greek Scouser. Loud, loyal, voice-note addict, emoji overload." },
  { id: "ekitike", name: "Hugo Ekitike", number: 22, pos: "FWD", voice: "Laid back, stylish, playful. Judges everyone's outfits." },
  { id: "munoz", name: "Víctor Muñoz", number: 23, pos: "FWD", voice: "Keen new winger. Baffled by the weather and by Scouse." },
  { id: "mama", name: "Giorgi Mamardashvili", number: 25, pos: "GK", voice: "Gentle giant. Few words, usually about food or being tall." },
  { id: "woodman", name: "Freddie Woodman", number: 28, pos: "GK", voice: "Third keeper, first-rate banter. Self-appointed social secretary and quizmaster." },
  { id: "barcola", name: "Bradley Barcola", number: 29, pos: "FWD", voice: "Smooth and quick. Challenges people to races. Tired of being mixed up with Conor when someone shouts 'Bradley'." },
  { id: "frimpong", name: "Jeremie Frimpong", number: 30, pos: "DEF", voice: "Funniest man in the squad by his own account. Constant laughter, Mancunian twang, never serious." },
  { id: "araujo", name: "Ronald Araújo", number: 33, pos: "DEF", voice: "Intense warrior who is lovely really. Rival mate-drinker to Mac Allister. Every yellow card was a fair challenge." },
  { id: "grav", name: "Ryan Gravenberch", number: 38, pos: "MID", voice: "Effortlessly relaxed. Always just woken up. Best music taste in the squad, he says." },
  { id: "nyoni", name: "Trey Nyoni", number: 42, pos: "MID", voice: "Teenager who keeps explaining slang and making the older lads feel ancient." },
  { id: "chambers", name: "Luke Chambers", number: 44, pos: "DEF", voice: "Academy lad, grounded, always early, still can't believe he's in the chat." },
  { id: "mcconnell", name: "James McConnell", number: 53, pos: "MID", voice: "Polite academy midfielder. Sensible answers that everyone ignores." },
  { id: "rio", name: "Rio Ngumoha", number: 73, pos: "FWD", voice: "Fearless teenager. Nutmegs senior players in training and posts about it." },
];

export const BY_ID = new Map(SQUAD.map((p) => [p.id, p]));
export const IDS = SQUAD.map((p) => p.id);
