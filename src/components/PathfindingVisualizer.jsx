import { useEffect, useRef, useState } from "react";
import "./PathfindingVisualizer.css";

const ROWS = 15;
const COLS = 25;

const START = [7, 4];
const END = [7, 20];

const DIRECTIONS = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

// Create the initial grid
function createGrid() {
  return Array.from({ length: ROWS }, (_, row) =>
    Array.from({ length: COLS }, (_, col) => ({
      row,
      col,
      isStart: row === START[0] && col === START[1],
      isEnd: row === END[0] && col === END[1],
      isWall: false,
      isVisited: false,
      isPath: false,
    }))
  );
}

// Breadth-First Search
function runBFS(grid) {
  const queue = [START];
  let head = 0;

  const visited = new Set([START.join(",")]);
  const parents = new Map();
  const visitedOrder = [];

  let found = false;

  while (head < queue.length) {
    const [row, col] = queue[head++];

    visitedOrder.push([row, col]);

    if (row === END[0] && col === END[1]) {
      found = true;
      break;
    }

    for (const [dr, dc] of DIRECTIONS) {
      const nextRow = row + dr;
      const nextCol = col + dc;

      if (
        nextRow < 0 ||
        nextRow >= ROWS ||
        nextCol < 0 ||
        nextCol >= COLS
      ) {
        continue;
      }

      if (grid[nextRow][nextCol].isWall) {
        continue;
      }

      const nextKey = `${nextRow},${nextCol}`;

      if (visited.has(nextKey)) {
        continue;
      }

      visited.add(nextKey);
      parents.set(nextKey, `${row},${col}`);
      queue.push([nextRow, nextCol]);
    }
  }

  const shortestPath = [];

  if (found) {
    let current = END.join(",");

    while (current) {
      const [row, col] = current.split(",").map(Number);

      shortestPath.unshift([row, col]);
      current = parents.get(current);
    }
  }

  return { visitedOrder, shortestPath, found };
}

// Depth-First Search
function runDFS(grid) {
  const visited = new Set();
  const visitedOrder = [];
  const parents = new Map();

  let found = false;

  function dfs(row, col) {
    if (found) return;

    if (
      row < 0 ||
      row >= ROWS ||
      col < 0 ||
      col >= COLS
    ) {
      return;
    }

    const key = `${row},${col}`;

    if (grid[row][col].isWall || visited.has(key)) {
      return;
    }

    visited.add(key);
    visitedOrder.push([row, col]);

    if (row === END[0] && col === END[1]) {
      found = true;
      return;
    }

    for (const [dr, dc] of DIRECTIONS) {
      if (found) break;

      const nextRow = row + dr;
      const nextCol = col + dc;
      const nextKey = `${nextRow},${nextCol}`;

      if (
        nextRow >= 0 &&
        nextRow < ROWS &&
        nextCol >= 0 &&
        nextCol < COLS &&
        !grid[nextRow][nextCol].isWall &&
        !visited.has(nextKey)
      ) {
        parents.set(nextKey, key);
        dfs(nextRow, nextCol);
      }
    }
  }

  dfs(START[0], START[1]);

  const shortestPath = [];

  if (found) {
    let current = END.join(",");

    while (current) {
      const [row, col] = current.split(",").map(Number);

      shortestPath.unshift([row, col]);
      current = parents.get(current);
    }
  }

  return { visitedOrder, shortestPath, found };
}

// Dijkstra's Shortest Path Algorithm
function runDijkstra(grid) {
  const distances = Array.from(
    { length: ROWS}, 
    () => Array(COLS).fill(Infinity)
  );

  const visited = new Set();
  const visitedOrder = [];
  const parents = new Map();

  const queue = [];

  distances[START[0]][START[1]] = 0;
  queue.push({
    row: START[0],
    col: START[1],
    distance: 0,
  });

  let found = false;

  while (queue.length > 0) {
    // Process the node with the smallest distance
    queue.sort((a, b) => a.distance - b.distance);

    const current = queue.shift();

    const { row, col, distance } = current;
    const key = `${row},${col}`;

    // Skip nodes already processed
    if (visited.has(key)) {
      continue;
    }

    visited.add(key);
    visitedOrder.push([row, col]);

    // Destination reached
    if (row === END[0] && col === END[1]) {
      found = true;
      break;
    }

    // Explore neighboring cells
    for (const [dr, dc] of DIRECTIONS) {
      const nextRow = row + dr;
      const nextCol = col + dc;

      // Check boundaries
      if (
        nextRow < 0 ||
        nextRow >= ROWS ||
        nextCol < 0 ||
        nextCol >= COLS
      ) {
        continue;
      }

      // Avoid walls
      if (grid[nextRow][nextCol].isWall) {
        continue;
      }

      const nextKey = `${nextRow},${nextCol}`;

      if (visited.has(nextKey)) {
        continue;
      }

      // Every move currently costs 1
      const newDistance = distance + 1;

      if (newDistance < distances[nextRow][nextCol]) {
        distances[nextRow][nextCol] = newDistance;

        parents.set(nextKey, key);

        queue.push({
          row: nextRow,
          col: nextCol,
          distance: newDistance,
        });
      }
    }
  }

  // Reconstruct the shortest path
  const shortestPath = [];

   if (found) {
    let current = END.join(",");

    while (current) {
      const[row, col] = current.split(",").map(Number);

      shortestPath.unshift([row, col]);
      current = parents.get(current);
   }
  }

  return {
    visitedOrder,
    shortestPath,
    found,
  };  
}

