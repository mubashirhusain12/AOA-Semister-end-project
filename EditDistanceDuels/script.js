document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const wordAInput = document.getElementById('word-a');
    const wordBInput = document.getElementById('word-b');
    const computeBtn = document.getElementById('compute-btn');
    const dpTableContainer = document.getElementById('dp-table-container');
    const minDistanceDisplay = document.getElementById('min-distance');

    // Play Mode Elements
    const startPlayBtn = document.getElementById('start-play-btn');
    const playArea = document.getElementById('play-area');
    const currentWordSpan = document.getElementById('current-word');
    const targetWordDisplay = document.getElementById('target-word-display');
    const playInput = document.getElementById('play-input');
    const applyStepBtn = document.getElementById('apply-step-btn');
    const hintBtn = document.getElementById('hint-btn');
    const resetPlayBtn = document.getElementById('reset-play-btn');
    const gameMessage = document.getElementById('game-message');
    const historyList = document.getElementById('history-list');

    // State
    let dpMatrix = [];
    let wordA = '';
    let wordB = '';
    let currentPlayWord = '';
    let playHistory = [];

    // Event Listeners
    computeBtn.addEventListener('click', handleCompute);
    startPlayBtn.addEventListener('click', initPlayMode);
    applyStepBtn.addEventListener('click', handlePlayStep);
    resetPlayBtn.addEventListener('click', initPlayMode);
    hintBtn.addEventListener('click', showHint);

    // Allow Enter key in inputs
    playInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handlePlayStep();
    });

    // Initial Compute
    handleCompute();

    async function handleCompute() {
        wordA = wordAInput.value.toUpperCase().trim() || 'KITTEN';
        wordB = wordBInput.value.toUpperCase().trim() || 'SITTING';

        // Update inputs in case they were empty
        wordAInput.value = wordA;
        wordBInput.value = wordB;

        try {
            const response = await fetch('/compute', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ wordA, wordB })
            });

            const data = await response.json();
            dpMatrix = data.matrix;
            const distance = data.distance;
            const path = data.path;

            // Render
            renderTable(dpMatrix, wordA, wordB);
            minDistanceDisplay.textContent = distance;

            // Animate
            animateTableFilling(dpMatrix.length, dpMatrix[0].length);

            // Highlight Path after animation
            setTimeout(() => {
                highlightPath(path);
            }, (dpMatrix.length * dpMatrix[0].length * 20) + 500);
        } catch (error) {
            console.error('Error computing:', error);
        }
    }

    function renderTable(matrix, a, b) {
        dpTableContainer.innerHTML = '';
        const table = document.createElement('table');
        table.className = 'dp-table';

        // Header Row (Target Word B)
        const headerRow = document.createElement('tr');
        headerRow.appendChild(createCell('', 'header')); // Corner
        headerRow.appendChild(createCell('ε', 'header')); // Epsilon
        for (let char of b) {
            headerRow.appendChild(createCell(char, 'header'));
        }
        table.appendChild(headerRow);

        // Data Rows
        for (let i = 0; i <= a.length; i++) {
            const row = document.createElement('tr');

            // Row Header (Start Word A)
            const rowLabel = i === 0 ? 'ε' : a[i - 1];
            row.appendChild(createCell(rowLabel, 'header'));

            // Cells
            for (let j = 0; j <= b.length; j++) {
                const cell = createCell(matrix[i][j], 'dp-cell');
                cell.id = `cell-${i}-${j}`;
                cell.dataset.val = matrix[i][j];
                cell.style.opacity = '0'; // Start hidden for animation
                row.appendChild(cell);
            }
            table.appendChild(row);
        }

        dpTableContainer.appendChild(table);
    }

    function createCell(content, className) {
        const td = document.createElement('td');
        td.className = className;
        td.textContent = content;
        return td;
    }

    function animateTableFilling(rows, cols) {
        let count = 0;
        for (let i = 0; i < rows; i++) {
            for (let j = 0; j < cols; j++) {
                const cell = document.getElementById(`cell-${i}-${j}`);
                setTimeout(() => {
                    cell.style.opacity = '1';
                    cell.classList.add('filled');
                }, count * 20); // 20ms delay per cell
                count++;
            }
        }
    }

    function highlightPath(path) {
        // Clear previous highlights
        document.querySelectorAll('.dp-cell').forEach(c => {
            c.classList.remove('path', 'highlight-match', 'highlight-sub', 'highlight-ins', 'highlight-del');
        });

        // Animate path
        path.forEach((step, index) => {
            if (index === 0) return; // Skip start (0,0) usually

            const cell = document.getElementById(`cell-${step.i}-${step.j}`);
            setTimeout(() => {
                cell.classList.add('path');
                if (step.type === 'match') cell.classList.add('highlight-match');
                if (step.type === 'sub') cell.classList.add('highlight-sub');
                if (step.type === 'ins') cell.classList.add('highlight-ins');
                if (step.type === 'del') cell.classList.add('highlight-del');
            }, index * 100);
        });
    }

    // --- Play Mode Logic ---

    function initPlayMode() {
        playArea.classList.remove('hidden');
        currentPlayWord = wordA;
        currentWordSpan.textContent = currentPlayWord;
        targetWordDisplay.textContent = wordB;
        playHistory = [currentPlayWord];
        updateHistory();
        gameMessage.textContent = '';
        gameMessage.className = 'game-message';
        playInput.value = '';
        playInput.focus();
    }

    async function handlePlayStep() {
        const nextWord = playInput.value.toUpperCase().trim();
        if (!nextWord) return;

        try {
            const response = await fetch('/validate_move', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ currentWord: currentPlayWord, nextWord })
            });

            const data = await response.json();

            if (data.isValid) {
                currentPlayWord = nextWord;
                currentWordSpan.textContent = currentPlayWord;
                playHistory.push(currentPlayWord);
                updateHistory();
                playInput.value = '';

                checkWinCondition();
            } else {
                gameMessage.textContent = "Invalid move! Word must be exactly 1 edit away.";
                gameMessage.className = "game-message lose";
                setTimeout(() => gameMessage.textContent = '', 2000);
            }
        } catch (error) {
            console.error('Error validating move:', error);
        }
    }

    function updateHistory() {
        historyList.innerHTML = '';
        playHistory.forEach((word, index) => {
            const li = document.createElement('li');
            li.textContent = `${index}: ${word}`;
            historyList.appendChild(li);
        });
        // Scroll to bottom
        historyList.scrollTop = historyList.scrollHeight;
    }

    function checkWinCondition() {
        if (currentPlayWord === wordB) {
            const optimalSteps = dpMatrix[dpMatrix.length - 1][dpMatrix[0].length - 1];
            const playerSteps = playHistory.length - 1;

            if (playerSteps <= optimalSteps) {
                gameMessage.textContent = `🎉 You Win! Solved in ${playerSteps} steps (Optimal: ${optimalSteps})`;
                gameMessage.className = "game-message win";
            } else {
                gameMessage.textContent = `👍 Done! But you took ${playerSteps} steps. Optimal is ${optimalSteps}.`;
                gameMessage.className = "game-message hint";
            }
        }
    }

    async function showHint() {
        try {
            const response = await fetch('/hint', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ currentWord: currentPlayWord, targetWord: wordB })
            });

            const data = await response.json();

            if (data.hint) {
                gameMessage.textContent = `Hint: ${data.hint}`;
                gameMessage.className = "game-message hint";
            }
        } catch (error) {
            console.error('Error fetching hint:', error);
        }
    }
});
