/* =========================================================
   TSIA2 AI MATH TUTOR
   QUESTION ENGINE V2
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
  "tsi2_seen_questions_v2";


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
    let index = copy.length - 1;
    index > 0;
    index--
  ) {
    const randomIndex =
      Math.floor(
        Math.random() * (index + 1)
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


function roundNumber(value, places = 2) {
  const multiplier =
    Math.pow(10, places);

  return Math.round(
    value * multiplier
  ) / multiplier;
}


function greatestCommonFactor(a, b) {
  let first = Math.abs(a);
  let second = Math.abs(b);

  while (second) {
    const remainder =
      first % second;

    first = second;
    second = remainder;
  }

  return first || 1;
}


function simplifyFraction(
  numerator,
  denominator
) {
  const factor =
    greatestCommonFactor(
      numerator,
      denominator
    );

  return (
    `${numerator / factor}/` +
    `${denominator / factor}`
  );
}


/* =========================================================
   QUESTION HISTORY
   ========================================================= */

function loadQuestionHistory() {
  try {
    const stored =
      localStorage.getItem(
        QUESTION_HISTORY_KEY
      );

    if (!stored) {
      return new Set();
    }

    const parsed =
      JSON.parse(stored);

    return Array.isArray(parsed)
      ? new Set(parsed)
      : new Set();

  } catch (error) {
    return new Set();
  }
}


let savedQuestionHistory =
  loadQuestionHistory();

let sessionQuestionHistory =
  new Set();


function rememberQuestion(id) {
  savedQuestionHistory.add(id);
  sessionQuestionHistory.add(id);

  try {
    localStorage.setItem(
      QUESTION_HISTORY_KEY,
      JSON.stringify(
        Array.from(
          savedQuestionHistory
        ).slice(-3000)
      )
    );
  } catch (error) {
    console.warn(
      "Question history could not be saved."
    );
  }
}


function questionAlreadyUsed(id) {
  return (
    savedQuestionHistory.has(id) ||
    sessionQuestionHistory.has(id)
  );
}


/* =========================================================
   ANSWER CHOICE HELPERS
   ========================================================= */

function makeNumberChoices(
  answer,
  variation = 6,
  allowNegative = false
) {
  const choices =
    new Set([answer]);

  let attempts = 0;

  while (
    choices.size < 4 &&
    attempts < 200
  ) {
    attempts++;

    let wrong;

    if (Number.isInteger(answer)) {
      wrong =
        answer +
        randomInt(
          -variation,
          variation
        );
    } else {
      wrong =
        roundNumber(
          answer +
          randomInt(
            -variation * 10,
            variation * 10
          ) / 10
        );
    }

    if (wrong === answer) {
      continue;
    }

    if (
      !allowNegative &&
      wrong < 0
    ) {
      continue;
    }

    choices.add(wrong);
  }

  let fallback = 1;

  while (choices.size < 4) {
    choices.add(
      Number.isInteger(answer)
        ? answer + fallback
        : roundNumber(
            answer + fallback
          )
    );

    fallback++;
  }

  return shuffle(
    Array.from(choices)
  );
}


function makeTextChoices(
  answer,
  wrongAnswers
) {
  return shuffle([
    answer,
    ...wrongAnswers
      .filter(
        value =>
          value !== answer
      )
      .slice(0, 3)
  ]);
}


/* =========================================================
   QUESTION CREATOR
   ========================================================= */

function createQuestion({
  id,
  category,
  skill,
  difficulty,
  question,
  choices,
  answer,
  hint,
  nextStep,
  explanation,
  example,
  foundation
}) {
  return {
    id,
    category,
    skill,
    difficulty,
    question,
    choices,
    answer,
    hint,
    nextStep,
    explanation,
    example,
    foundation
  };
}


/* =========================================================
   QUANTITATIVE REASONING
   ========================================================= */

function generatePercentQuestion() {
  const percent =
    randomItem([
      5, 10, 15, 20,
      25, 30, 40, 50,
      60, 75
    ]);

  const whole =
    randomInt(2, 40) * 10;

  const answer =
    roundNumber(
      whole * percent / 100
    );

  return createQuestion({
    id:
      `percent-${percent}-${whole}`,

    category:
      TSIA2_CATEGORIES.QUANTITATIVE,

    skill:
      "Percent",

    difficulty:
      percent % 10 === 0
        ? "Foundational"
        : "Intermediate",

    question:
      `What is ${percent}% of ${whole}?`,

    choices:
      makeNumberChoices(
        answer,
        15
      ),

    answer,

    hint:
      `Change ${percent}% into a decimal.`,

    nextStep:
      `Compute ${percent} ÷ 100, then multiply by ${whole}.`,

    explanation:
      "Percent means an amount out of 100.",

    example:
      "For 25% of 80, use 0.25 × 80.",

    foundation:
      "A percent is a fraction with 100 as the whole."
  });
}


