/* =========================================================
   TSIA2 AI MATH TUTOR
   Main Application Controller
   ========================================================= */

"use strict";

document.addEventListener("DOMContentLoaded", () => {

  /* =======================================================
     SETTINGS AND ENGINES
     ======================================================= */

  const TUTOR_API_URL =
    "https://tsi2-ai-math-tutor.onrender.com/api/tutor";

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


  /* =======================================================
     ELEMENT REFERENCES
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


  const sections = {

    home:
      document.getElementById(
        "home-section"
      ),

    test:
      document.getElementById(
        "test-section"
      ),

    tutor:
      document.getElementById(
        "tutor-section"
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
     PROGRESS TRACKING HELPERS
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
     START NEW TEST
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


    correctCount.textContent =
      "0";


    showSection(
      "test"
    );


    renderQuestion();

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


    questionProgress.textContent =
      `${currentQuestionIndex + 1} / ${currentTest.length}`;


    correctCount.textContent =
      correctAnswers;


    questionCategory.textContent =
      question.category;


    questionText.textContent =
      question.question;


    answerContainer.innerHTML =
      "";


    answerFeedback.textContent =
      "";

    answerFeedback.className =
      "feedback";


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
        "Start a test first.";

      return;
    }


    /*
      This prevents the same question from being
      counted more than once.
    */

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


    /*
      Store this answer in the progress engine.
    */

    progress.recordAnswer(
      question,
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
      currentQuestionIndex <
      currentTest.length - 1
    ) {

      currentQuestionIndex++;

      renderQuestion();

      return;
    }


    finishTest();

  }


  /* =======================================================
     FINISH TEST
     ======================================================= */

  function finishTest() {

    if (testCompleted) {
      return;
    }


    testCompleted = true;

    answered = true;


    const totalQuestions =
      currentTest.length;


    const percentage =
      Math.round(
        (
          correctAnswers /
          totalQuestions
        ) * 100
      );


    /*
      Save this completed test to progress history.
    */

    progress.recordCompletedTest(
      correctAnswers,
      totalQuestions
    );


    questionProgress.textContent =
      `${totalQuestions} / ${totalQuestions}`;


    questionCategory.textContent =
      "Test Complete";


    questionText.textContent =
      "You finished your TSIA2 Math practice test.";


    answerContainer.innerHTML =
      "";


    answerFeedback.className =
      "feedback";


    answerFeedback.textContent =
      `You answered ${correctAnswers} out of ${totalQuestions} questions correctly (${percentage}%).`;


    checkAnswerButton.classList.add(
      "hidden"
    );

    nextQuestionButton.classList.add(
      "hidden"
    );


    const restartButton =
      document.createElement(
        "button"
      );


    restartButton.type =
      "button";

    restartButton.className =
      "primary-button";

    restartButton.textContent =
      "Start Another 20-Question Test";


    restartButton.addEventListener(
      "click",
      startNewTest
    );


    answerContainer.appendChild(
      restartButton
    );

  }


  /* =======================================================
     UPDATE TUTOR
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
      "Take your best shot first. If you get stuck, ask for a hint or type a question below.";

  }


  /* =======================================================
     OPEN TUTOR
     ======================================================= */

  function openTutor() {

    const question =
      getCurrentQuestion();


    if (!question) {

      showSection(
        "tutor"
      );

      tutorQuestion.textContent =
        "Start a practice test first.";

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

      tutorResponse.textContent =
        "Start a practice test so I have a problem to help you with.";

      return;
    }


    recordTutorUseOnce();

    tutorHelpLevel++;


    if (
      tutorHelpLevel === 1
    ) {

      tutorResponse.textContent =
        question.hint;

      return;
    }


    if (
      tutorHelpLevel === 2
    ) {

      tutorResponse.textContent =
        question.nextStep;

      return;
    }


    tutorResponse.textContent =
      `${question.hint}\n\n${question.nextStep}`;

  }


  function showNextStep() {

    const question =
      getCurrentQuestion();


    if (!question) {

      tutorResponse.textContent =
        "Start a problem first.";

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

      tutorResponse.textContent =
        "Start a problem first.";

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

      tutorResponse.textContent =
        "Start a problem first.";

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

      tutorResponse.textContent =
        "Start a problem first.";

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
      "The live AI tutor is temporarily unavailable, " +
      "but I can still help.\n\n" +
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


    const attemptWasCorrect =
      answered &&
      selectedAnswer !== null &&
      answersMatch(
        selectedAnswer,
        question.answer
      );


    const requestBody = {

      studentMessage,

      question:
        question.question,

      category:
        question.category,

      skill:
        question.skill,

      answer:
        question.answer,

      hint:
        question.hint,

      attemptedAnswer:
        selectedAnswer === null
          ? ""
          : selectedAnswer,

      wasCorrect:
        attemptWasCorrect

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


      let data = null;


      try {

        data =
          await response.json();

      } catch (jsonError) {

        data = null;

      }


      if (!response.ok) {

        const serverMessage =
          data &&
          typeof data.error ===
            "string"
            ? data.error
            : "The AI tutor request failed.";


        throw new Error(
          serverMessage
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


      if (
        error &&
        error.name ===
          "AbortError"
      ) {

        tutorResponse.textContent =
          "The live tutor took too long to respond.\n\n" +
          fallback;

      } else {

        tutorResponse.textContent =
          fallback;

      }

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
     CALCULATOR
     ======================================================= */

  function calculateExpression() {

    const expression =
      calculatorDisplay.value.trim();


    if (!expression) {

      calculatorResult.textContent =
        "Enter a calculation.";

      return;
    }


    const safeExpressionPattern =
      /^[0-9+\-*/().\s]+$/;


    if (
      !safeExpressionPattern.test(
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


      if (
        typeof result !== "number" ||
        !Number.isFinite(result)
      ) {

        calculatorResult.textContent =
          "That calculation could not be completed.";

        return;
      }


      calculatorResult.textContent =
        `Result: ${result}`;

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
      action === "clear"
    ) {

      calculatorDisplay.value =
        "";

      calculatorResult.textContent =
        "";

      return;
    }


    if (
      action === "backspace"
    ) {

      calculatorDisplay.value =
        calculatorDisplay.value.slice(
          0,
          -1
        );

      return;
    }


    if (
      action === "equals"
    ) {

      calculateExpression();

      return;
    }


    if (
      typeof value === "string"
    ) {

      calculatorDisplay.value +=
        value;

    }

  }


  if (calculatorButtons) {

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

  }


  calculatorDisplay.addEventListener(
    "keydown",
    event => {

      if (
        event.key === "Enter"
      ) {

        event.preventDefault();

        calculateExpression();

      }

    }
  );


  /* =======================================================
     MAIN EVENTS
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

      if (!testStarted) {

        startNewTest();

      } else {

        showSection(
          "test"
        );

      }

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
        event.key === "Enter" &&
        !event.shiftKey
      ) {

        event.preventDefault();

        handleTutorQuestion();

      }

    }
  );


  /* =======================================================
     INITIAL APP STATE
     ======================================================= */

  showSection(
    "home"
  );

});
