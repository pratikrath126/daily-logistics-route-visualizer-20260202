const ROWS = 25;
const COLS = 50;
let grid = [];
let isMousePressed = false;
let startNode = { row: 12, col: 5 };
let endNode = { row: 12, col: 44 };
let isRunning = false;

document.addEventListener('DOMContentLoaded', () => {
    createGrid();
});

function createGrid() {
    const gridContainer = document.getElementById('grid-container');
    gridContainer.style.gridTemplateColumns = `repeat(${COLS}, 25px)`;
    gridContainer.innerHTML = '';
    grid = [];

    for (let r = 0; r < ROWS; r++) {
        const rowArray = [];
        for (let c = 0; c < COLS; c++) {
            const node = document.createElement('div');
            node.classList.add('node');
            node.dataset.row = r;
            node.dataset.col = c;
            
            if (r === startNode.row && c === startNode.col) node.classList.add('node-start');
            if (r === endNode.row && c === endNode.col) node.classList.add('node-end');

            node.addEventListener('mousedown', () => handleMouseDown(r, c));
            node.addEventListener('mouseenter', () => handleMouseEnter(r, c));
            node.addEventListener('mouseup', handleMouseUp);

            gridContainer.appendChild(node);
            rowArray.push({
                element: node,
                row: r,
                col: c,
                isWall: false,
                distance: Infinity,
                previousNode: null,
                isVisited: false
            });
        }
        grid.push(rowArray);
    }
    
    document.addEventListener('mouseup', handleMouseUp);
}

function handleMouseDown(row, col) {
    if (isRunning) return;
    isMousePressed = true;
    toggleWall(row, col);
}

function handleMouseEnter(row, col) {
    if (isRunning || !isMousePressed) return;
    toggleWall(row, col);
}

function handleMouseUp() {
    isMousePressed = false;
}

function toggleWall(row, col) {
    const node = grid[row][col];
    if ((row === startNode.row && col === startNode.col) || (row === endNode.row && col === endNode.col)) return;
    
    node.isWall = !node.isWall;
    if (node.isWall) {
        node.element.classList.add('node-wall');
        node.element.classList.remove('node-visited', 'node-path');
    } else {
        node.element.classList.remove('node-wall');
    }
}

function resetBoard() {
    if (isRunning) return;
    const gridContainer = document.getElementById('grid-container');
    const nodes = gridContainer.getElementsByClassName('node');
    
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const node = grid[r][c];
            node.isWall = false;
            node.distance = Infinity;
            node.previousNode = null;
            node.isVisited = false;
            node.element.className = 'node';
            if (r === startNode.row && c === startNode.col) node.element.classList.add('node-start');
            if (r === endNode.row && c === endNode.col) node.element.classList.add('node-end');
        }
    }
    hideStatus();
}

function generateObstacles() {
    resetBoard();
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            if (Math.random() < 0.25) {
                if ((r !== startNode.row || c !== startNode.col) && (r !== endNode.row || c !== endNode.col)) {
                    grid[r][c].isWall = true;
                    grid[r][c].element.classList.add('node-wall');
                }
            }
        }
    }
}

function visualize() {
    if (isRunning) return;
    isRunning = true;
    clearPath();
    showStatus('Optimizing Route...');
    
    const algo = document.getElementById('algorithm-select').value;
    const start = grid[startNode.row][startNode.col];
    const end = grid[endNode.row][endNode.col];
    
    let visitedNodesInOrder;
    if (algo === 'dijkstra') {
        visitedNodesInOrder = dijkstra(start, end);
    } else {
        visitedNodesInOrder = bfs(start, end);
    }
    
    animateAlgorithm(visitedNodesInOrder, end);
}

function clearPath() {
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const node = grid[r][c];
            node.distance = Infinity;
            node.previousNode = null;
            node.isVisited = false;
            node.element.classList.remove('node-visited', 'node-path');
        }
    }
}

