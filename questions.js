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
  QUANTITATIVE:
    "Quantitative Reasoning",

  ALGEBRA:
    "Algebraic Reasoning",

  GEOMETRY:
    "Geometric & Spatial Reasoning",

  STATISTICS:
    "Probability & Statistics"
};


const QUESTION_HISTORY_KEY =
  "tsi2_seen_questions";


/* =========================================================
   QUESTION HISTORY
   ========================================================= */

let sessionQuestionHistory =
  new Set();


function getSavedQuestionHistory() {

  try {

    const saved =
      localStorage.getItem(
        QUESTION_HISTORY_KEY
      );


    if (!saved) {
      return new Set();
    }


    const parsed =
      JSON.parse(saved);


    return Array.isArray(parsed)
      ? new Set(parsed)
      : new Set();

  } catch (error) {

    console.warn(
      "Question history could not be loaded."
    );

    return new Set();

  }

}


let savedQuestionHistory =
  getSavedQuestionHistory();


function rememberQuestion(
  signature
) {

  sessionQuestionHistory.add(
    signature
  );

  savedQuestionHistory.add(
    signature
  );


  try {

    localStorage.setItem(
      QUESTION_HISTORY_KEY,
      JSON.stringify(
        Array.from(
          savedQuestionHistory
        )
      )
    );

  } catch (error) {

    console.warn(
      "Question history could not be saved."
    );

  }

}


function questionAlreadyUsed(
  signature
) {

  return (
    sessionQuestionHistory.has(
      signature
    ) ||
    savedQuestionHistory.has(
      signature
    )
  );

}


/* =========================================================
   RANDOM HELPERS
   ========================================================= */

function randomInt(
  min,
  max
) {

  return Math.floor(
    Math.random() *
    (max - min + 1)
  ) + min;

}


function randomItem(
  items
) {

  return items[
    randomInt(
      0,
      items.length - 1
    )
  ];

}


function shuffle(
  items
) {

  const copy =
    [...items];


  for (
    let index =
      copy.length - 1;

    index > 0;

    index--
  ) {

    const randomIndex =
      Math.floor(
        Math.random() *
        (index + 1)
      );


    [
      copy[index],
      copy[randomIndex]
    ] = [
      copy[randomIndex],
      copy[index]
    ];

  }


  return copy;

}


function roundNumber(
  value,
  places = 2
) {

  const multiplier =
    Math.pow(
      10,
      places
    );


  return Math.round(
    value * multiplier
  ) / multiplier;

}


/* =========================================================
   ANSWER CHOICES
   ========================================================= */

function makeNumberChoices(
  correctAnswer,
  variation = 6,
  allowNegative = false
) {

  const choices =
    new Set([
      correctAnswer
    ]);


  let attempts = 0;


  while (
    choices.size < 4 &&
    attempts < 150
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
      wrongAnswer ===
      correctAnswer
    ) {
      continue;
    }


    if (
      !allowNegative &&
      wrongAnswer < 0
    ) {
      continue;
    }


    choices.add(
      wrongAnswer
    );

  }


  let fallback = 1;


  while (
    choices.size < 4
  ) {

    choices.add(
      Number.isInteger(
        correctAnswer
      )
        ? correctAnswer +
          fallback
        : roundNumber(
            correctAnswer +
            fallback
          )
    );


    fallback++;

  }


  return shuffle(
    Array.from(
      choices
    )
  );

}


/* =========================================================
   QUANTITATIVE REASONING
   ========================================================= */

function generatePercentQuestion() {

  const percent =
    randomItem([
      5,
      10,
      20,
      25,
      30,
      40,
      50,
      75
    ]);


  const whole =
    randomInt(
      2,
      30
    ) * 10;


  const answer =
    roundNumber(
      whole *
      (percent / 100)
    );


  const signature =
    `percent-${percent}-${whole}`;


  return {

    id:
      signature,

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
      `Change ${percent}% into a decimal first.`,

    nextStep:
      `Divide ${percent} by 100. Then multiply the result by ${whole}.`,

    explanation:
      `Percent means out of 100. Convert ${percent}% into ${percent / 100}, then multiply by ${whole}.`,

    example:
      "For example, 25% of 80 means 0.25 × 80.",

    foundation:
      "A percent compares an amount with 100. For example, 50% means one-half."

  };

}


