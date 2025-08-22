import { useEffect, useState, useCallback } from 'react';
import { Algorithm, AnimationState } from '@/types/algorithm';

interface LinearSearchVisualizationProps {
  algorithm: Algorithm;
  animationState: AnimationState;
  setAnimationState: (state: AnimationState | ((prev: AnimationState) => AnimationState)) => void;
  customInput: string;
  target: string;
}

interface SearchStep {
  index: number;
  found: boolean;
  completed: boolean;
  description: string;
}

export default function LinearSearchVisualization({
  algorithm,
  animationState,
  setAnimationState,
  customInput,
  target
}: LinearSearchVisualizationProps) {
  const [array, setArray] = useState<number[]>([64, 34, 25, 12, 22, 11, 90]);
  const [targetValue, setTargetValue] = useState<number>(25);
  const [steps, setSteps] = useState<SearchStep[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(-1);
  const [found, setFound] = useState<boolean>(false);
  const [completed, setCompleted] = useState<boolean>(false);

  // Parse input data
  useEffect(() => {
    if (customInput.trim()) {
      try {
        const newArray = customInput.split(',').map(s => parseInt(s.trim())).filter(n => !isNaN(n));
        if (newArray.length > 0) {
          setArray(newArray);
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

  // Generate steps for linear search
  const generateSteps = useCallback(() => {
    const newSteps: SearchStep[] = [];
    let foundIndex = -1;
    
    for (let i = 0; i < array.length; i++) {
      if (array[i] === targetValue) {
        foundIndex = i;
        newSteps.push({
          index: i,
          found: true,
          completed: true,
          description: `Found target ${targetValue} at index ${i}!`
        });
        break;
      } else {
        newSteps.push({
          index: i,
          found: false,
          completed: false,
          description: `Checking index ${i}: ${array[i]} ≠ ${targetValue}`
        });
      }
    }
    
    if (foundIndex === -1) {
      newSteps.push({
        index: -1,
        found: false,
        completed: true,
        description: `Target ${targetValue} not found in array`
      });
    }
    
    setSteps(newSteps);
    setAnimationState(prev => ({ ...prev, totalSteps: newSteps.length }));
  }, [array, targetValue, setAnimationState]);

  // Initialize steps when array or target changes
  useEffect(() => {
    generateSteps();
    setCurrentIndex(-1);
    setFound(false);
    setCompleted(false);
    setAnimationState(prev => ({ ...prev, currentStep: 0 }));
  }, [generateSteps]);

  // Handle animation step changes
  useEffect(() => {
    if (steps.length > 0 && animationState.currentStep < steps.length) {
      const currentStep = steps[animationState.currentStep];
      setCurrentIndex(currentStep.index);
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
    if (completed && found && index === currentIndex) {
      return 'bg-green-500 text-white border-green-600'; // Found
    } else if (index === currentIndex && !completed) {
      return 'bg-yellow-400 text-gray-900 border-yellow-500'; // Currently checking
    } else if (index < currentIndex) {
      return 'bg-red-200 text-gray-700 border-red-300'; // Already checked
    } else {
      return 'bg-blue-100 text-gray-700 border-blue-300'; // Not yet checked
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
            {currentStep?.description || 'Ready to start linear search'}
          </p>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-4 text-sm">
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-blue-100 border border-blue-300 rounded"></div>
          <span className="text-gray-600 dark:text-gray-400">Not checked</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-yellow-400 border border-yellow-500 rounded"></div>
          <span className="text-gray-600 dark:text-gray-400">Currently checking</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-red-200 border border-red-300 rounded"></div>
          <span className="text-gray-600 dark:text-gray-400">Already checked</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-green-500 border border-green-600 rounded"></div>
          <span className="text-gray-600 dark:text-gray-400">Found target</span>
        </div>
      </div>

      {/* Algorithm Stats */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {currentIndex + 1 > 0 ? currentIndex + 1 : 0}
          </div>
          <div className="text-sm text-blue-600 dark:text-blue-400">Elements Checked</div>
        </div>
        <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-green-600 dark:text-green-400">
            {found ? 'Yes' : 'No'}
          </div>
          <div className="text-sm text-green-600 dark:text-green-400">Target Found</div>
        </div>
        <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
            O(n)
          </div>
          <div className="text-sm text-purple-600 dark:text-purple-400">Time Complexity</div>
        </div>
      </div>
    </div>
  );
}