function generatePercentChangeQuestion() {
  const original =
    randomInt(4, 30) * 10;

  const percent =
    randomItem([
      10, 20, 25, 30, 40
    ]);

  const direction =
    randomItem([
      "increase",
      "decrease"
    ]);

  const change =
    original * percent / 100;

  const answer =
    direction === "increase"
      ? original + change
      : original - change;

  return createQuestion({
    id:
      `percent-change-${original}-${percent}-${direction}`,

    category:
      TSIA2_CATEGORIES.QUANTITATIVE,

    skill:
      "Percent Change",

    difficulty:
      "Intermediate",

    question:
      `A value of ${original} is changed by a ${percent}% ${direction}. What is the new value?`,

    choices:
      makeNumberChoices(
        answer,
        30
      ),

    answer,

    hint:
      `First find ${percent}% of ${original}.`,

    nextStep:
      `${original} × ${percent / 100} gives the amount of change.`,

    explanation:
      `After finding the change, ${
        direction === "increase"
          ? "add it to"
          : "subtract it from"
      } the original value.`,

    example:
      "A 20% increase on 100 adds 20, producing 120.",

    foundation:
      "A percent change compares the change with the original amount."
  });
}


function generateRateQuestion() {
  const rate =
    randomInt(2, 18);

  const time =
    randomInt(2, 20);

  const answer =
    rate * time;

  return createQuestion({
    id:
      `rate-${rate}-${time}`,

    category:
      TSIA2_CATEGORIES.QUANTITATIVE,

    skill:
      "Rates",

    difficulty:
      "Foundational",

    question:
      `A machine makes ${rate} parts per minute. How many parts does it make in ${time} minutes?`,

    choices:
      makeNumberChoices(
        answer,
        20
      ),

    answer,

    hint:
      "Multiply the amount made each minute by the number of minutes.",

    nextStep:
      `Use ${rate} × ${time}.`,

    explanation:
      "Rate × time gives the total amount.",

    example:
      "Five items per minute for four minutes is 5 × 4.",

    foundation:
      "A rate tells how much happens during one unit."
  });
}


function generateUnitRateQuestion() {
  const units =
    randomInt(3, 12);

  const unitRate =
    randomInt(2, 15);

  const cost =
    units * unitRate;

  const answer =
    unitRate;

  return createQuestion({
    id:
      `unit-rate-${units}-${cost}`,

    category:
      TSIA2_CATEGORIES.QUANTITATIVE,

    skill:
      "Unit Rates",

    difficulty:
      "Intermediate",

    question:
      `${units} identical items cost $${cost}. What is the cost per item?`,

    choices:
      makeNumberChoices(
        answer,
        5
      ),

    answer,

    hint:
      "Divide the total cost by the number of items.",

    nextStep:
      `Use ${cost} ÷ ${units}.`,

    explanation:
      "A unit rate gives the amount for one item or one unit.",

    example:
      "If 4 items cost $20, each item costs 20 ÷ 4.",

    foundation:
      "The word per often means divide."
  });
}


function generateRatioQuestion() {
  const first =
    randomInt(2, 12);

  const second =
    randomInt(2, 12);

  const scale =
    randomInt(2, 6);

  const answer =
    first * scale;

  return createQuestion({
    id:
      `ratio-${first}-${second}-${scale}`,

    category:
      TSIA2_CATEGORIES.QUANTITATIVE,

    skill:
      "Ratios",

    difficulty:
      "Foundational",

    question:
      `The ratio of red objects to blue objects is ${first}:${second}. If there are ${second * scale} blue objects, how many red objects are there?`,

    choices:
      makeNumberChoices(
        answer,
        8
      ),

    answer,

    hint:
      `Determine what multiplied ${second} to produce ${second * scale}.`,

    nextStep:
      `Multiply ${first} by the same scale factor.`,

    explanation:
      "Equivalent ratios multiply both parts by the same number.",

    example:
      "If 2:3 becomes ?:9, both parts were multiplied by 3.",

    foundation:
      "A ratio compares two quantities."
  });
}


