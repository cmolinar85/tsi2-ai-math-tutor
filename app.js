/* =========================================================
   TSIA2 AI MATH TUTOR
   COMPLETE APPLICATION CONTROLLER
   Diagnostic + Adaptive Practice Version
   ========================================================= */

"use strict";

document.addEventListener("DOMContentLoaded", () => {

  /* =======================================================
     SETTINGS
     ======================================================= */

  const TUTOR_API_URL =
    "https://tsi2-ai-math-tutor.onrender.com/api/tutor";

  const ACCESS_API_BASE =
    "https://tsi2-ai-math-tutor.onrender.com";

  // Keep in sync with backend/server.js.
  const TEMPORARY_FREE_ACCESS = false;
  let trialToken = "";

  const ACCESS_TOKEN_KEY =
    "mathtrail_access_token";

  const TRIAL_START_KEY =
    "mathtrail_trial_started_v2";

  const TRIAL_LENGTH_MS =
    15 * 60 * 1000;

  let trialTimerId = null;

  let trialBanner = null;

  function ensureTrialBanner() {
    if (trialBanner) return trialBanner;

    trialBanner = document.createElement("div");
    trialBanner.id = "mathtrail-trial-banner";
    trialBanner.setAttribute("role", "status");
    trialBanner.setAttribute("aria-live", "off");
    trialBanner.style.cssText = [
      "position:sticky",
      "top:0",
      "text-align:center",
      "z-index:9999",
      "padding:10px 16px",
      "border-radius:0",
      "background:#0b2942",
      "color:#ffffff",
      "font-weight:800",
      "font-size:clamp(10px,3vw,14px)",
      "letter-spacing:.04em",
      "box-shadow:0 8px 24px rgba(0,0,0,.22)",
      "white-space:nowrap",
      "width:100%"
    ].join(";");

    document.body.prepend(trialBanner);
    return trialBanner;
  }

  function formatTrialTime(milliseconds) {
    const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${String(seconds).padStart(2, "0")}`;
  }

  function updateTrialBanner(milliseconds) {
    const banner = ensureTrialBanner();
    banner.textContent = `Free trial · ${formatTrialTime(milliseconds)} left · $4.99 for 30 days`;
    banner.hidden = false;
  }

  function hideTrialBanner() {
    if (trialBanner) trialBanner.hidden = true;
  }
  function formatPaidAccessTime(milliseconds) {
    const totalSeconds = Math.max(
      0,
      Math.ceil(milliseconds / 1000)
    );

    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return (
      `${days}d ` +
      `${String(hours).padStart(2, "0")}h ` +
      `${String(minutes).padStart(2, "0")}m ` +
      `${String(seconds).padStart(2, "0")}s`
    );
  }

  function startPaidAccessTimer(expiresAt) {
    stopTrialTimer();

    const expirationTime =
      new Date(expiresAt).getTime();

    if (!Number.isFinite(expirationTime)) {
      hideTrialBanner();
      return;
    }

    const updatePaidAccessTimer = () => {
      const remaining =
        expirationTime - Date.now();

      if (remaining <= 0) {
        stopTrialTimer();
        hideTrialBanner();
        removeAccessToken();

        showAccessGate(
          "Your 30-day access has expired. Purchase another 30 days to continue using MathTrail."
        );

        return;
      }

      const banner =
        ensureTrialBanner();

      banner.textContent =
        `FULL ACCESS · ${formatPaidAccessTime(remaining)} REMAINING`;

      banner.style.background =
        "#0b2942";

      banner.style.color =
        "#ffffff";

      banner.hidden = false;
    };

    updatePaidAccessTimer();

    trialTimerId =
      window.setInterval(
        updatePaidAccessTimer,
        1000
      );
  }
   
  const accessGate =
    document.getElementById("access-gate");

  const purchaseAccessButton =
    document.getElementById("purchase-access-btn");

  const accessStatusMessage =
    document.getElementById("access-status-message");

  function getAccessToken() {
    return sessionStorage.getItem("mt_owner_session") || window.localStorage.getItem(ACCESS_TOKEN_KEY) || "";
  }

  function saveAccessToken(token) {
    window.localStorage.setItem(ACCESS_TOKEN_KEY, token);
  }

  function removeAccessToken() {
    if (sessionStorage.getItem("mt_owner_session")) { sessionStorage.removeItem("mt_owner_session"); return; }
    window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  }

  function getTrialStart() {
    const value = Number(window.localStorage.getItem(TRIAL_START_KEY));
    return Number.isFinite(value) && value > 0 ? value : null;
  }

  function startTrial() {
    const existing = getTrialStart();
    if (existing) return existing;
    const startedAt = Date.now();
    window.localStorage.setItem(TRIAL_START_KEY, String(startedAt));
    return startedAt;
  }

  function getTrialRemaining() {
    const startedAt = getTrialStart();
    if (!startedAt) return 0;
    return Math.max(0, TRIAL_LENGTH_MS - (Date.now() - startedAt));
  }

  function stopTrialTimer() {
    if (!trialTimerId) return;
    window.clearInterval(trialTimerId);
    trialTimerId = null;
  }

  function showAccessGate(message = "", isError = false) {
    if (TEMPORARY_FREE_ACCESS) return;
    if (document.querySelector("#quick-reference[open]")) document.getElementById("quick-reference").close();
    document.querySelectorAll("#app > :not(#access-gate):not(script)").forEach(el => el.inert = true);
    if (accessGate) accessGate.classList.remove("hidden");
    document.body.classList.add("access-locked");
    if (accessStatusMessage) {
      accessStatusMessage.textContent = message;
      accessStatusMessage.classList.toggle("error", isError);
    }
  }

  function unlockMathTrail(expiresAt) {
    document.querySelectorAll("#app > [inert]").forEach(el => el.inert = false);
    document.getElementById("trial-offer").hidden = Boolean(expiresAt);
    if (accessGate) {
      accessGate.classList.add("hidden");
    }

    document.body.classList.remove(
      "access-locked"
    );

    if (TEMPORARY_FREE_ACCESS || !expiresAt) {
      return;
    }

    const expirationDate =
      new Date(expiresAt);

    if (
      Number.isNaN(
        expirationDate.getTime()
      )
    ) {
      return;
    }

    if (accessStatusMessage) {
      accessStatusMessage.textContent =
        `Access active through ${expirationDate.toLocaleDateString()}.`;
    }

    startPaidAccessTimer(
      expiresAt
    );
  }

  function expireTrial() {
    stopTrialTimer();
    hideTrialBanner();
    showAccessGate(
      "Your 15-minute free trial has ended. Get 30 days of full access for $4.99."
    );
  }

  function startTrialTimer() {
    stopTrialTimer();
    const updateTrial = () => {
      const remaining = getTrialRemaining();
      if (remaining <= 0) {
        expireTrial();
        return;
      }
      updateTrialBanner(remaining);
    };
    trialTimerId = window.setInterval(updateTrial, 1000);
    updateTrial();
  }

  function activateFreeTrial() {
    startTrial();
    if (getTrialRemaining() <= 0) {
      expireTrial();
      return false;
    }
    unlockMathTrail();
    startTrialTimer();
    trialToken = localStorage.getItem("mathtrail_trial_id_v2");
    if (!trialToken) {
      trialToken = "trial_" + Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2,"0")).join("");
      localStorage.setItem("mathtrail_trial_id_v2",trialToken);
    }
    fetch(ACCESS_API_BASE + "/api/trial", {
      method: "POST", headers: {"Content-Type":"application/json"},
      body: JSON.stringify({token: trialToken})
    }).then(r => r.json()).then(data => {
      const start = Date.parse(data.expiresAt) - TRIAL_LENGTH_MS;
      if (Number.isFinite(start) && start < getTrialStart()) {
        localStorage.setItem(TRIAL_START_KEY, String(start));
      }
    }).catch(() => console.warn("Tutor trial could not connect."));
    return true;
  }

  async function verifySavedAccess() {
    const accessToken = getAccessToken();
    if (!accessToken) return false;
    try {
      const response = await fetch(
        `${ACCESS_API_BASE}/api/access/status`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      if (!response.ok) {
        if (response.status === 401 || response.status === 403) removeAccessToken();
        return false;
      }
      const data = await response.json();
      if (!data || data.active !== true) {
        removeAccessToken();
        return false;
      }

      
      if (accessToken.startsWith("owner_")) openOwnerView();
      else unlockMathTrail(data.expiresAt);
      return true;
    } catch (error) {
      console.error("Access verification failed:", error);
      return false;
    }
  }

  const pendingKey = "mathtrail_pending_checkout";
  async function completeStripeCheckout(sessionId) {
    if (!sessionId || !sessionId.startsWith("cs_")) return false;
    purchaseAccessButton.style.display = "none";
    showAccessGate("Activating your 30-day access...");
    try {
      const response = await fetch(
        `${ACCESS_API_BASE}/api/checkout/complete`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId })
        }
      );
      const data = await response.json();
      if (response.status === 202 && data.pending) {
        localStorage.setItem(pendingKey, sessionId);
        window.history.replaceState({}, document.title, window.location.pathname);
        showAccessGate("Your payment is processing. Return here in this browser and refresh to check its status. Please don’t pay again.");
        return false;
      }
      if (data.failed) {
        localStorage.removeItem(pendingKey);
        window.history.replaceState({}, document.title, window.location.pathname);
        purchaseAccessButton.style.display = "";
        showAccessGate("Payment failed. Choose another payment method to try again.", true);
        return false;
      }
      if (
        !response.ok || !data || data.active !== true ||
        typeof data.accessToken !== "string"
      ) {
        throw new Error(
          data && typeof data.error === "string"
            ? data.error
            : "Access could not be activated."
        );
      }
      saveAccessToken(data.accessToken);
      localStorage.removeItem(pendingKey);
      purchaseAccessButton.style.display = "";

      window.history.replaceState({}, document.title, window.location.pathname);
      unlockMathTrail(data.expiresAt);
      return true;
    } catch (error) {
      console.error("Checkout completion failed:", error);
      showAccessGate(
        "Your payment could not be verified yet. Please refresh and try again.",
        true
      );
      return false;
    }
  }

  async function startStripeCheckout() {
    if (TEMPORARY_FREE_ACCESS || !purchaseAccessButton) return;
    purchaseAccessButton.disabled = true;
    purchaseAccessButton.textContent = "Opening secure checkout...";
    if (accessStatusMessage) {
      accessStatusMessage.textContent = "Connecting to Stripe...";
      accessStatusMessage.classList.remove("error");
    }
    try {
      const response = await fetch(
        `${ACCESS_API_BASE}/api/create-checkout-session`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({})
        }
      );
      const data = await response.json();
      if (!response.ok || !data || typeof data.url !== "string") {
        throw new Error(
          data && typeof data.error === "string"
            ? data.error
            : "Checkout could not be started."
        );
      }
      if (data.live !== true || data.amount !== 499 || data.currency !== "usd") throw new Error("Checkout unavailable");
      window.location.assign(data.url);
    } catch (error) {
      console.error("Stripe Checkout failed:", error);
      showAccessGate(
        "Secure checkout is temporarily unavailable. Please try again.",
        true
      );
      purchaseAccessButton.disabled = false;
      purchaseAccessButton.textContent = "Get 30-Day Access — $4.99";
    }
  }

  function openOwnerView() {
    unlockMathTrail();
    document.getElementById("trial-offer").hidden = true;
    const exit = document.createElement("button");
    exit.type = "button";
    exit.textContent = "Owner access · Sign out";
    exit.className = "primary-button";
    exit.onclick = () => {
      sessionStorage.removeItem("mt_owner_session");
      window.location.reload();
    };
    document.getElementById("trial-offer").after(exit);
  }

  async function initializePaidAccess() {
    const ticket = new URLSearchParams(location.hash.slice(1)).get("ownerTicket");
    if (ticket) {
      history.replaceState(null,"",location.pathname + location.search);
      try {
        const response = await fetch(ACCESS_API_BASE + "/api/owner/redeem", {
          method:"POST", headers:{"Content-Type":"application/json"},
          body:JSON.stringify({ticket})
        });
        if (!response.ok) throw Error();
        const {token} = await response.json();
        if (!/^owner_[0-9a-f]{64}$/.test(token)) throw Error();
        sessionStorage.setItem("mt_owner_session",token);
        return openOwnerView();
      } catch {
        return showAccessGate("Owner link expired or unavailable. Reopen the MathTrail Owner shortcut.",true);
      }
    }
    if (sessionStorage.getItem("mt_owner_session")) {
      if (await verifySavedAccess()) return;
      return showAccessGate("Reopen the MathTrail Owner shortcut to sign in again.",true);
    }
    const parameters = new URLSearchParams(window.location.search);
    const checkoutStatus = parameters.get("checkout");
    const sessionId = parameters.get("session_id");

    if (TEMPORARY_FREE_ACCESS) {
      unlockMathTrail();
      // Honor a checkout already paid for before the switch.
      if (checkoutStatus === "success" && sessionId) {
        await completeStripeCheckout(sessionId);
        unlockMathTrail();
      }
      return;
    }

    if (checkoutStatus === "success" && sessionId?.startsWith("cs_live_")) {
      await completeStripeCheckout(sessionId);
      return;
    }

    const pending = localStorage.getItem(pendingKey);
    if (pending?.startsWith("cs_")) {
      await completeStripeCheckout(pending);
      return;
    }
    if (await verifySavedAccess()) return;

    if (checkoutStatus === "cancelled") {
      window.history.replaceState({}, document.title, window.location.pathname);
    }

    activateFreeTrial();
  }

  if (purchaseAccessButton) {
    purchaseAccessButton.addEventListener("click", startStripeCheckout);
  }

  document.getElementById("trial-buy").addEventListener("click", async event => {
    event.currentTarget.disabled = true;
    await startStripeCheckout();
    document.getElementById("trial-buy").disabled = false;
  });
  async function refreshPayments() {
    let available = false;
    try {
      const res = await fetch(ACCESS_API_BASE + "/api/checkout/availability", {cache:"no-store"});
      available = res.ok && (await res.json()).available === true;
    } catch { /* Keep the unavailable message visible. */ }
    purchaseAccessButton.disabled = !available;
    document.getElementById("trial-buy").disabled = !available;
    document.querySelectorAll(".payment-notice").forEach(el => el.hidden = available);
  }
  refreshPayments();
  initializePaidAccess();

  const SKILL_SESSION_LENGTH = 10;

  const DIAGNOSTIC_LENGTH = 16;

  const DIFFICULTIES = [
    "Foundational",
    "Intermediate",
    "Advanced"
  ];


  /* =======================================================
     ENGINES
     ======================================================= */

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
     MAIN APPLICATION STATE
     ======================================================= */

  let currentTest = [];

  let currentQuestionIndex = 0;

  let selectedAnswer = null;

  let correctAnswers = 0;

  let answered = false;

  let testStarted = false;

  let testCompleted = false;

  let practiceMode = "test";

  let activePracticeSkill = null;

  let recommendedSkill = null;

  let adaptiveDifficulty = "Intermediate";

  let correctStreak = 0;

  let incorrectStreak = 0;

  let pendingDifficultyMessage = "";

  let tutorHelpLevel = 0;

  let tutorIsLoading = false;

  let tutorUseRecordedForQuestion = false;


  /* =======================================================
     DIAGNOSTIC STATE
     ======================================================= */

  let diagnosticQuestions = [];

  let diagnosticQuestionIndex = 0;

  let diagnosticSelectedAnswer = null;

  let diagnosticAnswered = false;

  let diagnosticCorrectAnswers = 0;

  let diagnosticCategoryResults = {};

  let diagnosticSkillResults = {};

  let diagnosticRecommendedSkill = null;


  /* =======================================================
     SECTION ELEMENTS
     ======================================================= */

  const sections = {

    home:
      document.getElementById(
        "home-section"
      ),

    diagnostic:
      document.getElementById(
        "diagnostic-section"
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


  const navButtons =
    document.querySelectorAll(
      ".nav-button"
    );


  /* =======================================================
     HOME ELEMENTS
     ======================================================= */

  const newTestButton =
    document.getElementById(
      "new-test-btn"
    );

  const homeDiagnosticButton =
    document.getElementById(
      "home-diagnostic-btn"
    );

  const homeStartTestButton =
    document.getElementById(
      "home-start-test"
    );

  const homePracticeButton =
    document.getElementById(
      "home-practice"
    );


  /* =======================================================
     PRACTICE ELEMENTS
     ======================================================= */

  const skillChoiceButtons =
    document.querySelectorAll(
      ".skill-choice-card"
    );

  const skillPracticeStatus =
    document.getElementById(
      "skill-practice-status"
    );

  const practiceSectionTitle =
    document.getElementById(
      "practice-section-title"
    );

  const practiceSectionDescription =
    document.getElementById(
      "practice-section-description"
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
     DIAGNOSTIC ELEMENTS
     ======================================================= */

  const diagnosticIntro =
    document.getElementById(
      "diagnostic-intro"
    );

  const diagnosticQuestionArea =
    document.getElementById(
      "diagnostic-question-area"
    );

  const diagnosticResults =
    document.getElementById(
      "diagnostic-results"
    );

  const startDiagnosticButton =
    document.getElementById(
      "start-diagnostic-btn"
    );

  const diagnosticQuestionProgress =
    document.getElementById(
      "diagnostic-question-progress"
    );

  const diagnosticCorrectCount =
    document.getElementById(
      "diagnostic-correct-count"
    );

  const diagnosticQuestionCategory =
    document.getElementById(
      "diagnostic-question-category"
    );

  const diagnosticQuestionText =
    document.getElementById(
      "diagnostic-question-text"
    );

  const diagnosticAnswerContainer =
    document.getElementById(
      "diagnostic-answer-container"
    );

  const diagnosticAnswerFeedback =
    document.getElementById(
      "diagnostic-answer-feedback"
    );

  const diagnosticCheckAnswerButton =
    document.getElementById(
      "diagnostic-check-answer-btn"
    );

  const diagnosticNextQuestionButton =
    document.getElementById(
      "diagnostic-next-question-btn"
    );

  const diagnosticResultTotal =
    document.getElementById(
      "diagnostic-result-total"
    );

  const diagnosticResultCorrect =
    document.getElementById(
      "diagnostic-result-correct"
    );

  const diagnosticResultAccuracy =
    document.getElementById(
      "diagnostic-result-accuracy"
    );

  const diagnosticStrongestArea =
    document.getElementById(
      "diagnostic-strongest-area"
    );

  const diagnosticStrongestDescription =
    document.getElementById(
      "diagnostic-strongest-description"
    );

  const diagnosticWeakestArea =
    document.getElementById(
      "diagnostic-weakest-area"
    );

  const diagnosticWeakestDescription =
    document.getElementById(
      "diagnostic-weakest-description"
    );

  const diagnosticRecommendedSkillElement =
    document.getElementById(
      "diagnostic-recommended-skill"
    );

  const diagnosticRecommendedDescription =
    document.getElementById(
      "diagnostic-recommended-description"
    );

  const diagnosticPracticeButton =
    document.getElementById(
      "diagnostic-practice-btn"
    );

  const diagnosticCategoryResultsList =
  document.getElementById(
    "diagnostic-category-results"
  );

  const retakeDiagnosticButton =
    document.getElementById(
      "retake-diagnostic-btn"
    );

  const diagnosticViewProgressButton =
    document.getElementById(
      "diagnostic-view-progress-btn"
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
     COMMON HELPERS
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


  function calculateAccuracy(
    correct,
    attempted
  ) {

    if (!attempted) {
      return 0;
    }


    return Math.round(
      (
        correct /
        attempted
      ) * 100
    );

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


  function getDiagnosticStatus(
    accuracy
  ) {

    if (
      accuracy >= 75
    ) {

      return "Strong";

    }


    if (
      accuracy >= 50
    ) {

      return "Developing";

    }


    return "Needs Practice";

  }


  /* =======================================================
     DIAGNOSTIC QUESTION GENERATION
     ======================================================= */

  function createDiagnosticQuestionSet() {

    const categorySkills =
      engine.categorySkills;


    if (
      !categorySkills ||
      typeof engine
        .generateSkillQuestionByDifficulty !==
      "function"
    ) {

      throw new Error(
        "The diagnostic question generator is unavailable."
      );

    }


    const questions =
      [];


    const difficultyPattern = [
      "Foundational",
      "Intermediate",
      "Intermediate",
      "Advanced"
    ];


    Object.entries(
      categorySkills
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
              engine
                .generateSkillQuestionByDifficulty(
                  skill,
                  difficulty
                );


            if (
              question.category !==
              category
            ) {

              throw new Error(
                `Diagnostic category mismatch for ${skill}.`
              );

            }


            questions.push(
              question
            );

          }
        );

      }
    );


    return questions;

  }


  /* =======================================================
     START DIAGNOSTIC
     ======================================================= */

  function startDiagnostic() {

    try {

      diagnosticQuestions =
        createDiagnosticQuestionSet();

    } catch (error) {

      console.error(
        "Could not create diagnostic:",
        error
      );


      diagnosticIntro.classList.remove(
        "hidden"
      );

      diagnosticQuestionArea.classList.add(
        "hidden"
      );

      diagnosticResults.classList.add(
        "hidden"
      );


      window.alert(
        "The diagnostic could not be created. Refresh the page and try again."
      );


      return;
    }


    diagnosticQuestionIndex =
      0;

    diagnosticSelectedAnswer =
      null;

    diagnosticAnswered =
      false;

    diagnosticCorrectAnswers =
      0;

    diagnosticCategoryResults =
      {};

    diagnosticSkillResults =
      {};

    diagnosticRecommendedSkill =
      null;


    diagnosticIntro.classList.add(
      "hidden"
    );

    diagnosticResults.classList.add(
      "hidden"
    );

    diagnosticQuestionArea.classList.remove(
      "hidden"
    );


    renderDiagnosticQuestion();

  }


  /* =======================================================
     DIAGNOSTIC RESULT RECORDS
     ======================================================= */

  function ensureDiagnosticRecord(
    collection,
    name
  ) {

    if (
      !collection[
        name
      ]
    ) {

      collection[
        name
      ] = {

        attempted: 0,

        correct: 0,

        incorrect: 0

      };

    }


    return collection[
      name
    ];

  }


  function recordDiagnosticAnswer(
    question,
    isCorrect
  ) {

    const categoryRecord =
      ensureDiagnosticRecord(
        diagnosticCategoryResults,
        question.category
      );


    const skillRecord =
      ensureDiagnosticRecord(
        diagnosticSkillResults,
        question.skill
      );


    categoryRecord.attempted++;

    skillRecord.attempted++;


    if (isCorrect) {

      categoryRecord.correct++;

      skillRecord.correct++;

    } else {

      categoryRecord.incorrect++;

      skillRecord.incorrect++;

    }


    /*
      Add the diagnostic answer to the same progress
      system used by tests and practice sessions.
    */

    progress.recordAnswer(
      question,
      isCorrect
    );

  }


  /* =======================================================
     RENDER DIAGNOSTIC QUESTION
     ======================================================= */

  function renderDiagnosticQuestion() {

    const question =
      diagnosticQuestions[
        diagnosticQuestionIndex
      ];


    if (!question) {

      finishDiagnostic();

      return;
    }


    diagnosticSelectedAnswer =
      null;

    diagnosticAnswered =
      false;


    diagnosticQuestionProgress.textContent =
      `${diagnosticQuestionIndex + 1} / ${DIAGNOSTIC_LENGTH}`;


    diagnosticCorrectCount.textContent =
      diagnosticCorrectAnswers;


    diagnosticQuestionCategory.textContent =
      `${question.category} • ${question.skill} • ${question.difficulty}`;


    diagnosticQuestionText.textContent =
      question.question;


    diagnosticAnswerContainer.innerHTML =
      "";


    diagnosticAnswerFeedback.textContent =
      "";

    diagnosticAnswerFeedback.className =
      "feedback";


    diagnosticCheckAnswerButton.classList.remove(
      "hidden"
    );

    diagnosticNextQuestionButton.classList.add(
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
          "answer-button diagnostic-answer-button";

        button.textContent =
          choice;


        button.addEventListener(
          "click",
          () => {

            if (
              diagnosticAnswered
            ) {

              return;

            }


            diagnosticSelectedAnswer =
              choice;


            diagnosticAnswerContainer
              .querySelectorAll(
                ".diagnostic-answer-button"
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


        diagnosticAnswerContainer
          .appendChild(
            button
          );

      }
    );

  }


  /* =======================================================
     CHECK DIAGNOSTIC ANSWER
     ======================================================= */

  function checkDiagnosticAnswer() {

    if (
      diagnosticAnswered
    ) {

      return;

    }


    if (
      diagnosticSelectedAnswer ===
      null
    ) {

      diagnosticAnswerFeedback.textContent =
        "Choose an answer before checking.";

      return;
    }


    const question =
      diagnosticQuestions[
        diagnosticQuestionIndex
      ];


    if (!question) {
      return;
    }


    diagnosticAnswered =
      true;


    const isCorrect =
      answersMatch(
        diagnosticSelectedAnswer,
        question.answer
      );


    recordDiagnosticAnswer(
      question,
      isCorrect
    );


    if (isCorrect) {

      diagnosticCorrectAnswers++;


      diagnosticCorrectCount.textContent =
        diagnosticCorrectAnswers;


      diagnosticAnswerFeedback.textContent =
        "Correct.";


      diagnosticAnswerFeedback.className =
        "feedback correct";

    } else {

      diagnosticAnswerFeedback.textContent =
        `Not quite. The correct answer is ${question.answer}.`;


      diagnosticAnswerFeedback.className =
        "feedback incorrect";

    }


    diagnosticAnswerContainer
      .querySelectorAll(
        ".diagnostic-answer-button"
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
              diagnosticSelectedAnswer
            ) &&
            !isCorrect
          ) {

            button.classList.add(
              "incorrect"
            );

          }

        }
      );


    diagnosticCheckAnswerButton.classList.add(
      "hidden"
    );

    diagnosticNextQuestionButton.classList.remove(
      "hidden"
    );


    diagnosticNextQuestionButton.textContent =
      diagnosticQuestionIndex ===
      DIAGNOSTIC_LENGTH - 1
        ? "View My Results"
        : "Next Question";

  }


  /* =======================================================
     NEXT DIAGNOSTIC QUESTION
     ======================================================= */

  function nextDiagnosticQuestion() {

    if (
      !diagnosticAnswered
    ) {

      return;

    }


    if (
      diagnosticQuestionIndex <
      diagnosticQuestions.length - 1
    ) {

      diagnosticQuestionIndex++;

      renderDiagnosticQuestion();

      return;
    }


    finishDiagnostic();

  }


  /* =======================================================
     DIAGNOSTIC SUMMARIES
     ======================================================= */

  function getDiagnosticCategorySummaries() {

    return Object.entries(
      diagnosticCategoryResults
    ).map(
      ([
        name,
        record
      ]) => {

        const accuracy =
          calculateAccuracy(
            record.correct,
            record.attempted
          );


        return {

          name,

          attempted:
            record.attempted,

          correct:
            record.correct,

          incorrect:
            record.incorrect,

          accuracy,

          status:
            getDiagnosticStatus(
              accuracy
            )

        };

      }
    );

  }


  function getDiagnosticSkillSummaries() {

    return Object.entries(
      diagnosticSkillResults
    ).map(
      ([
        name,
        record
      ]) => {

        return {

          name,

          attempted:
            record.attempted,

          correct:
            record.correct,

          incorrect:
            record.incorrect,

          accuracy:
            calculateAccuracy(
              record.correct,
              record.attempted
            )

        };

      }
    );

  }


  function findBestDiagnosticCategory(
    categories
  ) {

    if (!categories.length) {
      return null;
    }


    return [
      ...categories
    ].sort(
      (
        first,
        second
      ) => {

        if (
          second.accuracy !==
          first.accuracy
        ) {

          return (
            second.accuracy -
            first.accuracy
          );

        }


        return (
          second.correct -
          first.correct
        );

      }
    )[0];

  }


  function findWeakestDiagnosticCategory(
    categories
  ) {

    if (!categories.length) {
      return null;
    }


    return [
      ...categories
    ].sort(
      (
        first,
        second
      ) => {

        if (
          first.accuracy !==
          second.accuracy
        ) {

          return (
            first.accuracy -
            second.accuracy
          );

        }


        return (
          second.incorrect -
          first.incorrect
        );

      }
    )[0];

  }


  function findWeakestDiagnosticSkill(
    skills
  ) {

    if (!skills.length) {
      return null;
    }


    return [
      ...skills
    ].sort(
      (
        first,
        second
      ) => {

        if (
          first.accuracy !==
          second.accuracy
        ) {

          return (
            first.accuracy -
            second.accuracy
          );

        }


        return (
          second.incorrect -
          first.incorrect
        );

      }
    )[0];

  }


  /* =======================================================
     RENDER DIAGNOSTIC CATEGORY RESULTS
     ======================================================= */

  function renderDiagnosticCategoryResults(
    categories
  ) {

    diagnosticCategoryResultsList.innerHTML =
  "";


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
          `${category.correct} correct out of ${category.attempted} • ${category.accuracy}% accuracy`;


        const badge =
          document.createElement(
            "span"
          );


        badge.className =
          `progress-status-badge ${getBadgeClass(category.status)}`;

        badge.textContent =
          category.status;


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


        textArea.appendChild(
          name
        );

        textArea.appendChild(
          details
        );


        top.appendChild(
          textArea
        );

        top.appendChild(
          badge
        );


        bar.appendChild(
          fill
        );


        item.appendChild(
          top
        );

        item.appendChild(
          bar
        );


        diagnosticCategoryResultsList.appendChild(
        item
        );

      }
    );

  }


  /* =======================================================
     FINISH DIAGNOSTIC
     ======================================================= */

  function finishDiagnostic() {

    diagnosticQuestionArea.classList.add(
      "hidden"
    );

    diagnosticIntro.classList.add(
      "hidden"
    );

    diagnosticResults.classList.remove(
      "hidden"
    );


    const accuracy =
      calculateAccuracy(
        diagnosticCorrectAnswers,
        DIAGNOSTIC_LENGTH
      );


    const categories =
      getDiagnosticCategorySummaries();


    const skills =
      getDiagnosticSkillSummaries();


    const strongestCategory =
      findBestDiagnosticCategory(
        categories
      );


    const weakestCategory =
      findWeakestDiagnosticCategory(
        categories
      );


    const weakestSkill =
      findWeakestDiagnosticSkill(
        skills
      );


    diagnosticRecommendedSkill =
      weakestSkill
        ? weakestSkill.name
        : null;


    diagnosticResultTotal.textContent =
      DIAGNOSTIC_LENGTH;


    diagnosticResultCorrect.textContent =
      diagnosticCorrectAnswers;


    diagnosticResultAccuracy.textContent =
      `${accuracy}%`;


    if (strongestCategory) {

      diagnosticStrongestArea.textContent =
        strongestCategory.name;


      diagnosticStrongestDescription.textContent =
        `${strongestCategory.accuracy}% accuracy with ${strongestCategory.correct} correct out of ${strongestCategory.attempted}.`;

    } else {

      diagnosticStrongestArea.textContent =
        "Not enough data";


      diagnosticStrongestDescription.textContent =
        "Complete the diagnostic to identify a stronger area.";

    }


    if (weakestCategory) {

      diagnosticWeakestArea.textContent =
        weakestCategory.name;


      diagnosticWeakestDescription.textContent =
        `${weakestCategory.accuracy}% accuracy. This area offers the biggest opportunity for improvement.`;

    } else {

      diagnosticWeakestArea.textContent =
        "Not enough data";


      diagnosticWeakestDescription.textContent =
        "Complete the diagnostic to identify an area for improvement.";

    }


    if (weakestSkill) {

      diagnosticRecommendedSkillElement.textContent =
        weakestSkill.name;


      diagnosticRecommendedDescription.textContent =
        `${weakestSkill.accuracy}% accuracy on the diagnostic. Begin with adaptive ${weakestSkill.name} practice.`;

      diagnosticPracticeButton.disabled =
        false;

    } else {

      diagnosticRecommendedSkillElement.textContent =
        "Keep practicing";


      diagnosticRecommendedDescription.textContent =
        "A recommended starting skill could not be identified.";

      diagnosticPracticeButton.disabled =
        true;

    }


    renderDiagnosticCategoryResults(
      categories
    );


    /*
      Store this completed diagnostic as a completed
      practice session in the local history.
    */

    progress.recordCompletedTest(
      diagnosticCorrectAnswers,
      DIAGNOSTIC_LENGTH
    );


    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });

  }


  /* =======================================================
     RESET DIAGNOSTIC SCREEN
     ======================================================= */

  function resetDiagnosticScreen() {

    diagnosticQuestions =
      [];

    diagnosticQuestionIndex =
      0;

    diagnosticSelectedAnswer =
      null;

    diagnosticAnswered =
      false;

    diagnosticCorrectAnswers =
      0;

    diagnosticCategoryResults =
      {};

    diagnosticSkillResults =
      {};

    diagnosticRecommendedSkill =
      null;


    diagnosticQuestionArea.classList.add(
      "hidden"
    );

    diagnosticResults.classList.add(
      "hidden"
    );

    diagnosticIntro.classList.remove(
      "hidden"
    );


    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });

  }


  /* =======================================================
     STANDARD PRACTICE STATE
     ======================================================= */

  function resetPracticeState() {

    currentQuestionIndex =
      0;

    selectedAnswer =
      null;

    correctAnswers =
      0;

    answered =
      false;

    testStarted =
      true;

    testCompleted =
      false;

    tutorHelpLevel =
      0;

    tutorIsLoading =
      false;

    tutorUseRecordedForQuestion =
      false;

    correctStreak =
      0;

    incorrectStreak =
      0;

    pendingDifficultyMessage =
      "";


    correctCount.textContent =
      "0";

  }


  function getCurrentQuestion() {

    if (!currentTest.length) {
      return null;
    }


    return (
      currentTest[
        currentQuestionIndex
      ] || null
    );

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

    correctStreak =
      0;

    incorrectStreak =
      0;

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


    const previous =
      adaptiveDifficulty;


    adaptiveDifficulty =
      DIFFICULTIES[
        nextIndex
      ];


    pendingDifficultyMessage =
      adaptiveDifficulty !==
      previous
        ? `Great work. Your next question moves up to ${adaptiveDifficulty}.`
        : `You are already practicing at the ${adaptiveDifficulty} level.`;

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


    const previous =
      adaptiveDifficulty;


    adaptiveDifficulty =
      DIFFICULTIES[
        nextIndex
      ];


    pendingDifficultyMessage =
      adaptiveDifficulty !==
      previous
        ? `The next question moves to ${adaptiveDifficulty} so you can strengthen the foundation.`
        : `The next question remains at the ${adaptiveDifficulty} level.`;

  }


  function updateAdaptiveDifficulty(
    isCorrect
  ) {

    if (
      practiceMode ===
      "test"
    ) {

      return;
    }


    if (isCorrect) {

      correctStreak++;

      incorrectStreak =
        0;


      if (
        correctStreak >= 2
      ) {

        moveDifficultyUp();

        correctStreak =
          0;

      }

    } else {

      incorrectStreak++;

      correctStreak =
        0;


      if (
        incorrectStreak >= 2
      ) {

        moveDifficultyDown();

        incorrectStreak =
          0;

      }

    }

  }


  function generateAdaptiveQuestion() {

    return engine
      .generateSkillQuestionByDifficulty(
        activePracticeSkill,
        adaptiveDifficulty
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


    resetAdaptiveDifficulty();


    activePracticeSkill =
      skill;

    practiceMode =
      mode;


    try {

      const firstQuestion =
        engine
          .generateSkillQuestionByDifficulty(
            activePracticeSkill,
            adaptiveDifficulty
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
      "This adaptive 10-question session changes difficulty based on your answers.";


    if (skillPracticeStatus) {

      skillPracticeStatus.textContent =
        "";

    }


    resetPracticeState();


    adaptiveDifficulty =
      "Intermediate";


    showSection(
      "test"
    );


    renderQuestion();


    return true;

  }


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

   window.TSIA2Practice = {

  startSkill:
    skill => {

      startManualSkillPractice(
        skill
      );

    }

};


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
     RENDER STANDARD QUESTION
     ======================================================= */

  function renderQuestion() {

    const question =
      getCurrentQuestion();


    if (!question) {

      questionText.textContent =
        "No question is available.";

      return;
    }


    selectedAnswer =
      null;

    answered =
      false;

    tutorHelpLevel =
      0;

    tutorIsLoading =
      false;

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


    questionCategory.textContent =
      `${question.category} • ${question.skill} • ${question.difficulty}`;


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


            answerContainer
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
     CHECK STANDARD ANSWER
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
      selectedAnswer ===
      null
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


    answered =
      true;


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
        "Not quite. That is okay. Use the AI Tutor if you want help.";


      answerFeedback.className =
        "feedback incorrect";

    }


    answerContainer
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
     NEXT STANDARD QUESTION
     ======================================================= */

  function nextQuestion() {

    if (!answered) {
      return;
    }


    if (
      practiceMode ===
      "test"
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

        currentTest.push(
          generateAdaptiveQuestion()
        );


        currentQuestionIndex++;


        renderQuestion();

      } catch (error) {

        console.error(
          "Could not generate next adaptive question:",
          error
        );


        answerFeedback.textContent =
          "The next question could not be generated.";

      }


      return;
    }


    finishPracticeSession();

  }


  /* =======================================================
     FINISH STANDARD PRACTICE
     ======================================================= */

  function finishPracticeSession() {

    if (testCompleted) {
      return;
    }


    testCompleted =
      true;

    answered =
      true;


    const totalQuestions =
      practiceMode === "test"
        ? currentTest.length
        : SKILL_SESSION_LENGTH;


    const percentage =
      calculateAccuracy(
        correctAnswers,
        totalQuestions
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
      `You answered ${correctAnswers} out of ${totalQuestions} correctly (${percentage}%). Final practice level: ${adaptiveDifficulty}.`;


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
     BUILT-IN TUTOR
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
     LIVE AI TUTOR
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


  async function handleTutorQuestion() {

    const question =
      getCurrentQuestion();


    const studentMessage =
      tutorInput.value.trim();


    if (!question) {

      tutorResponse.textContent =
        "Start a practice problem first.";

      return;
    }


    if (!studentMessage) {

      tutorResponse.textContent =
        "Type what you are confused about.";


      tutorInput.focus();

      return;
    }


    if (tutorIsLoading) {
      return;
    }


    recordTutorUseOnce();


    tutorIsLoading =
      true;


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
                "application/json",
              Authorization:
                `Bearer ${trialToken || getAccessToken()}`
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

      tutorIsLoading =
        false;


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
     PROGRESS DASHBOARD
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


        const badge =
          document.createElement(
            "span"
          );


        badge.className =
          `progress-status-badge ${getBadgeClass(category.status)}`;

        badge.textContent =
          category.status;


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


        textArea.appendChild(
          name
        );

        textArea.appendChild(
          details
        );


        top.appendChild(
          textArea
        );

        top.appendChild(
          badge
        );


        bar.appendChild(
          fill
        );


        item.appendChild(
          top
        );

        item.appendChild(
          bar
        );


        progressCategoryList.appendChild(
          item
        );

      }
    );

  }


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
        (
          first,
          second
        ) => {

          return (
            (first.accuracy ?? 0) -
            (second.accuracy ?? 0)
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

        stats.textContent =
          `${skill.accuracy ?? 0}% accuracy • ${skill.correct}/${skill.attempted} correct • Tutor help: ${skill.tutorUses}`;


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
          `${safePercent(skill.accuracy)}%`;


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


        progressSkillList.appendChild(
          item
        );

      }
    );

  }


  function renderTestHistory(
    history
  ) {

    progressTestHistory.innerHTML =
      "";


    if (!history.length) {

      progressTestHistory.appendChild(
        createEmptyState(
          "No completed sessions yet",
          "Finish a practice session to add it to your history."
        )
      );

      return;
    }


    [
      ...history
    ]
      .reverse()
      .slice(
        0,
        10
      )
      .forEach(
        (
          test,
          index
        ) => {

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


          progressTestHistory.appendChild(
            item
          );

        }
      );

  }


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


      progressStrongestCategory.textContent =
        strongest.name;


      progressStrongestDescription.textContent =
        `${strongest.accuracy}% accuracy with ${strongest.correct} correct out of ${strongest.attempted}.`;

    } else {

      progressStrongestCategory.textContent =
        "Complete a few questions first";


      progressStrongestDescription.textContent =
        "Your strongest area will appear here.";

    }


    if (
      dashboard.weakestCategory
    ) {

      const weakest =
        dashboard.weakestCategory;


      progressWeakestCategory.textContent =
        weakest.name;


      progressWeakestDescription.textContent =
        `${weakest.accuracy}% accuracy. This area should receive extra practice.`;

    } else {

      progressWeakestCategory.textContent =
        "Complete a few questions first";


      progressWeakestDescription.textContent =
        "The area needing attention will appear here.";

    }


    if (
      dashboard.weakestSkill
    ) {

      recommendedSkill =
        dashboard.weakestSkill.name;


      progressWeakestSkill.textContent =
        recommendedSkill;


      progressNextDescription.textContent =
        `${dashboard.weakestSkill.accuracy}% accuracy across ${dashboard.weakestSkill.attempted} attempts. Practice this skill next.`;


      practiceRecommendedButton.disabled =
        false;

    } else {

      recommendedSkill =
        null;


      progressWeakestSkill.textContent =
        "Keep practicing";


      progressNextDescription.textContent =
        "Your recommended skill will appear here.";


      practiceRecommendedButton.disabled =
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
      calculatorDisplay.value.trim();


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
        calculatorDisplay.value.slice(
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


  /* =======================================================
     EVENT LISTENERS
     ======================================================= */

  newTestButton.addEventListener(
    "click",
    startNewTest
  );


  homeDiagnosticButton.addEventListener(
    "click",
    () => {

      showSection(
        "diagnostic"
      );

    }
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


  startDiagnosticButton.addEventListener(
    "click",
    startDiagnostic
  );


  diagnosticCheckAnswerButton.addEventListener(
    "click",
    checkDiagnosticAnswer
  );


  diagnosticNextQuestionButton.addEventListener(
    "click",
    nextDiagnosticQuestion
  );


  retakeDiagnosticButton.addEventListener(
    "click",
    resetDiagnosticScreen
  );


  diagnosticPracticeButton.addEventListener(
    "click",
    () => {

      if (
        !diagnosticRecommendedSkill
      ) {

        return;

      }


      createAdaptiveSkillSession(
        diagnosticRecommendedSkill,
        "recommended"
      );

    }
  );


  diagnosticViewProgressButton.addEventListener(
    "click",
    () => {

      showSection(
        "progress"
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


  practiceRecommendedButton.addEventListener(
    "click",
    startRecommendedPractice
  );


  resetProgressButton.addEventListener(
    "click",
    handleResetProgress
  );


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
     INITIAL APP STATE
     ======================================================= */

  resetDiagnosticScreen();

  renderProgressDashboard();

  showSection(
    "home"
  );

});
