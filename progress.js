/* =========================================================
   TSIA2 AI MATH TUTOR
   Student Progress & Weak-Area Tracking Engine
   ========================================================= */

"use strict";


/* =========================================================
   STORAGE
   ========================================================= */

const TSIA2_PROGRESS_KEY =
  "tsi2_student_progress_v1";


/* =========================================================
   DEFAULT PROGRESS
   ========================================================= */

function createDefaultProgress() {

  return {

    totalAttempted: 0,

    totalCorrect: 0,

    totalIncorrect: 0,

    tutorUses: 0,

    testsCompleted: 0,

    categories: {},

    skills: {},

    testHistory: []

  };

}


/* =========================================================
   LOAD PROGRESS
   ========================================================= */

function loadProgress() {

  try {

    const saved =
      localStorage.getItem(
        TSIA2_PROGRESS_KEY
      );


    if (!saved) {

      return createDefaultProgress();

    }


    const parsed =
      JSON.parse(saved);


    return {

      ...createDefaultProgress(),

      ...parsed,

      categories:
        parsed.categories || {},

      skills:
        parsed.skills || {},

      testHistory:
        Array.isArray(
          parsed.testHistory
        )
          ? parsed.testHistory
          : []

    };

  } catch (error) {

    console.warn(
      "Student progress could not be loaded."
    );

    return createDefaultProgress();

  }

}


/* =========================================================
   SAVE PROGRESS
   ========================================================= */

function saveProgress(
  progress
) {

  try {

    localStorage.setItem(
      TSIA2_PROGRESS_KEY,
      JSON.stringify(progress)
    );

  } catch (error) {

    console.warn(
      "Student progress could not be saved."
    );

  }

}


/* =========================================================
   CURRENT PROGRESS
   ========================================================= */

let studentProgress =
  loadProgress();


/* =========================================================
   CREATE CATEGORY/SKILL RECORD
   ========================================================= */

function createPerformanceRecord() {

  return {

    attempted: 0,

    correct: 0,

    incorrect: 0,

    tutorUses: 0

  };

}


/* =========================================================
   ENSURE CATEGORY EXISTS
   ========================================================= */

function ensureCategory(
  category
) {

  if (
    !studentProgress.categories[
      category
    ]
  ) {

    studentProgress.categories[
      category
    ] =
      createPerformanceRecord();

  }


  return (
    studentProgress.categories[
      category
    ]
  );

}


/* =========================================================
   ENSURE SKILL EXISTS
   ========================================================= */

function ensureSkill(
  skill
) {

  if (
    !studentProgress.skills[
      skill
    ]
  ) {

    studentProgress.skills[
      skill
    ] =
      createPerformanceRecord();

  }


  return (
    studentProgress.skills[
      skill
    ]
  );

}


/* =========================================================
   RECORD ANSWER
   ========================================================= */

function recordAnswer(
  question,
  isCorrect
) {

  if (!question) {
    return;
  }


  const category =
    question.category ||
    "Unknown";

  const skill =
    question.skill ||
    "Unknown";


  studentProgress.totalAttempted++;


  if (isCorrect) {

    studentProgress.totalCorrect++;

  } else {

    studentProgress.totalIncorrect++;

  }


  const categoryRecord =
    ensureCategory(
      category
    );


  categoryRecord.attempted++;


  if (isCorrect) {

    categoryRecord.correct++;

  } else {

    categoryRecord.incorrect++;

  }


  const skillRecord =
    ensureSkill(
      skill
    );


  skillRecord.attempted++;


  if (isCorrect) {

    skillRecord.correct++;

  } else {

    skillRecord.incorrect++;

  }


  saveProgress(
    studentProgress
  );

}


/* =========================================================
   RECORD TUTOR USE
   ========================================================= */

function recordTutorUse(
  question
) {

  if (!question) {
    return;
  }


  const category =
    question.category ||
    "Unknown";

  const skill =
    question.skill ||
    "Unknown";


  studentProgress.tutorUses++;


  const categoryRecord =
    ensureCategory(
      category
    );


  categoryRecord.tutorUses++;


  const skillRecord =
    ensureSkill(
      skill
    );


  skillRecord.tutorUses++;


  saveProgress(
    studentProgress
  );

}


/* =========================================================
   CALCULATE ACCURACY
   ========================================================= */

function calculateAccuracy(
  record
) {

  if (
    !record ||
    !record.attempted
  ) {

    return null;

  }


  return Math.round(
    (
      record.correct /
      record.attempted
    ) * 100
  );

}


/* =========================================================
   PERFORMANCE LABEL
   ========================================================= */

function getPerformanceLabel(
  record
) {

  if (
    !record ||
    record.attempted === 0
  ) {

    return "Not Started";

  }


  const accuracy =
    calculateAccuracy(
      record
    );


  if (
    record.attempted < 3
  ) {

    return "Still Learning";

  }


  if (
    accuracy >= 85
  ) {

    return "Strong";

  }


  if (
    accuracy >= 70
  ) {

    return "Developing";

  }


  return "Needs Practice";

}


/* =========================================================
   CATEGORY SUMMARY
   ========================================================= */

function getCategorySummary() {

  return Object.entries(
    studentProgress.categories
  )
    .map(
      ([name, record]) => {

        return {

          name,

          attempted:
            record.attempted,

          correct:
            record.correct,

          incorrect:
            record.incorrect,

          tutorUses:
            record.tutorUses,

          accuracy:
            calculateAccuracy(
              record
            ),

          status:
            getPerformanceLabel(
              record
            )

        };

      }
    );

}


