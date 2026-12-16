/* ============================================================================
   FLATLEY HOLIDAY ARCADE -- GAME 7: HOLIDAY MOVIE TRIVIA BLITZ (V2)
   244 Clean Questions (No Giveaways) | 17 Modes: All, Compare, 4 Themes, 11 Movies
   3s Reading Grace + 12s Speed Bonus | Per-Mode Fisher-Yates Deck Shuffler
   ============================================================================ */

(function () {
  if (!window.FlatleyArcade) return;

  const W = 400;
  const H = 430;
  const QUESTIONS_PER_ROUND = 10;
  const READ_GRACE_SEC = 3.0;
  const ANSWER_DECAY_SEC = 12.0;

  const IC = {
    trophy: "\u{1F3C6}",
    sparkle: "\u2728",
    fire: "\u{1F525}",
    clock: "\u23F1\uFE0F",
    book: "\u{1F4D6}",
    check: "\u2713",
    cross: "\u2715",
    cinema: "\u{1F3AC}",
    candle: "\u{1F56F}\uFE0F",
    frosty: "\u26C4",
    diehard: "\u{1F3E2}",
    rudolph: "\u{1F98C}",
    tree: "\u{1F384}",
    bulb: "\u{1F4A1}",
    shield: "\u{1F6E1}\uFE0F",
    train: "\u{1F682}",
    house: "\u{1F3E0}",
    elf: "\u{1F9DD}",
    bell: "\u{1F514}",
    santa: "\u{1F385}",
    note: "\u{1F3B5}",
  };

  // Format: [movieKey, label, themeKey, question, [opts...], correctIdx]
  // themeKey: "northpole" | "music" | "family" | "action"
  const QUESTION_BANK = [
    // =========================================================================
    // 1. JOYEUX NOEL (20 Questions)
    // =========================================================================
    ["joyeuxnoel", `${IC.candle} Joyeux No\u00EBl`, "music", "Which war is the setting of Joyeux No\u00EBl?", ["World War I", "World War II", "The Crimean War"], 0],
    ["joyeuxnoel", `${IC.candle} Joyeux No\u00EBl`, "music", "In what year did the historical Christmas Truce take place?", ["1914", "1918", "1944"], 0],
    ["joyeuxnoel", `${IC.candle} Joyeux No\u00EBl`, "music", "Which three armies share the truce in the film?", ["French, Scottish & German", "American, French & Italian", "British, Russian & German"], 0],
    ["joyeuxnoel", `${IC.candle} Joyeux No\u00EBl`, "music", "Which carol sparks the truce across No Man's Land?", ["Silent Night", "Jingle Bells", "Deck the Halls"], 0],
    ["joyeuxnoel", `${IC.candle} Joyeux No\u00EBl`, "music", "What instrument do the Scottish soldiers play in the trenches?", ["Bagpipes", "Trumpets", "Violins"], 0],
    ["joyeuxnoel", `${IC.candle} Joyeux No\u00EBl`, "family", "What sport do the soldiers play together on Christmas Day?", ["Soccer", "Rugby", "Cricket"], 0],
    ["joyeuxnoel", `${IC.candle} Joyeux No\u00EBl`, "music", "What is Nikolaus Sprink's profession before the war?", ["Opera singer", "Schoolteacher", "Watchmaker"], 0],
    ["joyeuxnoel", `${IC.candle} Joyeux No\u00EBl`, "music", "Who travels to the front lines to sing with Nikolaus?", ["Anna S\u00F6rensen", "Clara Vance", "Marie Audebert"], 0],
    ["joyeuxnoel", `${IC.candle} Joyeux No\u00EBl`, "family", "What do the German soldiers place along the top of their trenches?", ["Lit Christmas trees", "Paper lanterns", "Wooden stars"], 0],
    ["joyeuxnoel", `${IC.candle} Joyeux No\u00EBl`, "family", "What animal wanders back and forth between the trenches?", ["A cat", "A beagle", "A fox"], 0],
    ["joyeuxnoel", `${IC.candle} Joyeux No\u00EBl`, "music", "True or False: Joyeux No\u00EBl was nominated for an Oscar.", ["True", "False"], 0],
    ["joyeuxnoel", `${IC.candle} Joyeux No\u00EBl`, "family", "What do the soldiers share when they meet in No Man's Land?", ["Chocolate & champagne", "Maps & compasses", "Boots & coats"], 0],
    ["joyeuxnoel", `${IC.candle} Joyeux No\u00EBl`, "music", "Who leads the Christmas Eve service in No Man's Land?", ["Father Palmer", "Lieutenant Audebert", "Lieutenant Horstmayer"], 0],
    ["joyeuxnoel", `${IC.candle} Joyeux No\u00EBl`, "family", "What does the French phrase 'Joyeux No\u00EBl' mean?", ["Merry Christmas", "Silent Night", "Winter Truce"], 0],
    ["joyeuxnoel", `${IC.candle} Joyeux No\u00EBl`, "family", "Why do the soldiers extend the truce into Christmas Day?", ["To bury their fallen", "To wait out a blizzard", "To repair the radios"], 0],
    ["joyeuxnoel", `${IC.candle} Joyeux No\u00EBl`, "family", "What personal keepsake did Lieutenant Audebert lose in his wallet?", ["A photo of his wife", "A silver pocket watch", "A train ticket"], 0],
    ["joyeuxnoel", `${IC.candle} Joyeux No\u00EBl`, "music", "In what year was Joyeux No\u00EBl released in theaters?", ["2005", "1999", "2012"], 0],
    ["joyeuxnoel", `${IC.candle} Joyeux No\u00EBl`, "action", "How do the soldiers protect each other when shelling resumes?", ["They share their trenches", "They ring church bells", "They wave white flags"], 0],
    ["joyeuxnoel", `${IC.candle} Joyeux No\u00EBl`, "action", "True or False: Senior commanders praised the soldiers for the truce.", ["True", "False"], 1],
    ["joyeuxnoel", `${IC.candle} Joyeux No\u00EBl`, "family", "Where in CNATRA N7 is Joyeux No\u00EBl the featured attraction?", ["2nd Floor Leadership Office", "1st Floor Lobby", "Concession Stand"], 0],

    // =========================================================================
    // 2. FROSTY THE SNOWMAN (20 Questions)
    // =========================================================================
    ["frosty", `${IC.frosty} Frosty`, "northpole", "What item brings Frosty the Snowman to life?", ["A silk top hat", "A silver bell", "A knitted scarf"], 0],
    ["frosty", `${IC.frosty} Frosty`, "music", "What are Frosty's very first words?", ["Happy Birthday!", "Merry Christmas!", "Let it snow!"], 0],
    ["frosty", `${IC.frosty} Frosty`, "action", "Who is the magician trying to take back the magic hat?", ["Professor Hinkle", "Professor Marvel", "Professor Kringle"], 0],
    ["frosty", `${IC.frosty} Frosty`, "northpole", "What is the name of the magician's pet rabbit?", ["Hocus Pocus", "Thumper", "Buster"], 0],
    ["frosty", `${IC.frosty} Frosty`, "family", "What is the name of the girl who helps Frosty travel north?", ["Karen", "Cindy", "Sally"], 0],
    ["frosty", `${IC.frosty} Frosty`, "music", "Who narrates the 1969 Frosty the Snowman special?", ["Jimmy Durante", "Burl Ives", "Bing Crosby"], 0],
    ["frosty", `${IC.frosty} Frosty`, "northpole", "What are Frosty's eyes made of?", ["Coal", "Buttons", "Peppermints"], 0],
    ["frosty", `${IC.frosty} Frosty`, "northpole", "What is Frosty's nose made of?", ["A button", "A carrot", "A pine cone"], 0],
    ["frosty", `${IC.frosty} Frosty`, "northpole", "What does Frosty hold in his hand?", ["A broomstick", "A candy cane", "A snow shovel"], 0],
    ["frosty", `${IC.frosty} Frosty`, "northpole", "Where must Frosty go so he will never melt?", ["The North Pole", "Mount Everest", "Northern Canada"], 0],
    ["frosty", `${IC.frosty} Frosty`, "action", "How do Frosty and Karen ride the train without tickets?", ["Inside a refrigerated boxcar", "Inside the caboose", "On the coal tender"], 0],
    ["frosty", `${IC.frosty} Frosty`, "family", "Why does Frosty carry Karen into a greenhouse?", ["To warm her up", "To hide from a storm", "To find poinsettias"], 0],
    ["frosty", `${IC.frosty} Frosty`, "action", "Who locks Frosty and Karen inside the warm greenhouse?", ["Professor Hinkle", "The train conductor", "The traffic cop"], 0],
    ["frosty", `${IC.frosty} Frosty`, "northpole", "Who arrives to revive Frosty after he melts?", ["Santa Claus", "Jack Frost", "The Mayor"], 0],
    ["frosty", `${IC.frosty} Frosty`, "northpole", "How is Frosty brought back to life at the greenhouse?", ["With fresh Christmas snow", "With a magic wand", "With a winter breeze"], 0],
    ["frosty", `${IC.frosty} Frosty`, "family", "What punishment does Santa give Professor Hinkle?", ["Writing an apology line", "Sweeping the workshop", "Shoveling the town square"], 0],
    ["frosty", `${IC.frosty} Frosty`, "music", "In what year did the classic Frosty TV special first air?", ["1969", "1964", "1974"], 0],
    ["frosty", `${IC.frosty} Frosty`, "family", "True or False: Frosty counts smoothly from one to ten on his first try.", ["True", "False"], 1],
    ["frosty", `${IC.frosty} Frosty`, "action", "Who blows a whistle trying to stop Frosty in the town square?", ["A traffic cop", "A school principal", "A station master"], 0],
    ["frosty", `${IC.frosty} Frosty`, "music", "What promise does Frosty make before departing?", ["I'll be back again someday", "See you next July", "Meet me at the North Pole"], 0],

    // =========================================================================
    // 3. DIE HARD (20 Family-Friendly Questions)
    // =========================================================================
    ["diehard", `${IC.diehard} Die Hard`, "action", "What is the name of the skyscraper in Die Hard?", ["Nakatomi Plaza", "Empire Tower", "Pacific Plaza"], 0],
    ["diehard", `${IC.diehard} Die Hard`, "action", "In which city does Die Hard take place?", ["Los Angeles", "New York City", "Chicago"], 0],
    ["diehard", `${IC.diehard} Die Hard`, "action", "What is the name of the NYPD detective hero?", ["John McClane", "Jack Ryan", "Martin Riggs"], 0],
    ["diehard", `${IC.diehard} Die Hard`, "family", "On what holiday evening is the office party held?", ["Christmas Eve", "New Year's Eve", "Christmas Night"], 0],
    ["diehard", `${IC.diehard} Die Hard`, "family", "Who is John McClane visiting at the holiday party?", ["His wife Holly", "His brother Mike", "His former partner"], 0],
    ["diehard", `${IC.diehard} Die Hard`, "action", "Who leads the takeover of the skyscraper?", ["Hans Gruber", "Victor Vance", "Karl Vreski"], 0],
    ["diehard", `${IC.diehard} Die Hard`, "action", "Who is the friendly LAPD sergeant on the radio?", ["Al Powell", "Frank Murphy", "Tom Brody"], 0],
    ["diehard", `${IC.diehard} Die Hard`, "family", "What snack is Sgt. Al Powell buying at the store?", ["Twinkies", "Donuts", "Pretzels"], 0],
    ["diehard", `${IC.diehard} Die Hard`, "family", "What is the name of McClane's limo driver?", ["Argyle", "Vinnie", "Buster"], 0],
    ["diehard", `${IC.diehard} Die Hard`, "action", "Why is John McClane barefoot during the movie?", ["He took his shoes off to relax", "His luggage was lost", "He gave them to Argyle"], 0],
    ["diehard", `${IC.diehard} Die Hard`, "action", "How does McClane move unseen between floors?", ["Through air vents", "Along the window ledges", "Using the fire pole"], 0],
    ["diehard", `${IC.diehard} Die Hard`, "action", "How does McClane communicate with Sgt. Al Powell?", ["A walkie-talkie", "A payphone", "A pager"], 0],
    ["diehard", `${IC.diehard} Die Hard`, "action", "What are Hans Gruber and his crew really trying to steal?", ["Bearer bonds", "Gold bars", "Rare diamonds"], 0],
    ["diehard", `${IC.diehard} Die Hard`, "music", "Which classical piece plays when the vault finally opens?", ["Beethoven's 9th Symphony", "Mozart's 5th Symphony", "The Nutcracker Suite"], 0],
    ["diehard", `${IC.diehard} Die Hard`, "music", "Which holiday song plays over the closing credits?", ["Let It Snow!", "White Christmas", "Silent Night"], 0],
    ["diehard", `${IC.diehard} Die Hard`, "action", "What feature sits on the roof of Nakatomi Plaza?", ["A helipad", "An observation deck", "A radio tower"], 0],
    ["diehard", `${IC.diehard} Die Hard`, "action", "In what year was the original Die Hard released?", ["1988", "1984", "1992"], 0],
    ["diehard", `${IC.diehard} Die Hard`, "action", "Which actor stars as John McClane?", ["Bruce Willis", "Harrison Ford", "Mel Gibson"], 0],
    ["diehard", `${IC.diehard} Die Hard`, "action", "Which actor portrays Hans Gruber?", ["Alan Rickman", "Jeremy Irons", "Gary Oldman"], 0],
    ["diehard", `${IC.diehard} Die Hard`, "family", "True or False: Holly uses her maiden name, Gennero, at work.", ["True", "False"], 0],

    // =========================================================================
    // 4. RUDOLPH THE RED-NOSED REINDEER (20 Questions)
    // =========================================================================
    ["rudolph", `${IC.rudolph} Rudolph`, "northpole", "Who narrates the 1964 Rudolph TV special?", ["Sam the Snowman", "Santa Claus", "Papa Elf"], 0],
    ["rudolph", `${IC.rudolph} Rudolph`, "northpole", "What career does Hermey the Elf want instead of toymaking?", ["Dentist", "Baker", "Pilot"], 0],
    ["rudolph", `${IC.rudolph} Rudolph`, "northpole", "Who is the bearded prospector hunting for silver and gold?", ["Yukon Cornelius", "Klondike Pete", "Alaska Joe"], 0],
    ["rudolph", `${IC.rudolph} Rudolph`, "action", "What is the Abominable Snow Monster's nickname?", ["The Bumble", "The Yeti", "The Frost Giant"], 0],
    ["rudolph", `${IC.rudolph} Rudolph`, "northpole", "Where do unwanted toys live?", ["Island of Misfit Toys", "Toyland Valley", "North Pole Attic"], 0],
    ["rudolph", `${IC.rudolph} Rudolph`, "northpole", "Who rules the Island of Misfit Toys?", ["King Moonracer", "King Frost", "King Nicholas"], 0],
    ["rudolph", `${IC.rudolph} Rudolph`, "northpole", "What creature is King Moonracer?", ["A winged lion", "A polar bear", "A snowy owl"], 0],
    ["rudolph", `${IC.rudolph} Rudolph`, "northpole", "What makes the misfit train unusual?", ["Square wheels", "No smokestack", "Backwards tracks"], 0],
    ["rudolph", `${IC.rudolph} Rudolph`, "northpole", "What is the name of the misfit jack-in-the-box?", ["Charlie-in-the-Box", "Billy-in-the-Box", "Sammy-in-the-Box"], 0],
    ["rudolph", `${IC.rudolph} Rudolph`, "northpole", "What does the misfit water pistol shoot?", ["Jelly", "Maple syrup", "Snowflakes"], 0],
    ["rudolph", `${IC.rudolph} Rudolph`, "family", "What is the name of the young doe who likes Rudolph?", ["Clarice", "Vixen", "Bella"], 0],
    ["rudolph", `${IC.rudolph} Rudolph`, "family", "Which reindeer is Rudolph's father?", ["Donner", "Dasher", "Prancer"], 0],
    ["rudolph", `${IC.rudolph} Rudolph`, "action", "How does Hermey calm the Bumble inside the cave?", ["Pulls his sore teeth", "Sings a lullaby", "Gives him peppermints"], 0],
    ["rudolph", `${IC.rudolph} Rudolph`, "northpole", "What does Yukon Cornelius actually discover near the North Pole?", ["A peppermint mine", "A silver vein", "A gold cave"], 0],
    ["rudolph", `${IC.rudolph} Rudolph`, "family", "What job does the reformed Bumble get at the end?", ["Placing the tree star", "Pulling the sleigh", "Wrapping gifts"], 0],
    ["rudolph", `${IC.rudolph} Rudolph`, "northpole", "Why does Santa ask Rudolph to lead the sleigh team?", ["A thick Christmas Eve fog", "A broken sleigh lantern", "A blizzard in Chicago"], 0],
    ["rudolph", `${IC.rudolph} Rudolph`, "music", "What animation style was used for the 1964 Rudolph special?", ["Stop-motion", "Hand-drawn 2D", "Computer 3D"], 0],
    ["rudolph", `${IC.rudolph} Rudolph`, "music", "Which singer voiced Sam the Snowman?", ["Burl Ives", "Frank Sinatra", "Nat King Cole"], 0],
    ["rudolph", `${IC.rudolph} Rudolph`, "family", "How does Donner hide Rudolph's glowing nose at first?", ["A black cap over it", "A red scarf", "A snow mask"], 0],
    ["rudolph", `${IC.rudolph} Rudolph`, "northpole", "True or False: Santa forgets to pick up the Misfit Toys.", ["True", "False"], 1],

    // =========================================================================
    // 5. A CHARLIE BROWN CHRISTMAS (20 Questions)
    // =========================================================================
    ["charliebrown", `${IC.tree} Charlie Brown`, "family", "Who created the Peanuts comic strip?", ["Charles M. Schulz", "Walt Disney", "Jim Henson"], 0],
    ["charliebrown", `${IC.tree} Charlie Brown`, "family", "How much does Lucy charge at her psychiatric booth?", ["5 cents", "25 cents", "1 dollar"], 0],
    ["charliebrown", `${IC.tree} Charlie Brown`, "family", "What item does Linus carry everywhere?", ["His security blanket", "A red wagon", "A baseball mitt"], 0],
    ["charliebrown", `${IC.tree} Charlie Brown`, "music", "What instrument does Schroeder play?", ["A toy piano", "A trumpet", "A violin"], 0],
    ["charliebrown", `${IC.tree} Charlie Brown`, "family", "What job does Lucy give Charlie Brown for the play?", ["Director", "Stagehand", "Narrator"], 0],
    ["charliebrown", `${IC.tree} Charlie Brown`, "family", "What kind of tree does Lucy tell Charlie Brown to buy?", ["A pink aluminum tree", "A giant redwood", "A white pine"], 0],
    ["charliebrown", `${IC.tree} Charlie Brown`, "family", "What kind of tree does Charlie Brown actually choose?", ["A tiny wooden sapling", "A blue spruce", "A potted cedar"], 0],
    ["charliebrown", `${IC.tree} Charlie Brown`, "family", "What happens when Charlie Brown hangs one ornament on his tree?", ["The tree bends over", "The branches snap", "The lights flicker"], 0],
    ["charliebrown", `${IC.tree} Charlie Brown`, "family", "Who wins the neighborhood Christmas lights contest?", ["Snoopy's doghouse", "Lucy's house", "Charlie Brown's house"], 0],
    ["charliebrown", `${IC.tree} Charlie Brown`, "family", "What does Sally ask Santa for instead of toys?", ["Tens and twenties", "A new bicycle", "A pet pony"], 0],
    ["charliebrown", `${IC.tree} Charlie Brown`, "music", "Who steps into the spotlight to explain Christmas onstage?", ["Linus", "Snoopy", "Schroeder"], 0],
    ["charliebrown", `${IC.tree} Charlie Brown`, "family", "What does Linus wrap around the base of the little tree?", ["His blue blanket", "A red ribbon", "Gold tinsel"], 0],
    ["charliebrown", `${IC.tree} Charlie Brown`, "family", "What breed of dog is Snoopy?", ["Beagle", "Terrier", "Spaniel"], 0],
    ["charliebrown", `${IC.tree} Charlie Brown`, "music", "Who composed the famous jazz score for the special?", ["Vince Guaraldi", "John Williams", "Henry Mancini"], 0],
    ["charliebrown", `${IC.tree} Charlie Brown`, "family", "What are the Peanuts kids doing in the opening scene?", ["Ice skating", "Sledding", "Building a snowman"], 0],
    ["charliebrown", `${IC.tree} Charlie Brown`, "family", "Which character is always surrounded by a cloud of dust?", ["Pig-Pen", "Shermy", "Franklin"], 0],
    ["charliebrown", `${IC.tree} Charlie Brown`, "music", "In what year did A Charlie Brown Christmas first air?", ["1965", "1958", "1972"], 0],
    ["charliebrown", `${IC.tree} Charlie Brown`, "music", "What carol do the kids sing together at the finale?", ["Hark! The Herald Angels Sing", "Silent Night", "O Holy Night"], 0],
    ["charliebrown", `${IC.tree} Charlie Brown`, "family", "Where do the kids get ornaments to fix Charlie Brown's tree?", ["Snoopy's doghouse", "The school stage", "Lucy's porch"], 0],
    ["charliebrown", `${IC.tree} Charlie Brown`, "music", "True or False: Real child actors voiced the Peanuts kids.", ["True", "False"], 0],

    // =========================================================================
    // 6. NATIONAL LAMPOON'S CHRISTMAS VACATION (20 Questions)
    // =========================================================================
    ["vacation", `${IC.bulb} Christmas Vacation`, "family", "What is the dad's name in Christmas Vacation?", ["Clark Griswold", "Frank Griswold", "George Griswold"], 0],
    ["vacation", `${IC.bulb} Christmas Vacation`, "family", "How many exterior lights does Clark staple to his house?", ["25,000", "5,000", "50,000"], 0],
    ["vacation", `${IC.bulb} Christmas Vacation`, "family", "What does Clark get instead of his expected cash bonus?", ["Jelly of the Month Club", "A holiday fruitcake", "A company watch"], 0],
    ["vacation", `${IC.bulb} Christmas Vacation`, "family", "What did Clark plan to install with his bonus check?", ["A swimming pool", "A backyard deck", "A new garage"], 0],
    ["vacation", `${IC.bulb} Christmas Vacation`, "family", "What vehicle does Cousin Eddie arrive in?", ["An old RV", "A pickup truck", "A station wagon"], 0],
    ["vacation", `${IC.bulb} Christmas Vacation`, "action", "What animal hides inside the Griswold Christmas tree?", ["A squirrel", "A raccoon", "An owl"], 0],
    ["vacation", `${IC.bulb} Christmas Vacation`, "family", "What is Clark's wife's name?", ["Ellen", "Carol", "Susan"], 0],
    ["vacation", `${IC.bulb} Christmas Vacation`, "family", "What are the names of Clark's two children?", ["Rusty & Audrey", "Kevin & Buzz", "Billy & Kate"], 0],
    ["vacation", `${IC.bulb} Christmas Vacation`, "family", "Who are the Griswolds' next-door neighbors?", ["Todd & Margo", "Bob & Linda", "Ned & Maude"], 0],
    ["vacation", `${IC.bulb} Christmas Vacation`, "family", "What happens when Clark carves the Christmas turkey?", ["It pops open completely dry", "It slides off the table", "The dog grabs it"], 0],
    ["vacation", `${IC.bulb} Christmas Vacation`, "action", "What does Clark spray on his saucer sled for extra speed?", ["Kitchen lubricant", "Maple syrup", "Ski wax"], 0],
    ["vacation", `${IC.bulb} Christmas Vacation`, "family", "What is Cousin Eddie's dog's name?", ["Snots", "Sparky", "Duke"], 0],
    ["vacation", `${IC.bulb} Christmas Vacation`, "family", "What does Aunt Bethany recite instead of the dinner grace?", ["Pledge of Allegiance", "The Alphabet", "Jingle Bells"], 0],
    ["vacation", `${IC.bulb} Christmas Vacation`, "action", "Where does Clark get accidentally locked while wrapping gifts?", ["The attic", "The basement", "The garage"], 0],
    ["vacation", `${IC.bulb} Christmas Vacation`, "action", "Why don't Clark's exterior lights turn on at first?", ["A switched wall outlet", "A missing fuse", "A cut extension cord"], 0],
    ["vacation", `${IC.bulb} Christmas Vacation`, "action", "What tool does Clark use to trim the banister indoors?", ["A chainsaw", "A handsaw", "An axe"], 0],
    ["vacation", `${IC.bulb} Christmas Vacation`, "family", "In what year was Christmas Vacation released?", ["1989", "1984", "1994"], 0],
    ["vacation", `${IC.bulb} Christmas Vacation`, "family", "Which actor plays Clark Griswold?", ["Chevy Chase", "Steve Martin", "Bill Murray"], 0],
    ["vacation", `${IC.bulb} Christmas Vacation`, "family", "What unusual thing does Aunt Bethany wrap as a gift?", ["Her cat", "A toaster", "A bowling ball"], 0],
    ["vacation", `${IC.bulb} Christmas Vacation`, "family", "True or False: Clark's boss is named Frank Shirley.", ["True", "False"], 0],

    // =========================================================================
    // 7. RED ONE (20 Questions)
    // =========================================================================
    ["redone", `${IC.shield} Red One`, "northpole", "What is Santa Claus's tactical code name in Red One?", ["Red One", "Big Red", "North Star"], 0],
    ["redone", `${IC.shield} Red One`, "action", "What agency protects the mythological world in Red One?", ["M.O.R.A.", "N.O.R.A.D.", "S.A.N.T.A."], 0],
    ["redone", `${IC.shield} Red One`, "action", "Who plays Callum Drift, Head of North Pole Security?", ["Dwayne Johnson", "Vin Diesel", "Jason Momoa"], 0],
    ["redone", `${IC.shield} Red One`, "action", "Who plays tracker Jack O'Malley?", ["Chris Evans", "Chris Hemsworth", "Ryan Reynolds"], 0],
    ["redone", `${IC.shield} Red One`, "northpole", "Who plays Santa Claus in Red One?", ["J.K. Simmons", "Kurt Russell", "Tim Allen"], 0],
    ["redone", `${IC.shield} Red One`, "action", "Who is the Christmas Witch who kidnaps Santa?", ["Gr\u00FDla", "Baba Yaga", "Morgana"], 0],
    ["redone", `${IC.shield} Red One`, "northpole", "What is the name of the polar bear security agent?", ["Garcia", "Kodiak", "Bumble"], 0],
    ["redone", `${IC.shield} Red One`, "action", "What does Gr\u00FDla use to trap naughty people?", ["Magic snowglobes", "Ice cages", "Giant stockings"], 0],
    ["redone", `${IC.shield} Red One`, "action", "Who is Santa's estranged brother in Red One?", ["Krampus", "Jack Frost", "Nicholas Jr."], 0],
    ["redone", `${IC.shield} Red One`, "action", "What game does Krampus play with visitors in his lair?", ["Krampuschlap", "Freeze Tag", "Snowball Dodge"], 0],
    ["redone", `${IC.shield} Red One`, "action", "What Naughty List level is Jack O'Malley?", ["Level 4", "Level 1", "Level 9"], 0],
    ["redone", `${IC.shield} Red One`, "action", "Where do Callum and Jack fight angry snowmen?", ["A beach in Aruba", "Times Square", "A Swiss chalet"], 0],
    ["redone", `${IC.shield} Red One`, "action", "How does Callum get a getaway car in the toy store?", ["Enlarges a toy car", "Builds a Lego car", "Calls a helicopter"], 0],
    ["redone", `${IC.shield} Red One`, "action", "Who is the director of M.O.R.A.?", ["Zoe Harlow", "Agent Carter", "Director Frost"], 0],
    ["redone", `${IC.shield} Red One`, "northpole", "How is the North Pole city hidden from satellites?", ["A cloaked dome", "Underground caves", "A permanent fog"], 0],
    ["redone", `${IC.shield} Red One`, "action", "How do Callum and Jack travel instantly between countries?", ["Toy-store portals", "Supersonic jets", "Secret submarines"], 0],
    ["redone", `${IC.shield} Red One`, "northpole", "In what year was Red One released?", ["2024", "2021", "2022"], 0],
    ["redone", `${IC.shield} Red One`, "action", "What classic boxing toy comes to life in the store fight?", ["Rock 'Em Sock 'Em Robots", "Action Figures", "Tin Soldiers"], 0],
    ["redone", `${IC.shield} Red One`, "northpole", "What keeps Santa in peak shape for Christmas Eve?", ["Heavy workouts & cookies", "Reindeer dust", "Ice baths"], 0],
    ["redone", `${IC.shield} Red One`, "action", "True or False: Callum Drift planned to retire before the kidnapping.", ["True", "False"], 0],

    // =========================================================================
    // 8. THE POLAR EXPRESS (20 Questions)
    // =========================================================================
    ["polarexpress", `${IC.train} Polar Express`, "family", "Who wrote the original Polar Express picture book?", ["Chris Van Allsburg", "Dr. Seuss", "Roald Dahl"], 0],
    ["polarexpress", `${IC.train} Polar Express`, "music", "Which actor voiced the Conductor and the Hobo?", ["Tom Hanks", "Robin Williams", "Jim Carrey"], 0],
    ["polarexpress", `${IC.train} Polar Express`, "music", "What drink gets a big musical dance number on the train?", ["Hot Chocolate", "Apple Cider", "Eggnog"], 0],
    ["polarexpress", `${IC.train} Polar Express`, "northpole", "What word is punched into the Hero Boy's ticket at the end?", ["BELIEVE", "MAGIC", "WONDER"], 0],
    ["polarexpress", `${IC.train} Polar Express`, "music", "What does the Hero Boy choose as the First Gift of Christmas?", ["A silver sleigh bell", "A brass whistle", "A toy train"], 0],
    ["polarexpress", `${IC.train} Polar Express`, "music", "Who is able to hear the silver sleigh bell ring?", ["True believers", "Only elves", "Only children"], 0],
    ["polarexpress", `${IC.train} Polar Express`, "family", "How does the Hero Boy lose the silver bell on the ride home?", ["A hole in his pocket", "He leaves it on the seat", "He drops it in the snow"], 0],
    ["polarexpress", `${IC.train} Polar Express`, "northpole", "What time does the train arrive outside the boy's house?", ["11:55 PM", "9:00 PM", "1:15 AM"], 0],
    ["polarexpress", `${IC.train} Polar Express`, "action", "What herd of animals blocks the train tracks?", ["Caribou", "Polar bears", "Elk"], 0],
    ["polarexpress", `${IC.train} Polar Express`, "action", "How does the Conductor get the herd off the tracks?", ["Tugging the engineer's beard", "Tossing carrots", "Ringing the bell"], 0],
    ["polarexpress", `${IC.train} Polar Express`, "action", "What happens when the train crosses the frozen lake?", ["The ice cracks & it drifts", "The engine stalls", "The tracks vanish"], 0],
    ["polarexpress", `${IC.train} Polar Express`, "family", "What is the name of the shy boy in the back car?", ["Billy", "Timmy", "Charlie"], 0],
    ["polarexpress", `${IC.train} Polar Express`, "northpole", "Who rides on the roof of the train making campfire coffee?", ["The Hobo", "The Chief Elf", "The Brakeman"], 0],
    ["polarexpress", `${IC.train} Polar Express`, "action", "What tiny engine part breaks during the steep downhill run?", ["The cotter pin", "The brake lever", "The pressure valve"], 0],
    ["polarexpress", `${IC.train} Polar Express`, "family", "What word is punched into the Hero Girl's ticket?", ["LEAD", "KIND", "BRAVE"], 0],
    ["polarexpress", `${IC.train} Polar Express`, "family", "Where does the Hero Boy find his lost bell on Christmas morning?", ["In a box under the tree", "Inside his stocking", "On his windowsill"], 0],
    ["polarexpress", `${IC.train} Polar Express`, "northpole", "In what year was The Polar Express film released?", ["2004", "1998", "2009"], 0],
    ["polarexpress", `${IC.train} Polar Express`, "northpole", "What number is displayed on the front of the locomotive?", ["1225", "1900", "2004"], 0],
    ["polarexpress", `${IC.train} Polar Express`, "music", "True or False: The Hero Boy's parents can hear the bell ring.", ["True", "False"], 1],
    ["polarexpress", `${IC.train} Polar Express`, "northpole", "What color are the passenger tickets on the Polar Express?", ["Gold", "Crimson", "Silver"], 0],

    // =========================================================================
    // 9. HOME ALONE (20 Questions)
    // =========================================================================
    ["homealone", `${IC.house} Home Alone`, "family", "What is the main boy's name in Home Alone?", ["Kevin McCallister", "Kenny McCallister", "Kyle McCallister"], 0],
    ["homealone", `${IC.house} Home Alone`, "family", "How old is Kevin in the first Home Alone movie?", ["8 years old", "11 years old", "6 years old"], 0],
    ["homealone", `${IC.house} Home Alone`, "family", "Where is Kevin's family flying for Christmas?", ["Paris", "London", "Rome"], 0],
    ["homealone", `${IC.house} Home Alone`, "action", "What nickname do burglars Harry and Marv use?", ["The Wet Bandits", "The Snow Bandits", "The Night Owls"], 0],
    ["homealone", `${IC.house} Home Alone`, "family", "Which city's suburbs do the McCallisters live in?", ["Chicago", "Boston", "Detroit"], 0],
    ["homealone", `${IC.house} Home Alone`, "family", "What kind of pizza does Kevin want before the trip?", ["Plain cheese", "Pepperoni", "Sausage"], 0],
    ["homealone", `${IC.house} Home Alone`, "action", "What does Kevin swing from ropes down the stairs?", ["Paint cans", "Bowling balls", "Brick bags"], 0],
    ["homealone", `${IC.house} Home Alone`, "family", "Who is the misunderstood neighbor with a snow shovel?", ["Old Man Marley", "Old Man Potter", "Old Man Wilson"], 0],
    ["homealone", `${IC.house} Home Alone`, "action", "What pet does Kevin's brother Buzz keep in his room?", ["A tarantula", "A snake", "A lizard"], 0],
    ["homealone", `${IC.house} Home Alone`, "music", "What kind of band gives Kevin's mom a ride home?", ["A polka band", "A jazz band", "A rock band"], 0],
    ["homealone", `${IC.house} Home Alone`, "family", "Which actor plays band leader Gus Polinski?", ["John Candy", "Steve Martin", "Rick Moranis"], 0],
    ["homealone", `${IC.house} Home Alone`, "action", "How does Kevin make the front and back steps slippery?", ["Freezing water into ice", "Spilling dish soap", "Spreading cooking oil"], 0],
    ["homealone", `${IC.house} Home Alone`, "action", "How does Kevin escape from the house to his treehouse?", ["A zip-line rope", "A wooden ladder", "A porch slide"], 0],
    ["homealone", `${IC.house} Home Alone`, "music", "Where does Kevin talk with Old Man Marley on Christmas Eve?", ["A church choir rehearsal", "A grocery store", "A park bench"], 0],
    ["homealone", `${IC.house} Home Alone`, "action", "What tiny toy cars does Kevin scatter on the floor?", ["Micro Machines", "Lego bricks", "Marbles"], 0],
    ["homealone", `${IC.house} Home Alone`, "action", "What cardboard celebrity cutout does Kevin put on a train?", ["Michael Jordan", "Babe Ruth", "Elvis Presley"], 0],
    ["homealone", `${IC.house} Home Alone`, "family", "What happens when Kevin applies his dad's aftershave?", ["He slaps his cheeks & screams", "He sneezes nonstop", "He drops the mirror"], 0],
    ["homealone", `${IC.house} Home Alone`, "family", "In what year was Home Alone released?", ["1990", "1986", "1994"], 0],
    ["homealone", `${IC.house} Home Alone`, "music", "Who composed the Home Alone musical score?", ["John Williams", "Hans Zimmer", "Danny Elfman"], 0],
    ["homealone", `${IC.house} Home Alone`, "action", "True or False: Old Man Marley rescues Kevin with his snow shovel.", ["True", "False"], 0],

    // =========================================================================
    // 10. ELF (20 Questions)
    // =========================================================================
    ["elf", `${IC.elf} Elf`, "northpole", "Which actor stars as Buddy the Elf?", ["Will Ferrell", "Jim Carrey", "Ben Stiller"], 0],
    ["elf", `${IC.elf} Elf`, "family", "Which city does Buddy travel to in search of his dad?", ["New York City", "Chicago", "Boston"], 0],
    ["elf", `${IC.elf} Elf`, "northpole", "Which item is NOT one of Buddy's Four Main Food Groups?", ["Broccoli", "Candy Corns", "Syrup"], 0],
    ["elf", `${IC.elf} Elf`, "family", "What sweet topping does Buddy pour over his spaghetti?", ["Maple syrup", "Chocolate fudge", "Caramel sauce"], 0],
    ["elf", `${IC.elf} Elf`, "family", "What is the name of the department store where Buddy works?", ["Gimbels", "Macy's", "Bloomingdale's"], 0],
    ["elf", `${IC.elf} Elf`, "family", "What is the name of Buddy's coworker at the department store?", ["Jovie", "Holly", "Clara"], 0],
    ["elf", `${IC.elf} Elf`, "northpole", "What does Buddy shout when he hears Santa is visiting the store?", ["SANTA! I KNOW HIM!", "NORTH POLE FOREVER!", "HO HO HO!"], 0],
    ["elf", `${IC.elf} Elf`, "northpole", "What gauge measures Christmas Spirit on Santa's sleigh?", ["The Clausometer", "The Cheer-O-Stat", "The Spirit Gauge"], 0],
    ["elf", `${IC.elf} Elf`, "action", "Where does Santa's sleigh crash in New York City?", ["Central Park", "Times Square", "Brooklyn Bridge"], 0],
    ["elf", `${IC.elf} Elf`, "action", "What mechanical part helps Santa's sleigh fly when spirit is low?", ["A jet engine", "Propeller wings", "A steam boiler"], 0],
    ["elf", `${IC.elf} Elf`, "music", "According to Buddy, what is the best way to spread Christmas cheer?", ["Singing loud for all to hear", "Giving away candy canes", "Building giant snowmen"], 0],
    ["elf", `${IC.elf} Elf`, "family", "Which landmark building does Buddy's dad work inside?", ["Empire State Building", "Chrysler Building", "Rockefeller Center"], 0],
    ["elf", `${IC.elf} Elf`, "family", "What is Buddy's biological father's name?", ["Walter Hobbs", "Clark Hobbs", "George Hobbs"], 0],
    ["elf", `${IC.elf} Elf`, "northpole", "What does Buddy call himself when he feels bad at making toys?", ["Cotton-headed ninny muggins", "Clumsy candy-cane", "Silly snow-drift"], 0],
    ["elf", `${IC.elf} Elf`, "northpole", "Who plays Papa Elf at the North Pole?", ["Bob Newhart", "Ed Asner", "James Caan"], 0],
    ["elf", `${IC.elf} Elf`, "family", "What does Buddy build overnight inside the department store?", ["A giant Lego & snowflake display", "An indoor skating rink", "A gingerbread house"], 0],
    ["elf", `${IC.elf} Elf`, "family", "Which diner sign does Buddy take literally in NYC?", ["World's Best Cup of Coffee", "Best Pizza on Earth", "Famous Hot Dogs"], 0],
    ["elf", `${IC.elf} Elf`, "northpole", "Who is the talking snowman who advises Buddy?", ["Leon", "Sam", "Frosty"], 0],
    ["elf", `${IC.elf} Elf`, "northpole", "In what year was Elf released?", ["2003", "1999", "2007"], 0],
    ["elf", `${IC.elf} Elf`, "music", "How does Jovie help Santa's sleigh lift off in Central Park?", ["Leading the crowd in song", "Pushing the sleigh", "Throwing candy canes"], 0],

    // =========================================================================
    // 11. IT'S A WONDERFUL LIFE (20 Questions)
    // =========================================================================
    ["wonderfullife", `${IC.bell} Wonderful Life`, "family", "What is the main character's name played by Jimmy Stewart?", ["George Bailey", "Clarence Bailey", "Henry Bailey"], 0],
    ["wonderfullife", `${IC.bell} Wonderful Life`, "family", "What is the name of George Bailey's hometown?", ["Bedford Falls", "Springfield", "Pine Valley"], 0],
    ["wonderfullife", `${IC.bell} Wonderful Life`, "music", "Who is the guardian angel sent to help George?", ["Clarence Odbody", "Gabriel", "Joseph"], 0],
    ["wonderfullife", `${IC.bell} Wonderful Life`, "music", "According to Zuzu, what happens every time a bell rings?", ["An angel gets his wings", "It begins to snow", "A wish comes true"], 0],
    ["wonderfullife", `${IC.bell} Wonderful Life`, "family", "What is the town called in the world where George was never born?", ["Pottersville", "Grouchtown", "Baileyville"], 0],
    ["wonderfullife", `${IC.bell} Wonderful Life`, "family", "Who is the greedy local banker opposing George?", ["Mr. Potter", "Mr. Scrooge", "Mr. Gower"], 0],
    ["wonderfullife", `${IC.bell} Wonderful Life`, "family", "What is George Bailey's wife's name?", ["Mary Hatch", "Ellen Hatch", "Clara Hatch"], 0],
    ["wonderfullife", `${IC.bell} Wonderful Life`, "family", "What family business does George run?", ["Bailey Building & Loan", "Bailey General Store", "Bailey Railroad"], 0],
    ["wonderfullife", `${IC.bell} Wonderful Life`, "family", "Who accidentally misplaces $8,000 of the company's money?", ["Uncle Billy", "Harry Bailey", "Sam Wainwright"], 0],
    ["wonderfullife", `${IC.bell} Wonderful Life`, "family", "What proves to George that he is back in his real life?", ["Zuzu's flower petals", "A silver coin", "A golden watch"], 0],
    ["wonderfullife", `${IC.bell} Wonderful Life`, "action", "How did George lose hearing in his left ear as a boy?", ["Saving Harry from icy water", "A sledding crash", "A firecracker"], 0],
    ["wonderfullife", `${IC.bell} Wonderful Life`, "family", "What does young George promise to lasso for Mary?", ["The moon", "A shooting star", "A rainbow"], 0],
    ["wonderfullife", `${IC.bell} Wonderful Life`, "family", "What opens underneath the high school gym dance floor?", ["A swimming pool", "An ice rink", "A bowling alley"], 0],
    ["wonderfullife", `${IC.bell} Wonderful Life`, "family", "What book does Clarence leave for George at the end?", ["Tom Sawyer", "A Christmas Carol", "Treasure Island"], 0],
    ["wonderfullife", `${IC.bell} Wonderful Life`, "music", "Who directed It's a Wonderful Life?", ["Frank Capra", "Alfred Hitchcock", "John Ford"], 0],
    ["wonderfullife", `${IC.bell} Wonderful Life`, "family", "In what year was It's a Wonderful Life released?", ["1946", "1939", "1954"], 0],
    ["wonderfullife", `${IC.bell} Wonderful Life`, "family", "How is George saved from financial ruin on Christmas Eve?", ["Townsfolk bring donations", "He wins a raffle", "Potter returns the cash"], 0],
    ["wonderfullife", `${IC.bell} Wonderful Life`, "music", "What song does everyone sing together at the finale?", ["Auld Lang Syne", "Jingle Bells", "Silent Night"], 0],
    ["wonderfullife", `${IC.bell} Wonderful Life`, "music", "What is Clarence's rank before helping George?", ["Angel, Second Class", "Head Angel", "Angel Trainee"], 0],
    ["wonderfullife", `${IC.bell} Wonderful Life`, "family", "What toast does Harry make to George at the end?", ["To the richest man in town!", "To the bravest man in town!", "To Merry Christmas!"], 0],

    // =========================================================================
    // 12. COMPARE & CONTRAST (24 Questions — Also Mixed Into All Movies!)
    // =========================================================================
    ["compare", `${IC.cinema} Compare & Contrast`, "music", "Which two films feature a bell as a central magical symbol?", ["Wonderful Life & Polar Express", "Elf & Home Alone", "Die Hard & Red One"], 0],
    ["compare", `${IC.cinema} Compare & Contrast`, "northpole", "Which two specials were both produced by Rankin/Bass?", ["Rudolph & Frosty", "Charlie Brown & Polar Express", "Elf & Rudolph"], 0],
    ["compare", `${IC.cinema} Compare & Contrast`, "family", "Which of our 11 Flatley Theater films is the oldest?", ["It's a Wonderful Life", "Rudolph", "A Charlie Brown Christmas"], 0],
    ["compare", `${IC.cinema} Compare & Contrast`, "northpole", "Which of our 11 Flatley Theater films is the newest?", ["Red One", "Joyeux No\u00EBl", "The Polar Express"], 0],
    ["compare", `${IC.cinema} Compare & Contrast`, "family", "Which two comedies are set in the Chicago suburbs?", ["Home Alone & Christmas Vacation", "Elf & Die Hard", "Red One & Polar Express"], 0],
    ["compare", `${IC.cinema} Compare & Contrast`, "action", "Elf is set in New York City, whereas Die Hard is set in...", ["Los Angeles", "Chicago", "Boston"], 0],
    ["compare", `${IC.cinema} Compare & Contrast`, "northpole", "Which pair of films both feature a talking snowman?", ["Frosty & Rudolph", "Die Hard & Home Alone", "Joyeux No\u00EBl & Wonderful Life"], 0],
    ["compare", `${IC.cinema} Compare & Contrast`, "action", "Frosty is gentle, whereas the snowmen in Red One are...", ["Fierce beach ambushers", "Opera singers", "Train engineers"], 0],
    ["compare", `${IC.cinema} Compare & Contrast`, "music", "Which of our 11 films is based on a true WWI event?", ["Joyeux No\u00EBl", "It's a Wonderful Life", "Red One"], 0],
    ["compare", `${IC.cinema} Compare & Contrast`, "northpole", "Which two films equip Santa's sleigh with high-tech upgrades?", ["Elf & Red One", "Rudolph & Frosty", "Polar Express & Charlie Brown"], 0],
    ["compare", `${IC.cinema} Compare & Contrast`, "music", "Which pair of TV specials both debuted in the 1960s?", ["Rudolph & Charlie Brown", "Polar Express & Elf", "Home Alone & Frosty"], 0],
    ["compare", `${IC.cinema} Compare & Contrast`, "action", "Kevin defends a suburban home, whereas John McClane defends...", ["A skyscraper", "A passenger train", "A department store"], 0],
    ["compare", `${IC.cinema} Compare & Contrast`, "family", "Which two films feature a supporting character named Billy?", ["Polar Express & Wonderful Life", "Die Hard & Red One", "Elf & Frosty"], 0],
    ["compare", `${IC.cinema} Compare & Contrast`, "family", "Charlie Brown's tree is tiny, whereas Clark Griswold's tree is...", ["Too huge for his living room", "Made of pink aluminum", "Covered in maple syrup"], 0],
    ["compare", `${IC.cinema} Compare & Contrast`, "northpole", "Which pair of films both show a journey to the North Pole?", ["Frosty & Polar Express", "Die Hard & Home Alone", "Joyeux No\u00EBl & Wonderful Life"], 0],
    ["compare", `${IC.cinema} Compare & Contrast`, "action", "Harry & Marv target homes, whereas Gr\u00FDla traps people inside...", ["Magic snowglobes", "Toy boxes", "Frozen vaults"], 0],
    ["compare", `${IC.cinema} Compare & Contrast`, "family", "Which two comedies came out back-to-back in 1989 and 1990?", ["Christmas Vacation & Home Alone", "Elf & Polar Express", "Die Hard & Red One"], 0],
    ["compare", `${IC.cinema} Compare & Contrast`, "northpole", "Hermey wants to be a dentist, whereas Buddy is actually...", ["A human raised by elves", "A sleigh mechanic", "A M.O.R.A. security agent"], 0],
    ["compare", `${IC.cinema} Compare & Contrast`, "northpole", "In which of these films does Santa Claus NEVER appear onscreen?", ["Home Alone", "Elf", "The Polar Express"], 0],
    ["compare", `${IC.cinema} Compare & Contrast`, "family", "Buddy loves maple syrup, whereas Polar Express celebrates...", ["Hot Chocolate", "Twinkies", "Eggnog"], 0],
    ["compare", `${IC.cinema} Compare & Contrast`, "music", "In which two films does group singing spark a holiday miracle?", ["Elf & Joyeux No\u00EBl", "Die Hard & Home Alone", "Christmas Vacation & Red One"], 0],
    ["compare", `${IC.cinema} Compare & Contrast`, "action", "Walter Hobbs works in the Empire State Building; Holly works in...", ["Nakatomi Plaza", "Bailey Building & Loan", "Gimbels"], 0],
    ["compare", `${IC.cinema} Compare & Contrast`, "family", "Which two classics center on regaining hope on Christmas Eve?", ["Wonderful Life & Charlie Brown", "Die Hard & Red One", "Frosty & Christmas Vacation"], 0],
    ["compare", `${IC.cinema} Compare & Contrast`, "action", "Which two films feature a memorable journey aboard a train?", ["Frosty & Polar Express", "Die Hard & Elf", "Red One & Wonderful Life"], 0],
  ];

  // Mode catalog for the grouped selector
  const MODE_META = {
    all: { label: "All 11 Movies + Compare", desc: "All 244 questions mixed together!" },
    compare: { label: "Compare & Contrast", desc: "24 crossover questions across all 11 films" },
    "theme:northpole": { label: "Santa, Elves & North Pole", desc: "Sleighs, snowmen, reindeer & workshop lore" },
    "theme:music": { label: "Music, Bells & Spirit", desc: "Carols, composers, chimes & holiday miracles" },
    "theme:family": { label: "Family, Home & Traditions", desc: "Trees, feasts, quotes & classic moments" },
    "theme:action": { label: "Action, Traps & Mischief", desc: "Skyscrapers, bandits, portals & wild stunts" },
    "movie:joyeuxnoel": { label: "Joyeux No\u00EBl (20 Qs)", desc: "2nd Floor Main Attraction trivia" },
    "movie:frosty": { label: "Frosty the Snowman (20 Qs)", desc: "1969 Rankin/Bass classic trivia" },
    "movie:diehard": { label: "Die Hard (20 Qs)", desc: "RADM McCoy Theater trivia" },
    "movie:rudolph": { label: "Rudolph (20 Qs)", desc: "Dr. Sheppard Theater trivia" },
    "movie:charliebrown": { label: "Charlie Brown (20 Qs)", desc: "CDR Atherton Theater trivia" },
    "movie:vacation": { label: "Christmas Vacation (20 Qs)", desc: "Carambas Theater trivia" },
    "movie:redone": { label: "Red One (20 Qs)", desc: "CAPT Flores Theater trivia" },
    "movie:polarexpress": { label: "The Polar Express (20 Qs)", desc: "Golden Ticket trivia" },
    "movie:homealone": { label: "Home Alone (20 Qs)", desc: "McCallister House trivia" },
    "movie:elf": { label: "Elf (20 Qs)", desc: "Buddy & NYC trivia" },
    "movie:wonderfullife": { label: "It's a Wonderful Life (20 Qs)", desc: "Bedford Falls classic trivia" },
  };

  // Independent Fisher-Yates shuffled deck per mode (zero repeats until exhausted!)
  const deckQueues = {};

  function fisherYates(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function getPoolForMode(mode) {
    if (mode === "all") return QUESTION_BANK; // Includes all 11 movies + Compare & Contrast!
    if (mode === "compare") return QUESTION_BANK.filter((q) => q[0] === "compare");
    if (mode.startsWith("theme:")) {
      const t = mode.slice(6);
      return QUESTION_BANK.filter((q) => q[2] === t);
    }
    if (mode.startsWith("movie:")) {
      const m = mode.slice(6);
      return QUESTION_BANK.filter((q) => q[0] === m);
    }
    return QUESTION_BANK;
  }

  function drawRoundQuestions(mode) {
    const pool = getPoolForMode(mode);
    if (!deckQueues[mode] || deckQueues[mode].length < QUESTIONS_PER_ROUND) {
      deckQueues[mode] = fisherYates(pool);
    }
    return deckQueues[mode].splice(0, Math.min(QUESTIONS_PER_ROUND, deckQueues[mode].length));
  }

  let canvas, ctx, api;
  let rafId = null;
  let lastTime = 0;
  let gameState = "ready";
  let quizMode = "all";
  let roundQs = [];
  let qIndex = 0;
  let currentQ = null;
  let shuffledOpts = [];
  let correctBtnIdx = 0;
  let elapsed = 0;
  let feedbackTimer = 0;
  let feedbackInfo = null;
  let score = 0;
  let correctCount = 0;
  let streak = 0;
  let bestStreak = 0;
  let lockedChoice = -1;

  function calcTickets() {
    return Math.min(130, Math.max(15, Math.floor(score / 10)));
  }

  function enterReady() {
    gameState = "ready";
    score = 0;
    correctCount = 0;
    streak = 0;
    bestStreak = 0;
    qIndex = 0;
    currentQ = null;
    api.setScore(0);
    renderControls();
  }

  function startRound() {
    roundQs = drawRoundQuestions(quizMode);
    qIndex = 0;
    score = 0;
    correctCount = 0;
    streak = 0;
    bestStreak = 0;
    api.setScore(0);
    api.sound.bell();
    loadQuestion();
  }

  function loadQuestion() {
    if (qIndex >= roundQs.length) {
      gameState = "gameover";
      api.awardTickets(calcTickets());
      renderControls();
      return;
    }

    currentQ = roundQs[qIndex];
    const rawOpts = currentQ[4];
    const correctText = rawOpts[currentQ[5]];

    // Keep True/False in natural order; Fisher-Yates shuffle all other options
    const isTF = rawOpts.length === 2 && rawOpts[0] === "True" && rawOpts[1] === "False";
    shuffledOpts = isTF ? rawOpts.slice() : fisherYates(rawOpts);
    correctBtnIdx = shuffledOpts.indexOf(correctText);

    elapsed = 0;
    lockedChoice = -1;
    feedbackInfo = null;
    gameState = "question";
    lastTime = performance.now();
    renderControls();
  }

  function getSpeedBonus() {
    if (elapsed <= READ_GRACE_SEC) return 60;
    const decayElapsed = elapsed - READ_GRACE_SEC;
    const ratio = Math.max(0, 1 - decayElapsed / ANSWER_DECAY_SEC);
    return Math.round(ratio * 60);
  }

  function submitAnswer(choiceIdx) {
    if (gameState !== "question") return;
    lockedChoice = choiceIdx;
    gameState = "feedback";
    feedbackTimer = 1.35;

    if (choiceIdx === correctBtnIdx) {
      correctCount++;
      streak++;
      if (streak > bestStreak) bestStreak = streak;
      const speedBonus = getSpeedBonus();
      const streakBonus = streak >= 3 ? 15 : 0;
      const earned = 60 + speedBonus + streakBonus;
      score += earned;
      api.setScore(score);
      if (speedBonus >= 50) api.sound.bell();
      else api.sound.ticket();
      feedbackInfo = {
        ok: true,
        headline: `${IC.check} CORRECT! +${earned} pts`,
        sub: speedBonus >= 55 ? `Fast Read Bonus (+${speedBonus})!` : `Base +60  |  Speed +${speedBonus}`,
      };
    } else {
      streak = 0;
      api.sound.tone(160, 0.2, "sawtooth", 0.09);
      feedbackInfo = {
        ok: false,
        headline: choiceIdx === -1 ? `${IC.clock} TIME'S UP!` : `${IC.cross} NOT QUITE!`,
        sub: `Answer: ${shuffledOpts[correctBtnIdx]}`,
      };
    }

    renderControls();
  }

  function renderControls() {
    if (gameState === "ready") {
      api.controlsEl.innerHTML = `
        <div style="display:flex;flex-direction:column;gap:8px;width:100%;max-width:380px;">
          <select id="tq-category-select"
                  style="width:100%;padding:11px 12px;border-radius:10px;border:2px solid #f5c542;background:#1e1418;color:#fff8f0;font-size:0.95rem;font-weight:700;">
            <optgroup label="Mixes">
              <option value="all">${IC.cinema} All Movies + Compare &amp; Contrast (244 Qs)</option>
              <option value="compare">${IC.sparkle} Compare &amp; Contrast Only (24 Qs)</option>
            </optgroup>
            <optgroup label="Christmas Themes">
              <option value="theme:northpole">${IC.santa} Santa, Elves &amp; North Pole</option>
              <option value="theme:music">${IC.note} Music, Bells &amp; Holiday Spirit</option>
              <option value="theme:family">${IC.tree} Family, Home &amp; Traditions</option>
              <option value="theme:action">${IC.fire} Action, Traps &amp; Mischief</option>
            </optgroup>
            <optgroup label="Individual Movies (20 Qs Each)">
              <option value="movie:joyeuxnoel">${IC.candle} Joyeux No\u00EBl</option>
              <option value="movie:frosty">${IC.frosty} Frosty the Snowman</option>
              <option value="movie:diehard">${IC.diehard} Die Hard</option>
              <option value="movie:rudolph">${IC.rudolph} Rudolph the Red-Nosed Reindeer</option>
              <option value="movie:charliebrown">${IC.tree} A Charlie Brown Christmas</option>
              <option value="movie:vacation">${IC.bulb} Christmas Vacation</option>
              <option value="movie:redone">${IC.shield} Red One</option>
              <option value="movie:polarexpress">${IC.train} The Polar Express</option>
              <option value="movie:homealone">${IC.house} Home Alone</option>
              <option value="movie:elf">${IC.elf} Elf</option>
              <option value="movie:wonderfullife">${IC.bell} It's a Wonderful Life</option>
            </optgroup>
          </select>
          <button id="tq-start-btn" class="btn-gold-lg" style="padding:13px;">
            ${IC.trophy} Start 10-Question Blitz
          </button>
        </div>
      `;

      const sel = document.getElementById("tq-category-select");
      sel.value = quizMode;
      sel.addEventListener("change", () => {
        quizMode = sel.value;
        api.sound.click();
      });
      document.getElementById("tq-start-btn").addEventListener("click", startRound);
      return;
    }

    if (gameState === "gameover") {
      api.controlsEl.innerHTML = `
        <div style="display:flex;gap:8px;width:100%;max-width:360px;">
          <button id="tq-replay-btn" class="btn-gold-lg" style="flex:1;">
            ${IC.trophy} New 10 Qs
          </button>
          <button id="tq-menu-btn" class="btn-secondary" style="padding:10px 14px;">Categories</button>
        </div>
      `;
      document.getElementById("tq-replay-btn").addEventListener("click", startRound);
      document.getElementById("tq-menu-btn").addEventListener("click", () => {
        api.sound.click();
        enterReady();
      });
      return;
    }

    const letters = ["A", "B", "C"];
    const btnsHtml = shuffledOpts
      .map((opt, idx) => {
        let extraStyle = "text-align:left;padding:12px 14px;font-size:0.95rem;line-height:1.25;";
        if (gameState === "feedback") {
          if (idx === correctBtnIdx) {
            extraStyle += "background:#166534;border-color:#6ee7b7;color:#ffffff;";
          } else if (idx === lockedChoice) {
            extraStyle += "background:#7f1d1d;border-color:#ff7875;color:#ffffff;";
          } else {
            extraStyle += "opacity:0.45;";
          }
        }
        return `
          <button type="button" class="btn-secondary" data-opt-idx="${idx}"
                  ${gameState === "feedback" ? "disabled" : ""}
                  style="${extraStyle}">
            <strong style="color:#f5c542;margin-right:8px;">${letters[idx]}.</strong>${opt}
          </button>
        `;
      })
      .join("");

    api.controlsEl.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:8px;width:100%;max-width:390px;">
        ${btnsHtml}
      </div>
    `;

    if (gameState === "question") {
      api.controlsEl.querySelectorAll("button[data-opt-idx]").forEach((btn) => {
        btn.addEventListener("click", () => submitAnswer(Number(btn.dataset.optIdx)));
      });
    }
  }

  function update(dt) {
    if (gameState === "question") {
      elapsed += dt;
      if (elapsed >= READ_GRACE_SEC + ANSWER_DECAY_SEC) {
        submitAnswer(-1);
      }
    } else if (gameState === "feedback") {
      feedbackTimer -= dt;
      if (feedbackTimer <= 0) {
        qIndex++;
        loadQuestion();
      }
    }
  }

  function drawWrapped(text, cx, startY, maxW, lineH) {
    const words = text.split(" ");
    let line = "";
    let y = startY;
    for (const w of words) {
      const test = line ? line + " " + w : w;
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, cx, y);
        line = w;
        y += lineH;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, cx, y);
    return y + lineH;
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#240c14");
    bg.addColorStop(1, "#0e0814");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = "#18090e";
    ctx.fillRect(0, 0, W, 46);
    ctx.strokeStyle = "rgba(245, 197, 66, 0.55)";
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, 46); ctx.lineTo(W, 46); ctx.stroke();

    ctx.fillStyle = "#f5c542";
    ctx.font = "900 13px sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(`${IC.cinema} HOLIDAY MOVIE TRIVIA`, 14, 28);

    if (gameState === "question" || gameState === "feedback") {
      ctx.fillStyle = "#ffe58f";
      ctx.font = "900 13px monospace";
      ctx.textAlign = "right";
      const streakTxt = streak >= 2 ? `  ${IC.fire}${streak}x` : "";
      ctx.fillText(`Q ${qIndex + 1}/${roundQs.length}${streakTxt}`, W - 14, 28);
    }

    if (gameState === "ready") {
      const meta = MODE_META[quizMode] || MODE_META.all;
      const count = getPoolForMode(quizMode).length;

      ctx.fillStyle = "rgba(20, 10, 18, 0.92)";
      ctx.fillRect(16, 62, W - 32, 344);
      ctx.strokeStyle = "#f5c542";
      ctx.lineWidth = 3;
      ctx.strokeRect(16, 62, W - 32, 344);

      ctx.textAlign = "center";
      ctx.fillStyle = "#f5c542";
      ctx.font = "900 22px sans-serif";
      ctx.fillText(`${IC.trophy} MOVIE TRIVIA BLITZ`, W / 2, 102);

      // Selected Mode Preview Pill
      ctx.fillStyle = "rgba(110, 231, 183, 0.14)";
      ctx.fillRect(30, 118, W - 60, 56);
      ctx.strokeStyle = "#6ee7b7";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(30, 118, W - 60, 56);

      ctx.fillStyle = "#6ee7b7";
      ctx.font = "900 14px sans-serif";
      ctx.fillText(`${meta.label} (${count} Qs)`, W / 2, 142);
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "600 12px sans-serif";
      ctx.fillText(meta.desc, W / 2, 163);

      // Rules Box
      ctx.fillStyle = "rgba(245, 197, 66, 0.12)";
      ctx.fillRect(30, 190, W - 60, 158);
      ctx.strokeStyle = "rgba(245, 197, 66, 0.45)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(30, 190, W - 60, 158);

      ctx.fillStyle = "#a8dcff";
      ctx.font = "800 14px sans-serif";
      ctx.fillText(`${IC.book} 3-Second Free Reading Time`, W / 2, 218);
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "600 13px sans-serif";
      ctx.fillText("Full bonus preserved while you read!", W / 2, 240);

      ctx.fillStyle = "#ffe58f";
      ctx.font = "800 14px sans-serif";
      ctx.fillText(`${IC.clock} 12-Second Speed Countdown`, W / 2, 276);
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "600 13px sans-serif";
      ctx.fillText("Faster answers earn up to +60 bonus pts.", W / 2, 298);
      ctx.fillStyle = "#6ee7b7";
      ctx.font = "800 13px sans-serif";
      ctx.fillText("3+ Correct Streak = +15 Bonus Each!", W / 2, 330);

      ctx.fillStyle = "#ffe58f";
      ctx.font = "800 13px sans-serif";
      ctx.fillText("Choose a category below & tap START!", W / 2, 382);
      return;
    }

    if (gameState === "gameover") {
      ctx.fillStyle = "rgba(18, 10, 18, 0.94)";
      ctx.fillRect(20, 82, W - 40, 290);
      ctx.strokeStyle = "#f5c542";
      ctx.lineWidth = 3;
      ctx.strokeRect(20, 82, W - 40, 290);

      ctx.textAlign = "center";
      ctx.fillStyle = "#f5c542";
      ctx.font = "900 24px sans-serif";
      ctx.fillText(`${IC.trophy} QUIZ COMPLETE!`, W / 2, 134);

      ctx.fillStyle = "#ffffff";
      ctx.font = "800 20px sans-serif";
      ctx.fillText(`Correct: ${correctCount} / ${roundQs.length}`, W / 2, 182);

      ctx.fillStyle = "#a8dcff";
      ctx.font = "700 16px sans-serif";
      ctx.fillText(`Final Score: ${score}  |  Best Streak: ${bestStreak}x`, W / 2, 220);

      const rank =
        correctCount >= 9
          ? "Holiday Cinema Master!"
          : correctCount >= 6
          ? "Festive Film Buff!"
          : "Popcorn Enthusiast \u2014 Try Another Round!";
      ctx.fillStyle = "#ffe58f";
      ctx.font = "700 14px sans-serif";
      ctx.fillText(rank, W / 2, 268);

      ctx.fillStyle = "#6ee7b7";
      ctx.font = "900 18px sans-serif";
      ctx.fillText(`Earned +${calcTickets()} Golden Tickets!`, W / 2, 326);
      return;
    }

    const inGrace = elapsed <= READ_GRACE_SEC;
    const speedBonus = getSpeedBonus();

    const barX = 20, barY = 62, barW = W - 40, barH = 16;
    ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
    ctx.fillRect(barX, barY, barW, barH);

    let pct = 1;
    let barColor = "#38bdf8";
    let timerLabel = `${IC.book} READING TIME (${Math.ceil(READ_GRACE_SEC - elapsed)}s) \u2022 FULL +60 BONUS`;

    if (!inGrace) {
      const rem = Math.max(0, ANSWER_DECAY_SEC - (elapsed - READ_GRACE_SEC));
      pct = rem / ANSWER_DECAY_SEC;
      barColor = pct > 0.5 ? "#22c55e" : pct > 0.25 ? "#f59e0b" : "#ef4444";
      timerLabel = `${IC.clock} ${Math.ceil(rem)}s LEFT \u2022 SPEED BONUS: +${speedBonus}`;
    }

    ctx.fillStyle = barColor;
    ctx.fillRect(barX, barY, barW * pct, barH);
    ctx.strokeStyle = "#ffe58f";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(barX, barY, barW, barH);

    ctx.fillStyle = inGrace ? "#bae6fd" : "#ffe58f";
    ctx.font = "800 11px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(timerLabel, W / 2, 96);

    if (currentQ) {
      ctx.fillStyle = "rgba(245, 197, 66, 0.16)";
      ctx.fillRect(46, 112, W - 92, 32);
      ctx.strokeStyle = "#f5c542";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(46, 112, W - 92, 32);

      ctx.fillStyle = "#ffe58f";
      ctx.font = "900 14px sans-serif";
      ctx.fillText(currentQ[1], W / 2, 133);

      ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
      ctx.fillRect(18, 158, W - 36, 186);
      ctx.strokeStyle = "rgba(255, 229, 143, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(18, 158, W - 36, 186);

      ctx.fillStyle = "#ffffff";
      ctx.font = "800 19px sans-serif";
      drawWrapped(currentQ[3], W / 2, 206, W - 64, 28);
    }

    if (gameState === "feedback" && feedbackInfo) {
      ctx.fillStyle = feedbackInfo.ok ? "rgba(22, 101, 52, 0.94)" : "rgba(127, 29, 29, 0.94)";
      ctx.fillRect(18, 354, W - 36, 62);
      ctx.strokeStyle = feedbackInfo.ok ? "#6ee7b7" : "#ff7875";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(18, 354, W - 36, 62);

      ctx.fillStyle = "#ffffff";
      ctx.font = "900 16px sans-serif";
      ctx.fillText(feedbackInfo.headline, W / 2, 379);

      ctx.fillStyle = "#ffe58f";
      ctx.font = "700 12px sans-serif";
      ctx.fillText(feedbackInfo.sub, W / 2, 402);
    } else {
      ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
      ctx.font = "700 12px sans-serif";
      ctx.fillText("Tap your answer below!", W / 2, 390);
    }
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000 || 0.016);
    lastTime = now;
    update(dt);
    draw();
    rafId = requestAnimationFrame(loop);
  }

  window.FlatleyArcade.register("trivia", {
    init(canvasEl, gameApi) {
      canvas = canvasEl;
      canvas._prevH = canvas.height;
      canvas.height = H;
      ctx = canvas.getContext("2d");
      api = gameApi;
      lastTime = performance.now();
      enterReady();
      rafId = requestAnimationFrame(loop);
    },
    destroy() {
      cancelAnimationFrame(rafId);
      if (canvas && canvas._prevH) {
        canvas.height = canvas._prevH;
      }
    },
  });
})();
