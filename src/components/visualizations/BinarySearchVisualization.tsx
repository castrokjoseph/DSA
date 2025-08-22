import { useEffect, useState, useCallback } from 'react';
import { Algorithm, AnimationState } from '@/types/algorithm';

interface BinarySearchVisualizationProps {
  algorithm: Algorithm;
  animationState: AnimationState;
  setAnimationState: (state: AnimationState | ((prev: AnimationState) => AnimationState)) => void;
  customInput: string;
  target: string;
}

interface SearchStep {
  left: number;
  right: number;
  mid: number;
  found: boolean;
  completed: boolean;
  description: string;
  comparison: 'equal' | 'less' | 'greater' | 'none';
}

export default function BinarySearchVisualization({
  algorithm,
  animationState,
  setAnimationState,
  customInput,
  target
}: BinarySearchVisualizationProps) {
  const [array, setArray] = useState<number[]>([1, 3, 5, 7, 9, 11, 13, 15, 17, 19]);
  const [targetValue, setTargetValue] = useState<number>(7);
  const [steps, setSteps] = useState<SearchStep[]>([]);
  const [currentLeft, setCurrentLeft] = useState<number>(-1);
  const [currentRight, setCurrentRight] = useState<number>(-1);
  const [currentMid, setCurrentMid] = useState<number>(-1);
  const [found, setFound] = useState<boolean>(false);
  const [completed, setCompleted] = useState<boolean>(false);

  // Parse input data and ensure it's sorted
  useEffect(() => {
    if (customInput.trim()) {
      try {
        const newArray = customInput.split(',').map(s => parseInt(s.trim())).filter(n => !isNaN(n));
        if (newArray.length > 0) {
          // Sort the array for binary search
          const sortedArray = [...newArray].sort((a, b) => a - b);
          setArray(sortedArray);
        }
      } catch (error) {
        console.error('Invalid input format');
      }
    }
  }, [customInput]);

  useEffect(() => {
    if (target.trim()) {
      const newTarget = parseInt(target.trim());
      if (!isNaN(newTarget)) {
        setTargetValue(newTarget);
      }
    }
  }, [target]);

  // Generate steps for binary search
  const generateSteps = useCallback(() => {
    const newSteps: SearchStep[] = [];
    let left = 0;
    let right = array.length - 1;
    let foundIndex = -1;
    
    while (left <= right) {
      const mid = Math.floor((left + right) / 2);
      
      if (array[mid] === targetValue) {
        foundIndex = mid;
        newSteps.push({
          left,
          right,
          mid,
          found: true,
          completed: true,
          description: `Found target ${targetValue} at index ${mid}!`,
          comparison: 'equal'
        });
        break;
      } else if (array[mid] < targetValue) {
        newSteps.push({
          left,
          right,
          mid,
          found: false,
          completed: false,
          description: `${array[mid]} < ${targetValue}, search right half`,
          comparison: 'less'
        });
        left = mid + 1;
      } else {
        newSteps.push({
          left,
          right,
          mid,
          found: false,
          completed: false,
          description: `${array[mid]} > ${targetValue}, search left half`,
          comparison: 'greater'
        });
        right = mid - 1;
      }
    }
    
    if (foundIndex === -1) {
      newSteps.push({
        left: -1,
        right: -1,
        mid: -1,
        found: false,
        completed: true,
        description: `Target ${targetValue} not found in array`,
        comparison: 'none'
      });
    }
    
    setSteps(newSteps);
    setAnimationState(prev => ({ ...prev, totalSteps: newSteps.length }));
  }, [array, targetValue, setAnimationState]);

  // Initialize steps when array or target changes
  useEffect(() => {
    generateSteps();
    setCurrentLeft(-1);
    setCurrentRight(-1);
    setCurrentMid(-1);
    setFound(false);
    setCompleted(false);
    setAnimationState(prev => ({ ...prev, currentStep: 0 }));
  }, [generateSteps]);

  // Handle animation step changes
  useEffect(() => {
    if (steps.length > 0 && animationState.currentStep < steps.length) {
      const currentStep = steps[animationState.currentStep];
      setCurrentLeft(currentStep.left);
      setCurrentRight(currentStep.right);
      setCurrentMid(currentStep.mid);
      setFound(currentStep.found);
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
    if (completed && found && index === currentMid) {
      return 'bg-green-500 text-white border-green-600'; // Found
    } else if (index === currentMid && !completed) {
      return 'bg-yellow-400 text-gray-900 border-yellow-500'; // Current mid
    } else if (currentLeft !== -1 && currentRight !== -1 && index >= currentLeft && index <= currentRight) {
      return 'bg-blue-200 text-gray-700 border-blue-400'; // In search range
    } else {
      return 'bg-gray-200 text-gray-500 border-gray-300'; // Out of range
    }
  };

  const currentStep = steps[animationState.currentStep];

  return (
    <div className="w-full">
      {/* Target Display */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center space-x-4 bg-gray-100 dark:bg-gray-700 rounded-lg p-4">
          <span className="text-lg font-medium text-gray-700 dark:text-gray-300">
            Searching for:
          </span>
          <div className="w-16 h-16 bg-purple-500 text-white rounded-lg flex items-center justify-center text-xl font-bold">
            {targetValue}
          </div>
        </div>
      </div>

      {/* Search Range Indicators */}
      {currentLeft !== -1 && currentRight !== -1 && (
        <div className="text-center mb-4">
          <div className="inline-flex items-center space-x-4 text-sm">
            <div className="flex items-center space-x-2">
              <span className="text-gray-600 dark:text-gray-400">Left:</span>
              <span className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-1 rounded">
                {currentLeft}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-gray-600 dark:text-gray-400">Mid:</span>
              <span className="bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 px-2 py-1 rounded">
                {currentMid}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-gray-600 dark:text-gray-400">Right:</span>
              <span className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-1 rounded">
                {currentRight}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Array Visualization */}
      <div className="flex flex-wrap justify-center gap-2 mb-8">
        {array.map((value, index) => (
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
            <div className="mt-1 h-4 flex items-center justify-center">
              {index === currentLeft && (
                <span className="text-xs text-blue-600 dark:text-blue-400 font-bold">L</span>
              )}
              {index === currentMid && (
                <span className="text-xs text-yellow-600 dark:text-yellow-400 font-bold">M</span>
              )}
              {index === currentRight && (
                <span className="text-xs text-blue-600 dark:text-blue-400 font-bold">R</span>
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
            {currentStep?.description || 'Ready to start binary search'}
          </p>
          {currentStep?.comparison === 'equal' && (
            <div className="mt-2 text-green-600 dark:text-green-400 font-semibold">
              🎉 Target found!
            </div>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-4 text-sm mb-6">
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-gray-200 border border-gray-300 rounded"></div>
          <span className="text-gray-600 dark:text-gray-400">Out of range</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-blue-200 border border-blue-400 rounded"></div>
          <span className="text-gray-600 dark:text-gray-400">Search range</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-yellow-400 border border-yellow-500 rounded"></div>
          <span className="text-gray-600 dark:text-gray-400">Current mid</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-green-500 border border-green-600 rounded"></div>
          <span className="text-gray-600 dark:text-gray-400">Found target</span>
        </div>
      </div>

      {/* Algorithm Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {animationState.currentStep + 1}
          </div>
          <div className="text-sm text-blue-600 dark:text-blue-400">Comparisons</div>
        </div>
        <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-green-600 dark:text-green-400">
            {found ? 'Yes' : 'No'}
          </div>
          <div className="text-sm text-green-600 dark:text-green-400">Target Found</div>
        </div>
        <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
            O(log n)
          </div>
          <div className="text-sm text-purple-600 dark:text-purple-400">Time Complexity</div>
        </div>
        <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
            {currentLeft !== -1 && currentRight !== -1 ? currentRight - currentLeft + 1 : array.length}
          </div>
          <div className="text-sm text-orange-600 dark:text-orange-400">Search Space</div>
        </div>
      </div>

      {/* Note about sorted array */}
      <div className="mt-6 text-center">
        <div className="inline-flex items-center space-x-2 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-200 px-4 py-2 rounded-lg">
          <span className="text-sm">💡 Note: Array is automatically sorted for binary search</span>
        </div>
      </div>
    </div>
  );
}