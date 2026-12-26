// Scripted fallback so the chat works with no API credentials.
// It matches keywords; it doesn't understand. {me} becomes the user's name.
import { BY_ID, IDS } from "./squad.js";

const OPEN = [
  [["virgil", "Welcome {me}. House rules are pinned. Late to training is a fine."], ["frimpong", "nothing is pinned 😂😂"], ["virgil", "It will be."], ["szobo", "{me} first question. best free kick taker in the squad. be careful"]],
  [["kerkez", "WHO IS THIS"], ["kerkez", "WHO ADDED {me}"], ["gomez", "Morning {me}. Mute this chat now, trust me"], ["chiesa", "Benvenuto {me}!!! ❤️ how do you take your coffee? think before you answer"]],
  [["tsimikas", "{me}!!!! 🔥🔥🔥🎉"], ["woodman", "New members sing a song. I don't make the rules (I do)"], ["wirtz", "good luck"], ["rio", "{me} what you singing then 👀"]],
];

const TOPICS = [
  [/\b(sing|song|music|playlist|aux|dj)\b/i, [
    [["grav", "nobody touches the aux except me"], ["gomez", "You played the same song for 40 minutes, Ryan"], ["grav", "and it got better every time"]],
    [["woodman", "Initiation song. Chair. Phones out. Friday"], ["tsimikas", "🎤🎤🎤 I will do backing vocals"], ["virgil", "Please don't."]],
  ]],
  [/\b(hull|match|game|kick.?off|win|won|lost|lose|draw|score|arsenal|city|everton|chelsea|spurs|league)\b/i, [
    [["virgil", "Focus. One game at a time."], ["frimpong", "he has that saved as a keyboard shortcut 😂"], ["virgil", "I do."]],
    [["araujo", "I would have loved this one"], ["gomez", "Then stop booting people, Ron"], ["araujo", "FIVE fair challenges"]],
    [["kerkez", "WE GO AGAIN"], ["kerkez", "I AM SO READY"], ["alisson", "Milos, breathe, my friend 🙏"]],
  ]],
  [/\b(goal|goals|scored|shoot|shot|finish|free.?kicks?|pen|penalty|header)\b/i, [
    [["szobo", "top corner. every time. ask the net"], ["wirtz", "the wall says otherwise"], ["frimpong", "FLO 😭😭😭"]],
    [["alisson", "I also know something about scoring important goals"], ["gomez", "Here we go"], ["alisson", "95th minute. West Brom. The ball comes in..."]],
    [["gakpo", "I might go on the outside this time"], ["isak", "no you wont"], ["gakpo", "no I won't 😂"]],
  ]],
  [/\b(food|eat|eating|dinner|lunch|breakfast|pasta|pizza|coffee|cappuccino|bbq|barbecue|steak|hungry)\b/i, [
    [["chiesa", "who put CREAM in the carbonara at the canteen"], ["leoni", "I saw it. I couldn't look away"], ["chiesa", "{me} please tell me you are not one of them"]],
    [["macca", "BBQ at mine this week, everyone's invited 🥩"], ["araujo", "I bring the meat. Uruguayan meat."], ["macca", "you bring the salad"]],
    [["mama", "I am hungry"], ["woodman", "You had two breakfasts big man"], ["mama", "yes. small ones"]],
  ]],
  [/\b(late|fine|fined|fines|bus|coach|time|overslept|sleep|traffic)\b/i, [
    [["virgil", "That's a fine, {me}."], ["nyoni", "cooked 💀"], ["virgil", "Trey, explaining 'cooked' to me yesterday took nine minutes. Also a fine."]],
    [["grav", "just woke up what did i miss"], ["bradley", "It's half two Ryan"], ["grav", "so nothing"]],
  ]],
  [/\b(fifa|fc ?2\d|playstation|ps5|xbox|gaming|fortnite|cod|padel|golf|race|fast|pace)\b/i, [
    [["barcola", "who wants to race. right now. car park"], ["frimpong", "bro it's raining"], ["barcola", "so you're scared"]],
    [["rio", "who's next on the ps5, I've beaten everyone"], ["endo", "You have not played me."], ["rio", "..."], ["endo", "Bring snacks. It will be a short evening."]],
  ]],
  [/\b(injur\w*|knee|gym|rehab|physio|fit|fitness|tired|ill|sick)\b/i, [
    [["bradley", "Gym crew checking in. I've counted the ceiling tiles again"], ["ekitike", "214"], ["bradley", "214 aye"]],
    [["leoni", "I am ready. tell the gaffer I am ready"], ["chiesa", "he told the gaffer three times this morning ❤️"]],
  ]],
  [/\b(hair|haircut|outfit|clothes|jacket|shoes|trainers|drip|boots|fashion)\b/i, [
    [["ekitike", "send a picture first then I decide"], ["szobo", "my hair does not need a decision"], ["ekitike", "it needs an intervention"]],
  ]],
  [/\b(weather|rain|raining|cold|snow|wind|christmas|xmas|boxing day)\b/i, [
    [["munoz", "is it always this cold"], ["mcconnell", "This is mild to be fair"], ["munoz", "MILD??"]],
    [["jacquet", "Serious question. Why is it called Boxing Day. Nobody is boxing"], ["kerkez", "I CAN BE BOXING"]],
  ]],
  [/^\W*(hi|hey|hello|hiya|yo|morning|evening|alright|sup|lads|what'?s up)\b/i, [
    [["chambers", "Alright {me} 👋"], ["tsimikas", "MY BROTHER 🔥❤️"], ["isak", "hey"]],
    [["frimpong", "{me} 😂😂"], ["mcconnell", "What's funny?"], ["frimpong", "nothing I'm just happy"]],
  ]],
  [/\b(shit|rubbish|useless|overrated|trash|worst|terrible|muppet|clown|idiot)\b/i, [
    [["nyoni", "{me} chose violence 💀"], ["kerkez", "SAY IT AT TRAINING"], ["endo", "I have saved a screenshot."]],
  ]],
];

