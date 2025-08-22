import { useEffect, useState, useCallback } from 'react';
import { Algorithm, AnimationState } from '@/types/algorithm';

interface QuickSortVisualizationProps {
  algorithm: Algorithm;
  animationState: AnimationState;
  setAnimationState: (state: AnimationState | ((prev: AnimationState) => AnimationState)) => void;
  customInput: string;
}

interface SortStep {
  array: number[];
  pivot: number | null;
  left: number | null;
  right: number | null;
  comparing: [number, number] | null;
  swapped: boolean;
  partitioned: boolean;
  completed: boolean;
  description: string;
  sortedElements: number[];
  currentRange: [number, number] | null;
}

export default function QuickSortVisualization({
  algorithm,
  animationState,
  setAnimationState,
  customInput
}: QuickSortVisualizationProps) {
  const [originalArray, setOriginalArray] = useState<number[]>([64, 34, 25, 12, 22, 11, 90]);
  const [currentArray, setCurrentArray] = useState<number[]>([64, 34, 25, 12, 22, 11, 90]);
  const [steps, setSteps] = useState<SortStep[]>([]);
  const [pivot, setPivot] = useState<number | null>(null);
  const [left, setLeft] = useState<number | null>(null);
  const [right, setRight] = useState<number | null>(null);
  const [comparing, setComparing] = useState<[number, number] | null>(null);
  const [sortedElements, setSortedElements] = useState<number[]>([]);
  const [currentRange, setCurrentRange] = useState<[number, number] | null>(null);
  const [swapCount, setSwapCount] = useState<number>(0);
  const [completed, setCompleted] = useState<boolean>(false);

  // Parse input data
  useEffect(() => {
    if (customInput.trim()) {
      try {
        const newArray = customInput.split(',').map(s => parseInt(s.trim())).filter(n => !isNaN(n));
        if (newArray.length > 0) {
          setOriginalArray(newArray);
          setCurrentArray([...newArray]);
        }
      } catch (error) {
        console.error('Invalid input format');
      }
    }
  }, [customInput]);

  // Generate steps for quick sort
  const generateSteps = useCallback(() => {
    const newSteps: SortStep[] = [];
    const arr = [...originalArray];
    const sortedIndices: number[] = [];
    let totalSwaps = 0;
    
    // Initial state
    newSteps.push({
      array: [...arr],
      pivot: null,
      left: null,
      right: null,
      comparing: null,
      swapped: false,
      partitioned: false,
      completed: false,
      description: 'Starting Quick Sort - divide and conquer approach',
      sortedElements: [],
      currentRange: [0, arr.length - 1]
    });
    
    const quickSort = (low: number, high: number) => {
      if (low < high) {
        // Choose pivot (last element)
        const pivotIndex = high;
        const pivotValue = arr[pivotIndex];
        
        newSteps.push({
          array: [...arr],
          pivot: pivotIndex,
          left: null,
          right: null,
          comparing: null,
          swapped: false,
          partitioned: false,
          completed: false,
          description: `Partitioning range [${low}, ${high}]. Pivot: ${pivotValue} at index ${pivotIndex}`,
          sortedElements: [...sortedIndices],
          currentRange: [low, high]
        });
        
        // Partition the array
        let i = low - 1;
        
        for (let j = low; j < high; j++) {
          // Compare with pivot
          newSteps.push({
            array: [...arr],
            pivot: pivotIndex,
            left: i >= low ? i : null,
            right: j,
            comparing: [j, pivotIndex],
            swapped: false,
            partitioned: false,
            completed: false,
            description: `Comparing ${arr[j]} with pivot ${pivotValue}`,
            sortedElements: [...sortedIndices],
            currentRange: [low, high]
          });
          
          if (arr[j] < pivotValue) {
            i++;
            if (i !== j) {
              // Swap elements
              [arr[i], arr[j]] = [arr[j], arr[i]];
              totalSwaps++;
              
              newSteps.push({
                array: [...arr],
                pivot: pivotIndex,
                left: i,
                right: j,
                comparing: [i, j],
                swapped: true,
                partitioned: false,
                completed: false,
                description: `${arr[i]} < ${pivotValue}, swapped elements at indices ${i} and ${j}`,
                sortedElements: [...sortedIndices],
                currentRange: [low, high]
              });
            } else {
              newSteps.push({
                array: [...arr],
                pivot: pivotIndex,
                left: i,
                right: j,
                comparing: null,
                swapped: false,
                partitioned: false,
                completed: false,
                description: `${arr[j]} < ${pivotValue}, element already in correct position`,
                sortedElements: [...sortedIndices],
                currentRange: [low, high]
              });
            }
          } else {
            newSteps.push({
              array: [...arr],
              pivot: pivotIndex,
              left: i >= low ? i : null,
              right: j,
              comparing: null,
              swapped: false,
              partitioned: false,
              completed: false,
              description: `${arr[j]} ≥ ${pivotValue}, no swap needed`,
              sortedElements: [...sortedIndices],
              currentRange: [low, high]
            });
          }
        }
        
        // Place pivot in correct position
        const finalPivotPos = i + 1;
        if (finalPivotPos !== pivotIndex) {
          [arr[finalPivotPos], arr[pivotIndex]] = [arr[pivotIndex], arr[finalPivotPos]];
          totalSwaps++;
        }
        
        // Mark pivot as sorted
        sortedIndices.push(finalPivotPos);
        
        newSteps.push({
          array: [...arr],
          pivot: finalPivotPos,
          left: null,
          right: null,
          comparing: null,
          swapped: finalPivotPos !== pivotIndex,
          partitioned: true,
          completed: false,
          description: `Pivot ${pivotValue} placed at final position ${finalPivotPos}. Partitioning complete.`,
          sortedElements: [...sortedIndices],
          currentRange: [low, high]
        });
        
        // Recursively sort left and right partitions
        quickSort(low, finalPivotPos - 1);
        quickSort(finalPivotPos + 1, high);
      } else if (low === high) {
        // Single element is already sorted
        if (!sortedIndices.includes(low)) {
          sortedIndices.push(low);
          newSteps.push({
            array: [...arr],
            pivot: null,
            left: null,
            right: null,
            comparing: null,
            swapped: false,
            partitioned: false,
            completed: false,
            description: `Single element at index ${low} is already in correct position`,
            sortedElements: [...sortedIndices],
            currentRange: [low, high]
          });
        }
      }
    };
    
    quickSort(0, arr.length - 1);
    
    // Final sorted state
    newSteps.push({
      array: [...arr],
      pivot: null,
      left: null,
      right: null,
      comparing: null,
      swapped: false,
      partitioned: false,
      completed: true,
      description: `Quick Sort completed! Array sorted in ${totalSwaps} swaps.`,
      sortedElements: Array.from({ length: arr.length }, (_, i) => i),
      currentRange: null
    });
    
    setSteps(newSteps);
    setSwapCount(totalSwaps);
    setAnimationState(prev => ({ ...prev, totalSteps: newSteps.length }));
  }, [originalArray, setAnimationState]);

  // Initialize steps when array changes
  useEffect(() => {
    generateSteps();
    setPivot(null);
    setLeft(null);
    setRight(null);
    setComparing(null);
    setSortedElements([]);
    setCurrentRange(null);
    setCompleted(false);
    setAnimationState(prev => ({ ...prev, currentStep: 0 }));
  }, [generateSteps]);

  // Handle animation step changes
  useEffect(() => {
    if (steps.length > 0 && animationState.currentStep < steps.length) {
      const currentStep = steps[animationState.currentStep];
      setCurrentArray(currentStep.array);
      setPivot(currentStep.pivot);
      setLeft(currentStep.left);
      setRight(currentStep.right);
      setComparing(currentStep.comparing);
      setSortedElements(currentStep.sortedElements);
      setCurrentRange(currentStep.currentRange);
      setCompleted(currentStep.completed);
    }
  }, [animationState.currentStep, steps]);

  // Auto-play animation
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (animationState.isPlaying && animationState.currentStep < steps.length - 1) {
      interval = setInterval(() => {
        setAnimationState(prev => ({
          ...prev,
          currentStep: prev.currentStep + 1
        }));
      }, animationState.speed);
    } else if (animationState.currentStep >= steps.length - 1) {
      setAnimationState(prev => ({ ...prev, isPlaying: false }));
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [animationState.isPlaying, animationState.currentStep, animationState.speed, steps.length, setAnimationState]);

  const getElementColor = (index: number) => {
    if (completed || sortedElements.includes(index)) {
      return 'bg-green-500 text-white border-green-600'; // Sorted
    } else if (index === pivot) {
      return 'bg-purple-500 text-white border-purple-600'; // Pivot
    } else if (comparing && comparing.includes(index)) {
      const currentStep = steps[animationState.currentStep];
      if (currentStep?.swapped) {
        return 'bg-red-400 text-white border-red-500'; // Being swapped
      } else {
        return 'bg-yellow-400 text-gray-900 border-yellow-500'; // Being compared
      }
    } else if (index === left) {
      return 'bg-blue-400 text-white border-blue-500'; // Left pointer
    } else if (index === right) {
      return 'bg-orange-400 text-white border-orange-500'; // Right pointer
    } else if (currentRange && index >= currentRange[0] && index <= currentRange[1]) {
      return 'bg-gray-300 text-gray-700 border-gray-400'; // In current partition
    } else {
      return 'bg-gray-200 text-gray-500 border-gray-300'; // Outside current partition
    }
  };

  const getBarHeight = (value: number) => {
    const maxValue = Math.max(...currentArray);
    const minHeight = 40;
    const maxHeight = 200;
    return minHeight + (value / maxValue) * (maxHeight - minHeight);
  };

  const currentStep = steps[animationState.currentStep];

  return (
    <div className="w-full">
      {/* Algorithm Info */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center space-x-4 bg-gray-100 dark:bg-gray-700 rounded-lg p-4">
          <span className="text-lg font-medium text-gray-700 dark:text-gray-300">
            Quick Sort Progress:
          </span>
          {currentRange && (
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600 dark:text-gray-400">Current Range:</span>
              <span className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-1 rounded">
                [{currentRange[0]}, {currentRange[1]}]
              </span>
            </div>
          )}
          {pivot !== null && (
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600 dark:text-gray-400">Pivot:</span>
              <span className="bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 px-2 py-1 rounded">
                {currentArray[pivot]} (index {pivot})
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Array Visualization - Bars */}
      <div className="flex items-end justify-center gap-2 mb-8 h-64">
        {currentArray.map((value, index) => (
          <div key={index} className="flex flex-col items-center">
            <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">
              {value}
            </div>
            <div
              className={`w-12 rounded-t-lg border-2 flex items-end justify-center text-xs font-semibold transition-all duration-300 ${
                getElementColor(index)
              }`}
              style={{ height: `${getBarHeight(value)}px` }}
            >
              <span className="mb-1">{index}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Array Visualization - Boxes */}
      <div className="flex flex-wrap justify-center gap-2 mb-8">
        {currentArray.map((value, index) => (
          <div key={index} className="flex flex-col items-center">
            <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">
              {index}
            </div>
            <div
              className={`w-16 h-16 rounded-lg border-2 flex items-center justify-center text-lg font-semibold transition-all duration-300 ${
                getElementColor(index)
              }`}
            >
              {value}
            </div>
            {/* Pointer indicators */}
            <div className="mt-1 h-4 flex items-center justify-center text-xs font-bold">
              {index === pivot && <span className="text-purple-600 dark:text-purple-400">P</span>}
              {index === left && <span className="text-blue-600 dark:text-blue-400">L</span>}
              {index === right && <span className="text-orange-600 dark:text-orange-400">R</span>}
            </div>
          </div>
        ))}
      </div>

      {/* Current Step Description */}
      <div className="text-center mb-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            Step {animationState.currentStep + 1}
          </h4>
          <p className="text-gray-600 dark:text-gray-300">
            {currentStep?.description || 'Ready to start quick sort'}
          </p>
          {completed && (
            <div className="mt-2 text-green-600 dark:text-green-400 font-semibold">
              🎉 Sorting completed!
            </div>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-4 text-sm mb-6">
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-gray-300 border border-gray-400 rounded"></div>
          <span className="text-gray-600 dark:text-gray-400">Current partition</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-purple-500 border border-purple-600 rounded"></div>
          <span className="text-gray-600 dark:text-gray-400">Pivot</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-blue-400 border border-blue-500 rounded"></div>
          <span className="text-gray-600 dark:text-gray-400">Left pointer</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-orange-400 border border-orange-500 rounded"></div>
          <span className="text-gray-600 dark:text-gray-400">Right pointer</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-yellow-400 border border-yellow-500 rounded"></div>
          <span className="text-gray-600 dark:text-gray-400">Comparing</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-red-400 border border-red-500 rounded"></div>
          <span className="text-gray-600 dark:text-gray-400">Swapping</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-green-500 border border-green-600 rounded"></div>
          <span className="text-gray-600 dark:text-gray-400">Sorted</span>
        </div>
      </div>

      {/* Algorithm Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {animationState.currentStep + 1}
          </div>
          <div className="text-sm text-blue-600 dark:text-blue-400">Total Steps</div>
        </div>
        <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-green-600 dark:text-green-400">
            {swapCount}
          </div>
          <div className="text-sm text-green-600 dark:text-green-400">Total Swaps</div>
        </div>
        <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
            O(n log n)
          </div>
          <div className="text-sm text-purple-600 dark:text-purple-400">Avg Time Complexity</div>
        </div>
        <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
            {sortedElements.length}
          </div>
          <div className="text-sm text-orange-600 dark:text-orange-400">Elements Sorted</div>
        </div>
      </div>

      {/* Algorithm Explanation */}
      <div className="mt-6 text-center">
        <div className="inline-flex items-center space-x-2 bg-blue-50 dark:bg-blue-900/20 text-blue-800 dark:text-blue-200 px-4 py-2 rounded-lg">
          <span className="text-sm">
            💡 Quick Sort: Divide-and-conquer algorithm that partitions array around a pivot element
          </span>
        </div>
      </div>
    </div>
  );
}