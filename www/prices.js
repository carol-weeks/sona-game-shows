// SPDX-License-Identifier: AGPL-3.0-or-later
// Sona Game Shows: things to price in Sona Price Party and the Pricing Mini Games.
// The prices are game prices, set close to typical United States store prices around 2026.
// They are not exact prices from any store, and no brand names are used.
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
"use strict";
// Small things from the grocery and drug store: [name, price in dollars]
var SMALL = [
  ["a gallon of milk", 4.29], ["a dozen large eggs", 3.99], ["a loaf of sliced bread", 3.49], ["a box of breakfast cereal", 4.79],
  ["a jar of peanut butter", 3.89], ["a jar of grape jelly", 2.99], ["a pound of butter", 4.99], ["a bag of potato chips", 4.49],
  ["a box of spaghetti", 1.79], ["a jar of pasta sauce", 3.29], ["a can of tomato soup", 1.49], ["a bag of white rice, 2 pounds", 2.89],
  ["a pound of bananas", 0.69], ["a bag of apples, 3 pounds", 5.49], ["a head of lettuce", 2.29], ["a bag of baby carrots", 1.99],
  ["a carton of orange juice", 4.59], ["a box of tea bags", 3.79], ["a bag of ground coffee", 9.99], ["a box of macaroni and cheese", 1.39],
  ["a bottle of ketchup", 3.49], ["a jar of mustard", 2.19], ["a tub of vanilla ice cream", 5.99], ["a frozen pizza", 6.49],
  ["a bag of shredded cheese", 3.69], ["a box of crackers", 3.99], ["a bag of chocolate chip cookies", 4.29], ["a 6-pack of bottled water", 3.49],
  ["a roll of paper towels", 2.49], ["a 4-pack of toilet paper", 4.99], ["a tube of toothpaste", 3.29], ["a toothbrush", 2.99],
  ["a bottle of shampoo", 6.99], ["a bar of soap", 1.29], ["a box of tissues", 2.19], ["a bottle of dish soap", 3.59],
  ["a box of bandages", 4.49], ["a pack of AA batteries, 4 count", 6.99], ["a box of trash bags", 9.49], ["a bottle of laundry detergent", 12.99],
  ["a can of tuna", 1.59], ["a bag of flour, 5 pounds", 3.99], ["a bag of sugar, 4 pounds", 3.79], ["a bottle of maple syrup", 8.99],
  ["a pint of strawberries", 3.99], ["a bag of popcorn kernels", 2.79], ["a jar of honey", 6.49], ["a box of granola bars", 4.69]
];
// Bigger prizes for the bidding row and the showcases: [name, price]
var PRIZES = [
  ["a 55-inch smart TV", 450], ["a stand mixer for baking", 380], ["a pair of noise canceling headphones", 280], ["a mountain bike", 650],
  ["a robot vacuum cleaner", 320], ["a gas grill", 520], ["a set of nonstick cookware, 10 pieces", 170], ["a recliner chair", 690],
  ["a sewing machine", 230], ["a coffee maker with a grinder", 190], ["an air fryer", 110], ["a smart speaker", 99],
  ["a tablet computer", 380], ["a laptop computer", 900], ["a digital piano with 88 keys", 750], ["an acoustic guitar", 260],
  ["a camping tent for 6 people", 240], ["a kayak", 480], ["a treadmill", 1100], ["a queen-size mattress", 950],
  ["a dining table with 4 chairs", 820], ["a washing machine", 850], ["a clothes dryer", 780], ["a refrigerator with an ice maker", 1600],
  ["a dishwasher", 700], ["a microwave oven", 160], ["a blender", 85], ["a cordless drill set", 140],
  ["a riding lawn mower", 2400], ["a pool table", 2100], ["a hot tub for 4 people", 5200], ["a jewelry box with a pearl necklace", 600],
  ["a gold watch", 1250], ["a leather sofa", 1800], ["a video game console", 500], ["a home theater sound bar", 300],
  ["a patio furniture set", 950], ["an electric scooter", 450], ["a pair of binoculars", 180], ["a karaoke machine", 150]
];
// Cars: [name, price]
var CARS = [
  ["a new compact car", 23500], ["a new four-door sedan", 28900], ["a new small SUV", 31800], ["a new pickup truck", 42700],
  ["a new minivan", 39600], ["a new electric hatchback", 33400], ["a new sports coupe", 36900], ["a new hybrid sedan", 30200],
  ["a new off-road jeep-style SUV", 38400], ["a new convertible", 34800]
];
// Trips: [name, price]
var TRIPS = [
  ["a trip for two to Hawaii", 6200], ["a cruise for two in the Caribbean", 4800], ["a trip for two to Paris", 7400],
  ["a ski trip for two to Colorado", 5100], ["a trip for two to New York City with show tickets", 4300], ["a trip for two to Rome", 7900],
  ["a trip for two to a national park lodge", 3600], ["a trip for two to Ireland", 6800], ["a beach trip for two to Mexico", 4500],
  ["a trip for two to Alaska to see the glaciers", 6500]
];
// Names for the other players in every show.
var RIVALS = ["Rosa", "Marcus", "Ellie", "Dev", "Grace", "Tom", "Priya", "Sam", "Lena", "Omar", "Hannah", "Jake", "Mei", "Carlos", "Nora", "Ben"];
var TEAMS = ["Team Sunshine", "Team Thunder", "Team Bluebird", "Team Maple", "Team Rocket Pop", "Team Harbor"];
var CLASSMATES = [
  ["Lily", "loves science and knows every planet"], ["Max", "is a math whiz who counts everything"], ["Zoe", "reads a book a day and spells like a champion"],
  ["Leo", "knows maps, flags and history facts"], ["Ava", "is good at a little bit of everything"]
];