function generateRateQuestion() {

  const rate =
    randomInt(
      2,
      15
    );


  const time =
    randomInt(
      2,
      18
    );


  const answer =
    rate * time;


  const signature =
    `rate-${rate}-${time}`;


  return {

    id:
      signature,

    category:
      TSIA2_CATEGORIES.QUANTITATIVE,

    skill:
      "Rates",

    difficulty:
      "Foundational",

    question:
      `A machine produces ${rate} parts per minute. How many parts will it produce in ${time} minutes?`,

    choices:
      makeNumberChoices(
        answer,
        18
      ),

    answer,

    hint:
      "Use the amount produced during one minute.",

    nextStep:
      `Multiply ${rate} parts per minute by ${time} minutes.`,

    explanation:
      `Rate × time gives the total. Use ${rate} × ${time}.`,

    example:
      "If a machine produces 5 parts per minute for 4 minutes, use 5 × 4.",

    foundation:
      "A rate tells you how much happens during one unit of time."

  };

}


function generateProportionQuestion() {

  const scale =
    randomInt(
      2,
      8
    );


  const firstTop =
    randomInt(
      2,
      12
    );


  const firstBottom =
    randomInt(
      2,
      12
    );


  const secondTop =
    firstTop * scale;


  const answer =
    firstBottom * scale;


  const signature =
    `proportion-${firstTop}-${firstBottom}-${secondTop}`;


  return {

    id:
      signature,

    category:
      TSIA2_CATEGORIES.QUANTITATIVE,

    skill:
      "Proportions",

    difficulty:
      "Intermediate",

    question:
      `Solve the proportion: ${firstTop}/${firstBottom} = ${secondTop}/x`,

    choices:
      makeNumberChoices(
        answer,
        9
      ),

    answer,

    hint:
      `Find what multiplied ${firstTop} to produce ${secondTop}.`,

    nextStep:
      `Use the same multiplier on ${firstBottom}.`,

    explanation:
      "Equivalent ratios use the same scale factor on the top and bottom.",

    example:
      "If 2/3 = 6/x, then 2 was multiplied by 3. Multiply 3 by 3 too.",

    foundation:
      "A proportion says that two ratios describe the same relationship."

  };

}


/* =========================================================
   ALGEBRAIC REASONING
   ========================================================= */

function generateLinearEquation() {

  const answer =
    randomInt(
      2,
      20
    );


  const coefficient =
    randomInt(
      2,
      10
    );


  const constant =
    randomInt(
      1,
      25
    );


  const result =
    coefficient *
    answer +
    constant;


  const signature =
    `linear-${coefficient}-${constant}-${result}`;


  return {

    id:
      signature,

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
        answer,
        7
      ),

    answer,

    hint:
      `Undo the + ${constant} first.`,

    nextStep:
      `Subtract ${constant} from both sides. Then divide both sides by ${coefficient}.`,

    explanation:
      "Use opposite operations to get x by itself.",

    example:
      "For 3x + 5 = 20, subtract 5 first and then divide by 3.",

    foundation:
      "Solving an equation means getting the variable by itself."

  };

}


function generateDistributiveQuestion() {

  const outside =
    randomInt(
      2,
      9
    );


  const inside =
    randomInt(
      2,
      12
    );


  const correct =
    `${outside}x + ${outside * inside}`;


  const signature =
    `distribute-${outside}-${inside}`;


  const choices =
    shuffle([
      correct,
      `${outside}x + ${inside}`,
      `${outside + inside}x`,
      `${outside * inside}x + ${inside}`
    ]);


  return {

    id:
      signature,

    category:
      TSIA2_CATEGORIES.ALGEBRA,

    skill:
      "Distributive Property",

    difficulty:
      "Intermediate",

    question:
      `Which expression is equivalent to ${outside}(x + ${inside})?`,

    choices,

    answer:
      correct,

    hint:
      `The ${outside} must multiply every term inside the parentheses.`,

    nextStep:
      `Multiply ${outside} × x, then multiply ${outside} × ${inside}.`,

    explanation:
      "The distributive property shares the outside number with every term inside.",

    example:
      "For example, 3(x + 4) becomes 3x + 12.",

    foundation:
      "The number outside the parentheses multiplies everything inside."

  };

}


