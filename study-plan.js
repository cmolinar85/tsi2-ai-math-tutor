/* =========================================================
   TSIA2 AI MATH TUTOR
   PERSONALIZED STUDY PLAN CONTROLLER
   ========================================================= */

"use strict";

document.addEventListener("DOMContentLoaded", () => {

  /* =======================================================
     ENGINES
     ======================================================= */

  const engine =
    window.TSIA2QuestionEngine;

  const progress =
    window.TSIA2Progress;


  if (!engine) {

    console.error(
      "Study Plan: Question engine was not loaded."
    );

    return;
  }


  if (!progress) {

    console.error(
      "Study Plan: Progress engine was not loaded."
    );

    return;
  }


  /* =======================================================
     ELEMENTS
     ======================================================= */

  const studyPlanSection =
    document.getElementById(
      "study-plan-section"
    );

  const homeStudyPlanButton =
    document.getElementById(
      "home-study-plan-btn"
    );

  const diagnosticStudyPlanButton =
    document.getElementById(
      "diagnostic-view-study-plan-btn"
    );

  const studyPlanMasteredCount =
    document.getElementById(
      "study-plan-mastered-count"
    );

  const studyPlanStrongCount =
    document.getElementById(
      "study-plan-strong-count"
    );

  const studyPlanProgressCount =
    document.getElementById(
      "study-plan-progress-count"
    );

  const studyPlanNotStartedCount =
    document.getElementById(
      "study-plan-not-started-count"
    );

  const studyPlanNextSkill =
    document.getElementById(
      "study-plan-next-skill"
    );

  const studyPlanNextDescription =
    document.getElementById(
      "study-plan-next-description"
    );

  const studyPlanNextAccuracy =
    document.getElementById(
      "study-plan-next-accuracy"
    );

  const studyPlanNextAttempts =
    document.getElementById(
      "study-plan-next-attempts"
    );

  const studyPlanNextStatus =
    document.getElementById(
      "study-plan-next-status"
    );

  const studyPlanNextButton =
    document.getElementById(
      "study-plan-next-button"
    );

  const studyPlanSkillList =
    document.getElementById(
      "study-plan-skill-list"
    );

  const studyPlanDiagnosticButton =
    document.getElementById(
      "study-plan-diagnostic-btn"
    );

  const studyPlanPracticeButton =
    document.getElementById(
      "study-plan-practice-btn"
    );

  const studyPlanTestButton =
    document.getElementById(
      "study-plan-test-btn"
    );

  const studyPlanStatusMessage =
    document.getElementById(
      "study-plan-status-message"
    );

  const studyPlanNavButton =
    document.querySelector(
      '.nav-button[data-section="study-plan"]'
    );

  const navButtons =
    document.querySelectorAll(
      ".nav-button"
    );

  const appSections =
    document.querySelectorAll(
      ".app-section"
    );


  /* =======================================================
     REQUIRED ELEMENT CHECK
     ======================================================= */

  if (
    !studyPlanSection ||
    !studyPlanSkillList
  ) {

    console.error(
      "Study Plan: Required HTML elements are missing."
    );

    return;
  }


  /* =======================================================
     STUDY PLAN STATE
     ======================================================= */

  let currentRecommendedSkill =
    null;

  let currentStudyPlan =
    [];


  /* =======================================================
     SKILL CATEGORY LOOKUP
     ======================================================= */

  function getSkillCategory(
    skillName
  ) {

    const categorySkills =
      engine.categorySkills || {};


    const match =
      Object.entries(
        categorySkills
      ).find(
        ([, skills]) => {

          return (
            Array.isArray(
              skills
            ) &&
            skills.includes(
              skillName
            )
          );

        }
      );


    return match
      ? match[0]
      : "Math Practice";

  }


  /* =======================================================
     SAFE NUMBER HELPERS
     ======================================================= */

  function safeNumber(
    value
  ) {

    const number =
      Number(value);


    return Number.isFinite(
      number
    )
      ? number
      : 0;

  }


  function safeAccuracy(
    correct,
    attempted,
    providedAccuracy
  ) {

    const attemptedNumber =
      safeNumber(
        attempted
      );


    if (
      attemptedNumber <= 0
    ) {

      return 0;

    }


    const provided =
      Number(
        providedAccuracy
      );


    if (
      Number.isFinite(
        provided
      )
    ) {

      return Math.max(
        0,
        Math.min(
          100,
          Math.round(
            provided
          )
        )
      );

    }


    return Math.max(
      0,
      Math.min(
        100,
        Math.round(
          (
            safeNumber(
              correct
            ) /
            attemptedNumber
          ) *
          100
        )
      )
    );

  }


  /* =======================================================
     MASTERY CALCULATION
     ======================================================= */

  function calculateMastery(
    attempted,
    accuracy
  ) {

    const attempts =
      safeNumber(
        attempted
      );

    const score =
      safeNumber(
        accuracy
      );


    /*
      No evidence yet.
    */

    if (
      attempts === 0
    ) {

      return {

        name:
          "Not Started",

        className:
          "not-started",

        rank:
          0,

        description:
          "No answers recorded yet."

      };

    }


    /*
      Early results are labeled Learning so one or two
      lucky answers cannot immediately mark a skill strong.
    */

    if (
      attempts < 3
    ) {

      return {

        name:
          "Learning",

        className:
          "learning",

        rank:
          1,

        description:
          "Early practice data is still being collected."

      };

    }


    /*
      Mastery requires both strong accuracy and enough
      repeated evidence.
    */

    if (
      attempts >= 10 &&
      score >= 90
    ) {

      return {

        name:
          "Mastered",

        className:
          "mastered",

        rank:
          4,

        description:
          "High accuracy supported by repeated practice."

      };

    }


    /*
      Strong requires at least six attempts.
    */

    if (
      attempts >= 6 &&
      score >= 75
    ) {

      return {

        name:
          "Strong",

        className:
          "strong",

        rank:
          3,

        description:
          "Consistent performance with enough evidence."

      };

    }


    /*
      Developing reflects partial understanding.
    */

    if (
      score >= 50
    ) {

      return {

        name:
          "Developing",

        className:
          "developing",

        rank:
          2,

        description:
          "Progress is visible, but more practice is needed."

      };

    }


    return {

      name:
        "Learning",

      className:
        "learning",

      rank:
        1,

      description:
        "This skill needs focused foundational practice."

    };

  }


  /* =======================================================
     BUILD COMPLETE SKILL DATA
     ======================================================= */

  function buildStudyPlanData() {

    const dashboard =
      progress.getDashboardData();


    const dashboardSkills =
      Array.isArray(
        dashboard.skills
      )
        ? dashboard.skills
        : [];


    const savedSkillMap =
      new Map();


    dashboardSkills.forEach(
      skill => {

        if (
          skill &&
          typeof skill.name ===
            "string"
        ) {

          savedSkillMap.set(
            skill.name,
            skill
          );

        }

      }
    );


    const engineSkills =
      Array.isArray(
        engine.skills
      )
        ? engine.skills
        : [];


    const plan =
      engineSkills.map(
        (
          skillName,
          originalIndex
        ) => {

          const saved =
            savedSkillMap.get(
              skillName
            ) || {};


          const attempted =
            safeNumber(
              saved.attempted
            );


          const correct =
            safeNumber(
              saved.correct
            );


          const tutorUses =
            safeNumber(
              saved.tutorUses
            );


          const accuracy =
            safeAccuracy(
              correct,
              attempted,
              saved.accuracy
            );


          const mastery =
            calculateMastery(
              attempted,
              accuracy
            );


          return {

            name:
              skillName,

            category:
              getSkillCategory(
                skillName
              ),

            originalIndex,

            attempted,

            correct,

            incorrect:
              Math.max(
                0,
                attempted -
                correct
              ),

            tutorUses,

            accuracy,

            mastery

          };

        }
      );


    /*
      Recommended order:

      1. Skills already attempted but performing poorly
      2. Other in-progress skills
      3. Not-started skills
      4. Strong skills
      5. Mastered skills

      Within similar statuses, lower accuracy comes first.
    */

    plan.sort(
      (
        first,
        second
      ) => {

        const firstPriority =
          getRecommendationPriority(
            first
          );

        const secondPriority =
          getRecommendationPriority(
            second
          );


        if (
          firstPriority !==
          secondPriority
        ) {

          return (
            firstPriority -
            secondPriority
          );

        }


        if (
          first.attempted > 0 &&
          second.attempted > 0 &&
          first.accuracy !==
            second.accuracy
        ) {

          return (
            first.accuracy -
            second.accuracy
          );

        }


        if (
          first.attempted !==
          second.attempted
        ) {

          return (
            second.attempted -
            first.attempted
          );

        }


        return (
          first.originalIndex -
          second.originalIndex
        );

      }
    );


    return plan;

  }


  function getRecommendationPriority(
    skill
  ) {

    const status =
      skill.mastery.name;


    if (
      skill.attempted >= 3 &&
      skill.accuracy < 50
    ) {

      return 0;

    }


    if (
      status ===
      "Learning"
    ) {

      return 1;

    }


    if (
      status ===
      "Developing"
    ) {

      return 2;

    }


    if (
      status ===
      "Not Started"
    ) {

      return 3;

    }


    if (
      status ===
      "Strong"
    ) {

      return 4;

    }


    return 5;

  }


  /* =======================================================
     FIND RECOMMENDED NEXT SKILL
     ======================================================= */

  function findRecommendedSkill(
    plan
  ) {

    if (
      !Array.isArray(
        plan
      ) ||
      !plan.length
    ) {

      return null;

    }


    /*
      Prefer a skill with recorded evidence that is not
      yet Strong or Mastered.
    */

    const attemptedWeakSkill =
      plan.find(
        skill => {

          return (
            skill.attempted > 0 &&
            skill.mastery.name !==
              "Strong" &&
            skill.mastery.name !==
              "Mastered"
          );

        }
      );


    if (attemptedWeakSkill) {

      return attemptedWeakSkill;

    }


    /*
      If all attempted skills are already strong,
      recommend the first unstarted skill.
    */

    const unstartedSkill =
      plan.find(
        skill => {

          return (
            skill.mastery.name ===
            "Not Started"
          );

        }
      );


    if (unstartedSkill) {

      return unstartedSkill;

    }


    /*
      If every skill has been attempted, return the
      weakest non-mastered skill.
    */

    const nonMasteredSkill =
      plan.find(
        skill => {

          return (
            skill.mastery.name !==
            "Mastered"
          );

        }
      );


    return (
      nonMasteredSkill ||
      plan[0]
    );

  }


  /* =======================================================
     DISPLAY HELPERS
     ======================================================= */

  function getMasteryBadgeClass(
    masteryClass
  ) {

    switch (
      masteryClass
    ) {

      case "mastered":
        return "study-plan-status-mastered";

      case "strong":
        return "study-plan-status-strong";

      case "developing":
        return "study-plan-status-developing";

      case "learning":
        return "study-plan-status-learning";

      default:
        return "study-plan-status-not-started";

    }

  }


  function getMasteryBarClass(
    masteryClass
  ) {

    switch (
      masteryClass
    ) {

      case "mastered":
        return "mastered";

      case "strong":
        return "strong";

      case "developing":
        return "developing";

      case "learning":
        return "learning";

      default:
        return "not-started";

    }

  }


  function getProgressWidth(
    skill
  ) {

    if (
      skill.attempted === 0
    ) {

      return 0;

    }


    return Math.max(
      4,
      Math.min(
        100,
        skill.accuracy
      )
    );

  }


  /* =======================================================
     LAUNCH EXISTING ADAPTIVE PRACTICE
     ======================================================= */

 function startSkillPractice(
  skillName
) {

  studyPlanStatusMessage.textContent =
    "";


  if (
    !window.TSIA2Practice ||
    typeof window.TSIA2Practice.startSkill !==
      "function"
  ) {

    studyPlanStatusMessage.textContent =
      "Adaptive practice is not ready. Refresh the page and try again.";

    return;

  }


  studyPlanSection.classList.add(
    "hidden"
  );


  window.TSIA2Practice.startSkill(
    skillName
  );

}
      );


    if (!matchingButton) {

      studyPlanStatusMessage.textContent =
        `Practice could not be opened for ${skillName}.`;

      return;

    }


    studyPlanStatusMessage.textContent =
  "";


/*
  Hide the Study Plan before handing control to the
  existing adaptive-practice button.
*/

studyPlanSection.classList.add(
  "hidden"
);


window.setTimeout(
  () => {

    matchingButton.click();

  },
  0
);
  }


  /* =======================================================
     RENDER SUMMARY COUNTS
     ======================================================= */

  function renderSummaryCounts(
    plan
  ) {

    const mastered =
      plan.filter(
        skill =>
          skill.mastery.name ===
          "Mastered"
      ).length;


    const strong =
      plan.filter(
        skill =>
          skill.mastery.name ===
          "Strong"
      ).length;


    const notStarted =
      plan.filter(
        skill =>
          skill.mastery.name ===
          "Not Started"
      ).length;


    const inProgress =
      plan.length -
      mastered -
      strong -
      notStarted;


    studyPlanMasteredCount.textContent =
      mastered;


    studyPlanStrongCount.textContent =
      strong;


    studyPlanProgressCount.textContent =
      inProgress;


    studyPlanNotStartedCount.textContent =
      notStarted;

  }


  /* =======================================================
     RENDER RECOMMENDED NEXT CARD
     ======================================================= */

  function renderRecommendedNext(
    recommended
  ) {

    currentRecommendedSkill =
      recommended
        ? recommended.name
        : null;


    if (!recommended) {

      studyPlanNextSkill.textContent =
        "Complete the diagnostic or begin practicing";


      studyPlanNextDescription.textContent =
        "Your recommended next skill will appear after progress information is available.";


      studyPlanNextAccuracy.textContent =
        "--";


      studyPlanNextAttempts.textContent =
        "0";


      studyPlanNextStatus.textContent =
        "Not Started";


      studyPlanNextButton.disabled =
        true;


      return;

    }


    studyPlanNextSkill.textContent =
      recommended.name;


    if (
      recommended.attempted === 0
    ) {

      studyPlanNextDescription.textContent =
        `${recommended.name} has not been started yet. Begin at Intermediate and let adaptive practice find the right level.`;

    } else {

      studyPlanNextDescription.textContent =
        `${recommended.name} currently has ${recommended.accuracy}% accuracy across ${recommended.attempted} attempts. Adaptive practice will adjust the difficulty as performance changes.`;

    }


    studyPlanNextAccuracy.textContent =
      recommended.attempted > 0
        ? `${recommended.accuracy}%`
        : "--";


    studyPlanNextAttempts.textContent =
      recommended.attempted;


    studyPlanNextStatus.textContent =
      recommended.mastery.name;


    studyPlanNextButton.disabled =
      false;

  }


  /* =======================================================
     CREATE A SKILL CARD
     ======================================================= */

  function createSkillCard(
    skill,
    index
  ) {

    const card =
      document.createElement(
        "article"
      );


    card.className =
      `study-plan-skill-card mastery-card-${skill.mastery.className}`;


    const order =
      document.createElement(
        "div"
      );


    order.className =
      "study-plan-skill-order";


    order.textContent =
      String(
        index + 1
      ).padStart(
        2,
        "0"
      );


    const content =
      document.createElement(
        "div"
      );


    content.className =
      "study-plan-skill-content";


    const top =
      document.createElement(
        "div"
      );


    top.className =
      "study-plan-skill-top";


    const headingArea =
      document.createElement(
        "div"
      );


    const category =
      document.createElement(
        "span"
      );


    category.className =
      "study-plan-skill-category";


    category.textContent =
      skill.category;


    const heading =
      document.createElement(
        "h3"
      );


    heading.textContent =
      skill.name;


    headingArea.appendChild(
      category
    );


    headingArea.appendChild(
      heading
    );


    const badge =
      document.createElement(
        "span"
      );


    badge.className =
      `study-plan-status-badge ${getMasteryBadgeClass(skill.mastery.className)}`;


    badge.textContent =
      skill.mastery.name;


    top.appendChild(
      headingArea
    );


    top.appendChild(
      badge
    );


    const description =
      document.createElement(
        "p"
      );


    description.className =
      "study-plan-skill-description";


    description.textContent =
      skill.mastery.description;


    const statistics =
      document.createElement(
        "div"
      );


    statistics.className =
      "study-plan-skill-stats";


    const accuracy =
      document.createElement(
        "span"
      );


    accuracy.innerHTML =
      `Accuracy: <strong>${
        skill.attempted > 0
          ? `${skill.accuracy}%`
          : "--"
      }</strong>`;


    const attempts =
      document.createElement(
        "span"
      );


    attempts.innerHTML =
      `Attempts: <strong>${skill.attempted}</strong>`;


    const correct =
      document.createElement(
        "span"
      );


    correct.innerHTML =
      `Correct: <strong>${skill.correct}</strong>`;


    const tutorUses =
      document.createElement(
        "span"
      );


    tutorUses.innerHTML =
      `Tutor help: <strong>${skill.tutorUses}</strong>`;


    statistics.appendChild(
      accuracy
    );


    statistics.appendChild(
      attempts
    );


    statistics.appendChild(
      correct
    );


    statistics.appendChild(
      tutorUses
    );


    const progressTrack =
      document.createElement(
        "div"
      );


    progressTrack.className =
      "study-plan-progress-track";


    const progressFill =
      document.createElement(
        "div"
      );


    progressFill.className =
      `study-plan-progress-fill ${getMasteryBarClass(skill.mastery.className)}`;


    progressFill.style.width =
      `${getProgressWidth(skill)}%`;


    progressTrack.appendChild(
      progressFill
    );


    content.appendChild(
      top
    );


    content.appendChild(
      description
    );


    content.appendChild(
      statistics
    );


    content.appendChild(
      progressTrack
    );


    const actionArea =
      document.createElement(
        "div"
      );


    actionArea.className =
      "study-plan-skill-action";


    const practiceButton =
      document.createElement(
        "button"
      );


    practiceButton.type =
      "button";


    practiceButton.className =
      skill.name ===
      currentRecommendedSkill
        ? "primary-button"
        : "secondary-button";


    practiceButton.textContent =
      skill.mastery.name ===
      "Not Started"
        ? "Start Practice"
        : "Practice Skill";


    practiceButton.addEventListener(
      "click",
      () => {

        startSkillPractice(
          skill.name
        );

      }
    );


    actionArea.appendChild(
      practiceButton
    );


    card.appendChild(
      order
    );


    card.appendChild(
      content
    );


    card.appendChild(
      actionArea
    );


    return card;

  }


  /* =======================================================
     RENDER LEARNING PATH
     ======================================================= */

  function renderLearningPath(
    plan
  ) {

    studyPlanSkillList.innerHTML =
      "";


    if (!plan.length) {

      const empty =
        document.createElement(
          "div"
        );


      empty.className =
        "progress-empty-state";


      const heading =
        document.createElement(
          "h4"
        );


      heading.textContent =
        "No skills are available";


      const paragraph =
        document.createElement(
          "p"
        );


      paragraph.textContent =
        "The question engine did not provide a skill list.";


      empty.appendChild(
        heading
      );


      empty.appendChild(
        paragraph
      );


      studyPlanSkillList.appendChild(
        empty
      );


      return;

    }


    plan.forEach(
      (
        skill,
        index
      ) => {

        studyPlanSkillList.appendChild(
          createSkillCard(
            skill,
            index
          )
        );

      }
    );

  }


  /* =======================================================
     COMPLETE STUDY PLAN RENDER
     ======================================================= */

  function renderStudyPlan() {

    currentStudyPlan =
      buildStudyPlanData();


    const recommended =
      findRecommendedSkill(
        currentStudyPlan
      );


    /*
      Set the recommendation before rendering cards so the
      recommended card receives the primary action style.
    */

    currentRecommendedSkill =
      recommended
        ? recommended.name
        : null;


    renderSummaryCounts(
      currentStudyPlan
    );


    renderRecommendedNext(
      recommended
    );


    renderLearningPath(
      currentStudyPlan
    );


    studyPlanStatusMessage.textContent =
      "";

  }


  /* =======================================================
     SHOW STUDY PLAN
     ======================================================= */

  function showStudyPlan() {

    appSections.forEach(
      section => {

        section.classList.add(
          "hidden"
        );

      }
    );


    studyPlanSection.classList.remove(
      "hidden"
    );


    navButtons.forEach(
      button => {

        button.classList.toggle(
          "active",
          button.dataset.section ===
            "study-plan"
        );

      }
    );


    renderStudyPlan();


    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });

  }


  /* =======================================================
     NAVIGATION BRIDGE
     ======================================================= */

  if (studyPlanNavButton) {

    studyPlanNavButton.addEventListener(
      "click",
      () => {

        /*
          app.js may hide sections first because Study Plan
          is new. This listener runs immediately afterward
          and displays the Study Plan correctly.
        */

        showStudyPlan();

      }
    );

  }


  /*
    When another navigation item is selected,
    make sure the Study Plan section does not remain visible.
  */

  navButtons.forEach(
    button => {

      if (
        button.dataset.section ===
        "study-plan"
      ) {

        return;

      }


      button.addEventListener(
        "click",
        () => {

          studyPlanSection.classList.add(
            "hidden"
          );

        }
      );

    }
  );


  /* =======================================================
     HOME AND DIAGNOSTIC ENTRY POINTS
     ======================================================= */

  if (homeStudyPlanButton) {

    homeStudyPlanButton.addEventListener(
      "click",
      showStudyPlan
    );

  }


  if (
    diagnosticStudyPlanButton
  ) {

    diagnosticStudyPlanButton.addEventListener(
      "click",
      showStudyPlan
    );

  }


  /* =======================================================
     RECOMMENDED ACTION
     ======================================================= */

  if (studyPlanNextButton) {

    studyPlanNextButton.addEventListener(
      "click",
      () => {

        if (
          !currentRecommendedSkill
        ) {

          studyPlanStatusMessage.textContent =
            "Complete the diagnostic or answer practice questions first.";

          return;

        }


        startSkillPractice(
          currentRecommendedSkill
        );

      }
    );

  }


  /* =======================================================
     STUDY PLAN FOOTER ACTIONS
     ======================================================= */

  if (
    studyPlanDiagnosticButton
  ) {

    studyPlanDiagnosticButton.addEventListener(
      "click",
      () => {

        const diagnosticNavButton =
          document.querySelector(
            '.nav-button[data-section="diagnostic"]'
          );


        if (diagnosticNavButton) {

          diagnosticNavButton.click();

        }

      }
    );

  }


  if (
    studyPlanPracticeButton
  ) {

    studyPlanPracticeButton.addEventListener(
      "click",
      () => {

        const skillsNavButton =
          document.querySelector(
            '.nav-button[data-section="skills"]'
          );


        if (skillsNavButton) {

          skillsNavButton.click();

        }

      }
    );

  }


  if (
    studyPlanTestButton
  ) {

    studyPlanTestButton.addEventListener(
      "click",
      () => {

        const startTestButton =
          document.getElementById(
            "new-test-btn"
          );


        if (startTestButton) {

          startTestButton.click();

        }

      }
    );

  }


  /* =======================================================
     AUTOMATIC REFRESH
     ======================================================= */

  /*
    Refresh the Study Plan whenever the page regains focus
    while the Study Plan is visible.
  */

  window.addEventListener(
    "focus",
    () => {

      if (
        !studyPlanSection.classList.contains(
          "hidden"
        )
      ) {

        renderStudyPlan();

      }

    }
  );


  /*
    Expose a small refresh bridge so the Study Plan can be
    refreshed manually during testing without modifying
    production data.
  */

  window.TSIA2StudyPlan = {

    refresh:
      renderStudyPlan,

    show:
      showStudyPlan,

    getCurrentPlan:
      () => {

        return currentStudyPlan.map(
          skill => ({

            name:
              skill.name,

            category:
              skill.category,

            attempted:
              skill.attempted,

            correct:
              skill.correct,

            accuracy:
              skill.accuracy,

            mastery:
              skill.mastery.name

          })
        );

      },

    getRecommendedSkill:
      () =>
        currentRecommendedSkill

  };

});