function generateProportionQuestion() {
  const top =
    randomInt(2, 12);

  const bottom =
    randomInt(2, 12);

  const scale =
    randomInt(2, 8);

  const newTop =
    top * scale;

  const answer =
    bottom * scale;

  return createQuestion({
    id:
      `proportion-${top}-${bottom}-${scale}`,

    category:
      TSIA2_CATEGORIES.QUANTITATIVE,

    skill:
      "Proportions",

    difficulty:
      "Intermediate",

    question:
      `Solve the proportion: ${top}/${bottom} = ${newTop}/x`,

    choices:
      makeNumberChoices(
        answer,
        10
      ),

    answer,

    hint:
      `Find the scale factor from ${top} to ${newTop}.`,

    nextStep:
      `Multiply ${bottom} by that same factor.`,

    explanation:
      "Equivalent ratios use the same multiplier.",

    example:
      "If 2/3 = 6/x, multiply 3 by 3.",

    foundation:
      "A proportion states that two ratios are equal."
  });
}


function generateFractionDecimalQuestion() {
  const pairs = [
    ["1/2", 0.5],
    ["1/4", 0.25],
    ["3/4", 0.75],
    ["1/5", 0.2],
    ["2/5", 0.4],
    ["3/5", 0.6],
    ["4/5", 0.8],
    ["1/8", 0.125],
    ["3/8", 0.375],
    ["5/8", 0.625]
  ];

  const [fraction, answer] =
    randomItem(pairs);

  return createQuestion({
    id:
      `fraction-decimal-${fraction}`,

    category:
      TSIA2_CATEGORIES.QUANTITATIVE,

    skill:
      "Fractions and Decimals",

    difficulty:
      "Foundational",

    question:
      `Which decimal is equivalent to ${fraction}?`,

    choices:
      makeNumberChoices(
        answer,
        1
      ),

    answer,

    hint:
      "Divide the numerator by the denominator.",

    nextStep:
      `Calculate ${fraction.replace("/", " ÷ ")}.`,

    explanation:
      "A fraction is also a division problem.",

    example:
      "1/2 means 1 ÷ 2, which equals 0.5.",

    foundation:
      "The top number is divided by the bottom number."
  });
}


/* =========================================================
   ALGEBRAIC REASONING
   ========================================================= */

function generateLinearEquation() {
  const answer =
    randomInt(-8, 20);

  const coefficient =
    randomInt(2, 10);

  const constant =
    randomInt(1, 25);

  const result =
    coefficient * answer +
    constant;

  return createQuestion({
    id:
      `linear-${coefficient}-${constant}-${result}`,

    category:
      TSIA2_CATEGORIES.ALGEBRA,

    skill:
      "Linear Equations",

    difficulty:
      answer < 0
        ? "Intermediate"
        : "Foundational",

    question:
      `Solve for x: ${coefficient}x + ${constant} = ${result}`,

    choices:
      makeNumberChoices(
        answer,
        7,
        true
      ),

    answer,

    hint:
      `Undo the + ${constant} first.`,

    nextStep:
      `Subtract ${constant} from both sides, then divide by ${coefficient}.`,

    explanation:
      "Use opposite operations to isolate x.",

    example:
      "For 3x + 5 = 20, subtract 5 and then divide by 3.",

    foundation:
      "Solving means getting the variable by itself."
  });
}


function generateTwoSidedEquation() {
  const answer =
    randomInt(2, 12);

  const leftCoefficient =
    randomInt(4, 10);

  const rightCoefficient =
    randomInt(
      1,
      leftCoefficient - 1
    );

  const rightConstant =
    randomInt(1, 15);

  const leftConstant =
    rightCoefficient * answer +
    rightConstant -
    leftCoefficient * answer;

  const leftText =
    leftConstant >= 0
      ? `+ ${leftConstant}`
      : `- ${Math.abs(leftConstant)}`;

  const answerChoices =
    makeNumberChoices(
      answer,
      6
    );

  return createQuestion({
    id:
      `two-sided-${leftCoefficient}-${leftConstant}-${rightCoefficient}-${rightConstant}`,

    category:
      TSIA2_CATEGORIES.ALGEBRA,

    skill:
      "Two-Sided Equations",

    difficulty:
      "Advanced",

    question:
      `Solve for x: ${leftCoefficient}x ${leftText} = ${rightCoefficient}x + ${rightConstant}`,

    choices:
      answerChoices,

    answer,

    hint:
      "Move the smaller x-term to the side with the larger x-term.",

    nextStep:
      `Subtract ${rightCoefficient}x from both sides.`,

    explanation:
      "Collect variable terms on one side and constants on the other.",

    example:
      "For 5x + 2 = 2x + 11, subtract 2x first.",

    foundation:
      "Whatever operation you perform on one side must also be performed on the other."
  });
}