function generateSlopeQuestion() {

  const x1 =
    randomInt(
      0,
      6
    );


  const y1 =
    randomInt(
      0,
      9
    );


  const run =
    randomInt(
      1,
      5
    );


  const answer =
    randomInt(
      1,
      5
    );


  const x2 =
    x1 + run;


  const y2 =
    y1 +
    answer * run;


  const signature =
    `slope-${x1}-${y1}-${x2}-${y2}`;


  return {

    id:
      signature,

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
        answer,
        4
      ),

    answer,

    hint:
      "Slope means rise divided by run.",

    nextStep:
      "Subtract the y-values to find the rise. Subtract the x-values to find the run.",

    explanation:
      "Use (y₂ − y₁) ÷ (x₂ − x₁).",

    example:
      "For (1, 2) and (3, 6), the rise is 4 and the run is 2.",

    foundation:
      "Slope compares how much y changes with how much x changes."

  };

}


/* =========================================================
   GEOMETRIC & SPATIAL REASONING
   ========================================================= */

function generateRectangleArea() {

  const length =
    randomInt(
      3,
      22
    );


  const width =
    randomInt(
      2,
      16
    );


  const answer =
    length * width;


  const signature =
    `rectangle-area-${length}-${width}`;


  return {

    id:
      signature,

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
      "Use area = length × width.",

    nextStep:
      `Multiply ${length} × ${width}.`,

    explanation:
      "The area of a rectangle is found by multiplying its length by its width.",

    example:
      "A rectangle that is 5 units long and 3 units wide has an area of 5 × 3.",

    foundation:
      "Area measures the amount of flat space inside a shape."

  };

}


function generateTriangleArea() {

  const base =
    randomInt(
      2,
      15
    ) * 2;


  const height =
    randomInt(
      2,
      15
    );


  const answer =
    base *
    height /
    2;


  const signature =
    `triangle-area-${base}-${height}`;


  return {

    id:
      signature,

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
      "Use area = 1/2 × base × height.",

    nextStep:
      `Multiply ${base} × ${height}, then divide by 2.`,

    explanation:
      "A triangle takes up half the area of a rectangle with the same base and height.",

    example:
      "A triangle with base 10 and height 4 has area 10 × 4 ÷ 2.",

    foundation:
      "Triangle area uses the base and the straight-up height."

  };

}


function generatePythagoreanQuestion() {

  const triple =
    randomItem([
      [3, 4, 5],
      [5, 12, 13],
      [6, 8, 10],
      [8, 15, 17],
      [9, 12, 15]
    ]);


  const scale =
    randomInt(
      1,
      4
    );


  const firstLeg =
    triple[0] *
    scale;


  const secondLeg =
    triple[1] *
    scale;


  const answer =
    triple[2] *
    scale;


  const signature =
    `pythagorean-${firstLeg}-${secondLeg}-${answer}`;


  return {

    id:
      signature,

    category:
      TSIA2_CATEGORIES.GEOMETRY,

    skill:
      "Right Triangles",

    difficulty:
      "Intermediate",

    question:
      `A right triangle has legs measuring ${firstLeg} and ${secondLeg}. What is the length of the hypotenuse?`,

    choices:
      makeNumberChoices(
        answer,
        10
      ),

    answer,

    hint:
      "Use a² + b² = c².",

    nextStep:
      `Square ${firstLeg} and ${secondLeg}, then add the results.`,

    explanation:
      "Square both legs, add them, and take the square root.",

    example:
      "For a 3-4-5 triangle, 3² + 4² = 25, so the hypotenuse is 5.",

    foundation:
      "The hypotenuse is the longest side of a right triangle."

  };

}


/* =========================================================
   PROBABILITY & STATISTICS
   ========================================================= */

function generateMeanQuestion() {

  const answer =
    randomInt(
      5,
      25
    );


  const difference1 =
    randomInt(
      1,
      5
    );


  const difference2 =
    randomInt(
      1,
      5
    );


  const values = [
    answer - difference1,
    answer + difference1,
    answer - difference2,
    answer + difference2
  ];


  const signature =
    `mean-${values.join("-")}`;


  return {

    id:
      signature,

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
        answer,
        7
      ),

    answer,

    hint:
      "Mean is another word for average.",

    nextStep:
      "Add all four values, then divide the total by 4.",

    explanation:
      "Mean = total of all values ÷ number of values.",

    example:
      "For 4, 6, 8, and 10, add them to get 28 and divide by 4.",

    foundation:
      "The mean is what each value would have if the total were shared evenly."

  };

}


