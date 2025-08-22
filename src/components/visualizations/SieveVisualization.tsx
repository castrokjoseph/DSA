import { useState, useEffect, useCallback } from 'react';
import { Play, Pause, RotateCcw, SkipForward, SkipBack } from 'lucide-react';

interface SieveVisualizationProps {
  initialLimit?: number;
}

interface SieveStep {
  numbers: boolean[];
  currentPrime: number;
  marking: number[];
  primes: number[];
  description: string;
  action: 'start' | 'find-prime' | 'mark-multiples' | 'complete';
}

export default function SieveVisualization({ 
  initialLimit = 30 
}: SieveVisualizationProps) {
  const [limit, setLimit] = useState(initialLimit);
  const [steps, setSteps] = useState<SieveStep[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(800);

  const generateSteps = useCallback((n: number): SieveStep[] => {
    const steps: SieveStep[] = [];
    const isPrime = new Array(n + 1).fill(true);
    const primes: number[] = [];
    
    isPrime[0] = isPrime[1] = false;
    
    steps.push({
      numbers: [...isPrime],
      currentPrime: -1,
      marking: [],
      primes: [],
      description: `Initialize array for numbers 0 to ${n}. Mark 0 and 1 as not prime.`,
      action: 'start'
    });

    for (let p = 2; p * p <= n; p++) {
      if (isPrime[p]) {
        primes.push(p);
        
        steps.push({
          numbers: [...isPrime],
          currentPrime: p,
          marking: [],
          primes: [...primes],
          description: `Found prime number ${p}. Now marking its multiples.`,
          action: 'find-prime'
        });

        const multiples: number[] = [];
        for (let i = p * p; i <= n; i += p) {
          if (isPrime[i]) {
            multiples.push(i);
            isPrime[i] = false;
          }
        }

        if (multiples.length > 0) {
          steps.push({
            numbers: [...isPrime],
            currentPrime: p,
            marking: multiples,
            primes: [...primes],
            description: `Marking multiples of ${p}: ${multiples.join(', ')} as composite.`,
            action: 'mark-multiples'
          });
        }
      }
    }

    // Collect remaining primes
    for (let i = 2; i <= n; i++) {
      if (isPrime[i] && !primes.includes(i)) {
        primes.push(i);
      }
    }

    steps.push({
      numbers: [...isPrime],
      currentPrime: -1,
      marking: [],
      primes: [...primes],
      description: `Sieve complete! Found ${primes.length} prime numbers: ${primes.join(', ')}.`,
      action: 'complete'
    });

    return steps;
  }, []);

  useEffect(() => {
    const newSteps = generateSteps(limit);
    setSteps(newSteps);
    setCurrentStep(0);
  }, [limit, generateSteps]);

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

  const currentStepData = steps[currentStep] || steps[0];

  const getNumberColor = (num: number) => {
    if (!currentStepData) return 'bg-gray-200';
    
    if (num === 0 || num === 1) {
      return 'bg-gray-400 text-gray-600'; // Not prime by definition
    }
    
    if (num === currentStepData.currentPrime) {
      return 'bg-blue-500 text-white'; // Current prime being processed
    }
    
    if (currentStepData.marking.includes(num)) {
      return 'bg-red-500 text-white'; // Being marked as composite
    }
    
    if (currentStepData.primes.includes(num)) {
      return 'bg-green-500 text-white'; // Confirmed prime
    }
    
    if (!currentStepData.numbers[num]) {
      return 'bg-red-200 text-red-800'; // Marked as composite
    }
    
    return 'bg-yellow-200 text-yellow-800'; // Still candidate
  };

  const gridCols = Math.min(10, Math.ceil(Math.sqrt(limit + 1)));

  return (
    <div className="w-full max-w-6xl mx-auto p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
          Sieve of Eratosthenes Visualization
        </h2>
        <p className="text-gray-600 dark:text-gray-300">
          Watch how the ancient algorithm efficiently finds all prime numbers up to a given limit
        </p>
      </div>

      {/* Limit Input */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Find primes up to:
        </label>
        <select
          value={limit}
          onChange={(e) => {
            setLimit(parseInt(e.target.value));
            setIsPlaying(false);
          }}
          className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
        >
          <option value={20}>20</option>
          <option value={30}>30</option>
          <option value={50}>50</option>
          <option value={100}>100</option>
        </select>
      </div>

      {/* Numbers Grid */}
      <div className="mb-6">
        <div 
          className="grid gap-2 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg"
          style={{ gridTemplateColumns: `repeat(${gridCols}, 1fr)` }}
        >
          {Array.from({ length: limit + 1 }, (_, num) => (
            <div
              key={num}
              className={`w-12 h-12 flex items-center justify-center rounded-lg font-bold text-sm transition-all duration-300 ${
                getNumberColor(num)
              }`}
            >
              {num}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="mb-6">
        <div className="flex flex-wrap gap-4 justify-center">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-blue-500 rounded"></div>
            <span className="text-sm text-gray-600 dark:text-gray-300">Current Prime</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-green-500 rounded"></div>
            <span className="text-sm text-gray-600 dark:text-gray-300">Found Prime</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-red-500 rounded"></div>
            <span className="text-sm text-gray-600 dark:text-gray-300">Being Marked</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-red-200 rounded"></div>
            <span className="text-sm text-gray-600 dark:text-gray-300">Composite</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-yellow-200 rounded"></div>
            <span className="text-sm text-gray-600 dark:text-gray-300">Candidate</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-gray-400 rounded"></div>
            <span className="text-sm text-gray-600 dark:text-gray-300">Not Prime (0,1)</span>
          </div>
        </div>
      </div>

      {/* Current Primes List */}
      {currentStepData?.primes.length > 0 && (
        <div className="mb-6">
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
            <h3 className="text-green-800 dark:text-green-200 font-medium mb-2">
              Primes found so far ({currentStepData.primes.length}):
            </h3>
            <div className="flex flex-wrap gap-2">
              {currentStepData.primes.map((prime, index) => (
                <span 
                  key={index}
                  className="px-2 py-1 bg-green-200 dark:bg-green-800 text-green-800 dark:text-green-200 rounded text-sm font-medium"
                >
                  {prime}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Step Description */}
      <div className="mb-6">
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
          <p className="text-blue-800 dark:text-blue-200 font-medium">
            Step {currentStep + 1} of {steps.length}: {currentStepData?.description}
          </p>
        </div>
      </div>

      {/* Algorithm Info */}
      <div className="mb-6">
        <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-4">
          <h3 className="text-purple-800 dark:text-purple-200 font-medium mb-2">
            Algorithm Complexity:
          </h3>
          <div className="text-purple-700 dark:text-purple-300 text-sm">
            <p><strong>Time Complexity:</strong> O(n log log n)</p>
            <p><strong>Space Complexity:</strong> O(n)</p>
            <p><strong>Key Insight:</strong> Mark multiples starting from p² since smaller multiples are already marked</p>
          </div>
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
            min="300"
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