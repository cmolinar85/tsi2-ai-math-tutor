/* =========================================================
   TSIA2 AI MATH TUTOR
   Question Generation Engine
   ========================================================= */

"use strict";


/* =========================================================
   SETTINGS
   ========================================================= */

const TEST_LENGTH = 20;

const TSIA2_CATEGORIES = {
  QUANTITATIVE: "Quantitative Reasoning",
  ALGEBRA: "Algebraic Reasoning",
  GEOMETRY: "Geometric & Spatial Reasoning",
  STATISTICS: "Probability & Statistics"
};


/* =========================================================
   QUESTION HISTORY

   The browser stores question signatures that the student
   has already seen.

   Later, when we add student accounts and a database,
   this can be moved to permanent account-based storage.
   ========================================================= */

const QUESTION_HISTORY_KEY = "tsi2_seen_questions";

let sessionQuestionHistory = new Set();


function getSavedQuestionHistory() {
  try {
    const history =
      JSON.parse(
        localStorage.getItem(QUESTION_HISTORY_KEY)
      );

    if (Array.isArray(history)) {
      return new Set(history);
    }

    return new Set();

  } catch (error) {
    return new Set();
  }
}


let savedQuestionHistory =
  getSavedQuestionHistory();


function rememberQuestion(signature) {

  sessionQuestionHistory.add(signature);
  savedQuestionHistory.add(signature);

  try {

    localStorage.setItem(
      QUESTION_HISTORY_KEY,
      JSON.stringify(
        Array.from(savedQuestionHistory)
      )
    );

  } catch (error) {

    console.warn(
      "Question history could not be saved."
    );

  }

}


function questionAlreadyUsed(signature) {

  return (
    sessionQuestionHistory.has(signature) ||
    savedQuestionHistory.has(signature)
  );

}


/* =========================================================
   RANDOM HELPERS
   ========================================================= */

function randomInt(min, max) {

  return Math.floor(
    Math.random() * (max - min + 1)
  ) + min;

}


function randomItem(items) {

  return items[
    randomInt(0, items.length - 1)
  ];

}


function shuffle(items) {

  const copy = [...items];

  for (
    let i = copy.length - 1;
    i > 0;
    i--
  ) {

    const j =
      Math.floor(
        Math.random() * (i + 1)
      );

    [
      copy[i],
      copy[j]
    ] = [
      copy[j],
      copy[i]
    ];

  }

  return copy;

}


function roundNumber(
  number,
  places = 2
) {

  const multiplier =
    Math.pow(10, places);

  return (
    Math.round(
      number * multiplier
    ) / multiplier
  );

}


/* =========================================================
   ANSWER CHOICE GENERATOR
   ========================================================= */

function makeNumberChoices(
  correctAnswer,
  variation = 5
) {

  const choices =
    new Set([
      correctAnswer
    ]);

  let attempts = 0;

  while (
    choices.size < 4 &&
    attempts < 100
  ) {

    attempts++;

    let wrongAnswer;

    if (
      Number.isInteger(
        correctAnswer
      )
    ) {

      wrongAnswer =
        correctAnswer +
        randomInt(
          -variation,
          variation
        );

    } else {

      wrongAnswer =
        roundNumber(
          correctAnswer +
          randomInt(
            -variation * 10,
            variation * 10
          ) / 10
        );

    }

    if (
      wrongAnswer !== correctAnswer
    ) {

      choices.add(
        wrongAnswer
      );

    }

  }


  let fallback = 1;

  while (
    choices.size < 4
  ) {

    const wrongAnswer =
      Number.isInteger(correctAnswer)
        ? correctAnswer + fallback
        : roundNumber(
            correctAnswer + fallback
          );

    if (
      wrongAnswer !== correctAnswer
    ) {
      choices.add(
        wrongAnswer
      );
    }

    fallback++;

  }


  return shuffle(
    Array.from(choices)
  );

}


/* =========================================================
   QUANTITATIVE REASONING
   ========================================================= */


function generatePercentQuestion() {

  const percents =
    [
      5,
      10,
      20,
      25,
      30,
      40,
      50,
      75
    ];

  const percent =
    randomItem(percents);

  const whole =
    randomInt(2, 30) * 10;

  const answer =
    roundNumber(
      whole * (percent / 100)
    );

  const signature =
    `percent-${percent}-${whole}`;


  return {

    id: signature,

    category:
      TSIA2_CATEGORIES.QUANTITATIVE,

    skill:
      "Percent",

    difficulty:
      "Foundational",

    question:
      `What is ${percent}% of ${whole}?`,

    choices:
      makeNumberChoices(
        answer,
        10
      ),

    answer,

    hint:
      `Start by changing ${percent}% into a decimal.`,

    nextStep:
      `Divide ${percent} by 100. Then multiply that decimal by ${whole}.`,

    explanation:
      `Percent means "out of 100." Convert ${percent}% to ${percent / 100}, then multiply by ${whole}.`,

    example:
      "For example, to find 25% of 80, change 25% to 0.25 and multiply 80 × 0.25.",

    foundation:
      "Think of a percent as a part of 100. For example, 50% means 50 out of every 100, which is one-half."

  };

}