function dijkstra(start, end) {
    const visitedNodesInOrder = [];
    start.distance = 0;
    const unvisitedNodes = getAllNodes();
    
    while (unvisitedNodes.length) {
        sortNodesByDistance(unvisitedNodes);
        const closestNode = unvisitedNodes.shift();
        
        if (closestNode.isWall) continue;
        if (closestNode.distance === Infinity) return visitedNodesInOrder;
        
        closestNode.isVisited = true;
        visitedNodesInOrder.push(closestNode);
        
        if (closestNode === end) return visitedNodesInOrder;
        
        updateUnvisitedNeighbors(closestNode, grid);
    }
    return visitedNodesInOrder;
}

function bfs(start, end) {
    const visitedNodesInOrder = [];
    const queue = [start];
    start.isVisited = true;
    start.distance = 0;
    
    while(queue.length) {
        const currentNode = queue.shift();
        visitedNodesInOrder.push(currentNode);
        if(currentNode === end) return visitedNodesInOrder;
        
        const neighbors = getUnvisitedNeighbors(currentNode, grid);
        for(const neighbor of neighbors) {
            if(!neighbor.isVisited && !neighbor.isWall) {
                neighbor.isVisited = true;
                neighbor.previousNode = currentNode;
                neighbor.distance = currentNode.distance + 1;
                queue.push(neighbor);
            }
        }
    }
    return visitedNodesInOrder;
}

function getAllNodes() {
    const nodes = [];
    for (const row of grid) {
        for (const node of row) {
            nodes.push(node);
        }
    }
    return nodes;
}

function sortNodesByDistance(unvisitedNodes) {
    unvisitedNodes.sort((nodeA, nodeB) => nodeA.distance - nodeB.distance);
}

function updateUnvisitedNeighbors(node, grid) {
    const unvisitedNeighbors = getUnvisitedNeighbors(node, grid);
    for (const neighbor of unvisitedNeighbors) {
        neighbor.distance = node.distance + 1;
        neighbor.previousNode = node;
    }
}

function getUnvisitedNeighbors(node, grid) {
    const neighbors = [];
    const {col, row} = node;
    if (row > 0) neighbors.push(grid[row - 1][col]);
    if (row < ROWS - 1) neighbors.push(grid[row + 1][col]);
    if (col > 0) neighbors.push(grid[row][col - 1]);
    if (col < COLS - 1) neighbors.push(grid[row][col + 1]);
    return neighbors.filter(neighbor => !neighbor.isVisited);
}

function animateAlgorithm(visitedNodesInOrder, endNode) {
    for (let i = 0; i <= visitedNodesInOrder.length; i++) {
        if (i === visitedNodesInOrder.length) {
            setTimeout(() => {
                animateShortestPath(endNode);
            }, 10 * i);
            return;
        }
        setTimeout(() => {
            const node = visitedNodesInOrder[i];
            if (!node.element.classList.contains('node-start') && !node.element.classList.contains('node-end')) {
                node.element.classList.add('node-visited');
            }
        }, 10 * i);
    }
}

function animateShortestPath(endNode) {
    const nodesInShortestPathOrder = [];
    let currentNode = endNode;
    while (currentNode !== null) {
        nodesInShortestPathOrder.unshift(currentNode);
        currentNode = currentNode.previousNode;
    }
    
    if (nodesInShortestPathOrder.length === 1 && nodesInShortestPathOrder[0] === endNode && endNode.distance === Infinity) {
         showStatus('No Path Found');
         isRunning = false;
         return;
    }

    for (let i = 0; i < nodesInShortestPathOrder.length; i++) {
        setTimeout(() => {
            const node = nodesInShortestPathOrder[i];
            if (!node.element.classList.contains('node-start') && !node.element.classList.contains('node-end')) {
                node.element.classList.add('node-path');
            }
            if (i === nodesInShortestPathOrder.length - 1) {
                 isRunning = false;
                 showStatus(`Path Found! Distance: ${endNode.distance} units`);
            }
        }, 30 * i);
    }
}

function showStatus(text) {
    const el = document.getElementById('status-bar');
    el.innerText = text;
    el.style.opacity = '1';
}

function hideStatus() {
    document.getElementById('status-bar').style.opacity = '0';
}