/* =========================================================
   TSIA2 AI MATH TUTOR
   QUESTION ENGINE V4
   Adaptive Difficulty + Quality Control
   ========================================================= */

"use strict";


/* =========================================================
   CORE SETTINGS
   ========================================================= */

const TEST_LENGTH = 20;

const QUESTION_HISTORY_KEY =
  "tsi2_seen_questions_v4";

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

function randomInt(min, max) {

  return Math.floor(
    Math.random() *
    (max - min + 1)
  ) + min;

}


function randomItem(items) {

  return items[
    randomInt(
      0,
      items.length - 1
    )
  ];

}


function shuffle(items) {

  const copy =
    [...items];


  for (
    let i =
      copy.length - 1;

    i > 0;

    i--
  ) {

    const j =
      Math.floor(
        Math.random() *
        (i + 1)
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
  value,
  places = 2
) {

  const multiplier =
    Math.pow(
      10,
      places
    );


  return Math.round(
    value *
    multiplier
  ) / multiplier;

}


function greatestCommonFactor(
  a,
  b
) {

  let first =
    Math.abs(a);

  let second =
    Math.abs(b);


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

  const divisor =
    greatestCommonFactor(
      numerator,
      denominator
    );


  return (
    `${numerator / divisor}/` +
    `${denominator / divisor}`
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


function formatSignedNumber(
  number
) {

  return number >= 0
    ? `+ ${number}`
    : `- ${Math.abs(number)}`;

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
  loadQuestionHistory();

let sessionQuestionHistory =
  new Set();


function questionAlreadyUsed(
  id
) {

  return (
    savedQuestionHistory.has(id) ||
    sessionQuestionHistory.has(id)
  );

}


function rememberQuestion(
  id
) {

  savedQuestionHistory.add(id);

  sessionQuestionHistory.add(id);


  try {

    const history =
      Array.from(
        savedQuestionHistory
      ).slice(
        -4000
      );


    localStorage.setItem(
      QUESTION_HISTORY_KEY,
      JSON.stringify(history)
    );

  } catch (error) {

    console.warn(
      "Question history could not be saved."
    );

  }

}


/* =========================================================
   ANSWER CHOICE HELPERS
   ========================================================= */

function makeNumberChoices(
  correct,
  variation = 6,
  allowNegative = false
) {

  const choices =
    new Set([
      correct
    ]);


  let attempts = 0;


  while (
    choices.size < 4 &&
    attempts < 250
  ) {

    attempts++;


    let wrong;


    if (
      Number.isInteger(
        correct
      )
    ) {

      wrong =
        correct +
        randomInt(
          -variation,
          variation
        );

    } else {

      wrong =
        roundNumber(
          correct +
          randomInt(
            -variation * 10,
            variation * 10
          ) / 10,
          2
        );

    }


    if (
      wrong === correct
    ) {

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


  while (
    choices.size < 4
  ) {

    const value =
      Number.isInteger(
        correct
      )
        ? correct + fallback
        : roundNumber(
            correct + fallback,
            2
          );


    if (
      allowNegative ||
      value >= 0
    ) {

      choices.add(value);

    }


    fallback++;

  }


  return shuffle(
    Array.from(choices)
  );

}


function makeTextChoices(
  correct,
  wrongAnswers
) {

  const choices =
    new Set([
      String(correct)
    ]);


  wrongAnswers.forEach(
    wrong => {

      if (
        choices.size < 4 &&
        String(wrong) !==
          String(correct)
      ) {

        choices.add(
          String(wrong)
        );

      }

    }
  );


  let fallback = 1;


  while (
    choices.size < 4
  ) {

    choices.add(
      `None ${fallback}`
    );

    fallback++;

  }


  return shuffle(
    Array.from(choices)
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
   PERCENT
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
        `percent-f-${percent}-${whole}`,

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
        "25% of 80 is 0.25 × 80.",

      foundation:
        "A percent compares an amount with 100."

    });

  }


  if (
    difficulty ===
    "Intermediate"
  ) {

    const original =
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


    const answer =
      roundNumber(
        original *
        (
          1 -
          discount /
          100
        )
      );


    return createQuestion({

      id:
        `percent-i-${original}-${discount}`,

      category:
        TSIA2_CATEGORIES.QUANTITATIVE,

      skill:
        "Percent",

      difficulty,

      question:
        `An item costs $${original} and is discounted by ${discount}%. What is the sale price?`,

      choices:
        makeNumberChoices(
          answer,
          25
        ),

      answer,

      hint:
        "Find the amount of the discount first.",

      nextStep:
        `Calculate ${original} × ${discount / 100}, then subtract that result from ${original}.`,

      explanation:
        "The sale price equals the original price minus the discount.",

      example:
        "A 20% discount on $100 removes $20.",

      foundation:
        "A discount makes the original price smaller."

    });

  }


  const original =
    randomInt(
      5,
      25
    ) * 10;


  const increase =
    randomItem([
      12,
      15,
      20,
      25,
      30
    ]);


  const decrease =
    randomItem([
      5,
      10,
      15
    ]);


  const afterIncrease =
    original *
    (
      1 +
      increase /
      100
    );


  const answer =
    roundNumber(
      afterIncrease *
      (
        1 -
        decrease /
        100
      ),
      2
    );


  return createQuestion({

    id:
      `percent-a-${original}-${increase}-${decrease}`,

    category:
      TSIA2_CATEGORIES.QUANTITATIVE,

    skill:
      "Percent",

    difficulty,

    question:
      `A value of ${original} increases by ${increase}% and then decreases by ${decrease}%. What is the final value?`,

    choices:
      makeNumberChoices(
        answer,
        25
      ),

    answer,

    hint:
      "Apply each percent change separately.",

    nextStep:
      `First calculate ${original} × ${1 + increase / 100}. Then decrease that result by ${decrease}%.`,

    explanation:
      "The second percent change applies to the new value, not the original value.",

    example:
      "Successive percent changes must be performed one at a time.",

    foundation:
      "Each percentage is based on the amount that exists at that step."

  });

}


/* =========================================================
   RATES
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
        `rates-f-${rate}-${time}`,

      category:
        TSIA2_CATEGORIES.QUANTITATIVE,

      skill:
        "Rates",

      difficulty,

      question:
        `A machine makes ${rate} parts per minute. How many parts will it make in ${time} minutes?`,

      choices:
        makeNumberChoices(
          answer,
          18
        ),

      answer,

      hint:
        "Multiply the amount per minute by the number of minutes.",

      nextStep:
        `Calculate ${rate} × ${time}.`,

      explanation:
        "Rate × time gives the total amount.",

      example:
        "5 parts per minute for 4 minutes gives 20 parts.",

      foundation:
        "A rate describes an amount for one unit."

    });

  }


  if (
    difficulty ===
    "Intermediate"
  ) {

    const startingItems =
      randomInt(
        3,
        12
      );


    const unitCost =
      randomInt(
        2,
        18
      );


    const startingCost =
      startingItems *
      unitCost;


    const wantedItems =
      randomInt(
        2,
        10
      );


    const answer =
      wantedItems *
      unitCost;


    return createQuestion({

      id:
        `rates-i-${startingItems}-${unitCost}-${wantedItems}`,

      category:
        TSIA2_CATEGORIES.QUANTITATIVE,

      skill:
        "Rates",

      difficulty,

      question:
        `${startingItems} identical items cost $${startingCost}. At the same rate, how much do ${wantedItems} items cost?`,

      choices:
        makeNumberChoices(
          answer,
          15
        ),

      answer,

      hint:
        "Find the price of one item first.",

      nextStep:
        `Divide ${startingCost} by ${startingItems}, then multiply by ${wantedItems}.`,

      explanation:
        "First find the unit rate, then scale it to the requested amount.",

      example:
        "If 4 items cost $20, one item costs $5.",

      foundation:
        "A unit rate tells the amount for exactly one unit."

    });

  }


  const speed1 =
    randomInt(
      3,
      10
    );


  const speed2 =
    randomInt(
      2,
      8
    );


  const time1 =
    randomInt(
      2,
      6
    );


  const time2 =
    randomInt(
      2,
      6
    );


  const distance =
    speed1 *
    time1 +
    speed2 *
    time2;


  const totalTime =
    time1 +
    time2;


  const answer =
    roundNumber(
      distance /
      totalTime,
      2
    );


  return createQuestion({

    id:
      `rates-a-${speed1}-${time1}-${speed2}-${time2}`,

    category:
      TSIA2_CATEGORIES.QUANTITATIVE,

    skill:
      "Rates",

    difficulty,

    question:
      `A cyclist travels at ${speed1} miles per hour for ${time1} hours and ${speed2} miles per hour for ${time2} hours. What is the average speed for the whole trip?`,

    choices:
      makeNumberChoices(
        answer,
        5
      ),

    answer,

    hint:
      "Average speed is total distance divided by total time.",

    nextStep:
      `Find both distances, add them, and divide by ${totalTime}.`,

    explanation:
      "Average speed depends on total distance and total time.",

    example:
      "Calculate the distance for each part before combining them.",

    foundation:
      "Average rate compares a combined total with the combined time."

  });

}


/* =========================================================
   PROPORTIONS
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

    const top =
      randomInt(
        2,
        10
      );


    const bottom =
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
      bottom *
      scale;


    return createQuestion({

      id:
        `prop-f-${top}-${bottom}-${scale}`,

      category:
        TSIA2_CATEGORIES.QUANTITATIVE,

      skill:
        "Proportions",

      difficulty,

      question:
        `Solve: ${top}/${bottom} = ${top * scale}/x`,

      choices:
        makeNumberChoices(
          answer,
          8
        ),

      answer,

      hint:
        `Find the scale factor from ${top} to ${top * scale}.`,

      nextStep:
        `Multiply ${bottom} by the same scale factor.`,

      explanation:
        "Equivalent ratios use the same multiplier.",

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

    const mapUnits =
      randomInt(
        2,
        8
      );


    const realUnits =
      randomInt(
        10,
        40
      );


    const wantedUnits =
      randomInt(
        2,
        10
      );


    const answer =
      roundNumber(
        realUnits *
        wantedUnits /
        mapUnits,
        2
      );


    return createQuestion({

      id:
        `prop-i-${mapUnits}-${realUnits}-${wantedUnits}`,

      category:
        TSIA2_CATEGORIES.QUANTITATIVE,

      skill:
        "Proportions",

      difficulty,

      question:
        `On a map, ${mapUnits} centimeters represents ${realUnits} miles. How many miles does ${wantedUnits} centimeters represent?`,

      choices:
        makeNumberChoices(
          answer,
          15
        ),

      answer,

      hint:
        "Set up equivalent ratios.",

      nextStep:
        `Use ${mapUnits}/${realUnits} = ${wantedUnits}/x.`,

      explanation:
        "A map scale is a proportional relationship.",

      example:
        "If 2 cm represents 10 miles, 4 cm represents 20 miles.",

      foundation:
        "A scale keeps the same relationship between two quantities."

    });

  }


  const workers1 =
    randomInt(
      2,
      6
    );


  const time1 =
    randomInt(
      8,
      20
    );


  const workers2 =
    randomInt(
      workers1 + 1,
      workers1 + 6
    );


  const answer =
    roundNumber(
      workers1 *
      time1 /
      workers2,
      2
    );


  return createQuestion({

    id:
      `prop-a-${workers1}-${time1}-${workers2}`,

    category:
      TSIA2_CATEGORIES.QUANTITATIVE,

    skill:
      "Proportions",

    difficulty,

    question:
      `${workers1} workers can complete a job in ${time1} hours. At the same individual work rate, how many hours should ${workers2} workers require?`,

    choices:
      makeNumberChoices(
        answer,
        6
      ),

    answer,

    hint:
      "More workers should mean less time.",

    nextStep:
      `Use ${workers1} × ${time1} = ${workers2} × x.`,

    explanation:
      "This is an inverse proportional relationship.",

    example:
      "Doubling the workers would cut the time in half.",

    foundation:
      "Inverse relationships move in opposite directions."

  });

}


/* =========================================================
   LINEAR EQUATIONS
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
        `linear-f-${constant}-${result}`,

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
        `linear-i-${coefficient}-${constant}-${result}`,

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
        "Reverse the operations to isolate x.",

      example:
        "For 3x + 5 = 20, subtract 5 and divide by 3.",

      foundation:
        "Both sides of an equation must stay equal."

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


  return createQuestion({

    id:
      `linear-a-${leftCoefficient}-${leftConstant}-${rightCoefficient}-${rightConstant}`,

    category:
      TSIA2_CATEGORIES.ALGEBRA,

    skill:
      "Linear Equations",

    difficulty,

    question:
      `Solve for x: ${leftCoefficient}x ${formatSignedNumber(leftConstant)} = ${rightCoefficient}x + ${rightConstant}`,

    choices:
      makeNumberChoices(
        answer,
        7
      ),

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
      "Perform the same operation on both sides."

  });

}


/* =========================================================
   DISTRIBUTIVE PROPERTY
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
        `dist-f-${outside}-${inside}`,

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
        `Multiply ${outside} by both terms.`,

      nextStep:
        `Calculate ${outside} × x and ${outside} × ${inside}.`,

      explanation:
        "The outside factor multiplies every term inside.",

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


    const answer =
      `${outside * coefficient}x - ${outside * constant}`;


    return createQuestion({

      id:
        `dist-i-${outside}-${coefficient}-${constant}`,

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
            `${outside * coefficient}x - ${constant}`,
            `${outside + coefficient}x - ${outside * constant}`,
            `${outside * coefficient}x + ${outside * constant}`
          ]
        ),

      answer,

      hint:
        "Distribute to both terms, including the negative term.",

      nextStep:
        `Calculate ${outside} × ${coefficient}x and ${outside} × (-${constant}).`,

      explanation:
        "Keep the sign attached to each term when distributing.",

      example:
        "2(3x - 4) becomes 6x - 8.",

      foundation:
        "A negative sign belongs to the term following it."

    });

  }


  const outside1 =
    randomInt(
      2,
      7
    );


  const outside2 =
    randomInt(
      2,
      7
    );


  const constant1 =
    randomInt(
      2,
      9
    );


  const constant2 =
    randomInt(
      2,
      9
    );


  const coefficient =
    outside1 +
    outside2;


  const constant =
    outside1 *
    constant1 -
    outside2 *
    constant2;


  const answer =
    `${coefficient}x ${formatSignedNumber(constant)}`;


  return createQuestion({

    id:
      `dist-a-${outside1}-${constant1}-${outside2}-${constant2}`,

    category:
      TSIA2_CATEGORIES.ALGEBRA,

    skill:
      "Distributive Property",

    difficulty,

    question:
      `Simplify: ${outside1}(x + ${constant1}) + ${outside2}(x - ${constant2})`,

    choices:
      makeTextChoices(
        answer,
        [
          `${coefficient}x + ${constant1 + constant2}`,
          `${outside1 * outside2}x ${formatSignedNumber(constant)}`,
          `${coefficient + 1}x ${formatSignedNumber(constant)}`
        ]
      ),

    answer,

    hint:
      "Distribute through both parentheses first.",

    nextStep:
      `Expand to ${outside1}x + ${outside1 * constant1} + ${outside2}x - ${outside2 * constant2}.`,

    explanation:
      "After distributing, combine like terms.",

    example:
      "2(x + 3) + 3(x - 1) becomes 2x + 6 + 3x - 3.",

    foundation:
      "Like terms have the same variable part."

  });

}


/* =========================================================
   SLOPE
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

    const slope =
      randomInt(
        -5,
        6
      );


    const intercept =
      randomInt(
        -8,
        10
      );


    return createQuestion({

      id:
        `slope-f-${slope}-${intercept}`,

      category:
        TSIA2_CATEGORIES.ALGEBRA,

      skill:
        "Slope",

      difficulty,

      question:
        `What is the slope of y = ${slope}x ${formatSignedNumber(intercept)}?`,

      choices:
        makeNumberChoices(
          slope,
          5,
          true
        ),

      answer:
        slope,

      hint:
        "In y = mx + b, m is the slope.",

      nextStep:
        "Identify the coefficient multiplying x.",

      explanation:
        "Slope-intercept form is y = mx + b.",

      example:
        "In y = 3x + 2, the slope is 3.",

      foundation:
        "Slope describes how steep a line is."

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


    const slope =
      randomInt(
        -5,
        6
      );


    const x2 =
      x1 +
      run;


    const y2 =
      y1 +
      slope *
      run;


    return createQuestion({

      id:
        `slope-i-${x1}-${y1}-${x2}-${y2}`,

      category:
        TSIA2_CATEGORIES.ALGEBRA,

      skill:
        "Slope",

      difficulty,

      question:
        `What is the slope of the line through (${x1}, ${y1}) and (${x2}, ${y2})?`,

      choices:
        makeNumberChoices(
          slope,
          5,
          true
        ),

      answer:
        slope,

      hint:
        "Use rise divided by run.",

      nextStep:
        `Calculate (${y2} - ${y1}) ÷ (${x2} - ${x1}).`,

      explanation:
        "Slope is change in y divided by change in x.",

      example:
        "From (1, 2) to (3, 6), the slope is 4 ÷ 2.",

      foundation:
        "Slope compares vertical change with horizontal change."

    });

  }


  const slope =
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
    slope *
    (
      x2 -
      x1
    );


  return createQuestion({

    id:
      `slope-a-${slope}-${x1}-${y1}-${x2}`,

    category:
      TSIA2_CATEGORIES.ALGEBRA,

    skill:
      "Slope",

    difficulty,

    question:
      `A line has slope ${slope} and passes through (${x1}, ${y1}) and (${x2}, y). What is y?`,

    choices:
      makeNumberChoices(
        answer,
        10,
        true
      ),

    answer,

    hint:
      "Use the slope formula with the missing coordinate.",

    nextStep:
      `Set ${slope} = (y - ${y1}) ÷ (${x2} - ${x1}).`,

    explanation:
      "Use the known slope and horizontal change to find the vertical change.",

    example:
      "If slope is 3 and x increases by 2, y increases by 6.",

    foundation:
      "Slope equals vertical change divided by horizontal change."

  });

}


/* =========================================================
   AREA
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
        `area-f-${length}-${width}`,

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
        "Area measures flat space inside a shape."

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
        `area-i-${radius}`,

      category:
        TSIA2_CATEGORIES.GEOMETRY,

      skill:
        "Area",

      difficulty,

      question:
        `A circle has radius ${radius} units. What is its area in terms of π?`,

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
        `Square ${radius}.`,

      explanation:
        "Circle area is π multiplied by radius squared.",

      example:
        "A radius of 3 gives an area of 9π.",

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
      `area-a-${outerLength}-${outerWidth}-${innerLength}-${innerWidth}`,

    category:
      TSIA2_CATEGORIES.GEOMETRY,

    skill:
      "Area",

    difficulty,

    question:
      `A rectangular floor is ${outerLength} feet by ${outerWidth} feet. A ${innerLength}-by-${innerWidth} foot rectangular section is uncovered. What area is covered?`,

    choices:
      makeNumberChoices(
        answer,
        35
      ),

    answer,

    hint:
      "Find both areas, then subtract.",

    nextStep:
      `Calculate (${outerLength} × ${outerWidth}) - (${innerLength} × ${innerWidth}).`,

    explanation:
      "Covered area equals total area minus uncovered area.",

    example:
      "Subtract a smaller rectangular cutout from the larger rectangle.",

    foundation:
      "Composite area problems can be divided into simpler shapes."

  });

}


/* =========================================================
   TRIANGLE AREA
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
        `triarea-f-${base}-${height}`,

      category:
        TSIA2_CATEGORIES.GEOMETRY,

      skill:
        "Triangle Area",

      difficulty,

      question:
        `A triangle has base ${base} units and height ${height} units. What is its area?`,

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
        "A triangle occupies half the area of a matching rectangle.",

      example:
        "Base 10 and height 4 gives area 20.",

      foundation:
        "Triangle area uses base and perpendicular height."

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


    return createQuestion({

      id:
        `triarea-i-${base}-${area}`,

      category:
        TSIA2_CATEGORIES.GEOMETRY,

      skill:
        "Triangle Area",

      difficulty,

      question:
        `A triangle has area ${area} square units and base ${base} units. What is its height?`,

      choices:
        makeNumberChoices(
          height,
          7
        ),

      answer:
        height,

      hint:
        "Use A = 1/2bh and solve for h.",

      nextStep:
        `Set ${area} = 1/2 × ${base} × h.`,

      explanation:
        "Multiply the area by 2, then divide by the base.",

      example:
        "If A = 20 and b = 8, h = 40 ÷ 8.",

      foundation:
        "Height is the perpendicular distance from the base."

    });

  }


  const base1 =
    randomInt(
      6,
      18
    );


  const height1 =
    randomInt(
      4,
      14
    );


  const base2 =
    randomInt(
      4,
      16
    );


  const height2 =
    randomInt(
      3,
      12
    );


  const answer =
    roundNumber(
      base1 *
      height1 /
      2 +
      base2 *
      height2 /
      2,
      2
    );


  return createQuestion({

    id:
      `triarea-a-${base1}-${height1}-${base2}-${height2}`,

    category:
      TSIA2_CATEGORIES.GEOMETRY,

    skill:
      "Triangle Area",

    difficulty,

    question:
      `A figure consists of two nonoverlapping triangles. Their base-height pairs are ${base1} by ${height1} and ${base2} by ${height2}. What is the total area?`,

    choices:
      makeNumberChoices(
        answer,
        20
      ),

    answer,

    hint:
      "Find the area of each triangle separately.",

    nextStep:
      `Calculate 1/2(${base1})(${height1}) and 1/2(${base2})(${height2}), then add.`,

    explanation:
      "The total area is the sum of the two nonoverlapping triangle areas.",

    example:
      "Find each triangle's area before combining the results.",

    foundation:
      "Complex figures can be divided into simpler shapes."

  });

}


/* =========================================================
   RIGHT TRIANGLES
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


    return createQuestion({

      id:
        `right-f-${triple.join("-")}`,

      category:
        TSIA2_CATEGORIES.GEOMETRY,

      skill:
        "Right Triangles",

      difficulty,

      question:
        `A right triangle has legs ${triple[0]} and ${triple[1]}. What is the hypotenuse?`,

      choices:
        makeNumberChoices(
          triple[2],
          6
        ),

      answer:
        triple[2],

      hint:
        "Use a² + b² = c².",

      nextStep:
        `Calculate ${triple[0]}² + ${triple[1]}².`,

      explanation:
        "Square the legs, add, and take the square root.",

      example:
        "A 3-4-5 triangle has hypotenuse 5.",

      foundation:
        "The hypotenuse is the longest side."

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


    const leg =
      triple[0] *
      scale;


    const answer =
      triple[1] *
      scale;


    const hypotenuse =
      triple[2] *
      scale;


    return createQuestion({

      id:
        `right-i-${leg}-${hypotenuse}`,

      category:
        TSIA2_CATEGORIES.GEOMETRY,

      skill:
        "Right Triangles",

      difficulty,

      question:
        `A right triangle has one leg ${leg} and hypotenuse ${hypotenuse}. What is the other leg?`,

      choices:
        makeNumberChoices(
          answer,
          10
        ),

      answer,

      hint:
        "Use a² + b² = c².",

      nextStep:
        `Calculate √(${hypotenuse}² - ${leg}²).`,

      explanation:
        "Subtract the known leg squared from the hypotenuse squared.",

      example:
        "If c = 5 and one leg is 3, the other is √(25 - 9).",

      foundation:
        "The hypotenuse is c in the Pythagorean theorem."

    });

  }


  const angle =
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


  const tangents = {
    30: 0.577,
    45: 1,
    60: 1.732
  };


  const answer =
    roundNumber(
      adjacent *
      tangents[angle],
      1
    );


  return createQuestion({

    id:
      `right-a-${angle}-${adjacent}`,

    category:
      TSIA2_CATEGORIES.GEOMETRY,

    skill:
      "Right Triangles",

    difficulty,

    question:
      `A right triangle has an acute angle of ${angle}°. The adjacent side is ${adjacent} units. Approximately how long is the opposite side?`,

    choices:
      makeNumberChoices(
        answer,
        5
      ),

    answer,

    hint:
      "Use tangent = opposite ÷ adjacent.",

    nextStep:
      `Calculate ${adjacent} × tan(${angle}°).`,

    explanation:
      "Tangent relates the opposite and adjacent sides.",

    example:
      "At 45°, tangent equals 1.",

    foundation:
      "Trigonometric ratios compare sides of right triangles."

  });

}


/* =========================================================
   MEAN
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


    const d1 =
      randomInt(
        1,
        6
      );


    const d2 =
      randomInt(
        1,
        6
      );


    const values = [
      answer - d1,
      answer + d1,
      answer - d2,
      answer + d2
    ];


    return createQuestion({

      id:
        `mean-f-${values.join("-")}`,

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
        "Add the values and divide by the number of values.",

      nextStep:
        "Add the four values, then divide by 4.",

      explanation:
        "Mean equals total divided by count.",

      example:
        "For 4, 6, 8, 10, divide their total of 28 by 4.",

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


    const mean =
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
          mean +
          newValue
        ) /
        (
          count + 1
        ),
        2
      );


    return createQuestion({

      id:
        `mean-i-${count}-${mean}-${newValue}`,

      category:
        TSIA2_CATEGORIES.STATISTICS,

      skill:
        "Mean",

      difficulty,

      question:
        `${count} values have a mean of ${mean}. If ${newValue} is added, what is the new mean?`,

      choices:
        makeNumberChoices(
          answer,
          6
        ),

      answer,

      hint:
        "Use the current mean to find the current total.",

      nextStep:
        `Calculate ${count} × ${mean}, add ${newValue}, then divide by ${count + 1}.`,

      explanation:
        "Adding a value changes both the total and the count.",

      example:
        "A mean of 10 across 4 values means the total is 40.",

      foundation:
        "Mean connects a total with the number of values."

    });

  }


  const count1 =
    randomInt(
      2,
      8
    );


  const count2 =
    randomInt(
      2,
      8
    );


  const mean1 =
    randomInt(
      60,
      82
    );


  const mean2 =
    randomInt(
      83,
      98
    );


  const answer =
    roundNumber(
      (
        count1 *
        mean1 +
        count2 *
        mean2
      ) /
      (
        count1 +
        count2
      ),
      1
    );


  return createQuestion({

    id:
      `mean-a-${count1}-${mean1}-${count2}-${mean2}`,

    category:
      TSIA2_CATEGORIES.STATISTICS,

    skill:
      "Mean",

    difficulty,

    question:
      `${count1} students average ${mean1}, and ${count2} students average ${mean2}. What is the combined average?`,

    choices:
      makeNumberChoices(
        answer,
        7
      ),

    answer,

    hint:
      "Find each group's total first.",

    nextStep:
      `Calculate ${count1} × ${mean1} and ${count2} × ${mean2}, then divide the combined total by ${count1 + count2}.`,

    explanation:
      "Combined averages must account for group sizes.",

    example:
      "Multiply each average by its group count before combining.",

    foundation:
      "Larger groups contribute more to a combined average."

  });

}


/* =========================================================
   PROBABILITY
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
        `prob-f-${favorable}-${other}`,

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
        `Add ${favorable} + ${other}, then use red ÷ total.`,

      explanation:
        "Probability compares desired outcomes with all possible outcomes.",

      example:
        "3 red marbles out of 5 total gives 3/5.",

      foundation:
        "Probability describes how likely an event is."

    });

  }


  if (
    difficulty ===
    "Intermediate"
  ) {

    const total =
      randomInt(
        8,
        16
      );


    const favorable =
      randomInt(
        2,
        total - 3
      );


    const numerator =
      favorable *
      (
        favorable - 1
      );


    const denominator =
      total *
      (
        total - 1
      );


    const answer =
      simplifyFraction(
        numerator,
        denominator
      );


    return createQuestion({

      id:
        `prob-i-${total}-${favorable}`,

      category:
        TSIA2_CATEGORIES.STATISTICS,

      skill:
        "Probability",

      difficulty,

      question:
        `A bag contains ${total} objects, and ${favorable} are green. Two objects are selected without replacement. What is the probability both are green?`,

      choices:
        makeTextChoices(
          answer,
          [
            simplifyFraction(
              favorable,
              total
            ),
            simplifyFraction(
              favorable *
              favorable,
              total *
              total
            ),
            simplifyFraction(
              total - favorable,
              total
            )
          ]
        ),

      answer,

      hint:
        "Multiply the first probability by the second.",

      nextStep:
        `Use ${favorable}/${total} × ${favorable - 1}/${total - 1}.`,

      explanation:
        "Without replacement, the counts change after the first selection.",

      example:
        "After one desired object is removed, one fewer remains.",

      foundation:
        "For sequential events, multiply the probabilities."

    });

  }


  const success1 =
    randomInt(
      2,
      6
    );


  const total1 =
    success1 +
    randomInt(
      2,
      6
    );


  const success2 =
    randomInt(
      2,
      6
    );


  const total2 =
    success2 +
    randomInt(
      2,
      6
    );


  const answer =
    simplifyFraction(
      success1 *
      success2,
      total1 *
      total2
    );


  return createQuestion({

    id:
      `prob-a-${success1}-${total1}-${success2}-${total2}`,

    category:
      TSIA2_CATEGORIES.STATISTICS,

    skill:
      "Probability",

    difficulty,

    question:
      `Box A has ${success1} winning tickets out of ${total1}. Box B has ${success2} winning tickets out of ${total2}. One ticket is selected from each box. What is the probability both are winners?`,

    choices:
      makeTextChoices(
        answer,
        [
          simplifyFraction(
            success1 +
            success2,
            total1 +
            total2
          ),
          simplifyFraction(
            success1,
            total1
          ),
          simplifyFraction(
            success2,
            total2
          )
        ]
      ),

    answer,

    hint:
      "Multiply the probabilities from the separate boxes.",

    nextStep:
      `Use ${success1}/${total1} × ${success2}/${total2}.`,

    explanation:
      "Independent events are combined by multiplying their probabilities.",

    example:
      "A 1/2 chance and a 1/3 chance gives 1/6 for both.",

    foundation:
      "Independent events do not change each other's probabilities."

  });

}


/* =========================================================
   RANGE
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


    const range =
      randomInt(
        5,
        25
      );


    const maximum =
      minimum +
      range;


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
        `range-f-${values.join("-")}`,

      category:
        TSIA2_CATEGORIES.STATISTICS,

      skill:
        "Range",

      difficulty,

      question:
        `What is the range of ${values.join(", ")}?`,

      choices:
        makeNumberChoices(
          range,
          7
        ),

      answer:
        range,

      hint:
        "Find the largest and smallest values.",

      nextStep:
        `Subtract ${minimum} from ${maximum}.`,

      explanation:
        "Range equals maximum minus minimum.",

      example:
        "For 3, 7, 12, the range is 9.",

      foundation:
        "Range describes the distance between the extreme values."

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


    const oldMaximum =
      minimum +
      randomInt(
        8,
        20
      );


    const newMaximum =
      oldMaximum +
      randomInt(
        3,
        10
      );


    const answer =
      newMaximum -
      minimum;


    return createQuestion({

      id:
        `range-i-${minimum}-${oldMaximum}-${newMaximum}`,

      category:
        TSIA2_CATEGORIES.STATISTICS,

      skill:
        "Range",

      difficulty,

      question:
        `A data set has minimum ${minimum} and maximum ${oldMaximum}. A new value of ${newMaximum} is added. What is the new range?`,

      choices:
        makeNumberChoices(
          answer,
          7
        ),

      answer,

      hint:
        "The added value becomes the new maximum.",

      nextStep:
        `Calculate ${newMaximum} - ${minimum}.`,

      explanation:
        "A value outside the previous extremes changes the range.",

      example:
        "A larger new maximum increases the range.",

      foundation:
        "Only the minimum and maximum determine the range."

    });

  }


  const oldMinimum =
    randomInt(
      5,
      18
    );


  const oldMaximum =
    oldMinimum +
    randomInt(
      12,
      30
    );


  const newMinimum =
    oldMinimum -
    randomInt(
      2,
      8
    );


  const newMaximum =
    oldMaximum +
    randomInt(
      2,
      8
    );


  const answer =
    newMaximum -
    newMinimum;


  return createQuestion({

    id:
      `range-a-${oldMinimum}-${oldMaximum}-${newMinimum}-${newMaximum}`,

    category:
      TSIA2_CATEGORIES.STATISTICS,

    skill:
      "Range",

    difficulty,

    question:
      `A data set originally has minimum ${oldMinimum} and maximum ${oldMaximum}. Values ${newMinimum} and ${newMaximum} are added. What is the new range?`,

    choices:
      makeNumberChoices(
        answer,
        10
      ),

    answer,

    hint:
      "Identify the new minimum and maximum.",

    nextStep:
      `Calculate ${newMaximum} - ${newMinimum}.`,

    explanation:
      "Both new values extend the previous range.",

    example:
      "When both extremes change, use the new extreme values.",

    foundation:
      "Range depends only on the smallest and largest values."

  });

}


/* =========================================================
   GENERATOR MAP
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
   STRICT QUESTION GENERATION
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


  const wantedDifficulty =
    normalizeDifficulty(
      difficulty
    );


  for (
    let attempt = 0;

    attempt < 300;

    attempt++
  ) {

    const question =
      generator(
        wantedDifficulty
      );


    if (
      question.skill ===
        skill &&
      question.difficulty ===
        wantedDifficulty &&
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
    If the student has already seen all currently generated
    combinations, retain the requested skill and difficulty
    and make the ID unique.
  */

  const question =
    generator(
      wantedDifficulty
    );


  question.id =
    `${question.id}-${Date.now()}-${Math.random()}`;


  rememberQuestion(
    question.id
  );


  return question;

}


/* =========================================================
   20-QUESTION TEST
   ========================================================= */

function generateTSIA2Test() {

  const questions = [];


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


  return generateGuaranteedQuestion(
    randomItem(skills),
    randomItem(DIFFICULTIES)
  );

}


/* =========================================================
   SKILL PRACTICE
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
   QUALITY CONTROL
   ========================================================= */

function validateQuestion(
  question,
  expectedSkill,
  expectedDifficulty
) {

  const errors = [];


  if (
    !question ||
    typeof question !==
      "object"
  ) {

    return [
      "Generator did not return a question object."
    ];

  }


  if (
    question.skill !==
    expectedSkill
  ) {

    errors.push(
      `Expected skill ${expectedSkill}, received ${question.skill}.`
    );

  }


  if (
    question.difficulty !==
    expectedDifficulty
  ) {

    errors.push(
      `Expected ${expectedDifficulty}, received ${question.difficulty}.`
    );

  }


  const expectedCategory =
    Object.entries(
      CATEGORY_SKILLS
    ).find(
      ([, skills]) =>
        skills.includes(
          expectedSkill
        )
    )?.[0];


  if (
    question.category !==
    expectedCategory
  ) {

    errors.push(
      `Unexpected category: ${question.category}.`
    );

  }


  if (
    typeof question.question !==
      "string" ||
    !question.question.trim()
  ) {

    errors.push(
      "Question text is missing."
    );

  }


  if (
    !Array.isArray(
      question.choices
    )
  ) {

    errors.push(
      "Choices are not an array."
    );

  } else {

    if (
      question.choices.length !==
      4
    ) {

      errors.push(
        `Expected 4 choices, found ${question.choices.length}.`
      );

    }


    const choicesAsStrings =
      question.choices.map(
        choice =>
          String(choice)
      );


    if (
      new Set(
        choicesAsStrings
      ).size !==
      choicesAsStrings.length
    ) {

      errors.push(
        "Duplicate answer choices found."
      );

    }


    if (
      !choicesAsStrings.includes(
        String(
          question.answer
        )
      )
    ) {

      errors.push(
        "Correct answer is not present in the choices."
      );

    }

  }


  const requiredTextFields = [
    "hint",
    "nextStep",
    "explanation",
    "example",
    "foundation"
  ];


  requiredTextFields.forEach(
    field => {

      if (
        typeof question[field] !==
          "string" ||
        !question[field].trim()
      ) {

        errors.push(
          `Missing ${field}.`
        );

      }

    }
  );


  const serialized =
    JSON.stringify(
      question
    );


  [
    "undefined",
    "NaN",
    "Infinity"
  ].forEach(
    badValue => {

      if (
        serialized.includes(
          badValue
        )
      ) {

        errors.push(
          `Question contains ${badValue}.`
        );

      }

    }
  );


  return errors;

}


/* =========================================================
   RUN ALL 36 STRUCTURAL TESTS
   ========================================================= */

function runQualityCheck() {

  const results = [];

  let passed = 0;

  let failed = 0;


  console.group(
    "TSIA2 QUESTION ENGINE QUALITY CHECK"
  );


  Object.keys(
    SKILL_GENERATORS
  ).forEach(
    skill => {

      DIFFICULTIES.forEach(
        difficulty => {

          let question = null;

          let errors = [];


          try {

            /*
              Call the raw generator here rather than the
              history-aware public generator. Quality control
              should not contaminate student no-repeat history.
            */

            question =
              SKILL_GENERATORS[
                skill
              ](
                difficulty
              );


            errors =
              validateQuestion(
                question,
                skill,
                difficulty
              );

          } catch (error) {

            errors.push(
              error instanceof Error
                ? error.message
                : String(error)
            );

          }


          const didPass =
            errors.length === 0;


          if (didPass) {

            passed++;

            console.log(
              `PASS | ${skill} | ${difficulty}`
            );

          } else {

            failed++;

            console.error(
              `FAIL | ${skill} | ${difficulty}`,
              errors,
              question
            );

          }


          results.push({

            skill,

            difficulty,

            passed:
              didPass,

            errors,

            question

          });

        }
      );

    }
  );


  console.log(
    "--------------------------------"
  );

  console.log(
    `Generator paths tested: ${results.length}`
  );

  console.log(
    `Passed: ${passed}`
  );

  console.log(
    `Failed: ${failed}`
  );


  if (
    failed === 0
  ) {

    console.log(
      "STRUCTURAL CHECK: ALL PATHS PASSED"
    );

  } else {

    console.error(
      "STRUCTURAL CHECK: FAILURES FOUND"
    );

  }


  console.groupEnd();


  return {

    total:
      results.length,

    passed,

    failed,

    allPassed:
      failed === 0,

    results

  };

}


/* =========================================================
   OPTIONAL STRESS TEST
   Generates several samples from every path.
   Does not modify student history.
   ========================================================= */

function runStressCheck(
  samplesPerPath = 10
) {

  const safeSamples =
    Math.max(
      1,
      Math.min(
        100,
        Math.floor(
          Number(
            samplesPerPath
          ) || 10
        )
      )
    );


  const failures = [];

  let tested = 0;


  Object.keys(
    SKILL_GENERATORS
  ).forEach(
    skill => {

      DIFFICULTIES.forEach(
        difficulty => {

          for (
            let sample = 1;

            sample <=
            safeSamples;

            sample++
          ) {

            tested++;


            try {

              const question =
                SKILL_GENERATORS[
                  skill
                ](
                  difficulty
                );


              const errors =
                validateQuestion(
                  question,
                  skill,
                  difficulty
                );


              if (
                errors.length
              ) {

                failures.push({

                  skill,

                  difficulty,

                  sample,

                  errors,

                  question

                });

              }

            } catch (error) {

              failures.push({

                skill,

                difficulty,

                sample,

                errors: [
                  error instanceof Error
                    ? error.message
                    : String(error)
                ],

                question:
                  null

              });

            }

          }

        }
      );

    }
  );


  const report = {

    samplesPerPath:
      safeSamples,

    tested,

    passed:
      tested -
      failures.length,

    failed:
      failures.length,

    allPassed:
      failures.length === 0,

    failures

  };


  console.log(
    "TSIA2 QUESTION ENGINE STRESS CHECK",
    report
  );


  return report;

}


/* =========================================================
   EXPOSE ENGINE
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

  resetQuestionHistory,

  runQualityCheck,

  runStressCheck

};