function generateRateQuestion() {

  const rate =
    randomInt(2, 12);

  const time =
    randomInt(2, 15);

  const total =
    rate * time;

  const signature =
    `rate-${rate}-${time}-${total}`;


  return {

    id: signature,

    category:
      TSIA2_CATEGORIES.QUANTITATIVE,

    skill:
      "Rates",

    difficulty:
      "Foundational",

    question:
      `A machine produces ${rate} parts per minute. At this rate, how many parts will it produce in ${time} minutes?`,

    choices:
      makeNumberChoices(
        total,
        15
      ),

    answer:
      total,

    hint:
      "Look for the amount produced during ONE minute.",

    nextStep:
      `The rate is ${rate} parts every minute. Multiply that rate by ${time} minutes.`,

    explanation:
      `Rate × time gives the total amount. Multiply ${rate} × ${time}.`,

    example:
      "If something produces 5 items every minute for 4 minutes, it produces 5 × 4 items.",

    foundation:
      "A rate compares two quantities. 'Parts per minute' tells you how many parts are produced during each minute."

  };

}


function generateProportionQuestion() {

  const multiplier =
    randomInt(2, 7);

  const a =
    randomInt(2, 12);

  const b =
    randomInt(2, 12);

  const c =
    a * multiplier;

  const answer =
    b * multiplier;

  const signature =
    `proportion-${a}-${b}-${c}-${answer}`;


  return {

    id: signature,

    category:
      TSIA2_CATEGORIES.QUANTITATIVE,

    skill:
      "Proportions",

    difficulty:
      "Intermediate",

    question:
      `Solve the proportion: ${a}/${b} = ${c}/x`,

    choices:
      makeNumberChoices(
        answer,
        8
      ),

    answer,

    hint:
      `Notice that ${a} was multiplied by the same number to become ${c}.`,

    nextStep:
      `Find the multiplier from ${a} to ${c}. Apply that same multiplier to ${b}.`,

    explanation:
      "Equivalent ratios are multiplied or divided by the same scale factor.",

    example:
      "For example, if 2/3 = 6/x, the 2 was multiplied by 3, so multiply 3 by 3 as well.",

    foundation:
      "A proportion says that two ratios represent the same relationship."

  };

}


/* =========================================================
   ALGEBRAIC REASONING
   ========================================================= */


function generateLinearEquation() {

  const x =
    randomInt(2, 20);

  const coefficient =
    randomInt(2, 10);

  const constant =
    randomInt(1, 25);

  const result =
    coefficient * x +
    constant;

  const signature =
    `linear-${coefficient}-${constant}-${result}`;


  return {

    id: signature,

    category:
      TSIA2_CATEGORIES.ALGEBRA,

    skill:
      "Linear Equations",

    difficulty:
      "Foundational",

    question:
      `Solve for x: ${coefficient}x + ${constant} = ${result}`,

    choices:
      makeNumberChoices(
        x,
        6
      ),

    answer:
      x,

    hint:
      `Start by undoing the + ${constant}.`,

    nextStep:
      `Subtract ${constant} from both sides of the equation.`,

    explanation:
      `After subtracting ${constant}, divide both sides by ${coefficient} to get x by itself.`,

    example:
      "For example, with 3x + 5 = 20, subtract 5 first. Then divide by 3.",

    foundation:
      "Solving an equation means getting the variable by itself. We use opposite operations to undo what is happening to the variable."

  };

}


