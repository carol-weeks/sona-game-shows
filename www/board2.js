// SPDX-License-Identifier: AGPL-3.0-or-later
// Sona Game Shows: more clues for Sona Brain Board. Every category has three sets of 5 clues:
// easy (levels 1 to 3), medium (levels 4 to 7) and hard (levels 8 to 10).
// The easy sets of the first 28 categories are in board.js. Written for this app.
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
"use strict";
// Medium and hard sets for the categories in board.js.
var BOARD_MORE = {
  "Planets": [[
    ["This planet is named after the Roman goddess of love.", "Venus"],
    ["The only planet that is not named after a god or goddess.", "Earth"],
    ["This blue planet is the farthest from the Sun.", "Neptune"],
    ["The rovers Spirit and Opportunity explored this planet.", "Mars"],
    ["William Herschel discovered this planet in 1781.", "Uranus"]], [
    ["The tallest volcano in the solar system, Olympus Mons, is on this planet.", "Mars"],
    ["The Cassini spacecraft circled this planet for 13 years.", "Saturn"],
    ["The spacecraft named Messenger circled this small planet from 2011 to 2015.", "Mercury"],
    ["Triton is the largest moon of this planet.", "Neptune"],
    ["Its moons Titania and Oberon are named after characters in Shakespeare.", "Uranus"]]],
  "Animal Babies": [[
    ["A baby duck.", "duckling"],
    ["A baby bear.", "cub"],
    ["A baby sheep.", "lamb"],
    ["A baby goat.", "kid"],
    ["A baby horse.", "foal", "colt", "filly"]], [
    ["A baby goose.", "gosling"],
    ["A baby owl.", "owlet"],
    ["A baby eel.", "elver"],
    ["A baby hare.", "leveret"],
    ["A baby pigeon.", "squab"]]],
  "U.S. Presidents": [[
    ["He was president from 2009 to 2017, and was born in Hawaii.", "Barack Obama", "obama"],
    ["This former movie actor became president in 1981.", "Ronald Reagan", "reagan"],
    ["This president said, ask not what your country can do for you.", "John F. Kennedy", "kennedy", "jfk", "john kennedy"],
    ["This Civil War general became the 18th president.", "Ulysses S. Grant", "grant", "ulysses grant"],
    ["This peanut farmer from Georgia became president in 1977.", "Jimmy Carter", "carter"]], [
    ["The only president to resign, in 1974.", "Richard Nixon", "nixon"],
    ["The first president to live in the White House.", "John Adams", "adams"],
    ["He won two terms that were not in a row, in 1884 and 1892.", "Grover Cleveland", "cleveland"],
    ["This president was known as the Father of the Constitution.", "James Madison", "madison"],
    ["The only president who never married.", "James Buchanan", "buchanan"]]],
  "Colors": [[
    ["The color of an emerald.", "green"],
    ["The color of a ruby.", "red"],
    ["The top band of a traffic light is red, and this color is in the middle.", "yellow", "amber"],
    ["Mix red and white to get this color.", "pink"],
    ["A sapphire is usually this color.", "blue"]], [
    ["This bluish green shares its name with a small duck.", "teal"],
    ["This deep blue dye gave blue jeans their color.", "indigo"],
    ["This bright red comes before fever in the name of an illness.", "scarlet"],
    ["This pale purple is also a spring flower that grows on a bush.", "lilac"],
    ["This brown is named after the ink of a cuttlefish, and colors old photographs.", "sepia"]]],
  "Fruits": [[
    ["Raisins are made by drying this fruit.", "grapes", "grape"],
    ["This sour yellow fruit is used to make a summer drink.", "lemon", "lemons"],
    ["This large green fruit is red inside and is mostly water.", "watermelon"],
    ["This fuzzy fruit is a symbol of the state of Georgia.", "peach"],
    ["This small brown fuzzy fruit is green inside, and shares its name with a bird.", "kiwi", "kiwifruit"]], [
    ["This red fruit is packed with juicy seeds, and Persephone ate some in a Greek myth.", "pomegranate"],
    ["This fruit of a palm tree is sweet, brown and wrinkled, and grows in the desert.", "date", "dates"],
    ["This tropical fruit is known for its very strong smell.", "durian"],
    ["Marmalade was first made from this hard yellow fruit that looks like a lumpy pear.", "quince"],
    ["Cookies named for Newton are filled with this fruit.", "fig", "figs"]]],
  "Music Makers": [[
    ["You hit this instrument with sticks to keep the beat.", "drum", "drums"],
    ["You hold this silver woodwind sideways and blow across a hole.", "flute"],
    ["This brass instrument has three valves and is the highest in a marching band.", "trumpet"],
    ["Angels are often shown playing this large instrument with many strings.", "harp"],
    ["Scottish pipers squeeze the bag of this instrument.", "bagpipes", "bagpipe"]], [
    ["An orchestra tunes to the note A from this double reed woodwind.", "oboe"],
    ["Adolphe of Belgium invented this brass woodwind in the 1840s.", "saxophone", "sax"],
    ["This large double reed woodwind plays the grandfather in Peter and the Wolf.", "bassoon"],
    ["The Australian Aboriginal wind instrument made from a hollow branch.", "didgeridoo"],
    ["You play this electronic instrument without touching it.", "theremin"]]],
  "The Human Body": [[
    ["This organ thinks, remembers and controls the body.", "brain"],
    ["The joint in the middle of your arm.", "elbow"],
    ["You have 32 of these when you are grown.", "teeth", "tooth"],
    ["The joint in the middle of your leg.", "knee"],
    ["Food goes to this organ after you swallow.", "stomach"]], [
    ["These two bean-shaped organs clean your blood.", "kidneys", "kidney"],
    ["The colored part of the eye.", "iris"],
    ["This flat muscle under the lungs moves when you breathe, and causes hiccups.", "diaphragm"],
    ["This cord joins a muscle to a bone.", "tendon"],
    ["The medical name for the collarbone.", "clavicle"]]],
  "Countries": [[
    ["This country is famous for kangaroos and koalas.", "Australia"],
    ["Sushi and bullet trains come from this island country.", "Japan"],
    ["The Taj Mahal is in this country.", "India"],
    ["This country is the home of tacos and mariachi bands.", "Mexico"],
    ["This country has a maple leaf on its flag.", "Canada"]], [
    ["Its flag is the only national flag that does not have four sides.", "Nepal"],
    ["This island country was once called Ceylon.", "Sri Lanka"],
    ["The fjords and the northern city of Tromso are in this country.", "Norway"],
    ["Timbuktu is in this West African country.", "Mali"],
    ["Ulaanbaatar is the capital of this country.", "Mongolia"]]],
  "U.S. States": [[
    ["The Grand Canyon is in this state.", "Arizona"],
    ["The Golden State.", "California"],
    ["This state is famous for potatoes.", "Idaho"],
    ["Nashville is the capital of this state.", "Tennessee"],
    ["Mount Rushmore is in this state.", "South Dakota"]], [
    ["The first state to approve the Constitution, in 1787.", "Delaware"],
    ["The Green Mountain State.", "Vermont"],
    ["The only state with a one-house legislature.", "Nebraska"],
    ["Its capital is Helena.", "Montana"],
    ["It split from Virginia during the Civil War.", "West Virginia"]]],
  "World Capitals": [[
    ["The capital of France.", "Paris"],
    ["The capital of Italy.", "Rome"],
    ["The capital of Russia.", "Moscow"],
    ["The capital of Spain.", "Madrid"],
    ["The capital of Ireland.", "Dublin"]], [
    ["The capital of New Zealand.", "Wellington"],
    ["The capital of Morocco.", "Rabat"],
    ["The capital of Switzerland.", "Bern", "berne"],
    ["The capital of Vietnam.", "Hanoi"],
    ["The capital of Finland.", "Helsinki"]]],
  "In the Kitchen": [[
    ["This appliance browns slices of bread.", "toaster"],
    ["You serve soup with this big, deep spoon.", "ladle"],
    ["You roll out dough with this.", "rolling pin"],
    ["You wear these to take hot pans out of the oven.", "oven mitts", "pot holders", "oven gloves", "mitts"],
    ["You rub cheese against this tool to shred it.", "grater", "cheese grater"]], [
    ["This round-bottomed pan is used for stir frying.", "wok"],
    ["A heavy bowl and a pestle grind spices. This is the bowl.", "mortar"],
    ["This slicer, which shares its name with a stringed instrument, cuts very thin slices.", "mandoline", "mandolin"],
    ["A small dish for baking one serving, often used for creme brulee.", "ramekin"],
    ["This pot with a heavy lid has the name of a country in Europe.", "Dutch oven"]]],
  "Weather": [[
    ["Balls of ice that fall during a thunderstorm.", "hail", "hailstones"],
    ["A cloud that sits on the ground.", "fog"],
    ["A heavy snowstorm with strong winds.", "blizzard"],
    ["You read this tool to find out the temperature.", "thermometer"],
    ["A long time with very little rain.", "drought"]], [
    ["This tool measures air pressure.", "barometer"],
    ["Tall, dark clouds that bring thunderstorms.", "cumulonimbus"],
    ["A hurricane in the western Pacific Ocean is called this.", "typhoon"],
    ["This tool spins to measure wind speed.", "anemometer"],
    ["The seasonal winds that bring heavy rain to India.", "monsoon", "monsoons"]]],
  "Sports": [[
    ["Three strikes and you are out in this sport.", "baseball"],
    ["Players hit a puck with sticks in this sport.", "hockey", "ice hockey"],
    ["Knock down ten pins in this sport.", "bowling"],
    ["Players hit a ball over a high net with their hands in this sport.", "volleyball"],
    ["Only the goalkeeper may use hands during play in this sport.", "soccer", "football"]], [
    ["Players sweep the ice with brooms in front of a sliding stone.", "curling"],
    ["Fighters fence with a foil, a saber, or this third sword.", "epee"],
    ["A bowler tries to hit the wicket in this sport.", "cricket"],
    ["This team sport for blind athletes uses a ball with bells inside.", "goalball"],
    ["This sport joins cross-country skiing and rifle shooting.", "biathlon"]]],
  "Inventors": [[
    ["He taught at a school for blind children and made an alphabet of raised dots.", "Louis Braille", "braille"],
    ["He patented the cotton gin in 1794.", "Eli Whitney", "whitney"],
    ["He started a car company and built the Model T.", "Henry Ford", "ford"],
    ["He sent messages by telegraph, with a code of dots and dashes.", "Samuel Morse", "morse"],
    ["This scientist found hundreds of uses for peanuts.", "George Washington Carver", "carver"]], [
    ["He developed the alternating current motor, and a coil is named after him.", "Nikola Tesla", "tesla"],
    ["This Swedish inventor of dynamite left money for yearly prizes.", "Alfred Nobel", "nobel"],
    ["This Scottish engineer greatly improved the steam engine.", "James Watt", "watt"],
    ["This movie star helped invent a radio signal that hops between frequencies.", "Hedy Lamarr", "lamarr"],
    ["He patented vulcanized rubber in 1844.", "Charles Goodyear", "goodyear"]]],
  "Shapes": [[
    ["A solid shape like a ball.", "sphere"],
    ["A solid shape with six square faces, like a game die.", "cube"],
    ["A soup can has this solid shape.", "cylinder"],
    ["An ice cream holder has this solid shape.", "cone"],
    ["A flat shape like a stretched circle, or an egg.", "oval", "ellipse"]], [
    ["A shape with ten sides.", "decagon"],
    ["A triangle with three sides of different lengths.", "scalene", "scalene triangle"],
    ["In the United States, a four-sided shape with just one pair of parallel sides.", "trapezoid"],
    ["A solid shaped like a doughnut.", "torus"],
    ["A solid with twelve flat faces.", "dodecahedron"]]],
  "Ocean Life": [[
    ["This friendly sea mammal finds its way with clicks and whistles.", "dolphin"],
    ["This animal walks sideways and has two claws.", "crab"],
    ["This soft, clear animal drifts in the sea and can sting.", "jellyfish"],
    ["Pearls grow inside this shellfish.", "oyster"],
    ["It carries its hard shell on its back and lays eggs on the beach.", "sea turtle", "turtle"]], [
    ["This whale has a long spiral tusk, and is called the unicorn of the sea.", "narwhal"],
    ["The largest fish in the sea.", "whale shark"],
    ["This crab has no shell of its own, and moves into empty ones.", "hermit crab"],
    ["This orange and white fish lives safely among stinging anemones.", "clownfish", "clown fish"],
    ["Tiny shrimp-like animals that many whales eat by the ton.", "krill"]]],
  "Holidays": [[
    ["On this day in March, people wear green and shamrocks.", "Saint Patrick's Day", "st patricks day", "saint patricks day", "st patrick's day"],
    ["People play harmless tricks on this spring day.", "April Fools' Day", "april fools day", "april fools"],
    ["People count down to midnight on this night.", "New Year's Eve", "new years eve"],
    ["Children hunt for colored eggs on this holiday.", "Easter"],
    ["A groundhog looks for its shadow on this February day.", "Groundhog Day"]], [
    ["This holiday on June 19 remembers the end of slavery in Texas.", "Juneteenth"],
    ["This holiday on the last Monday in May honors those who died in military service.", "Memorial Day"],
    ["The Hindu festival of lights.", "Diwali", "deepavali"],
    ["This week-long celebration of African American culture begins on December 26.", "Kwanzaa"],
    ["In Canada and Britain, the day after Christmas has this name.", "Boxing Day"]]],
  "Space": [[
    ["A person who travels into space.", "astronaut", "cosmonaut"],
    ["You look at faraway stars through this.", "telescope"],
    ["A ball of ice and dust with a long glowing tail.", "comet"],
    ["A group of stars that makes a picture, like Orion.", "constellation"],
    ["When the Moon blocks the light of the Sun, it is a solar one of these.", "eclipse"]], [
    ["The first American woman in space, in 1983.", "Sally Ride", "ride"],
    ["The Soviet satellite that started the space age in 1957.", "Sputnik", "sputnik 1"],
    ["The first person in space, in 1961.", "Yuri Gagarin", "gagarin"],
    ["The large spiral galaxy nearest to ours.", "Andromeda", "the andromeda galaxy", "andromeda galaxy"],
    ["The space telescope launched in 1990 and named after an astronomer.", "Hubble", "the hubble space telescope", "hubble telescope"]]],
  "Opposites": [[
    ["The opposite of empty.", "full"],
    ["The opposite of noisy.", "quiet", "silent"],
    ["The opposite of north.", "south"],
    ["The opposite of brave.", "cowardly", "afraid", "scared", "fearful"],
    ["The opposite of arrive.", "leave", "depart", "go"]], [
    ["The opposite of maximum.", "minimum"],
    ["The opposite of transparent.", "opaque"],
    ["The opposite of victory.", "defeat", "loss"],
    ["The opposite of temporary.", "permanent"],
    ["The opposite of optimist.", "pessimist"]]],
  "Fairy Tales": [[
    ["She slept for a hundred years after pricking her finger.", "Sleeping Beauty"],
    ["She carried a basket to her grandmother and met a wolf.", "Little Red Riding Hood", "red riding hood"],
    ["This wooden puppet's nose grew when he told a lie.", "Pinocchio"],
    ["A brother and sister who found a house made of candy.", "Hansel and Gretel", "hansel gretel"],
    ["This gray bird was teased, and grew into a swan.", "the Ugly Duckling", "ugly duckling"]], [
    ["Two tailors fooled this ruler into walking about with nothing on.", "the emperor", "emperor", "the emperor with new clothes"],
    ["This clever animal in boots won a castle for his master.", "Puss in Boots", "puss"],
    ["She was no bigger than a thumb, and was carried off by a toad.", "Thumbelina"],
    ["He played his flute and led the rats out of Hamelin.", "the Pied Piper", "pied piper", "the pied piper of hamelin"],
    ["A hard little vegetable under twenty mattresses kept this girl awake.", "the princess and the pea", "princess", "the princess"]]],
  "Numbers": [[
    ["15 times 4.", "60", "sixty"],
    ["100 minus 37.", "63", "sixty three", "sixty-three"],
    ["A dozen and a half.", "18", "eighteen"],
    ["A quarter of 200.", "50", "fifty"],
    ["7 squared.", "49", "forty nine", "forty-nine"]], [
    ["The Roman numeral X L.", "40", "forty"],
    ["The number of degrees in the three angles of a triangle, added together.", "180", "one hundred eighty", "one hundred and eighty"],
    ["5 to the third power.", "125", "one hundred twenty five", "one hundred twenty-five"],
    ["The next prime number after 31.", "37", "thirty seven", "thirty-seven"],
    ["The sum of the numbers from 1 to 10.", "55", "fifty five", "fifty-five"]]],
  "Dinosaurs": [[
    ["The preserved remains or prints of ancient life, found in rock.", "fossils", "fossil"],
    ["Dinosaurs laid these, like birds do.", "eggs", "egg"],
    ["The word for animals, like the dinosaurs, whose kind has died out.", "extinct"],
    ["Many scientists think one of these rocks from space wiped out the dinosaurs.", "asteroid", "meteorite", "meteor"],
    ["These feathered animals of today are the living relatives of dinosaurs.", "birds", "bird"]], [
    ["This small, quick hunter had a curved claw on each foot, and its name means swift thief.", "Velociraptor"],
    ["The middle period of the age of dinosaurs, between the Triassic and the Cretaceous.", "Jurassic", "the jurassic"],
    ["This dinosaur was covered in armor and had a club on its tail.", "Ankylosaurus"],
    ["This long-necked giant's name means arm lizard, for its long front legs.", "Brachiosaurus"],
    ["This meat eater had a tall sail on its back and hunted fish.", "Spinosaurus"]]],
  "Bugs": [[
    ["This red beetle with black spots eats garden pests.", "ladybug", "ladybird", "lady bug"],
    ["This insect itches after it bites, and it buzzes in your ear at night.", "mosquito"],
    ["This green jumping insect sings by rubbing its legs or wings.", "grasshopper", "cricket"],
    ["These tiny insects live in hills and march in lines.", "ants", "ant"],
    ["A bee colony has only one of these mothers.", "queen", "queen bee"]], [
    ["This wood-eating insect can ruin a house.", "termite", "termites"],
    ["This insect holds its front legs as if it were praying.", "praying mantis", "mantis"],
    ["This insect spends 13 or 17 years underground before it comes out to sing.", "cicada"],
    ["The silk for cloth comes from the cocoon of this caterpillar.", "silkworm"],
    ["The ancient Egyptians treasured this dung beetle.", "scarab", "scarab beetle"]]],
  "Getting Around": [[
    ["It carries children to class and is often yellow.", "school bus", "bus"],
    ["You stand on this board with four wheels.", "skateboard"],
    ["This train runs under the streets of a city.", "subway", "underground", "metro"],
    ["Firefighters ride to work on this.", "fire truck", "fire engine"],
    ["You paddle this narrow boat, which First Nations people made from birch bark.", "canoe"]], [
    ["This long black-painted boat carries visitors through the canals of Venice.", "gondola"],
    ["This railway hangs from, or rides on, a single rail.", "monorail"],
    ["This vehicle floats on a cushion of air, over land or water.", "hovercraft"],
    ["A two-wheeled cart, pulled by a person, once common in Asia.", "rickshaw"],
    ["The large airship Hindenburg was this kind of craft.", "zeppelin", "airship", "blimp", "dirigible"]]],
  "Rhyme Time": [[
    ["A damp dog or cat.", "wet pet"],
    ["A plate for serving salmon.", "fish dish"],
    ["A rodent's home.", "mouse house"],
    ["A seat for a grizzly.", "bear chair"],
    ["A cold swimming hole.", "cool pool"]], [
    ["A phony serpent.", "fake snake"],
    ["A smarter person who writes.", "brighter writer"],
    ["A peaceful uprising.", "quiet riot"],
    ["A humorous coin supply.", "funny money"],
    ["A skinny horse.", "bony pony"]]],
  "Books and Authors": [[
    ["He wrote The Cat in the Hat.", "Dr. Seuss", "seuss", "doctor seuss", "theodor geisel"],
    ["She wrote the Little House on the Prairie books.", "Laura Ingalls Wilder", "wilder", "laura ingalls"],
    ["He wrote Charlotte's Web.", "E. B. White", "white", "eb white"],
    ["She wrote the Harry Potter books.", "J. K. Rowling", "rowling", "jk rowling"],
    ["He wrote Treasure Island.", "Robert Louis Stevenson", "stevenson"]], [
    ["She wrote Frankenstein.", "Mary Shelley", "shelley"],
    ["He wrote The Old Man and the Sea.", "Ernest Hemingway", "hemingway"],
    ["She wrote To Kill a Mockingbird.", "Harper Lee", "lee"],
    ["He wrote The Grapes of Wrath.", "John Steinbeck", "steinbeck"],
    ["He wrote the poem The Raven.", "Edgar Allan Poe", "poe"]]],
  "Bible Stories": [[
    ["He spent a night in the lions' den and was not hurt.", "Daniel"],
    ["His father gave him a coat of many colors.", "Joseph"],
    ["She was the mother of Jesus.", "Mary"],
    ["He and Eve lived in the Garden of Eden.", "Adam"],
    ["This disciple walked on the water toward Jesus.", "Peter", "simon peter"]], [
    ["This queen saved her people from Haman's plot.", "Esther"],
    ["He led the march around the walls of Jericho.", "Joshua"],
    ["She told her mother-in-law Naomi, whither thou goest, I will go.", "Ruth"],
    ["This tax collector climbed a sycamore tree to see Jesus.", "Zacchaeus"],
    ["He was called Saul before he became a great missionary.", "Paul", "the apostle paul", "saint paul"]]],
  "Money": [[
    ["The smallest U.S. coin in value.", "penny", "cent"],
    ["A place that keeps your savings in an account.", "bank"],
    ["The extra money you leave for a good waiter.", "tip"],
    ["Money you borrow from a bank to buy a house.", "mortgage", "a loan", "loan"],
    ["A plan for how you will spend and save your money.", "budget"]], [
    ["The money used in India.", "rupee", "rupees"],
    ["The money used in the United Kingdom.", "pound", "pounds", "pound sterling"],
    ["The money used in Mexico.", "peso", "pesos"],
    ["The money used in Switzerland.", "franc", "francs", "swiss franc"],
    ["The money used in Brazil.", "real", "reais"]]]
};
// Whole new categories: [name, easy set, medium set, hard set]
var BOARD_NEW = [
  ["Birds", [
    ["This large bird is the national bird of the United States.", "bald eagle", "eagle"],
    ["This black and white bird swims but cannot fly, and lives near the South Pole.", "penguin"],
    ["This bird can learn to copy words.", "parrot"],
    ["This bird hoots at night.", "owl"],
    ["This tall pink bird stands on one leg.", "flamingo"]], [
    ["This tiny bird beats its wings so fast that it hums.", "hummingbird"],
    ["The male of this bird spreads a fan of shimmering tail feathers.", "peacock"],
    ["This bird hammers on tree trunks with its beak.", "woodpecker"],
    ["The largest bird in the world.", "ostrich"],
    ["In stories, this white bird with long legs delivers babies.", "stork"]], [
    ["This seabird has the widest wings of any living bird.", "albatross"],
    ["This extinct bird lived on the island of Mauritius.", "dodo"],
    ["This bird lays its eggs in the nests of others, and has a clock named after it.", "cuckoo"],
    ["The fastest animal in the world when it dives.", "peregrine falcon", "falcon"],
    ["This laughing bird of Australia is a large kingfisher.", "kookaburra"]]],
  ["Flowers and Trees", [
    ["This flower has thorns and is given on Valentine's Day.", "rose"],
    ["Acorns grow on this tree.", "oak"],
    ["This very tall yellow flower turns its face to the light.", "sunflower"],
    ["Syrup for pancakes comes from this tree.", "maple", "sugar maple"],
    ["This tree is often decorated at Christmas, and has needles.", "pine", "fir", "spruce"]], [
    ["The Netherlands is famous for this spring flower that grows from a bulb.", "tulip"],
    ["This tree's long branches hang down, so it is said to weep.", "willow", "weeping willow"],
    ["You blow on this weed's white puff to make a wish.", "dandelion"],
    ["This desert plant has sharp spines and stores water in its stem.", "cactus"],
    ["This yellow spring flower is also called a narcissus.", "daffodil"]], [
    ["Red paper copies of this flower are worn to remember soldiers.", "poppy"],
    ["Vanilla comes from a plant in this family of showy flowers.", "orchid", "orchids"],
    ["This giant California tree includes the tallest living tree on Earth.", "redwood", "coast redwood"],
    ["This African tree stores water in its huge, fat trunk.", "baobab"],
    ["Saffron is picked from this purple flower.", "crocus"]]],
  ["Jobs", [
    ["This person teaches children in a school.", "teacher"],
    ["This person fixes leaking pipes.", "plumber"],
    ["This person flies an airplane.", "pilot"],
    ["This person takes care of your teeth.", "dentist"],
    ["This person bakes bread and cakes.", "baker"]], [
    ["This doctor takes care of animals.", "veterinarian", "vet"],
    ["This person draws the plans for buildings.", "architect"],
    ["This person makes things from wood, like tables and doors.", "carpenter"],
    ["This person cuts and sells meat.", "butcher"],
    ["This person fills the prescriptions your doctor writes.", "pharmacist", "druggist"]], [
    ["This person studies rocks.", "geologist"],
    ["This person makes maps.", "cartographer", "mapmaker"],
    ["This person puts horseshoes on horses.", "farrier", "blacksmith"],
    ["This person studies insects.", "entomologist"],
    ["This person makes dictionaries.", "lexicographer"]]],
  ["Cooking and Food", [
    ["This Italian food is round, with sauce and cheese on top.", "pizza"],
    ["This sandwich has a beef patty in a bun.", "hamburger", "burger", "cheeseburger"],
    ["This spread for bread is made by churning cream.", "butter"],
    ["You pour this on french fries, and it is made from tomatoes.", "ketchup", "catsup"],
    ["This sweet fruit spread goes with peanut butter in a sandwich.", "jelly", "jam"]], [
    ["Bakers add this tiny living thing to dough to make bread rise.", "yeast"],
    ["This Japanese food is rice with fish or vegetables.", "sushi"],
    ["A flat, round Mexican bread made of corn or flour.", "tortilla"],
    ["This sweet spice comes in sticks and goes in apple pie.", "cinnamon"],
    ["This cheese has holes in it.", "Swiss cheese", "swiss"]], [
    ["The Spanish rice dish from Valencia, yellow with saffron.", "paella"],
    ["This green sauce is made with basil, garlic, pine nuts, cheese and oil.", "pesto"],
    ["This Korean side dish is made of spicy fermented cabbage.", "kimchi"],
    ["The cold tomato soup from Spain.", "gazpacho"],
    ["This beet soup comes from Ukraine.", "borscht", "borsch"]]],
  ["Sounds Animals Make", [
    ["It quacks.", "duck"],
    ["It oinks.", "pig", "hog"],
    ["It neighs.", "horse"],
    ["It says cock-a-doodle-doo.", "rooster", "cockerel"],
    ["It roars and is called king of the beasts.", "lion"]], [
    ["It gobbles on the farm.", "turkey"],
    ["It croaks, and some people say ribbit.", "frog", "bullfrog"],
    ["It hee-haws, or brays.", "donkey", "mule"],
    ["It howls at the moon in packs.", "wolf", "wolves"],
    ["It trumpets through its trunk.", "elephant"]], [
    ["It bugles in the fall to call its mate, and has large antlers.", "elk"],
    ["It caws, and is large and black.", "crow", "raven"],
    ["It honks as it flies south in a V.", "goose", "geese", "canada goose"],
    ["It coos, and is a symbol of peace.", "dove"],
    ["This spotted animal of Africa is famous for its laugh.", "hyena"]]],
  ["Blind Achievers", [
    ["She learned to talk with her hands from Anne Sullivan, and wrote many books.", "Helen Keller", "keller"],
    ["This blind singer and harmonica player sang Superstition.", "Stevie Wonder", "wonder"],
    ["This blind singer and piano player recorded Georgia on My Mind.", "Ray Charles", "charles"],
    ["This blind Italian tenor sings Time to Say Goodbye.", "Andrea Bocelli", "bocelli"],
    ["This blind guitarist from Puerto Rico sang Feliz Navidad.", "Jose Feliciano", "feliciano"]], [
    ["In 2001, he became the first blind person to reach the top of Mount Everest.", "Erik Weihenmayer", "weihenmayer"],
    ["This blind country singer and pianist sang Smoky Mountain Rain.", "Ronnie Milsap", "milsap"],
    ["This blind jazz pianist from Ohio played faster than anyone, and died in 1956.", "Art Tatum", "tatum"],
    ["She was blind and wrote thousands of hymns, including Blessed Assurance.", "Fanny Crosby", "crosby"],
    ["This folk guitarist from North Carolina was known as Doc.", "Doc Watson", "watson"]], [
    ["This Greek poet, said to have been blind, told the story of the Odyssey.", "Homer"],
    ["This English poet was blind when he wrote Paradise Lost.", "John Milton", "milton"],
    ["This blind jazz pianist from London wrote Lullaby of Birdland.", "George Shearing", "shearing"],
    ["This mathematician became blind, and kept making discoveries. The number e is linked with him.", "Leonhard Euler", "euler"],
    ["This blind Englishman walked around much of the world in the 1800s, and was called the Blind Traveler.", "James Holman", "holman"]]],
  ["Tools", [
    ["You hit nails with this.", "hammer"],
    ["You cut wood with this tool that has teeth.", "saw"],
    ["You climb on this to reach high places.", "ladder", "step ladder"],
    ["You dig holes with this.", "shovel", "spade"],
    ["You gather leaves with this.", "rake"]], [
    ["This shows if a shelf is straight, with a bubble in a tube.", "level", "spirit level"],
    ["You make holes in wood with this spinning tool.", "drill"],
    ["You turn nuts and bolts with this.", "wrench", "spanner"],
    ["You rub this rough paper on wood to make it smooth.", "sandpaper"],
    ["You push this one-wheeled cart in the garden.", "wheelbarrow"]], [
    ["You shape a horseshoe on this heavy iron block.", "anvil"],
    ["You pry out nails with this bent iron bar.", "crowbar", "pry bar"],
    ["This machine spins wood while you carve it into bowls and table legs.", "lathe"],
    ["This curved tool with a long handle cuts tall grass.", "scythe"],
    ["You drive this metal piece into a log to split it, and it is also a simple machine.", "wedge"]]],
  ["Word Play", [
    ["The first letter of the alphabet.", "A", "the letter a"],
    ["You put this mark at the end of a question.", "question mark"],
    ["The five letters A, E, I, O and U are called this.", "vowels", "vowel"],
    ["A word that sounds the same at the end, like moon and spoon.", "rhyme", "a rhyming word", "rhymes"],
    ["A short way to write a name with first letters, like J. S.", "initials"]], [
    ["A word that reads the same backward, like level or noon.", "palindrome"],
    ["A group of letters added to the end of a word, like the N E S S in kindness.", "suffix"],
    ["A comparison that uses like or as.", "simile"],
    ["Two words joined to make one, like raincoat.", "compound word", "compound"],
    ["A word made from the first letters of other words, like NASA.", "acronym"]], [
    ["An exaggeration, like I've told you a million times.", "hyperbole"],
    ["A phrase made of opposites, like jumbo shrimp.", "oxymoron"],
    ["Repeating the same first sound, as in Peter Piper picked.", "alliteration"],
    ["A new word made by mixing the letters of another, like listen and silent.", "anagram"],
    ["A sentence that uses every letter of the alphabet.", "pangram"]]],
  ["Famous Places", [
    ["This tall green statue holds a torch in New York Harbor.", "the Statue of Liberty", "statue of liberty"],
    ["The U.S. President lives in this building.", "the White House", "white house"],
    ["This huge waterfall is on the border of New York and Canada.", "Niagara Falls", "niagara"],
    ["This famous tower in Pisa is not straight.", "the Leaning Tower", "leaning tower", "leaning tower of pisa"],
    ["Ancient kings of Egypt were buried in these huge stone tombs.", "the pyramids", "pyramids", "pyramid"]], [
    ["Gladiators fought in this round arena in Rome.", "the Colosseum", "colosseum", "coliseum"],
    ["This ring of huge stones stands on a plain in England.", "Stonehenge"],
    ["This orange-red bridge is in San Francisco.", "the Golden Gate Bridge", "golden gate bridge", "golden gate"],
    ["The bell in this London clock tower gave the tower its nickname.", "Big Ben"],
    ["This geyser in Yellowstone is famous for being on time.", "Old Faithful"]], [
    ["This temple to Athena stands on a hill above Athens.", "the Parthenon", "parthenon"],
    ["This rose-red city is carved into cliffs in Jordan.", "Petra"],
    ["The largest temple complex in the world is this one in Cambodia.", "Angkor Wat"],
    ["This palace of King Louis XIV has a Hall of Mirrors.", "Versailles", "the palace of versailles"],
    ["Gaudi's huge church in Barcelona, begun in 1882.", "Sagrada Familia", "la sagrada familia"]]],
  ["Songs and Nursery Rhymes", [
    ["She had a lamb whose fleece was white as snow.", "Mary"],
    ["He sat on a wall and had a great fall.", "Humpty Dumpty"],
    ["Twinkle, twinkle, little one of these.", "star"],
    ["The itsy bitsy spider climbed up this.", "the water spout", "water spout", "waterspout", "spout"],
    ["Old MacDonald had this.", "a farm", "farm"]], [
    ["She sat on a tuffet, eating her curds and whey.", "Little Miss Muffet", "miss muffet"],
    ["He fell down and broke his crown.", "Jack"],
    ["This old king was a merry old soul.", "Old King Cole", "king cole"],
    ["In the song, this bridge is falling down.", "London Bridge"],
    ["Three of these lost their mittens.", "kittens", "three little kittens", "little kittens"]], [
    ["He stuck his thumb in a pie and pulled out a plum.", "Little Jack Horner", "jack horner"],
    ["She went to the cupboard to get her poor dog a bone.", "Old Mother Hubbard", "mother hubbard"],
    ["He met a pieman going to the fair.", "Simple Simon"],
    ["He ran through the town upstairs and downstairs in his nightgown.", "Wee Willie Winkie", "willie winkie"],
    ["In the song, this animal in the window has a waggly tail.", "doggie", "dog", "doggy"]]],
  ["American History", [
    ["The ship that brought the Pilgrims to America in 1620.", "the Mayflower", "mayflower"],
    ["She is said to have sewn the first American flag.", "Betsy Ross", "ross"],
    ["He rode at night to warn that the British were coming.", "Paul Revere", "revere"],
    ["In 1773, colonists dumped this drink into Boston Harbor.", "tea"],
    ["She helped many people escape slavery on the Underground Railroad.", "Harriet Tubman", "tubman"]], [
    ["He gave the I Have a Dream speech.", "Martin Luther King Jr.", "martin luther king", "king", "dr king"],
    ["Meriwether Lewis explored the West with this man.", "William Clark", "clark"],
    ["She guided and translated for that western expedition.", "Sacagawea", "sacajawea"],
    ["People rushed to California in 1849 to find this.", "gold"],
    ["The war between the North and the South.", "the Civil War", "civil war"]], [
    ["The United States bought Alaska from this country in 1867.", "Russia"],
    ["She founded the American Red Cross.", "Clara Barton", "barton"],
    ["The amendment of this number gave women the right to vote.", "19", "nineteenth", "19th", "nineteen"],
    ["The stock market crash of 1929 began this hard time.", "the Great Depression", "great depression", "the depression", "depression"],
    ["The island in New York Harbor where millions of immigrants arrived.", "Ellis Island"]]],
  ["Clothing", [
    ["You wear these on your hands when it is cold.", "gloves", "mittens"],
    ["You wrap this around your neck in winter.", "scarf"],
    ["This holds up your pants and has a buckle.", "belt"],
    ["You wear these to bed.", "pajamas", "pyjamas", "nightgown"],
    ["These go on your feet before your shoes.", "socks"]], [
    ["This dressy strip of cloth is knotted around a man's collar.", "necktie", "tie"],
    ["A plaid skirt worn by men in Scotland.", "kilt"],
    ["These denim pants were made for miners.", "jeans", "blue jeans"],
    ["A wide Mexican hat that keeps off the sun.", "sombrero"],
    ["These straps go over the shoulders to hold up pants.", "suspenders", "braces"]], [
    ["A long cloth that women in India wrap and drape.", "sari", "saree"],
    ["A traditional Japanese robe with wide sleeves.", "kimono"],
    ["The round, soft, flat hat linked with French painters.", "beret"],
    ["The loose robe worn in ancient Rome.", "toga"],
    ["The very warm hooded coat first made by people of the Arctic.", "parka", "anorak"]]]
];
BOARD.forEach(function (c) { c.push(BOARD_MORE[c[0]][0], BOARD_MORE[c[0]][1]); });
BOARD_NEW.forEach(function (c) { BOARD.push(c); });
FINALS.push(
  ["Inventions", "This system of raised dots lets blind people read with their fingers.", "braille", ["Morse code", "shorthand", "sign language"]],
  ["U.S. History", "The 1803 deal that doubled the size of the United States.", "the Louisiana Purchase", ["the Gadsden Purchase", "the Alaska Purchase", "the Treaty of Paris"], "louisiana purchase"],
  ["World Geography", "The river that flows through London.", "the Thames", ["the Seine", "the Danube", "the Rhine"], "thames", "river thames"],
  ["Animals", "The tallest animal in the world.", "giraffe", ["elephant", "ostrich", "moose"]],
  ["Plays", "In this Shakespeare play, a prince asks, to be, or not to be.", "Hamlet", ["Macbeth", "Othello", "King Lear"]],
  ["Chemistry", "The lightest element, and the most common in the universe.", "hydrogen", ["helium", "oxygen", "carbon"]],
  ["Sports History", "The city where the first modern Olympic Games were held in 1896.", "Athens", ["Paris", "London", "Rome"]],
  ["The Bible", "The number of books in the New Testament.", "27", ["39", "66", "12"], "twenty seven", "twenty-seven"],
  ["Music", "The composer of The Nutcracker and Swan Lake.", "Peter Ilyich Tchaikovsky", ["Johannes Brahms", "Claude Debussy", "Franz Liszt"], "tchaikovsky"],
  ["Explorers", "His crew was the first to sail around the world, though he died on the way.", "Ferdinand Magellan", ["Vasco da Gama", "James Cook", "Francis Drake"], "magellan"],
  ["Islands", "The largest island in the world.", "Greenland", ["Madagascar", "Borneo", "Iceland"]],
  ["Art", "This Dutch artist painted The Starry Night.", "Vincent van Gogh", ["Rembrandt", "Claude Monet", "Johannes Vermeer"], "van gogh"],
  ["Language", "The language that gave English the words algebra, cotton and zero.", "Arabic", ["Latin", "Greek", "Hindi"]],
  ["Medicine", "Alexander Fleming discovered this medicine in 1928 in a moldy dish.", "penicillin", ["aspirin", "insulin", "quinine"]],
  ["Mountains", "The tallest mountain in Africa.", "Mount Kilimanjaro", ["Mount Kenya", "Mount Fuji", "Mount Elbrus"], "kilimanjaro"],
  ["Calendars", "The day added to the calendar every four years.", "February 29", ["December 32", "January 31", "June 30"], "february 29th", "leap day", "the 29th of february"],
  ["U.S. Government", "The number of justices on the U.S. Supreme Court.", "9", ["7", "12", "13"], "nine"],
  ["Ancient History", "The volcano that buried the city of Pompeii.", "Mount Vesuvius", ["Mount Etna", "Krakatoa", "Mount Olympus"], "vesuvius"],
  ["Women in Science", "She won Nobel Prizes in both physics and chemistry.", "Marie Curie", ["Rosalind Franklin", "Ada Lovelace", "Jane Goodall"], "curie", "madame curie"],
  ["Lakes", "The deepest lake in the world is in Siberia.", "Lake Baikal", ["Lake Victoria", "the Caspian Sea", "Lake Superior"], "baikal"],
  ["Poetry", "This American poet wrote about two roads in a yellow wood.", "Robert Frost", ["Walt Whitman", "Carl Sandburg", "Langston Hughes"], "frost"],
  ["Cars and Roads", "This highway ran from Chicago to Santa Monica, and has its own song.", "Route 66", ["Interstate 95", "the Lincoln Highway", "the Pacific Coast Highway"], "66"],
  ["Deserts", "This cold desert stretches across Mongolia and China.", "the Gobi", ["the Mojave", "the Atacama", "the Negev"], "gobi", "gobi desert"],
  ["Nobel Peace Prize", "This leader went from prison to president of South Africa.", "Nelson Mandela", ["Desmond Tutu", "Kofi Annan", "Mahatma Gandhi"], "mandela"]
);
