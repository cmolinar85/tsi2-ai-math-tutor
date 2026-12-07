/* =========================================================
   TSIA2 AI MATH TUTOR
   Main Application Controller
   Adaptive Difficulty Version
   ========================================================= */

"use strict";

document.addEventListener("DOMContentLoaded", () => {

  /* =======================================================
     SETTINGS AND ENGINES
     ======================================================= */

  const TUTOR_API_URL =
    "https://tsi2-ai-math-tutor.onrender.com/api/tutor";

  const SKILL_SESSION_LENGTH = 10;

  const DIFFICULTIES = [
    "Foundational",
    "Intermediate",
    "Advanced"
  ];

  const engine =
    window.TSIA2QuestionEngine;

  const progress =
    window.TSIA2Progress;


  if (!engine) {

    console.error(
      "TSIA2 Question Engine was not loaded."
    );

    return;
  }


  if (!progress) {

    console.error(
      "TSIA2 Progress Engine was not loaded."
    );

    return;
  }


  /* =======================================================
     APPLICATION STATE
     ======================================================= */

  let currentTest = [];

  let currentQuestionIndex = 0;

  let selectedAnswer = null;

  let correctAnswers = 0;

  let answered = false;

  let testStarted = false;

  let testCompleted = false;

  let tutorHelpLevel = 0;

  let tutorIsLoading = false;

  let tutorUseRecordedForQuestion = false;

  let practiceMode = "test";

  let activePracticeSkill = null;

  let recommendedSkill = null;

  let adaptiveDifficulty = "Intermediate";

  let correctStreak = 0;

  let incorrectStreak = 0;

  let pendingDifficultyMessage = "";


  /* =======================================================
     GENERAL ELEMENTS
     ======================================================= */

  const newTestButton =
    document.getElementById(
      "new-test-btn"
    );

  const homeStartTestButton =
    document.getElementById(
      "home-start-test"
    );

  const homePracticeButton =
    document.getElementById(
      "home-practice"
    );

  const navButtons =
    document.querySelectorAll(
      ".nav-button"
    );

  const skillChoiceButtons =
    document.querySelectorAll(
      ".skill-choice-card"
    );


  const sections = {

    home:
      document.getElementById(
        "home-section"
      ),

    test:
      document.getElementById(
        "test-section"
      ),

    skills:
      document.getElementById(
        "skills-section"
      ),

    tutor:
      document.getElementById(
        "tutor-section"
      ),

    progress:
      document.getElementById(
        "progress-section"
      ),

    calculator:
      document.getElementById(
        "calculator-section"
      ),

    resources:
      document.getElementById(
        "resources-section"
      )

  };


  /* =======================================================
     PRACTICE ELEMENTS
     ======================================================= */

  const practiceSectionTitle =
    document.getElementById(
      "practice-section-title"
    );

  const practiceSectionDescription =
    document.getElementById(
      "practice-section-description"
    );

  const skillPracticeStatus =
    document.getElementById(
      "skill-practice-status"
    );

  const questionProgress =
    document.getElementById(
      "question-progress"
    );

  const correctCount =
    document.getElementById(
      "correct-count"
    );

  const questionCategory =
    document.getElementById(
      "question-category"
    );

  const questionText =
    document.getElementById(
      "question-text"
    );

  const answerContainer =
    document.getElementById(
      "answer-container"
    );

  const answerFeedback =
    document.getElementById(
      "answer-feedback"
    );

  const checkAnswerButton =
    document.getElementById(
      "check-answer-btn"
    );

  const questionHelpButton =
    document.getElementById(
      "question-help-btn"
    );

  const nextQuestionButton =
    document.getElementById(
      "next-question-btn"
    );


  /* =======================================================
     TUTOR ELEMENTS
     ======================================================= */

  const tutorQuestion =
    document.getElementById(
      "tutor-question"
    );

  const tutorResponse =
    document.getElementById(
      "tutor-response"
    );

  const hintButton =
    document.getElementById(
      "hint-btn"
    );

  const stepButton =
    document.getElementById(
      "step-btn"
    );

  const explainButton =
    document.getElementById(
      "explain-btn"
    );

  const exampleButton =
    document.getElementById(
      "example-btn"
    );

  const dontUnderstandButton =
    document.getElementById(
      "dont-understand-btn"
    );

  const tutorInput =
    document.getElementById(
      "tutor-input"
    );

  const sendTutorMessageButton =
    document.getElementById(
      "send-tutor-message"
    );


  /* =======================================================
     CALCULATOR ELEMENTS
     ======================================================= */

  const calculatorDisplay =
    document.getElementById(
      "calculator-display"
    );

  const calculatorButtons =
    document.getElementById(
      "calculator-buttons"
    );

  const calculatorResult =
    document.getElementById(
      "calculator-result"
    );


  /* =======================================================
     PROGRESS ELEMENTS
     ======================================================= */

  const progressTotalAttempted =
    document.getElementById(
      "progress-total-attempted"
    );

  const progressTotalCorrect =
    document.getElementById(
      "progress-total-correct"
    );

  const progressOverallAccuracy =
    document.getElementById(
      "progress-overall-accuracy"
    );

  const progressTestsCompleted =
    document.getElementById(
      "progress-tests-completed"
    );

  const progressTutorUses =
    document.getElementById(
      "progress-tutor-uses"
    );

  const progressStrongestCategory =
    document.getElementById(
      "progress-strongest-category"
    );

  const progressStrongestDescription =
    document.getElementById(
      "progress-strongest-description"
    );

  const progressWeakestCategory =
    document.getElementById(
      "progress-weakest-category"
    );

  const progressWeakestDescription =
    document.getElementById(
      "progress-weakest-description"
    );

  const progressWeakestSkill =
    document.getElementById(
      "progress-weakest-skill"
    );

  const progressNextDescription =
    document.getElementById(
      "progress-next-description"
    );

  const progressCategoryList =
    document.getElementById(
      "progress-category-list"
    );

  const progressSkillList =
    document.getElementById(
      "progress-skill-list"
    );

  const progressTestHistory =
    document.getElementById(
      "progress-test-history"
    );

  const practiceRecommendedButton =
    document.getElementById(
      "practice-recommended-btn"
    );

  const resetProgressButton =
    document.getElementById(
      "reset-progress-btn"
    );

  const progressStatusMessage =
    document.getElementById(
      "progress-status-message"
    );


  /* =======================================================
     NAVIGATION
     ======================================================= */

  function showSection(
    sectionName
  ) {

    Object.entries(
      sections
    ).forEach(
      ([name, section]) => {

        if (!section) {
          return;
        }


        section.classList.toggle(
          "hidden",
          name !== sectionName
        );

      }
    );


    navButtons.forEach(
      button => {

        button.classList.toggle(
          "active",
          button.dataset.section ===
            sectionName
        );

      }
    );


    if (
      sectionName ===
      "progress"
    ) {

      renderProgressDashboard();

    }


    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });

  }


  navButtons.forEach(
    button => {

      button.addEventListener(
        "click",
        () => {

          showSection(
            button.dataset.section
          );

        }
      );

    }
  );


  /* =======================================================
     CURRENT QUESTION
     ======================================================= */

  function getCurrentQuestion() {

    if (
      !currentTest.length
    ) {

      return null;

    }


    return (
      currentTest[
        currentQuestionIndex
      ] || null
    );

  }


  /* =======================================================
     SESSION STATE
     ======================================================= */

  function resetPracticeState() {

    currentQuestionIndex = 0;

    selectedAnswer = null;

    correctAnswers = 0;

    answered = false;

    testStarted = true;

    testCompleted = false;

    tutorHelpLevel = 0;

    tutorIsLoading = false;

    tutorUseRecordedForQuestion =
      false;

    correctStreak = 0;

    incorrectStreak = 0;

    pendingDifficultyMessage =
      "";


    correctCount.textContent =
      "0";

  }


  /* =======================================================
     TUTOR USE TRACKING
     ======================================================= */

  function recordTutorUseOnce() {

    const question =
      getCurrentQuestion();


    if (
      !question ||
      tutorUseRecordedForQuestion
    ) {

      return;

    }


    progress.recordTutorUse(
      question
    );


    tutorUseRecordedForQuestion =
      true;

  }


  /* =======================================================
     ADAPTIVE DIFFICULTY
     ======================================================= */

  function getDifficultyIndex(
    difficulty
  ) {

    const index =
      DIFFICULTIES.indexOf(
        difficulty
      );


    return index >= 0
      ? index
      : 1;

  }


  function resetAdaptiveDifficulty() {

    adaptiveDifficulty =
      "Intermediate";

    correctStreak = 0;

    incorrectStreak = 0;

    pendingDifficultyMessage =
      "";

  }


  function moveDifficultyUp() {

    const currentIndex =
      getDifficultyIndex(
        adaptiveDifficulty
      );


    const nextIndex =
      Math.min(
        currentIndex + 1,
        DIFFICULTIES.length - 1
      );


    const previousDifficulty =
      adaptiveDifficulty;


    adaptiveDifficulty =
      DIFFICULTIES[
        nextIndex
      ];


    if (
      adaptiveDifficulty !==
      previousDifficulty
    ) {

      pendingDifficultyMessage =
        `Great work. Your next question moves up to ${adaptiveDifficulty}.`;

    } else {

      pendingDifficultyMessage =
        `You are already practicing at the ${adaptiveDifficulty} level.`;

    }

  }


  function moveDifficultyDown() {

    const currentIndex =
      getDifficultyIndex(
        adaptiveDifficulty
      );


    const nextIndex =
      Math.max(
        currentIndex - 1,
        0
      );


    const previousDifficulty =
      adaptiveDifficulty;


    adaptiveDifficulty =
      DIFFICULTIES[
        nextIndex
      ];


    if (
      adaptiveDifficulty !==
      previousDifficulty
    ) {

      pendingDifficultyMessage =
        `The next question moves to ${adaptiveDifficulty} so you can strengthen the foundation.`;

    } else {

      pendingDifficultyMessage =
        `The next question will remain at the ${adaptiveDifficulty} level.`;

    }

  }


  function updateAdaptiveDifficulty(
    isCorrect
  ) {

    if (
      practiceMode === "test"
    ) {

      return;

    }


    if (isCorrect) {

      correctStreak++;

      incorrectStreak = 0;


      if (
        correctStreak >= 2
      ) {

        moveDifficultyUp();

        correctStreak = 0;

      }

    } else {

      incorrectStreak++;

      correctStreak = 0;


      if (
        incorrectStreak >= 2
      ) {

        moveDifficultyDown();

        incorrectStreak = 0;

      }

    }

  }


  function generateAdaptiveQuestion() {

    if (
      typeof engine
        .generateSkillQuestionByDifficulty ===
      "function"
    ) {

      return engine
        .generateSkillQuestionByDifficulty(
          activePracticeSkill,
          adaptiveDifficulty
        );

    }


    return engine
      .generateSkillPracticeQuestion(
        activePracticeSkill
      );

  }


  /* =======================================================
     START FULL TEST
     ======================================================= */

  function startNewTest() {

    try {

      currentTest =
        engine.generateTest();

    } catch (error) {

      console.error(
        "Could not generate test:",
        error
      );


      questionText.textContent =
        "There was a problem creating the test.";

      return;
    }


    practiceMode =
      "test";

    activePracticeSkill =
      null;

    recommendedSkill =
      null;


    practiceSectionTitle.textContent =
      "TSIA2 Math Practice Test";

    practiceSectionDescription.textContent =
      "Complete 20 questions covering all four TSIA2 Math areas.";


    resetPracticeState();


    showSection(
      "test"
    );


    renderQuestion();

  }


  /* =======================================================
     CREATE ADAPTIVE SKILL SESSION
     ======================================================= */

  function createAdaptiveSkillSession(
    skill,
    mode = "skill"
  ) {

    if (
      typeof skill !==
        "string" ||
      !skill.trim()
    ) {

      return false;

    }


    if (
      typeof engine
        .generateSkillPracticeQuestion !==
      "function"
    ) {

      if (skillPracticeStatus) {

        skillPracticeStatus.textContent =
          "The skill-practice generator has not loaded. Refresh and try again.";

      }


      return false;
    }


    activePracticeSkill =
      skill;

    practiceMode =
      mode;


    resetAdaptiveDifficulty();


    try {

      const firstQuestion =
        typeof engine
          .generateSkillQuestionByDifficulty ===
        "function"
          ? engine
              .generateSkillQuestionByDifficulty(
                activePracticeSkill,
                adaptiveDifficulty
              )
          : engine
              .generateSkillPracticeQuestion(
                activePracticeSkill
              );


      currentTest = [
        firstQuestion
      ];

    } catch (error) {

      console.error(
        "Could not create adaptive practice:",
        error
      );


      if (skillPracticeStatus) {

        skillPracticeStatus.textContent =
          "This adaptive practice session could not be created.";

      }


      return false;
    }


    practiceSectionTitle.textContent =
      mode === "recommended"
        ? `Recommended Practice: ${skill}`
        : `${skill} Practice`;


    practiceSectionDescription.textContent =
      `This adaptive 10-question session begins at Intermediate and changes difficulty based on your answers.`;


    if (skillPracticeStatus) {

      skillPracticeStatus.textContent =
        "";

    }


    resetPracticeState();


    /*
      resetPracticeState clears streaks but does not
      change the selected difficulty.
    */

    adaptiveDifficulty =
      "Intermediate";


    showSection(
      "test"
    );


    renderQuestion();


    return true;

  }


  /* =======================================================
     MANUAL SKILL PRACTICE
     ======================================================= */

  function startManualSkillPractice(
    skill
  ) {

    recommendedSkill =
      null;


    createAdaptiveSkillSession(
      skill,
      "skill"
    );

  }


  /* =======================================================
     RECOMMENDED SKILL PRACTICE
     ======================================================= */

  function startRecommendedPractice() {

    const dashboard =
      progress.getDashboardData();


    const weakestSkill =
      dashboard.weakestSkill;


    if (!weakestSkill) {

      progressStatusMessage.textContent =
        "Answer a few questions first so the platform can recommend a skill.";

      return;
    }


    recommendedSkill =
      weakestSkill.name;


    const started =
      createAdaptiveSkillSession(
        recommendedSkill,
        "recommended"
      );


    if (started) {

      progressStatusMessage.textContent =
        "";

    }

  }


  /* =======================================================
     RENDER CURRENT QUESTION
     ======================================================= */

  function renderQuestion() {

    const question =
      getCurrentQuestion();


    if (!question) {

      questionText.textContent =
        "No question is available.";

      return;
    }


    selectedAnswer = null;

    answered = false;

    tutorHelpLevel = 0;

    tutorIsLoading = false;

    tutorUseRecordedForQuestion =
      false;


    const totalQuestions =
      practiceMode === "test"
        ? currentTest.length
        : SKILL_SESSION_LENGTH;


    questionProgress.textContent =
      `${currentQuestionIndex + 1} / ${totalQuestions}`;


    correctCount.textContent =
      correctAnswers;


    if (
      practiceMode === "test"
    ) {

      questionCategory.textContent =
        `${question.category} • ${question.skill} • ${question.difficulty}`;

    } else {

      questionCategory.textContent =
        `${question.category} • ${question.skill} • ${question.difficulty}`;

    }


    questionText.textContent =
      question.question;


    answerContainer.innerHTML =
      "";


    answerFeedback.textContent =
      pendingDifficultyMessage;


    answerFeedback.className =
      "feedback";


    pendingDifficultyMessage =
      "";


    checkAnswerButton.classList.remove(
      "hidden"
    );

    nextQuestionButton.classList.add(
      "hidden"
    );


    question.choices.forEach(
      choice => {

        const button =
          document.createElement(
            "button"
          );


        button.type =
          "button";

        button.className =
          "answer-button";

        button.textContent =
          choice;


        button.addEventListener(
          "click",
          () => {

            if (answered) {
              return;
            }


            selectedAnswer =
              choice;


            document
              .querySelectorAll(
                ".answer-button"
              )
              .forEach(
                answerButton => {

                  answerButton
                    .classList
                    .remove(
                      "selected"
                    );

                }
              );


            button.classList.add(
              "selected"
            );

          }
        );


        answerContainer.appendChild(
          button
        );

      }
    );


    updateTutorForQuestion();

  }


  /* =======================================================
     ANSWER COMPARISON
     ======================================================= */

  function answersMatch(
    selected,
    correct
  ) {

    return (
      String(selected) ===
      String(correct)
    );

  }


  /* =======================================================
     CHECK ANSWER
     ======================================================= */

  function checkAnswer() {

    if (!testStarted) {

      answerFeedback.textContent =
        "Start a practice session first.";

      return;
    }


    if (answered) {
      return;
    }


    if (
      selectedAnswer === null
    ) {

      answerFeedback.textContent =
        "Choose an answer before checking.";

      return;
    }


    const question =
      getCurrentQuestion();


    if (!question) {
      return;
    }


    answered = true;


    const isCorrect =
      answersMatch(
        selectedAnswer,
        question.answer
      );


    progress.recordAnswer(
      question,
      isCorrect
    );


    updateAdaptiveDifficulty(
      isCorrect
    );


    if (isCorrect) {

      correctAnswers++;


      correctCount.textContent =
        correctAnswers;


      answerFeedback.textContent =
        "Correct! Nice work.";


      answerFeedback.className =
        "feedback correct";

    } else {

      answerFeedback.textContent =
        "Not quite. That is okay. Use the AI Tutor if you want help understanding the problem.";


      answerFeedback.className =
        "feedback incorrect";

    }


    document
      .querySelectorAll(
        ".answer-button"
      )
      .forEach(
        button => {

          const value =
            button.textContent;


          if (
            answersMatch(
              value,
              question.answer
            )
          ) {

            button.classList.add(
              "correct"
            );

          }


          if (
            answersMatch(
              value,
              selectedAnswer
            ) &&
            !isCorrect
          ) {

            button.classList.add(
              "incorrect"
            );

          }

        }
      );


    checkAnswerButton.classList.add(
      "hidden"
    );

    nextQuestionButton.classList.remove(
      "hidden"
    );

  }


  /* =======================================================
     NEXT QUESTION
     ======================================================= */

  function nextQuestion() {

    if (!answered) {
      return;
    }


    if (
      practiceMode === "test"
    ) {

      if (
        currentQuestionIndex <
        currentTest.length - 1
      ) {

        currentQuestionIndex++;

        renderQuestion();

        return;
      }


      finishPracticeSession();

      return;
    }


    if (
      currentQuestionIndex <
      SKILL_SESSION_LENGTH - 1
    ) {

      try {

        const nextQuestion =
          generateAdaptiveQuestion();


        currentTest.push(
          nextQuestion
        );


        currentQuestionIndex++;


        renderQuestion();

      } catch (error) {

        console.error(
          "Could not generate next adaptive question:",
          error
        );


        answerFeedback.textContent =
          "The next question could not be generated. Try starting the session again.";

      }


      return;
    }


    finishPracticeSession();

  }


  /* =======================================================
     FINISH SESSION
     ======================================================= */

  function finishPracticeSession() {

    if (testCompleted) {
      return;
    }


    testCompleted = true;

    answered = true;


    const totalQuestions =
      practiceMode === "test"
        ? currentTest.length
        : SKILL_SESSION_LENGTH;


    const percentage =
      Math.round(
        (
          correctAnswers /
          totalQuestions
        ) * 100
      );


    progress.recordCompletedTest(
      correctAnswers,
      totalQuestions
    );


    questionProgress.textContent =
      `${totalQuestions} / ${totalQuestions}`;


    if (
      practiceMode === "test"
    ) {

      questionCategory.textContent =
        "Test Complete";


      questionText.textContent =
        "You finished your TSIA2 Math practice test.";

    } else {

      questionCategory.textContent =
        "Adaptive Practice Complete";


      questionText.textContent =
        `You completed adaptive practice in ${activePracticeSkill}.`;

    }


    answerContainer.innerHTML =
      "";


    answerFeedback.className =
      "feedback";


    answerFeedback.textContent =
      `You answered ${correctAnswers} out of ${totalQuestions} questions correctly (${percentage}%). Final practice level: ${adaptiveDifficulty}.`;


    checkAnswerButton.classList.add(
      "hidden"
    );

    nextQuestionButton.classList.add(
      "hidden"
    );


    const progressButton =
      document.createElement(
        "button"
      );


    progressButton.type =
      "button";

    progressButton.className =
      "primary-button";

    progressButton.textContent =
      "View My Progress";


    progressButton.addEventListener(
      "click",
      () => {

        showSection(
          "progress"
        );

      }
    );


    const restartButton =
      document.createElement(
        "button"
      );


    restartButton.type =
      "button";

    restartButton.className =
      "secondary-button";


    if (
      practiceMode === "test"
    ) {

      restartButton.textContent =
        "Start Another Test";


      restartButton.addEventListener(
        "click",
        startNewTest
      );

    } else {

      restartButton.textContent =
        `Practice ${activePracticeSkill} Again`;


      restartButton.addEventListener(
        "click",
        () => {

          createAdaptiveSkillSession(
            activePracticeSkill,
            "skill"
          );

        }
      );

    }


    answerContainer.appendChild(
      progressButton
    );

    answerContainer.appendChild(
      restartButton
    );

  }


  /* =======================================================
     TUTOR DISPLAY
     ======================================================= */

  function updateTutorForQuestion() {

    const question =
      getCurrentQuestion();


    if (!question) {

      tutorQuestion.textContent =
        "Start a practice question to use the tutor.";


      tutorResponse.textContent =
        "When you need help, I will work through the problem with you.";


      return;
    }


    tutorQuestion.textContent =
      question.question;


    tutorResponse.textContent =
      `Current difficulty: ${question.difficulty}\n\nTake your best shot first. If you get stuck, ask for a hint or type a question below.`;

  }


  function openTutor() {

    const question =
      getCurrentQuestion();


    if (!question) {

      showSection(
        "tutor"
      );


      tutorQuestion.textContent =
        "Start a practice session first.";


      tutorResponse.textContent =
        "Once you have a math problem, I can help you break it into smaller steps.";


      return;
    }


    recordTutorUseOnce();

    updateTutorForQuestion();

    showSection(
      "tutor"
    );

  }


  /* =======================================================
     BUILT-IN TUTOR HELP
     ======================================================= */

  function giveHint() {

    const question =
      getCurrentQuestion();


    if (!question) {
      return;
    }


    recordTutorUseOnce();

    tutorHelpLevel++;


    if (
      tutorHelpLevel === 1
    ) {

      tutorResponse.textContent =
        question.hint;

    } else if (
      tutorHelpLevel === 2
    ) {

      tutorResponse.textContent =
        question.nextStep;

    } else {

      tutorResponse.textContent =
        `${question.hint}\n\n${question.nextStep}`;

    }

  }


  function showNextStep() {

    const question =
      getCurrentQuestion();


    if (!question) {
      return;
    }


    recordTutorUseOnce();


    tutorResponse.textContent =
      question.nextStep;

  }


  function explainAnotherWay() {

    const question =
      getCurrentQuestion();


    if (!question) {
      return;
    }


    recordTutorUseOnce();


    tutorResponse.textContent =
      question.explanation;

  }


  function showExample() {

    const question =
      getCurrentQuestion();


    if (!question) {
      return;
    }


    recordTutorUseOnce();


    tutorResponse.textContent =
      question.example;

  }


  function explainFoundation() {

    const question =
      getCurrentQuestion();


    if (!question) {
      return;
    }


    recordTutorUseOnce();


    tutorResponse.textContent =
      `No problem. Let us back up.\n\n${question.foundation}`;

  }


  /* =======================================================
     LOCAL TUTOR FALLBACK
     ======================================================= */

  function getLocalTutorFallback(
    studentMessage,
    question
  ) {

    const message =
      studentMessage.toLowerCase();


    if (
      message.includes(
        "example"
      )
    ) {

      return question.example;

    }


    if (
      message.includes(
        "don't understand"
      ) ||
      message.includes(
        "dont understand"
      ) ||
      message.includes(
        "confused"
      ) ||
      message.includes(
        "lost"
      )
    ) {

      return (
        "That is okay. Let us slow down.\n\n" +
        question.foundation
      );

    }


    if (
      message.includes(
        "why"
      ) ||
      message.includes(
        "explain"
      )
    ) {

      return question.explanation;

    }


    if (
      message.includes(
        "next step"
      ) ||
      message.includes(
        "where"
      ) ||
      message.includes(
        "start"
      )
    ) {

      return question.nextStep;

    }


    return (
      "The live AI tutor is temporarily unavailable, but I can still help.\n\n" +
      question.hint +
      "\n\n" +
      question.nextStep
    );

  }


  /* =======================================================
     LIVE AI TUTOR
     ======================================================= */

  async function handleTutorQuestion() {

    const question =
      getCurrentQuestion();


    const studentMessage =
      tutorInput.value.trim();


    if (!question) {

      tutorResponse.textContent =
        "Start a practice problem first so I know what we are working on.";

      return;
    }


    if (!studentMessage) {

      tutorResponse.textContent =
        "Type what you are confused about, or use one of the help buttons above.";


      tutorInput.focus();

      return;
    }


    if (tutorIsLoading) {
      return;
    }


    recordTutorUseOnce();


    tutorIsLoading = true;


    sendTutorMessageButton.disabled =
      true;

    sendTutorMessageButton.textContent =
      "Tutor is thinking...";


    tutorInput.disabled =
      true;


    tutorResponse.textContent =
      "The AI tutor is thinking.\n\nThe first request may take longer if the learning service is waking up.";


    const requestBody = {

      studentMessage,

      question:
        question.question,

      category:
        question.category,

      skill:
        `${question.skill} (${question.difficulty})`,

      answer:
        question.answer,

      hint:
        question.hint,

      attemptedAnswer:
        selectedAnswer === null
          ? ""
          : selectedAnswer,

      wasCorrect:
        answered &&
        selectedAnswer !== null &&
        answersMatch(
          selectedAnswer,
          question.answer
        )

    };


    const controller =
      new AbortController();


    const timeoutId =
      window.setTimeout(
        () => {

          controller.abort();

        },
        75000
      );


    try {

      const response =
        await fetch(
          TUTOR_API_URL,
          {

            method:
              "POST",

            headers: {
              "Content-Type":
                "application/json"
            },

            body:
              JSON.stringify(
                requestBody
              ),

            signal:
              controller.signal

          }
        );


      window.clearTimeout(
        timeoutId
      );


      let data =
        null;


      try {

        data =
          await response.json();

      } catch (error) {

        data =
          null;

      }


      if (!response.ok) {

        throw new Error(
          data &&
          typeof data.error ===
            "string"
            ? data.error
            : "AI tutor request failed."
        );

      }


      if (
        !data ||
        typeof data.reply !==
          "string" ||
        !data.reply.trim()
      ) {

        throw new Error(
          "The AI tutor returned an empty response."
        );

      }


      tutorResponse.textContent =
        data.reply.trim();


      tutorInput.value =
        "";

    } catch (error) {

      window.clearTimeout(
        timeoutId
      );


      console.error(
        "AI tutor request failed:",
        error
      );


      const fallback =
        getLocalTutorFallback(
          studentMessage,
          question
        );


      tutorResponse.textContent =
        error &&
        error.name ===
          "AbortError"
          ? "The live tutor took too long to respond.\n\n" +
            fallback
          : fallback;

    } finally {

      tutorIsLoading = false;


      sendTutorMessageButton.disabled =
        false;

      sendTutorMessageButton.textContent =
        "Ask Tutor";


      tutorInput.disabled =
        false;

      tutorInput.focus();

    }

  }


  /* =======================================================
     PROGRESS HELPERS
     ======================================================= */

  function safePercent(
    value
  ) {

    const number =
      Number(value);


    if (
      !Number.isFinite(
        number
      )
    ) {

      return 0;

    }


    return Math.max(
      0,
      Math.min(
        100,
        number
      )
    );

  }


  function getStatusClass(
    status
  ) {

    switch (status) {

      case "Strong":
        return "strong";

      case "Developing":
        return "developing";

      case "Needs Practice":
        return "practice";

      default:
        return "learning";

    }

  }


  function getBadgeClass(
    status
  ) {

    switch (status) {

      case "Strong":
        return "progress-status-strong";

      case "Developing":
        return "progress-status-developing";

      case "Needs Practice":
        return "progress-status-practice";

      default:
        return "progress-status-learning";

    }

  }


  function createEmptyState(
    title,
    description
  ) {

    const wrapper =
      document.createElement(
        "div"
      );


    wrapper.className =
      "progress-empty-state";


    const heading =
      document.createElement(
        "h4"
      );


    heading.textContent =
      title;


    const paragraph =
      document.createElement(
        "p"
      );


    paragraph.textContent =
      description;


    wrapper.appendChild(
      heading
    );

    wrapper.appendChild(
      paragraph
    );


    return wrapper;

  }


  /* =======================================================
     CATEGORY PROGRESS
     ======================================================= */

  function renderCategoryProgress(
    categories
  ) {

    progressCategoryList.innerHTML =
      "";


    if (!categories.length) {

      progressCategoryList.appendChild(
        createEmptyState(
          "No practice results yet",
          "Answer questions to begin building your category report."
        )
      );

      return;
    }


    categories.forEach(
      category => {

        const item =
          document.createElement(
            "article"
          );


        item.className =
          "progress-category-item";


        const top =
          document.createElement(
            "div"
          );


        top.className =
          "progress-category-top";


        const textArea =
          document.createElement(
            "div"
          );


        const name =
          document.createElement(
            "h4"
          );


        name.className =
          "progress-category-name";

        name.textContent =
          category.name;


        const details =
          document.createElement(
            "div"
          );


        details.className =
          "progress-category-details";

        details.textContent =
          `${category.correct} correct out of ${category.attempted} attempted • Tutor help: ${category.tutorUses}`;


        textArea.appendChild(
          name
        );

        textArea.appendChild(
          details
        );


        const badge =
          document.createElement(
            "span"
          );


        badge.className =
          `progress-status-badge ${getBadgeClass(category.status)}`;

        badge.textContent =
          category.status;


        top.appendChild(
          textArea
        );

        top.appendChild(
          badge
        );


        const bar =
          document.createElement(
            "div"
          );


        bar.className =
          "progress-bar";


        const fill =
          document.createElement(
            "div"
          );


        fill.className =
          `progress-bar-fill ${getStatusClass(category.status)}`;

        fill.style.width =
          `${safePercent(category.accuracy)}%`;


        bar.appendChild(
          fill
        );


        item.appendChild(
          top
        );

        item.appendChild(
          bar
        );


        progressCategoryList
          .appendChild(
            item
          );

      }
    );

  }


  /* =======================================================
     SKILL PROGRESS
     ======================================================= */

  function renderSkillProgress(
    skills
  ) {

    progressSkillList.innerHTML =
      "";


    if (!skills.length) {

      progressSkillList.appendChild(
        createEmptyState(
          "No skill results yet",
          "Individual skills will appear after you answer questions."
        )
      );

      return;
    }


    const sortedSkills =
      [...skills].sort(
        (first, second) => {

          const firstAccuracy =
            first.accuracy ?? 0;

          const secondAccuracy =
            second.accuracy ?? 0;


          return (
            firstAccuracy -
            secondAccuracy
          );

        }
      );


    sortedSkills.forEach(
      skill => {

        const item =
          document.createElement(
            "article"
          );


        item.className =
          "progress-skill-item";


        const heading =
          document.createElement(
            "h4"
          );


        heading.textContent =
          skill.name;


        const stats =
          document.createElement(
            "div"
          );


        stats.className =
          "progress-skill-stats";


        const accuracy =
          skill.accuracy === null
            ? 0
            : skill.accuracy;


        stats.textContent =
          `${accuracy}% accuracy • ${skill.correct}/${skill.attempted} correct • Tutor help: ${skill.tutorUses}`;


        const badge =
          document.createElement(
            "span"
          );


        badge.className =
          `progress-status-badge ${getBadgeClass(skill.status)}`;

        badge.textContent =
          skill.status;


        const bar =
          document.createElement(
            "div"
          );


        bar.className =
          "progress-bar";


        const fill =
          document.createElement(
            "div"
          );


        fill.className =
          `progress-bar-fill ${getStatusClass(skill.status)}`;

        fill.style.width =
          `${safePercent(accuracy)}%`;


        bar.appendChild(
          fill
        );


        item.appendChild(
          heading
        );

        item.appendChild(
          stats
        );

        item.appendChild(
          badge
        );

        item.appendChild(
          bar
        );


        progressSkillList
          .appendChild(
            item
          );

      }
    );

  }


  /* =======================================================
     TEST HISTORY
     ======================================================= */

  function renderTestHistory(
    history
  ) {

    progressTestHistory.innerHTML =
      "";


    if (!history.length) {

      progressTestHistory.appendChild(
        createEmptyState(
          "No completed tests yet",
          "Finish a practice session to add it to your history."
        )
      );

      return;
    }


    const recentHistory =
      [...history]
        .reverse()
        .slice(
          0,
          10
        );


    recentHistory.forEach(
      (test, index) => {

        const item =
          document.createElement(
            "article"
          );


        item.className =
          "progress-history-item";


        const main =
          document.createElement(
            "div"
          );


        main.className =
          "progress-history-main";


        const heading =
          document.createElement(
            "strong"
          );


        heading.textContent =
          `Practice Session ${history.length - index}`;


        const date =
          document.createElement(
            "span"
          );


        const completedDate =
          new Date(
            test.completedAt
          );


        date.textContent =
          Number.isNaN(
            completedDate.getTime()
          )
            ? `${test.correct} out of ${test.total} correct`
            : `${completedDate.toLocaleDateString()} • ${test.correct} out of ${test.total} correct`;


        main.appendChild(
          heading
        );

        main.appendChild(
          date
        );


        const score =
          document.createElement(
            "div"
          );


        score.className =
          "progress-history-score";

        score.textContent =
          `${test.score}%`;


        item.appendChild(
          main
        );

        item.appendChild(
          score
        );


        progressTestHistory
          .appendChild(
            item
          );

      }
    );

  }


  /* =======================================================
     PROGRESS DASHBOARD
     ======================================================= */

  function renderProgressDashboard() {

    const dashboard =
      progress.getDashboardData();


    progressTotalAttempted.textContent =
      dashboard.totalAttempted;


    progressTotalCorrect.textContent =
      dashboard.totalCorrect;


    progressOverallAccuracy.textContent =
      dashboard.overallAccuracy ===
      null
        ? "0%"
        : `${dashboard.overallAccuracy}%`;


    progressTestsCompleted.textContent =
      dashboard.testsCompleted;


    progressTutorUses.textContent =
      dashboard.tutorUses;


    if (
      dashboard.strongestCategory
    ) {

      const strongest =
        dashboard.strongestCategory;


      progressStrongestCategory
        .textContent =
          strongest.name;


      progressStrongestDescription
        .textContent =
          `${strongest.accuracy}% accuracy with ${strongest.correct} correct out of ${strongest.attempted} attempted.`;

    } else {

      progressStrongestCategory
        .textContent =
          "Complete a few questions first";


      progressStrongestDescription
        .textContent =
          "Your strongest TSIA2 category will appear here.";

    }


    if (
      dashboard.weakestCategory
    ) {

      const weakest =
        dashboard.weakestCategory;


      progressWeakestCategory
        .textContent =
          weakest.name;


      progressWeakestDescription
        .textContent =
          `${weakest.accuracy}% accuracy. This area should receive extra practice.`;

    } else {

      progressWeakestCategory
        .textContent =
          "Complete a few questions first";


      progressWeakestDescription
        .textContent =
          "The category needing the most attention will appear here.";

    }


    if (
      dashboard.weakestSkill
    ) {

      const weakestSkill =
        dashboard.weakestSkill;


      recommendedSkill =
        weakestSkill.name;


      progressWeakestSkill
        .textContent =
          weakestSkill.name;


      progressNextDescription
        .textContent =
          `${weakestSkill.accuracy}% accuracy across ${weakestSkill.attempted} attempts. Practice this skill next.`;


      practiceRecommendedButton
        .disabled =
          false;

    } else {

      recommendedSkill =
        null;


      progressWeakestSkill
        .textContent =
          "Keep practicing";


      progressNextDescription
        .textContent =
          "Your recommended individual skill will appear here.";


      practiceRecommendedButton
        .disabled =
          true;

    }


    renderCategoryProgress(
      dashboard.categories
    );


    renderSkillProgress(
      dashboard.skills
    );


    renderTestHistory(
      dashboard.testHistory
    );

  }


  /* =======================================================
     RESET PROGRESS
     ======================================================= */

  function handleResetProgress() {

    const shouldReset =
      window.confirm(
        "Reset all saved progress from this browser? This cannot be undone."
      );


    if (!shouldReset) {
      return;
    }


    progress.resetProgress();


    recommendedSkill =
      null;


    progressStatusMessage.textContent =
      "Your saved progress has been reset.";


    renderProgressDashboard();

  }


  /* =======================================================
     CALCULATOR
     ======================================================= */

  function calculateExpression() {

    const expression =
      calculatorDisplay.value
        .trim();


    if (!expression) {

      calculatorResult.textContent =
        "Enter a calculation.";

      return;
    }


    const safePattern =
      /^[0-9+\-*/().\s]+$/;


    if (
      !safePattern.test(
        expression
      )
    ) {

      calculatorResult.textContent =
        "Please use numbers and calculator symbols only.";

      return;
    }


    try {

      const result =
        Function(
          `"use strict"; return (${expression});`
        )();


      calculatorResult.textContent =
        typeof result ===
          "number" &&
        Number.isFinite(
          result
        )
          ? `Result: ${result}`
          : "That calculation could not be completed.";

    } catch (error) {

      calculatorResult.textContent =
        "Check the calculation and try again.";

    }

  }


  function handleCalculatorButton(
    button
  ) {

    const action =
      button.dataset.calc;

    const value =
      button.dataset.value;


    if (
      action ===
      "clear"
    ) {

      calculatorDisplay.value =
        "";

      calculatorResult.textContent =
        "";

      return;
    }


    if (
      action ===
      "backspace"
    ) {

      calculatorDisplay.value =
        calculatorDisplay.value
          .slice(
            0,
            -1
          );

      return;
    }


    if (
      action ===
      "equals"
    ) {

      calculateExpression();

      return;
    }


    if (
      typeof value ===
      "string"
    ) {

      calculatorDisplay.value +=
        value;

    }

  }


  calculatorButtons.addEventListener(
    "click",
    event => {

      const button =
        event.target.closest(
          "button"
        );


      if (
        !button ||
        !calculatorButtons.contains(
          button
        )
      ) {

        return;

      }


      handleCalculatorButton(
        button
      );

    }
  );


  calculatorDisplay.addEventListener(
    "keydown",
    event => {

      if (
        event.key ===
        "Enter"
      ) {

        event.preventDefault();

        calculateExpression();

      }

    }
  );


  /* =======================================================
     EVENT LISTENERS
     ======================================================= */

  newTestButton.addEventListener(
    "click",
    startNewTest
  );


  homeStartTestButton.addEventListener(
    "click",
    startNewTest
  );


  homePracticeButton.addEventListener(
    "click",
    () => {

      showSection(
        "skills"
      );

    }
  );


  skillChoiceButtons.forEach(
    button => {

      button.addEventListener(
        "click",
        () => {

          startManualSkillPractice(
            button.dataset.skill
          );

        }
      );

    }
  );


  checkAnswerButton.addEventListener(
    "click",
    checkAnswer
  );


  nextQuestionButton.addEventListener(
    "click",
    nextQuestion
  );


  questionHelpButton.addEventListener(
    "click",
    openTutor
  );


  hintButton.addEventListener(
    "click",
    giveHint
  );


  stepButton.addEventListener(
    "click",
    showNextStep
  );


  explainButton.addEventListener(
    "click",
    explainAnotherWay
  );


  exampleButton.addEventListener(
    "click",
    showExample
  );


  dontUnderstandButton.addEventListener(
    "click",
    explainFoundation
  );


  sendTutorMessageButton.addEventListener(
    "click",
    handleTutorQuestion
  );


  tutorInput.addEventListener(
    "keydown",
    event => {

      if (
        event.key ===
          "Enter" &&
        !event.shiftKey
      ) {

        event.preventDefault();

        handleTutorQuestion();

      }

    }
  );


  practiceRecommendedButton
    .addEventListener(
      "click",
      startRecommendedPractice
    );


  resetProgressButton
    .addEventListener(
      "click",
      handleResetProgress
    );


  /* =======================================================
     INITIAL APP STATE
     ======================================================= */

  renderProgressDashboard();

  showSection(
    "home"
  );

});
