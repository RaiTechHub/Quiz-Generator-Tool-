// Global variables
let currentQuiz = {
    title: "My Quiz",
    questions: []
};
let currentQuestionIndex = 0;
let userScore = 0;
let userAnswers = [];
let timerInterval = null;

// DOM Elements
const createSection = document.getElementById('createSection');
const playSection = document.getElementById('playSection');
const createModeBtn = document.getElementById('createModeBtn');
const playModeBtn = document.getElementById('playModeBtn');
const questionsContainer = document.getElementById('questionsContainer');
const optionsContainer = document.getElementById('optionsContainer');
const correctAnswerSelect = document.getElementById('correctAnswer');
const importFile = document.getElementById('importFile');
const quizContainer = document.getElementById('quizContainer');
const resultsContainer = document.getElementById('resultsContainer');
const themeToggle = document.getElementById('themeToggle');

// Initialize the application
function init() {
    loadQuiz();
    setupEventListeners();
    updateQuestionsList();
}

// Set up event listeners
function setupEventListeners() {
    // Mode toggling
    createModeBtn.addEventListener('click', () => switchMode('create'));
    playModeBtn.addEventListener('click', () => switchMode('play'));

    // Quiz creation
    document.getElementById('addOptionBtn').addEventListener('click', addOptionField);
    document.getElementById('addQuestionBtn').addEventListener('click', addQuestion);
    document.getElementById('saveQuizBtn').addEventListener('click', saveQuiz);
    document.getElementById('clearQuizBtn').addEventListener('click', clearQuiz);
    document.getElementById('importBtn').addEventListener('click', () => importFile.click());
    importFile.addEventListener('change', importQuiz);
    document.getElementById('exportBtn').addEventListener('click', exportQuiz);

    // Quiz playing
    document.getElementById('enableTimer').addEventListener('change', (e) => {
        document.getElementById('timerConfig').style.display = e.target.checked ? 'flex' : 'none';
    });
    document.getElementById('startQuizBtn').addEventListener('click', startQuiz);
    document.getElementById('nextQuestionBtn').addEventListener('click', showNextQuestion);
    document.getElementById('endQuizBtn').addEventListener('click', endQuiz);
    document.getElementById('restartQuizBtn').addEventListener('click', restartQuiz);
    document.getElementById('backToCreateBtn').addEventListener('click', () => switchMode('create'));

    // Option removal (delegated event handling)
    optionsContainer.addEventListener('click', (e) => {
        if (e.target.classList.contains('remove-option') && optionsContainer.children.length > 2) {
            e.target.parentElement.remove();
            updateCorrectAnswerOptions();
        }
    });

    optionsContainer.addEventListener('input', updateCorrectAnswerOptions);

    // Theme toggling
    themeToggle.addEventListener('click', toggleTheme);
}

// Switch between create and play modes
function switchMode(mode) {
    if (mode === 'create') {
        createSection.classList.remove('hidden');
        playSection.classList.add('hidden');
        createModeBtn.classList.add('btn-primary');
        createModeBtn.classList.remove('btn-secondary');
        playModeBtn.classList.remove('btn-primary');
        playModeBtn.classList.add('btn-secondary');
    } else {
        if (currentQuiz.questions.length === 0) {
            alert('Please create at least one question before playing.');
            return;
        }

        createSection.classList.add('hidden');
        playSection.classList.remove('hidden');
        playModeBtn.classList.add('btn-primary');
        playModeBtn.classList.remove('btn-secondary');
        createModeBtn.classList.remove('btn-primary');
        createModeBtn.classList.add('btn-secondary');

        // Reset play section
        quizContainer.classList.add('hidden');
        resultsContainer.classList.add('hidden');
        document.getElementById('startQuizBtn').classList.remove('hidden');
    }
}

