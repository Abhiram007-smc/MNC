// Missionaries and Cannibals - BFS Visualization

// --- Core State and BFS Logic ---

// Represent state as a string: "M,C,B" (e.g., "3,3,L")
// Initial state: "3,3,L"
// Goal state: "0,0,R"

const INITIAL_STATE = "3,3,L";
const GOAL_STATE = "0,0,R";

// Possible moves (M, C)
const MOVES = [
    { m: 1, c: 0, desc: "One missionary crosses" },
    { m: 0, c: 1, desc: "One cannibal crosses" },
    { m: 1, c: 1, desc: "One missionary and one cannibal cross" },
    { m: 2, c: 0, desc: "Two missionaries cross" },
    { m: 0, c: 2, desc: "Two cannibals cross" }
];

function isValid(m, c) {
    // Check bounds
    if (m < 0 || c < 0 || m > 3 || c > 3) return false;
    
    // Check left bank
    if (m > 0 && m < c) return false;
    
    // Check right bank
    let rm = 3 - m;
    let rc = 3 - c;
    if (rm > 0 && rm < rc) return false;
    
    return true;
}

function getNextStates(currentState) {
    let [m, c, b] = currentState.split(',');
    m = parseInt(m);
    c = parseInt(c);
    
    let nextStates = [];
    
    for (let move of MOVES) {
        let newM, newC, newB;
        if (b === 'L') {
            newM = m - move.m;
            newC = c - move.c;
            newB = 'R';
        } else {
            newM = m + move.m;
            newC = c + move.c;
            newB = 'L';
        }
        
        if (isValid(newM, newC)) {
            let desc = `${move.desc} to the ${newB === 'L' ? 'left' : 'right'} bank`;
            nextStates.push({
                state: `${newM},${newC},${newB}`,
                moveDesc: desc,
                action: move
            });
        }
    }
    return nextStates;
}

// Global Variables
let solutionPath = []; // Will hold the sequence of states to goal
let currentStep = 0;   // Current step in the solution playback
let isBfsRunning = false;

// UI Elements
const btnStart = document.getElementById('btn-start');
const btnNext = document.getElementById('btn-next');
const btnPrev = document.getElementById('btn-prev');
const btnReset = document.getElementById('btn-reset');
const moveDescEl = document.getElementById('move-desc');
const currentPathStateEl = document.querySelector('.state-text');

const leftCharsEl = document.getElementById('left-chars');
const rightCharsEl = document.getElementById('right-chars');
const boatCharsEl = document.getElementById('boat-chars');
const boatEl = document.getElementById('boat');

const bfsQueueEl = document.getElementById('bfs-queue');
const bfsVisitedEl = document.getElementById('bfs-visited');
const treeContainerEl = document.getElementById('tree-container');

// Helper to delay for animations
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function runBFS() {
    isBfsRunning = true;
    btnStart.disabled = true;
    btnReset.disabled = true;
    moveDescEl.innerText = "Running BFS to find the shortest path...";
    treeContainerEl.innerHTML = '';
    bfsQueueEl.innerHTML = '';
    bfsVisitedEl.innerHTML = '';

    let queue = [ { state: INITIAL_STATE, path: [INITIAL_STATE], pathMoves: ['Initial State'] } ];
    let visited = new Set();
    
    // Tree nodes tracking for UI
    let treeNodes = [INITIAL_STATE];
    renderTreeNode(INITIAL_STATE);

    while (queue.length > 0) {
        // UI Update: Render Queue
        renderQueue(queue);
        
        // Pop from queue
        let current = queue.shift();
        let currState = current.state;
        
        // Mark visited
        if (!visited.has(currState)) {
            visited.add(currState);
            renderVisited(currState);
            highlightTreeNode(currState);
            
            // Wait for visual effect
            await sleep(150);

            if (currState === GOAL_STATE) {
                solutionPath = current.path.map((state, index) => ({
                    state: state,
                    move: current.pathMoves[index]
                }));
                break;
            }

            let nextStates = getNextStates(currState);
            for (let next of nextStates) {
                if (!visited.has(next.state)) {
                    queue.push({
                        state: next.state,
                        path: [...current.path, next.state],
                        pathMoves: [...current.pathMoves, next.moveDesc]
                    });
                    
                    // Add tree node if not already added to screen
                    if (!treeNodes.includes(next.state)) {
                        treeNodes.push(next.state);
                        renderTreeNode(next.state);
                    }
                }
            }
        }
    }
    
    // BFS Complete
    isBfsRunning = false;
    moveDescEl.innerText = "Goal reached! BFS found the shortest path. Use 'Next Step' to playback the simulation.";
    
    // Update Tree UI to show only the solution path
    treeContainerEl.innerHTML = '';
    solutionPath.forEach((p, idx) => {
        let div = document.createElement('div');
        div.className = 'tree-node visited-path';
        div.innerText = p.state;
        div.id = `tree-node-path-${idx}`;
        treeContainerEl.appendChild(div);
        
        if (idx < solutionPath.length - 1) {
            let arrow = document.createElement('div');
            arrow.className = 'tree-arrow';
            arrow.innerText = '→';
            treeContainerEl.appendChild(arrow);
        }
    });

    // Enable navigation
    btnNext.disabled = false;
    btnReset.disabled = false;
    currentStep = 0;
    renderSimulation(INITIAL_STATE);
}

