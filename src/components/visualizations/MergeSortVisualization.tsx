import React, { useState, useEffect, useCallback } from 'react';
import { Play, Pause, RotateCcw, SkipForward, SkipBack } from 'lucide-react';

interface MergeSortVisualizationProps {
  onStepChange?: (step: number, totalSteps: number) => void;
}

interface ArrayElement {
  value: number;
  id: string;
  isComparing?: boolean;
  isMerging?: boolean;
  isInLeftSubarray?: boolean;
  isInRightSubarray?: boolean;
  isSorted?: boolean;
}

interface MergeStep {
  array: ArrayElement[];
  left: number;
  right: number;
  mid?: number;
  leftSubarray?: ArrayElement[];
  rightSubarray?: ArrayElement[];
  mergedArray?: ArrayElement[];
  description: string;
  phase: 'divide' | 'merge' | 'complete';
}

const MergeSortVisualization: React.FC<MergeSortVisualizationProps> = ({ onStepChange }) => {
  const [array, setArray] = useState<ArrayElement[]>([]);
  const [steps, setSteps] = useState<MergeStep[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1000);
  const [inputValue, setInputValue] = useState('64, 34, 25, 12, 22, 11, 90');

  const generateSteps = useCallback((arr: ArrayElement[]): MergeStep[] => {
    const steps: MergeStep[] = [];
    const workingArray = [...arr];

    function mergeSort(array: ArrayElement[], left: number, right: number): ArrayElement[] {
      if (left >= right) {
        return [array[left]];
      }

      const mid = Math.floor((left + right) / 2);
      
      // Divide phase
      steps.push({
        array: [...array],
        left,
        right,
        mid,
        description: `Dividing array from index ${left} to ${right} at middle ${mid}`,
        phase: 'divide'
      });

      const leftArray = mergeSort(array, left, mid);
      const rightArray = mergeSort(array, mid + 1, right);

      // Merge phase
      const merged = merge(leftArray, rightArray, left, right, mid);
      
      // Update the main array with merged result
      for (let i = 0; i < merged.length; i++) {
        array[left + i] = merged[i];
      }

      return merged;
    }

    function merge(left: ArrayElement[], right: ArrayElement[], leftIdx: number, rightIdx: number, mid: number): ArrayElement[] {
      const result: ArrayElement[] = [];
      let i = 0, j = 0;

      steps.push({
        array: [...workingArray],
        left: leftIdx,
        right: rightIdx,
        mid,
        leftSubarray: left.map(el => ({ ...el, isInLeftSubarray: true })),
        rightSubarray: right.map(el => ({ ...el, isInRightSubarray: true })),
        description: `Merging subarrays: [${left.map(el => el.value).join(', ')}] and [${right.map(el => el.value).join(', ')}]`,
        phase: 'merge'
      });

      while (i < left.length && j < right.length) {
        const leftEl = { ...left[i], isComparing: true };
        const rightEl = { ...right[j], isComparing: true };
        
        if (left[i].value <= right[j].value) {
          result.push({ ...left[i], isMerging: true });
          i++;
        } else {
          result.push({ ...right[j], isMerging: true });
          j++;
        }

        steps.push({
          array: [...workingArray],
          left: leftIdx,
          right: rightIdx,
          leftSubarray: left.map((el, idx) => ({ ...el, isInLeftSubarray: true, isComparing: idx === i - 1 || idx === i })),
          rightSubarray: right.map((el, idx) => ({ ...el, isInRightSubarray: true, isComparing: idx === j - 1 || idx === j })),
          mergedArray: [...result],
          description: `Comparing ${leftEl.value} and ${rightEl.value}, adding ${result[result.length - 1].value} to merged array`,
          phase: 'merge'
        });
      }

      while (i < left.length) {
        result.push({ ...left[i], isMerging: true });
        i++;
      }

      while (j < right.length) {
        result.push({ ...right[j], isMerging: true });
        j++;
      }

      steps.push({
        array: [...workingArray],
        left: leftIdx,
        right: rightIdx,
        mergedArray: result.map(el => ({ ...el, isSorted: true })),
        description: `Merged subarray: [${result.map(el => el.value).join(', ')}]`,
        phase: 'merge'
      });

      return result;
    }

    mergeSort(workingArray, 0, workingArray.length - 1);
    
    steps.push({
      array: workingArray.map(el => ({ ...el, isSorted: true })),
      left: 0,
      right: workingArray.length - 1,
      description: 'Array is completely sorted!',
      phase: 'complete'
    });

    return steps;
  }, []);

  const initializeArray = useCallback(() => {
    const values = inputValue.split(',').map(v => parseInt(v.trim())).filter(v => !isNaN(v));
    const newArray: ArrayElement[] = values.map((value, index) => ({
      value,
      id: `${index}-${value}`,
    }));
    
    setArray(newArray);
    const newSteps = generateSteps(newArray);
    setSteps(newSteps);
    setCurrentStep(0);
    setIsPlaying(false);
    onStepChange?.(0, newSteps.length);
  }, [inputValue, generateSteps, onStepChange]);

  useEffect(() => {
    initializeArray();
  }, [initializeArray]);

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

  const getElementColor = (element: ArrayElement) => {
    if (element.isSorted) return 'bg-green-500';
    if (element.isComparing) return 'bg-red-500';
    if (element.isMerging) return 'bg-yellow-500';
    if (element.isInLeftSubarray) return 'bg-blue-400';
    if (element.isInRightSubarray) return 'bg-purple-400';
    return 'bg-gray-400';
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Array Input (comma-separated numbers):
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            placeholder="Enter numbers separated by commas"
          />
          <button
            onClick={initializeArray}
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Generate
          </button>
        </div>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Animation Speed: {speed}ms
        </label>
        <input
          type="range"
          min="100"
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
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Phase: {currentStepData.phase === 'divide' ? 'Divide' : currentStepData.phase === 'merge' ? 'Merge' : 'Complete'}
            </div>
          </div>

          <div className="flex justify-center items-end gap-2 min-h-[200px]">
            {currentStepData.array.map((element, index) => (
              <div key={element.id} className="flex flex-col items-center">
                <div
                  className={`w-12 h-12 ${getElementColor(element)} text-white font-bold rounded-lg flex items-center justify-center transition-all duration-300 transform hover:scale-110`}
                  style={{
                    height: `${Math.max(element.value * 3, 40)}px`,
                  }}
                >
                  {element.value}
                </div>
                <div className="text-xs text-gray-500 mt-1">{index}</div>
              </div>
            ))}
          </div>

          {currentStepData.leftSubarray && currentStepData.rightSubarray && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="text-center">
                <h4 className="text-md font-medium text-blue-600 dark:text-blue-400 mb-2">Left Subarray</h4>
                <div className="flex justify-center gap-2">
                  {currentStepData.leftSubarray.map((element, index) => (
                    <div key={`left-${element.id}`} className="flex flex-col items-center">
                      <div
                        className={`w-10 h-10 ${getElementColor(element)} text-white font-bold rounded-lg flex items-center justify-center`}
                      >
                        {element.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="text-center">
                <h4 className="text-md font-medium text-purple-600 dark:text-purple-400 mb-2">Right Subarray</h4>
                <div className="flex justify-center gap-2">
                  {currentStepData.rightSubarray.map((element, index) => (
                    <div key={`right-${element.id}`} className="flex flex-col items-center">
                      <div
                        className={`w-10 h-10 ${getElementColor(element)} text-white font-bold rounded-lg flex items-center justify-center`}
                      >
                        {element.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {currentStepData.mergedArray && (
            <div className="text-center">
              <h4 className="text-md font-medium text-green-600 dark:text-green-400 mb-2">Merged Array</h4>
              <div className="flex justify-center gap-2">
                {currentStepData.mergedArray.map((element, index) => (
                  <div key={`merged-${element.id}`} className="flex flex-col items-center">
                    <div
                      className={`w-10 h-10 ${getElementColor(element)} text-white font-bold rounded-lg flex items-center justify-center`}
                    >
                      {element.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="mt-8 p-4 bg-gray-100 dark:bg-gray-700 rounded-lg">
        <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">Legend</h4>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-gray-400 rounded"></div>
            <span className="text-gray-700 dark:text-gray-300">Unsorted</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-blue-400 rounded"></div>
            <span className="text-gray-700 dark:text-gray-300">Left Subarray</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-purple-400 rounded"></div>
            <span className="text-gray-700 dark:text-gray-300">Right Subarray</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-red-500 rounded"></div>
            <span className="text-gray-700 dark:text-gray-300">Comparing</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-500 rounded"></div>
            <span className="text-gray-700 dark:text-gray-300">Sorted</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MergeSortVisualization;