function generateInequalityQuestion() {
  const coefficient =
    randomInt(2, 8);

  const boundary =
    randomInt(2, 15);

  const constant =
    randomInt(1, 12);

  const result =
    coefficient * boundary +
    constant;

  const answer =
    `x < ${boundary}`;

  return createQuestion({
    id:
      `inequality-${coefficient}-${constant}-${result}`,

    category:
      TSIA2_CATEGORIES.ALGEBRA,

    skill:
      "Inequalities",

    difficulty:
      "Intermediate",

    question:
      `Solve the inequality: ${coefficient}x + ${constant} < ${result}`,

    choices:
      makeTextChoices(
        answer,
        [
          `x > ${boundary}`,
          `x ≤ ${boundary}`,
          `x ≥ ${boundary}`
        ]
      ),

    answer,

    hint:
      "Solve it like an equation while keeping the inequality symbol.",

    nextStep:
      `Subtract ${constant}, then divide by ${coefficient}.`,

    explanation:
      "Dividing by a positive number does not reverse the inequality.",

    example:
      "For 2x < 10, divide by 2 to get x < 5.",

    foundation:
      "An inequality describes a range of possible values."
  });
}


function generateDistributiveQuestion() {
  const outside =
    randomInt(2, 9);

  const inside =
    randomInt(2, 12);

  const answer =
    `${outside}x + ${outside * inside}`;

  return createQuestion({
    id:
      `distribute-${outside}-${inside}`,

    category:
      TSIA2_CATEGORIES.ALGEBRA,

    skill:
      "Distributive Property",

    difficulty:
      "Foundational",

    question:
      `Which expression is equivalent to ${outside}(x + ${inside})?`,

    choices:
      makeTextChoices(
        answer,
        [
          `${outside}x + ${inside}`,
          `${outside + inside}x`,
          `${outside * inside}x + ${inside}`
        ]
      ),

    answer,

    hint:
      `Multiply ${outside} by every term inside the parentheses.`,

    nextStep:
      `Compute ${outside} × x and ${outside} × ${inside}.`,

    explanation:
      "The outside factor multiplies each inside term.",

    example:
      "3(x + 4) becomes 3x + 12.",

    foundation:
      "The outside number is shared with everything inside."
  });
}


function generateSlopeQuestion() {
  const x1 =
    randomInt(0, 6);

  const y1 =
    randomInt(0, 10);

  const run =
    randomInt(1, 5);

  const answer =
    randomInt(1, 5);

  const x2 =
    x1 + run;

  const y2 =
    y1 + answer * run;

  return createQuestion({
    id:
      `slope-${x1}-${y1}-${x2}-${y2}`,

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
      `Use (${y2} - ${y1}) ÷ (${x2} - ${x1}).`,

    explanation:
      "Subtract the y-values and divide by the difference in x-values.",

    example:
      "From (1, 2) to (3, 6), the rise is 4 and the run is 2.",

    foundation:
      "Slope compares vertical change with horizontal change."
  });
}


function generateFunctionQuestion() {
  const coefficient =
    randomInt(2, 8);

  const constant =
    randomInt(-6, 10);

  const input =
    randomInt(-4, 8);

  const answer =
    coefficient * input +
    constant;

  const constantText =
    constant >= 0
      ? `+ ${constant}`
      : `- ${Math.abs(constant)}`;

  return createQuestion({
    id:
      `function-${coefficient}-${constant}-${input}`,

    category:
      TSIA2_CATEGORIES.ALGEBRA,

    skill:
      "Functions",

    difficulty:
      "Intermediate",

    question:
      `If f(x) = ${coefficient}x ${constantText}, what is f(${input})?`,

    choices:
      makeNumberChoices(
        answer,
        8,
        true
      ),

    answer,

    hint:
      `Replace x with ${input}.`,

    nextStep:
      `Calculate ${coefficient} × (${input}) ${constantText}.`,

    explanation:
      "Function notation asks for the output produced by the given input.",

    example:
      "If f(x) = 2x + 1, then f(3) = 2(3) + 1.",

    foundation:
      "A function takes an input and produces an output."
  });
}


function generateExponentQuestion() {
  const base =
    randomInt(2, 6);

  const firstPower =
    randomInt(2, 5);

  const secondPower =
    randomInt(2, 5);

  const answerPower =
    firstPower + secondPower;

  const answer =
    `${base}^${answerPower}`;

  return createQuestion({
    id:
      `exponent-${base}-${firstPower}-${secondPower}`,

    category:
      TSIA2_CATEGORIES.ALGEBRA,

    skill:
      "Exponents",

    difficulty:
      "Intermediate",

    question:
      `Which expression is equivalent to ${base}^${firstPower} × ${base}^${secondPower}?`,

    choices:
      makeTextChoices(
        answer,
        [
          `${base}^${firstPower * secondPower}`,
          `${base * 2}^${answerPower}`,
          `${base}^${Math.abs(firstPower - secondPower)}`
        ]
      ),

    answer,

    hint:
      "The bases are the same.",

    nextStep:
      `Add the exponents: ${firstPower} + ${secondPower}.`,

    explanation:
      "When multiplying powers with the same base, add the exponents.",

    example:
      "x² × x³ = x⁵.",

    foundation:
      "An exponent tells how many times a base is multiplied by itself."
  });
}