function renderQueue(queue) {
    bfsQueueEl.innerHTML = queue.map(q => 
        `<div class="state-item">${q.state}</div>`
    ).join('');
}

function renderVisited(state) {
    let div = document.createElement('div');
    div.className = 'state-item';
    div.innerHTML = state;
    // prepend to show latest at top
    bfsVisitedEl.prepend(div);
}

function renderTreeNode(state) {
    let div = document.createElement('div');
    div.className = 'tree-node';
    div.id = `node-${state.replace(/,/g, '-')}`;
    div.innerText = state;
    treeContainerEl.appendChild(div);
}

function highlightTreeNode(state) {
    document.querySelectorAll('.tree-node').forEach(el => el.classList.remove('active'));
    let node = document.getElementById(`node-${state.replace(/,/g, '-')}`);
    if (node) {
        node.classList.add('active');
        node.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
}

// --- Simulation Rendering ---

function renderSimulation(stateStr) {
    let [m, c, b] = stateStr.split(',');
    m = parseInt(m);
    c = parseInt(c);
    let rm = 3 - m;
    let rc = 3 - c;

    // Clear banks
    leftCharsEl.innerHTML = '';
    rightCharsEl.innerHTML = '';
    boatCharsEl.innerHTML = ''; 

    // Populate Left
    for(let i=0; i<m; i++) leftCharsEl.innerHTML += `<div class="char char-m">M</div>`;
    for(let i=0; i<c; i++) leftCharsEl.innerHTML += `<div class="char char-c">C</div>`;

    // Populate Right
    for(let i=0; i<rm; i++) rightCharsEl.innerHTML += `<div class="char char-m">M</div>`;
    for(let i=0; i<rc; i++) rightCharsEl.innerHTML += `<div class="char char-c">C</div>`;

    // Set Boat position
    boatEl.setAttribute('data-pos', b);

    currentPathStateEl.innerText = `(${stateStr})`;
    
    // Highlight correct tree node in solution path
    document.querySelectorAll('.tree-node.visited-path').forEach(el => el.classList.remove('active'));
    let pathNode = document.getElementById(`tree-node-path-${currentStep}`);
    if (pathNode) pathNode.classList.add('active');
}

function updateButtons() {
    btnPrev.disabled = (currentStep === 0);
    btnNext.disabled = (currentStep === solutionPath.length - 1);
    
    if (currentStep === solutionPath.length - 1) {
        moveDescEl.innerHTML = `<strong>Goal State Achieved: (0,0,R)</strong><br>All missionaries and cannibals safely crossed the river! BFS guarantees this is the shortest solution.`;
    }
}

function nextStep() {
    if (currentStep < solutionPath.length - 1) {
        currentStep++;
        renderSimulation(solutionPath[currentStep].state);
        moveDescEl.innerHTML = `<strong>Step ${currentStep}:</strong> ${solutionPath[currentStep].move}`;
        updateButtons();
    }
}

function prevStep() {
    if (currentStep > 0) {
        currentStep--;
        renderSimulation(solutionPath[currentStep].state);
        if (currentStep === 0) {
            moveDescEl.innerText = "Initial State.";
        } else {
            moveDescEl.innerHTML = `<strong>Step ${currentStep}:</strong> ${solutionPath[currentStep].move}`;
        }
        updateButtons();
    }
}

function resetAll() {
    currentStep = 0;
    solutionPath = [];
    isBfsRunning = false;
    
    btnStart.disabled = false;
    btnNext.disabled = true;
    btnPrev.disabled = true;
    
    bfsQueueEl.innerHTML = '';
    bfsVisitedEl.innerHTML = '';
    treeContainerEl.innerHTML = '';
    
    moveDescEl.innerText = "Click 'Start BFS' to begin the visualization.";
    renderSimulation(INITIAL_STATE);
}

// Event Listeners
btnStart.addEventListener('click', runBFS);
btnNext.addEventListener('click', nextStep);
btnPrev.addEventListener('click', prevStep);
btnReset.addEventListener('click', resetAll);

// Init
renderSimulation(INITIAL_STATE);