function generateDistributiveQuestion() {

  const outside =
    randomInt(2, 8);

  const inside =
    randomInt(2, 12);

  const constant =
    randomInt(1, 10);

  const xCoefficient =
    outside;

  const finalConstant =
    outside * constant;

  const correct =
    `${xCoefficient}x + ${finalConstant}`;

  const wrong1 =
    `${outside}x + ${constant}`;

  const wrong2 =
    `${outside + inside}x + ${finalConstant}`;

  const wrong3 =
    `${xCoefficient}x + ${finalConstant + outside}`;

  const signature =
    `distribute-${outside}-${constant}-${inside}`;


  return {

    id: signature,

    category:
      TSIA2_CATEGORIES.ALGEBRA,

    skill:
      "Distributive Property",

    difficulty:
      "Intermediate",

    question:
      `Which expression is equivalent to ${outside}(x + ${constant})?`,

    choices:
      shuffle([
        correct,
        wrong1,
        wrong2,
        wrong3
      ]),

    answer:
      correct,

    hint:
      `The ${outside} outside the parentheses must multiply EVERY term inside.`,

    nextStep:
      `Multiply ${outside} by x, then multiply ${outside} by ${constant}.`,

    explanation:
      "The distributive property means multiplying the number outside the parentheses by each term inside.",

    example:
      "For example, 3(x + 4) becomes 3x + 12.",

    foundation:
      "Think of the number outside the parentheses as being shared with everything inside the parentheses."

  };

}


function generateSlopeQuestion() {

  const x1 =
    randomInt(0, 5);

  const y1 =
    randomInt(0, 8);

  const run =
    randomInt(1, 5);

  const slope =
    randomInt(1, 5);

  const x2 =
    x1 + run;

  const y2 =
    y1 + slope * run;

  const signature =
    `slope-${x1}-${y1}-${x2}-${y2}`;


  return {

    id: signature,

    category:
      TSIA2_CATEGORIES.ALGEBRA,

    skill:
      "Slope",

    difficulty:
      "Intermediate",

    question:
      `What is the slope of the line through (${x1}, ${y1}) and (${x2}, ${y2})?`,

    choices:
      makeNumberChoices(
        slope,
        4
      ),

    answer:
      slope,

    hint:
      "Remember: slope means rise divided by run.",

    nextStep:
      `Subtract the y-values to find the rise, and subtract the x-values to find the run.`,

    explanation:
      `Use (y₂ − y₁) / (x₂ − x₁).`,

    example:
      "For points (1, 2) and (3, 6), the rise is 4 and the run is 2, so the slope is 4/2.",

    foundation:
      "Slope describes how steep a line is. It compares how much y changes with how much x changes."

  };

}


/* =========================================================
   GEOMETRIC & SPATIAL REASONING
   ========================================================= */


function generateRectangleArea() {

  const length =
    randomInt(3, 20);

  const width =
    randomInt(2, 15);

  const answer =
    length * width;

  const signature =
    `rectangle-area-${length}-${width}`;


  return {

    id: signature,

    category:
      TSIA2_CATEGORIES.GEOMETRY,

    skill:
      "Area",

    difficulty:
      "Foundational",

    question:
      `A rectangle has a length of ${length} units and a width of ${width} units. What is its area?`,

    choices:
      makeNumberChoices(
        answer,
        20
      ),

    answer,

    hint:
      "Use the formula for the area of a rectangle.",

    nextStep:
      `Multiply the length ${length} by the width ${width}.`,

    explanation:
      "The area of a rectangle is length × width.",

    example:
      "A rectangle that is 5 units long and 3 units wide has an area of 5 × 3 square units.",

    foundation:
      "Area measures the amount of space inside a flat shape."

  };

}


function generateTriangleArea() {

  const base =
    randomInt(2, 15) * 2;

  const height =
    randomInt(2, 15);

  const answer =
    (base * height) / 2;

  const signature =
    `triangle-area-${base}-${height}`;


  return {

    id: signature,

    category:
      TSIA2_CATEGORIES.GEOMETRY,

    skill:
      "Triangle Area",

    difficulty:
      "Intermediate",

    question:
      `A triangle has a base of ${base} units and a height of ${height} units. What is its area?`,

    choices:
      makeNumberChoices(
        answer,
        20
      ),

    answer,

    hint:
      "The triangle area formula includes one-half.",

    nextStep:
      `Multiply ${base} × ${height}, then divide the result by 2.`,

    explanation:
      "Triangle area = ½ × base × height.",

    example:
      "A triangle with base 10 and height 4 has area ½ × 10 × 4.",

    foundation:
      "A triangle with the same base and height as a rectangle takes up half of that rectangle's area."

  };

}