function generateProbabilityQuestion() {

  const red =
    randomInt(
      2,
      10
    );


  const blue =
    randomInt(
      2,
      10
    );


  const total =
    red + blue;


  const answer =
    `${red}/${total}`;


  const signature =
    `probability-${red}-${blue}`;


  const wrongChoices =
    new Set([
      `${blue}/${total}`,
      `${red}/${blue}`,
      `${total}/${red}`,
      `${blue}/${red}`
    ]);


  wrongChoices.delete(
    answer
  );


  return {

    id:
      signature,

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
          wrongChoices
        ).slice(
          0,
          3
        )
      ]),

    answer,

    hint:
      "Probability compares the outcomes you want with all possible outcomes.",

    nextStep:
      `There are ${red} red marbles. Add ${red} + ${blue} to find the total number of marbles.`,

    explanation:
      `Probability = favorable outcomes ÷ total outcomes. There are ${red} red marbles out of ${total} total marbles.`,

    example:
      "If a bag has 3 red and 2 blue marbles, the probability of red is 3/5.",

    foundation:
      "Probability describes how likely something is to happen."

  };

}


function generateRangeQuestion() {

  const smallest =
    randomInt(
      1,
      12
    );


  const answer =
    randomInt(
      5,
      20
    );


  const largest =
    smallest +
    answer;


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

    id:
      signature,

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
        answer,
        6
      ),

    answer,

    hint:
      "Find the largest and smallest values.",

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
   GENERATOR MAPS
   ========================================================= */

const SKILL_GENERATORS = {

  "Percent":
    generatePercentQuestion,

  "Rates":
    generateRateQuestion,

  "Proportions":
    generateProportionQuestion,

  "Linear Equations":
    generateLinearEquation,

  "Distributive Property":
    generateDistributiveQuestion,

  "Slope":
    generateSlopeQuestion,

  "Area":
    generateRectangleArea,

  "Triangle Area":
    generateTriangleArea,

  "Right Triangles":
    generatePythagoreanQuestion,

  "Mean":
    generateMeanQuestion,

  "Probability":
    generateProbabilityQuestion,

  "Range":
    generateRangeQuestion

};


const CATEGORY_GENERATORS = {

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


const QUESTION_GENERATORS =
  Object.values(
    SKILL_GENERATORS
  );


/* =========================================================
   UNUSED QUESTION CREATION
   ========================================================= */

function generateUnusedQuestion(
  generator
) {

  const MAX_ATTEMPTS =
    250;


  for (
    let attempt = 0;

    attempt <
    MAX_ATTEMPTS;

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
    If the browser has already seen many combinations,
    allow another generated variation so practice does
    not stop completely.
  */

  const question =
    generator();


  question.id =
    `${question.id}-${Date.now()}-${Math.random()}`;


  rememberQuestion(
    question.id
  );


  return question;

}


/* =========================================================
   BALANCED 20-QUESTION TEST
   ========================================================= */

function generateTSIA2Test() {

  const questions = [];


  Object.values(
    CATEGORY_GENERATORS
  ).forEach(
    generators => {

      for (
        let count = 0;

        count < 5;

        count++
      ) {

        questions.push(
          generateUnusedQuestion(
            randomItem(
              generators
            )
          )
        );

      }

    }
  );


  return shuffle(
    questions
  );

}


/* =========================================================
   CATEGORY PRACTICE
   ========================================================= */

function generatePracticeQuestion(
  category
) {

  const generators =
    CATEGORY_GENERATORS[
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
   SKILL-SPECIFIC PRACTICE
   ========================================================= */

function generateSkillPracticeQuestion(
  skill
) {

  const generator =
    SKILL_GENERATORS[
      skill
    ];


  if (!generator) {

    return generateUnusedQuestion(
      randomItem(
        QUESTION_GENERATORS
      )
    );

  }


  return generateUnusedQuestion(
    generator
  );

}


/* =========================================================
   RESET QUESTION HISTORY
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
   EXPOSE ENGINE TO APP.JS
   ========================================================= */

window.TSIA2QuestionEngine = {

  TEST_LENGTH,

  categories:
    TSIA2_CATEGORIES,

  skills:
    Object.keys(
      SKILL_GENERATORS
    ),

  generateTest:
    generateTSIA2Test,

  generatePracticeQuestion,

  generateSkillPracticeQuestion,

  resetQuestionHistory

};
