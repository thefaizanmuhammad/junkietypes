const easy = `
the of to and in is it you that he was for on are as with his they be at one have this from
or had by not what all were we when your can said there use an each which she do how their
if will up other about out many then them these so some her would make like him into time
has look two more write go see number way could people my than first water been call who now
find long down day did get come made may part over new sound take only little work know
place year live me back give most very after thing our just name good sentence man think say
great where help through much before line right too mean old any same tell boy follow came
want show also around form three small set put end does another well large must big even
such because turn here why ask went men read need land home us move try kind hand picture
again change off play spell air away animal house point page letter mother answer found
study still learn should world high every near add food between own below country plant last
school father keep tree never start city earth eye light thought head under story saw left
few while along might close open next night real life stop always watch both often together
once white children begin got walk example ease paper group music those mark book carry rain
river car feet care second enough plain girl usual young ready above space road bird body
family song door black short best hour better true during hundred five remember step early
hold west ground interest reach fast green field rest sea sun morning voice slow love person
serve appear friend side warm face wood main street game round clear mind room course full
fire south snow wind table top north idea key stone town word though path strong travel grow
across beach blue corner stand bring until window hear build feel seen cloud sky garden
front sleep among listen simple run behind wait alone quiet deep soft hope smile note break
hard spring chair happy easy late stay meet plan map fresh lake train boat mountain minute
shape clean drive cover dark dream past week save climb talk bright floor brave ocean
`;
const hard = `
architecture rhythm circumstance different disappear necessary definite subtle extraordinary
environment imagination parallel separate exercise algorithm development curiosity boundary
knowledge influence consistent purpose tomorrow delicate opportunity similar temperature
independent unexpected impossible frequent equilibrium occasionally essential perspective
precision concentration communication technology distraction complicated vocabulary
immediate expression consequence photograph magnificent instrument comfortable professional
throughout accurate experience decision patience measure celebration preparation foundation
ordinary attention hesitation potential sustainable thoughtful adventure language memory
appearance brilliant accelerate unfamiliar discovery deliberate character phenomenon
confident continuous technique challenge emphasis irregular collection sequence elegant
recommendation accommodate responsibility hypothesis beautiful maintenance restaurant
achievement mysterious reconcile authentic performance preserve principle unfortunately
accompany guarantee accessibility discipline privilege university existence foreign
explanation wonderful approach punctuation movement determination efficiency receive awkward
enthusiasm electricity mountain emphasize experimental horizon information ability strategy
changeable courage observation peculiar destination relevant analysis difficult organization
description distinct argument distance improvement landscape surprise unpredictable
successful repetition systematic participate reliable direction sensitive individual
confidence international engineering familiar ambitious intelligence creativity practical
atmosphere afternoon appropriate sufficient strength noticeable exceptional original
particularly geometry competition acceptable available efficient equivalent suggestion
exaggerate beginning calendar neighbor judgment flexible satellite psychology complexity
ambiguous experiment spectacular evidence achieve civilization gratitude articulate
fascinating machinery probability mathematics resolution creative historical generous
tradition archaeological translation remarkable generation comparison literature connection
conversation possibility significance library association perfection demonstrate compassion
consciousness adventurous perseverance occurrence laboratory sentence simultaneous
coincidence productive accidental intelligent responsible flexibility signature progress
satisfaction impression technical scientific procedure confusion problem effective solution
persistence quotation encourage reserve system talent quality practice arrival organize
request mystery moment protect clear variety thought become beside process maintain advance
recover promise explore project question examine describe between another against toward
every without through before around those beyond again until while create people always
change places
`;

// A shuffled bag avoids repeats until the available vocabulary has been used.
export function wordSource(settings, random = Math.random) {
  const pool = (settings.difficulty === 'easy' ? easy : hard).trim().split(/\s+/);
  let bag = [];
  let previous;
  let position = 0;
  let capital = true;
  return (count) =>
    Array.from({ length: count }, () => {
      if (!bag.length) {
        bag = [...pool];
        for (let i = bag.length - 1; i > 0; i--) {
          const j = Math.floor(random() * (i + 1));
          [bag[i], bag[j]] = [bag[j], bag[i]];
        }
        if (bag.at(-1) === previous) [bag[0], bag[bag.length - 1]] = [bag.at(-1), bag[0]];
      }
      let word = bag.pop();
      previous = word;
      position++;
      if (settings.numbers && (position % 9 === 4 || random() < 0.05)) {
        word = String(Math.floor(10 + random() * 990));
      }
      if (settings.punctuation) {
        if (capital) word = word[0].toUpperCase() + word.slice(1);
        capital = position % 9 === 0;
        if (capital) word += random() < 0.8 ? '.' : '?';
        else if (position % 9 === 4) word += ',';
      }
      return word;
    });
}

