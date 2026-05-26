const { generateWrapped } = require("../src/generator/manualGenerateWrapped");

const firstUser = generateWrapped("user-001");
const secondUser = generateWrapped("user-002");

console.log("User 1 cards:", firstUser.cards.length);
console.log(firstUser.cards.map(card => card.type));

console.log("--------------------------------");

console.log("User 2 cards:", secondUser.cards.length);
console.log(secondUser.cards.map(card => card.type));

console.log("--------------------------------");

console.log("User 1 Club DNA:");
console.log(firstUser.cards[3]);

console.log("--------------------------------");

console.log("User 2 Club DNA:");
console.log(secondUser.cards[3]);
