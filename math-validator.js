/* =========================================================
   TSIA2 AI MATH TUTOR
   MATHEMATICAL VALIDATION ENGINE
   ========================================================= */

"use strict";

(function () {

  const engine =
    window.TSIA2QuestionEngine;


  if (!engine) {

    console.error(
      "TSIA2MathValidator: Question engine was not loaded."
    );

    return;

  }


  const DIFFICULTIES = [
    "Foundational",
    "Intermediate",
    "Advanced"
  ];


  /* =======================================================
     GENERAL HELPERS
     ======================================================= */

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


  function numbersClose(
    first,
    second,
    tolerance = 0.02
  ) {

    return (
      Math.abs(
        Number(first) -
        Number(second)
      ) <= tolerance
    );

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


  function normalizedText(
    value
  ) {

    return String(value)
      .replace(/\s+/g, " ")
      .trim();

  }


  function validateNumericAnswer(
    expected,
    actual,
    tolerance = 0.02
  ) {

    return numbersClose(
      expected,
      actual,
      tolerance
    );

  }


  function validateTextAnswer(
    expected,
    actual
  ) {

    return (
      normalizedText(expected) ===
      normalizedText(actual)
    );

  }


  /* =======================================================
     PERCENT
     ======================================================= */

  function validatePercent(
    question
  ) {

    const text =
      question.question;


    if (
      question.difficulty ===
      "Foundational"
    ) {

      const match =
        text.match(
          /What is ([\d.]+)% of ([\d.]+)\?/
        );


      if (!match) {
        return null;
      }


      const percent =
        Number(match[1]);

      const whole =
        Number(match[2]);


      const expected =
        roundNumber(
          whole *
          percent /
          100
        );


      return validateNumericAnswer(
        expected,
        question.answer
      );

    }


    if (
      question.difficulty ===
      "Intermediate"
    ) {

      const match =
        text.match(
          /costs \$([\d.]+) and is discounted by ([\d.]+)%/
        );


      if (!match) {
        return null;
      }


      const original =
        Number(match[1]);

      const discount =
        Number(match[2]);


      const expected =
        roundNumber(
          original *
          (
            1 -
            discount /
            100
          )
        );


      return validateNumericAnswer(
        expected,
        question.answer
      );

    }


    const match =
      text.match(
        /value of ([\d.]+) increases by ([\d.]+)% and then decreases by ([\d.]+)%/
      );


    if (!match) {
      return null;
    }


    const original =
      Number(match[1]);

    const increase =
      Number(match[2]);

    const decrease =
      Number(match[3]);


    const expected =
      roundNumber(
        original *
        (
          1 +
          increase /
          100
        ) *
        (
          1 -
          decrease /
          100
        ),
        2
      );


    return validateNumericAnswer(
      expected,
      question.answer
    );

  }


  /* =======================================================
     RATES
     ======================================================= */

  function validateRates(
    question
  ) {

    const text =
      question.question;


    if (
      question.difficulty ===
      "Foundational"
    ) {

      const match =
        text.match(
          /makes ([\d.]+) parts per minute.*in ([\d.]+) minutes/
        );


      if (!match) {
        return null;
      }


      const rate =
        Number(match[1]);

      const time =
        Number(match[2]);


      return validateNumericAnswer(
        rate * time,
        question.answer
      );

    }


    if (
      question.difficulty ===
      "Intermediate"
    ) {

      const match =
        text.match(
          /([\d.]+) identical items cost \$([\d.]+).*how much do ([\d.]+) items cost/
        );


      if (!match) {
        return null;
      }


      const startingItems =
        Number(match[1]);

      const totalCost =
        Number(match[2]);

      const wantedItems =
        Number(match[3]);


      const expected =
        totalCost /
        startingItems *
        wantedItems;


      return validateNumericAnswer(
        expected,
        question.answer
      );

    }


    const match =
      text.match(
        /at ([\d.]+) miles per hour for ([\d.]+) hours and ([\d.]+) miles per hour for ([\d.]+) hours/
      );


    if (!match) {
      return null;
    }


    const speed1 =
      Number(match[1]);

    const time1 =
      Number(match[2]);

    const speed2 =
      Number(match[3]);

    const time2 =
      Number(match[4]);


    const expected =
      roundNumber(
        (
          speed1 * time1 +
          speed2 * time2
        ) /
        (
          time1 + time2
        ),
        2
      );


    return validateNumericAnswer(
      expected,
      question.answer
    );

  }


  /* =======================================================
     PROPORTIONS
     ======================================================= */

  function validateProportions(
    question
  ) {

    const text =
      question.question;


    if (
      question.difficulty ===
      "Foundational"
    ) {

      const match =
        text.match(
          /Solve:\s*([\d.]+)\/([\d.]+)\s*=\s*([\d.]+)\/x/
        );


      if (!match) {
        return null;
      }


      const a =
        Number(match[1]);

      const b =
        Number(match[2]);

      const c =
        Number(match[3]);


      const expected =
        b *
        c /
        a;


      return validateNumericAnswer(
        expected,
        question.answer
      );

    }


    if (
      question.difficulty ===
      "Intermediate"
    ) {

      const match =
        text.match(
          /([\d.]+) centimeters represents ([\d.]+) miles.*does ([\d.]+) centimeters represent/
        );


      if (!match) {
        return null;
      }


      const mapUnits =
        Number(match[1]);

      const realUnits =
        Number(match[2]);

      const wantedUnits =
        Number(match[3]);


      const expected =
        roundNumber(
          realUnits *
          wantedUnits /
          mapUnits,
          2
        );


      return validateNumericAnswer(
        expected,
        question.answer
      );

    }


    const match =
      text.match(
        /([\d.]+) workers.*in ([\d.]+) hours.*should ([\d.]+) workers require/
      );


    if (!match) {
      return null;
    }


    const workers1 =
      Number(match[1]);

    const time1 =
      Number(match[2]);

    const workers2 =
      Number(match[3]);


    const expected =
      roundNumber(
        workers1 *
        time1 /
        workers2,
        2
      );


    return validateNumericAnswer(
      expected,
      question.answer
    );

  }


  /* =======================================================
     LINEAR EQUATIONS
     ======================================================= */

  function validateLinearEquations(
    question
  ) {

    const text =
      question.question;


    if (
      question.difficulty ===
      "Foundational"
    ) {

      const match =
        text.match(
          /x \+ ([\d.]+) = (-?[\d.]+)/
        );


      if (!match) {
        return null;
      }


      const constant =
        Number(match[1]);

      const result =
        Number(match[2]);


      return validateNumericAnswer(
        result -
        constant,
        question.answer
      );

    }


    if (
      question.difficulty ===
      "Intermediate"
    ) {

      const match =
        text.match(
          /(-?[\d.]+)x \+ (-?[\d.]+) = (-?[\d.]+)/
        );


      if (!match) {
        return null;
      }


      const coefficient =
        Number(match[1]);

      const constant =
        Number(match[2]);

      const result =
        Number(match[3]);


      const expected =
        (
          result -
          constant
        ) /
        coefficient;


      return validateNumericAnswer(
        expected,
        question.answer
      );

    }


    const match =
      text.match(
        /(-?[\d.]+)x ([+-]) ([\d.]+) = (-?[\d.]+)x \+ (-?[\d.]+)/
      );


    if (!match) {
      return null;
    }


    const leftCoefficient =
      Number(match[1]);

    const leftConstant =
      match[2] === "+"
        ? Number(match[3])
        : -Number(match[3]);

    const rightCoefficient =
      Number(match[4]);

    const rightConstant =
      Number(match[5]);


    const expected =
      (
        rightConstant -
        leftConstant
      ) /
      (
        leftCoefficient -
        rightCoefficient
      );


    return validateNumericAnswer(
      expected,
      question.answer
    );

  }


  /* =======================================================
     DISTRIBUTIVE PROPERTY
     ======================================================= */

  function validateDistributive(
    question
  ) {

    const text =
      question.question;


    if (
      question.difficulty ===
      "Foundational"
    ) {

      const match =
        text.match(
          /equivalent to ([\d.]+)\(x \+ ([\d.]+)\)/
        );


      if (!match) {
        return null;
      }


      const outside =
        Number(match[1]);

      const constant =
        Number(match[2]);


      const expected =
        `${outside}x + ${outside * constant}`;


      return validateTextAnswer(
        expected,
        question.answer
      );

    }


    if (
      question.difficulty ===
      "Intermediate"
    ) {

      const match =
        text.match(
          /equivalent to ([\d.]+)\(([\d.]+)x - ([\d.]+)\)/
        );


      if (!match) {
        return null;
      }


      const outside =
        Number(match[1]);

      const coefficient =
        Number(match[2]);

      const constant =
        Number(match[3]);


      const expected =
        `${outside * coefficient}x - ${outside * constant}`;


      return validateTextAnswer(
        expected,
        question.answer
      );

    }


    const match =
      text.match(
        /Simplify:\s*([\d.]+)\(x \+ ([\d.]+)\) \+ ([\d.]+)\(x - ([\d.]+)\)/
      );


    if (!match) {
      return null;
    }


    const outside1 =
      Number(match[1]);

    const constant1 =
      Number(match[2]);

    const outside2 =
      Number(match[3]);

    const constant2 =
      Number(match[4]);


    const coefficient =
      outside1 +
      outside2;


    const constant =
      outside1 *
      constant1 -
      outside2 *
      constant2;


    const expected =
      constant >= 0
        ? `${coefficient}x + ${constant}`
        : `${coefficient}x - ${Math.abs(constant)}`;


    return validateTextAnswer(
      expected,
      question.answer
    );

  }


  /* =======================================================
     SLOPE
     ======================================================= */

  function validateSlope(
    question
  ) {

    const text =
      question.question;


    if (
      question.difficulty ===
      "Foundational"
    ) {

      const match =
        text.match(
          /y = (-?[\d.]+)x/
        );


      if (!match) {
        return null;
      }


      return validateNumericAnswer(
        Number(match[1]),
        question.answer
      );

    }


    if (
      question.difficulty ===
      "Intermediate"
    ) {

      const match =
        text.match(
          /through \((-?[\d.]+), (-?[\d.]+)\) and \((-?[\d.]+), (-?[\d.]+)\)/
        );


      if (!match) {
        return null;
      }


      const x1 =
        Number(match[1]);

      const y1 =
        Number(match[2]);

      const x2 =
        Number(match[3]);

      const y2 =
        Number(match[4]);


      const expected =
        (
          y2 - y1
        ) /
        (
          x2 - x1
        );


      return validateNumericAnswer(
        expected,
        question.answer
      );

    }


    const match =
      text.match(
        /slope (-?[\d.]+).*through \((-?[\d.]+), (-?[\d.]+)\) and \((-?[\d.]+), y\)/
      );


    if (!match) {
      return null;
    }


    const slope =
      Number(match[1]);

    const x1 =
      Number(match[2]);

    const y1 =
      Number(match[3]);

    const x2 =
      Number(match[4]);


    const expected =
      y1 +
      slope *
      (
        x2 - x1
      );


    return validateNumericAnswer(
      expected,
      question.answer
    );

  }


  /* =======================================================
     AREA
     ======================================================= */

  function validateArea(
    question
  ) {

    const text =
      question.question;


    if (
      question.difficulty ===
      "Foundational"
    ) {

      const match =
        text.match(
          /rectangle is ([\d.]+) units long and ([\d.]+) units wide/
        );


      if (!match) {
        return null;
      }


      const expected =
        Number(match[1]) *
        Number(match[2]);


      return validateNumericAnswer(
        expected,
        question.answer
      );

    }


    if (
      question.difficulty ===
      "Intermediate"
    ) {

      const match =
        text.match(
          /radius ([\d.]+) units/
        );


      if (!match) {
        return null;
      }


      const radius =
        Number(match[1]);


      const expected =
        `${radius * radius}π`;


      return validateTextAnswer(
        expected,
        question.answer
      );

    }


    const match =
      text.match(
        /floor is ([\d.]+) feet by ([\d.]+) feet.*A ([\d.]+)-by-([\d.]+) foot/
      );


    if (!match) {
      return null;
    }


    const outerLength =
      Number(match[1]);

    const outerWidth =
      Number(match[2]);

    const innerLength =
      Number(match[3]);

    const innerWidth =
      Number(match[4]);


    const expected =
      outerLength *
      outerWidth -
      innerLength *
      innerWidth;


    return validateNumericAnswer(
      expected,
      question.answer
    );

  }


  /* =======================================================
     TRIANGLE AREA
     ======================================================= */

  function validateTriangleArea(
    question
  ) {

    const text =
      question.question;


    if (
      question.difficulty ===
      "Foundational"
    ) {

      const match =
        text.match(
          /base ([\d.]+) units and height ([\d.]+) units/
        );


      if (!match) {
        return null;
      }


      const expected =
        Number(match[1]) *
        Number(match[2]) /
        2;


      return validateNumericAnswer(
        expected,
        question.answer
      );

    }


    if (
      question.difficulty ===
      "Intermediate"
    ) {

      const match =
        text.match(
          /area ([\d.]+) square units and base ([\d.]+) units/
        );


      if (!match) {
        return null;
      }


      const area =
        Number(match[1]);

      const base =
        Number(match[2]);


      const expected =
        2 *
        area /
        base;


      return validateNumericAnswer(
        expected,
        question.answer
      );

    }


    const match =
      text.match(
        /base-height pairs are ([\d.]+) by ([\d.]+) and ([\d.]+) by ([\d.]+)/
      );


    if (!match) {
      return null;
    }


    const base1 =
      Number(match[1]);

    const height1 =
      Number(match[2]);

    const base2 =
      Number(match[3]);

    const height2 =
      Number(match[4]);


    const expected =
      base1 *
      height1 /
      2 +
      base2 *
      height2 /
      2;


    return validateNumericAnswer(
      expected,
      question.answer
    );

  }


  /* =======================================================
     RIGHT TRIANGLES
     ======================================================= */

  function validateRightTriangles(
    question
  ) {

    const text =
      question.question;


    if (
      question.difficulty ===
      "Foundational"
    ) {

      const match =
        text.match(
          /legs ([\d.]+) and ([\d.]+)/
        );


      if (!match) {
        return null;
      }


      const a =
        Number(match[1]);

      const b =
        Number(match[2]);


      const expected =
        Math.sqrt(
          a * a +
          b * b
        );


      return validateNumericAnswer(
        expected,
        question.answer
      );

    }


    if (
      question.difficulty ===
      "Intermediate"
    ) {

      const match =
        text.match(
          /one leg ([\d.]+) and hypotenuse ([\d.]+)/
        );


      if (!match) {
        return null;
      }


      const leg =
        Number(match[1]);

      const hypotenuse =
        Number(match[2]);


      const expected =
        Math.sqrt(
          hypotenuse *
          hypotenuse -
          leg *
          leg
        );


      return validateNumericAnswer(
        expected,
        question.answer
      );

    }


    const match =
      text.match(
        /angle of ([\d.]+)°.*adjacent side is ([\d.]+) units/
      );


    if (!match) {
      return null;
    }


    const angle =
      Number(match[1]);

    const adjacent =
      Number(match[2]);


    const radians =
      angle *
      Math.PI /
      180;


    const expected =
      roundNumber(
        adjacent *
        Math.tan(
          radians
        ),
        1
      );


    /*
      The generator uses common rounded tangent
      constants, so allow a small tolerance.
    */

    return validateNumericAnswer(
      expected,
      question.answer,
      0.1
    );

  }


  /* =======================================================
     MEAN
     ======================================================= */

  function validateMean(
    question
  ) {

    const text =
      question.question;


    if (
      question.difficulty ===
      "Foundational"
    ) {

      const match =
        text.match(
          /mean of ([\d.,\s-]+)\./
        );


      if (!match) {
        return null;
      }


      const values =
        match[1]
          .split(",")
          .map(
            value =>
              Number(
                value.trim()
              )
          );


      const expected =
        values.reduce(
          (
            total,
            value
          ) =>
            total +
            value,
          0
        ) /
        values.length;


      return validateNumericAnswer(
        expected,
        question.answer
      );

    }


    if (
      question.difficulty ===
      "Intermediate"
    ) {

      const match =
        text.match(
          /([\d.]+) values have a mean of ([\d.]+).*If ([\d.]+) is added/
        );


      if (!match) {
        return null;
      }


      const count =
        Number(match[1]);

      const mean =
        Number(match[2]);

      const newValue =
        Number(match[3]);


      const expected =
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


      return validateNumericAnswer(
        expected,
        question.answer
      );

    }


    const match =
      text.match(
        /([\d.]+) students average ([\d.]+), and ([\d.]+) students average ([\d.]+)/
      );


    if (!match) {
      return null;
    }


    const count1 =
      Number(match[1]);

    const mean1 =
      Number(match[2]);

    const count2 =
      Number(match[3]);

    const mean2 =
      Number(match[4]);


    const expected =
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


    return validateNumericAnswer(
      expected,
      question.answer
    );

  }


  /* =======================================================
     PROBABILITY
     ======================================================= */

  function validateProbability(
    question
  ) {

    const text =
      question.question;


    if (
      question.difficulty ===
      "Foundational"
    ) {

      const match =
        text.match(
          /contains ([\d.]+) red marbles and ([\d.]+) blue marbles/
        );


      if (!match) {
        return null;
      }


      const red =
        Number(match[1]);

      const blue =
        Number(match[2]);


      const expected =
        simplifyFraction(
          red,
          red + blue
        );


      return validateTextAnswer(
        expected,
        question.answer
      );

    }


    if (
      question.difficulty ===
      "Intermediate"
    ) {

      const match =
        text.match(
          /contains ([\d.]+) objects, and ([\d.]+) are green/
        );


      if (!match) {
        return null;
      }


      const total =
        Number(match[1]);

      const green =
        Number(match[2]);


      const expected =
        simplifyFraction(
          green *
          (
            green - 1
          ),
          total *
          (
            total - 1
          )
        );


      return validateTextAnswer(
        expected,
        question.answer
      );

    }


    const match =
      text.match(
        /Box A has ([\d.]+) winning tickets out of ([\d.]+).*Box B has ([\d.]+) winning tickets out of ([\d.]+)/
      );


    if (!match) {
      return null;
    }


    const success1 =
      Number(match[1]);

    const total1 =
      Number(match[2]);

    const success2 =
      Number(match[3]);

    const total2 =
      Number(match[4]);


    const expected =
      simplifyFraction(
        success1 *
        success2,
        total1 *
        total2
      );


    return validateTextAnswer(
      expected,
      question.answer
    );

  }


  /* =======================================================
     RANGE
     ======================================================= */

  function validateRange(
    question
  ) {

    const text =
      question.question;


    if (
      question.difficulty ===
      "Foundational"
    ) {

      const match =
        text.match(
          /range of ([\d.,\s-]+)\?/
        );


      if (!match) {
        return null;
      }


      const values =
        match[1]
          .split(",")
          .map(
            value =>
              Number(
                value.trim()
              )
          );


      const expected =
        Math.max(
          ...values
        ) -
        Math.min(
          ...values
        );


      return validateNumericAnswer(
        expected,
        question.answer
      );

    }


    if (
      question.difficulty ===
      "Intermediate"
    ) {

      const match =
        text.match(
          /minimum ([\d.]+) and maximum ([\d.]+).*new value of ([\d.]+)/
        );


      if (!match) {
        return null;
      }


      const minimum =
        Number(match[1]);

      const maximum =
        Number(match[2]);

      const newValue =
        Number(match[3]);


      const expected =
        Math.max(
          maximum,
          newValue
        ) -
        Math.min(
          minimum,
          newValue
        );


      return validateNumericAnswer(
        expected,
        question.answer
      );

    }


    const match =
      text.match(
        /minimum ([\d.]+) and maximum ([\d.]+).*Values (-?[\d.]+) and (-?[\d.]+) are added/
      );


    if (!match) {
      return null;
    }


    const oldMinimum =
      Number(match[1]);

    const oldMaximum =
      Number(match[2]);

    const add1 =
      Number(match[3]);

    const add2 =
      Number(match[4]);


    const expected =
      Math.max(
        oldMaximum,
        add1,
        add2
      ) -
      Math.min(
        oldMinimum,
        add1,
        add2
      );


    return validateNumericAnswer(
      expected,
      question.answer
    );

  }


  /* =======================================================
     VALIDATOR MAP
     ======================================================= */

  const VALIDATORS = {

    "Percent":
      validatePercent,

    "Rates":
      validateRates,

    "Proportions":
      validateProportions,

    "Linear Equations":
      validateLinearEquations,

    "Distributive Property":
      validateDistributive,

    "Slope":
      validateSlope,

    "Area":
      validateArea,

    "Triangle Area":
      validateTriangleArea,

    "Right Triangles":
      validateRightTriangles,

    "Mean":
      validateMean,

    "Probability":
      validateProbability,

    "Range":
      validateRange

  };


  /* =======================================================
     CHECK ONE QUESTION
     ======================================================= */

  function validateQuestionMath(
    question
  ) {

    if (
      !question ||
      typeof question !==
        "object"
    ) {

      return {

        passed:
          false,

        skipped:
          false,

        reason:
          "Question object is missing."

      };

    }


    const validator =
      VALIDATORS[
        question.skill
      ];


    if (
      typeof validator !==
        "function"
    ) {

      return {

        passed:
          false,

        skipped:
          true,

        reason:
          `No math validator exists for ${question.skill}.`

      };

    }


    try {

      const result =
        validator(
          question
        );


      if (
        result === null
      ) {

        return {

          passed:
            false,

          skipped:
            false,

          reason:
            "Validator could not parse the question text."

        };

      }


      return {

        passed:
          result === true,

        skipped:
          false,

        reason:
          result
            ? ""
            : "Independent calculation did not match the stored answer."

      };

    } catch (error) {

      return {

        passed:
          false,

        skipped:
          false,

        reason:
          error instanceof Error
            ? error.message
            : String(error)

      };

    }

  }


  /* =======================================================
     GENERATE VALIDATION QUESTION
     ======================================================= */

  function createValidationQuestion(
    skill,
    difficulty
  ) {

    /*
      The public generator is intentionally used so this
      validator tests the same path the application uses.
    */

    return engine
      .generateSkillQuestionByDifficulty(
        skill,
        difficulty
      );

  }


  /* =======================================================
     SINGLE 36-PATH MATH CHECK
     ======================================================= */

  function runMathCheck() {

    const results = [];

    let passed = 0;

    let failed = 0;

    let skipped = 0;


    console.group(
      "TSIA2 MATHEMATICAL VALIDATION"
    );


    engine.skills.forEach(
      skill => {

        DIFFICULTIES.forEach(
          difficulty => {

            let question =
              null;

            let validation;


            try {

              question =
                createValidationQuestion(
                  skill,
                  difficulty
                );


              validation =
                validateQuestionMath(
                  question
                );

            } catch (error) {

              validation = {

                passed:
                  false,

                skipped:
                  false,

                reason:
                  error instanceof Error
                    ? error.message
                    : String(error)

              };

            }


            if (
              validation.skipped
            ) {

              skipped++;


              console.warn(
                `SKIP | ${skill} | ${difficulty}`,
                validation.reason
              );

            } else if (
              validation.passed
            ) {

              passed++;


              console.log(
                `PASS | ${skill} | ${difficulty}`
              );

            } else {

              failed++;


              console.error(
                `FAIL | ${skill} | ${difficulty}`,
                validation.reason,
                question
              );

            }


            results.push({

              skill,

              difficulty,

              passed:
                validation.passed,

              skipped:
                validation.skipped,

              reason:
                validation.reason,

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
      `Math paths tested: ${results.length}`
    );

    console.log(
      `Passed: ${passed}`
    );

    console.log(
      `Failed: ${failed}`
    );

    console.log(
      `Skipped: ${skipped}`
    );


    if (
      failed === 0 &&
      skipped === 0
    ) {

      console.log(
        "MATHEMATICAL CHECK: ALL PATHS PASSED"
      );

    } else {

      console.error(
        "MATHEMATICAL CHECK: REVIEW REQUIRED"
      );

    }


    console.groupEnd();


    return {

      total:
        results.length,

      passed,

      failed,

      skipped,

      allPassed:
        failed === 0 &&
        skipped === 0,

      results

    };

  }


  /* =======================================================
     MATH STRESS CHECK
     ======================================================= */

  function runMathStressCheck(
    samplesPerPath = 20
  ) {

    const samples =
      Math.max(
        1,
        Math.min(
          100,
          Math.floor(
            Number(
              samplesPerPath
            ) || 20
          )
        )
      );


    let tested = 0;

    let passed = 0;

    let failed = 0;

    let skipped = 0;


    const failures = [];

    const skippedItems = [];


    console.group(
      "TSIA2 MATHEMATICAL STRESS CHECK"
    );


    engine.skills.forEach(
      skill => {

        DIFFICULTIES.forEach(
          difficulty => {

            for (
              let sample = 1;

              sample <= samples;

              sample++
            ) {

              tested++;


              let question =
                null;

              let validation;


              try {

                question =
                  createValidationQuestion(
                    skill,
                    difficulty
                  );


                validation =
                  validateQuestionMath(
                    question
                  );

              } catch (error) {

                validation = {

                  passed:
                    false,

                  skipped:
                    false,

                  reason:
                    error instanceof Error
                      ? error.message
                      : String(error)

                };

              }


              if (
                validation.skipped
              ) {

                skipped++;


                skippedItems.push({

                  skill,

                  difficulty,

                  sample,

                  reason:
                    validation.reason,

                  question

                });

              } else if (
                validation.passed
              ) {

                passed++;

              } else {

                failed++;


                failures.push({

                  skill,

                  difficulty,

                  sample,

                  reason:
                    validation.reason,

                  question

                });

              }

            }

          }
        );

      }
    );


    const report = {

      samplesPerPath:
        samples,

      tested,

      passed,

      failed,

      skipped,

      allPassed:
        failed === 0 &&
        skipped === 0,

      failures,

      skippedItems

    };


    console.log(
      `Samples per path: ${samples}`
    );

    console.log(
      `Questions tested: ${tested}`
    );

    console.log(
      `Passed: ${passed}`
    );

    console.log(
      `Failed: ${failed}`
    );

    console.log(
      `Skipped: ${skipped}`
    );


    if (
      report.allPassed
    ) {

      console.log(
        "MATHEMATICAL STRESS CHECK: ALL QUESTIONS PASSED"
      );

    } else {

      console.error(
        "MATHEMATICAL STRESS CHECK: REVIEW REQUIRED",
        report
      );

    }


    console.groupEnd();


    return report;

  }


  /* =======================================================
     EXPOSE VALIDATOR
     ======================================================= */

  window.TSIA2MathValidator = {

    validateQuestionMath,

    runMathCheck,

    runMathStressCheck

  };

})();
