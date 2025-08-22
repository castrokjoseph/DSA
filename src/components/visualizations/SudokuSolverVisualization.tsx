import React, { useState, useEffect, useCallback } from 'react';
import { Play, Pause, RotateCcw, SkipForward, SkipBack } from 'lucide-react';

interface SudokuSolverVisualizationProps {
  onStepChange?: (step: number, totalSteps: number) => void;
}

interface SudokuStep {
  grid: number[][];
  currentRow: number;
  currentCol: number;
  currentValue: number;
  action: 'try' | 'place' | 'backtrack' | 'complete' | 'init';
  description: string;
  highlightCells: { row: number; col: number; type: 'current' | 'conflict' | 'related' }[];
  backtrackFrom?: { row: number; col: number };
}

const SudokuSolverVisualization: React.FC<SudokuSolverVisualizationProps> = ({ onStepChange }) => {
  const [steps, setSteps] = useState<SudokuStep[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(800);
  const [selectedPuzzle, setSelectedPuzzle] = useState('easy');

  const puzzleExamples = {
    easy: {
      name: 'Easy Puzzle',
      grid: [
        [5, 3, 0, 0, 7, 0, 0, 0, 0],
        [6, 0, 0, 1, 9, 5, 0, 0, 0],
        [0, 9, 8, 0, 0, 0, 0, 6, 0],
        [8, 0, 0, 0, 6, 0, 0, 0, 3],
        [4, 0, 0, 8, 0, 3, 0, 0, 1],
        [7, 0, 0, 0, 2, 0, 0, 0, 6],
        [0, 6, 0, 0, 0, 0, 2, 8, 0],
        [0, 0, 0, 4, 1, 9, 0, 0, 5],
        [0, 0, 0, 0, 8, 0, 0, 7, 9]
      ]
    },
    simple: {
      name: 'Simple 4x4',
      grid: [
        [1, 0, 0, 4],
        [0, 0, 1, 0],
        [0, 3, 0, 0],
        [4, 0, 0, 2]
      ]
    },
    minimal: {
      name: 'Minimal Example',
      grid: [
        [0, 0, 3],
        [0, 2, 0],
        [1, 0, 0]
      ]
    }
  };

  const isValidMove = (grid: number[][], row: number, col: number, num: number): boolean => {
    const size = grid.length;
    const boxSize = Math.sqrt(size);
    
    // Check row
    for (let x = 0; x < size; x++) {
      if (grid[row][x] === num) return false;
    }
    
    // Check column
    for (let x = 0; x < size; x++) {
      if (grid[x][col] === num) return false;
    }
    
    // Check box (only for 9x9 and 4x4)
    if (size === 9 || size === 4) {
      const startRow = row - (row % boxSize);
      const startCol = col - (col % boxSize);
      
      for (let i = 0; i < boxSize; i++) {
        for (let j = 0; j < boxSize; j++) {
          if (grid[i + startRow][j + startCol] === num) return false;
        }
      }
    }
    
    return true;
  };

  const getConflictCells = (grid: number[][], row: number, col: number, num: number) => {
    const conflicts: { row: number; col: number; type: 'current' | 'conflict' | 'related' }[] = [];
    const size = grid.length;
    const boxSize = Math.sqrt(size);
    
    // Check row conflicts
    for (let x = 0; x < size; x++) {
      if (x !== col && grid[row][x] === num) {
        conflicts.push({ row, col: x, type: 'conflict' });
      } else if (x !== col) {
        conflicts.push({ row, col: x, type: 'related' });
      }
    }
    
    // Check column conflicts
    for (let x = 0; x < size; x++) {
      if (x !== row && grid[x][col] === num) {
        conflicts.push({ row: x, col, type: 'conflict' });
      } else if (x !== row) {
        conflicts.push({ row: x, col, type: 'related' });
      }
    }
    
    // Check box conflicts (only for 9x9 and 4x4)
    if (size === 9 || size === 4) {
      const startRow = row - (row % boxSize);
      const startCol = col - (col % boxSize);
      
      for (let i = 0; i < boxSize; i++) {
        for (let j = 0; j < boxSize; j++) {
          const currentRow = i + startRow;
          const currentCol = j + startCol;
          if (currentRow !== row || currentCol !== col) {
            if (grid[currentRow][currentCol] === num) {
              conflicts.push({ row: currentRow, col: currentCol, type: 'conflict' });
            } else {
              conflicts.push({ row: currentRow, col: currentCol, type: 'related' });
            }
          }
        }
      }
    }
    
    return conflicts;
  };

  const solveSudoku = useCallback((initialGrid: number[][]): SudokuStep[] => {
    const steps: SudokuStep[] = [];
    const grid = initialGrid.map(row => [...row]);
    const size = grid.length;
    
    // Initial state
    steps.push({
      grid: grid.map(row => [...row]),
      currentRow: -1,
      currentCol: -1,
      currentValue: 0,
      action: 'init',
      description: 'Starting Sudoku solver with backtracking algorithm.',
      highlightCells: []
    });

    const solve = (row: number, col: number): boolean => {
      // Find next empty cell
      if (row === size) {
        steps.push({
          grid: grid.map(row => [...row]),
          currentRow: -1,
          currentCol: -1,
          currentValue: 0,
          action: 'complete',
          description: 'Sudoku solved successfully! All cells are filled with valid numbers.',
          highlightCells: []
        });
        return true;
      }
      
      let nextRow = row;
      let nextCol = col + 1;
      if (nextCol === size) {
        nextRow = row + 1;
        nextCol = 0;
      }
      
      // If cell is already filled, move to next
      if (grid[row][col] !== 0) {
        return solve(nextRow, nextCol);
      }
      
      // Try numbers 1 to size
      for (let num = 1; num <= size; num++) {
        steps.push({
          grid: grid.map(row => [...row]),
          currentRow: row,
          currentCol: col,
          currentValue: num,
          action: 'try',
          description: `Trying to place ${num} at position (${row + 1}, ${col + 1}).`,
          highlightCells: [
            { row, col, type: 'current' },
            ...getConflictCells(grid, row, col, num)
          ]
        });
        
        if (isValidMove(grid, row, col, num)) {
          grid[row][col] = num;
          
          steps.push({
            grid: grid.map(row => [...row]),
            currentRow: row,
            currentCol: col,
            currentValue: num,
            action: 'place',
            description: `Placed ${num} at position (${row + 1}, ${col + 1}). Moving to next empty cell.`,
            highlightCells: [
              { row, col, type: 'current' }
            ]
          });
          
          if (solve(nextRow, nextCol)) {
            return true;
          }
          
          // Backtrack
          steps.push({
            grid: grid.map(row => [...row]),
            currentRow: row,
            currentCol: col,
            currentValue: num,
            action: 'backtrack',
            description: `Backtracking: removing ${num} from position (${row + 1}, ${col + 1}) as it leads to no solution.`,
            highlightCells: [
              { row, col, type: 'current' }
            ],
            backtrackFrom: { row, col }
          });
          
          grid[row][col] = 0;
        }
      }
      
      return false;
    };
    
    solve(0, 0);
    return steps;
  }, []);

  const initializeVisualization = useCallback(() => {
    const puzzleData = puzzleExamples[selectedPuzzle as keyof typeof puzzleExamples];
    const newSteps = solveSudoku(puzzleData.grid);
    setSteps(newSteps);
    setCurrentStep(0);
    setIsPlaying(false);
    onStepChange?.(0, newSteps.length);
  }, [selectedPuzzle, solveSudoku, onStepChange]);

  useEffect(() => {
    initializeVisualization();
  }, [initializeVisualization]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && currentStep < steps.length - 1) {
      interval = setInterval(() => {
        setCurrentStep(prev => {
          const next = prev + 1;
          onStepChange?.(next, steps.length);
          if (next >= steps.length - 1) {
            setIsPlaying(false);
          }
          return next;
        });
      }, speed);
    }
    return () => clearInterval(interval);
  }, [isPlaying, currentStep, steps.length, speed, onStepChange]);

  const handlePlay = () => {
    if (currentStep >= steps.length - 1) {
      setCurrentStep(0);
      onStepChange?.(0, steps.length);
    }
    setIsPlaying(!isPlaying);
  };

  const handleReset = () => {
    setCurrentStep(0);
    setIsPlaying(false);
    onStepChange?.(0, steps.length);
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      const next = currentStep + 1;
      setCurrentStep(next);
      onStepChange?.(next, steps.length);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      const prev = currentStep - 1;
      setCurrentStep(prev);
      onStepChange?.(prev, steps.length);
    }
  };

  const currentStepData = steps[currentStep];

  const getCellColor = (row: number, col: number) => {
    if (!currentStepData) return 'bg-white dark:bg-gray-800';
    
    const highlight = currentStepData.highlightCells.find(h => h.row === row && h.col === col);
    if (highlight) {
      switch (highlight.type) {
        case 'current': return 'bg-blue-500 text-white';
        case 'conflict': return 'bg-red-200 dark:bg-red-800';
        case 'related': return 'bg-yellow-100 dark:bg-yellow-900';
      }
    }
    
    if (currentStepData.backtrackFrom && 
        currentStepData.backtrackFrom.row === row && 
        currentStepData.backtrackFrom.col === col) {
      return 'bg-red-500 text-white';
    }
    
    return 'bg-white dark:bg-gray-800';
  };

  const getCellBorder = (row: number, col: number, gridSize: number) => {
    const boxSize = Math.sqrt(gridSize);
    let borderClass = 'border border-gray-400 dark:border-gray-600';
    
    if (gridSize === 9) {
      // Thicker borders for 3x3 boxes in 9x9 grid
      if (row % 3 === 0) borderClass += ' border-t-2 border-t-gray-800 dark:border-t-gray-300';
      if (col % 3 === 0) borderClass += ' border-l-2 border-l-gray-800 dark:border-l-gray-300';
      if (row === 8) borderClass += ' border-b-2 border-b-gray-800 dark:border-b-gray-300';
      if (col === 8) borderClass += ' border-r-2 border-r-gray-800 dark:border-r-gray-300';
    } else if (gridSize === 4) {
      // Thicker borders for 2x2 boxes in 4x4 grid
      if (row % 2 === 0) borderClass += ' border-t-2 border-t-gray-800 dark:border-t-gray-300';
      if (col % 2 === 0) borderClass += ' border-l-2 border-l-gray-800 dark:border-l-gray-300';
      if (row === 3) borderClass += ' border-b-2 border-b-gray-800 dark:border-b-gray-300';
      if (col === 3) borderClass += ' border-r-2 border-r-gray-800 dark:border-r-gray-300';
    }
    
    return borderClass;
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'init': return 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200';
      case 'try': return 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200';
      case 'place': return 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200';
      case 'backtrack': return 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200';
      case 'complete': return 'bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200';
      default: return 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200';
    }
  };

  const getCellSize = (gridSize: number) => {
    switch (gridSize) {
      case 3: return 'w-16 h-16 text-xl';
      case 4: return 'w-14 h-14 text-lg';
      case 9: return 'w-10 h-10 text-sm';
      default: return 'w-12 h-12 text-base';
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Select Puzzle:
        </label>
        <div className="flex gap-2">
          <select
            value={selectedPuzzle}
            onChange={(e) => setSelectedPuzzle(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
          >
            {Object.entries(puzzleExamples).map(([key, puzzle]) => (
              <option key={key} value={key}>{puzzle.name}</option>
            ))}
          </select>
          <button
            onClick={initializeVisualization}
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Reset Puzzle
          </button>
        </div>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Animation Speed: {speed}ms
        </label>
        <input
          type="range"
          min="300"
          max="1500"
          step="100"
          value={speed}
          onChange={(e) => setSpeed(parseInt(e.target.value))}
          className="w-full"
        />
      </div>

      <div className="mb-8">
        <div className="flex justify-center items-center gap-4 mb-4">
          <button
            onClick={handlePrevious}
            disabled={currentStep === 0}
            className="p-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <SkipBack size={20} />
          </button>
          <button
            onClick={handlePlay}
            className="p-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {isPlaying ? <Pause size={20} /> : <Play size={20} />}
          </button>
          <button
            onClick={handleNext}
            disabled={currentStep >= steps.length - 1}
            className="p-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <SkipForward size={20} />
          </button>
          <button
            onClick={handleReset}
            className="p-2 bg-red-500 text-white rounded-md hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500"
          >
            <RotateCcw size={20} />
          </button>
        </div>
        
        <div className="text-center text-sm text-gray-600 dark:text-gray-400">
          Step {currentStep + 1} of {steps.length}
        </div>
      </div>

      {currentStepData && (
        <div className="space-y-6">
          {/* Action indicator */}
          <div className={`p-3 rounded-lg text-center ${getActionColor(currentStepData.action)}`}>
            <h3 className="text-lg font-semibold mb-1">
              Action: {currentStepData.action.charAt(0).toUpperCase() + currentStepData.action.slice(1)}
            </h3>
            <p className="text-sm">{currentStepData.description}</p>
            {currentStepData.currentRow >= 0 && currentStepData.currentCol >= 0 && (
              <p className="text-xs mt-1 opacity-75">
                Position: ({currentStepData.currentRow + 1}, {currentStepData.currentCol + 1})
                {currentStepData.currentValue > 0 && ` | Value: ${currentStepData.currentValue}`}
              </p>
            )}
          </div>

          {/* Sudoku grid */}
          <div className="flex justify-center">
            <div className="inline-block p-4 bg-gray-100 dark:bg-gray-700 rounded-lg">
              <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4 text-center">
                Sudoku Grid ({currentStepData.grid.length}×{currentStepData.grid.length})
              </h4>
              <div className="grid gap-0" style={{ 
                gridTemplateColumns: `repeat(${currentStepData.grid.length}, 1fr)` 
              }}>
                {currentStepData.grid.map((row, rowIndex) =>
                  row.map((cell, colIndex) => (
                    <div
                      key={`${rowIndex}-${colIndex}`}
                      className={`
                        ${getCellSize(currentStepData.grid.length)}
                        ${getCellColor(rowIndex, colIndex)}
                        ${getCellBorder(rowIndex, colIndex, currentStepData.grid.length)}
                        flex items-center justify-center font-bold
                        transition-all duration-300
                      `}
                    >
                      {cell === 0 ? '' : cell}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Current state info */}
          {currentStepData.action !== 'init' && currentStepData.action !== 'complete' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg">
                <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">Current Position</h4>
                <div className="space-y-1 text-sm">
                  <div>Row: {currentStepData.currentRow + 1}</div>
                  <div>Column: {currentStepData.currentCol + 1}</div>
                  <div>Trying Value: {currentStepData.currentValue}</div>
                </div>
              </div>
              
              <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg">
                <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">Validation</h4>
                <div className="space-y-1 text-sm">
                  {currentStepData.highlightCells.some(h => h.type === 'conflict') ? (
                    <div className="text-red-600 dark:text-red-400">❌ Conflicts found</div>
                  ) : currentStepData.action === 'place' ? (
                    <div className="text-green-600 dark:text-green-400">✅ Valid placement</div>
                  ) : (
                    <div className="text-yellow-600 dark:text-yellow-400">🔍 Checking...</div>
                  )}
                </div>
              </div>
              
              <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg">
                <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">Progress</h4>
                <div className="space-y-1 text-sm">
                  <div>Filled Cells: {currentStepData.grid.flat().filter(cell => cell !== 0).length}</div>
                  <div>Empty Cells: {currentStepData.grid.flat().filter(cell => cell === 0).length}</div>
                  <div>Total Cells: {currentStepData.grid.length * currentStepData.grid.length}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="mt-8 p-4 bg-gray-100 dark:bg-gray-700 rounded-lg">
        <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">Legend</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-blue-500 rounded"></div>
            <span className="text-gray-700 dark:text-gray-300">Current Cell</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-red-200 dark:bg-red-800 rounded"></div>
            <span className="text-gray-700 dark:text-gray-300">Conflict</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-yellow-100 dark:bg-yellow-900 rounded"></div>
            <span className="text-gray-700 dark:text-gray-300">Related</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-red-500 rounded"></div>
            <span className="text-gray-700 dark:text-gray-300">Backtrack</span>
          </div>
        </div>
      </div>

      <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900 rounded-lg">
        <h4 className="text-lg font-semibold text-blue-800 dark:text-blue-200 mb-2">Algorithm Explanation</h4>
        <div className="text-sm text-blue-700 dark:text-blue-300 space-y-2">
          <p><strong>Backtracking:</strong> Try placing numbers 1-9 in empty cells. If a placement leads to no solution, backtrack and try the next number.</p>
          <p><strong>Validation:</strong> Check if a number conflicts with the same row, column, or 3×3 box (for 9×9 grids).</p>
          <p><strong>Time Complexity:</strong> O(9^(n*n)) in worst case, where n is the grid size</p>
          <p><strong>Space Complexity:</strong> O(n*n) for the recursion stack</p>
          <p><strong>Applications:</strong> Puzzle solving, constraint satisfaction problems, game AI</p>
        </div>
      </div>
    </div>
  );
};

export default SudokuSolverVisualization;