let questions = [];
let currentIndex = 0;
let correctCount = 0;
let wrongCount = 0;
let answers = [];
let answerSubmitted = false;

fetch('./SA_Frontend_25P.json')
    .then(res => res.json())
    .then(data => {
        // Загружаем все вопросы из всех уровней и тем
        Object.values(data.levels).forEach(level => {
            level.themes.forEach(theme => {
                theme.questions.forEach(q => {
                    questions.push(q);
                });
            });
        });

        if (questions.length > 0) {
            renderQuestion();
        } else {
            document.getElementById('content').innerHTML = '<p class="loading">❌ Вопросы не найдены</p>';
        }
    })
    .catch(err => {
        document.getElementById('content').innerHTML = '<p class="loading">❌ Ошибка загрузки: ' + err.message + '</p>';
    });

function renderQuestion() {
    const q = questions[currentIndex];
    const progress = ((currentIndex) / questions.length) * 100;
    answerSubmitted = false;

    document.getElementById('content').innerHTML = `
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${progress}%"></div>
            </div>

            <div class="question-number">Вопрос ${currentIndex + 1} из ${questions.length}</div>
            <div class="question-text">${q.question}</div>

            <div class="options" id="options">
                ${[1, 2, 3, 4].map(i => `
                    <div class="option">
                        <label>
                            <input type="radio" name="answer" value="${i}" onchange="checkAnswer()">
                            <span>${q['var_' + i]}</span>
                        </label>
                    </div>
                `).join('')}
            </div>

            <div id="feedback"></div>

            <button class="btn btn-primary" id="nextBtn" onclick="nextQuestion()" disabled>
                ${currentIndex < questions.length - 1 ? 'Следующий вопрос →' : 'Завершить тест'}
            </button>
        `;
}

function checkAnswer() {
    if (answerSubmitted) return;

    const selected = document.querySelector('input[name="answer"]:checked');
    if (!selected) return;

    answerSubmitted = true;
    const answer = Number(selected.value);
    const correct = questions[currentIndex].correct_position;
    const isCorrect = answer === correct;

    // Отключаем все радиокнопки
    document.querySelectorAll('input[name="answer"]').forEach(input => {
        input.disabled = true;
        input.parentElement.classList.add('disabled');
    });

    // Подсвечиваем выбранный ответ и правильный ответ
    document.querySelectorAll('.option label').forEach((label, index) => {
        const optionNumber = index + 1;

        if (optionNumber === answer) {
            // Выбранный ответ
            if (isCorrect) {
                label.classList.add('correct');
                label.innerHTML += '<span class="answer-indicator correct">✓ Верно</span>';
            } else {
                label.classList.add('wrong');
                label.innerHTML += '<span class="answer-indicator wrong">✗ Неверно</span>';
            }
        }

        if (optionNumber === correct && !isCorrect) {
            // Показываем правильный ответ, если пользователь ошибся
            label.classList.add('correct');
            label.innerHTML += '<span class="answer-indicator correct">✓ Правильный ответ</span>';
        }
    });

    // Показываем сообщение с результатом
    const feedback = document.getElementById('feedback');
    const q = questions[currentIndex];

    if (isCorrect) {
        feedback.innerHTML = `
                <div class="feedback-message correct">
                    <strong>✓ Правильно!</strong><br>
                    Ваш ответ: ${q['var_' + answer]}
                </div>
            `;
        correctCount++;
    } else {
        feedback.innerHTML = `
                <div class="feedback-message wrong">
                    <strong>✗ Неправильно</strong><br>
                    Ваш ответ: ${q['var_' + answer]}<br><br>
                    <strong>Правильный ответ:</strong> ${q['var_' + correct]}
                </div>
            `;
        wrongCount++;
    }

    // Сохраняем ответ
    answers.push({
        question: q.question,
        selected: answer,
        correct: correct,
        isCorrect: isCorrect
    });

    // Активируем кнопку "Следующий вопрос"
    document.getElementById('nextBtn').disabled = false;
}

function nextQuestion() {
    currentIndex++;

    if (currentIndex < questions.length) {
        renderQuestion();
    } else {
        renderResult();
    }
}

function renderResult() {
    const percentage = Math.round((correctCount / questions.length) * 100);

    let resultEmoji = '🎉';
    let resultText = 'Отлично!';

    if (percentage < 50) {
        resultEmoji = '📚';
        resultText = 'Есть над чем поработать';
    } else if (percentage < 70) {
        resultEmoji = '👍';
        resultText = 'Хороший результат!';
    } else if (percentage < 90) {
        resultEmoji = '🌟';
        resultText = 'Отличный результат!';
    }

    let html = `
            <div class="result-header">
                <div style="font-size: 64px; margin-bottom: 10px;">${resultEmoji}</div>
                <h2>${resultText}</h2>
                <div class="result-score">${correctCount} / ${questions.length}</div>
                <div class="result-percentage">${percentage}% правильных ответов</div>
            </div>

            <div class="stats">
                <div class="stat-card stat-correct">
                    <div class="stat-value">✓ ${correctCount}</div>
                    <div class="stat-label">Правильно</div>
                </div>
                <div class="stat-card stat-wrong">
                    <div class="stat-value">✗ ${wrongCount}</div>
                    <div class="stat-label">Неправильно</div>
                </div>
                <div class="stat-card stat-total">
                    <div class="stat-value">${questions.length}</div>
                    <div class="stat-label">Всего вопросов</div>
                </div>
            </div>

            <h3 style="margin-top: 40px; margin-bottom: 20px; color: #2d3748;">📋 Детальный разбор ответов</h3>
            <div class="answer-review">
        `;

    answers.forEach((a, i) => {
        const q = questions[i];
        html += `
                <div class="answer-item ${a.isCorrect ? 'correct' : 'wrong'}">
                    <div class="answer-question">
                        ${i + 1}. ${a.question}
                    </div>
                    <div class="answer-details">
                        <span>
                            ${a.isCorrect ? '✓' : '✗'} Ваш ответ:
                            <strong class="${a.isCorrect ? 'correct-badge' : 'wrong-badge'}">
                                ${q['var_' + a.selected]}
                            </strong>
                        </span>
                        ${!a.isCorrect ? `
                            <br><span>
                                ✓ Правильный ответ:
                                <strong class="correct-badge">
                                    ${q['var_' + a.correct]}
                                </strong>
                            </span>
                        ` : ''}
                    </div>
                </div>
            `;
    });

    html += `
            </div>
            <button class="btn btn-primary" onclick="location.reload()" style="margin-top: 20px;">
                🔄 Пройти тест заново
            </button>
        `;

    document.getElementById('content').innerHTML = html;
}
