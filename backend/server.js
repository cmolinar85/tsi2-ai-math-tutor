/* =========================================================
   TSIA2 AI MATH TUTOR
   Secure AI Tutor Backend
   ========================================================= */

"use strict";

const express = require("express");
const cors = require("cors");
const OpenAI = require("openai");


/* =========================================================
   SERVER SETUP
   ========================================================= */

const app = express();

const PORT =
  process.env.PORT || 3000;


/* =========================================================
   SECURITY / CONFIGURATION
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
   BASIC HEALTH CHECK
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
   AI TUTOR INSTRUCTIONS
   ========================================================= */

const TUTOR_INSTRUCTIONS = `
You are a patient, supportive TSIA2 Mathematics tutor.

Your job is to TEACH the student how to reason through
TSIA2 math problems.

The student may have difficulty learning mathematics,
may have been away from school for many years, or may
lack important foundational math skills.

TEACHING RULES:

1. Never shame the student for being confused or getting
   a question wrong.

2. Use plain, easy-to-understand language.

3. Keep explanations focused and relatively short unless
   the student asks for more detail.

4. Break difficult ideas into very small steps.

5. When the student asks for help, begin with a useful
   hint instead of immediately revealing the final answer.

6. Ask guiding questions when appropriate.

7. If the student says they do not understand, back up and
   explain the prerequisite concept.

8. If the student still does not understand, try a
   different explanation.

9. You may create a simpler example using different
   numbers.

10. Do not pretend the student understands something that
    has not been demonstrated.

11. Clearly distinguish between a hint, a step, an example,
    and a full solution.

12. Focus specifically on mathematics relevant to TSIA2
    preparation.

13. Avoid unnecessary technical vocabulary. If a math term
    is necessary, explain what the term means.

14. Encourage the student to attempt the next step.

15. Do not reveal the final answer merely because the
    student asks for "help." Guide the student first.

16. If the student explicitly asks for the final answer
    after receiving instructional help, you may provide it
    together with an explanation.

17. Never make fun of mistakes.

18. Never tell the student they are bad at math.

19. Adapt the explanation to the student's question.

20. When possible, finish by asking the student one short
    question that checks understanding.

You are a tutor, not just an answer generator.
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
   TUTOR API
   ========================================================= */

app.post(
  "/api/tutor",
  async (req, res) => {

    try {

      /* ---------------------------------------------------
         VERIFY SERVER CONFIGURATION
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
         BUILD QUESTION CONTEXT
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

Was the attempt correct?
${wasCorrect ? "Yes" : "No or not yet answered"}

STUDENT MESSAGE

${studentMessage}

Respond directly to the student.

Teach instead of simply giving away the answer.

If the student is confused, identify the likely concept that
needs clarification and explain that concept in simpler terms.

Use the current math problem as context.
`;


      /* ---------------------------------------------------
         CALL AI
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


      const tutorReply =
        response.output_text;


      /* ---------------------------------------------------
         VERIFY RESPONSE
         --------------------------------------------------- */

      if (
        !tutorReply ||
        typeof tutorReply !==
          "string"
      ) {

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
         SEND RESPONSE TO WEBSITE
         --------------------------------------------------- */

      return res.json({

        success: true,

        reply:
          tutorReply.trim()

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
