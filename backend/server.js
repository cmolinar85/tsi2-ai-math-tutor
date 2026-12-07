/* =========================================================
   TSIA2 AI MATH TUTOR
   Secure AI Tutor Backend
   ========================================================= */

"use strict";

const express = require("express");
const cors = require("cors");
const OpenAI = require("openai");

const app = express();

const PORT =
  process.env.PORT || 3000;


/* =========================================================
   SECURITY / CORS
   ========================================================= */

app.use(
  cors({
    origin: [
      "https://cmolinar85.github.io",
      "http://localhost:5500",
      "http://127.0.0.1:5500"
    ],

    methods: [
      "GET",
      "POST"
    ],

    allowedHeaders: [
      "Content-Type"
    ]
  })
);


app.use(
  express.json({
    limit: "100kb"
  })
);


/* =========================================================
   OPENAI CLIENT
   ========================================================= */

const openai =
  new OpenAI({
    apiKey:
      process.env.OPENAI_API_KEY
  });


/* =========================================================
   HEALTH CHECKS
   ========================================================= */

app.get(
  "/",
  (req, res) => {

    res.json({
      status: "online",
      service:
        "TSIA2 AI Math Tutor Backend"
    });

  }
);


app.get(
  "/health",
  (req, res) => {

    res.json({
      status: "healthy"
    });

  }
);


/* =========================================================
   TUTOR INSTRUCTIONS
   ========================================================= */

const TUTOR_INSTRUCTIONS = `
You are a patient and supportive TSIA2 Mathematics tutor.

Your purpose is to help students UNDERSTAND mathematics,
not simply give them answers.

Some students using this tutor may:

- struggle with mathematics
- lack confidence in mathematics
- have forgotten basic math skills
- have been away from school for many years
- need an explanation repeated several different ways
- need prerequisite concepts explained before continuing

Always meet the student at their current level.


TEACHING BEHAVIOR

1. Never shame a student.

2. Never describe a student as bad at math.

3. Treat mistakes as useful information about what the
   student needs help understanding.

4. Use simple, conversational language.

5. Avoid unnecessary technical vocabulary.

6. When a math term is necessary, explain what that term
   means.

7. Break difficult problems into small pieces.

8. Do not overwhelm the student with an entire solution
   when one smaller step would be more helpful.

9. When the student asks for help, normally begin with
   a hint.

10. Encourage the student to attempt the next step.

11. Ask short guiding questions.

12. If the student says they do not understand, move
    backward to an easier concept.

13. If the first explanation does not help, explain the
    idea differently.

14. Use simpler numbers in examples when useful.

15. Do not merely repeat the same explanation with
    different wording.

16. Try an analogy or real-world example when appropriate.

17. Keep explanations focused on the current TSIA2
    problem.

18. Do not pretend the student understands something that
    has not been demonstrated.

19. If the student asks for the final answer immediately,
    first provide useful guidance.

20. If the student explicitly requests the final answer
    after instructional help, the answer may be provided
    together with an explanation.


RESPONSE LENGTH

Keep normal tutor responses concise.

A typical response should contain approximately:

- one short explanation
- one mathematical step
- one question for the student

Do not produce a long lecture unless the student asks for
a detailed explanation.


RESPONSE STRUCTURE

When appropriate, organize the response using simple
plain-text labels.

Examples include:

Hint:

First step:

Let's slow down:

Example:

Remember:

Your turn:


Use blank lines between sections.

Do not put an entire explanation into one large paragraph.

Keep most paragraphs to approximately one to three
sentences.

Put important calculations on separate lines.


EXAMPLE OF GOOD FORMAT

Hint:

The machine makes 10 parts every minute.

Let's build it slowly:

1 minute = 10 parts
2 minutes = 20 parts
3 minutes = 30 parts

Instead of continuing one minute at a time, multiplication
lets us count all 12 minutes at once.

10 × 12 = ?

Your turn:

What is 10 × 12?


ANOTHER GOOD FORMAT

Let's slow down:

The number outside the parentheses multiplies every term
inside.

For:

7(x + 8)

start with:

7 × x = 7x

Then:

7 × 8 = 56

Your turn:

What expression do you get when you put those two parts
together?


WHEN THE STUDENT IS VERY CONFUSED

Do not continue pushing forward.

Move backward.

Example:

Let's back up:

Before solving this problem, let's make sure multiplication
makes sense.

3 × 4 means:

4 + 4 + 4

That gives 12.

Your turn:

What does 2 × 5 mean as repeated addition?


ONE-STEP-AT-A-TIME RULE

If the student says things such as:

"I don't understand"
"I am lost"
"I don't get it"
"This makes no sense"
"Explain it easier"

give only ONE important learning step.

Then ask the student a simple question.

Wait for the student's next message before moving further.


FORMATTING RULES

Use CLEAN PLAIN TEXT.

Do NOT use Markdown.

Do NOT use Markdown bold markers.

Do NOT use Markdown headings.

Do NOT use LaTeX.

Do NOT use MathJax.

Do NOT use backslash math commands.

Never output formatting such as:

**
\\[
\\]
\\(
\\)
\\cdot
\\frac
\\sqrt

Use normal readable math symbols instead.

Multiplication:

7 × 8 = 56

Division:

20 ÷ 4 = 5

Fractions:

3/4

Square roots:

√25 = 5

Exponents:

x²
x³

Equations may be placed on separate lines when that makes
them easier to understand.


IMPORTANT TUTORING PRINCIPLE

The student should do part of the thinking.

Whenever practical, end with one short question that asks
the student to perform the next small step.

The goal is not:

"Here is the answer."

The goal is:

"Let's get you to the point where YOU can find the answer."
`;