function generateFactoringQuestion() {
  const first =
    randomInt(2, 8);

  const second =
    randomInt(2, 8);

  const middle =
    first + second;

  const product =
    first * second;

  const answer =
    `(x + ${first})(x + ${second})`;

  return createQuestion({
    id:
      `factor-${first}-${second}`,

    category:
      TSIA2_CATEGORIES.ALGEBRA,

    skill:
      "Factoring",

    difficulty:
      "Advanced",

    question:
      `Which expression is a factorization of x² + ${middle}x + ${product}?`,

    choices:
      makeTextChoices(
        answer,
        [
          `(x + ${middle})(x + ${product})`,
          `(x - ${first})(x - ${second})`,
          `(x + 1)(x + ${product})`
        ]
      ),

    answer,

    hint:
      `Find two numbers that add to ${middle} and multiply to ${product}.`,

    nextStep:
      `Check ${first} + ${second} and ${first} × ${second}.`,

    explanation:
      "For x² + bx + c, the factor numbers add to b and multiply to c.",

    example:
      "x² + 5x + 6 factors as (x + 2)(x + 3).",

    foundation:
      "Factoring rewrites an expression as multiplication."
  });
}


function generateRadicalQuestion() {
  const root =
    randomInt(3, 15);

  const square =
    root * root;

  const answer =
    root;

  return createQuestion({
    id:
      `radical-${square}`,

    category:
      TSIA2_CATEGORIES.ALGEBRA,

    skill:
      "Radicals",

    difficulty:
      "Intermediate",

    question:
      `What is √${square}?`,

    choices:
      makeNumberChoices(
        answer,
        5
      ),

    answer,

    hint:
      `Find the number that multiplies by itself to make ${square}.`,

    nextStep:
      `Look for a number n where n × n = ${square}.`,

    explanation:
      "A square root reverses squaring.",

    example:
      "√25 = 5 because 5 × 5 = 25.",

    foundation:
      "A square is made by multiplying a number by itself."
  });
}


/* =========================================================
   GEOMETRIC AND SPATIAL REASONING
   ========================================================= */

function generateRectangleArea() {
  const length =
    randomInt(3, 24);

  const width =
    randomInt(2, 18);

  const answer =
    length * width;

  return createQuestion({
    id:
      `rectangle-area-${length}-${width}`,

    category:
      TSIA2_CATEGORIES.GEOMETRY,

    skill:
      "Area",

    difficulty:
      "Foundational",

    question:
      `A rectangle is ${length} units long and ${width} units wide. What is its area?`,

    choices:
      makeNumberChoices(
        answer,
        24
      ),

    answer,

    hint:
      "Use area = length × width.",

    nextStep:
      `Multiply ${length} × ${width}.`,

    explanation:
      "Rectangle area is length times width.",

    example:
      "A 5 by 3 rectangle has area 15.",

    foundation:
      "Area measures the flat space inside a shape."
  });
}


function generateTriangleArea() {
  const base =
    randomInt(2, 16) * 2;

  const height =
    randomInt(2, 16);

  const answer =
    base * height / 2;

  return createQuestion({
    id:
      `triangle-area-${base}-${height}`,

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
        25
      ),

    answer,

    hint:
      "Use 1/2 × base × height.",

    nextStep:
      `Compute ${base} × ${height}, then divide by 2.`,

    explanation:
      "A triangle occupies half the area of a matching rectangle.",

    example:
      "Base 10 and height 4 gives 10 × 4 ÷ 2.",

    foundation:
      "Triangle area uses the base and perpendicular height."
  });
}


function generatePerimeterQuestion() {
  const length =
    randomInt(4, 20);

  const width =
    randomInt(3, 15);

  const answer =
    2 * length + 2 * width;

  return createQuestion({
    id:
      `perimeter-${length}-${width}`,

    category:
      TSIA2_CATEGORIES.GEOMETRY,

    skill:
      "Perimeter",

    difficulty:
      "Foundational",

    question:
      `A rectangle is ${length} units long and ${width} units wide. What is its perimeter?`,

    choices:
      makeNumberChoices(
        answer,
        15
      ),

    answer,

    hint:
      "Add all four sides.",

    nextStep:
      `Use 2(${length}) + 2(${width}).`,

    explanation:
      "Perimeter measures distance around a shape.",

    example:
      "A 5 by 3 rectangle has perimeter 5 + 3 + 5 + 3.",

    foundation:
      "Perimeter is the total length around the outside."
  });
}


