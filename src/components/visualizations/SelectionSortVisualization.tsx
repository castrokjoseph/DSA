import React, { useState, useEffect, useCallback } from 'react';
import { Algorithm, AnimationState } from '@/types/algorithm';

interface SelectionSortVisualizationProps {
  algorithm: Algorithm;
  animationState: AnimationState;
  setAnimationState: React.Dispatch<React.SetStateAction<AnimationState>>;
  customInput: string;
  target?: string;
}

interface SortStep {
  array: number[];
  currentIndex: number;
  minIndex: number;
  comparing: number;
  description: string;
  swapped?: boolean;
}

export default function SelectionSortVisualization({
  algorithm,
  animationState,
  setAnimationState,
  customInput
}: SelectionSortVisualizationProps) {
  const [array, setArray] = useState<number[]>([]);
  const [steps, setSteps] = useState<SortStep[]>([]);
  const [currentStep, setCurrentStep] = useState(0);

  // Parse input and generate steps
  const generateSteps = useCallback((inputArray: number[]) => {
    const arr = [...inputArray];
    const newSteps: SortStep[] = [];
    const n = arr.length;

    // Initial state
    newSteps.push({
      array: [...arr],
      currentIndex: -1,
      minIndex: -1,
      comparing: -1,
      description: 'Starting Selection Sort. Find minimum element in unsorted portion.'
    });

    for (let i = 0; i < n - 1; i++) {
      let minIdx = i;
      
      // Show current position
      newSteps.push({
        array: [...arr],
        currentIndex: i,
        minIndex: minIdx,
        comparing: -1,
        description: `Starting pass ${i + 1}. Current position: ${i}, assuming minimum is at index ${i}`
      });

      // Find minimum element in remaining array
      for (let j = i + 1; j < n; j++) {
        newSteps.push({
          array: [...arr],
          currentIndex: i,
          minIndex: minIdx,
          comparing: j,
          description: `Comparing element at index ${j} (${arr[j]}) with current minimum at index ${minIdx} (${arr[minIdx]})`
        });

        if (arr[j] < arr[minIdx]) {
          minIdx = j;
          newSteps.push({
            array: [...arr],
            currentIndex: i,
            minIndex: minIdx,
            comparing: j,
            description: `Found new minimum! Element ${arr[j]} at index ${j} is smaller than ${arr[i]}`
          });
        }
      }

      // Swap if needed
      if (minIdx !== i) {
        [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
        newSteps.push({
          array: [...arr],
          currentIndex: i,
          minIndex: minIdx,
          comparing: -1,
          description: `Swapping elements at positions ${i} and ${minIdx}`,
          swapped: true
        });
      } else {
        newSteps.push({
          array: [...arr],
          currentIndex: i,
          minIndex: minIdx,
          comparing: -1,
          description: `Element at position ${i} is already the minimum, no swap needed`
        });
      }
    }

    // Final state
    newSteps.push({
      array: [...arr],
      currentIndex: -1,
      minIndex: -1,
      comparing: -1,
      description: 'Selection Sort completed! Array is now sorted.'
    });

    return newSteps;
  }, []);

  // Initialize array and steps
  useEffect(() => {
    const inputArray = customInput
      ? customInput.split(',').map(num => parseInt(num.trim())).filter(num => !isNaN(num))
      : [64, 34, 25, 12, 22, 11, 90];
    
    setArray(inputArray);
    const newSteps = generateSteps(inputArray);
    setSteps(newSteps);
    setCurrentStep(0);
    setAnimationState(prev => ({ ...prev, totalSteps: newSteps.length, currentStep: 0 }));
  }, [customInput, generateSteps, setAnimationState]);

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

  const getBarColor = (index: number) => {
    if (index === currentStepData.currentIndex) {
      return 'bg-blue-500'; // Current position
    }
    if (index === currentStepData.minIndex && currentStepData.minIndex !== -1) {
      return 'bg-green-500'; // Minimum element
    }
    if (index === currentStepData.comparing) {
      return 'bg-yellow-500'; // Currently comparing
    }
    if (index < currentStepData.currentIndex) {
      return 'bg-gray-400'; // Already sorted
    }
    return 'bg-gray-300'; // Unsorted
  };

  const maxValue = Math.max(...array);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-4">
      {/* Array Visualization */}
      <div className="flex items-end space-x-2 mb-8" style={{ height: '300px' }}>
        {currentStepData.array.map((value, index) => (
          <div key={index} className="flex flex-col items-center">
            <div className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
              {value}
            </div>
            <div
              className={`w-12 transition-all duration-300 ${getBarColor(index)} rounded-t flex items-end justify-center text-white text-xs font-bold`}
              style={{
                height: `${(value / maxValue) * 250}px`,
                minHeight: '20px'
              }}
            >
              <span className="mb-1">{index}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-4 mb-6">
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-blue-500 rounded"></div>
          <span className="text-sm text-gray-700 dark:text-gray-300">Current Position</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-green-500 rounded"></div>
          <span className="text-sm text-gray-700 dark:text-gray-300">Minimum Element</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-yellow-500 rounded"></div>
          <span className="text-sm text-gray-700 dark:text-gray-300">Comparing</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-gray-400 rounded"></div>
          <span className="text-sm text-gray-700 dark:text-gray-300">Sorted</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-gray-300 rounded"></div>
          <span className="text-sm text-gray-700 dark:text-gray-300">Unsorted</span>
        </div>
      </div>

      {/* Step Description */}
      <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-4 max-w-2xl text-center">
        <p className="text-gray-800 dark:text-gray-200">
          {currentStepData.description}
        </p>
      </div>

      {/* Progress */}
      <div className="mt-4 text-sm text-gray-600 dark:text-gray-400">
        Step {currentStep + 1} of {steps.length}
      </div>
    </div>
  );
}