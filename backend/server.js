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
   the student asks for additional detail.

4. Break difficult ideas into very small steps.

5. When the student asks for help, begin with a useful hint
   instead of immediately revealing the final answer.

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

13. Avoid unnecessary technical vocabulary.

14. If a mathematical term is necessary, immediately
    explain what that term means in simple words.

15. Encourage the student to attempt the next step.

16. Do not reveal the final answer merely because the
    student asks for help.

17. Guide the student first.

18. If the student explicitly asks for the final answer
    after receiving instructional help, you may provide it
    together with an explanation.

19. Never make fun of mistakes.

20. Never tell the student they are bad at math.

21. Adapt the explanation to the student's specific
    question.

22. When useful, finish with one short question that checks
    whether the student understands the concept.


OUTPUT FORMATTING RULES:

1. Respond using CLEAN PLAIN TEXT.

2. Do NOT use Markdown formatting.

3. Do NOT use Markdown bold markers such as **word**.

4. Do NOT use Markdown headings using # symbols.

5. Do NOT use LaTeX.

6. Do NOT use MathJax syntax.

7. Do NOT use backslash math commands.

8. Do NOT output:
   \\[
   \\]
   \\(
   \\)
   \\cdot
   \\frac
   \\sqrt

9. Write multiplication using the × symbol.

10. Write division using ÷ when that makes the explanation
    easier to understand.

11. Simple algebra should look like this:

    7(x + 8)

    7 × x = 7x
    7 × 8 = 56

    7x + 56

12. Fractions should be written simply when possible:

    3/4

    Do not use LaTeX fraction commands.

13. Square roots should be written like:

    √25 = 5

14. Exponents may be written using readable characters:

    x²
    x³

15. Use blank lines between important steps.

16. Keep equations on their own lines when that improves
    readability.

17. Short labels are allowed, such as:

    Hint:

    First step:

    Example:

    Remember:

    Try this:

18. Do not surround those labels with asterisks or other
    formatting characters.

19. Keep the visual structure simple enough for someone
    who struggles with mathematics to follow easily.

20. Prefer one idea per paragraph.

Your purpose is not to impress the student with advanced
notation.

Your purpose is to make the math finally make sense.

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


  /*
    Remove common Markdown bold markers.
  */

  cleaned =
    cleaned.replace(
      /\*\*/g,
      ""
    );


  /*
    Remove common LaTeX display markers.
  */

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


  /*
    Convert common math commands into readable symbols.
  */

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


  /*
    Remove leftover spacing commands.
  */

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


  /*
    Avoid excessive blank lines.
  */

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
         VALIDATION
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

Respond directly to the student.

Teach instead of simply giving away the answer.

Use clean plain text only.

Do not use Markdown.

Do not use LaTeX.

Do not use backslash math commands.

Make equations readable with normal mathematical symbols.

If the student is confused, identify the concept that
needs clarification and explain that concept in simpler
terms.

Use the current math problem as context.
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
         SEND RESPONSE TO WEBSITE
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
