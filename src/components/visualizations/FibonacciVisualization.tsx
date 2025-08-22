import React, { useState, useEffect, useCallback } from 'react';
import { Play, Pause, RotateCcw, SkipForward, SkipBack } from 'lucide-react';

interface FibonacciVisualizationProps {
  onStepChange?: (step: number, totalSteps: number) => void;
}

interface TreeNode {
  id: string;
  value: number;
  x: number;
  y: number;
  computed: boolean;
  current: boolean;
  memoized: boolean;
  result?: number;
}

interface FibonacciStep {
  nodes: TreeNode[];
  currentNode: string | null;
  description: string;
  memoTable: { [key: number]: number };
  callStack: number[];
  computedValues: { [key: number]: number };
}

const FibonacciVisualization: React.FC<FibonacciVisualizationProps> = ({ onStepChange }) => {
  const [steps, setSteps] = useState<FibonacciStep[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1000);
  const [targetNumber, setTargetNumber] = useState(5);
  const [showMemoization, setShowMemoization] = useState(true);

  const generateTreeNodes = useCallback((n: number): TreeNode[] => {
    const nodes: TreeNode[] = [];
    const visited = new Set<string>();
    
    const addNode = (value: number, x: number, y: number, level: number) => {
      const id = `${value}-${x}-${y}`;
      if (visited.has(id) || level > 4) return;
      
      visited.add(id);
      nodes.push({
        id,
        value,
        x,
        y,
        computed: false,
        current: false,
        memoized: false
      });
      
      if (value > 1) {
        const spacing = Math.max(50, 200 / Math.pow(2, level));
        addNode(value - 1, x - spacing, y + 80, level + 1);
        addNode(value - 2, x + spacing, y + 80, level + 1);
      }
    };
    
    addNode(n, 400, 50, 0);
    return nodes;
  }, []);

  const generateSteps = useCallback((n: number, useMemo: boolean): FibonacciStep[] => {
    const steps: FibonacciStep[] = [];
    const nodes = generateTreeNodes(n);
    const memoTable: { [key: number]: number } = {};
    const computedValues: { [key: number]: number } = {};
    const callStack: number[] = [];
    
    // Initialize base cases in memo table if using memoization
    if (useMemo) {
      memoTable[0] = 0;
      memoTable[1] = 1;
      computedValues[0] = 0;
      computedValues[1] = 1;
    }

    // Initial state
    steps.push({
      nodes: nodes.map(node => ({ ...node })),
      currentNode: null,
      description: `Computing Fibonacci(${n}) ${useMemo ? 'with memoization' : 'without memoization'}`,
      memoTable: { ...memoTable },
      callStack: [],
      computedValues: { ...computedValues }
    });

    const fibonacci = (value: number, nodeId?: string): number => {
      // Add to call stack
      callStack.push(value);
      
      steps.push({
        nodes: nodes.map(node => ({
          ...node,
          current: node.id === nodeId,
          computed: computedValues.hasOwnProperty(node.value),
          memoized: useMemo && memoTable.hasOwnProperty(node.value),
          result: computedValues[node.value]
        })),
        currentNode: nodeId || null,
        description: `Call fib(${value})${useMemo && memoTable.hasOwnProperty(value) ? ' - Found in memo table!' : ''}`,
        memoTable: { ...memoTable },
        callStack: [...callStack],
        computedValues: { ...computedValues }
      });

      // Check memo table first if using memoization
      if (useMemo && memoTable.hasOwnProperty(value)) {
        callStack.pop();
        return memoTable[value];
      }

      // Base cases
      if (value <= 1) {
        const result = value;
        computedValues[value] = result;
        if (useMemo) {
          memoTable[value] = result;
        }
        
        steps.push({
          nodes: nodes.map(node => ({
            ...node,
            current: node.id === nodeId,
            computed: computedValues.hasOwnProperty(node.value),
            memoized: useMemo && memoTable.hasOwnProperty(node.value),
            result: computedValues[node.value]
          })),
          currentNode: nodeId || null,
          description: `Base case: fib(${value}) = ${result}`,
          memoTable: { ...memoTable },
          callStack: [...callStack],
          computedValues: { ...computedValues }
        });
        
        callStack.pop();
        return result;
      }

      // Find child nodes for recursive calls
      const leftChildId = nodes.find(node => 
        node.value === value - 1 && 
        Math.abs(node.x - (nodes.find(n => n.id === nodeId)?.x || 0)) < 100
      )?.id;
      
      const rightChildId = nodes.find(node => 
        node.value === value - 2 && 
        Math.abs(node.x - (nodes.find(n => n.id === nodeId)?.x || 0)) < 100
      )?.id;

      // Recursive calls
      const left = fibonacci(value - 1, leftChildId);
      const right = fibonacci(value - 2, rightChildId);
      const result = left + right;
      
      computedValues[value] = result;
      if (useMemo) {
        memoTable[value] = result;
      }
      
      steps.push({
        nodes: nodes.map(node => ({
          ...node,
          current: node.id === nodeId,
          computed: computedValues.hasOwnProperty(node.value),
          memoized: useMemo && memoTable.hasOwnProperty(node.value),
          result: computedValues[node.value]
        })),
        currentNode: nodeId || null,
        description: `fib(${value}) = fib(${value-1}) + fib(${value-2}) = ${left} + ${right} = ${result}${useMemo ? ' - Stored in memo table' : ''}`,
        memoTable: { ...memoTable },
        callStack: [...callStack],
        computedValues: { ...computedValues }
      });
      
      callStack.pop();
      return result;
    };

    // Start computation
    const rootNodeId = nodes.find(node => node.value === n)?.id;
    const finalResult = fibonacci(n, rootNodeId);

    // Final state
    steps.push({
      nodes: nodes.map(node => ({
        ...node,
        current: false,
        computed: true,
        memoized: useMemo && memoTable.hasOwnProperty(node.value),
        result: computedValues[node.value]
      })),
      currentNode: null,
      description: `Final result: Fibonacci(${n}) = ${finalResult}`,
      memoTable: { ...memoTable },
      callStack: [],
      computedValues: { ...computedValues }
    });

    return steps;
  }, [generateTreeNodes]);

  const initializeVisualization = useCallback(() => {
    const newSteps = generateSteps(targetNumber, showMemoization);
    setSteps(newSteps);
    setCurrentStep(0);
    setIsPlaying(false);
    onStepChange?.(0, newSteps.length);
  }, [targetNumber, showMemoization, generateSteps, onStepChange]);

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

  const getNodeColor = (node: TreeNode) => {
    if (node.current) return '#ef4444'; // red
    if (node.memoized) return '#8b5cf6'; // purple
    if (node.computed) return '#10b981'; // green
    return '#6b7280'; // gray
  };

  const getNodeBorderColor = (node: TreeNode) => {
    if (node.current) return '#dc2626';
    if (node.memoized) return '#7c3aed';
    if (node.computed) return '#059669';
    return '#374151';
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
      <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Target Number (n): {targetNumber}
          </label>
          <input
            type="range"
            min="3"
            max="8"
            value={targetNumber}
            onChange={(e) => setTargetNumber(parseInt(e.target.value))}
            className="w-full"
          />
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Range: 3-8 (larger values create complex trees)
          </div>
        </div>
        <div className="flex items-center">
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={showMemoization}
              onChange={(e) => setShowMemoization(e.target.checked)}
              className="rounded"
            />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Use Memoization
            </span>
          </label>
        </div>
      </div>

      <div className="mb-6">
        <button
          onClick={initializeVisualization}
          className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          Reset Visualization
        </button>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Animation Speed: {speed}ms
        </label>
        <input
          type="range"
          min="500"
          max="2000"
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
          <div className="text-center">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">
              {currentStepData.description}
            </h3>
          </div>

          <div className="flex justify-center">
            <svg width="800" height="400" className="border border-gray-300 dark:border-gray-600 rounded-lg">
              {/* Render edges */}
              {currentStepData.nodes.map((node) => {
                const childNodes = currentStepData.nodes.filter(child => 
                  (child.value === node.value - 1 || child.value === node.value - 2) &&
                  Math.abs(child.y - node.y) === 80 &&
                  Math.abs(child.x - node.x) < 150
                );
                
                return childNodes.map((child, index) => (
                  <line
                    key={`edge-${node.id}-${child.id}`}
                    x1={node.x}
                    y1={node.y + 20}
                    x2={child.x}
                    y2={child.y - 20}
                    stroke="#d1d5db"
                    strokeWidth={2}
                    className="transition-all duration-300"
                  />
                ));
              })}
              
              {/* Render nodes */}
              {currentStepData.nodes.map((node) => (
                <g key={node.id}>
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={20}
                    fill={getNodeColor(node)}
                    stroke={getNodeBorderColor(node)}
                    strokeWidth={3}
                    className="transition-all duration-300"
                  />
                  <text
                    x={node.x}
                    y={node.y - 5}
                    textAnchor="middle"
                    dy="0.35em"
                    fill="white"
                    fontSize="12"
                    fontWeight="bold"
                  >
                    {node.value}
                  </text>
                  {node.result !== undefined && (
                    <text
                      x={node.x}
                      y={node.y + 8}
                      textAnchor="middle"
                      dy="0.35em"
                      fill="white"
                      fontSize="10"
                    >
                      ={node.result}
                    </text>
                  )}
                </g>
              ))}
            </svg>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg">
              <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">Call Stack</h4>
              <div className="space-y-2">
                {currentStepData.callStack.length === 0 ? (
                  <div className="text-gray-500 dark:text-gray-400 italic">Empty</div>
                ) : (
                  currentStepData.callStack.map((value, index) => (
                    <div
                      key={`stack-${index}`}
                      className="bg-blue-500 text-white px-3 py-2 rounded-md font-medium"
                    >
                      fib({value})
                    </div>
                  )).reverse()
                )}
              </div>
            </div>
            
            {showMemoization && (
              <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg">
                <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">Memo Table</h4>
                <div className="space-y-2">
                  {Object.keys(currentStepData.memoTable).length === 0 ? (
                    <div className="text-gray-500 dark:text-gray-400 italic">Empty</div>
                  ) : (
                    Object.entries(currentStepData.memoTable)
                      .sort(([a], [b]) => parseInt(a) - parseInt(b))
                      .map(([key, value]) => (
                        <div
                          key={`memo-${key}`}
                          className="bg-purple-500 text-white px-3 py-2 rounded-md font-medium flex justify-between"
                        >
                          <span>fib({key})</span>
                          <span>= {value}</span>
                        </div>
                      ))
                  )}
                </div>
              </div>
            )}
            
            <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg">
              <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">Computed Values</h4>
              <div className="space-y-2">
                {Object.keys(currentStepData.computedValues).length === 0 ? (
                  <div className="text-gray-500 dark:text-gray-400 italic">None</div>
                ) : (
                  Object.entries(currentStepData.computedValues)
                    .sort(([a], [b]) => parseInt(a) - parseInt(b))
                    .map(([key, value]) => (
                      <div
                        key={`computed-${key}`}
                        className="bg-green-500 text-white px-3 py-2 rounded-md font-medium flex justify-between"
                      >
                        <span>fib({key})</span>
                        <span>= {value}</span>
                      </div>
                    ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="mt-8 p-4 bg-gray-100 dark:bg-gray-700 rounded-lg">
        <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">Legend</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-gray-500 rounded-full"></div>
            <span className="text-gray-700 dark:text-gray-300">Not computed</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-red-500 rounded-full"></div>
            <span className="text-gray-700 dark:text-gray-300">Current call</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-500 rounded-full"></div>
            <span className="text-gray-700 dark:text-gray-300">Computed</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-purple-500 rounded-full"></div>
            <span className="text-gray-700 dark:text-gray-300">Memoized</span>
          </div>
        </div>
      </div>

      <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900 rounded-lg">
        <h4 className="text-lg font-semibold text-blue-800 dark:text-blue-200 mb-2">Algorithm Explanation</h4>
        <div className="text-sm text-blue-700 dark:text-blue-300 space-y-2">
          <p><strong>Without Memoization:</strong> Each recursive call computes the same values multiple times, leading to exponential time complexity O(2^n).</p>
          <p><strong>With Memoization:</strong> Previously computed values are stored and reused, reducing time complexity to O(n) with O(n) space complexity.</p>
          <p><strong>Base Cases:</strong> fib(0) = 0, fib(1) = 1</p>
          <p><strong>Recursive Formula:</strong> fib(n) = fib(n-1) + fib(n-2)</p>
        </div>
      </div>
    </div>
  );
};

export default FibonacciVisualization;