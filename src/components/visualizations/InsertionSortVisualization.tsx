import { useState, useEffect, useCallback } from 'react';
import { Play, Pause, RotateCcw, SkipForward, SkipBack } from 'lucide-react';

interface InsertionSortVisualizationProps {
  initialArray?: number[];
}

interface SortStep {
  array: number[];
  currentIndex: number;
  sortedIndex: number;
  comparing: number[];
  description: string;
}

export default function InsertionSortVisualization({ 
  initialArray = [64, 34, 25, 12, 22, 11, 90] 
}: InsertionSortVisualizationProps) {
  const [array, setArray] = useState<number[]>(initialArray);
  const [steps, setSteps] = useState<SortStep[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1000);

  const generateSteps = useCallback((arr: number[]): SortStep[] => {
    const steps: SortStep[] = [];
    const workingArray = [...arr];
    
    steps.push({
      array: [...workingArray],
      currentIndex: -1,
      sortedIndex: 0,
      comparing: [],
      description: 'Initial array - first element is considered sorted'
    });

    for (let i = 1; i < workingArray.length; i++) {
      const key = workingArray[i];
      let j = i - 1;
      
      steps.push({
        array: [...workingArray],
        currentIndex: i,
        sortedIndex: i - 1,
        comparing: [i],
        description: `Select element ${key} at position ${i}`
      });

      while (j >= 0 && workingArray[j] > key) {
        steps.push({
          array: [...workingArray],
          currentIndex: i,
          sortedIndex: i - 1,
          comparing: [j, j + 1],
          description: `Compare ${workingArray[j]} > ${key}, shift ${workingArray[j]} right`
        });
        
        workingArray[j + 1] = workingArray[j];
        j--;
        
        steps.push({
          array: [...workingArray],
          currentIndex: i,
          sortedIndex: i - 1,
          comparing: [j + 1],
          description: `Shifted ${workingArray[j + 1]} to position ${j + 2}`
        });
      }
      
      workingArray[j + 1] = key;
      
      steps.push({
        array: [...workingArray],
        currentIndex: -1,
        sortedIndex: i,
        comparing: [j + 1],
        description: `Insert ${key} at position ${j + 1}`
      });
    }

    steps.push({
      array: [...workingArray],
      currentIndex: -1,
      sortedIndex: workingArray.length - 1,
      comparing: [],
      description: 'Array is now completely sorted!'
    });

    return steps;
  }, []);

  useEffect(() => {
    const newSteps = generateSteps(array);
    setSteps(newSteps);
    setCurrentStep(0);
  }, [array, generateSteps]);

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

  const handleArrayChange = (newArray: string) => {
    try {
      const parsed = newArray.split(',').map(n => parseInt(n.trim())).filter(n => !isNaN(n));
      if (parsed.length > 0) {
        setArray(parsed);
        setIsPlaying(false);
      }
    } catch (error) {
      console.error('Invalid array format');
    }
  };

  const currentStepData = steps[currentStep] || steps[0];
  const maxValue = Math.max(...array);

  const getBarColor = (index: number) => {
    if (!currentStepData) return 'bg-blue-500';
    
    if (index <= currentStepData.sortedIndex) {
      return 'bg-green-500'; // Sorted portion
    }
    if (currentStepData.comparing.includes(index)) {
      return 'bg-red-500'; // Currently comparing
    }
    if (index === currentStepData.currentIndex) {
      return 'bg-yellow-500'; // Current element being inserted
    }
    return 'bg-blue-500'; // Unsorted portion
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
          Insertion Sort Visualization
        </h2>
        <p className="text-gray-600 dark:text-gray-300">
          Watch how insertion sort builds a sorted array one element at a time
        </p>
      </div>

      {/* Array Input */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Array (comma-separated numbers):
        </label>
        <input
          type="text"
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
          defaultValue={array.join(', ')}
          onBlur={(e) => handleArrayChange(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleArrayChange((e.target as HTMLInputElement).value)}
        />
      </div>

      {/* Visualization */}
      <div className="mb-6">
        <div className="flex items-end justify-center space-x-2 h-64 bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
          {currentStepData?.array.map((value, index) => (
            <div key={index} className="flex flex-col items-center">
              <div className="text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">
                {value}
              </div>
              <div
                className={`w-8 transition-all duration-300 ${getBarColor(index)}`}
                style={{
                  height: `${(value / maxValue) * 200}px`,
                  minHeight: '20px'
                }}
              />
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {index}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="mb-6">
        <div className="flex flex-wrap gap-4 justify-center">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-green-500 rounded"></div>
            <span className="text-sm text-gray-600 dark:text-gray-300">Sorted</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-yellow-500 rounded"></div>
            <span className="text-sm text-gray-600 dark:text-gray-300">Current Element</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-red-500 rounded"></div>
            <span className="text-sm text-gray-600 dark:text-gray-300">Comparing</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-blue-500 rounded"></div>
            <span className="text-sm text-gray-600 dark:text-gray-300">Unsorted</span>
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
            min="200"
            max="2000"
            step="200"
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