function generateCircleAreaQuestion() {
  const radius =
    randomInt(2, 12);

  const coefficient =
    radius * radius;

  const answer =
    `${coefficient}π`;

  return createQuestion({
    id:
      `circle-area-${radius}`,

    category:
      TSIA2_CATEGORIES.GEOMETRY,

    skill:
      "Circle Area",

    difficulty:
      "Intermediate",

    question:
      `A circle has radius ${radius}. What is its area in terms of π?`,

    choices:
      makeTextChoices(
        answer,
        [
          `${radius * 2}π`,
          `${radius}π`,
          `${coefficient * 2}π`
        ]
      ),

    answer,

    hint:
      "Use A = πr².",

    nextStep:
      `Square the radius: ${radius}².`,

    explanation:
      "Circle area is π multiplied by the radius squared.",

    example:
      "A circle with radius 3 has area 9π.",

    foundation:
      "The radius runs from the center to the edge."
  });
}


function generateVolumeQuestion() {
  const length =
    randomInt(2, 12);

  const width =
    randomInt(2, 10);

  const height =
    randomInt(2, 9);

  const answer =
    length * width * height;

  return createQuestion({
    id:
      `volume-${length}-${width}-${height}`,

    category:
      TSIA2_CATEGORIES.GEOMETRY,

    skill:
      "Volume",

    difficulty:
      "Intermediate",

    question:
      `A rectangular prism has length ${length}, width ${width}, and height ${height}. What is its volume?`,

    choices:
      makeNumberChoices(
        answer,
        30
      ),

    answer,

    hint:
      "Use length × width × height.",

    nextStep:
      `Multiply ${length} × ${width} × ${height}.`,

    explanation:
      "Volume measures the space inside a three-dimensional object.",

    example:
      "A 3 by 4 by 5 prism has volume 60.",

    foundation:
      "Volume counts three-dimensional space."
  });
}


function generateUnitConversionQuestion() {
  const feet =
    randomInt(2, 25);

  const answer =
    feet * 12;

  return createQuestion({
    id:
      `conversion-feet-${feet}`,

    category:
      TSIA2_CATEGORIES.GEOMETRY,

    skill:
      "Unit Conversions",

    difficulty:
      "Foundational",

    question:
      `How many inches are in ${feet} feet?`,

    choices:
      makeNumberChoices(
        answer,
        24
      ),

    answer,

    hint:
      "One foot equals 12 inches.",

    nextStep:
      `Multiply ${feet} × 12.`,

    explanation:
      "Convert feet to inches by multiplying by 12.",

    example:
      "Three feet equals 3 × 12 = 36 inches.",

    foundation:
      "A conversion changes units without changing the actual length."
  });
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
    randomInt(1, 4);

  const firstLeg =
    triple[0] * scale;

  const secondLeg =
    triple[1] * scale;

  const answer =
    triple[2] * scale;

  return createQuestion({
    id:
      `right-triangle-${firstLeg}-${secondLeg}`,

    category:
      TSIA2_CATEGORIES.GEOMETRY,

    skill:
      "Right Triangles",

    difficulty:
      "Intermediate",

    question:
      `A right triangle has legs measuring ${firstLeg} and ${secondLeg}. What is the hypotenuse?`,

    choices:
      makeNumberChoices(
        answer,
        10
      ),

    answer,

    hint:
      "Use a² + b² = c².",

    nextStep:
      `Calculate ${firstLeg}² + ${secondLeg}².`,

    explanation:
      "Add the squares of the legs and take the square root.",

    example:
      "For 3 and 4, 3² + 4² = 25, so c = 5.",

    foundation:
      "The hypotenuse is the longest side across from the right angle."
  });
}


/* =========================================================
   PROBABILITY AND STATISTICS
   ========================================================= */

function generateMeanQuestion() {
  const answer =
    randomInt(6, 25);

  const firstDifference =
    randomInt(1, 6);

  const secondDifference =
    randomInt(1, 6);

  const values = [
    answer - firstDifference,
    answer + firstDifference,
    answer - secondDifference,
    answer + secondDifference
  ];

  return createQuestion({
    id:
      `mean-${values.join("-")}`,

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
      "Add the values and divide by how many values there are.",

    nextStep:
      `Add the four numbers, then divide by 4.`,

    explanation:
      "Mean is the total divided by the number of values.",

    example:
      "For 4, 6, 8, 10, add to get 28 and divide by 4.",

    foundation:
      "Mean is another word for average."
  });
}


