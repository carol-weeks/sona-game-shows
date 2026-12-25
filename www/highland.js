// SPDX-License-Identifier: AGPL-3.0-or-later
// Sona Game Shows: people and suitcases for Sona Highland Suitcases, set in Scotland.
// Every secret is clean and friendly. A secret is [text, how much it matters, topic].
// "How much it matters" goes from -3 (a big worry) to +2 (a lovely surprise).
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
"use strict";
var HIGHLAND_TOPICS = [
  ["tidy", "a messy home"], ["late", "always running late"], ["noise", "loud habits"], ["money", "careless spending"],
  ["outdoors", "hating the outdoors"], ["pets", "not liking animals"], ["food", "fussy eating"], ["phone", "being glued to a phone"]
];
// People you may meet: [name, kind, from, job]. kind is "man" or "woman".
var HIGHLANDERS = [
  ["Callum", "man", "the Isle of Skye", "a sheep farmer"], ["Fraser", "man", "Glasgow", "a bus driver"], ["Hamish", "man", "Inverness", "a bagpipe teacher"],
  ["Ewan", "man", "Oban", "a fisherman"], ["Alasdair", "man", "St Andrews", "a golf caddie"], ["Rory", "man", "Fort William", "a mountain guide"],
  ["Angus", "man", "Aberdeen", "a lighthouse keeper"], ["Duncan", "man", "Stirling", "a castle tour guide"],
  ["Isla", "woman", "Edinburgh", "a tour guide on the Royal Mile"], ["Eilidh", "woman", "Dundee", "a video game designer"], ["Morag", "woman", "Loch Ness", "a boat captain"],
  ["Kirsty", "woman", "Aberdeen", "a nurse"], ["Fiona", "woman", "Perth", "a shortbread baker"], ["Catriona", "woman", "the Shetland Islands", "a pony breeder"],
  ["Mhairi", "woman", "Glencoe", "a Highland dancer"], ["Ailsa", "woman", "Ayr", "a vet"]
];
var SUITCASES = {
  small: [
    ["I sing in the shower, and only bagpipe tunes.", -1, "noise"],
    ["I have named every sheep on my uncle's farm.", 1, "pets"],
    ["I put tomato sauce on my porridge.", -1, "food"],
    ["I still sleep with my childhood teddy bear, Sir Haggis.", 0, "tidy"],
    ["I talk to my houseplants and tell them good night.", 0, "noise"],
    ["I have never once been on time for a bus.", -2, "late"],
    ["I keep every birthday card I have ever been given.", -1, "tidy"],
    ["I cry at every film, even the funny ones.", 1, "noise"],
    ["I check the weather forecast ten times a day.", -1, "phone"],
    ["I bake shortbread for all my neighbors every Friday.", 2, "food"],
    ["I can't whistle, no matter how hard I try.", 0, "noise"],
    ["I wear my kilt to the supermarket.", 0, "money"],
    ["I have a dog who howls along when I play the fiddle.", 1, "pets"],
    ["I eat my chips with a knife and fork.", 0, "food"],
    ["I go for a swim in the cold sea every New Year's Day.", 1, "outdoors"],
    ["I've never seen a film all the way to the end without falling asleep.", 0, "late"],
    ["I spend my Saturdays feeding the ducks in the park.", 1, "outdoors"],
    ["I laugh like a seagull.", -1, "noise"],
    ["I keep my socks sorted by color.", 1, "tidy"],
    ["I send voice messages that are ten minutes long.", -2, "phone"]
  ],
  medium: [
    ["My kitchen sink has not been empty since last spring.", -2, "tidy"],
    ["I bought a castle-shaped hot tub with my savings.", -2, "money"],
    ["I won't eat anything green. Not even mint ice cream.", -2, "food"],
    ["I've climbed every one of Scotland's highest mountains, the Munros.", 2, "outdoors"],
    ["I play my phone games at the dinner table.", -2, "phone"],
    ["I share my flat with three cats, two hens and a very bossy goose.", 0, "pets"],
    ["I'm allergic to dogs, cats, horses and sheep.", -2, "pets"],
    ["I snore so loudly my neighbors once called for help.", -2, "noise"],
    ["I volunteer at the animal shelter every weekend.", 2, "pets"],
    ["I always arrive an hour early, and I wait outside.", 1, "late"],
    ["I've been saving for ten years for a trip around the world.", 1, "money"],
    ["I keep a spreadsheet of every penny I spend.", 1, "money"],
    ["I've never been camping, and I'm scared of midges.", -2, "outdoors"],
    ["I cook a full Scottish breakfast for anyone who visits.", 2, "food"],
    ["I've missed two flights because I was buying souvenirs.", -2, "late"],
    ["I check my phone in my sleep.", -2, "phone"],
    ["I practice my bagpipes at six in the morning.", -3, "noise"],
    ["I can't throw anything away. I still have my school jotters.", -2, "tidy"],
    ["I spent my birthday money on a rowing boat I can't row.", -1, "money"],
    ["I read a whole book every week instead of watching TV.", 2, "phone"]
  ],
  large: [
    ["I once sold my car to buy a racehorse. The horse was very slow.", -3, "money"],
    ["I live in a lighthouse with no road to it. You have to row there.", -1, "outdoors"],
    ["I have seven rescue dogs, and they all sleep on my bed.", -1, "pets"],
    ["I've been late for my own birthday party three years in a row.", -3, "late"],
    ["My garage is so full that my car lives in the garden.", -3, "tidy"],
    ["I only eat tatties, that's potatoes, at every single meal.", -3, "food"],
    ["I post a photo of every meal I eat, before anyone can take a bite.", -3, "phone"],
    ["I play the drums in a band that practices in my living room.", -3, "noise"],
    ["I gave my savings to build a playground in my village.", 2, "money"],
    ["I want to live on a remote island with no shops and no internet.", -2, "outdoors"],
    ["I've never had a pet, and I never want one.", -3, "pets"],
    ["I once spent a whole night on the phone with a stranger who called the wrong number.", -1, "phone"],
    ["I rescued a family of hedgehogs, and they live in my kitchen.", 0, "pets"],
    ["I keep a canoe in my bathtub.", -2, "tidy"],
    ["I can cook only one dish: beans on toast.", -2, "food"],
    ["I've walked the whole West Highland Way, ninety-six miles, twice.", 2, "outdoors"],
    ["I bought a ticket to the moon. It hasn't been built yet.", -3, "money"],
    ["I set ten alarms every morning, and I still sleep through them.", -3, "late"],
    ["I sing opera when I'm nervous. And I'm always nervous.", -2, "noise"],
    ["I'm a champion at the Highland Games, and I train by tossing tree trunks in my garden.", 1, "outdoors"]
  ],
  // The player's own suitcase, opened at the end: [text, how much it matters]
  mine: [
    ["I've never learned to swim.", -1], ["I fall asleep in the cinema every time.", -1], ["I'm scared of sheep.", -2],
    ["I write poems about my lunch.", 0], ["I've seen every episode of my favorite show eleven times.", -1], ["I hum when I'm happy, and I'm always happy.", 0],
    ["I once got lost in my own street.", -1], ["I've got a collection of three hundred rubber ducks.", -2], ["I talk in my sleep, mostly about cheese.", -1],
    ["I make the best cup of tea in the country.", 1], ["I'm terrible at keeping secrets.", -2], ["I've never baked anything that didn't burn.", -1],
    ["I dance in the kitchen while I cook.", 1], ["I still call my grandma every single day.", 2], ["I cheer so loudly at football that I lose my voice.", -1]
  ]
};
var HIGHLAND_DATES = [
  ["a candlelit dinner at Edinburgh Castle", 3500], ["a boat trip on Loch Ness to look for Nessie", 2800], ["a weekend on the Isle of Skye", 4200],
  ["a picnic at the Glenfinnan Viaduct as the steam train goes by", 3000], ["a ceilidh dance in Glasgow", 2500], ["a round of golf and dinner in St Andrews", 3900]
];
