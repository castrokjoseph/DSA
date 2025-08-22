import React, { useState, useEffect, useCallback } from 'react';
import { Play, Pause, RotateCcw, SkipForward, SkipBack, Shuffle } from 'lucide-react';

interface HeapSortVisualizationProps {
  onStepChange?: (step: number, totalSteps: number) => void;
}

interface HeapSortStep {
  array: number[];
  heapSize: number;
  comparing: number[];
  swapping: number[];
  sorted: number[];
  currentIndex: number;
  description: string;
  phase: 'building' | 'sorting' | 'complete';
}

const HeapSortVisualization: React.FC<HeapSortVisualizationProps> = ({ onStepChange }) => {
  const [array, setArray] = useState<number[]>([64, 34, 25, 12, 22, 11, 90]);
  const [steps, setSteps] = useState<HeapSortStep[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(800);
  const [arraySize, setArraySize] = useState(7);

  const generateRandomArray = useCallback(() => {
    const newArray = Array.from({ length: arraySize }, () => Math.floor(Math.random() * 99) + 1);
    setArray(newArray);
  }, [arraySize]);

  const heapify = (arr: number[], n: number, i: number, steps: HeapSortStep[], heapSize: number, sorted: number[], phase: 'building' | 'sorting') => {
    let largest = i;
    const left = 2 * i + 1;
    const right = 2 * i + 2;

    steps.push({
      array: [...arr],
      heapSize,
      comparing: [i],
      swapping: [],
      sorted: [...sorted],
      currentIndex: i,
      description: `Heapify at index ${i}. Check if it satisfies max-heap property.`,
      phase
    });

    // Compare with left child
    if (left < n) {
      steps.push({
        array: [...arr],
        heapSize,
        comparing: [i, left],
        swapping: [],
        sorted: [...sorted],
        currentIndex: i,
        description: `Compare parent ${arr[i]} at index ${i} with left child ${arr[left]} at index ${left}.`,
        phase
      });

      if (arr[left] > arr[largest]) {
        largest = left;
        steps.push({
          array: [...arr],
          heapSize,
          comparing: [left],
          swapping: [],
          sorted: [...sorted],
          currentIndex: left,
          description: `Left child ${arr[left]} is larger. Update largest to index ${left}.`,
          phase
        });
      }
    }

    // Compare with right child
    if (right < n) {
      steps.push({
        array: [...arr],
        heapSize,
        comparing: [largest, right],
        swapping: [],
        sorted: [...sorted],
        currentIndex: largest,
        description: `Compare current largest ${arr[largest]} at index ${largest} with right child ${arr[right]} at index ${right}.`,
        phase
      });

      if (arr[right] > arr[largest]) {
        largest = right;
        steps.push({
          array: [...arr],
          heapSize,
          comparing: [right],
          swapping: [],
          sorted: [...sorted],
          currentIndex: right,
          description: `Right child ${arr[right]} is larger. Update largest to index ${right}.`,
          phase
        });
      }
    }

    // If largest is not root, swap and continue heapifying
    if (largest !== i) {
      steps.push({
        array: [...arr],
        heapSize,
        comparing: [],
        swapping: [i, largest],
        sorted: [...sorted],
        currentIndex: i,
        description: `Swap ${arr[i]} at index ${i} with ${arr[largest]} at index ${largest} to maintain max-heap property.`,
        phase
      });

      [arr[i], arr[largest]] = [arr[largest], arr[i]];

      steps.push({
        array: [...arr],
        heapSize,
        comparing: [],
        swapping: [],
        sorted: [...sorted],
        currentIndex: largest,
        description: `Swapped! Now recursively heapify the affected subtree at index ${largest}.`,
        phase
      });

      heapify(arr, n, largest, steps, heapSize, sorted, phase);
    } else {
      steps.push({
        array: [...arr],
        heapSize,
        comparing: [],
        swapping: [],
        sorted: [...sorted],
        currentIndex: i,
        description: `No swap needed. Subtree at index ${i} already satisfies max-heap property.`,
        phase
      });
    }
  };

  const generateSteps = useCallback((inputArray: number[]): HeapSortStep[] => {
    const steps: HeapSortStep[] = [];
    const arr = [...inputArray];
    const n = arr.length;
    const sorted: number[] = [];

    // Initial state
    steps.push({
      array: [...arr],
      heapSize: n,
      comparing: [],
      swapping: [],
      sorted: [],
      currentIndex: -1,
      description: 'Initial array. We will first build a max-heap, then repeatedly extract the maximum.',
      phase: 'building'
    });

    // Build max heap (rearrange array)
    steps.push({
      array: [...arr],
      heapSize: n,
      comparing: [],
      swapping: [],
      sorted: [],
      currentIndex: -1,
      description: 'Phase 1: Building max-heap. Start from the last non-leaf node and heapify downwards.',
      phase: 'building'
    });

    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
      steps.push({
        array: [...arr],
        heapSize: n,
        comparing: [i],
        swapping: [],
        sorted: [],
        currentIndex: i,
        description: `Building heap: Process node at index ${i} (value: ${arr[i]}).`,
        phase: 'building'
      });
      heapify(arr, n, i, steps, n, sorted, 'building');
    }

    steps.push({
      array: [...arr],
      heapSize: n,
      comparing: [],
      swapping: [],
      sorted: [],
      currentIndex: -1,
      description: 'Max-heap built! The largest element is now at the root (index 0).',
      phase: 'building'
    });

    // Extract elements from heap one by one
    steps.push({
      array: [...arr],
      heapSize: n,
      comparing: [],
      swapping: [],
      sorted: [],
      currentIndex: -1,
      description: 'Phase 2: Sorting. Repeatedly move the maximum element to the end and heapify the remaining elements.',
      phase: 'sorting'
    });

    for (let i = n - 1; i > 0; i--) {
      steps.push({
        array: [...arr],
        heapSize: i + 1,
        comparing: [],
        swapping: [0, i],
        sorted: [...sorted],
        currentIndex: 0,
        description: `Move maximum element ${arr[0]} from root to position ${i}. This element is now in its final sorted position.`,
        phase: 'sorting'
      });

      // Move current root to end
      [arr[0], arr[i]] = [arr[i], arr[0]];
      sorted.unshift(i); // Add to beginning since we're sorting in ascending order

      steps.push({
        array: [...arr],
        heapSize: i,
        comparing: [],
        swapping: [],
        sorted: [...sorted],
        currentIndex: 0,
        description: `Swapped! Element ${arr[i]} is now sorted. Heap size reduced to ${i}. Heapify the root to restore max-heap property.`,
        phase: 'sorting'
      });

      // Call heapify on the reduced heap
      heapify(arr, i, 0, steps, i, sorted, 'sorting');
    }

    // Mark the last element as sorted
    sorted.unshift(0);
    steps.push({
      array: [...arr],
      heapSize: 0,
      comparing: [],
      swapping: [],
      sorted: [...sorted],
      currentIndex: -1,
      description: 'Heap sort complete! All elements are now in ascending order.',
      phase: 'complete'
    });

    return steps;
  }, []);

  const initializeVisualization = useCallback(() => {
    const newSteps = generateSteps(array);
    setSteps(newSteps);
    setCurrentStep(0);
    setIsPlaying(false);
    onStepChange?.(0, newSteps.length);
  }, [array, generateSteps, onStepChange]);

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

  const updateArrayValue = (index: number, value: string) => {
    const newValue = parseInt(value) || 0;
    if (newValue >= 1 && newValue <= 99) {
      const newArray = [...array];
      newArray[index] = newValue;
      setArray(newArray);
    }
  };

  const currentStepData = steps[currentStep];

  const getBarColor = (index: number) => {
    if (!currentStepData) return 'bg-blue-500';
    
    if (currentStepData.sorted.includes(index)) {
      return 'bg-green-500';
    }
    if (currentStepData.swapping.includes(index)) {
      return 'bg-red-500';
    }
    if (currentStepData.comparing.includes(index)) {
      return 'bg-yellow-500';
    }
    if (index >= currentStepData.heapSize) {
      return 'bg-gray-400';
    }
    return 'bg-blue-500';
  };

  const getPhaseColor = (phase: string) => {
    switch (phase) {
      case 'building': return 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200';
      case 'sorting': return 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200';
      case 'complete': return 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200';
      default: return 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200';
    }
  };

  // Helper function to get parent, left child, right child indices
  const getParent = (i: number) => Math.floor((i - 1) / 2);
  const getLeftChild = (i: number) => 2 * i + 1;
  const getRightChild = (i: number) => 2 * i + 2;

  return (
    <div className="w-full max-w-6xl mx-auto p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
      <div className="mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Array Size: {arraySize}
            </label>
            <input
              type="range"
              min="5"
              max="10"
              value={arraySize}
              onChange={(e) => setArraySize(parseInt(e.target.value))}
              className="w-full"
            />
          </div>
          <div className="flex items-end gap-2">
            <button
              onClick={generateRandomArray}
              className="px-4 py-2 bg-purple-500 text-white rounded-md hover:bg-purple-600 focus:outline-none focus:ring-2 focus:ring-purple-500 flex items-center gap-2"
            >
              <Shuffle size={16} />
              Random Array
            </button>
            <button
              onClick={initializeVisualization}
              className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Reset
            </button>
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Edit Array Values:
          </label>
          <div className="flex flex-wrap gap-2">
            {array.map((value, index) => (
              <input
                key={index}
                type="number"
                min="1"
                max="99"
                value={value}
                onChange={(e) => updateArrayValue(index, e.target.value)}
                className="w-16 px-2 py-1 text-center border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              />
            ))}
          </div>
        </div>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Animation Speed: {speed}ms
        </label>
        <input
          type="range"
          min="200"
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
          {/* Phase indicator */}
          <div className={`p-3 rounded-lg text-center ${getPhaseColor(currentStepData.phase)}`}>
            <h3 className="text-lg font-semibold mb-1">
              Phase: {currentStepData.phase === 'building' ? 'Building Max-Heap' : 
                      currentStepData.phase === 'sorting' ? 'Sorting' : 'Complete'}
            </h3>
            <p className="text-sm">{currentStepData.description}</p>
          </div>

          {/* Array visualization */}
          <div className="bg-gray-100 dark:bg-gray-700 p-6 rounded-lg">
            <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4 text-center">Array Visualization</h4>
            <div className="flex justify-center items-end gap-2 mb-4" style={{ height: '200px' }}>
              {currentStepData.array.map((value, index) => (
                <div key={index} className="flex flex-col items-center">
                  <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                    {index}
                  </div>
                  <div
                    className={`transition-all duration-300 rounded-t-md flex items-end justify-center text-white font-bold text-sm ${getBarColor(index)}`}
                    style={{
                      height: `${(value / Math.max(...currentStepData.array)) * 150}px`,
                      width: '40px',
                      minHeight: '20px'
                    }}
                  >
                    {value}
                  </div>
                </div>
              ))}
            </div>
            
            {/* Heap size indicator */}
            <div className="text-center text-sm text-gray-600 dark:text-gray-400">
              Heap Size: {currentStepData.heapSize} | 
              Sorted Elements: {currentStepData.sorted.length}
            </div>
          </div>

          {/* Tree visualization */}
          <div className="bg-gray-100 dark:bg-gray-700 p-6 rounded-lg">
            <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4 text-center">Heap Tree Structure</h4>
            <div className="flex justify-center">
              <svg width="600" height="300" className="border border-gray-300 dark:border-gray-600 rounded-lg">
                {/* Render tree edges */}
                {currentStepData.array.slice(0, currentStepData.heapSize).map((_, index) => {
                  const leftChild = getLeftChild(index);
                  const rightChild = getRightChild(index);
                  const level = Math.floor(Math.log2(index + 1));
                  const positionInLevel = index - (Math.pow(2, level) - 1);
                  const totalInLevel = Math.pow(2, level);
                  const x = 300 + (positionInLevel - totalInLevel / 2 + 0.5) * (400 / totalInLevel);
                  const y = 50 + level * 60;
                  
                  const edges = [];
                  
                  if (leftChild < currentStepData.heapSize) {
                    const leftLevel = Math.floor(Math.log2(leftChild + 1));
                    const leftPosInLevel = leftChild - (Math.pow(2, leftLevel) - 1);
                    const leftTotalInLevel = Math.pow(2, leftLevel);
                    const leftX = 300 + (leftPosInLevel - leftTotalInLevel / 2 + 0.5) * (400 / leftTotalInLevel);
                    const leftY = 50 + leftLevel * 60;
                    
                    edges.push(
                      <line
                        key={`edge-${index}-${leftChild}`}
                        x1={x}
                        y1={y + 15}
                        x2={leftX}
                        y2={leftY - 15}
                        stroke="#d1d5db"
                        strokeWidth={2}
                      />
                    );
                  }
                  
                  if (rightChild < currentStepData.heapSize) {
                    const rightLevel = Math.floor(Math.log2(rightChild + 1));
                    const rightPosInLevel = rightChild - (Math.pow(2, rightLevel) - 1);
                    const rightTotalInLevel = Math.pow(2, rightLevel);
                    const rightX = 300 + (rightPosInLevel - rightTotalInLevel / 2 + 0.5) * (400 / rightTotalInLevel);
                    const rightY = 50 + rightLevel * 60;
                    
                    edges.push(
                      <line
                        key={`edge-${index}-${rightChild}`}
                        x1={x}
                        y1={y + 15}
                        x2={rightX}
                        y2={rightY - 15}
                        stroke="#d1d5db"
                        strokeWidth={2}
                      />
                    );
                  }
                  
                  return edges;
                })}
                
                {/* Render tree nodes */}
                {currentStepData.array.slice(0, currentStepData.heapSize).map((value, index) => {
                  const level = Math.floor(Math.log2(index + 1));
                  const positionInLevel = index - (Math.pow(2, level) - 1);
                  const totalInLevel = Math.pow(2, level);
                  const x = 300 + (positionInLevel - totalInLevel / 2 + 0.5) * (400 / totalInLevel);
                  const y = 50 + level * 60;
                  
                  let fillColor = '#6b7280'; // gray
                  if (currentStepData.sorted.includes(index)) fillColor = '#10b981'; // green
                  else if (currentStepData.swapping.includes(index)) fillColor = '#ef4444'; // red
                  else if (currentStepData.comparing.includes(index)) fillColor = '#f59e0b'; // yellow
                  else if (index < currentStepData.heapSize) fillColor = '#3b82f6'; // blue
                  
                  return (
                    <g key={`node-${index}`}>
                      <circle
                        cx={x}
                        cy={y}
                        r={15}
                        fill={fillColor}
                        stroke="#374151"
                        strokeWidth={2}
                        className="transition-all duration-300"
                      />
                      <text
                        x={x}
                        y={y}
                        textAnchor="middle"
                        dy="0.35em"
                        fill="white"
                        fontSize="12"
                        fontWeight="bold"
                      >
                        {value}
                      </text>
                      <text
                        x={x}
                        y={y + 25}
                        textAnchor="middle"
                        dy="0.35em"
                        fill="#6b7280"
                        fontSize="10"
                      >
                        {index}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Current operation info */}
          {(currentStepData.comparing.length > 0 || currentStepData.swapping.length > 0) && (
            <div className="bg-blue-100 dark:bg-blue-900 p-4 rounded-lg">
              <h4 className="text-lg font-semibold text-blue-800 dark:text-blue-200 mb-2">Current Operation</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {currentStepData.comparing.length > 0 && (
                  <div>
                    <div className="font-semibold text-blue-700 dark:text-blue-300">Comparing:</div>
                    <div className="flex gap-2">
                      {currentStepData.comparing.map(index => (
                        <div key={index} className="bg-yellow-500 text-white px-3 py-1 rounded-md">
                          Index {index}: {currentStepData.array[index]}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {currentStepData.swapping.length > 0 && (
                  <div>
                    <div className="font-semibold text-blue-700 dark:text-blue-300">Swapping:</div>
                    <div className="flex gap-2">
                      {currentStepData.swapping.map(index => (
                        <div key={index} className="bg-red-500 text-white px-3 py-1 rounded-md">
                          Index {index}: {currentStepData.array[index]}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="mt-8 p-4 bg-gray-100 dark:bg-gray-700 rounded-lg">
        <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">Legend</h4>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-blue-500 rounded"></div>
            <span className="text-gray-700 dark:text-gray-300">In Heap</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-yellow-500 rounded"></div>
            <span className="text-gray-700 dark:text-gray-300">Comparing</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-red-500 rounded"></div>
            <span className="text-gray-700 dark:text-gray-300">Swapping</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-500 rounded"></div>
            <span className="text-gray-700 dark:text-gray-300">Sorted</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-gray-400 rounded"></div>
            <span className="text-gray-700 dark:text-gray-300">Out of Heap</span>
          </div>
        </div>
      </div>

      <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900 rounded-lg">
        <h4 className="text-lg font-semibold text-blue-800 dark:text-blue-200 mb-2">Algorithm Explanation</h4>
        <div className="text-sm text-blue-700 dark:text-blue-300 space-y-2">
          <p><strong>Phase 1 - Build Max-Heap:</strong> Convert the array into a max-heap by calling heapify on all non-leaf nodes from bottom to top.</p>
          <p><strong>Phase 2 - Sort:</strong> Repeatedly extract the maximum element (root) and place it at the end, then heapify the remaining elements.</p>
          <p><strong>Time Complexity:</strong> O(n log n) - Building heap: O(n), Sorting: O(n log n)</p>
          <p><strong>Space Complexity:</strong> O(1) - In-place sorting algorithm</p>
          <p><strong>Max-Heap Property:</strong> Parent node ≥ both children nodes</p>
        </div>
      </div>
    </div>
  );
};

export default HeapSortVisualization;