function generatePythagoreanQuestion() {

  const triples = [
    [3, 4, 5],
    [5, 12, 13],
    [6, 8, 10],
    [8, 15, 17],
    [9, 12, 15]
  ];

  const triple =
    randomItem(triples);

  const scale =
    randomInt(1, 4);

  const a =
    triple[0] * scale;

  const b =
    triple[1] * scale;

  const c =
    triple[2] * scale;

  const signature =
    `pythagorean-${a}-${b}-${c}`;


  return {

    id: signature,

    category:
      TSIA2_CATEGORIES.GEOMETRY,

    skill:
      "Right Triangles",

    difficulty:
      "Intermediate",

    question:
      `A right triangle has legs measuring ${a} and ${b}. What is the length of the hypotenuse?`,

    choices:
      makeNumberChoices(
        c,
        10
      ),

    answer:
      c,

    hint:
      "Use the Pythagorean theorem: a² + b² = c².",

    nextStep:
      `Square ${a} and ${b}, then add those values together.`,

    explanation:
      "For a right triangle, square both legs, add them, and take the square root to find the hypotenuse.",

    example:
      "For a 3-4-5 triangle: 3² + 4² = 9 + 16 = 25, and √25 = 5.",

    foundation:
      "The hypotenuse is the longest side of a right triangle and sits across from the right angle."

  };

}


/* =========================================================
   PROBABILITY & STATISTICS
   ========================================================= */


function generateMeanQuestion() {

  const average =
    randomInt(5, 25);

  const difference1 =
    randomInt(1, 5);

  const difference2 =
    randomInt(1, 5);

  const values = [
    average - difference1,
    average + difference1,
    average - difference2,
    average + difference2
  ];

  const signature =
    `mean-${values.join("-")}`;


  return {

    id: signature,

    category:
      TSIA2_CATEGORIES.STATISTICS,

    skill:
      "Mean",

    difficulty:
      "Foundational",

    question:
      `Find the mean of ${values.join(", ")}.`,

    choices:
      makeNumberChoices(
        average,
        7
      ),

    answer:
      average,

    hint:
      "Mean is another word for average.",

    nextStep:
      "Add all four numbers together. Then divide the total by 4.",

    explanation:
      "To calculate the mean, add every value and divide by the number of values.",

    example:
      "For 4, 6, 8, and 10, add them to get 28, then divide 28 by 4.",

    foundation:
      "The mean is the amount each value would have if the total were shared equally."

  };

}


function generateProbabilityQuestion() {

  const red =
    randomInt(2, 10);

  const blue =
    randomInt(2, 10);

  const total =
    red + blue;

  const answer =
    `${red}/${total}`;

  const signature =
    `probability-${red}-${blue}`;


  const wrongAnswers =
    new Set([
      `${blue}/${total}`,
      `${red}/${blue}`,
      `${total}/${red}`
    ]);

  wrongAnswers.delete(answer);

  let fallback = 1;

  while (
    wrongAnswers.size < 3
  ) {

    wrongAnswers.add(
      `${Math.max(1, red - fallback)}/${total}`
    );

    fallback++;

  }


  return {

    id: signature,

    category:
      TSIA2_CATEGORIES.STATISTICS,

    skill:
      "Probability",

    difficulty:
      "Intermediate",

    question:
      `A bag contains ${red} red marbles and ${blue} blue marbles. If one marble is selected at random, what is the probability of selecting a red marble?`,

    choices:
      shuffle([
        answer,
        ...Array.from(
          wrongAnswers
        ).slice(0, 3)
      ]),

    answer,

    hint:
      "Probability compares the outcomes you want with all possible outcomes.",

    nextStep:
      `There are ${red} favorable outcomes. First find the total number of marbles.`,

    explanation:
      `Probability = favorable outcomes ÷ total outcomes. There are ${red} red marbles out of ${total} total marbles.`,

    example:
      "If a bag has 3 red and 2 blue marbles, there are 5 total, so the probability of red is 3/5.",

    foundation:
      "Probability describes how likely something is to happen. A probability compares the successful outcomes to all possible outcomes."

  };

}


function generateRangeQuestion() {

  const smallest =
    randomInt(1, 12);

  const range =
    randomInt(5, 20);

  const largest =
    smallest + range;

  const middle1 =
    randomInt(
      smallest,
      largest
    );

  const middle2 =
    randomInt(
      smallest,
      largest
    );

  const values =
    shuffle([
      smallest,
      middle1,
      middle2,
      largest
    ]);

  const signature =
    `range-${values.join("-")}`;


  return {

    id: signature,

    category:
      TSIA2_CATEGORIES.STATISTICS,

    skill:
      "Range",

    difficulty:
      "Foundational",

    question:
      `What is the range of the data set ${values.join(", ")}?`,

    choices:
      makeNumberChoices(
        range,
        6
      ),

    answer:
      range,

    hint:
      "Find the largest number and the smallest number.",

    nextStep:
      "Subtract the smallest value from the largest value.",

    explanation:
      "Range = maximum value − minimum value.",

    example:
      "For 3, 7, 8, and 12, the range is 12 − 3.",

    foundation:
      "Range tells you how far apart the smallest and largest values are."

  };

}


