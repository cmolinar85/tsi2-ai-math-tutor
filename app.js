/* =========================================================
   TSIA2 AI MATH TUTOR
   Main Application Controller
   ========================================================= */

"use strict";


/* =========================================================
   WAIT UNTIL PAGE IS READY
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {

  /* =======================================================
     QUESTION ENGINE CHECK
     ======================================================= */

  const engine = window.TSIA2QuestionEngine;

  if (!engine) {

    console.error(
      "TSIA2 Question Engine was not loaded."
    );

    return;
  }


  /* =======================================================
     APP STATE
     ======================================================= */

  let currentTest = [];

  let currentQuestionIndex = 0;

  let selectedAnswer = null;

  let correctAnswers = 0;

  let answered = false;

  let testStarted = false;

  let tutorHelpLevel = 0;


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

    Object.keys(
      sections
    ).forEach(
      key => {

        const section =
          sections[key];

        if (!section) {
          return;
        }

        if (
          key === sectionName
        ) {

          section.classList.remove(
            "hidden"
          );

        } else {

          section.classList.add(
            "hidden"
          );

        }

      }
    );


    navButtons.forEach(
      button => {

        const buttonSection =
          button.dataset.section;

        button.classList.toggle(
          "active",
          buttonSection ===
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

          const section =
            button.dataset.section;

          showSection(
            section
          );

        }
      );

    }
  );


  /* =======================================================
     GET CURRENT QUESTION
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

    tutorHelpLevel = 0;


    correctCount.textContent =
      "0";


    showSection(
      "test"
    );


    renderQuestion();

  }


  /* =======================================================
     RENDER QUESTION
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
     COMPARE ANSWERS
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


    const correct =
      answersMatch(
        selectedAnswer,
        question.answer
      );


    if (correct) {

      correctAnswers++;

      correctCount.textContent =
        correctAnswers;

      answerFeedback.textContent =
        "Correct! Nice work.";

      answerFeedback.className =
        "feedback correct";

    } else {

      answerFeedback.textContent =
        "Not quite. That's okay. Use the AI Tutor if you want help understanding the problem.";

      answerFeedback.className =
        "feedback incorrect";

    }


    const answerButtons =
      document.querySelectorAll(
        ".answer-button"
      );


    answerButtons.forEach(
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
          !correct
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


    /*
      We'll expand this later into the student's
      full strengths and weaknesses report.
    */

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
        "When you need help, I'll work through the problem with you.";

      return;
    }


    tutorQuestion.textContent =
      question.question;


    tutorResponse.textContent =
      "Take your best shot first. If you get stuck, ask for a hint and we'll work through it together.";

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


    updateTutorForQuestion();

    showSection(
      "tutor"
    );

  }


  /* =======================================================
     TUTOR: HINT
     ======================================================= */

  function giveHint() {

    const question =
      getCurrentQuestion();


    if (!question) {

      tutorResponse.textContent =
        "Start a practice test so I have a problem to help you with.";

      return;
    }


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
      `${question.hint} ${question.nextStep}`;

  }


  /* =======================================================
     TUTOR: NEXT STEP
     ======================================================= */

  function showNextStep() {

    const question =
      getCurrentQuestion();


    if (!question) {

      tutorResponse.textContent =
        "Start a problem first.";

      return;
    }


    tutorResponse.textContent =
      question.nextStep;

  }


  /* =======================================================
     TUTOR: EXPLAIN ANOTHER WAY
     ======================================================= */

  function explainAnotherWay() {

    const question =
      getCurrentQuestion();


    if (!question) {

      tutorResponse.textContent =
        "Start a problem first.";

      return;
    }


    tutorResponse.textContent =
      question.explanation;

  }


  /* =======================================================
     TUTOR: EXAMPLE
     ======================================================= */

  function showExample() {

    const question =
      getCurrentQuestion();


    if (!question) {

      tutorResponse.textContent =
        "Start a problem first.";

      return;
    }


    tutorResponse.textContent =
      question.example;

  }


  /* =======================================================
     TUTOR: BACK UP TO FOUNDATION
     ======================================================= */

  function explainFoundation() {

    const question =
      getCurrentQuestion();


    if (!question) {

      tutorResponse.textContent =
        "Start a problem first.";

      return;
    }


    tutorResponse.textContent =
      `No problem. Let's back up. ${question.foundation}`;

  }


  /* =======================================================
     TUTOR QUESTION BOX

     This is our temporary local tutor logic.

     Later this function will send the student's question
     securely to the real AI tutor backend.
     ======================================================= */

  function handleTutorQuestion() {

    const question =
      getCurrentQuestion();

    const studentMessage =
      tutorInput.value
        .trim()
        .toLowerCase();


    if (!question) {

      tutorResponse.textContent =
        "Start a practice problem first so I know what we're working on.";

      return;
    }


    if (!studentMessage) {

      tutorResponse.textContent =
        "Type what you're confused about, or use one of the help buttons above.";

      return;
    }


    if (
      studentMessage.includes(
        "hint"
      )
    ) {

      tutorResponse.textContent =
        question.hint;

    }

    else if (
      studentMessage.includes(
        "first"
      ) ||
      studentMessage.includes(
        "start"
      ) ||
      studentMessage.includes(
        "next step"
      )
    ) {

      tutorResponse.textContent =
        question.nextStep;

    }

    else if (
      studentMessage.includes(
        "example"
      )
    ) {

      tutorResponse.textContent =
        question.example;

    }

    else if (
      studentMessage.includes(
        "don't understand"
      ) ||
      studentMessage.includes(
        "dont understand"
      ) ||
      studentMessage.includes(
        "confused"
      ) ||
      studentMessage.includes(
        "lost"
      )
    ) {

      tutorResponse.textContent =
        `That's okay. Let's slow down. ${question.foundation}`;

    }

    else if (
      studentMessage.includes(
        "answer"
      )
    ) {

      tutorResponse.textContent =
        `Before I give the answer away, let's work through one step together. ${question.hint}`;

    }

    else if (
      studentMessage.includes(
        "why"
      ) ||
      studentMessage.includes(
        "explain"
      )
    ) {

      tutorResponse.textContent =
        question.explanation;

    }

    else {

      tutorResponse.textContent =
        `Let's work on this together. ${question.hint} If that part doesn't make sense, press "I Still Don't Understand" and we'll back up further.`;

    }


    tutorInput.value =
      "";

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


    /*
      Only allow basic calculator characters.
    */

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


  /* =======================================================
     CALCULATOR EVENTS
     ======================================================= */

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
     MAIN BUTTON EVENTS
     ======================================================= */

  newTestButton.addEventListener(
    "click",
    startNewTest
  );


  homeStartTestButton.addEventListener(
    "click",
    startNewTest
  );


  /*
    Practice-a-skill mode will become a larger feature.
    For now this brings the student into the test area.
  */

  homePracticeButton.addEventListener(
    "click",
    () => {

      if (
        !testStarted
      ) {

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


  /* =======================================================
     TUTOR BUTTON EVENTS
     ======================================================= */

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