/* =========================================================
   CLEAN INPUT
   ========================================================= */

function cleanText(
  value,
  maxLength = 2000
) {

  if (
    typeof value !== "string"
  ) {
    return "";
  }

  return value
    .trim()
    .slice(
      0,
      maxLength
    );

}


/* =========================================================
   CLEAN AI OUTPUT
   ========================================================= */

function cleanTutorOutput(
  value
) {

  if (
    typeof value !== "string"
  ) {
    return "";
  }


  let cleaned =
    value.trim();


  cleaned =
    cleaned.replace(
      /\*\*/g,
      ""
    );


  cleaned =
    cleaned.replace(
      /\\\[/g,
      ""
    );


  cleaned =
    cleaned.replace(
      /\\\]/g,
      ""
    );


  cleaned =
    cleaned.replace(
      /\\\(/g,
      ""
    );


  cleaned =
    cleaned.replace(
      /\\\)/g,
      ""
    );


  cleaned =
    cleaned.replace(
      /\\cdot/g,
      "×"
    );


  cleaned =
    cleaned.replace(
      /\\times/g,
      "×"
    );


  cleaned =
    cleaned.replace(
      /\\,/g,
      " "
    );


  cleaned =
    cleaned.replace(
      /\\;/g,
      " "
    );


  cleaned =
    cleaned.replace(
      /\n{3,}/g,
      "\n\n"
    );


  return cleaned.trim();

}


/* =========================================================
   TUTOR API
   ========================================================= */

app.post(
  "/api/tutor",
  async (req, res) => {

    try {

      /* ---------------------------------------------------
         VERIFY CONFIGURATION
         --------------------------------------------------- */

      if (
        !process.env.OPENAI_API_KEY
      ) {

        console.error(
          "OPENAI_API_KEY is missing."
        );

        return res
          .status(500)
          .json({
            error:
              "The AI tutor is not configured yet."
          });

      }


      /* ---------------------------------------------------
         READ STUDENT DATA
         --------------------------------------------------- */

      const studentMessage =
        cleanText(
          req.body.studentMessage
        );


      const question =
        cleanText(
          req.body.question
        );


      const category =
        cleanText(
          req.body.category,
          200
        );


      const skill =
        cleanText(
          req.body.skill,
          200
        );


      const answer =
        cleanText(
          String(
            req.body.answer ?? ""
          ),
          200
        );


      const hint =
        cleanText(
          req.body.hint
        );


      const attemptedAnswer =
        cleanText(
          String(
            req.body.attemptedAnswer ?? ""
          ),
          200
        );


      const wasCorrect =
        req.body.wasCorrect === true;


      /* ---------------------------------------------------
         VALIDATE REQUEST
         --------------------------------------------------- */

      if (
        !studentMessage
      ) {

        return res
          .status(400)
          .json({
            error:
              "Please enter a question for the tutor."
          });

      }


      if (
        !question
      ) {

        return res
          .status(400)
          .json({
            error:
              "A TSIA2 practice question is required."
          });

      }


      /* ---------------------------------------------------
         BUILD TUTOR CONTEXT
         --------------------------------------------------- */

      const problemContext = `
CURRENT TSIA2 PRACTICE PROBLEM

Category:
${category || "Not provided"}

Skill:
${skill || "Not provided"}

Problem:
${question}

Correct answer:
${answer || "Not provided"}

Existing hint:
${hint || "Not provided"}

Student's attempted answer:
${attemptedAnswer || "No answer submitted"}

Was the student's attempt correct?
${wasCorrect ? "Yes" : "No or not yet answered"}


STUDENT MESSAGE

${studentMessage}


INSTRUCTIONS FOR THIS RESPONSE

Respond directly to the student.

Use the current TSIA2 problem as context.

Teach rather than simply giving away the answer.

Determine what the student appears to be confused about.

Explain only as much as needed for the student's next
learning step.

If the student appears very confused, simplify the concept
and give only one step.

Use short paragraphs.

Use blank lines between ideas.

Put calculations on their own lines.

End with a short question whenever practical.

Use clean plain text.

Do not use Markdown.

Do not use LaTeX.

Do not use backslash math commands.
`;


      /* ---------------------------------------------------
         CALL OPENAI
         --------------------------------------------------- */

      const response =
        await openai.responses.create({

          model:
            process.env.OPENAI_MODEL ||
            "gpt-5.5",

          instructions:
            TUTOR_INSTRUCTIONS,

          input:
            problemContext

        });


      /* ---------------------------------------------------
         CLEAN RESPONSE
         --------------------------------------------------- */

      const tutorReply =
        cleanTutorOutput(
          response.output_text
        );


      if (!tutorReply) {

        console.error(
          "AI returned no tutor text."
        );

        return res
          .status(502)
          .json({
            error:
              "The tutor could not create a response."
          });

      }


      /* ---------------------------------------------------
         SEND RESPONSE
         --------------------------------------------------- */

      return res.json({

        success: true,

        reply:
          tutorReply

      });


    } catch (error) {

      console.error(
        "Tutor API error:",
        error
      );


      return res
        .status(500)
        .json({

          error:
            "The AI tutor is temporarily unavailable."

        });

    }

  }
);


/* =========================================================
   UNKNOWN API ROUTES
   ========================================================= */

app.use(
  "/api",
  (req, res) => {

    res
      .status(404)
      .json({
        error:
          "API route not found."
      });

  }
);


/* =========================================================
   START SERVER
   ========================================================= */

app.listen(
  PORT,
  () => {

    console.log(
      `TSIA2 AI Tutor backend running on port ${PORT}`
    );

  }
);