// Manhattan distance heuristic
function heuristic(row, col) {
  return Math.abs(row - END[0]) + Math.abs(col - END[1]);
}

// A* Search Algorithm
function runAStar(grid) {
  const gScores = Array.from(
    { length: ROWS },
    () => Array(COLS).fill(Infinity)
  );

  const openSet = [];
  const closedSet = new Set();
  const parents = new Map();
  const visitedOrder = [];

  gScores[START[0]][START[1]] = 0;

  openSet.push({
    row: START[0],
    col: START[1],
    g: 0,
    f: heuristic(START[0], START[1]),
  });

  let found = false;

  while (openSet.length > 0) {
    // Explore the node with the lowest estimated total cost
    openSet.sort((a, b) => a.f - b.f);

    const current = openSet.shift();
    const { row, col, g } = current;
    const key = `${row},${col}`;

    // Ignore nodes already processed
    if (closedSet.has(key)) {
      continue;
    }

    // Ignore outdated queue entries
    if (g !== gScores[row][col]) {
      continue;
    }

    closedSet.add(key);
    visitedOrder.push([row, col]);

    // Destination reached
    if (row === END[0] && col === END[1]) {
      found = true;
      break;
    }

    // Explore neighboring cells
    for (const [dr, dc] of DIRECTIONS) {
      const nextRow = row + dr;
      const nextCol = col + dc;

      // Check grid boundaries
      if (
        nextRow < 0 ||
        nextRow >= ROWS ||
        nextCol < 0 ||
        nextCol >= COLS
      ) {
        continue;
      }

      // Avoid walls
      if (grid[nextRow][nextCol].isWall) {
        continue;
      }

      const nextKey = `${nextRow},${nextCol}`;

      if (closedSet.has(nextKey)) {
        continue;
      }

      // Each move currently costs 1
      const tentativeG = g + 1;

      if (tentativeG < gScores[nextRow][nextCol]) {
        gScores[nextRow][nextCol] = tentativeG;
        parents.set(nextKey, key);

        openSet.push({
          row: nextRow,
          col: nextCol,
          g: tentativeG,
          f: tentativeG + heuristic(nextRow, nextCol),
        });
      }
    }
  }

  // Reconstruct the shortest path
  const shortestPath = [];

  if (found) {
    let current = END.join(",");

    while (current) {
      const [row, col] = current.split(",").map(Number);

      shortestPath.unshift([row, col]);
      current = parents.get(current);
    }
  }

  return {
    visitedOrder,
    shortestPath,
    found,
  }
}

