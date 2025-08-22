import React, { useState, useEffect, useCallback } from 'react';
import { Play, Pause, RotateCcw, SkipForward, SkipBack } from 'lucide-react';

interface KnapsackVisualizationProps {
  onStepChange?: (step: number, totalSteps: number) => void;
}

interface Item {
  id: number;
  weight: number;
  value: number;
  name: string;
}

interface KnapsackStep {
  dpTable: number[][];
  currentRow: number;
  currentCol: number;
  description: string;
  selectedItems: Item[];
  currentItem: Item | null;
  currentCapacity: number;
  decision: 'include' | 'exclude' | 'none';
  comparison: {
    include: number;
    exclude: number;
  } | null;
}

const KnapsackVisualization: React.FC<KnapsackVisualizationProps> = ({ onStepChange }) => {
  const [steps, setSteps] = useState<KnapsackStep[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1500);
  const [capacity, setCapacity] = useState(7);
  const [items, setItems] = useState<Item[]>([
    { id: 1, weight: 1, value: 1, name: 'A' },
    { id: 2, weight: 3, value: 4, name: 'B' },
    { id: 3, weight: 4, value: 5, name: 'C' },
    { id: 4, weight: 5, value: 7, name: 'D' }
  ]);

  const generateSteps = useCallback((items: Item[], capacity: number): KnapsackStep[] => {
    const steps: KnapsackStep[] = [];
    const n = items.length;
    const dp: number[][] = Array(n + 1).fill(null).map(() => Array(capacity + 1).fill(0));
    
    // Initialize DP table
    steps.push({
      dpTable: dp.map(row => [...row]),
      currentRow: -1,
      currentCol: -1,
      description: 'Initialize DP table. dp[i][w] represents maximum value with first i items and capacity w.',
      selectedItems: [],
      currentItem: null,
      currentCapacity: 0,
      decision: 'none',
      comparison: null
    });

    // Fill the DP table
    for (let i = 1; i <= n; i++) {
      const currentItem = items[i - 1];
      
      for (let w = 0; w <= capacity; w++) {
        steps.push({
          dpTable: dp.map(row => [...row]),
          currentRow: i,
          currentCol: w,
          description: `Processing item ${currentItem.name} (weight: ${currentItem.weight}, value: ${currentItem.value}) with capacity ${w}`,
          selectedItems: [],
          currentItem,
          currentCapacity: w,
          decision: 'none',
          comparison: null
        });

        if (currentItem.weight <= w) {
          // Can include the item
          const includeValue = currentItem.value + dp[i - 1][w - currentItem.weight];
          const excludeValue = dp[i - 1][w];
          
          steps.push({
            dpTable: dp.map(row => [...row]),
            currentRow: i,
            currentCol: w,
            description: `Item ${currentItem.name} fits! Compare: Include (${currentItem.value} + ${dp[i - 1][w - currentItem.weight]} = ${includeValue}) vs Exclude (${excludeValue})`,
            selectedItems: [],
            currentItem,
            currentCapacity: w,
            decision: 'none',
            comparison: {
              include: includeValue,
              exclude: excludeValue
            }
          });
          
          dp[i][w] = Math.max(includeValue, excludeValue);
          const decision = includeValue > excludeValue ? 'include' : 'exclude';
          
          steps.push({
            dpTable: dp.map(row => [...row]),
            currentRow: i,
            currentCol: w,
            description: `Decision: ${decision === 'include' ? 'Include' : 'Exclude'} item ${currentItem.name}. dp[${i}][${w}] = ${dp[i][w]}`,
            selectedItems: [],
            currentItem,
            currentCapacity: w,
            decision,
            comparison: {
              include: includeValue,
              exclude: excludeValue
            }
          });
        } else {
          // Cannot include the item
          dp[i][w] = dp[i - 1][w];
          
          steps.push({
            dpTable: dp.map(row => [...row]),
            currentRow: i,
            currentCol: w,
            description: `Item ${currentItem.name} doesn't fit (weight ${currentItem.weight} > capacity ${w}). Exclude it. dp[${i}][${w}] = ${dp[i][w]}`,
            selectedItems: [],
            currentItem,
            currentCapacity: w,
            decision: 'exclude',
            comparison: null
          });
        }
      }
    }

    // Backtrack to find selected items
    const selectedItems: Item[] = [];
    let w = capacity;
    
    steps.push({
      dpTable: dp.map(row => [...row]),
      currentRow: -1,
      currentCol: -1,
      description: `DP table complete! Maximum value: ${dp[n][capacity]}. Now backtracking to find selected items...`,
      selectedItems: [],
      currentItem: null,
      currentCapacity: w,
      decision: 'none',
      comparison: null
    });

    for (let i = n; i > 0 && w > 0; i--) {
      const currentItem = items[i - 1];
      
      steps.push({
        dpTable: dp.map(row => [...row]),
        currentRow: i,
        currentCol: w,
        description: `Backtracking: Check if item ${currentItem.name} was included by comparing dp[${i}][${w}] with dp[${i-1}][${w}]`,
        selectedItems: [...selectedItems],
        currentItem,
        currentCapacity: w,
        decision: 'none',
        comparison: null
      });
      
      if (dp[i][w] !== dp[i - 1][w]) {
        selectedItems.unshift(currentItem);
        w -= currentItem.weight;
        
        steps.push({
          dpTable: dp.map(row => [...row]),
          currentRow: i,
          currentCol: w,
          description: `Item ${currentItem.name} was included! Add to solution. Remaining capacity: ${w}`,
          selectedItems: [...selectedItems],
          currentItem,
          currentCapacity: w,
          decision: 'include',
          comparison: null
        });
      } else {
        steps.push({
          dpTable: dp.map(row => [...row]),
          currentRow: i,
          currentCol: w,
          description: `Item ${currentItem.name} was not included. Continue backtracking.`,
          selectedItems: [...selectedItems],
          currentItem,
          currentCapacity: w,
          decision: 'exclude',
          comparison: null
        });
      }
    }

    // Final result
    const totalWeight = selectedItems.reduce((sum, item) => sum + item.weight, 0);
    const totalValue = selectedItems.reduce((sum, item) => sum + item.value, 0);
    
    steps.push({
      dpTable: dp.map(row => [...row]),
      currentRow: -1,
      currentCol: -1,
      description: `Optimal solution found! Selected items: [${selectedItems.map(item => item.name).join(', ')}]. Total weight: ${totalWeight}, Total value: ${totalValue}`,
      selectedItems,
      currentItem: null,
      currentCapacity: 0,
      decision: 'none',
      comparison: null
    });

    return steps;
  }, []);

  const initializeVisualization = useCallback(() => {
    const newSteps = generateSteps(items, capacity);
    setSteps(newSteps);
    setCurrentStep(0);
    setIsPlaying(false);
    onStepChange?.(0, newSteps.length);
  }, [items, capacity, generateSteps, onStepChange]);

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

  const updateItem = (index: number, field: 'weight' | 'value', value: number) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    setItems(newItems);
  };

  const currentStepData = steps[currentStep];

  const getCellColor = (row: number, col: number) => {
    if (!currentStepData) return 'bg-white dark:bg-gray-800';
    
    if (row === currentStepData.currentRow && col === currentStepData.currentCol) {
      return 'bg-red-200 dark:bg-red-800';
    }
    
    if (row === 0 || col === 0) {
      return 'bg-gray-100 dark:bg-gray-700';
    }
    
    return 'bg-white dark:bg-gray-800';
  };

  const getCellBorder = (row: number, col: number) => {
    if (!currentStepData) return 'border-gray-300 dark:border-gray-600';
    
    if (row === currentStepData.currentRow && col === currentStepData.currentCol) {
      return 'border-red-500 border-2';
    }
    
    return 'border-gray-300 dark:border-gray-600';
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
      <div className="mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Knapsack Capacity: {capacity}
            </label>
            <input
              type="range"
              min="5"
              max="10"
              value={capacity}
              onChange={(e) => setCapacity(parseInt(e.target.value))}
              className="w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Items Configuration:
            </label>
            <div className="space-y-2">
              {items.map((item, index) => (
                <div key={item.id} className="flex items-center gap-2 text-sm">
                  <span className="w-8 text-gray-600 dark:text-gray-400">{item.name}:</span>
                  <label className="text-xs">W:</label>
                  <input
                    type="number"
                    min="1"
                    max="8"
                    value={item.weight}
                    onChange={(e) => updateItem(index, 'weight', parseInt(e.target.value) || 1)}
                    className="w-12 px-1 py-1 text-xs border rounded dark:bg-gray-700 dark:border-gray-600"
                  />
                  <label className="text-xs">V:</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={item.value}
                    onChange={(e) => updateItem(index, 'value', parseInt(e.target.value) || 1)}
                    className="w-12 px-1 py-1 text-xs border rounded dark:bg-gray-700 dark:border-gray-600"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
        
        <button
          onClick={initializeVisualization}
          className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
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
          max="3000"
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

          {/* Items display */}
          <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg">
            <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">Items</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {items.map((item, index) => (
                <div
                  key={item.id}
                  className={`p-3 rounded-lg border-2 transition-all duration-300 ${
                    currentStepData.currentItem?.id === item.id
                      ? 'border-red-500 bg-red-100 dark:bg-red-900'
                      : currentStepData.selectedItems.some(selected => selected.id === item.id)
                      ? 'border-green-500 bg-green-100 dark:bg-green-900'
                      : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800'
                  }`}
                >
                  <div className="text-center">
                    <div className="font-bold text-lg">{item.name}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      W: {item.weight}, V: {item.value}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-500">
                      Ratio: {(item.value / item.weight).toFixed(2)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Comparison display */}
          {currentStepData.comparison && (
            <div className="bg-blue-100 dark:bg-blue-900 p-4 rounded-lg">
              <h4 className="text-lg font-semibold text-blue-800 dark:text-blue-200 mb-2">Decision Comparison</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className={`p-3 rounded-lg ${
                  currentStepData.decision === 'include' 
                    ? 'bg-green-200 dark:bg-green-800 border-2 border-green-500'
                    : 'bg-gray-200 dark:bg-gray-700'
                }`}>
                  <div className="font-semibold">Include Item</div>
                  <div className="text-sm">Value: {currentStepData.comparison.include}</div>
                </div>
                <div className={`p-3 rounded-lg ${
                  currentStepData.decision === 'exclude' 
                    ? 'bg-green-200 dark:bg-green-800 border-2 border-green-500'
                    : 'bg-gray-200 dark:bg-gray-700'
                }`}>
                  <div className="font-semibold">Exclude Item</div>
                  <div className="text-sm">Value: {currentStepData.comparison.exclude}</div>
                </div>
              </div>
            </div>
          )}

          {/* DP Table */}
          <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg overflow-x-auto">
            <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">DP Table</h4>
            <div className="inline-block">
              <table className="border-collapse">
                <thead>
                  <tr>
                    <th className="border border-gray-300 dark:border-gray-600 px-2 py-1 bg-gray-200 dark:bg-gray-600 text-xs">
                      Items \ Capacity
                    </th>
                    {Array.from({ length: capacity + 1 }, (_, i) => (
                      <th key={i} className="border border-gray-300 dark:border-gray-600 px-2 py-1 bg-gray-200 dark:bg-gray-600 text-xs">
                        {i}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {currentStepData.dpTable.map((row, rowIndex) => (
                    <tr key={rowIndex}>
                      <td className="border border-gray-300 dark:border-gray-600 px-2 py-1 bg-gray-200 dark:bg-gray-600 text-xs font-semibold">
                        {rowIndex === 0 ? '∅' : items[rowIndex - 1]?.name || ''}
                      </td>
                      {row.map((cell, colIndex) => (
                        <td
                          key={colIndex}
                          className={`border px-2 py-1 text-xs text-center transition-all duration-300 ${
                            getCellColor(rowIndex, colIndex)
                          } ${getCellBorder(rowIndex, colIndex)}`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Selected items */}
          {currentStepData.selectedItems.length > 0 && (
            <div className="bg-green-100 dark:bg-green-900 p-4 rounded-lg">
              <h4 className="text-lg font-semibold text-green-800 dark:text-green-200 mb-2">Selected Items</h4>
              <div className="flex flex-wrap gap-2">
                {currentStepData.selectedItems.map((item) => (
                  <div
                    key={item.id}
                    className="bg-green-500 text-white px-3 py-2 rounded-md font-medium"
                  >
                    {item.name} (W:{item.weight}, V:{item.value})
                  </div>
                ))}
              </div>
              <div className="mt-2 text-sm text-green-700 dark:text-green-300">
                Total Weight: {currentStepData.selectedItems.reduce((sum, item) => sum + item.weight, 0)} / {capacity}
                <br />
                Total Value: {currentStepData.selectedItems.reduce((sum, item) => sum + item.value, 0)}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="mt-8 p-4 bg-gray-100 dark:bg-gray-700 rounded-lg">
        <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">Legend</h4>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-red-200 border border-red-500"></div>
            <span className="text-gray-700 dark:text-gray-300">Current cell</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-200 border border-green-500"></div>
            <span className="text-gray-700 dark:text-gray-300">Selected item</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-gray-200 border border-gray-300"></div>
            <span className="text-gray-700 dark:text-gray-300">Base case</span>
          </div>
        </div>
      </div>

      <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900 rounded-lg">
        <h4 className="text-lg font-semibold text-blue-800 dark:text-blue-200 mb-2">Algorithm Explanation</h4>
        <div className="text-sm text-blue-700 dark:text-blue-300 space-y-2">
          <p><strong>Problem:</strong> Given items with weights and values, find the maximum value that can fit in a knapsack of given capacity.</p>
          <p><strong>DP Formula:</strong> dp[i][w] = max(dp[i-1][w], dp[i-1][w-weight[i]] + value[i])</p>
          <p><strong>Time Complexity:</strong> O(n × W) where n is number of items and W is capacity</p>
          <p><strong>Space Complexity:</strong> O(n × W) for the DP table</p>
        </div>
      </div>
    </div>
  );
};

export default KnapsackVisualization;