// Add a new option field
function addOptionField() {
    const optionCount = optionsContainer.children.length;
    const optionInput = document.createElement('div');
    optionInput.className = 'option-input';
    optionInput.innerHTML = `
        <input type="text" placeholder="Option ${optionCount + 1}">
        <button class="btn-danger remove-option">×</button>
    `;
    optionsContainer.appendChild(optionInput);
    updateCorrectAnswerOptions();
}

// Update the correct answer dropdown
function updateCorrectAnswerOptions() {
    // Clear existing options
    correctAnswerSelect.innerHTML = '';

    // Add new options based on current option fields
    Array.from(optionsContainer.children).forEach((optionInput, index) => {
        const optionValue = optionInput.querySelector('input').value || `Option ${index + 1}`;
        const option = document.createElement('option');
        option.value = index;
        option.textContent = optionValue;
        correctAnswerSelect.appendChild(option);
    });
}

// Add a new question to the quiz
function addQuestion() {
    const questionText = document.getElementById('questionText').value.trim();
    if (!questionText) {
        alert('Please enter a question.');
        return;
    }

    const optionInputs = optionsContainer.querySelectorAll('input');
    const options = [];
    optionInputs.forEach(input => {
        const optionText = input.value.trim();
        if (optionText) options.push(optionText);
    });

    if (options.length < 2) {
        alert('Please add at least two options.');
        return;
    }

    const correctAnswer = parseInt(correctAnswerSelect.value);

    currentQuiz.questions.push({
        question: questionText,
        options: options,
        answer: correctAnswer
    });

    // Clear the form
    document.getElementById('questionText').value = '';
    optionInputs.forEach(input => input.value = '');

    // Reset to two options
    while (optionsContainer.children.length > 2) {
        optionsContainer.lastChild.remove();
    }

    updateCorrectAnswerOptions();
    updateQuestionsList();
}

// Update the questions list display
function updateQuestionsList() {
    questionsContainer.innerHTML = '';

    if (currentQuiz.questions.length === 0) {
        questionsContainer.innerHTML = '<p>No questions added yet.</p>';
        return;
    }

    currentQuiz.questions.forEach((q, index) => {
        const questionItem = document.createElement('div');
        questionItem.className = 'question-item';
        questionItem.innerHTML = `
            <h4>${index + 1}. ${q.question}</h4>
            <ul class="question-options">
                ${q.options.map((option, optIndex) => `
                    <li${optIndex === q.answer ? ' class="correct-answer"' : ''}>${option}</li>
                `).join('')}
            </ul>
            <button class="btn-danger remove-question" data-index="${index}">Remove</button>
        `;
        questionsContainer.appendChild(questionItem);
    });

    // Add event listeners for remove buttons
    document.querySelectorAll('.remove-question').forEach(button => {
        button.addEventListener('click', (e) => {
            if (confirm('Are you sure you want to remove this question?')) {
                const index = parseInt(e.target.dataset.index);
                currentQuiz.questions.splice(index, 1);
                updateQuestionsList();
            }
        });
    });
}

// Save quiz to localStorage
function saveQuiz() {
    if (currentQuiz.questions.length === 0) {
        alert('Please add at least one question before saving.');
        return;
    }

    localStorage.setItem('quizData', JSON.stringify(currentQuiz));
    alert('Quiz saved successfully!');
}

// Load quiz from localStorage
function loadQuiz() {
    const savedQuiz = localStorage.getItem('quizData');
    if (savedQuiz) {
        try {
            currentQuiz = JSON.parse(savedQuiz);
        } catch (e) {
            console.error('Error parsing saved quiz:', e);
        }
    }
}

// Clear the current quiz
function clearQuiz() {
    if (confirm('Are you sure you want to clear the quiz? This cannot be undone.')) {
        currentQuiz.questions = [];
        updateQuestionsList();
        localStorage.removeItem('quizData');
    }
}

// Export quiz as JSON
function exportQuiz() {
    if (currentQuiz.questions.length === 0) {
        alert('No quiz to export.');
        return;
    }

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(currentQuiz, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "quiz.json");
    document.body.appendChild(downloadAnchorNode); // required for firefox
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
}

