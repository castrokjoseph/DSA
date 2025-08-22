import React, { useState, useEffect, useCallback } from 'react';
import { Algorithm, AnimationState } from '@/types/algorithm';

interface CoinChangeVisualizationProps {
  algorithm: Algorithm;
  animationState: AnimationState;
  setAnimationState: React.Dispatch<React.SetStateAction<AnimationState>>;
  customInput: string;
  target?: string;
}

interface DPStep {
  dp: number[];
  currentAmount: number;
  currentCoin: number;
  description: string;
  highlighted?: number[];
}

export default function CoinChangeVisualization({
  algorithm,
  animationState,
  setAnimationState,
  customInput,
  target
}: CoinChangeVisualizationProps) {
  const [coins, setCoins] = useState<number[]>([]);
  const [amount, setAmount] = useState<number>(0);
  const [steps, setSteps] = useState<DPStep[]>([]);
  const [currentStep, setCurrentStep] = useState(0);

  // Parse input and generate steps
  const generateSteps = useCallback((coinArray: number[], targetAmount: number) => {
    const newSteps: DPStep[] = [];
    const dp = new Array(targetAmount + 1).fill(Infinity);
    dp[0] = 0;

    // Initial state
    newSteps.push({
      dp: [...dp],
      currentAmount: -1,
      currentCoin: -1,
      description: `Initialize DP array. dp[0] = 0 (0 coins needed for amount 0), others = ∞`
    });

    // For each coin
    for (let coinIndex = 0; coinIndex < coinArray.length; coinIndex++) {
      const coin = coinArray[coinIndex];
      
      newSteps.push({
        dp: [...dp],
        currentAmount: -1,
        currentCoin: coin,
        description: `Processing coin ${coin}. Update all amounts that can use this coin.`
      });

      // For each amount from coin to target
      for (let amt = coin; amt <= targetAmount; amt++) {
        const prevValue = dp[amt];
        
        newSteps.push({
          dp: [...dp],
          currentAmount: amt,
          currentCoin: coin,
          description: `Checking amount ${amt} with coin ${coin}. Current: dp[${amt}] = ${prevValue === Infinity ? '∞' : prevValue}`,
          highlighted: [amt, amt - coin]
        });

        if (dp[amt - coin] !== Infinity) {
          const newValue = dp[amt - coin] + 1;
          if (newValue < dp[amt]) {
            dp[amt] = newValue;
            newSteps.push({
              dp: [...dp],
              currentAmount: amt,
              currentCoin: coin,
              description: `Updated! dp[${amt}] = min(${prevValue === Infinity ? '∞' : prevValue}, dp[${amt - coin}] + 1) = min(${prevValue === Infinity ? '∞' : prevValue}, ${dp[amt - coin]} + 1) = ${newValue}`,
              highlighted: [amt]
            });
          } else {
            newSteps.push({
              dp: [...dp],
              currentAmount: amt,
              currentCoin: coin,
              description: `No update. dp[${amt}] remains ${prevValue === Infinity ? '∞' : prevValue} (${newValue} is not better)`,
              highlighted: [amt]
            });
          }
        } else {
          newSteps.push({
            dp: [...dp],
            currentAmount: amt,
            currentCoin: coin,
            description: `Cannot use coin ${coin} for amount ${amt} (dp[${amt - coin}] = ∞)`,
            highlighted: [amt]
          });
        }
      }
    }

    // Final result
    const result = dp[targetAmount] === Infinity ? -1 : dp[targetAmount];
    newSteps.push({
      dp: [...dp],
      currentAmount: -1,
      currentCoin: -1,
      description: `Algorithm completed! Minimum coins needed for amount ${targetAmount}: ${result === -1 ? 'Impossible' : result}`
    });

    return newSteps;
  }, []);

  // Initialize coins, amount and steps
  useEffect(() => {
    const coinArray = customInput
      ? customInput.split(',').map(num => parseInt(num.trim())).filter(num => !isNaN(num) && num > 0)
      : [1, 3, 4];
    
    const targetAmount = target ? parseInt(target) : 6;
    
    setCoins(coinArray);
    setAmount(targetAmount);
    
    if (targetAmount > 0 && coinArray.length > 0) {
      const newSteps = generateSteps(coinArray, targetAmount);
      setSteps(newSteps);
      setCurrentStep(0);
      setAnimationState(prev => ({ ...prev, totalSteps: newSteps.length, currentStep: 0 }));
    }
  }, [customInput, target, generateSteps, setAnimationState]);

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

  const getCellColor = (index: number, value: number) => {
    if (currentStepData.highlighted?.includes(index)) {
      return 'bg-yellow-200 dark:bg-yellow-800 border-yellow-500';
    }
    if (index === currentStepData.currentAmount) {
      return 'bg-blue-200 dark:bg-blue-800 border-blue-500';
    }
    if (value === 0) {
      return 'bg-green-200 dark:bg-green-800 border-green-500';
    }
    if (value === Infinity) {
      return 'bg-red-100 dark:bg-red-900 border-red-300';
    }
    return 'bg-gray-100 dark:bg-gray-700 border-gray-300';
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-4">
      {/* Problem Setup */}
      <div className="mb-6 text-center">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          Coin Change Problem
        </h3>
        <p className="text-gray-600 dark:text-gray-400">
          Coins: [{coins.join(', ')}] | Target Amount: {amount}
        </p>
        {currentStepData.currentCoin !== -1 && (
          <p className="text-blue-600 dark:text-blue-400 mt-1">
            Current Coin: {currentStepData.currentCoin}
          </p>
        )}
      </div>

      {/* DP Table */}
      <div className="mb-6 overflow-x-auto">
        <div className="flex flex-col">
          {/* Headers */}
          <div className="flex">
            <div className="w-16 h-12 flex items-center justify-center font-semibold text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 bg-gray-200 dark:bg-gray-800">
              Amount
            </div>
            {currentStepData.dp.map((_, index) => (
              <div
                key={index}
                className="w-16 h-12 flex items-center justify-center font-semibold text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 bg-gray-200 dark:bg-gray-800"
              >
                {index}
              </div>
            ))}
          </div>
          
          {/* DP Values */}
          <div className="flex">
            <div className="w-16 h-12 flex items-center justify-center font-semibold text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 bg-gray-200 dark:bg-gray-800">
              dp[i]
            </div>
            {currentStepData.dp.map((value, index) => (
              <div
                key={index}
                className={`w-16 h-12 flex items-center justify-center font-medium border-2 transition-all duration-300 ${
                  getCellColor(index, value)
                }`}
              >
                <span className="text-gray-900 dark:text-white">
                  {value === Infinity ? '∞' : value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-4 mb-6">
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-blue-200 border border-blue-500 rounded"></div>
          <span className="text-sm text-gray-700 dark:text-gray-300">Current Amount</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-yellow-200 border border-yellow-500 rounded"></div>
          <span className="text-sm text-gray-700 dark:text-gray-300">Referenced</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-green-200 border border-green-500 rounded"></div>
          <span className="text-sm text-gray-700 dark:text-gray-300">Base Case (0)</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-red-100 border border-red-300 rounded"></div>
          <span className="text-sm text-gray-700 dark:text-gray-300">Impossible (∞)</span>
        </div>
      </div>

      {/* Step Description */}
      <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-4 max-w-3xl text-center">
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