// Main component
export default function PathfindingVisualizer() {
  const [grid, setGrid] = useState(createGrid);
  const [isRunning, setIsRunning] = useState(false);
  const [algorithm, setAlgorithm] = useState("BFS");

  const [message, setMessage] = useState(
    "Click on grid cells to create or remove walls."
  );

  const timers = useRef([]);
  const runningRef = useRef(false);

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, []);

  const updateCell = (row, col, changes) => {
    setGrid((previousGrid) =>
      previousGrid.map((gridRow, rowIndex) =>
        rowIndex !== row
          ? gridRow
          : gridRow.map((node, colIndex) =>
              colIndex === col ? { ...node, ...changes } : node
            )
      )
    );
  };

  const toggleWall = (row, col) => {
    if (runningRef.current) return;

    setGrid((previousGrid) =>
      previousGrid.map((gridRow) =>
        gridRow.map((node) => ({
          ...node,
          isWall:
            node.row === row &&
            node.col === col &&
            !node.isStart &&
            !node.isEnd
              ? !node.isWall
              : node.isWall,
          isVisited: false,
          isPath: false,
        }))
      )
    );

    setMessage("Click Run to find a path.");
  };

  const resetGrid = () => {
    clearTimers();
    runningRef.current = false;
    setIsRunning(false);
    setGrid(createGrid());

    setMessage("Grid reset. Click cells to create walls.");
  };

  const startVisualization = () => {
    if (runningRef.current) return;

    clearTimers();
    runningRef.current = true;
    setIsRunning(true);

    const cleanGrid = grid.map((row) =>
      row.map((node) => ({
        ...node,
        isVisited: false,
        isPath: false,
      }))
    );

    setGrid(cleanGrid);

    let result;

    switch (algorithm) {
      case "BFS":
        result = runBFS(cleanGrid);
        break;

      case "DFS":
        result = runDFS(cleanGrid);
        break;

      case "Dijkstra":
        result = runDijkstra(cleanGrid);
        break;

      case "AStar":
        result = runAStar(cleanGrid);
        break;

      default:
        result = runBFS(cleanGrid);
    }

    const { visitedOrder, shortestPath, found } = result;

    const algorithmName =
      algorithm === "AStar" ? "A*" : algorithm;

    setMessage(`${algorithmName} is exploring the grid...`);

    const VISIT_DELAY = 20;
    const PATH_DELAY = 50;

    visitedOrder.forEach(([row, col], index) => {
      const timer = setTimeout(() => {
        updateCell(row, col, { isVisited: true });
      }, index * VISIT_DELAY);

      timers.current.push(timer);
    });

    const visitedDuration =
      visitedOrder.length * VISIT_DELAY;

    shortestPath.forEach(([row, col], index) => {
      const timer = setTimeout(() => {
        updateCell(row, col, { isPath: true });
      }, visitedDuration + index * PATH_DELAY);

      timers.current.push(timer);
    });

    const totalDuration =
      visitedDuration + shortestPath.length * PATH_DELAY;

    const finishTimer = setTimeout(() => {
      runningRef.current = false;
      setIsRunning(false);

      if (found) {
        const distance = shortestPath.length - 1;

        if (algorithm === "DFS") {
          setMessage(
            `DFS completed! Path found: ${distance} steps.`
          );
        } else {
          setMessage(
            `${algorithmName} completed! Shortest path: ${distance} steps.` 
          );
        }
      } else {
        setMessage(
          `${algorithmName} could not find a path. Try removing some walls.`
        );
      }

      timers.current = [];
    }, totalDuration + 50);

    timers.current.push(finishTimer);
  };

  return (
    <div className="pathfinding-container">
      <h1>Pathfinding Algorithm Visualizer</h1>

      <p>
        Explore how pathfinding algorithms navigate through
        a grid to find a destination.
      </p>

      <div className="pathfinding-controls">
        <select
          value={algorithm}
          onChange={(e) => setAlgorithm(e.target.value)}
          disabled={isRunning}
          aria-label="Select pathfinding algorithm"
          className="algorithm-select"
        >
          <option value="BFS">
            Breadth-First Search (BFS)
          </option>

          <option value="DFS">
            Depth-First Search (DFS)
          </option>

          <option value="Dijkstra">
            Dijkstra's Algorithm
          </option>

          <option value="AStar">
            A* Search Algorithm
          </option>
        </select>

        <button
          type="button"
          onClick={startVisualization}
          disabled={isRunning}
        >
          {isRunning
            ? `Running ${algorithm === "AStar" ? "A*" : algorithm}...`
            : `Run ${algorithm === "AStar" ? "A*" : algorithm}`}
        </button>

        <button type="button" onClick={resetGrid}>
          Reset Grid
        </button>
      </div>

      <div className="pathfinding-legend">
        <span>🟩 Start</span>
        <span>🟥 Destination</span>
        <span>⬛ Wall</span>
        <span>🟦 Visited</span>
        <span>
          🟨 {algorithm === "DFS" ? "DFS Path" : "Shortest Path"}
        </span>
      </div>

      <div className="pathfinding-grid">
        {grid.map((row, rowIndex) => (
          <div className="pathfinding-row" key={rowIndex}>
            {row.map((node) => (
              <div
                key={`${node.row}-${node.col}`}
                className={[
                  "pathfinding-node",
                  node.isStart
                    ? "start-node"
                    : node.isEnd
                    ? "end-node"
                    : node.isWall
                    ? "wall-node"
                    : node.isPath
                    ? "path-node"
                    : node.isVisited
                    ? "visited-node"
                    : "",
                ].join(" ")}
                onClick={() => toggleWall(node.row, node.col)}
              />
            ))}
          </div>
        ))}
      </div>

      <p role="status" aria-live="polite">
        {message}
      </p>
    </div>
  );
}