function generateMedianQuestion() {
  const values =
    shuffle([
      randomInt(1, 8),
      randomInt(9, 15),
      randomInt(16, 22),
      randomInt(23, 30),
      randomInt(31, 40)
    ]);

  const sorted =
    [...values].sort(
      (a, b) => a - b
    );

  const answer =
    sorted[2];

  return createQuestion({
    id:
      `median-${sorted.join("-")}`,

    category:
      TSIA2_CATEGORIES.STATISTICS,

    skill:
      "Median",

    difficulty:
      "Foundational",

    question:
      `What is the median of ${values.join(", ")}?`,

    choices:
      makeNumberChoices(
        answer,
        7
      ),

    answer,

    hint:
      "Put the numbers in order from least to greatest.",

    nextStep:
      "Find the number in the middle position.",

    explanation:
      "The median is the middle value after sorting.",

    example:
      "For 2, 5, 9, the median is 5.",

    foundation:
      "Median means the middle number."
  });
}


function generateRangeQuestion() {
  const lowest =
    randomInt(1, 15);

  const answer =
    randomInt(5, 25);

  const highest =
    lowest + answer;

  const values =
    shuffle([
      lowest,
      randomInt(lowest, highest),
      randomInt(lowest, highest),
      highest
    ]);

  return createQuestion({
    id:
      `range-${values.join("-")}`,

    category:
      TSIA2_CATEGORIES.STATISTICS,

    skill:
      "Range",

    difficulty:
      "Foundational",

    question:
      `What is the range of ${values.join(", ")}?`,

    choices:
      makeNumberChoices(
        answer,
        7
      ),

    answer,

    hint:
      "Find the largest and smallest values.",

    nextStep:
      `Subtract ${lowest} from ${highest}.`,

    explanation:
      "Range = maximum − minimum.",

    example:
      "For 3, 7, 12, the range is 12 − 3.",

    foundation:
      "Range tells how far apart the largest and smallest values are."
  });
}


function generateProbabilityQuestion() {
  const favorable =
    randomInt(2, 10);

  const other =
    randomInt(2, 10);

  const total =
    favorable + other;

  const answer =
    simplifyFraction(
      favorable,
      total
    );

  const wrongAnswers = [
    simplifyFraction(
      other,
      total
    ),
    `${favorable}/${other}`,
    `${total}/${favorable}`,
    `${other}/${favorable}`
  ];

  return createQuestion({
    id:
      `probability-${favorable}-${other}`,

    category:
      TSIA2_CATEGORIES.STATISTICS,

    skill:
      "Probability",

    difficulty:
      "Intermediate",

    question:
      `A bag has ${favorable} red marbles and ${other} blue marbles. What is the probability of choosing a red marble?`,

    choices:
      makeTextChoices(
        answer,
        wrongAnswers
      ),

    answer,

    hint:
      "Use favorable outcomes divided by total outcomes.",

    nextStep:
      `Add ${favorable} + ${other} to find the total.`,

    explanation:
      `${favorable} outcomes are favorable out of ${total} total outcomes.`,

    example:
      "Three red out of five total gives probability 3/5.",

    foundation:
      "Probability compares desired outcomes with all possible outcomes."
  });
}


function generateWeightedMeanQuestion() {
  const firstCount =
    randomInt(2, 8);

  const secondCount =
    randomInt(2, 8);

  const firstAverage =
    randomInt(60, 80);

  const secondAverage =
    randomInt(81, 98);

  const total =
    firstCount +
    secondCount;

  const answer =
    roundNumber(
      (
        firstCount *
        firstAverage +
        secondCount *
        secondAverage
      ) / total,
      1
    );

  return createQuestion({
    id:
      `weighted-${firstCount}-${firstAverage}-${secondCount}-${secondAverage}`,

    category:
      TSIA2_CATEGORIES.STATISTICS,

    skill:
      "Weighted Mean",

    difficulty:
      "Advanced",

    question:
      `${firstCount} students have an average score of ${firstAverage}, and ${secondCount} students have an average score of ${secondAverage}. What is the combined average?`,

    choices:
      makeNumberChoices(
        answer,
        8
      ),

    answer,

    hint:
      "The two group averages cannot simply be averaged unless the groups are the same size.",

    nextStep:
      `Find ${firstCount} × ${firstAverage} and ${secondCount} × ${secondAverage}. Add the results and divide by ${total}.`,

    explanation:
      "A weighted mean gives each group influence based on its size.",

    example:
      "Multiply each average by its group count before combining the groups.",

    foundation:
      "Larger groups contribute more to a combined average."
  });
}


/* =========================================================
   GENERATOR MAPS
   ========================================================= */