// Each row is a complete scene. Shorter versions stop at sentence boundaries.
const passages = {
  easy: [
    [
      'The last bus rolled down the hill just as the lights came on in the town below.',
      'I took a seat by the window and watched the first drops of rain draw lines across the glass.',
      'Across the aisle a boy held a paper boat in both hands. At the next stop he ran out to set it free in the stream beside the road.',
    ],
    [
      'Every morning the baker sets a bowl of water by the door for the birds.',
      'They arrive in pairs before the first tray of bread comes out of the oven. One small bird always waits on the same chair.',
      'Today the chair was gone, so the bird sat on the handle of a red bike. It rode all the way to the corner before it flew away.',
    ],
    [
      'We left our shoes on the bank and stepped into the cool water of the lake.',
      'My sister found a smooth stone and sent it skipping over the surface. We counted seven small rings before it sank.',
      'For the rest of the day we tried to beat her score. By sunset we had learned a great deal about stones and very little about winning.',
    ],
    [
      'There is a little book shop at the end of our street that stays open late.',
      'The owner keeps a map on the wall. Each time a reader buys a travel book, they put a pin in the place they want to visit.',
      'I asked him where he would like to go. He took a blue pin from the jar and placed it right in the middle of our street.',
    ],
    [
      'We built a small kite from two sticks and a sheet of yellow paper.',
      'The wind was too weak to lift it at first. Then a gust came over the wall and pulled the string tight in my hands.',
      'From the far end of the field my brother waved both arms. For one bright moment the kite was the only thing in the sky.',
    ],
    [
      'The first thing I learned to cook was a simple pot of rice.',
      'My father showed me how to wash the grains and how to tell when the water was just right. Then he let me try.',
      'I burned the bottom of the pot that night. We ate the top half with a spoon and saved the rest of the lesson for another day.',
    ],
  ],
  hard: [
    [
      'At 6:15, the station clock stopped. Remarkably, the passengers continued to glance at it as though nothing had happened.',
      "A mechanic balanced a ladder against the wall, removed the brass cover, and discovered a sparrow's nest tucked behind the minute hand.",
      'By unanimous agreement, the repairs were postponed until spring. Someone penciled the departure times on a board beneath the clock, and the sparrows enjoyed an exceptionally punctual breakfast.',
    ],
    [
      'The architect arrived with three proposals, a perfectly sharpened pencil, and an unexpected question. Where does the afternoon light fall?',
      'Nobody had thought to measure it. We spent the next two hours tracing shadows across the courtyard while she quietly revised her drawings.',
      'When the library finally opened, every reading desk faced the garden. Even in December, visitors could finish a chapter without switching on a lamp.',
    ],
    [
      'A telescope reveals an extraordinary contradiction. The farther we look into the universe, the earlier the moment we observe.',
      'Light from a distant galaxy may have crossed an immense stretch of space before the first human beings appeared on Earth.',
      'Collecting that ancient light requires patience, precise instruments, and an unusually clear sky. Sometimes the most revealing detail in an observation is a faint smudge near the edge of the photograph.',
    ],
    [
      'The orchestra rehearsed the final movement eleven times, yet the conductor remained dissatisfied with a single measure of silence.',
      'She asked the musicians to listen carefully to the room after the last note faded. A gentle vibration lingered beneath the wooden floor.',
      'On the twelfth attempt, everyone waited for that vibration to disappear. The difference lasted less than a second, but it changed the character of the entire performance.',
    ],
    [
      "A programmer's most useful discovery on Thursday was a handwritten diagram from the previous summer.",
      'Between two carefully labeled arrows, a colleague had scribbled a warning about requests arriving in the wrong sequence. That explained the occasional duplicate receipt.',
      'We reproduced the problem in a dozen lines, corrected the assumption, and kept the example as a permanent test. The diagram still hangs above the coffee machine.',
    ],
    [
      'Restoring a centuries-old manuscript demands an unusual combination of chemistry, historical knowledge, and restraint.',
      'Under ultraviolet light, a conservator identified several lines of faded handwriting beneath the illustration. The apparently decorative border contained a second, much older text.',
      'Rather than disturb the fragile surface, the team photographed each fragment at multiple wavelengths. A careful comparison revealed a shopping list, complete with quantities and surprisingly precise instructions for choosing pears.',
    ],
  ],
};

export function passageSource() {
  const queues = { easy: [], hard: [] };
  const previous = {};
  return ({ difficulty, passage }) => {
    const queue = queues[difficulty];
    if (!queue.length) {
      const choices = [...passages[difficulty]];
      while (choices.length)
        queue.push(choices.splice(Math.floor(Math.random() * choices.length), 1)[0]);
      if (queue.at(-1) === previous[difficulty]) queue.unshift(queue.pop());
    }
    const scene = queue.pop();
    previous[difficulty] = scene;
    return scene.slice(0, { short: 1, medium: 2, long: 3 }[passage]).join(' ').split(' ');
  };
}