// Import quiz from JSON file
function importQuiz(event) {
    const file = event.target.files[0];
    if (!file) {
        return;
    }

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const importedQuiz = JSON.parse(e.target.result);
            if (!importedQuiz.questions || !Array.isArray(importedQuiz.questions)) {
                throw new Error('Invalid quiz format');
            }

            currentQuiz = importedQuiz;
            updateQuestionsList();
            alert('Quiz imported successfully!');
        } catch (err) {
            alert('Error importing quiz: Invalid JSON format.');
            console.error(err);
        }
    };
    reader.readAsText(file);

    // Reset file input so the same file can be loaded again
    importFile.value = '';
}

// Start the quiz
function startQuiz() {
    const shuffleQuestions = document.getElementById('shuffleQuestions').checked;
    const shuffleOptions = document.getElementById('shuffleOptions').checked;
    const enableTimer = document.getElementById('enableTimer').checked;

    // Reset quiz state
    currentQuestionIndex = 0;
    userScore = 0;
    userAnswers = [];

    // Create a copy of questions to avoid modifying the original
    let questions = [...currentQuiz.questions];

    // Shuffle questions if needed
    if (shuffleQuestions) {
        questions = shuffleArray(questions);
    }

    // Shuffle options if needed
    if (shuffleOptions) {
        questions.forEach(q => {
            const originalAnswer = q.options[q.answer];
            const shuffledOptions = shuffleArray([...q.options]);
            q.answer = shuffledOptions.indexOf(originalAnswer);
            q.options = shuffledOptions;
        });
    }

    // Store the modified questions for the quiz session
    window.quizSessionQuestions = questions;

    // Hide start button and show quiz container
    document.getElementById('startQuizBtn').classList.add('hidden');
    quizContainer.classList.remove('hidden');

    // Show first question
    showQuestion(0);

    // Setup timer if enabled
    if (enableTimer) {
        document.getElementById('timer').classList.remove('hidden');
        startTimer();
    }
}

// Show a specific question
function showQuestion(index) {
    const question = window.quizSessionQuestions[index];

    // Update progress
    document.getElementById('progressText').textContent = `Question ${index + 1} of ${window.quizSessionQuestions.length}`;
    document.getElementById('scoreText').textContent = `Score: ${userScore}/${index}`;
    document.getElementById('progressFill').style.width = `${((index) / window.quizSessionQuestions.length) * 100}%`;

    // Display question
    document.getElementById('currentQuestion').textContent = question.question;

    // Display options
    const optionsList = document.getElementById('optionsList');
    optionsList.innerHTML = '';

    question.options.forEach((option, optIndex) => {
        const optionElement = document.createElement('div');
        optionElement.className = 'option';
        optionElement.textContent = option;
        optionElement.dataset.index = optIndex;
        optionElement.addEventListener('click', () => selectAnswer(optIndex));
        optionsList.appendChild(optionElement);
    });

    // Reset UI state
    document.getElementById('nextQuestionBtn').disabled = true;
    document.getElementById('feedback').className = 'feedback';
    document.getElementById('feedback').style.display = 'none';

    // Reset timer if enabled
    if (document.getElementById('enableTimer').checked) {
        resetTimer();
    }
}

// Handle answer selection
function selectAnswer(selectedIndex) {
    // Prevent multiple selections
    if (document.querySelector('.option.selected')) return;

    const question = window.quizSessionQuestions[currentQuestionIndex];
    const options = document.querySelectorAll('.option');

    // Mark selected option
    options[selectedIndex].classList.add('selected');

    // Check if answer is correct
    const isCorrect = selectedIndex === question.answer;

    // Display feedback
    const feedback = document.getElementById('feedback');
    feedback.textContent = isCorrect ? '✅ Correct!' : '❌ Incorrect!';
    feedback.className = `feedback ${isCorrect ? 'correct' : 'incorrect'}`;
    feedback.style.display = 'block';

    // Highlight correct answer
    options[question.answer].classList.add('correct');
    if (!isCorrect) {
        options[selectedIndex].classList.add('incorrect');
    }

    // Update score
    if (isCorrect) {
        userScore++;
    }

    // Record user's answer
    userAnswers.push({
        question: question.question,
        userAnswer: selectedIndex,
        correctAnswer: question.answer,
        options: question.options,
        isCorrect: isCorrect
    });

    // Enable next question button
    document.getElementById('nextQuestionBtn').disabled = false;

    // Stop timer if enabled
    if (document.getElementById('enableTimer').checked) {
        clearInterval(timerInterval);
    }
}

