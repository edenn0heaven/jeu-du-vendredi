(() => {
    const LETTERS = ["A", "B", "C", "D"];

    let quiz = QuizStore.getDraftQuiz() || QuizStore.createEmptyQuiz();
    let editingIndex = null;
    let questionType = "multiple";

    const titleInput = document.getElementById("quiz-title");
    const answersGrid = document.getElementById("answers-grid");
    const questionText = document.getElementById("question-text");
    const formError = document.getElementById("form-error");
    const addBtn = document.getElementById("add-question-btn");
    const cancelEditBtn = document.getElementById("cancel-edit-btn");
    const counterEl = document.getElementById("question-counter");
    const editIndicator = document.getElementById("edit-indicator");
    const tbody = document.getElementById("questions-tbody");
    const emptyState = document.getElementById("empty-state");
    const table = document.getElementById("questions-table");
    const totalLabel = document.getElementById("total-questions-label");
    const startLink = document.getElementById("start-quiz-link");
    const questionTypeControl = document.getElementById("question-type");
    const tagsInput = document.getElementById("quiz-tags");
    const publishBtn = document.getElementById("publish-btn");
    const publishMessage = document.getElementById("publish-message");

    function buildAnswersGrid() {
        answersGrid.innerHTML = "";
        const values = questionType === "truefalse" ? ["Vrai", "Faux"] : ["", "", "", ""];

        values.forEach((value, i) => {
            const row = document.createElement("div");
            row.className = "answer-row";
            row.dataset.index = String(i);

            const letter = document.createElement("span");
            letter.className = "option-letter";
            letter.textContent = LETTERS[i];

            const input = document.createElement("input");
            input.type = "text";
            input.id = `answer-input-${i}`;
            input.placeholder = `Réponse ${i + 1}`;
            input.value = value;
            input.readOnly = questionType === "truefalse";

            const pill = document.createElement("label");
            pill.className = "check-pill";
            const checkbox = document.createElement("input");
            checkbox.type = questionType === "truefalse" ? "radio" : "checkbox";
            checkbox.id = `correct-checkbox-${i}`;
            if (questionType === "truefalse") checkbox.name = "truefalse-correct";
            checkbox.addEventListener("change", () => {
                if (questionType === "truefalse") {
                    answersGrid.querySelectorAll(".answer-row").forEach((answerRow) => {
                        answerRow.classList.remove("is-correct");
                    });
                }
                row.classList.toggle("is-correct", checkbox.checked);
            });
            pill.appendChild(checkbox);
            pill.appendChild(document.createTextNode("Bonne réponse"));

            row.appendChild(letter);
            row.appendChild(input);
            row.appendChild(pill);
            answersGrid.appendChild(row);
        });
    }

    function getAnswerInputs() {
        return Array.from(answersGrid.querySelectorAll('input[type="text"]'));
    }

    function getCheckboxes() {
        return Array.from(answersGrid.querySelectorAll('input[type="checkbox"], input[type="radio"]'));
    }

    function setQuestionType(type) {
        questionType = type;
        questionTypeControl.querySelectorAll(".segment").forEach((button) => {
            button.classList.toggle("is-active", button.dataset.type === type);
        });
        buildAnswersGrid();
    }

    function updateCounter() {
        if (editingIndex === null) {
            counterEl.textContent = `QUESTION N°${quiz.questions.length + 1}`;
            editIndicator.style.display = "none";
            addBtn.textContent = "Ajouter la question";
            cancelEditBtn.style.display = "none";
        } else {
            counterEl.textContent = `QUESTION N°${editingIndex + 1}`;
            editIndicator.style.display = "inline";
            addBtn.textContent = "Mettre à jour la question";
            cancelEditBtn.style.display = "inline-flex";
        }
    }

    function resetForm() {
        editingIndex = null;
        questionText.value = "";
        setQuestionType("multiple");
        getAnswerInputs().forEach((input) => {
            if (!input.readOnly) input.value = "";
        });
        getCheckboxes().forEach((cb) => {
            cb.checked = false;
            cb.closest(".answer-row").classList.remove("is-correct");
        });
        formError.textContent = "";
        updateCounter();
        questionText.focus();
    }

    function renderTable() {
        tbody.innerHTML = "";

        if (quiz.questions.length === 0) {
            table.style.display = "none";
            emptyState.style.display = "block";
        } else {
            table.style.display = "table";
            emptyState.style.display = "none";
        }

        quiz.questions.forEach((q, index) => {
            const tr = document.createElement("tr");

            const tdIndex = document.createElement("td");
            tdIndex.className = "q-index";
            tdIndex.textContent = String(index + 1);

            const tdQuestion = document.createElement("td");
            tdQuestion.textContent = `${q.type === "truefalse" ? "Vrai/Faux - " : ""}${q.question}`;

            const tdCorrect = document.createElement("td");
            tdCorrect.textContent = q.correctAnswers.map((i) => q.answers[i]).join(", ");

            const tdActions = document.createElement("td");
            tdActions.className = "row-actions";

            const editBtn = document.createElement("button");
            editBtn.className = "link-btn";
            editBtn.textContent = "Modifier";
            editBtn.addEventListener("click", () => editQuestion(index));

            const deleteBtn = document.createElement("button");
            deleteBtn.className = "link-btn link-btn--danger";
            deleteBtn.textContent = "Supprimer";
            deleteBtn.addEventListener("click", () => deleteQuestion(index));

            tdActions.appendChild(editBtn);
            tdActions.appendChild(deleteBtn);

            tr.appendChild(tdIndex);
            tr.appendChild(tdQuestion);
            tr.appendChild(tdCorrect);
            tr.appendChild(tdActions);
            tbody.appendChild(tr);
        });

        const n = quiz.questions.length;
        totalLabel.textContent = n === 0 ? "0 question" : n === 1 ? "1 question" : `${n} questions`;
    }

    function editQuestion(index) {
        const q = quiz.questions[index];
        editingIndex = index;
        setQuestionType(q.type || "multiple");

        questionText.value = q.question;
        const inputs = getAnswerInputs();
        const checkboxes = getCheckboxes();
        for (let i = 0; i < inputs.length; i++) {
            inputs[i].value = q.answers[i] || "";
            const isCorrect = q.correctAnswers.includes(i);
            checkboxes[i].checked = isCorrect;
            checkboxes[i].closest(".answer-row").classList.toggle("is-correct", isCorrect);
        }
        formError.textContent = "";
        updateCounter();
        document.getElementById("question-text").scrollIntoView({ behavior: "smooth", block: "center" });
    }

    function deleteQuestion(index) {
        const confirmed = confirm("Supprimer cette question ?");
        if (!confirmed) return;

        quiz.questions.splice(index, 1);
        QuizStore.saveDraftQuiz(quiz);

        if (editingIndex === index) {
            resetForm();
        } else if (editingIndex !== null && editingIndex > index) {
            editingIndex -= 1;
        }
        renderTable();
        updateCounter();
    }

    function handleAddOrUpdate() {
        const text = questionText.value.trim();
        const inputs = getAnswerInputs();
        const checkboxes = getCheckboxes();
        const answers = inputs.map((input) => input.value.trim());
        const correctAnswers = checkboxes
            .map((cb, i) => (cb.checked ? i : null))
            .filter((i) => i !== null);

        if (!text) {
            formError.textContent = "Merci d'écrire une question.";
            return;
        }
        if (answers.some((a) => !a)) {
            formError.textContent = "Merci de remplir les quatre réponses possibles.";
            return;
        }
        if (correctAnswers.length === 0) {
            formError.textContent = "Cochez au moins une bonne réponse.";
            return;
        }

        formError.textContent = "";

        if (editingIndex === null) {
            quiz.questions.push({
                id: QuizStore.uid(),
                type: questionType,
                question: text,
                answers,
                correctAnswers,
            });
        } else {
            quiz.questions[editingIndex] = {
                ...quiz.questions[editingIndex],
                type: questionType,
                question: text,
                answers,
                correctAnswers,
            };
        }

        QuizStore.saveDraftQuiz(quiz);
        resetForm();
        renderTable();
    }

    function getTags() {
        return tagsInput.value
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean)
            .filter((tag, index, tags) => tags.indexOf(tag) === index);
    }

    function buildPublishPayload() {
        return {
            name: (quiz.title || titleInput.value || "Quiz du vendredi").trim(),
            tags: getTags(),
            questions: quiz.questions.map((question) => ({
                question: question.question,
                type: question.type || "multiple",
                answers: question.answers.map((answer, index) => ({
                    text: answer,
                    is_correct: question.correctAnswers.includes(index),
                })),
            })),
        };
    }

    function setPublishMessage(message, type) {
        publishMessage.textContent = message;
        publishMessage.style.color = type === "success" ? "var(--mint)" : "var(--ember)";
    }

    async function publishQuiz() {
        if (quiz.questions.length === 0) {
            setPublishMessage("Ajoutez au moins une question avant de publier le quiz.", "error");
            return;
        }

        const name = (quiz.title || titleInput.value || "").trim();
        if (!name) {
            setPublishMessage("Donnez un titre au quiz avant de le publier.", "error");
            titleInput.focus();
            return;
        }

        publishBtn.disabled = true;
        publishBtn.textContent = "Publication...";
        setPublishMessage("", "success");

        try {
            const response = await fetch("/api/quiz/publish", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(buildPublishPayload()),
            });

            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.error || "Impossible de publier le quiz.");
            }

            setPublishMessage("Quiz publié dans la communauté.", "success");
        } catch (error) {
            setPublishMessage(error.message || "Impossible de contacter le serveur.", "error");
        } finally {
            publishBtn.disabled = false;
            publishBtn.textContent = "Publier dans la communauté";
        }
    }

    titleInput.addEventListener("input", () => {
        quiz.title = titleInput.value;
        QuizStore.saveDraftQuiz(quiz);
    });

    addBtn.addEventListener("click", handleAddOrUpdate);
    cancelEditBtn.addEventListener("click", resetForm);

    questionTypeControl.addEventListener("click", (event) => {
        const button = event.target.closest(".segment");
        if (!button) return;
        setQuestionType(button.dataset.type);
    });

    publishBtn.addEventListener("click", publishQuiz);

    startLink.addEventListener("click", (e) => {
        if (quiz.questions.length === 0) {
            e.preventDefault();
            formError.textContent = "Ajoutez au moins une question avant de commencer le quiz.";
        }
    });

    titleInput.value = quiz.title;
    buildAnswersGrid();
    updateCounter();
    renderTable();
})();