/* =========================================================
   SKILL SUMMARY
   ========================================================= */

function getSkillSummary() {

  return Object.entries(
    studentProgress.skills
  )
    .map(
      ([name, record]) => {

        return {

          name,

          attempted:
            record.attempted,

          correct:
            record.correct,

          incorrect:
            record.incorrect,

          tutorUses:
            record.tutorUses,

          accuracy:
            calculateAccuracy(
              record
            ),

          status:
            getPerformanceLabel(
              record
            )

        };

      }
    );

}


/* =========================================================
   FIND WEAKEST AREA
   ========================================================= */

function getWeakestCategory() {

  const categories =
    getCategorySummary()
      .filter(
        category =>
          category.attempted > 0
      );


  if (
    categories.length === 0
  ) {

    return null;

  }


  categories.sort(
    (a, b) => {

      /* Lower accuracy comes first. */

      if (
        a.accuracy !==
        b.accuracy
      ) {

        return (
          a.accuracy -
          b.accuracy
        );

      }


      /*
        If accuracy is tied, the area where
        the student needed more tutor help
        comes first.
      */

      return (
        b.tutorUses -
        a.tutorUses
      );

    }
  );


  return categories[0];

}


/* =========================================================
   FIND STRONGEST AREA
   ========================================================= */

function getStrongestCategory() {

  const categories =
    getCategorySummary()
      .filter(
        category =>
          category.attempted > 0
      );


  if (
    categories.length === 0
  ) {

    return null;

  }


  categories.sort(
    (a, b) => {

      if (
        a.accuracy !==
        b.accuracy
      ) {

        return (
          b.accuracy -
          a.accuracy
        );

      }


      return (
        a.tutorUses -
        b.tutorUses
      );

    }
  );


  return categories[0];

}


/* =========================================================
   FIND WEAKEST SKILL
   ========================================================= */

function getWeakestSkill() {

  const skills =
    getSkillSummary()
      .filter(
        skill =>
          skill.attempted > 0
      );


  if (
    skills.length === 0
  ) {

    return null;

  }


  skills.sort(
    (a, b) => {

      if (
        a.accuracy !==
        b.accuracy
      ) {

        return (
          a.accuracy -
          b.accuracy
        );

      }


      return (
        b.tutorUses -
        a.tutorUses
      );

    }
  );


  return skills[0];

}


/* =========================================================
   OVERALL ACCURACY
   ========================================================= */

function getOverallAccuracy() {

  if (
    studentProgress.totalAttempted ===
    0
  ) {

    return null;

  }


  return Math.round(
    (
      studentProgress.totalCorrect /
      studentProgress.totalAttempted
    ) * 100
  );

}


/* =========================================================
   COMPLETE TEST
   ========================================================= */

function recordCompletedTest(
  correct,
  total
) {

  const safeCorrect =
    Number(correct);

  const safeTotal =
    Number(total);


  if (
    !Number.isFinite(
      safeCorrect
    ) ||
    !Number.isFinite(
      safeTotal
    ) ||
    safeTotal <= 0
  ) {

    return;
  }


  const score =
    Math.round(
      (
        safeCorrect /
        safeTotal
      ) * 100
    );


  studentProgress.testsCompleted++;


  studentProgress.testHistory.push({

    correct:
      safeCorrect,

    total:
      safeTotal,

    score,

    completedAt:
      new Date().toISOString()

  });


  /*
    Keep the local history from growing forever.
    The account/database version can store the
    complete history later.
  */

  if (
    studentProgress.testHistory.length >
    50
  ) {

    studentProgress.testHistory =
      studentProgress.testHistory.slice(
        -50
      );

  }


  saveProgress(
    studentProgress
  );

}


/* =========================================================
   GET TEST HISTORY
   ========================================================= */

function getTestHistory() {

  return [
    ...studentProgress.testHistory
  ];

}


/* =========================================================
   GET COMPLETE DASHBOARD DATA
   ========================================================= */

function getDashboardData() {

  return {

    totalAttempted:
      studentProgress.totalAttempted,

    totalCorrect:
      studentProgress.totalCorrect,

    totalIncorrect:
      studentProgress.totalIncorrect,

    overallAccuracy:
      getOverallAccuracy(),

    tutorUses:
      studentProgress.tutorUses,

    testsCompleted:
      studentProgress.testsCompleted,

    strongestCategory:
      getStrongestCategory(),

    weakestCategory:
      getWeakestCategory(),

    weakestSkill:
      getWeakestSkill(),

    categories:
      getCategorySummary(),

    skills:
      getSkillSummary(),

    testHistory:
      getTestHistory()

  };

}


/* =========================================================
   RESET PROGRESS
   ========================================================= */

function resetProgress() {

  studentProgress =
    createDefaultProgress();


  saveProgress(
    studentProgress
  );

}


/* =========================================================
   EXPOSE ENGINE TO APP.JS
   ========================================================= */

window.TSIA2Progress = {

  recordAnswer,

  recordTutorUse,

  recordCompletedTest,

  getDashboardData,

  getCategorySummary,

  getSkillSummary,

  getWeakestCategory,

  getStrongestCategory,

  getWeakestSkill,

  getOverallAccuracy,

  getTestHistory,

  resetProgress

};
