
// ======================================
// TECHLEARN TANZANIA
// MAIN JAVASCRIPT
// ======================================

document.addEventListener("DOMContentLoaded", function () {

    // ======================================
    // 1. MOBILE NAVIGATION
    // ======================================

    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");

    if (menuToggle && navLinks) {

        menuToggle.addEventListener("click", function () {
            navLinks.classList.toggle("active");
        });

        navLinks.querySelectorAll("a").forEach(function (link) {
            link.addEventListener("click", function () {
                navLinks.classList.remove("active");
            });
        });
    }


    // ======================================
    // 2. COURSE SEARCH
    // ======================================

    const searchInput = document.getElementById("search");
    const courseCards = document.querySelectorAll(".card");
    const noResults = document.getElementById("noResults");

    if (searchInput) {

        searchInput.addEventListener("input", function () {

            const searchText = searchInput.value.toLowerCase().trim();

            let visibleCourses = 0;

            courseCards.forEach(function (card) {

                const courseName = card.innerText.toLowerCase();

                const matches = courseName.includes(searchText);

                card.hidden = !matches;

                if (matches) {
                    visibleCourses++;
                }

            });

            if (noResults) {
                noResults.hidden = visibleCourses !== 0;
            }

        });

    }


    // ======================================
    // 3. HTML QUIZ QUESTIONS
    // ======================================

    const questions = [

        {
            question: "What does HTML stand for?",
            options: [
                "Hyper Text Markup Language",
                "High Text Machine Language",
                "Hyper Tool Multi Language",
                "Home Text Markup Language"
            ],
            answer: 0
        },

        {
            question: "Which tag creates a heading?",
            options: ["<p>", "<h1>", "<img>", "<br>"],
            answer: 1
        },

        {
            question: "Which tag creates a paragraph?",
            options: ["<h1>", "<body>", "<p>", "<title>"],
            answer: 2
        },

        {
            question: "Which tag creates a hyperlink?",
            options: ["<a>", "<linker>", "<href>", "<url>"],
            answer: 0
        },

        {
            question: "Which tag displays an image?",
            options: ["<picture>", "<image>", "<img>", "<src>"],
            answer: 2
        }

    ];


    let currentQuestion = 0;
    let score = 0;
    let answered = false;


    // QUIZ ELEMENTS

    const questionElement = document.getElementById("question");
    const optionsElement = document.getElementById("options");
    const questionNumber = document.getElementById("questionNumber");
    const feedbackElement = document.getElementById("feedback");
    const nextButton = document.getElementById("nextBtn");
    const resultElement = document.getElementById("result");
    const finalScore = document.getElementById("finalScore");
    const messageElement = document.getElementById("message");
    const restartButton = document.getElementById("restartBtn");


    // ======================================
    // 4. DISPLAY QUESTION
    // ======================================

    function showQuestion() {

        if (!questionElement || !optionsElement) return;

        answered = false;

        const q = questions[currentQuestion];

        questionNumber.textContent =
            "Question " + (currentQuestion + 1) +
            " of " + questions.length;

        questionElement.textContent = q.question;

        optionsElement.innerHTML = "";

        feedbackElement.textContent = "";

        nextButton.disabled = true;

        q.options.forEach(function (option, index) {

            const button = document.createElement("button");

            button.textContent = option;

            button.className = "option";

            button.addEventListener("click", function () {
                checkAnswer(index, button);
            });

            optionsElement.appendChild(button);

        });

    }


    // ======================================
    // 5. CHECK ANSWER
    // ======================================

    function checkAnswer(selected, selectedButton) {

        if (answered) return;

        answered = true;

        const correct = questions[currentQuestion].answer;

        const allOptions = optionsElement.querySelectorAll("button");

        allOptions.forEach(function (button, index) {

            button.disabled = true;

            if (index === correct) {

                button.style.background = "#198754";
                button.style.color = "white";

            }

        });


        if (selected === correct) {

            score++;

            feedbackElement.textContent = "Correct! Well done.";

        } else {

            selectedButton.style.background = "#dc3545";
            selectedButton.style.color = "white";

            feedbackElement.textContent =
                "Incorrect. Try again next time.";

        }

        nextButton.disabled = false;

    }


    // ======================================
    // 6. NEXT QUESTION
    // ======================================

    function nextQuestion() {

        if (!answered) return;

        currentQuestion++;

        if (currentQuestion < questions.length) {

            showQuestion();

        } else {

            showResult();

        }

    }


    // ======================================
    // 7. SHOW FINAL RESULT
    // ======================================

    function showResult() {

        questionElement.style.display = "none";
        optionsElement.style.display = "none";
        questionNumber.style.display = "none";
        feedbackElement.style.display = "none";
        nextButton.style.display = "none";

        resultElement.style.display = "block";

        finalScore.textContent =
            score + " / " + questions.length;


        if (score === questions.length) {

            messageElement.textContent =
                "Excellent! Perfect score!";

        } else if (score >= 3) {

            messageElement.textContent =
                "Good work! Keep learning.";

        } else {

            messageElement.textContent =
                "Keep practicing. You can improve!";

        }

    }


    // ======================================
    // 8. RESTART QUIZ
    // ======================================

    function restartQuiz() {

        currentQuestion = 0;
        score = 0;
        answered = false;

        questionElement.style.display = "block";
        optionsElement.style.display = "block";
        questionNumber.style.display = "block";
        feedbackElement.style.display = "block";
        nextButton.style.display = "inline-block";

        resultElement.style.display = "none";

        showQuestion();

    }


    // ======================================
    // 9. CONNECT QUIZ BUTTONS
    // ======================================

    if (questionElement && optionsElement && nextButton) {

        nextButton.addEventListener("click", nextQuestion);

        showQuestion();

    }


    if (restartButton) {

        restartButton.addEventListener("click", restartQuiz);

    }


    // Support older quiz.html inline onclick buttons
    window.nextQuestion = nextQuestion;
    window.restartQuiz = restartQuiz;

});
