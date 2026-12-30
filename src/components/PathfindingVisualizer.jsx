import { useState } from "react";
import "./PathfindingVisualizer.css";

export default function PathfindingVisualizer() {
    const ROWS = 15;
    const COLS = 25;

    const createGrid = () => {
        return Array.from({ length: ROWS }, (_, row) =>
            Array.from({ length: COLS }, (_, col) => ({
                row,
                col,
                isStart: row === 7 && col === 4,
                isEnd: row === 7 && col === 20,
                isWall: false,
            }))
        );
    };

    const [grid, setGrid] = useState(createGrid());

    const toggleWall = (row, col) => {
        setGrid((previousGrid) =>
            previousGrid.map((gridRow) =>
                gridRow.map((node) => {
                    if (node.row === row && node.col === col) {
                        if (node.isStart || node.isEnd) {
                            return node;
                        }
                        return {
                            ...node,
                            isWall: !node.isWall,
                        };
                    }
                    return node;
                })
            )
        );
    };

    const resetGrid = () => {
        setGrid(createGrid());
    };

    return (
        <div className="pathfinding-container">
            <h1>Pathfinding Algorithm Visualizer</h1>
            
            <p>
                Explore how pathfinding algorithms navigate through a grid to find a destination.
            </p>

            <div className="pathfinding-controls">
                <button type="button" onClick={resetGrid}>
                    Reset Grid
                </button>
            </div>

            <div className="pathfinding-grid">
                {grid.map((row, rowIndex) => (
                    <div className="pathfinding-row" key={rowIndex}>
                        {row.map((node) => (
                            <div
                                key={`${node.row}-${node.col}`}
                                className={`pathfinding-node ${
                                    node.isStart
                                        ? "start-node"
                                        : node.isEnd
                                        ? "end-node"
                                        : node.isWall
                                        ? "wall-node"
                                        : ""
                                }`}
                                onClick={() => toggleWall(node.row, node.col)}
                            />
                        ))}
                    </div>
                ))}
            </div>

            <p>Click on grid cells to create or remove walls.</p>
        </div>
    );
}