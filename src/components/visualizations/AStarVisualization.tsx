import React, { useState, useEffect, useCallback } from 'react';
import { Algorithm, AnimationState } from '@/types/algorithm';

interface AStarVisualizationProps {
  algorithm: Algorithm;
  animationState: AnimationState;
  setAnimationState: React.Dispatch<React.SetStateAction<AnimationState>>;
  customInput: string;
  target?: string;
}

interface Node {
  x: number;
  y: number;
  g: number; // Cost from start
  h: number; // Heuristic cost to goal
  f: number; // Total cost (g + h)
  parent: Node | null;
  isWall: boolean;
  isStart: boolean;
  isGoal: boolean;
}

interface AStarStep {
  grid: Node[][];
  openSet: Node[];
  closedSet: Node[];
  currentNode: Node | null;
  path: Node[];
  description: string;
  isComplete: boolean;
}

export default function AStarVisualization({
  algorithm,
  animationState,
  setAnimationState,
  customInput
}: AStarVisualizationProps) {
  const [gridSize] = useState({ rows: 8, cols: 10 });
  const [startPos] = useState({ x: 1, y: 1 });
  const [goalPos] = useState({ x: 8, y: 6 });
  const [walls] = useState([
    { x: 3, y: 2 }, { x: 3, y: 3 }, { x: 3, y: 4 }, { x: 3, y: 5 },
    { x: 6, y: 1 }, { x: 6, y: 2 }, { x: 6, y: 3 }, { x: 6, y: 4 },
    { x: 7, y: 4 }, { x: 8, y: 4 }
  ]);
  const [steps, setSteps] = useState<AStarStep[]>([]);
  const [currentStep, setCurrentStep] = useState(0);

  // Heuristic function (Manhattan distance)
  const heuristic = useCallback((a: Node, b: Node): number => {
    return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  }, []);

  // Get neighbors of a node
  const getNeighbors = useCallback((node: Node, grid: Node[][]): Node[] => {
    const neighbors: Node[] = [];
    const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    
    for (const [dx, dy] of directions) {
      const newX = node.x + dx;
      const newY = node.y + dy;
      
      if (newX >= 0 && newX < gridSize.cols && newY >= 0 && newY < gridSize.rows) {
        neighbors.push(grid[newY][newX]);
      }
    }
    
    return neighbors;
  }, [gridSize]);

  // Reconstruct path from goal to start
  const reconstructPath = useCallback((node: Node): Node[] => {
    const path: Node[] = [];
    let current: Node | null = node;
    
    while (current) {
      path.unshift(current);
      current = current.parent;
    }
    
    return path;
  }, []);

  // Initialize grid
  const createGrid = useCallback((): Node[][] => {
    const grid: Node[][] = [];
    
    for (let y = 0; y < gridSize.rows; y++) {
      const row: Node[] = [];
      for (let x = 0; x < gridSize.cols; x++) {
        const isWall = walls.some(wall => wall.x === x && wall.y === y);
        const isStart = x === startPos.x && y === startPos.y;
        const isGoal = x === goalPos.x && y === goalPos.y;
        
        row.push({
          x,
          y,
          g: Infinity,
          h: 0,
          f: Infinity,
          parent: null,
          isWall,
          isStart,
          isGoal
        });
      }
      grid.push(row);
    }
    
    return grid;
  }, [gridSize, walls, startPos, goalPos]);

  // Generate A* steps
  const generateSteps = useCallback((): AStarStep[] => {
    const newSteps: AStarStep[] = [];
    const grid = createGrid();
    const startNode = grid[startPos.y][startPos.x];
    const goalNode = grid[goalPos.y][goalPos.x];
    
    startNode.g = 0;
    startNode.h = heuristic(startNode, goalNode);
    startNode.f = startNode.g + startNode.h;
    
    const openSet: Node[] = [startNode];
    const closedSet: Node[] = [];
    
    // Initial state
    newSteps.push({
      grid: JSON.parse(JSON.stringify(grid)),
      openSet: [...openSet],
      closedSet: [...closedSet],
      currentNode: null,
      path: [],
      description: `A* Algorithm started. Start: (${startPos.x}, ${startPos.y}), Goal: (${goalPos.x}, ${goalPos.y})`,
      isComplete: false
    });
    
    while (openSet.length > 0) {
      // Find node with lowest f score
      let currentNode = openSet[0];
      let currentIndex = 0;
      
      for (let i = 1; i < openSet.length; i++) {
        if (openSet[i].f < currentNode.f) {
          currentNode = openSet[i];
          currentIndex = i;
        }
      }
      
      // Remove current node from open set and add to closed set
      openSet.splice(currentIndex, 1);
      closedSet.push(currentNode);
      
      newSteps.push({
        grid: JSON.parse(JSON.stringify(grid)),
        openSet: [...openSet],
        closedSet: [...closedSet],
        currentNode: { ...currentNode },
        path: [],
        description: `Examining node (${currentNode.x}, ${currentNode.y}) with f=${currentNode.f.toFixed(1)} (g=${currentNode.g}, h=${currentNode.h.toFixed(1)})`,
        isComplete: false
      });
      
      // Check if we reached the goal
      if (currentNode.x === goalNode.x && currentNode.y === goalNode.y) {
        const path = reconstructPath(currentNode);
        newSteps.push({
          grid: JSON.parse(JSON.stringify(grid)),
          openSet: [...openSet],
          closedSet: [...closedSet],
          currentNode: { ...currentNode },
          path: [...path],
          description: `Goal reached! Path found with cost ${currentNode.g}`,
          isComplete: true
        });
        break;
      }
      
      // Examine neighbors
      const neighbors = getNeighbors(currentNode, grid);
      
      for (const neighbor of neighbors) {
        // Skip walls and nodes in closed set
        if (neighbor.isWall || closedSet.includes(neighbor)) {
          continue;
        }
        
        const tentativeG = currentNode.g + 1; // Assuming cost of 1 for each step
        
        // If this path to neighbor is better than any previous one
        if (tentativeG < neighbor.g) {
          neighbor.parent = currentNode;
          neighbor.g = tentativeG;
          neighbor.h = heuristic(neighbor, goalNode);
          neighbor.f = neighbor.g + neighbor.h;
          
          // Add neighbor to open set if not already there
          if (!openSet.includes(neighbor)) {
            openSet.push(neighbor);
            
            newSteps.push({
              grid: JSON.parse(JSON.stringify(grid)),
              openSet: [...openSet],
              closedSet: [...closedSet],
              currentNode: { ...currentNode },
              path: [],
              description: `Added neighbor (${neighbor.x}, ${neighbor.y}) to open set. f=${neighbor.f.toFixed(1)} (g=${neighbor.g}, h=${neighbor.h.toFixed(1)})`,
              isComplete: false
            });
          }
        }
      }
    }
    
    // If we exit the loop without finding the goal
    if (openSet.length === 0 && !newSteps[newSteps.length - 1]?.isComplete) {
      newSteps.push({
        grid: JSON.parse(JSON.stringify(grid)),
        openSet: [],
        closedSet: [...closedSet],
        currentNode: null,
        path: [],
        description: 'No path to goal found!',
        isComplete: true
      });
    }
    
    return newSteps;
  }, [createGrid, startPos, goalPos, heuristic, getNeighbors, reconstructPath]);

  // Initialize steps
  useEffect(() => {
    const newSteps = generateSteps();
    setSteps(newSteps);
    setCurrentStep(0);
    setAnimationState(prev => ({ ...prev, totalSteps: newSteps.length, currentStep: 0 }));
  }, [generateSteps, setAnimationState]);

  // Handle animation
  useEffect(() => {
    if (animationState.isPlaying && currentStep < steps.length - 1) {
      const timer = setTimeout(() => {
        const nextStep = currentStep + 1;
        setCurrentStep(nextStep);
        setAnimationState(prev => ({ ...prev, currentStep: nextStep }));
        
        if (nextStep >= steps.length - 1) {
          setAnimationState(prev => ({ ...prev, isPlaying: false }));
        }
      }, animationState.speed);

      return () => clearTimeout(timer);
    }
  }, [animationState.isPlaying, animationState.speed, currentStep, steps.length, setAnimationState]);

  // Sync with external step changes
  useEffect(() => {
    setCurrentStep(animationState.currentStep);
  }, [animationState.currentStep]);

  const currentStepData = steps[currentStep] || steps[0];
  if (!currentStepData) return <div>Loading...</div>;

  const getCellColor = (node: Node) => {
    if (node.isStart) return 'bg-green-500';
    if (node.isGoal) return 'bg-red-500';
    if (node.isWall) return 'bg-gray-800';
    if (currentStepData.path.some(p => p.x === node.x && p.y === node.y)) return 'bg-yellow-400';
    if (currentStepData.currentNode && currentStepData.currentNode.x === node.x && currentStepData.currentNode.y === node.y) return 'bg-purple-500';
    if (currentStepData.closedSet.some(n => n.x === node.x && n.y === node.y)) return 'bg-red-200';
    if (currentStepData.openSet.some(n => n.x === node.x && n.y === node.y)) return 'bg-blue-200';
    return 'bg-white';
  };

  const getCellBorder = (node: Node) => {
    if (node.isStart || node.isGoal) return 'border-2 border-gray-900';
    return 'border border-gray-400';
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-4">
      {/* Problem Setup */}
      <div className="mb-6 text-center">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          A* Pathfinding Algorithm
        </h3>
        <p className="text-gray-600 dark:text-gray-400">
          Finding shortest path from Start to Goal using A* heuristic search
        </p>
      </div>

      {/* Grid Visualization */}
      <div className="mb-6">
        <div className="grid gap-1 p-4 bg-gray-100 dark:bg-gray-800 rounded-lg" style={{
          gridTemplateColumns: `repeat(${gridSize.cols}, 1fr)`
        }}>
          {currentStepData.grid.map((row, y) =>
            row.map((node, x) => {
              const gridNode = currentStepData.grid[y][x];
              return (
                <div
                  key={`${x}-${y}`}
                  className={`w-12 h-12 flex flex-col items-center justify-center text-xs font-bold transition-all duration-300 ${
                    getCellColor(node)
                  } ${getCellBorder(node)}`}
                >
                  {node.isStart && <span className="text-white">S</span>}
                  {node.isGoal && <span className="text-white">G</span>}
                  {!node.isStart && !node.isGoal && !node.isWall && gridNode.f !== Infinity && (
                    <div className="text-center">
                      <div className="text-xs">{gridNode.f.toFixed(0)}</div>
                      <div className="text-xs text-gray-600">{gridNode.g}+{gridNode.h.toFixed(0)}</div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-4 mb-6">
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-green-500 border border-gray-400"></div>
          <span className="text-sm text-gray-700 dark:text-gray-300">Start</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-red-500 border border-gray-400"></div>
          <span className="text-sm text-gray-700 dark:text-gray-300">Goal</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-gray-800 border border-gray-400"></div>
          <span className="text-sm text-gray-700 dark:text-gray-300">Wall</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-purple-500 border border-gray-400"></div>
          <span className="text-sm text-gray-700 dark:text-gray-300">Current</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-blue-200 border border-gray-400"></div>
          <span className="text-sm text-gray-700 dark:text-gray-300">Open Set</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-red-200 border border-gray-400"></div>
          <span className="text-sm text-gray-700 dark:text-gray-300">Closed Set</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-yellow-400 border border-gray-400"></div>
          <span className="text-sm text-gray-700 dark:text-gray-300">Path</span>
        </div>
      </div>

      {/* Current Node Info */}
      {currentStepData.currentNode && (
        <div className="mb-4 bg-white dark:bg-gray-800 rounded-lg p-4 shadow-lg">
          <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Current Node Info:</h4>
          <div className="grid grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-lg font-bold text-purple-600">({currentStepData.currentNode.x}, {currentStepData.currentNode.y})</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Position</div>
            </div>
            <div>
              <div className="text-lg font-bold text-blue-600">{currentStepData.currentNode.g}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">g (cost)</div>
            </div>
            <div>
              <div className="text-lg font-bold text-green-600">{currentStepData.currentNode.h.toFixed(1)}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">h (heuristic)</div>
            </div>
            <div>
              <div className="text-lg font-bold text-red-600">{currentStepData.currentNode.f.toFixed(1)}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">f (total)</div>
            </div>
          </div>
        </div>
      )}

      {/* Step Description */}
      <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-4 max-w-2xl text-center">
        <p className="text-gray-800 dark:text-gray-200">
          {currentStepData.description}
        </p>
        {currentStepData.isComplete && currentStepData.path.length > 0 && (
          <div className="mt-2 text-green-600 dark:text-green-400 font-bold">
            🎉 Path found! Length: {currentStepData.path.length - 1} steps
          </div>
        )}
      </div>

      {/* Progress */}
      <div className="mt-4 text-sm text-gray-600 dark:text-gray-400">
        Step {currentStep + 1} of {steps.length}
      </div>
    </div>
  );
}