// Show next question or results
function showNextQuestion() {
    currentQuestionIndex++;

    if (currentQuestionIndex < window.quizSessionQuestions.length) {
        showQuestion(currentQuestionIndex);
    } else {
        showResults();
    }
}

// Display quiz results
function showResults() {
    quizContainer.classList.add('hidden');
    resultsContainer.classList.remove('hidden');

    // Calculate score percentage
    const percentage = (userScore / window.quizSessionQuestions.length) * 100;

    // Display score
    document.getElementById('scoreContainer').innerHTML = `
        <h3>Your Score: ${userScore}/${window.quizSessionQuestions.length} (${percentage.toFixed(1)}%)</h3>
        <div class="progress-bar">
            <div class="progress-fill" style="width: ${percentage}%"></div>
        </div>
    `;

    // Display summary
    const resultsSummary = document.getElementById('resultsSummary');
    resultsSummary.innerHTML = '';

    userAnswers.forEach((answer, index) => {
        const resultItem = document.createElement('div');
        resultItem.className = `result-item ${answer.isCorrect ? 'result-correct' : 'result-incorrect'}`;
        resultItem.innerHTML = `
            <div class="result-question">${index + 1}. ${answer.question}</div>
            <div class="result-answer">Your answer: ${answer.options[answer.userAnswer]} ${answer.isCorrect ? '✅' : '❌'}</div>
            ${!answer.isCorrect ? `<div class="result-answer">Correct answer: ${answer.options[answer.correctAnswer]}</div>` : ''}
        `;
        resultsSummary.appendChild(resultItem);
    });
}

// End quiz early
function endQuiz() {
    if (confirm('Are you sure you want to end the quiz? Your progress will be lost.')) {
        showResults();
    }
}

// Restart the quiz
function restartQuiz() {
    resultsContainer.classList.add('hidden');
    document.getElementById('startQuizBtn').classList.remove('hidden');
}

// Timer functions
function startTimer() {
    resetTimer();
    timerInterval = setInterval(updateTimer, 1000);
}

function resetTimer() {
    const timerDuration = document.getElementById('timerDuration').value;
    document.getElementById('timer').textContent = timerDuration;
    if (timerInterval) clearInterval(timerInterval);
}

function updateTimer() {
    const timerElement = document.getElementById('timer');
    let timeLeft = parseInt(timerElement.textContent);

    if (timeLeft <= 0) {
        clearInterval(timerInterval);
        handleTimeout();
    } else {
        timerElement.textContent = timeLeft - 1;
    }
}

function handleTimeout() {
    if (document.querySelector('.option.selected')) return;

    const question = window.quizSessionQuestions[currentQuestionIndex];
    const options = document.querySelectorAll('.option');

    const feedback = document.getElementById('feedback');
    feedback.textContent = '❌ Time\'s up!';
    feedback.className = 'feedback incorrect';
    feedback.style.display = 'block';

    options[question.answer].classList.add('correct');

    userAnswers.push({
        question: question.question,
        userAnswer: null,
        correctAnswer: question.answer,
        options: question.options,
        isCorrect: false
    });

    document.getElementById('nextQuestionBtn').disabled = false;
}

// Utility function to shuffle arrays
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// Toggle dark/light mode
function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    themeToggle.textContent = document.body.classList.contains('dark-mode') ? '☀️' : '🌙';
}

// Initialize the app when the DOM is loaded
document.addEventListener('DOMContentLoaded', init);