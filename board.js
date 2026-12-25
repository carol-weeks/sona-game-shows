// SPDX-License-Identifier: AGPL-3.0-or-later
// Sona Game Shows: clues for Sona Brain Board. Each category has 5 clues, easiest first.
// A clue is [clue, answer, other accepted answers...]. Written for this app.
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
"use strict";
var BOARD = [
  ["Planets", [
    ["This planet is the one we live on.", "Earth"],
    ["It is known as the Red Planet.", "Mars"],
    ["The largest planet in our solar system.", "Jupiter"],
    ["This planet is famous for its bright, wide rings.", "Saturn"],
    ["The planet closest to the Sun.", "Mercury"]]],
  ["Animal Babies", [
    ["A baby dog.", "puppy", "pup"],
    ["A baby cat.", "kitten", "kitty"],
    ["A baby cow.", "calf"],
    ["A baby kangaroo.", "joey"],
    ["A baby swan.", "cygnet"]]],
  ["U.S. Presidents", [
    ["The first President of the United States.", "George Washington", "washington"],
    ["This president gave the Gettysburg Address.", "Abraham Lincoln", "lincoln", "abe lincoln"],
    ["The third president, he wrote most of the Declaration of Independence.", "Thomas Jefferson", "jefferson"],
    ["The teddy bear is named after this president.", "Theodore Roosevelt", "teddy roosevelt", "roosevelt"],
    ["This president gave radio talks called fireside chats and led the country in World War Two.", "Franklin D. Roosevelt", "franklin roosevelt", "fdr", "roosevelt", "franklin delano roosevelt"]]],
  ["Colors", [
    ["Stop signs in the United States are this color.", "red"],
    ["Mix blue and yellow to get this color.", "green"],
    ["Mix red and yellow to get this color.", "orange"],
    ["Mix red and blue to get this color.", "purple", "violet"],
    ["Mix black and white to get this color.", "gray", "grey"]]],
  ["Fruits", [
    ["Monkeys are famous for eating this long yellow fruit.", "banana"],
    ["Eat one a day to keep the doctor away, says the old saying.", "apple"],
    ["This round citrus fruit has the same name as its color.", "orange"],
    ["This tropical fruit has a spiky skin and a crown of leaves.", "pineapple"],
    ["When this fruit is dried, it becomes a prune.", "plum"]]],
  ["Music Makers", [
    ["This instrument has 88 black and white keys.", "piano"],
    ["You strum the six strings of this instrument.", "guitar"],
    ["You play this instrument with a bow and tuck it under your chin.", "violin", "fiddle"],
    ["This large brass instrument has a slide you push in and out.", "trombone"],
    ["This black woodwind uses a single reed and is often played in jazz and marching bands.", "clarinet"]]],
  ["The Human Body", [
    ["You see with these.", "eyes", "eye"],
    ["This organ pumps blood through your body.", "heart"],
    ["The largest organ of the body, it covers you from head to toe.", "skin"],
    ["These two organs in your chest help you breathe.", "lungs", "lung"],
    ["The longest bone in your body, it is in your thigh.", "femur", "thigh bone", "thighbone"]]],
  ["Countries", [
    ["The country where you can visit the Eiffel Tower.", "France"],
    ["This country is shaped like a boot.", "Italy"],
    ["The Great Wall was built in this country.", "China"],
    ["The largest country in the world by land area.", "Russia"],
    ["The country where you can visit Machu Picchu.", "Peru"]]],
  ["U.S. States", [
    ["The Sunshine State.", "Florida"],
    ["This state is made of islands in the Pacific Ocean.", "Hawaii"],
    ["The Lone Star State.", "Texas"],
    ["The largest state by area.", "Alaska"],
    ["The smallest state by area.", "Rhode Island"]]],
  ["World Capitals", [
    ["The capital of England.", "London"],
    ["The capital of Japan.", "Tokyo"],
    ["The capital of Egypt.", "Cairo"],
    ["The capital of Canada.", "Ottawa"],
    ["The capital of Australia.", "Canberra"]]],
  ["In the Kitchen", [
    ["This appliance keeps food cold.", "refrigerator", "fridge"],
    ["You flip pancakes with this flat tool.", "spatula", "turner"],
    ["You boil water for tea in this; some kinds whistle.", "kettle", "teakettle", "tea kettle"],
    ["You beat eggs or cream by hand with this wire tool.", "whisk"],
    ["A bowl with holes that you use to drain pasta.", "colander", "strainer"]]],
  ["Weather", [
    ["Frozen water that falls from the sky as white flakes.", "snow"],
    ["A colorful arc in the sky after the rain.", "rainbow"],
    ["You see this flash before you hear the thunder.", "lightning"],
    ["A spinning funnel cloud that touches the ground.", "tornado", "twister"],
    ["A scientist who studies and forecasts the weather.", "meteorologist", "weatherman", "weather forecaster"]]],
  ["Sports", [
    ["In this sport, you shoot a ball through a hoop.", "basketball"],
    ["You score a touchdown in this sport.", "football", "american football"],
    ["In this sport, a score of love means zero.", "tennis"],
    ["You can make a hole in one in this sport.", "golf"],
    ["This racket sport uses a feathered shuttlecock.", "badminton"]]],
  ["Inventors", [
    ["He is famous for making a long-lasting light bulb.", "Thomas Edison", "edison"],
    ["He is credited with inventing the telephone.", "Alexander Graham Bell", "bell", "graham bell"],
    ["These brothers made the first powered airplane flight in 1903.", "the Wright brothers", "wright brothers", "wrights", "wright"],
    ["He flew a kite in a storm to learn about electricity.", "Benjamin Franklin", "franklin", "ben franklin"],
    ["In the 1400s, he printed books with movable type.", "Johannes Gutenberg", "gutenberg"]]],
  ["Shapes", [
    ["A shape with three sides.", "triangle"],
    ["A shape with four equal sides and four square corners.", "square"],
    ["A shape with six sides, like a honeycomb cell.", "hexagon"],
    ["A shape with eight sides, like a stop sign.", "octagon"],
    ["A shape with five sides, and the name of a famous U.S. military building.", "pentagon"]]],
  ["Ocean Life", [
    ["A sea animal shaped like a star.", "starfish", "sea star"],
    ["This sea animal has eight arms.", "octopus"],
    ["The great white is one kind of this fish with rows of sharp teeth.", "shark"],
    ["The largest animal that has ever lived.", "blue whale", "whale"],
    ["In this little fish, shaped like a tiny horse, the father carries the babies.", "seahorse", "sea horse"]]],
  ["Holidays", [
    ["Kids go trick-or-treating on this holiday.", "Halloween"],
    ["A holiday on February 14 with hearts and cards.", "Valentine's Day", "valentines day", "valentines", "valentine's", "saint valentine's day"],
    ["Americans celebrate this holiday in late November, often with turkey.", "Thanksgiving"],
    ["Americans celebrate this holiday with fireworks every July.", "the Fourth of July", "fourth of july", "independence day", "july fourth", "4th of july", "july 4th"],
    ["The Jewish festival of lights, which lasts eight nights.", "Hanukkah", "chanukah", "hanukah"]]],
  ["Space", [
    ["The star at the center of our solar system.", "the Sun", "sun"],
    ["Earth's natural satellite that lights up the night.", "the Moon", "moon"],
    ["The first person to walk on the Moon, in 1969.", "Neil Armstrong", "armstrong"],
    ["The name of our galaxy.", "the Milky Way", "milky way"],
    ["It was called the ninth planet until 2006, when it was renamed a dwarf planet.", "Pluto"]]],
  ["Opposites", [
    ["The opposite of up.", "down"],
    ["The opposite of hot.", "cold"],
    ["The opposite of happy.", "sad", "unhappy"],
    ["The opposite of ancient.", "modern", "new"],
    ["The opposite of generous.", "stingy", "selfish", "greedy", "cheap"]]],
  ["Fairy Tales", [
    ["She lost a glass slipper at the ball.", "Cinderella"],
    ["She ate the porridge of the three bears.", "Goldilocks"],
    ["He traded his cow for magic beans and climbed a beanstalk.", "Jack"],
    ["She let down her long hair from a tower.", "Rapunzel"],
    ["This little man spun straw into gold and wanted the queen to guess his name.", "Rumpelstiltskin"]]],
  ["Numbers", [
    ["6 plus 7.", "13", "thirteen"],
    ["9 times 8.", "72", "seventy two", "seventy-two"],
    ["Half of 150.", "75", "seventy five", "seventy-five"],
    ["The number of degrees in a right angle.", "90", "ninety"],
    ["The square root of 144.", "12", "twelve"]]],
  ["Dinosaurs", [
    ["This huge meat eater, whose name means tyrant lizard king, had tiny arms.", "Tyrannosaurus rex", "t rex", "t-rex", "tyrannosaurus", "trex"],
    ["This plant eater had three horns on its face.", "Triceratops"],
    ["This dinosaur had big plates on its back and spikes on its tail.", "Stegosaurus"],
    ["This flying reptile with leathery wings lived in the time of the dinosaurs.", "pterodactyl", "pterosaur", "pteranodon"],
    ["A scientist who studies fossils, like dinosaur bones.", "paleontologist"]]],
  ["Bugs", [
    ["This insect makes honey.", "bee", "honeybee", "honey bee"],
    ["A caterpillar turns into this.", "butterfly", "moth"],
    ["This beetle lights up on summer nights.", "firefly", "lightning bug"],
    ["The number of legs an insect has.", "six", "6"],
    ["Spiders are not insects. They belong to this group of animals with eight legs.", "arachnids", "arachnid"]]],
  ["Getting Around", [
    ["It has two wheels and pedals.", "bicycle", "bike"],
    ["It runs on rails and pulls many cars.", "train"],
    ["It flies with spinning blades on top.", "helicopter"],
    ["It floats up because of heated air and carries people in a basket.", "hot air balloon", "balloon"],
    ["A ship that can travel under the water.", "submarine", "sub"]]],
  ["Rhyme Time", [
    ["A chubby cat.", "fat cat"],
    ["A large hog.", "big pig"],
    ["A happy father.", "glad dad"],
    ["A rabbit that makes you laugh.", "funny bunny"],
    ["A flower that does not want to work.", "lazy daisy"]]],
  ["Books and Authors", [
    ["He wrote Romeo and Juliet.", "William Shakespeare", "shakespeare"],
    ["He wrote The Adventures of Tom Sawyer.", "Mark Twain", "twain", "samuel clemens"],
    ["He wrote A Christmas Carol.", "Charles Dickens", "dickens"],
    ["She wrote Little Women.", "Louisa May Alcott", "alcott"],
    ["She wrote Pride and Prejudice.", "Jane Austen", "austen"]]],
  ["Bible Stories", [
    ["He built an ark for his family and the animals.", "Noah"],
    ["As a boy, he beat the giant Goliath with a sling and a stone.", "David"],
    ["He led the Israelites out of Egypt.", "Moses"],
    ["He was swallowed by a great fish.", "Jonah"],
    ["This strong man's strength was in his long hair.", "Samson"]]],
  ["Money", [
    ["A coin worth 5 cents.", "nickel"],
    ["A coin worth 10 cents.", "dime"],
    ["A coin worth 25 cents.", "quarter"],
    ["The money used in most countries of Europe.", "euro", "euros"],
    ["The money used in Japan.", "yen"]]]
];
// The Last Clue of each game: [category, clue, answer, three wrong answers, other accepted answers...]
var FINALS = [
  ["Famous Americans", "In 1955, she refused to give up her bus seat in Montgomery, Alabama.", "Rosa Parks", ["Harriet Tubman", "Susan B. Anthony", "Amelia Earhart"], "parks"],
  ["Science", "This gas makes up most of the air we breathe.", "nitrogen", ["oxygen", "carbon dioxide", "helium"]],
  ["Geography", "The longest river in Africa.", "the Nile", ["the Congo", "the Niger", "the Zambezi"], "nile", "nile river"],
  ["Inventions", "Tim Berners-Lee invented it in 1989; its addresses often begin with w w w.", "the World Wide Web", ["e-mail", "the telephone", "the radio"], "world wide web", "the web", "web", "www", "internet", "the internet"],
  ["Animals", "The only mammal that can truly fly.", "the bat", ["the flying squirrel", "the sugar glider", "the colugo"], "bat", "bats"],
  ["History", "The year the Declaration of Independence was signed.", "1776", ["1492", "1812", "1865"]],
  ["Literature", "In a famous novel, this sea captain hunts the white whale Moby Dick.", "Captain Ahab", ["Captain Hook", "Captain Nemo", "Long John Silver"], "ahab"],
  ["Music", "This composer kept writing music after he went deaf, including his Ninth Symphony.", "Ludwig van Beethoven", ["Wolfgang Amadeus Mozart", "Johann Sebastian Bach", "Frederic Chopin"], "beethoven"],
  ["Space", "The hottest planet in our solar system, even hotter than Mercury.", "Venus", ["Mars", "Jupiter", "Saturn"]],
  ["The Human Body", "The number of bones in an adult human body.", "206", ["156", "250", "306"], "two hundred six", "two hundred and six"],
  ["Art", "This Italian painted the Mona Lisa.", "Leonardo da Vinci", ["Michelangelo", "Raphael", "Vincent van Gogh"], "da vinci", "leonardo"],
  ["U.S. Geography", "The only U.S. state that borders just one other state.", "Maine", ["Florida", "Washington", "Vermont"]],
  ["Words", "The only letter of the alphabet that is not in the name of any U.S. state.", "Q", ["J", "X", "Z"], "the letter q", "letter q"],
  ["Food", "The main ingredient in guacamole.", "avocado", ["tomato", "lime", "green pepper"], "avocados"],
  ["Oceans", "The largest ocean on Earth.", "the Pacific Ocean", ["the Atlantic Ocean", "the Indian Ocean", "the Arctic Ocean"], "pacific", "the pacific", "pacific ocean"],
  ["The Bible", "The shortest verse in the King James Bible, John 11:35, tells that Jesus did this.", "wept", ["prayed", "slept", "laughed"], "jesus wept", "cried"]
];
