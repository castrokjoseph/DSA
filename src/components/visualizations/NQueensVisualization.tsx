import { useState, useEffect, useCallback } from 'react';
import { Play, Pause, RotateCcw, SkipForward, SkipBack } from 'lucide-react';

interface NQueensVisualizationProps {
  initialN?: number;
}

interface QueensStep {
  board: number[];
  row: number;
  col: number;
  action: 'place' | 'remove' | 'check' | 'solution' | 'backtrack';
  description: string;
  conflicts: { row: number; col: number }[];
}

export default function NQueensVisualization({ 
  initialN = 4 
}: NQueensVisualizationProps) {
  const [n, setN] = useState(initialN);
  const [steps, setSteps] = useState<QueensStep[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1000);
  const [solutions, setSolutions] = useState<number[][]>([]);

  const isSafe = (board: number[], row: number, col: number): { safe: boolean; conflicts: { row: number; col: number }[] } => {
    const conflicts: { row: number; col: number }[] = [];
    
    for (let i = 0; i < row; i++) {
      // Check column
      if (board[i] === col) {
        conflicts.push({ row: i, col: board[i] });
      }
      // Check diagonal
      if (Math.abs(board[i] - col) === Math.abs(i - row)) {
        conflicts.push({ row: i, col: board[i] });
      }
    }
    
    return { safe: conflicts.length === 0, conflicts };
  };

  const generateSteps = useCallback((boardSize: number): QueensStep[] => {
    const steps: QueensStep[] = [];
    const solutions: number[][] = [];
    
    const solve = (board: number[], row: number) => {
      if (row === boardSize) {
        solutions.push([...board]);
        steps.push({
          board: [...board],
          row: row - 1,
          col: board[row - 1],
          action: 'solution',
          description: `Solution found! All ${boardSize} queens placed safely.`,
          conflicts: []
        });
        return;
      }

      for (let col = 0; col < boardSize; col++) {
        const { safe, conflicts } = isSafe(board, row, col);
        
        steps.push({
          board: [...board],
          row,
          col,
          action: 'check',
          description: `Trying to place queen at row ${row}, column ${col}`,
          conflicts
        });

        if (safe) {
          board[row] = col;
          steps.push({
            board: [...board],
            row,
            col,
            action: 'place',
            description: `Queen placed at row ${row}, column ${col}`,
            conflicts: []
          });
          
          solve(board, row + 1);
          
          // Backtrack
          if (solutions.length === 0 || row < boardSize - 1) {
            steps.push({
              board: [...board],
              row,
              col,
              action: 'backtrack',
              description: `Backtracking: removing queen from row ${row}, column ${col}`,
              conflicts: []
            });
            board[row] = -1;
          }
        } else {
          steps.push({
            board: [...board],
            row,
            col,
            action: 'remove',
            description: `Cannot place queen at row ${row}, column ${col} - conflicts detected`,
            conflicts
          });
        }
      }
    };

    const initialBoard = new Array(boardSize).fill(-1);
    steps.push({
      board: [...initialBoard],
      row: 0,
      col: 0,
      action: 'check',
      description: `Starting N-Queens problem with ${boardSize}×${boardSize} board`,
      conflicts: []
    });

    solve(initialBoard, 0);
    setSolutions(solutions);
    return steps;
  }, []);

  useEffect(() => {
    const newSteps = generateSteps(n);
    setSteps(newSteps);
    setCurrentStep(0);
  }, [n, generateSteps]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && currentStep < steps.length - 1) {
      interval = setInterval(() => {
        setCurrentStep(prev => {
          if (prev >= steps.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, speed);
    }
    return () => clearInterval(interval);
  }, [isPlaying, currentStep, steps.length, speed]);

  const handlePlay = () => {
    if (currentStep >= steps.length - 1) {
      setCurrentStep(0);
    }
    setIsPlaying(!isPlaying);
  };

  const handleReset = () => {
    setCurrentStep(0);
    setIsPlaying(false);
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const currentStepData = steps[currentStep] || steps[0];

  const getCellColor = (row: number, col: number) => {
    if (!currentStepData) return (row + col) % 2 === 0 ? 'bg-amber-100' : 'bg-amber-200';
    
    const baseColor = (row + col) % 2 === 0 ? 'bg-amber-100' : 'bg-amber-200';
    
    // Check if this cell has a conflict
    const hasConflict = currentStepData.conflicts.some(c => c.row === row && c.col === col);
    if (hasConflict) {
      return 'bg-red-300';
    }
    
    // Check if this is the current cell being considered
    if (row === currentStepData.row && col === currentStepData.col) {
      if (currentStepData.action === 'place') {
        return 'bg-green-300';
      } else if (currentStepData.action === 'check' || currentStepData.action === 'remove') {
        return 'bg-yellow-300';
      } else if (currentStepData.action === 'backtrack') {
        return 'bg-red-300';
      }
    }
    
    return baseColor;
  };

  const hasQueen = (row: number, col: number) => {
    return currentStepData?.board[row] === col;
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
          N-Queens Problem Visualization
        </h2>
        <p className="text-gray-600 dark:text-gray-300">
          Watch how backtracking solves the N-Queens problem step by step
        </p>
      </div>

      {/* Board Size Input */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Board Size (N):
        </label>
        <select
          value={n}
          onChange={(e) => {
            setN(parseInt(e.target.value));
            setIsPlaying(false);
          }}
          className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
        >
          <option value={4}>4×4</option>
          <option value={5}>5×5</option>
          <option value={6}>6×6</option>
          <option value={8}>8×8</option>
        </select>
      </div>

      {/* Chess Board */}
      <div className="mb-6 flex justify-center">
        <div 
          className="grid gap-1 p-4 bg-amber-800 rounded-lg"
          style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}
        >
          {Array.from({ length: n * n }, (_, index) => {
            const row = Math.floor(index / n);
            const col = index % n;
            return (
              <div
                key={index}
                className={`w-12 h-12 flex items-center justify-center border border-amber-600 transition-all duration-300 ${
                  getCellColor(row, col)
                }`}
              >
                {hasQueen(row, col) && (
                  <div className="text-2xl">♛</div>
                )}
                {/* Show conflicts */}
                {currentStepData?.conflicts.some(c => c.row === row && c.col === col) && !hasQueen(row, col) && (
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="mb-6">
        <div className="flex flex-wrap gap-4 justify-center">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-green-300 rounded"></div>
            <span className="text-sm text-gray-600 dark:text-gray-300">Queen Placed</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-yellow-300 rounded"></div>
            <span className="text-sm text-gray-600 dark:text-gray-300">Checking Position</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-red-300 rounded"></div>
            <span className="text-sm text-gray-600 dark:text-gray-300">Conflict/Backtrack</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="text-lg">♛</div>
            <span className="text-sm text-gray-600 dark:text-gray-300">Queen</span>
          </div>
        </div>
      </div>

      {/* Step Description */}
      <div className="mb-6">
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
          <p className="text-blue-800 dark:text-blue-200 font-medium">
            Step {currentStep + 1} of {steps.length}: {currentStepData?.description}
          </p>
        </div>
      </div>

      {/* Solutions Summary */}
      {solutions.length > 0 && (
        <div className="mb-6">
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
            <p className="text-green-800 dark:text-green-200 font-medium">
              Found {solutions.length} solution{solutions.length !== 1 ? 's' : ''} for {n}×{n} board
            </p>
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="flex flex-col space-y-4">
        <div className="flex justify-center space-x-4">
          <button
            onClick={handlePrevious}
            disabled={currentStep === 0}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <SkipBack size={16} />
            <span>Previous</span>
          </button>
          
          <button
            onClick={handlePlay}
            className="flex items-center space-x-2 px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            {isPlaying ? <Pause size={16} /> : <Play size={16} />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>
          
          <button
            onClick={handleNext}
            disabled={currentStep >= steps.length - 1}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <span>Next</span>
            <SkipForward size={16} />
          </button>
          
          <button
            onClick={handleReset}
            className="flex items-center space-x-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
          >
            <RotateCcw size={16} />
            <span>Reset</span>
          </button>
        </div>

        {/* Speed Control */}
        <div className="flex items-center justify-center space-x-4">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Speed:
          </label>
          <input
            type="range"
            min="500"
            max="3000"
            step="500"
            value={speed}
            onChange={(e) => setSpeed(parseInt(e.target.value))}
            className="w-32"
          />
          <span className="text-sm text-gray-600 dark:text-gray-400">
            {speed}ms
          </span>
        </div>
      </div>
    </div>
  );
}