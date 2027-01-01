// SPDX-License-Identifier: AGPL-3.0-or-later
// Sona Game Shows: more crowd questions, spelling words, suitcases, and things to price.
// The crowd answers are made up for the game, as in surveys.js. Prices are game prices, as in prices.js.
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
"use strict";
SURVEYS.push(
  ["Name something you find in a bathroom.", [["toilet", 34, "commode"], ["soap", 20], ["towel", 16, "towels"], ["sink", 12], ["toothbrush", 10, "toothpaste"], ["mirror", 6]], ["a stove", "a mailbox", "a tractor"]],
  ["Name something people are always trying to save.", [["money", 46, "cash"], ["time", 22], ["energy", 12, "electricity", "power"], ["water", 10], ["animals", 6, "the whales", "whales"]], ["mosquitoes", "junk mail", "flat tires"]],
  ["Name something you might find under a couch cushion.", [["coins", 40, "change", "money", "loose change"], ["crumbs", 22, "food"], ["the remote", 16, "remote", "remote control"], ["a pen", 8, "pen", "pencil"], ["a toy", 7, "toys"], ["a hair clip", 5, "hair tie"]], ["a bicycle", "a swimming pool", "a refrigerator"]],
  ["Name a reason a baby cries.", [["hungry", 42, "wants a bottle", "hunger"], ["wet diaper", 26, "diaper", "needs changing"], ["tired", 14, "sleepy"], ["teething", 8, "teeth"], ["wants to be held", 6, "wants mom", "lonely"]], ["lost a job", "late for a meeting", "bad haircut"]],
  ["Name something you do with your hands when you are nervous.", [["bite nails", 40, "chew nails", "bite my nails"], ["wring them", 18, "rub them"], ["fidget", 15, "play with a ring"], ["tap fingers", 13, "tap", "drum fingers"], ["crack knuckles", 10, "knuckles"]], ["milk a cow", "paint a fence", "fly a plane"]],
  ["Name something you would hear at a baseball game.", [["cheering", 32, "fans", "crowd", "yelling"], ["the umpire", 20, "umpire", "strike three"], ["the anthem", 17, "national anthem"], ["crack of the bat", 15, "bat"], ["vendors", 9, "peanuts", "hot dogs"], ["the organ", 5, "organ", "music"]], ["a lullaby", "a fire drill", "a cow mooing"]],
  ["Name something people do at a wedding.", [["dance", 34, "dancing"], ["cry", 22, "crying"], ["eat cake", 17, "cake", "eat"], ["throw rice", 12, "rice"], ["take pictures", 8, "photos", "pictures"], ["toast", 5, "make a toast", "drink"]], ["mow the lawn", "do homework", "change a tire"]],
  ["Name something that needs batteries.", [["flashlight", 34], ["remote control", 24, "remote"], ["toys", 16, "toy"], ["smoke alarm", 10, "smoke detector"], ["clock", 9], ["radio", 5]], ["a spoon", "a blanket", "a candle"]],
  ["Name a place where you have to be quiet.", [["library", 48], ["church", 22], ["movie theater", 12, "movies", "theater"], ["hospital", 9], ["classroom", 6, "school"]], ["football game", "rock concert", "playground"]],
  ["Name something a dog likes to chase.", [["cat", 32, "cats"], ["ball", 26, "balls"], ["squirrel", 18, "squirrels"], ["its tail", 13, "tail", "his tail"], ["cars", 8, "car"]], ["a homework page", "a cloud", "a statue"]],
  ["Name something people forget when they travel.", [["toothbrush", 36], ["phone charger", 24, "charger"], ["underwear", 14], ["medicine", 11, "pills"], ["passport", 9, "ticket"], ["socks", 4]], ["the ocean", "their hometown", "the moon"]],
  ["Name something you would find at a county fair.", [["rides", 32, "ferris wheel", "carousel"], ["cotton candy", 22, "funnel cake", "food"], ["farm animals", 18, "animals", "pigs"], ["games", 14, "prizes"], ["pie contest", 8, "pies", "pie"]], ["a submarine", "a courtroom", "an iceberg"]],
  ["Name a word people use to say hello.", [["hi", 36], ["hey", 24], ["howdy", 14], ["good morning", 11, "morning"], ["what's up", 8, "sup"], ["aloha", 5]], ["goodbye", "farewell", "never mind"]],
  ["Name something in a doctor's office.", [["stethoscope", 28], ["magazines", 20, "magazine"], ["exam table", 18, "table"], ["scale", 15], ["needles", 11, "shots", "needle"], ["nurse", 6, "nurses"]], ["a trampoline", "a popcorn machine", "a canoe"]],
  ["Name something kids take to school.", [["backpack", 34, "book bag"], ["lunch", 24, "lunch box"], ["books", 16, "book"], ["pencils", 13, "pencil", "pens"], ["homework", 9]], ["a couch", "a lawn mower", "a pony"]],
  ["Name something with a zipper.", [["pants", 32, "jeans"], ["jacket", 26, "coat"], ["purse", 14, "bag"], ["tent", 10], ["suitcase", 9, "luggage"], ["boots", 6]], ["a pumpkin", "a teacup", "a bicycle tire"]],
  ["Name a pie flavor.", [["apple", 38], ["pumpkin", 22], ["cherry", 15], ["pecan", 10], ["lemon", 7, "lemon meringue"], ["blueberry", 5]], ["onion", "ketchup", "tuna fish"]],
  ["Name something that keeps people awake at night.", [["noise", 28, "noisy neighbors"], ["worry", 24, "stress", "worrying"], ["snoring", 18, "a snoring husband"], ["coffee", 14, "caffeine"], ["a baby", 9, "baby", "kids"], ["pets", 4, "dog barking"]], ["warm milk", "a soft pillow", "counting sheep"]],
  ["Name something you find in a toolbox.", [["hammer", 40], ["screwdriver", 26], ["nails", 13, "nail", "screws"], ["wrench", 10], ["tape measure", 7, "measuring tape"]], ["a sandwich", "a teddy bear", "lipstick"]],
  ["Name a chore nobody likes.", [["washing dishes", 28, "dishes", "doing dishes"], ["cleaning the toilet", 24, "toilet", "bathroom"], ["laundry", 18, "folding clothes"], ["taking out trash", 13, "trash", "garbage"], ["ironing", 9], ["dusting", 6]], ["eating dessert", "going on vacation", "petting the cat"]],
  ["Name something people lie about.", [["their age", 38, "age"], ["their weight", 26, "weight"], ["money", 14, "income"], ["being sick", 11, "sick"], ["where they were", 7]], ["the color of the sky", "the day of the week", "the time zone"]],
  ["Name something that squeaks.", [["mouse", 34, "mice"], ["door", 26, "hinge", "gate"], ["shoes", 14, "sneakers"], ["dog toy", 12, "toy"], ["wheel", 9, "brakes"]], ["a pillow", "a feather", "a slice of bread"]],
  ["Name a topping on an ice cream sundae.", [["hot fudge", 32, "fudge", "chocolate syrup"], ["whipped cream", 22], ["cherry", 18, "cherries"], ["nuts", 13, "peanuts"], ["sprinkles", 9], ["caramel", 4]], ["mustard", "pickles", "gravy"]],
  ["Name something you share with your neighbors.", [["a fence", 28, "fence"], ["tools", 24, "lawn mower"], ["food", 18, "sugar", "cookies"], ["a driveway", 13, "driveway"], ["gossip", 12, "news"]], ["a toothbrush", "a bank account", "socks"]],
  ["Name something that gets passed around the table at dinner.", [["salt", 32, "pepper", "salt and pepper"], ["bread", 22, "rolls"], ["potatoes", 17, "mashed potatoes"], ["butter", 13], ["gravy", 9], ["salad", 5]], ["the television", "a goldfish", "the front door"]],
  ["Name a good hiding place for hide and seek.", [["closet", 36, "in the closet"], ["under the bed", 30, "bed"], ["behind a tree", 14, "tree"], ["behind curtains", 11, "curtains"], ["in the shower", 6, "shower", "bathtub"]], ["on the stage", "in a fishbowl", "in an envelope"]],
  ["Name something a cowboy has.", [["horse", 36], ["hat", 26, "cowboy hat"], ["boots", 16], ["rope", 11, "lasso"], ["saddle", 6], ["spurs", 4]], ["a surfboard", "a snorkel", "a tutu"]],
  ["Name something you see in the sky during the day.", [["the sun", 34, "sun"], ["clouds", 26, "cloud"], ["birds", 18, "bird"], ["airplanes", 14, "plane", "airplane"], ["kites", 5, "kite"]], ["a whale", "a mailbox", "a staircase"]],
  ["Name something people do to relax.", [["take a bath", 26, "bath", "hot bath"], ["listen to music", 24, "music"], ["watch television", 18, "tv", "watch tv"], ["pray or meditate", 13, "pray", "meditate", "yoga"], ["take a walk", 10, "walk"], ["fish", 5, "go fishing", "fishing"]], ["file taxes", "move furniture", "run from a bear"]],
  ["Name something you stand in front of.", [["mirror", 36, "a mirror"], ["a crowd", 20, "crowd", "audience", "class"], ["the stove", 16, "stove"], ["a door", 13, "door"], ["a camera", 11, "camera"]], ["your own back", "last week", "a memory"]],
  ["Name a reason a dog barks.", [["a stranger", 34, "stranger", "someone at the door", "the doorbell"], ["another dog", 20, "other dogs"], ["hungry", 16, "food"], ["wants out", 14, "needs to go out"], ["a squirrel", 10, "squirrel", "a cat"]], ["bad grades", "a math test", "a parking ticket"]],
  ["Name something that is sticky.", [["glue", 32], ["honey", 24], ["tape", 16], ["gum", 13, "chewing gum"], ["syrup", 9, "maple syrup"], ["candy", 4]], ["sand", "a marble", "ice water"]],
  ["Name something people order with coffee.", [["donut", 36, "doughnut", "donuts"], ["cream", 20, "milk"], ["sugar", 15], ["muffin", 13], ["a bagel", 11, "bagel"]], ["a steak knife", "a taco shell", "pickle juice"]],
  ["Name a farm chore.", [["milking cows", 34, "milk the cows", "milking"], ["feeding animals", 26, "feed the animals", "feed the chickens"], ["gathering eggs", 16, "collect eggs", "eggs"], ["cleaning stalls", 12, "shovel manure"], ["baling hay", 9, "hay"]], ["walking the runway", "selling shoes", "sorting mail"]],
  ["Name something you would take on a desert island.", [["water", 34], ["food", 22], ["a knife", 15, "knife"], ["matches", 12, "a lighter", "fire"], ["a boat", 10, "boat"], ["a book", 5, "book"]], ["a snow blower", "a parking pass", "an umbrella stand"]],
  ["Name something people put on their walls.", [["pictures", 42, "photos", "paintings", "art"], ["paint", 20], ["clock", 14], ["wallpaper", 11], ["mirror", 9, "mirrors"]], ["soup", "a swimming pool", "gravel"]],
  ["Name an animal with a good nose or a long one.", [["elephant", 36, "elephants"], ["dog", 30, "bloodhound"], ["anteater", 16], ["pig", 9], ["bear", 6]], ["goldfish", "butterfly", "snail"]],
  ["Name something you do when the power goes out.", [["light candles", 38, "candles"], ["get a flashlight", 26, "flashlight"], ["go to bed", 13, "sleep"], ["call the electric company", 11, "call the power company"], ["tell stories", 8, "play games"]], ["vacuum the rug", "use the microwave", "watch a movie marathon"]],
  ["Name something that comes in pairs.", [["shoes", 36], ["socks", 26], ["gloves", 12, "mittens"], ["twins", 11], ["earrings", 9], ["eyes", 4]], ["the sun", "a nose", "a belly button"]],
  ["Name a sign you are getting older.", [["gray hair", 40, "grey hair"], ["wrinkles", 22], ["aches and pains", 15, "sore back", "aches"], ["forgetting things", 11, "forgetful", "bad memory"], ["going to bed early", 8, "early bedtime"]], ["new baby teeth", "learning to crawl", "a bigger crib"]],
  ["Name something on a teacher's desk.", [["papers", 28, "homework", "tests"], ["an apple", 26, "apple"], ["pens", 18, "red pen", "pencils"], ["computer", 14, "laptop"], ["stapler", 8]], ["a campfire", "a live chicken", "a surfboard"]],
  ["Name a kind of soup.", [["chicken noodle", 42, "chicken"], ["tomato", 24], ["vegetable", 14], ["clam chowder", 9, "chowder"], ["split pea", 6, "pea"]], ["peanut butter", "chocolate chip", "cotton candy"]],
  ["Name something a magician uses.", [["a hat", 30, "hat", "top hat"], ["a wand", 26, "wand", "magic wand"], ["cards", 18, "card"], ["a rabbit", 15, "rabbit"], ["an assistant", 7, "assistant"]], ["a lawn chair", "a tax form", "a snow plow"]],
  ["Name something you hear in the country but not in the city.", [["crickets", 30, "cricket"], ["roosters", 24, "rooster"], ["cows", 19, "cow", "mooing"], ["coyotes", 12, "coyote"], ["tractors", 9, "tractor"]], ["taxi horns", "the subway", "street sweepers"]],
  ["Name something people buy used.", [["cars", 44, "car"], ["clothes", 18], ["books", 14, "book"], ["furniture", 13], ["a house", 6, "house", "houses"]], ["chewing gum", "toothpaste", "paper plates"]]
);
// Spelling words: 20 more for each round. No word has a different American and British spelling.
[[
    ["apple", "A round fruit that is red, green or yellow.", "She packed an apple in her bag."],
    ["table", "A piece of furniture with a flat top and legs.", "Dinner is on the table."],
    ["water", "The clear liquid that falls as rain.", "The horse drank the water."],
    ["tiger", "A big wild cat with stripes.", "The tiger slept in the shade."],
    ["paper", "Thin sheets that you write on.", "He folded the paper into a boat."],
    ["green", "The color of grass.", "Ireland has many green fields."],
    ["sister", "A girl who has the same parents as you.", "My sister plays the harp."],
    ["butter", "A yellow spread made from cream.", "She put butter on her toast."],
    ["candle", "A stick of wax that burns to give light.", "We lit a candle at the window."],
    ["jacket", "A short coat.", "Zip up your jacket."],
    ["market", "A place where people buy and sell things.", "They sell fish at the market."],
    ["turtle", "A slow animal with a hard shell.", "The turtle crossed the road."],
    ["pocket", "A small bag sewn into clothes.", "The coin is in my pocket."],
    ["silver", "A shiny gray metal.", "The cup was made of silver."],
    ["spider", "A small creature with eight legs that spins a web.", "A spider made a web by the door."],
    ["potato", "A vegetable that grows under the ground and is good mashed.", "He ate a baked potato."],
    ["dinner", "The main meal of the day.", "We had stew for dinner."],
    ["bridge", "Something built to cross over a river or road.", "The bridge crosses the river."],
    ["planet", "A large round body that circles a star.", "Earth is a planet."],
    ["forest", "A large area full of trees.", "Deer live in the forest."]
  ], [
    ["enough", "As much as you need.", "There was enough cake for everyone."],
    ["language", "The words that people use to speak and write.", "Irish is a very old language."],
    ["picture", "A drawing, painting or photograph.", "He hung the picture on the wall."],
    ["question", "Something you ask.", "She asked a good question."],
    ["minute", "Sixty seconds.", "Wait just one minute."],
    ["thought", "An idea in your mind.", "A happy thought made him smile."],
    ["through", "In one side and out the other.", "The train went through the tunnel."],
    ["country", "A nation, or land away from the city.", "They live in the country."],
    ["special", "Not ordinary; better or different.", "Today is a special day."],
    ["birthday", "The day each year when you were born.", "Her birthday is in June."],
    ["sandwich", "Food placed between two slices of bread.", "He made a cheese sandwich."],
    ["treasure", "Gold, jewels or other precious things.", "The pirates buried their treasure."],
    ["daughter", "A person's female child.", "Their daughter sings in the choir."],
    ["exercise", "Activity that keeps your body fit.", "Walking is good exercise."],
    ["January", "The first month of the year.", "January is often cold."],
    ["squirrel", "A small animal with a bushy tail that eats nuts.", "A squirrel ran up the oak tree."],
    ["dangerous", "Likely to cause harm.", "The cliff path is dangerous in the wind."],
    ["elephant", "A very large animal with a trunk.", "The elephant sprayed water on its back."],
    ["treatment", "Medical care.", "The treatment made her feel better."],
    ["adventure", "An exciting experience.", "Their trip was a great adventure."]
  ], [
    ["lightning", "A flash of electricity in the sky.", "The lightning lit up the bay."],
    ["cemetery", "A place where people are buried.", "The old cemetery is beside the church."],
    ["business", "The work of buying and selling, or a company.", "Her business sells wool sweaters."],
    ["committee", "A group chosen to do a certain job.", "The committee planned the festival."],
    ["exhausted", "Very, very tired.", "He was exhausted after the race."],
    ["immediately", "Right now, without waiting.", "Please come home immediately."],
    ["professor", "A teacher at a college.", "The professor spoke about old castles."],
    ["recommend", "To say that something is good and worth trying.", "I recommend the apple tart."],
    ["sincerely", "In an honest and true way.", "She sincerely thanked her teacher."],
    ["stomach", "The part of the body where food goes first.", "My stomach rumbled before lunch."],
    ["tomorrow", "The day after today.", "We leave tomorrow morning."],
    ["twelfth", "Number 12 in order.", "He finished twelfth in the race."],
    ["unusual", "Not common; strange.", "It is unusual to see snow in May."],
    ["variety", "Many different kinds.", "The shop sells a variety of teas."],
    ["muscle", "The part of the body that makes it move.", "He pulled a muscle in his leg."],
    ["schedule", "A plan of when things will happen.", "The bus schedule is on the wall."],
    ["argument", "A talk between people who disagree, or a quarrel.", "They had an argument about the map."],
    ["interrupt", "To break in while someone is talking.", "Please do not interrupt the speaker."],
    ["medicine", "Something you take to get well.", "Take your medicine after supper."],
    ["orchestra", "A large group of people who play music together.", "The orchestra played a waltz."]
  ], [
    ["mischievous", "Playful in a naughty way.", "The mischievous goat ate the washing."],
    ["reminiscent", "Making you think of something from the past.", "The smell was reminiscent of her grandmother's kitchen."],
    ["unanimous", "Agreed on by everyone.", "The vote was unanimous."],
    ["pronunciation", "The way a word is said.", "His pronunciation of Irish names is perfect."],
    ["reservoir", "A lake where water is stored.", "The reservoir was low after the dry summer."],
    ["picturesque", "Pretty, like a picture.", "We stopped in a picturesque village."],
    ["catastrophe", "A sudden, terrible disaster.", "The flood was a catastrophe for the farmers."],
    ["Caribbean", "The sea south of Florida, with many islands.", "They took a cruise in the Caribbean."],
    ["bouquet", "A bunch of flowers.", "The bride threw her bouquet."],
    ["parallel", "Side by side and never meeting.", "The road runs parallel to the river."],
    ["nauseous", "Feeling sick to your stomach.", "The rough sea made him nauseous."],
    ["lieutenant", "An officer in the army or navy.", "The lieutenant saluted the captain."],
    ["itinerary", "A plan for a trip.", "Our itinerary includes three castles."],
    ["fluorine", "A pale yellow gas, and the element with the symbol F.", "Toothpaste often has a form of fluorine in it."],
    ["exhilarating", "Very exciting and full of joy.", "The boat ride was exhilarating."],
    ["denouement", "The end of a story, when everything is explained.", "The play had a surprising denouement."],
    ["cantaloupe", "A round melon with orange flesh.", "We ate slices of cantaloupe.", "cantaloup"],
    ["archaeology", "The study of the past by digging up old things.", "She studied archaeology in Dublin.", "archeology"],
    ["asthma", "An illness that makes it hard to breathe.", "He carries an inhaler for his asthma."],
    ["hemisphere", "Half of a globe.", "Ireland is in the northern hemisphere."]
  ], [
    ["chihuahua", "A very tiny dog, named for a state in Mexico.", "The chihuahua barked at the postman."],
    ["ptarmigan", "A bird of cold lands that turns white in winter.", "The ptarmigan hid in the snow."],
    ["quay", "A place beside the water where ships load. It is said like the word key.", "The boat tied up at the quay."],
    ["abseil", "To go down a cliff on a rope.", "They will abseil down the sea cliff."],
    ["soliloquy", "A speech an actor makes alone on the stage.", "The prince gave a long soliloquy."],
    ["chrysalis", "The hard case a caterpillar changes inside.", "A butterfly came out of the chrysalis."],
    ["rendezvous", "A planned meeting at a certain place.", "They had a secret rendezvous by the harbor."],
    ["eucalyptus", "A tree from Australia whose leaves koalas eat.", "The room smelled of eucalyptus."],
    ["hieroglyphics", "The picture writing of ancient Egypt.", "The walls were covered in hieroglyphics."],
    ["sarsaparilla", "A plant, and a sweet drink once flavored with it.", "The cowboy ordered a sarsaparilla."],
    ["whiskey", "A strong drink first made in Ireland and Scotland. From the Irish for water of life.", "They make whiskey in Cork.", "whisky"],
    ["brogue", "A strong Irish accent, or a heavy shoe. From the Irish word for shoe.", "He spoke with a soft Kerry brogue."],
    ["ceilidh", "A party with Irish or Scottish music and dancing. It is said like kay-lee.", "We danced all night at the ceilidh.", "ceili"],
    ["colcannon", "An Irish dish of mashed potatoes with cabbage or kale.", "Gran made colcannon for Halloween."],
    ["hooligan", "A noisy, rough troublemaker. It may come from an Irish family name.", "The hooligan broke a window."],
    ["bodhran", "A flat Irish drum played with a small stick. It is said like bow-rawn.", "She beat the bodhran in time with the fiddle."],
    ["vicissitude", "A change of fortune, good or bad.", "He met every vicissitude with a smile."],
    ["antediluvian", "Very old; from before the great flood.", "His antediluvian car still runs."],
    ["eleemosynary", "Having to do with charity.", "The school began as an eleemosynary project."],
    ["logorrhea", "Too much talking.", "The speaker suffered from logorrhea.", "logorrhoea"]
  ]
].forEach(function (t, i) { t.forEach(function (w) { BEE[i].push(w); }); });
// Highland Suitcases: 8 more people, 10 more secrets of each size, and 10 more of your own.
HIGHLANDERS.push(
  ["Lachlan", "man", "the Isle of Mull", "a ferry captain"], ["Gregor", "man", "Dumfries", "a bookshop owner"], ["Finlay", "man", "Ullapool", "a boat builder"], ["Murdo", "man", "the Isle of Lewis", "a tweed weaver"],
  ["Iona", "woman", "Pitlochry", "a theater director"], ["Skye", "woman", "Aviemore", "a ski teacher"], ["Mairi", "woman", "the Isle of Barra", "a fiddle player"], ["Rhona", "woman", "Falkirk", "a canal boat guide"]
);
[["small", [
  ["I wave at every train that goes by.", 1, "outdoors"], ["I alphabetize my spices.", 1, "tidy"], ["I read the last page of a book first.", -1, "late"],
  ["I have a different teacup for every day of the week.", 0, "tidy"], ["I say good morning to every dog I meet.", 1, "pets"], ["I put vinegar on my ice cream.", -2, "food"],
  ["I tap my feet whenever I sit down.", -1, "noise"], ["I find a penny on the ground almost every day.", 1, "money"], ["I take forty photos of every sunset.", -1, "phone"], ["I always bring an umbrella, even indoors.", 0, "outdoors"]]],
 ["medium", [
  ["I knit sweaters for penguins at the zoo.", 2, "pets"], ["I have forty-two unpaid library fines.", -2, "money"], ["I grow all my own vegetables.", 2, "food"],
  ["I practice the trombone in the stairwell.", -2, "noise"], ["I iron my shoelaces.", 1, "tidy"], ["My clocks are all set to different times.", -2, "late"],
  ["I have eleven thousand unread messages.", -2, "phone"], ["I sleep in a hammock in the garden all summer.", 1, "outdoors"], ["I taste everyone's dinner before I eat my own.", -1, "food"], ["I leave a trail of odd socks wherever I go.", -2, "tidy"]]],
 ["large", [
  ["I once walked out of my own surprise party because it was noisy.", -1, "noise"], ["I turned my living room into a model railway.", -2, "tidy"], ["I raise guide dog puppies.", 2, "pets"],
  ["I won a year's supply of turnips, and I'm still eating them.", -1, "food"], ["I paddled a kayak all the way around Scotland.", 2, "outdoors"], ["I bought the same coat nine times because it was on sale.", -2, "money"],
  ["I missed my best friend's wedding because I went to the wrong island.", -3, "late"], ["I put my phone in a drawer every weekend, and I never miss it.", 2, "phone"], ["I have a pet goat who eats the mail.", -1, "pets"], ["I paid for my whole street to have a summer party.", 1, "money"]]],
 ["mine", [
  ["I laugh at my own jokes before I finish them.", 0], ["I can name every bird by its song.", 1], ["I've never finished a jigsaw puzzle.", -1], ["I eat breakfast for dinner twice a week.", 0], ["I always cheat at board games.", -2],
  ["I leave kind notes for strangers in library books.", 2], ["I'm afraid of the vacuum cleaner.", -1], ["I water plants that turned out to be plastic.", 0], ["I know all the words to every song on the radio.", 1], ["I have never once closed a cupboard door.", -2]]]
].forEach(function (x) { x[1].forEach(function (c) { SUITCASES[x[0]].push(c); }); });
HIGHLAND_DATES.push(["a ride on the steam train from Fort William to Mallaig", 3200], ["a whale watching trip from the Isle of Mull", 3600], ["a night at a castle hotel near Inverness", 4500], ["an evening of fiddle music in Edinburgh", 2700]);
// Things to price
SMALL.push(
  ["a cucumber", 0.89], ["a bunch of celery", 2.09], ["a bag of potatoes, 5 pounds", 4.19], ["a bag of onions, 3 pounds", 3.19], ["a lemon", 0.75], ["an avocado", 1.25],
  ["a tub of yogurt", 4.89], ["a block of cream cheese", 2.59], ["a pound of bacon", 7.49], ["a pound of ground beef", 6.29], ["a whole roasted chicken", 7.99], ["a pack of hot dogs", 4.39],
  ["a pack of hot dog buns", 2.69], ["a jar of pickles", 3.89], ["a jar of salsa", 3.59], ["a bag of tortilla chips", 3.99], ["a box of pancake mix", 3.29], ["a can of green beans", 1.09],
  ["a can of chicken noodle soup", 1.89], ["a box of instant oatmeal", 3.69], ["a bottle of olive oil", 9.79], ["a bottle of vinegar", 2.39], ["a container of salt", 1.19], ["a jar of cinnamon", 2.89],
  ["a bag of frozen peas", 1.69], ["a box of frozen waffles", 3.09], ["a pack of chewing gum", 1.59], ["a candy bar", 1.79], ["a 12-pack of soda", 8.49], ["a bag of ice", 2.99],
  ["a stick of deodorant", 5.29], ["a bottle of hand soap", 2.49], ["a box of sandwich bags", 3.19], ["a roll of aluminum foil", 4.59], ["a pack of sponges", 3.39], ["a birthday card", 4.99]
);
PRIZES.push(
  ["a cedar chest", 420], ["an electric keyboard for beginners", 130], ["a telescope", 350], ["a set of luggage", 290], ["a chest freezer", 360], ["a grandfather clock", 1900], ["a porch swing", 340], ["a wooden playground set", 1500],
  ["a snow blower", 870], ["a pressure washer", 250], ["a ukulele", 90], ["a pop-up camper trailer", 9800], ["a diamond necklace", 2800], ["an espresso machine", 620], ["a down comforter", 200], ["a drum set", 780],
  ["a paddle board", 400], ["a standing desk", 330], ["a garden shed", 1350], ["a record player", 220], ["a smart watch", 270], ["a massage chair", 2300], ["a rowing machine", 890], ["a set of golf clubs", 730]
);
CARS.push(["a new station wagon", 35700], ["a new seven-seat SUV", 44900], ["a new electric sedan", 40800], ["a new hybrid pickup truck", 29600], ["a new small hatchback", 21900]);
TRIPS.push(["a trip for two to Nashville with concert tickets", 3300], ["a trip for two to London", 7100], ["a dude ranch week for two in Montana", 5600], ["a trip for two to Scotland", 7000], ["a fall leaf tour for two in Vermont", 3900], ["a trip for two to Costa Rica", 4700]);
RIVALS.push("Walter", "Yuki", "Gloria", "Amir", "Becky", "Felix", "Ingrid", "Terrence");
TEAMS.push("Team Firefly", "Team Cactus", "Team Snowdrift", "Team Lucky Penny");
BEE_SPELLERS.push("Cathal", "Sinead", "Fergus", "Grainne", "Brendan", "Maeve");