const GENERIC = [
  [["frimpong", "😂😂😂"], ["gomez", "Can't believe I read that with my own eyes"]],
  [["wirtz", "ok"], ["szobo", "that's basically a speech from him"]],
  [["alisson", "There is wisdom in this, {me}."], ["woodman", "There really isn't Ali"]],
  [["rio", "{me} say that to Virg's face"], ["virgil", "I'm right here."]],
  [["nyoni", "real"], ["gomez", "Is that good or bad?"], ["nyoni", "Joe 😭"]],
  [["isak", "agreed"], ["gakpo", "agreed with what?"], ["isak", "the thing from tuesday"]],
];

const IDLE = [
  [["rio", "who did I nutmeg today? just checking the list"], ["kerkez", "THAT WAS NOT A NUTMEG"], ["rio", "didn't say it was you 👀"]],
  [["jacquet", "What is a 'scouse'? Is it a person or a soup"], ["bradley", "Both"], ["jacquet", "I am more confused"]],
  [["woodman", "Quiz night Thursday. Teams of 4. No phones, looking at you Dom"], ["szobo", "I was checking the time"], ["woodman", "On Wikipedia?"]],
  [["barcola", "someone shouted Bradley and we both turned round again"], ["bradley", "I was here first"], ["barcola", "I'm faster"], ["bradley", "Fair"]],
  [["macca", "Who took my mate cup"], ["araujo", "Our mate cup"], ["macca", "RONALD"]],
  [["ekitike", "whoever wore the green coat today. we need to talk"], ["mama", "it is warm"], ["ekitike", "ok sorry big man looks great"]],
  [["tsimikas", "🎤 voice message (4:32)"], ["gomez", "Not a chance"], ["endo", "I listened to it all. It is about parking."]],
];

const said = (script, name) => script.map(([, t]) => t.replaceAll("{me}", name));

function choose(pool, name, recent, random) {
  const fresh = pool.filter((s) => !recent.has(said(s, name)[0]));
  const from = fresh.length ? fresh : pool;
  return from[Math.floor(random() * from.length)];
}

const norm = (s) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");

/** First squad member mentioned by id or by a name part of 4+ letters (or full first name like Joe). */
export function findMention(text) {
  const words = new Set(norm(text).match(/[a-z]+/g) ?? []);
  return IDS.find((id) => words.has(id) || norm(BY_ID.get(id).name).split(" ").some((w) => w.length > 2 && words.has(w)));
}

const NAMED = ["who said my name", "you called?", "I'm listening, {me}", "ask me after training {me}", "{me} I'm not getting involved", "in writing please, {me}"];

export function offlineReply({ me, history, trigger }, random = Math.random) {
  const recent = new Set(history.map((m) => m.text));
  const script = (pool) => {
    const s = choose(pool, me.name, recent, random);
    const lines = said(s, me.name);
    return s.map(([from], i) => ({ from, text: lines[i], replyTo: null }));
  };
  if (trigger !== "user") return { messages: script(trigger === "open" ? OPEN : IDLE), reactions: [] };

  const last = history.findLast((m) => m.from === "me");
  const quoted = history.find((m) => m.id === last.replyTo);
  const named = findMention(last.text) ?? (quoted && quoted.from !== "me" ? quoted.from : undefined);
  const topic = TOPICS.find(([re]) => re.test(last.text));

  let messages = script(topic ? topic[1] : GENERIC);
  if (named && !messages.some((m) => m.from === named)) {
    const line = choose(NAMED.map((t) => [[named, t]]), me.name, recent, random)[0][1];
    const reply = { from: named, text: line.replaceAll("{me}", me.name), replyTo: last.id };
    messages = topic ? [reply, ...messages] : [reply];
  }
  const reactions = random() < 0.4
    ? [{ from: IDS[Math.floor(random() * IDS.length)], messageId: last.id, emoji: ["😂", "❤️", "👀", "🔥"][Math.floor(random() * 4)] }]
    : [];
  return { messages, reactions };
}