/* =========================================================
   QUESTION GENERATORS LIST
   ========================================================= */

const QUESTION_GENERATORS = [

  generatePercentQuestion,
  generateRateQuestion,
  generateProportionQuestion,

  generateLinearEquation,
  generateDistributiveQuestion,
  generateSlopeQuestion,

  generateRectangleArea,
  generateTriangleArea,
  generatePythagoreanQuestion,

  generateMeanQuestion,
  generateProbabilityQuestion,
  generateRangeQuestion

];


/* =========================================================
   SELECT AN UNUSED QUESTION
   ========================================================= */

function generateUnusedQuestion(
  generator
) {

  const MAX_ATTEMPTS = 200;

  for (
    let attempt = 0;
    attempt < MAX_ATTEMPTS;
    attempt++
  ) {

    const question =
      generator();

    if (
      !questionAlreadyUsed(
        question.id
      )
    ) {

      rememberQuestion(
        question.id
      );

      return question;
    }

  }


  /*
    If a student has practiced enough to exhaust many
    combinations, create a new variation and continue.
  */

  const question =
    generator();

  const uniqueSuffix =
    `${Date.now()}-${Math.random()}`;

  question.id =
    `${question.id}-${uniqueSuffix}`;

  rememberQuestion(
    question.id
  );

  return question;

}


/* =========================================================
   CREATE BALANCED 20-QUESTION TEST
   ========================================================= */

function generateTSIA2Test() {

  const testQuestions = [];

  /*
    Five questions from each major category creates
    a balanced 20-question practice session for this
    version of the learning platform.
  */

  const categoryGenerators = {

    [TSIA2_CATEGORIES.QUANTITATIVE]: [
      generatePercentQuestion,
      generateRateQuestion,
      generateProportionQuestion
    ],

    [TSIA2_CATEGORIES.ALGEBRA]: [
      generateLinearEquation,
      generateDistributiveQuestion,
      generateSlopeQuestion
    ],

    [TSIA2_CATEGORIES.GEOMETRY]: [
      generateRectangleArea,
      generateTriangleArea,
      generatePythagoreanQuestion
    ],

    [TSIA2_CATEGORIES.STATISTICS]: [
      generateMeanQuestion,
      generateProbabilityQuestion,
      generateRangeQuestion
    ]

  };


  Object.values(
    categoryGenerators
  ).forEach(
    generators => {

      for (
        let i = 0;
        i < 5;
        i++
      ) {

        const generator =
          randomItem(
            generators
          );

        const question =
          generateUnusedQuestion(
            generator
          );

        testQuestions.push(
          question
        );

      }

    }
  );


  return shuffle(
    testQuestions
  );

}


/* =========================================================
   CREATE PRACTICE QUESTION BY CATEGORY
   ========================================================= */

function generatePracticeQuestion(
  category
) {

  const matchingGenerators = {

    [TSIA2_CATEGORIES.QUANTITATIVE]: [
      generatePercentQuestion,
      generateRateQuestion,
      generateProportionQuestion
    ],

    [TSIA2_CATEGORIES.ALGEBRA]: [
      generateLinearEquation,
      generateDistributiveQuestion,
      generateSlopeQuestion
    ],

    [TSIA2_CATEGORIES.GEOMETRY]: [
      generateRectangleArea,
      generateTriangleArea,
      generatePythagoreanQuestion
    ],

    [TSIA2_CATEGORIES.STATISTICS]: [
      generateMeanQuestion,
      generateProbabilityQuestion,
      generateRangeQuestion
    ]

  };


  const generators =
    matchingGenerators[
      category
    ];


  if (
    !generators
  ) {

    return generateUnusedQuestion(
      randomItem(
        QUESTION_GENERATORS
      )
    );

  }


  return generateUnusedQuestion(
    randomItem(
      generators
    )
  );

}


/* =========================================================
   DEVELOPMENT HELPER

   This is intentionally not connected to a student-facing
   button. We can use it while developing if question history
   ever needs to be cleared during testing.
   ========================================================= */

function resetQuestionHistory() {

  sessionQuestionHistory =
    new Set();

  savedQuestionHistory =
    new Set();

  try {

    localStorage.removeItem(
      QUESTION_HISTORY_KEY
    );

  } catch (error) {

    console.warn(
      "Question history could not be cleared."
    );

  }

}


/* =========================================================
   MAKE ENGINE AVAILABLE TO app.js
   ========================================================= */

window.TSIA2QuestionEngine = {

  TEST_LENGTH,

  categories:
    TSIA2_CATEGORIES,

  generateTest:
    generateTSIA2Test,

  generatePracticeQuestion,

  resetQuestionHistory

};