const SKILL_GENERATORS = {
  "Percent": [
    generatePercentQuestion,
    generatePercentChangeQuestion
  ],

  "Rates": [
    generateRateQuestion,
    generateUnitRateQuestion
  ],

  "Proportions": [
    generateProportionQuestion,
    generateRatioQuestion
  ],

  "Linear Equations": [
    generateLinearEquation,
    generateTwoSidedEquation
  ],

  "Distributive Property": [
    generateDistributiveQuestion
  ],

  "Slope": [
    generateSlopeQuestion
  ],

  "Area": [
    generateRectangleArea,
    generateCircleAreaQuestion
  ],

  "Triangle Area": [
    generateTriangleArea
  ],

  "Right Triangles": [
    generatePythagoreanQuestion
  ],

  "Mean": [
    generateMeanQuestion,
    generateWeightedMeanQuestion
  ],

  "Probability": [
    generateProbabilityQuestion
  ],

  "Range": [
    generateRangeQuestion
  ]
};


const CATEGORY_GENERATORS = {
  [TSIA2_CATEGORIES.QUANTITATIVE]: [
    generatePercentQuestion,
    generatePercentChangeQuestion,
    generateRateQuestion,
    generateUnitRateQuestion,
    generateRatioQuestion,
    generateProportionQuestion,
    generateFractionDecimalQuestion
  ],

  [TSIA2_CATEGORIES.ALGEBRA]: [
    generateLinearEquation,
    generateTwoSidedEquation,
    generateInequalityQuestion,
    generateDistributiveQuestion,
    generateSlopeQuestion,
    generateFunctionQuestion,
    generateExponentQuestion,
    generateFactoringQuestion,
    generateRadicalQuestion
  ],

  [TSIA2_CATEGORIES.GEOMETRY]: [
    generateRectangleArea,
    generateTriangleArea,
    generatePerimeterQuestion,
    generateCircleAreaQuestion,
    generateVolumeQuestion,
    generateUnitConversionQuestion,
    generatePythagoreanQuestion
  ],

  [TSIA2_CATEGORIES.STATISTICS]: [
    generateMeanQuestion,
    generateMedianQuestion,
    generateRangeQuestion,
    generateProbabilityQuestion,
    generateWeightedMeanQuestion
  ]
};


const ALL_GENERATORS =
  Object.values(
    CATEGORY_GENERATORS
  ).flat();


/* =========================================================
   UNUSED QUESTION SELECTION
   ========================================================= */

function generateUnusedQuestion(
  generator
) {
  const MAX_ATTEMPTS = 300;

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
   DIFFICULTY SELECTION
   ========================================================= */

function generateByDifficulty(
  generators,
  desiredDifficulty
) {
  for (
    let attempt = 0;
    attempt < 100;
    attempt++
  ) {
    const generator =
      randomItem(generators);

    const question =
      generator();

    if (
      question.difficulty ===
      desiredDifficulty &&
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

  return generateUnusedQuestion(
    randomItem(generators)
  );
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
      questions.push(
        generateByDifficulty(
          generators,
          "Foundational"
        )
      );

      questions.push(
        generateByDifficulty(
          generators,
          "Foundational"
        )
      );

      questions.push(
        generateByDifficulty(
          generators,
          "Intermediate"
        )
      );

      questions.push(
        generateByDifficulty(
          generators,
          "Intermediate"
        )
      );

      questions.push(
        generateByDifficulty(
          generators,
          "Advanced"
        )
      );
    }
  );

  return shuffle(questions);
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

  if (!generators) {
    return generateUnusedQuestion(
      randomItem(
        ALL_GENERATORS
      )
    );
  }

  return generateUnusedQuestion(
    randomItem(generators)
  );
}


/* =========================================================
   SKILL PRACTICE
   ========================================================= */

function generateSkillPracticeQuestion(
  skill
) {
  const generators =
    SKILL_GENERATORS[
      skill
    ];

  if (!generators) {
    return generateUnusedQuestion(
      randomItem(
        ALL_GENERATORS
      )
    );
  }

  return generateUnusedQuestion(
    randomItem(generators)
  );
}


/* =========================================================
   SKILL + DIFFICULTY PRACTICE
   ========================================================= */

function generateSkillQuestionByDifficulty(
  skill,
  difficulty
) {
  const generators =
    SKILL_GENERATORS[
      skill
    ];

  if (!generators) {
    return generateUnusedQuestion(
      randomItem(
        ALL_GENERATORS
      )
    );
  }

  return generateByDifficulty(
    generators,
    difficulty
  );
}


/* =========================================================
   RESET HISTORY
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
   EXPOSE ENGINE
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

  generateSkillQuestionByDifficulty,

  resetQuestionHistory
};
