import { useEffect, useState, useCallback } from 'react';
import { Algorithm, AnimationState } from '@/types/algorithm';

interface BubbleSortVisualizationProps {
  algorithm: Algorithm;
  animationState: AnimationState;
  setAnimationState: (state: AnimationState | ((prev: AnimationState) => AnimationState)) => void;
  customInput: string;
}

interface SortStep {
  array: number[];
  comparing: [number, number] | null;
  swapped: boolean;
  completed: boolean;
  description: string;
  pass: number;
  sortedElements: number[];
}

export default function BubbleSortVisualization({
  algorithm,
  animationState,
  setAnimationState,
  customInput
}: BubbleSortVisualizationProps) {
  const [originalArray, setOriginalArray] = useState<number[]>([64, 34, 25, 12, 22, 11, 90]);
  const [currentArray, setCurrentArray] = useState<number[]>([64, 34, 25, 12, 22, 11, 90]);
  const [steps, setSteps] = useState<SortStep[]>([]);
  const [comparing, setComparing] = useState<[number, number] | null>(null);
  const [sortedElements, setSortedElements] = useState<number[]>([]);
  const [swapCount, setSwapCount] = useState<number>(0);
  const [passCount, setPassCount] = useState<number>(0);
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

  // Generate steps for bubble sort
  const generateSteps = useCallback(() => {
    const newSteps: SortStep[] = [];
    const arr = [...originalArray];
    const n = arr.length;
    let totalSwaps = 0;
    const sortedIndices: number[] = [];
    
    // Initial state
    newSteps.push({
      array: [...arr],
      comparing: null,
      swapped: false,
      completed: false,
      description: 'Starting Bubble Sort - comparing adjacent elements',
      pass: 0,
      sortedElements: []
    });
    
    for (let pass = 0; pass < n - 1; pass++) {
      let swappedInPass = false;
      
      for (let i = 0; i < n - pass - 1; i++) {
        // Comparing step
        newSteps.push({
          array: [...arr],
          comparing: [i, i + 1],
          swapped: false,
          completed: false,
          description: `Pass ${pass + 1}: Comparing ${arr[i]} and ${arr[i + 1]}`,
          pass: pass + 1,
          sortedElements: [...sortedIndices]
        });
        
        if (arr[i] > arr[i + 1]) {
          // Swap elements
          [arr[i], arr[i + 1]] = [arr[i + 1], arr[i]];
          totalSwaps++;
          swappedInPass = true;
          
          // Swapping step
          newSteps.push({
            array: [...arr],
            comparing: [i, i + 1],
            swapped: true,
            completed: false,
            description: `Swapped ${arr[i + 1]} and ${arr[i]} (${arr[i]} > ${arr[i + 1]})`,
            pass: pass + 1,
            sortedElements: [...sortedIndices]
          });
        } else {
          // No swap needed
          newSteps.push({
            array: [...arr],
            comparing: [i, i + 1],
            swapped: false,
            completed: false,
            description: `No swap needed (${arr[i]} ≤ ${arr[i + 1]})`,
            pass: pass + 1,
            sortedElements: [...sortedIndices]
          });
        }
      }
      
      // Mark the last element of this pass as sorted
      sortedIndices.push(n - pass - 1);
      
      // End of pass
      newSteps.push({
        array: [...arr],
        comparing: null,
        swapped: false,
        completed: false,
        description: `Pass ${pass + 1} completed. Element ${arr[n - pass - 1]} is in its final position.`,
        pass: pass + 1,
        sortedElements: [...sortedIndices]
      });
      
      // If no swaps occurred, array is sorted
      if (!swappedInPass) {
        // Mark remaining elements as sorted
        for (let k = 0; k < n - pass - 1; k++) {
          if (!sortedIndices.includes(k)) {
            sortedIndices.push(k);
          }
        }
        break;
      }
    }
    
    // Mark first element as sorted if not already
    if (!sortedIndices.includes(0)) {
      sortedIndices.push(0);
    }
    
    // Final sorted state
    newSteps.push({
      array: [...arr],
      comparing: null,
      swapped: false,
      completed: true,
      description: `Bubble Sort completed! Array is now sorted in ${totalSwaps} swaps.`,
      pass: 0,
      sortedElements: sortedIndices.sort((a, b) => a - b)
    });
    
    setSteps(newSteps);
    setSwapCount(totalSwaps);
    setAnimationState(prev => ({ ...prev, totalSteps: newSteps.length }));
  }, [originalArray, setAnimationState]);

  // Initialize steps when array changes
  useEffect(() => {
    generateSteps();
    setComparing(null);
    setSortedElements([]);
    setCompleted(false);
    setPassCount(0);
    setAnimationState(prev => ({ ...prev, currentStep: 0 }));
  }, [generateSteps]);

  // Handle animation step changes
  useEffect(() => {
    if (steps.length > 0 && animationState.currentStep < steps.length) {
      const currentStep = steps[animationState.currentStep];
      setCurrentArray(currentStep.array);
      setComparing(currentStep.comparing);
      setSortedElements(currentStep.sortedElements);
      setCompleted(currentStep.completed);
      setPassCount(currentStep.pass);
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
    } else if (comparing && comparing.includes(index)) {
      const currentStep = steps[animationState.currentStep];
      if (currentStep?.swapped) {
        return 'bg-red-400 text-white border-red-500'; // Being swapped
      } else {
        return 'bg-yellow-400 text-gray-900 border-yellow-500'; // Being compared
      }
    } else {
      return 'bg-blue-200 text-gray-700 border-blue-400'; // Unsorted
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
            Bubble Sort Progress:
          </span>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">Pass:</span>
            <span className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-1 rounded">
              {passCount}
            </span>
          </div>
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
            {/* Comparison indicators */}
            <div className="mt-1 h-4 flex items-center justify-center">
              {comparing && comparing.includes(index) && (
                <span className="text-xs text-yellow-600 dark:text-yellow-400 font-bold">
                  {comparing[0] === index ? '←' : '→'}
                </span>
              )}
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
            {currentStep?.description || 'Ready to start bubble sort'}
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
          <div className="w-4 h-4 bg-blue-200 border border-blue-400 rounded"></div>
          <span className="text-gray-600 dark:text-gray-400">Unsorted</span>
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
            O(n²)
          </div>
          <div className="text-sm text-purple-600 dark:text-purple-400">Time Complexity</div>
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
            💡 Bubble Sort: Repeatedly compares adjacent elements and swaps them if they're in wrong order
          </span>
        </div>
      </div>
    </div>
  );
}