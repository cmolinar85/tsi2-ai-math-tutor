/* =========================================================
   TSIA2 AI MATH TUTOR
   COMPLETE QUESTION ENGINE V3
   TRUE ADAPTIVE DIFFICULTY
   ========================================================= */

"use strict";


/* =========================================================
   CORE SETTINGS
   ========================================================= */

const TEST_LENGTH = 20;

const QUESTION_HISTORY_KEY =
  "tsi2_seen_questions_v3";

const DIFFICULTIES = [
  "Foundational",
  "Intermediate",
  "Advanced"
];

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


/* =========================================================
   GENERAL HELPERS
   ========================================================= */

function randomInt(
  minimum,
  maximum
) {

  return Math.floor(
    Math.random() *
    (
      maximum -
      minimum +
      1
    )
  ) + minimum;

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
  decimalPlaces = 2
) {

  const multiplier =
    Math.pow(
      10,
      decimalPlaces
    );


  return Math.round(
    value * multiplier
  ) / multiplier;

}


function greatestCommonFactor(
  firstNumber,
  secondNumber
) {

  let first =
    Math.abs(
      firstNumber
    );

  let second =
    Math.abs(
      secondNumber
    );


  while (second) {

    const remainder =
      first % second;


    first =
      second;

    second =
      remainder;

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


function normalizeDifficulty(
  difficulty
) {

  return DIFFICULTIES.includes(
    difficulty
  )
    ? difficulty
    : "Intermediate";

}


/* =========================================================
   QUESTION HISTORY
   ========================================================= */

function loadQuestionHistory() {

  try {

    const saved =
      localStorage.getItem(
        QUESTION_HISTORY_KEY
      );


    if (!saved) {

      return new Set();

    }


    const parsed =
      JSON.parse(
        saved
      );


    return Array.isArray(
      parsed
    )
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
  loadQuestionHistory();

let sessionQuestionHistory =
  new Set();


function questionAlreadyUsed(
  questionId
) {

  return (
    savedQuestionHistory.has(
      questionId
    ) ||
    sessionQuestionHistory.has(
      questionId
    )
  );

}


function rememberQuestion(
  questionId
) {

  savedQuestionHistory.add(
    questionId
  );

  sessionQuestionHistory.add(
    questionId
  );


  try {

    const recentHistory =
      Array.from(
        savedQuestionHistory
      ).slice(
        -4000
      );


    localStorage.setItem(
      QUESTION_HISTORY_KEY,
      JSON.stringify(
        recentHistory
      )
    );

  } catch (error) {

    console.warn(
      "Question history could not be saved."
    );

  }

}


/* =========================================================
   ANSWER-CHOICE HELPERS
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
    attempts < 250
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
          ) / 10,
          2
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


  let fallback =
    1;


  while (
    choices.size < 4
  ) {

    const fallbackAnswer =
      Number.isInteger(
        correctAnswer
      )
        ? correctAnswer +
          fallback
        : roundNumber(
            correctAnswer +
            fallback,
            2
          );


    if (
      allowNegative ||
      fallbackAnswer >= 0
    ) {

      choices.add(
        fallbackAnswer
      );

    }


    fallback++;

  }


  return shuffle(
    Array.from(
      choices
    )
  );

}


function makeTextChoices(
  correctAnswer,
  wrongAnswers
) {

  const uniqueChoices =
    new Set([
      String(
        correctAnswer
      )
    ]);


  wrongAnswers.forEach(
    wrongAnswer => {

      if (
        uniqueChoices.size <
        4
      ) {

        uniqueChoices.add(
          String(
            wrongAnswer
          )
        );

      }

    }
  );


  let fallback =
    1;


  while (
    uniqueChoices.size < 4
  ) {

    uniqueChoices.add(
      `Choice ${fallback}`
    );

    fallback++;

  }


  return shuffle(
    Array.from(
      uniqueChoices
    )
  );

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

    difficulty:
      normalizeDifficulty(
        difficulty
      ),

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
   1. PERCENT
   ========================================================= */

function generatePercentQuestion(
  requestedDifficulty
) {

  const difficulty =
    normalizeDifficulty(
      requestedDifficulty
    );


  if (
    difficulty ===
    "Foundational"
  ) {

    const percent =
      randomItem([
        10,
        20,
        25,
        50,
        75
      ]);


    const whole =
      randomInt(
        2,
        20
      ) * 10;


    const answer =
      roundNumber(
        whole *
        percent /
        100
      );


    return createQuestion({

      id:
        `percent-foundational-${percent}-${whole}`,

      category:
        TSIA2_CATEGORIES.QUANTITATIVE,

      skill:
        "Percent",

      difficulty,

      question:
        `What is ${percent}% of ${whole}?`,

      choices:
        makeNumberChoices(
          answer,
          12
        ),

      answer,

      hint:
        `Change ${percent}% into a decimal.`,

      nextStep:
        `Multiply ${whole} × ${percent / 100}.`,

      explanation:
        "Percent means an amount out of 100.",

      example:
        "For example, 25% of 80 is 0.25 × 80.",

      foundation:
        "A percent compares an amount with 100."

    });

  }


  if (
    difficulty ===
    "Intermediate"
  ) {

    const originalPrice =
      randomInt(
        4,
        30
      ) * 10;


    const discount =
      randomItem([
        10,
        15,
        20,
        25,
        30,
        40
      ]);


    const discountAmount =
      roundNumber(
        originalPrice *
        discount /
        100
      );


    const answer =
      roundNumber(
        originalPrice -
        discountAmount
      );


    return createQuestion({

      id:
        `percent-intermediate-${originalPrice}-${discount}`,

      category:
        TSIA2_CATEGORIES.QUANTITATIVE,

      skill:
        "Percent",

      difficulty,

      question:
        `An item costs $${originalPrice} and is discounted by ${discount}%. What is the sale price?`,

      choices:
        makeNumberChoices(
          answer,
          25
        ),

      answer,

      hint:
        "First find the amount of the discount.",

      nextStep:
        `Calculate ${originalPrice} × ${discount / 100}, then subtract the result from ${originalPrice}.`,

      explanation:
        "A discount is subtracted from the original price.",

      example:
        "A 20% discount on $100 takes away $20, leaving $80.",

      foundation:
        "A discount means the price becomes smaller."

    });

  }


  const originalValue =
    randomInt(
      5,
      25
    ) * 10;


  const percentIncrease =
    randomItem([
      12,
      15,
      18,
      22,
      28,
      35
    ]);


  const increasedValue =
    roundNumber(
      originalValue *
      (
        1 +
        percentIncrease /
        100
      ),
      2
    );


  const secondChange =
    randomItem([
      5,
      10,
      12,
      15
    ]);


  const answer =
    roundNumber(
      increasedValue *
      (
        1 -
        secondChange /
        100
      ),
      2
    );


  return createQuestion({

    id:
      `percent-advanced-${originalValue}-${percentIncrease}-${secondChange}`,

    category:
      TSIA2_CATEGORIES.QUANTITATIVE,

    skill:
      "Percent",

    difficulty,

    question:
      `A value of ${originalValue} increases by ${percentIncrease}% and then decreases by ${secondChange}%. What is the final value?`,

    choices:
      makeNumberChoices(
        answer,
        25
      ),

    answer,

    hint:
      "Apply the two percent changes one at a time.",

    nextStep:
      `First multiply ${originalValue} by ${1 + percentIncrease / 100}. Then multiply that result by ${1 - secondChange / 100}.`,

    explanation:
      "Successive percent changes use the updated value after the first change.",

    example:
      "A 10% increase followed by a 10% decrease does not return to the original value.",

    foundation:
      "Each percent change is based on the value that exists at that moment."

  });

}


/* =========================================================
   2. RATES
   ========================================================= */

function generateRatesQuestion(
  requestedDifficulty
) {

  const difficulty =
    normalizeDifficulty(
      requestedDifficulty
    );


  if (
    difficulty ===
    "Foundational"
  ) {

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
      rate *
      time;


    return createQuestion({

      id:
        `rates-foundational-${rate}-${time}`,

      category:
        TSIA2_CATEGORIES.QUANTITATIVE,

      skill:
        "Rates",

      difficulty,

      question:
        `A machine makes ${rate} parts per minute. How many parts does the machine make in ${time} minutes?`,

      choices:
        makeNumberChoices(
          answer,
          18
        ),

      answer,

      hint:
        "Multiply the amount made each minute by the number of minutes.",

      nextStep:
        `Use ${rate} × ${time}.`,

      explanation:
        "Rate × time gives the total amount.",

      example:
        "Five parts per minute for four minutes gives 5 × 4.",

      foundation:
        "A rate tells how much happens during one unit."

    });

  }


  if (
    difficulty ===
    "Intermediate"
  ) {

    const numberOfItems =
      randomInt(
        3,
        12
      );


    const unitCost =
      randomInt(
        2,
        18
      );


    const totalCost =
      numberOfItems *
      unitCost;


    const requestedItems =
      randomInt(
        2,
        10
      );


    const answer =
      requestedItems *
      unitCost;


    return createQuestion({

      id:
        `rates-intermediate-${numberOfItems}-${totalCost}-${requestedItems}`,

      category:
        TSIA2_CATEGORIES.QUANTITATIVE,

      skill:
        "Rates",

      difficulty,

      question:
        `${numberOfItems} identical items cost $${totalCost}. At the same rate, how much will ${requestedItems} items cost?`,

      choices:
        makeNumberChoices(
          answer,
          15
        ),

      answer,

      hint:
        "Find the price of one item first.",

      nextStep:
        `Divide ${totalCost} by ${numberOfItems}, then multiply by ${requestedItems}.`,

      explanation:
        "Find the unit rate before scaling to a new quantity.",

      example:
        "If 4 items cost $20, one item costs $5.",

      foundation:
        "A unit rate tells the amount for exactly one unit."

    });

  }


  const firstRate =
    randomInt(
      3,
      10
    );


  const secondRate =
    randomInt(
      2,
      8
    );


  const firstHours =
    randomInt(
      2,
      6
    );


  const secondHours =
    randomInt(
      2,
      6
    );


  const totalDistance =
    firstRate *
    firstHours +
    secondRate *
    secondHours;


  const totalTime =
    firstHours +
    secondHours;


  const answer =
    roundNumber(
      totalDistance /
      totalTime,
      2
    );


  return createQuestion({

    id:
      `rates-advanced-${firstRate}-${firstHours}-${secondRate}-${secondHours}`,

    category:
      TSIA2_CATEGORIES.QUANTITATIVE,

    skill:
      "Rates",

    difficulty,

    question:
      `A cyclist travels at ${firstRate} miles per hour for ${firstHours} hours, then at ${secondRate} miles per hour for ${secondHours} hours. What is the cyclist's average speed for the entire trip?`,

    choices:
      makeNumberChoices(
        answer,
        5
      ),

    answer,

    hint:
      "Average speed equals total distance divided by total time.",

    nextStep:
      `Find both distances, add them, and divide by ${totalTime} total hours.`,

    explanation:
      "The two speeds cannot simply be averaged unless the travel times are equal.",

    example:
      "Calculate each part of the trip separately before combining them.",

    foundation:
      "Average speed compares the full distance with the full time."

  });

}


/* =========================================================
   3. PROPORTIONS
   ========================================================= */

function generateProportionsQuestion(
  requestedDifficulty
) {

  const difficulty =
    normalizeDifficulty(
      requestedDifficulty
    );


  if (
    difficulty ===
    "Foundational"
  ) {

    const first =
      randomInt(
        2,
        10
      );


    const second =
      randomInt(
        2,
        10
      );


    const scale =
      randomInt(
        2,
        6
      );


    const answer =
      second *
      scale;


    return createQuestion({

      id:
        `proportions-foundational-${first}-${second}-${scale}`,

      category:
        TSIA2_CATEGORIES.QUANTITATIVE,

      skill:
        "Proportions",

      difficulty,

      question:
        `Solve the proportion: ${first}/${second} = ${first * scale}/x`,

      choices:
        makeNumberChoices(
          answer,
          8
        ),

      answer,

      hint:
        `Find what multiplied ${first} to produce ${first * scale}.`,

      nextStep:
        `Multiply ${second} by the same number.`,

      explanation:
        "Equivalent ratios use the same scale factor.",

      example:
        "If 2/3 = 6/x, multiply 3 by 3.",

      foundation:
        "A proportion states that two ratios are equal."

    });

  }


  if (
    difficulty ===
    "Intermediate"
  ) {

    const scaleDistance =
      randomInt(
        2,
        8
      );


    const realDistance =
      randomInt(
        10,
        40
      );


    const mapDistance =
      randomInt(
        2,
        10
      );


    const answer =
      roundNumber(
        realDistance *
        mapDistance /
        scaleDistance,
        2
      );


    return createQuestion({

      id:
        `proportions-intermediate-${scaleDistance}-${realDistance}-${mapDistance}`,

      category:
        TSIA2_CATEGORIES.QUANTITATIVE,

      skill:
        "Proportions",

      difficulty,

      question:
        `On a map, ${scaleDistance} centimeters represents ${realDistance} miles. How many miles does ${mapDistance} centimeters represent?`,

      choices:
        makeNumberChoices(
          answer,
          15
        ),

      answer,

      hint:
        "Set up equivalent ratios using map distance over real distance.",

      nextStep:
        `Use ${scaleDistance}/${realDistance} = ${mapDistance}/x.`,

      explanation:
        "The map and real-world measurements must use the same scale factor.",

      example:
        "If 2 cm represents 10 miles, then 4 cm represents 20 miles.",

      foundation:
        "Scale drawings use proportional relationships."

    });

  }


  const firstWorkerCount =
    randomInt(
      2,
      6
    );


  const firstTime =
    randomInt(
      8,
      20
    );


  const secondWorkerCount =
    randomInt(
      firstWorkerCount + 1,
      firstWorkerCount + 6
    );


  const answer =
    roundNumber(
      firstWorkerCount *
      firstTime /
      secondWorkerCount,
      2
    );


  return createQuestion({

    id:
      `proportions-advanced-${firstWorkerCount}-${firstTime}-${secondWorkerCount}`,

    category:
      TSIA2_CATEGORIES.QUANTITATIVE,

    skill:
      "Proportions",

    difficulty,

    question:
      `${firstWorkerCount} workers can complete a job in ${firstTime} hours. At the same individual work rate, how many hours should ${secondWorkerCount} workers need?`,

    choices:
      makeNumberChoices(
        answer,
        6
      ),

    answer,

    hint:
      "More workers should require less time.",

    nextStep:
      `Use the inverse relationship: ${firstWorkerCount} × ${firstTime} = ${secondWorkerCount} × x.`,

    explanation:
      "When worker count increases at the same rate, required time decreases.",

    example:
      "If twice as many workers perform the same job, the time is cut in half.",

    foundation:
      "Inverse proportions move in opposite directions."

  });

}


/* =========================================================
   4. LINEAR EQUATIONS
   ========================================================= */

function generateLinearEquationsQuestion(
  requestedDifficulty
) {

  const difficulty =
    normalizeDifficulty(
      requestedDifficulty
    );


  if (
    difficulty ===
    "Foundational"
  ) {

    const answer =
      randomInt(
        2,
        15
      );


    const constant =
      randomInt(
        2,
        20
      );


    const result =
      answer +
      constant;


    return createQuestion({

      id:
        `linear-foundational-${constant}-${result}`,

      category:
        TSIA2_CATEGORIES.ALGEBRA,

      skill:
        "Linear Equations",

      difficulty,

      question:
        `Solve for x: x + ${constant} = ${result}`,

      choices:
        makeNumberChoices(
          answer,
          6
        ),

      answer,

      hint:
        `Undo the + ${constant}.`,

      nextStep:
        `Subtract ${constant} from both sides.`,

      explanation:
        "Use the opposite operation to isolate x.",

      example:
        "For x + 5 = 12, subtract 5.",

      foundation:
        "Solving means getting the variable by itself."

    });

  }


  if (
    difficulty ===
    "Intermediate"
  ) {

    const answer =
      randomInt(
        -8,
        18
      );


    const coefficient =
      randomInt(
        2,
        9
      );


    const constant =
      randomInt(
        2,
        20
      );


    const result =
      coefficient *
      answer +
      constant;


    return createQuestion({

      id:
        `linear-intermediate-${coefficient}-${constant}-${result}`,

      category:
        TSIA2_CATEGORIES.ALGEBRA,

      skill:
        "Linear Equations",

      difficulty,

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
        `Subtract ${constant}, then divide by ${coefficient}.`,

      explanation:
        "Reverse the order of operations to isolate x.",

      example:
        "For 3x + 5 = 20, subtract 5 and divide by 3.",

      foundation:
        "Both sides of an equation must remain equal."

    });

  }


  const answer =
    randomInt(
      2,
      15
    );


  const leftCoefficient =
    randomInt(
      5,
      12
    );


  const rightCoefficient =
    randomInt(
      1,
      leftCoefficient - 1
    );


  const rightConstant =
    randomInt(
      3,
      24
    );


  const leftConstant =
    rightCoefficient *
    answer +
    rightConstant -
    leftCoefficient *
    answer;


  const leftConstantText =
    leftConstant >= 0
      ? `+ ${leftConstant}`
      : `- ${Math.abs(leftConstant)}`;


  return createQuestion({

    id:
      `linear-advanced-${leftCoefficient}-${leftConstant}-${rightCoefficient}-${rightConstant}`,

    category:
      TSIA2_CATEGORIES.ALGEBRA,

    skill:
      "Linear Equations",

    difficulty,

    question:
      `Solve for x: ${leftCoefficient}x ${leftConstantText} = ${rightCoefficient}x + ${rightConstant}`,

    choices:
      makeNumberChoices(
        answer,
        7
      ),

    answer,

    hint:
      "Move the smaller x-term to the side containing the larger x-term.",

    nextStep:
      `Subtract ${rightCoefficient}x from both sides.`,

    explanation:
      "Collect variable terms on one side and constants on the other.",

    example:
      "For 5x + 2 = 2x + 11, subtract 2x first.",

    foundation:
      "Perform the same operation on both sides."

  });

}


/* =========================================================
   5. DISTRIBUTIVE PROPERTY
   ========================================================= */

function generateDistributivePropertyQuestion(
  requestedDifficulty
) {

  const difficulty =
    normalizeDifficulty(
      requestedDifficulty
    );


  if (
    difficulty ===
    "Foundational"
  ) {

    const outside =
      randomInt(
        2,
        8
      );


    const inside =
      randomInt(
        2,
        12
      );


    const answer =
      `${outside}x + ${outside * inside}`;


    return createQuestion({

      id:
        `distributive-foundational-${outside}-${inside}`,

      category:
        TSIA2_CATEGORIES.ALGEBRA,

      skill:
        "Distributive Property",

      difficulty,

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
        `Multiply ${outside} by both terms inside.`,

      nextStep:
        `Calculate ${outside} × x and ${outside} × ${inside}.`,

      explanation:
        "The outside factor multiplies every inside term.",

      example:
        "3(x + 4) becomes 3x + 12.",

      foundation:
        "The outside number is shared with everything inside."

    });

  }


  if (
    difficulty ===
    "Intermediate"
  ) {

    const outside =
      randomInt(
        2,
        8
      );


    const coefficient =
      randomInt(
        2,
        7
      );


    const constant =
      randomInt(
        2,
        10
      );


    const xCoefficient =
      outside *
      coefficient;


    const resultConstant =
      outside *
      constant;


    const answer =
      `${xCoefficient}x - ${resultConstant}`;


    return createQuestion({

      id:
        `distributive-intermediate-${outside}-${coefficient}-${constant}`,

      category:
        TSIA2_CATEGORIES.ALGEBRA,

      skill:
        "Distributive Property",

      difficulty,

      question:
        `Which expression is equivalent to ${outside}(${coefficient}x - ${constant})?`,

      choices:
        makeTextChoices(
          answer,
          [
            `${xCoefficient}x - ${constant}`,
            `${outside + coefficient}x - ${resultConstant}`,
            `${xCoefficient}x + ${resultConstant}`
          ]
        ),

      answer,

      hint:
        "Distribute the outside number to both terms, including the negative term.",

      nextStep:
        `Calculate ${outside} × ${coefficient}x and ${outside} × (-${constant}).`,

      explanation:
        "The sign attached to each term must be preserved while distributing.",

      example:
        "2(3x - 4) becomes 6x - 8.",

      foundation:
        "A negative sign belongs to the term that follows it."

    });

  }


  const firstOutside =
    randomInt(
      2,
      7
    );


  const secondOutside =
    randomInt(
      2,
      7
    );


  const firstConstant =
    randomInt(
      2,
      9
    );


  const secondConstant =
    randomInt(
      2,
      9
    );


  const xCoefficient =
    firstOutside +
    secondOutside;


  const resultConstant =
    firstOutside *
    firstConstant -
    secondOutside *
    secondConstant;


  const sign =
    resultConstant >= 0
      ? "+"
      : "-";


  const answer =
    `${xCoefficient}x ${sign} ${Math.abs(resultConstant)}`;


  return createQuestion({

    id:
      `distributive-advanced-${firstOutside}-${firstConstant}-${secondOutside}-${secondConstant}`,

    category:
      TSIA2_CATEGORIES.ALGEBRA,

    skill:
      "Distributive Property",

    difficulty,

    question:
      `Simplify: ${firstOutside}(x + ${firstConstant}) + ${secondOutside}(x - ${secondConstant})`,

    choices:
      makeTextChoices(
        answer,
        [
          `${xCoefficient}x + ${firstConstant + secondConstant}`,
          `${firstOutside * secondOutside}x ${sign} ${Math.abs(resultConstant)}`,
          `${xCoefficient + 1}x ${sign} ${Math.abs(resultConstant)}`
        ]
      ),

    answer,

    hint:
      "Distribute through both sets of parentheses before combining like terms.",

    nextStep:
      `Expand to ${firstOutside}x + ${firstOutside * firstConstant} + ${secondOutside}x - ${secondOutside * secondConstant}.`,

    explanation:
      "After distributing, combine the x-terms and then combine the constants.",

    example:
      "2(x + 3) + 3(x - 1) becomes 2x + 6 + 3x - 3.",

    foundation:
      "Like terms have the same variable part."

  });

}


/* =========================================================
   6. SLOPE
   ========================================================= */

function generateSlopeQuestion(
  requestedDifficulty
) {

  const difficulty =
    normalizeDifficulty(
      requestedDifficulty
    );


  if (
    difficulty ===
    "Foundational"
  ) {

    const answer =
      randomInt(
        -5,
        6
      );


    const intercept =
      randomInt(
        -8,
        10
      );


    const interceptText =
      intercept >= 0
        ? `+ ${intercept}`
        : `- ${Math.abs(intercept)}`;


    return createQuestion({

      id:
        `slope-foundational-${answer}-${intercept}`,

      category:
        TSIA2_CATEGORIES.ALGEBRA,

      skill:
        "Slope",

      difficulty,

      question:
        `What is the slope of the line y = ${answer}x ${interceptText}?`,

      choices:
        makeNumberChoices(
          answer,
          5,
          true
        ),

      answer,

      hint:
        "In y = mx + b, the slope is m.",

      nextStep:
        "Find the number multiplying x.",

      explanation:
        "Slope-intercept form is y = mx + b.",

      example:
        "In y = 3x + 2, the slope is 3.",

      foundation:
        "Slope tells how steep a line is."

    });

  }


  if (
    difficulty ===
    "Intermediate"
  ) {

    const x1 =
      randomInt(
        -4,
        6
      );


    const y1 =
      randomInt(
        -5,
        10
      );


    const run =
      randomInt(
        1,
        5
      );


    const answer =
      randomInt(
        -5,
        6
      );


    const x2 =
      x1 +
      run;


    const y2 =
      y1 +
      answer *
      run;


    return createQuestion({

      id:
        `slope-intermediate-${x1}-${y1}-${x2}-${y2}`,

      category:
        TSIA2_CATEGORIES.ALGEBRA,

      skill:
        "Slope",

      difficulty,

      question:
        `What is the slope of the line through (${x1}, ${y1}) and (${x2}, ${y2})?`,

      choices:
        makeNumberChoices(
          answer,
          5,
          true
        ),

      answer,

      hint:
        "Use rise divided by run.",

      nextStep:
        `Calculate (${y2} - ${y1}) ÷ (${x2} - ${x1}).`,

      explanation:
        "Subtract the y-values and divide by the difference in x-values.",

      example:
        "From (1, 2) to (3, 6), the slope is 4 ÷ 2.",

      foundation:
        "Slope compares vertical change with horizontal change."

    });

  }


  const knownSlope =
    randomInt(
      2,
      6
    );


  const x1 =
    randomInt(
      -3,
      5
    );


  const y1 =
    randomInt(
      -5,
      10
    );


  const x2 =
    x1 +
    randomInt(
      2,
      6
    );


  const answer =
    y1 +
    knownSlope *
    (
      x2 -
      x1
    );


  return createQuestion({

    id:
      `slope-advanced-${knownSlope}-${x1}-${y1}-${x2}`,

    category:
      TSIA2_CATEGORIES.ALGEBRA,

    skill:
      "Slope",

    difficulty,

    question:
      `A line has slope ${knownSlope} and passes through (${x1}, ${y1}) and (${x2}, y). What is the value of y?`,

    choices:
      makeNumberChoices(
        answer,
        10,
        true
      ),

    answer,

    hint:
      "Use the slope formula with y as the missing coordinate.",

    nextStep:
      `Set ${knownSlope} = (y - ${y1}) ÷ (${x2} - ${x1}).`,

    explanation:
      "The known slope and horizontal change determine the vertical change.",

    example:
      "If slope is 3 and x increases by 2, y must increase by 6.",

    foundation:
      "Slope equals vertical change divided by horizontal change."

  });

}


/* =========================================================
   7. AREA
   ========================================================= */

function generateAreaQuestion(
  requestedDifficulty
) {

  const difficulty =
    normalizeDifficulty(
      requestedDifficulty
    );


  if (
    difficulty ===
    "Foundational"
  ) {

    const length =
      randomInt(
        3,
        20
      );


    const width =
      randomInt(
        2,
        15
      );


    const answer =
      length *
      width;


    return createQuestion({

      id:
        `area-foundational-${length}-${width}`,

      category:
        TSIA2_CATEGORIES.GEOMETRY,

      skill:
        "Area",

      difficulty,

      question:
        `A rectangle is ${length} units long and ${width} units wide. What is its area?`,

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
        "Rectangle area is length times width.",

      example:
        "A 5 by 3 rectangle has an area of 15.",

      foundation:
        "Area measures the flat space inside a shape."

    });

  }


  if (
    difficulty ===
    "Intermediate"
  ) {

    const radius =
      randomInt(
        2,
        12
      );


    const answer =
      `${radius * radius}π`;


    return createQuestion({

      id:
        `area-intermediate-circle-${radius}`,

      category:
        TSIA2_CATEGORIES.GEOMETRY,

      skill:
        "Area",

      difficulty,

      question:
        `A circle has a radius of ${radius} units. What is its area in terms of π?`,

      choices:
        makeTextChoices(
          answer,
          [
            `${radius * 2}π`,
            `${radius}π`,
            `${radius * radius * 2}π`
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


  const outerLength =
    randomInt(
      12,
      25
    );


  const outerWidth =
    randomInt(
      10,
      20
    );


  const innerLength =
    randomInt(
      2,
      outerLength - 4
    );


  const innerWidth =
    randomInt(
      2,
      outerWidth - 4
    );


  const answer =
    outerLength *
    outerWidth -
    innerLength *
    innerWidth;


  return createQuestion({

    id:
      `area-advanced-${outerLength}-${outerWidth}-${innerLength}-${innerWidth}`,

    category:
      TSIA2_CATEGORIES.GEOMETRY,

    skill:
      "Area",

    difficulty,

    question:
      `A rectangular floor is ${outerLength} feet by ${outerWidth} feet. A rectangular section measuring ${innerLength} feet by ${innerWidth} feet is not covered. What area is covered?`,

    choices:
      makeNumberChoices(
        answer,
        35
      ),

    answer,

    hint:
      "Find both rectangle areas, then subtract.",

    nextStep:
      `Calculate (${outerLength} × ${outerWidth}) - (${innerLength} × ${innerWidth}).`,

    explanation:
      "The covered area is the total area minus the uncovered section.",

    example:
      "For a large rectangle with a smaller rectangular cutout, subtract the smaller area.",

    foundation:
      "Composite area problems can be separated into simpler shapes."

  });

}


/* =========================================================
   8. TRIANGLE AREA
   ========================================================= */

function generateTriangleAreaQuestion(
  requestedDifficulty
) {

  const difficulty =
    normalizeDifficulty(
      requestedDifficulty
    );


  if (
    difficulty ===
    "Foundational"
  ) {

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


    return createQuestion({

      id:
        `triangle-area-foundational-${base}-${height}`,

      category:
        TSIA2_CATEGORIES.GEOMETRY,

      skill:
        "Triangle Area",

      difficulty,

      question:
        `A triangle has a base of ${base} units and a height of ${height} units. What is its area?`,

      choices:
        makeNumberChoices(
          answer,
          20
        ),

      answer,

      hint:
        "Use A = 1/2 × base × height.",

      nextStep:
        `Multiply ${base} × ${height}, then divide by 2.`,

      explanation:
        "A triangle has half the area of a matching rectangle.",

      example:
        "Base 10 and height 4 gives 10 × 4 ÷ 2.",

      foundation:
        "Triangle area uses the base and perpendicular height."

    });

  }


  if (
    difficulty ===
    "Intermediate"
  ) {

    const base =
      randomInt(
        4,
        18
      );


    const height =
      randomInt(
        3,
        16
      );


    const area =
      base *
      height /
      2;


    const answer =
      height;


    return createQuestion({

      id:
        `triangle-area-intermediate-${base}-${area}`,

      category:
        TSIA2_CATEGORIES.GEOMETRY,

      skill:
        "Triangle Area",

      difficulty,

      question:
        `A triangle has an area of ${area} square units and a base of ${base} units. What is its height?`,

      choices:
        makeNumberChoices(
          answer,
          7
        ),

      answer,

      hint:
        "Use A = 1/2bh and solve for h.",

      nextStep:
        `Set ${area} = 1/2 × ${base} × h.`,

      explanation:
        "Multiply the area by 2, then divide by the base.",

      example:
        "If the area is 20 and the base is 8, the height is 40 ÷ 8.",

      foundation:
        "The height is the perpendicular distance from the base."

    });

  }


  const firstBase =
    randomInt(
      6,
      18
    );


  const firstHeight =
    randomInt(
      4,
      14
    );


  const secondBase =
    randomInt(
      4,
      16
    );


  const secondHeight =
    randomInt(
      3,
      12
    );


  const firstArea =
    firstBase *
    firstHeight /
    2;


  const secondArea =
    secondBase *
    secondHeight /
    2;


  const answer =
    roundNumber(
      firstArea +
      secondArea,
      2
    );


  return createQuestion({

    id:
      `triangle-area-advanced-${firstBase}-${firstHeight}-${secondBase}-${secondHeight}`,

    category:
      TSIA2_CATEGORIES.GEOMETRY,

    skill:
      "Triangle Area",

    difficulty,

    question:
      `A figure is made from two nonoverlapping triangles. The first has base ${firstBase} and height ${firstHeight}. The second has base ${secondBase} and height ${secondHeight}. What is the total area?`,

    choices:
      makeNumberChoices(
        answer,
        20
      ),

    answer,

    hint:
      "Find the area of each triangle separately.",

    nextStep:
      `Calculate 1/2(${firstBase})(${firstHeight}) and 1/2(${secondBase})(${secondHeight}), then add.`,

    explanation:
      "The total area of nonoverlapping shapes is the sum of their individual areas.",

    example:
      "Find each triangle's area before combining them.",

    foundation:
      "A complex figure can be divided into simpler shapes."

  });

}


/* =========================================================
   9. RIGHT TRIANGLES
   ========================================================= */

function generateRightTrianglesQuestion(
  requestedDifficulty
) {

  const difficulty =
    normalizeDifficulty(
      requestedDifficulty
    );


  const triples = [
    [3, 4, 5],
    [5, 12, 13],
    [6, 8, 10],
    [8, 15, 17],
    [9, 12, 15]
  ];


  if (
    difficulty ===
    "Foundational"
  ) {

    const triple =
      randomItem(
        triples
      );


    const answer =
      triple[2];


    return createQuestion({

      id:
        `right-triangle-foundational-${triple.join("-")}`,

      category:
        TSIA2_CATEGORIES.GEOMETRY,

      skill:
        "Right Triangles",

      difficulty,

      question:
        `A right triangle has legs measuring ${triple[0]} and ${triple[1]}. What is the hypotenuse?`,

      choices:
        makeNumberChoices(
          answer,
          6
        ),

      answer,

      hint:
        "Use a² + b² = c².",

      nextStep:
        `Calculate ${triple[0]}² + ${triple[1]}².`,

      explanation:
        "The hypotenuse is found by taking the square root of the sum of the legs squared.",

      example:
        "For legs 3 and 4, the hypotenuse is 5.",

      foundation:
        "The hypotenuse is the longest side of a right triangle."

    });

  }


  if (
    difficulty ===
    "Intermediate"
  ) {

    const triple =
      randomItem(
        triples
      );


    const scale =
      randomInt(
        2,
        4
      );


    const knownLeg =
      triple[0] *
      scale;


    const hypotenuse =
      triple[2] *
      scale;


    const answer =
      triple[1] *
      scale;


    return createQuestion({

      id:
        `right-triangle-intermediate-${knownLeg}-${hypotenuse}`,

      category:
        TSIA2_CATEGORIES.GEOMETRY,

      skill:
        "Right Triangles",

      difficulty,

      question:
        `A right triangle has one leg of ${knownLeg} and a hypotenuse of ${hypotenuse}. What is the other leg?`,

      choices:
        makeNumberChoices(
          answer,
          10
        ),

      answer,

      hint:
        "Use a² + b² = c², with c as the hypotenuse.",

      nextStep:
        `Calculate √(${hypotenuse}² - ${knownLeg}²).`,

      explanation:
        "Subtract the known leg squared from the hypotenuse squared.",

      example:
        "If c = 5 and one leg is 3, the other leg is √(25 - 9).",

      foundation:
        "The hypotenuse is always c in the Pythagorean theorem."

    });

  }


  const angleDegrees =
    randomItem([
      30,
      45,
      60
    ]);


  const adjacent =
    randomInt(
      4,
      12
    );


  const tangentValues = {
    30: 0.577,
    45: 1,
    60: 1.732
  };


  const answer =
    roundNumber(
      adjacent *
      tangentValues[
        angleDegrees
      ],
      1
    );


  return createQuestion({

    id:
      `right-triangle-advanced-${angleDegrees}-${adjacent}`,

    category:
      TSIA2_CATEGORIES.GEOMETRY,

    skill:
      "Right Triangles",

    difficulty,

    question:
      `In a right triangle, an acute angle is ${angleDegrees}°. The side adjacent to the angle is ${adjacent} units. Approximately what is the length of the opposite side?`,

    choices:
      makeNumberChoices(
        answer,
        5
      ),

    answer,

    hint:
      "Use tangent = opposite ÷ adjacent.",

    nextStep:
      `Use opposite = ${adjacent} × tan(${angleDegrees}°).`,

    explanation:
      "Tangent relates the opposite and adjacent sides of a right triangle.",

    example:
      "For a 45° angle, tan(45°) = 1, so the opposite and adjacent sides are equal.",

    foundation:
      "Trigonometric ratios compare sides of a right triangle."

  });

}


/* =========================================================
   10. MEAN
   ========================================================= */

function generateMeanQuestion(
  requestedDifficulty
) {

  const difficulty =
    normalizeDifficulty(
      requestedDifficulty
    );


  if (
    difficulty ===
    "Foundational"
  ) {

    const answer =
      randomInt(
        6,
        25
      );


    const difference1 =
      randomInt(
        1,
        6
      );


    const difference2 =
      randomInt(
        1,
        6
      );


    const values = [
      answer - difference1,
      answer + difference1,
      answer - difference2,
      answer + difference2
    ];


    return createQuestion({

      id:
        `mean-foundational-${values.join("-")}`,

      category:
        TSIA2_CATEGORIES.STATISTICS,

      skill:
        "Mean",

      difficulty,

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
        "Add the four numbers, then divide by 4.",

      explanation:
        "Mean equals total divided by number of values.",

      example:
        "For 4, 6, 8, and 10, add to get 28 and divide by 4.",

      foundation:
        "Mean is another word for average."

    });

  }


  if (
    difficulty ===
    "Intermediate"
  ) {

    const count =
      randomInt(
        4,
        8
      );


    const currentMean =
      randomInt(
        10,
        30
      );


    const newValue =
      randomInt(
        5,
        40
      );


    const answer =
      roundNumber(
        (
          count *
          currentMean +
          newValue
        ) /
        (
          count +
          1
        ),
        2
      );


    return createQuestion({

      id:
        `mean-intermediate-${count}-${currentMean}-${newValue}`,

      category:
        TSIA2_CATEGORIES.STATISTICS,

      skill:
        "Mean",

      difficulty,

      question:
        `${count} values have a mean of ${currentMean}. If a new value of ${newValue} is added, what is the new mean?`,

      choices:
        makeNumberChoices(
          answer,
          6
        ),

      answer,

      hint:
        "Use the current mean to find the current total.",

      nextStep:
        `Calculate ${count} × ${currentMean}, add ${newValue}, then divide by ${count + 1}.`,

      explanation:
        "When a new value is added, both the total and the number of values change.",

      example:
        "A mean of 10 across 4 values means the current total is 40.",

      foundation:
        "Mean connects a total with the number of values."

    });

  }


  const firstCount =
    randomInt(
      2,
      8
    );


  const secondCount =
    randomInt(
      2,
      8
    );


  const firstAverage =
    randomInt(
      60,
      82
    );


  const secondAverage =
    randomInt(
      83,
      98
    );


  const answer =
    roundNumber(
      (
        firstCount *
        firstAverage +
        secondCount *
        secondAverage
      ) /
      (
        firstCount +
        secondCount
      ),
      1
    );


  return createQuestion({

    id:
      `mean-advanced-${firstCount}-${firstAverage}-${secondCount}-${secondAverage}`,

    category:
      TSIA2_CATEGORIES.STATISTICS,

    skill:
      "Mean",

    difficulty,

    question:
      `${firstCount} students have an average score of ${firstAverage}, and ${secondCount} students have an average score of ${secondAverage}. What is the combined average?`,

    choices:
      makeNumberChoices(
        answer,
        7
      ),

    answer,

    hint:
      "Find the total score for each group before combining them.",

    nextStep:
      `Calculate ${firstCount} × ${firstAverage} and ${secondCount} × ${secondAverage}. Add the totals and divide by ${firstCount + secondCount}.`,

    explanation:
      "A combined mean must account for the size of each group.",

    example:
      "Multiply each group's average by its group size before combining.",

    foundation:
      "Larger groups contribute more to a combined average."

  });

}


/* =========================================================
   11. PROBABILITY
   ========================================================= */

function generateProbabilityQuestion(
  requestedDifficulty
) {

  const difficulty =
    normalizeDifficulty(
      requestedDifficulty
    );


  if (
    difficulty ===
    "Foundational"
  ) {

    const favorable =
      randomInt(
        2,
        10
      );


    const other =
      randomInt(
        2,
        10
      );


    const total =
      favorable +
      other;


    const answer =
      simplifyFraction(
        favorable,
        total
      );


    return createQuestion({

      id:
        `probability-foundational-${favorable}-${other}`,

      category:
        TSIA2_CATEGORIES.STATISTICS,

      skill:
        "Probability",

      difficulty,

      question:
        `A bag contains ${favorable} red marbles and ${other} blue marbles. What is the probability of choosing a red marble?`,

      choices:
        makeTextChoices(
          answer,
          [
            simplifyFraction(
              other,
              total
            ),
            `${favorable}/${other}`,
            `${total}/${favorable}`
          ]
        ),

      answer,

      hint:
        "Use favorable outcomes divided by total outcomes.",

      nextStep:
        `Add ${favorable} + ${other} to find the total.`,

      explanation:
        "Probability compares desired outcomes with all possible outcomes.",

      example:
        "Three red marbles out of five total gives 3/5.",

      foundation:
        "Probability describes how likely an event is."

    });

  }


  if (
    difficulty ===
    "Intermediate"
  ) {

    const totalItems =
      randomInt(
        8,
        16
      );


    const favorableItems =
      randomInt(
        2,
        totalItems - 3
      );


    const firstProbability =
      favorableItems /
      totalItems;


    const secondProbability =
      (
        favorableItems - 1
      ) /
      (
        totalItems - 1
      );


    const numerator =
      favorableItems *
      (
        favorableItems - 1
      );


    const denominator =
      totalItems *
      (
        totalItems - 1
      );


    const answer =
      simplifyFraction(
        numerator,
        denominator
      );


    return createQuestion({

      id:
        `probability-intermediate-${totalItems}-${favorableItems}`,

      category:
        TSIA2_CATEGORIES.STATISTICS,

      skill:
        "Probability",

      difficulty,

      question:
        `A bag contains ${totalItems} objects, and ${favorableItems} are green. Two objects are selected without replacement. What is the probability that both are green?`,

      choices:
        makeTextChoices(
          answer,
          [
            simplifyFraction(
              favorableItems,
              totalItems
            ),
            simplifyFraction(
              favorableItems *
              favorableItems,
              totalItems *
              totalItems
            ),
            simplifyFraction(
              totalItems -
              favorableItems,
              totalItems
            )
          ]
        ),

      answer,

      hint:
        "Multiply the probability of green on the first pick by the probability of green on the second pick.",

      nextStep:
        `Use ${favorableItems}/${totalItems} × ${favorableItems - 1}/${totalItems - 1}.`,

      explanation:
        "Without replacement, both the favorable count and total count decrease after the first selection.",

      example:
        "After selecting one desired object, one fewer desired object remains.",

      foundation:
        "For two events in sequence, multiply their probabilities."

    });

  }


  const firstSuccess =
    randomInt(
      2,
      6
    );


  const firstTotal =
    firstSuccess +
    randomInt(
      2,
      6
    );


  const secondSuccess =
    randomInt(
      2,
      6
    );


  const secondTotal =
    secondSuccess +
    randomInt(
      2,
      6
    );


  const numerator =
    firstSuccess *
    secondSuccess;


  const denominator =
    firstTotal *
    secondTotal;


  const answer =
    simplifyFraction(
      numerator,
      denominator
    );


  return createQuestion({

    id:
      `probability-advanced-${firstSuccess}-${firstTotal}-${secondSuccess}-${secondTotal}`,

    category:
      TSIA2_CATEGORIES.STATISTICS,

    skill:
      "Probability",

    difficulty,

    question:
      `Box A contains ${firstSuccess} winning tickets out of ${firstTotal} tickets. Box B contains ${secondSuccess} winning tickets out of ${secondTotal} tickets. One ticket is selected from each box. What is the probability that both tickets are winners?`,

    choices:
      makeTextChoices(
        answer,
        [
          simplifyFraction(
            firstSuccess +
            secondSuccess,
            firstTotal +
            secondTotal
          ),
          simplifyFraction(
            firstSuccess,
            firstTotal
          ),
          simplifyFraction(
            secondSuccess,
            secondTotal
          )
        ]
      ),

    answer,

    hint:
      "The selections come from separate boxes, so multiply the two probabilities.",

    nextStep:
      `Use ${firstSuccess}/${firstTotal} × ${secondSuccess}/${secondTotal}.`,

    explanation:
      "For independent events, multiply their probabilities.",

    example:
      "A 1/2 chance followed by a 1/3 chance gives 1/6 for both.",

    foundation:
      "Independent events do not change each other's probabilities."

  });

}


/* =========================================================
   12. RANGE
   ========================================================= */

function generateRangeQuestion(
  requestedDifficulty
) {

  const difficulty =
    normalizeDifficulty(
      requestedDifficulty
    );


  if (
    difficulty ===
    "Foundational"
  ) {

    const minimum =
      randomInt(
        1,
        15
      );


    const answer =
      randomInt(
        5,
        25
      );


    const maximum =
      minimum +
      answer;


    const values =
      shuffle([
        minimum,
        randomInt(
          minimum,
          maximum
        ),
        randomInt(
          minimum,
          maximum
        ),
        maximum
      ]);


    return createQuestion({

      id:
        `range-foundational-${values.join("-")}`,

      category:
        TSIA2_CATEGORIES.STATISTICS,

      skill:
        "Range",

      difficulty,

      question:
        `What is the range of the data set ${values.join(", ")}?`,

      choices:
        makeNumberChoices(
          answer,
          7
        ),

      answer,

      hint:
        "Find the largest and smallest values.",

      nextStep:
        `Subtract ${minimum} from ${maximum}.`,

      explanation:
        "Range equals maximum minus minimum.",

      example:
        "For 3, 7, and 12, the range is 12 - 3.",

      foundation:
        "Range describes how far apart the extreme values are."

    });

  }


  if (
    difficulty ===
    "Intermediate"
  ) {

    const minimum =
      randomInt(
        2,
        15
      );


    const originalMaximum =
      minimum +
      randomInt(
        8,
        20
      );


    const newMaximum =
      originalMaximum +
      randomInt(
        3,
        10
      );


    const answer =
      newMaximum -
      minimum;


    return createQuestion({

      id:
        `range-intermediate-${minimum}-${originalMaximum}-${newMaximum}`,

      category:
        TSIA2_CATEGORIES.STATISTICS,

      skill:
        "Range",

      difficulty,

      question:
        `A data set has a minimum of ${minimum} and a maximum of ${originalMaximum}. A new value of ${newMaximum} is added. What is the new range?`,

      choices:
        makeNumberChoices(
          answer,
          7
        ),

      answer,

      hint:
        "The new value becomes the new maximum.",

      nextStep:
        `Calculate ${newMaximum} - ${minimum}.`,

      explanation:
        "The range changes when a new value falls outside the previous minimum or maximum.",

      example:
        "Adding a value larger than the old maximum increases the range.",

      foundation:
        "Only the minimum and maximum determine the range."

    });

  }


  const originalMinimum =
    randomInt(
      5,
      18
    );


  const originalMaximum =
    originalMinimum +
    randomInt(
      12,
      30
    );


  const addedLow =
    originalMinimum -
    randomInt(
      2,
      8
    );


  const addedHigh =
    originalMaximum +
    randomInt(
      2,
      8
    );


  const answer =
    addedHigh -
    addedLow;


  return createQuestion({

    id:
      `range-advanced-${originalMinimum}-${originalMaximum}-${addedLow}-${addedHigh}`,

    category:
      TSIA2_CATEGORIES.STATISTICS,

    skill:
      "Range",

    difficulty,

    question:
      `A data set originally has a minimum of ${originalMinimum} and a maximum of ${originalMaximum}. The values ${addedLow} and ${addedHigh} are added. What is the new range?`,

    choices:
      makeNumberChoices(
        answer,
        10
      ),

    answer,

    hint:
      "Identify the new minimum and new maximum.",

    nextStep:
      `Calculate ${addedHigh} - ${addedLow}.`,

    explanation:
      "Both added values extend the data set beyond its original extremes.",

    example:
      "When both extremes change, use the new maximum and new minimum.",

    foundation:
      "Range depends only on the two most extreme values."

  });

}


/* =========================================================
   SKILL GENERATOR MAP
   ========================================================= */

const SKILL_GENERATORS = {

  "Percent":
    generatePercentQuestion,

  "Rates":
    generateRatesQuestion,

  "Proportions":
    generateProportionsQuestion,

  "Linear Equations":
    generateLinearEquationsQuestion,

  "Distributive Property":
    generateDistributivePropertyQuestion,

  "Slope":
    generateSlopeQuestion,

  "Area":
    generateAreaQuestion,

  "Triangle Area":
    generateTriangleAreaQuestion,

  "Right Triangles":
    generateRightTrianglesQuestion,

  "Mean":
    generateMeanQuestion,

  "Probability":
    generateProbabilityQuestion,

  "Range":
    generateRangeQuestion

};


/* =========================================================
   CATEGORY SKILL MAP
   ========================================================= */

const CATEGORY_SKILLS = {

  [TSIA2_CATEGORIES.QUANTITATIVE]: [
    "Percent",
    "Rates",
    "Proportions"
  ],

  [TSIA2_CATEGORIES.ALGEBRA]: [
    "Linear Equations",
    "Distributive Property",
    "Slope"
  ],

  [TSIA2_CATEGORIES.GEOMETRY]: [
    "Area",
    "Triangle Area",
    "Right Triangles"
  ],

  [TSIA2_CATEGORIES.STATISTICS]: [
    "Mean",
    "Probability",
    "Range"
  ]

};


/* =========================================================
   GUARANTEED QUESTION GENERATION
   ========================================================= */

function generateGuaranteedQuestion(
  skill,
  difficulty
) {

  const generator =
    SKILL_GENERATORS[
      skill
    ];


  if (
    typeof generator !==
    "function"
  ) {

    throw new Error(
      `No generator exists for skill: ${skill}`
    );

  }


  const normalizedDifficulty =
    normalizeDifficulty(
      difficulty
    );


  const MAX_ATTEMPTS =
    300;


  for (
    let attempt = 0;

    attempt <
    MAX_ATTEMPTS;

    attempt++
  ) {

    const question =
      generator(
        normalizedDifficulty
      );


    if (
      question.skill ===
        skill &&
      question.difficulty ===
        normalizedDifficulty &&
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
    If all normal combinations have already been seen,
    create another valid question at the requested level.
    The unique suffix permits continued practice without
    returning a different difficulty.
  */

  const question =
    generator(
      normalizedDifficulty
    );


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

  const questions =
    [];


  const difficultyPattern = [
    "Foundational",
    "Foundational",
    "Intermediate",
    "Intermediate",
    "Advanced"
  ];


  Object.entries(
    CATEGORY_SKILLS
  ).forEach(
    ([
      category,
      skills
    ]) => {

      difficultyPattern.forEach(
        (
          difficulty,
          index
        ) => {

          const skill =
            skills[
              index %
              skills.length
            ];


          const question =
            generateGuaranteedQuestion(
              skill,
              difficulty
            );


          /*
            The generator already supplies the correct
            category. This check protects against a future
            accidental mismatch.
          */

          if (
            question.category !==
            category
          ) {

            throw new Error(
              `Category mismatch for ${skill}`
            );

          }


          questions.push(
            question
          );

        }
      );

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

  const skills =
    CATEGORY_SKILLS[
      category
    ];


  if (
    !Array.isArray(
      skills
    ) ||
    !skills.length
  ) {

    const fallbackSkill =
      randomItem(
        Object.keys(
          SKILL_GENERATORS
        )
      );


    return generateGuaranteedQuestion(
      fallbackSkill,
      "Intermediate"
    );

  }


  const skill =
    randomItem(
      skills
    );


  const difficulty =
    randomItem(
      DIFFICULTIES
    );


  return generateGuaranteedQuestion(
    skill,
    difficulty
  );

}


/* =========================================================
   GENERAL SKILL PRACTICE
   ========================================================= */

function generateSkillPracticeQuestion(
  skill
) {

  return generateGuaranteedQuestion(
    skill,
    "Intermediate"
  );

}


/* =========================================================
   ADAPTIVE SKILL PRACTICE
   ========================================================= */

function generateSkillQuestionByDifficulty(
  skill,
  difficulty
) {

  return generateGuaranteedQuestion(
    skill,
    difficulty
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
   EXPOSE QUESTION ENGINE
   ========================================================= */

window.TSIA2QuestionEngine = {

  TEST_LENGTH,

  difficulties:
    [...DIFFICULTIES],

  categories:
    TSIA2_CATEGORIES,

  skills:
    Object.keys(
      SKILL_GENERATORS
    ),

  categorySkills:
    CATEGORY_SKILLS,

  generateTest:
    generateTSIA2Test,

  generatePracticeQuestion,

  generateSkillPracticeQuestion,

  generateSkillQuestionByDifficulty,

  resetQuestionHistory

};
