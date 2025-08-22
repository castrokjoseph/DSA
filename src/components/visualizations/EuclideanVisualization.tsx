import React, { useState, useEffect, useCallback } from 'react';
import { Algorithm, AnimationState } from '@/types/algorithm';

interface EuclideanVisualizationProps {
  algorithm: Algorithm;
  animationState: AnimationState;
  setAnimationState: React.Dispatch<React.SetStateAction<AnimationState>>;
  customInput: string;
  target?: string;
}

interface GCDStep {
  a: number;
  b: number;
  remainder: number;
  quotient: number;
  description: string;
  isComplete: boolean;
}

export default function EuclideanVisualization({
  algorithm,
  animationState,
  setAnimationState,
  customInput,
  target
}: EuclideanVisualizationProps) {
  const [initialA, setInitialA] = useState<number>(0);
  const [initialB, setInitialB] = useState<number>(0);
  const [steps, setSteps] = useState<GCDStep[]>([]);
  const [currentStep, setCurrentStep] = useState(0);

  // Parse input and generate steps
  const generateSteps = useCallback((a: number, b: number) => {
    const newSteps: GCDStep[] = [];
    let currentA = a;
    let currentB = b;

    // Initial state
    newSteps.push({
      a: currentA,
      b: currentB,
      remainder: -1,
      quotient: -1,
      description: `Starting Euclidean Algorithm to find GCD(${a}, ${b})`,
      isComplete: false
    });

    while (currentB !== 0) {
      const quotient = Math.floor(currentA / currentB);
      const remainder = currentA % currentB;

      newSteps.push({
        a: currentA,
        b: currentB,
        remainder: remainder,
        quotient: quotient,
        description: `${currentA} = ${currentB} × ${quotient} + ${remainder}`,
        isComplete: false
      });

      if (remainder !== 0) {
        newSteps.push({
          a: currentB,
          b: remainder,
          remainder: -1,
          quotient: -1,
          description: `Since remainder ≠ 0, continue with GCD(${currentB}, ${remainder})`,
          isComplete: false
        });
      }

      currentA = currentB;
      currentB = remainder;
    }

    // Final result
    newSteps.push({
      a: currentA,
      b: 0,
      remainder: -1,
      quotient: -1,
      description: `Algorithm complete! GCD(${a}, ${b}) = ${currentA}`,
      isComplete: true
    });

    return newSteps;
  }, []);

  // Initialize values and steps
  useEffect(() => {
    const inputs = customInput
      ? customInput.split(',').map(num => parseInt(num.trim())).filter(num => !isNaN(num) && num > 0)
      : [48, 18];
    
    const a = inputs[0] || 48;
    const b = inputs[1] || 18;
    
    // Ensure a >= b for cleaner visualization
    const [largerNum, smallerNum] = a >= b ? [a, b] : [b, a];
    
    setInitialA(largerNum);
    setInitialB(smallerNum);
    
    const newSteps = generateSteps(largerNum, smallerNum);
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

  // Visual representation using rectangles
  const renderVisualDivision = () => {
    if (currentStepData.remainder === -1 || currentStepData.quotient === -1) {
      return null;
    }

    const { a, b, quotient, remainder } = currentStepData;
    const maxWidth = 400;
    const unitWidth = Math.min(maxWidth / Math.max(a, b), 20);
    
    return (
      <div className="mb-6">
        <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 text-center">
          Visual Division: {a} ÷ {b}
        </h4>
        
        {/* Main rectangle representing 'a' */}
        <div className="flex flex-col items-center space-y-4">
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">a = {a}:</span>
            <div 
              className="h-12 bg-blue-400 border-2 border-blue-600 flex items-center justify-center text-white font-bold"
              style={{ width: `${a * unitWidth}px` }}
            >
              {a}
            </div>
          </div>
          
          {/* Division visualization */}
          <div className="text-center text-gray-600 dark:text-gray-400">÷</div>
          
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">b = {b}:</span>
            <div 
              className="h-8 bg-green-400 border-2 border-green-600 flex items-center justify-center text-white font-bold"
              style={{ width: `${b * unitWidth}px` }}
            >
              {b}
            </div>
          </div>
          
          {/* Result visualization */}
          <div className="text-center text-gray-600 dark:text-gray-400">=</div>
          
          <div className="flex flex-col items-center space-y-2">
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Quotient = {quotient}:</span>
              <div className="flex space-x-1">
                {Array.from({ length: quotient }, (_, i) => (
                  <div
                    key={i}
                    className="h-6 bg-green-400 border border-green-600 flex items-center justify-center text-white text-xs font-bold"
                    style={{ width: `${b * unitWidth}px` }}
                  >
                    {b}
                  </div>
                ))}
              </div>
            </div>
            
            {remainder > 0 && (
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Remainder = {remainder}:</span>
                <div 
                  className="h-6 bg-red-400 border-2 border-red-600 flex items-center justify-center text-white font-bold"
                  style={{ width: `${remainder * unitWidth}px` }}
                >
                  {remainder}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-4">
      {/* Problem Setup */}
      <div className="mb-6 text-center">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          Euclidean Algorithm - GCD({initialA}, {initialB})
        </h3>
        <p className="text-gray-600 dark:text-gray-400">
          Finding the Greatest Common Divisor using the Euclidean Algorithm
        </p>
      </div>

      {/* Current Step Values */}
      <div className="mb-6 bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
        <div className="grid grid-cols-2 gap-6 text-center">
          <div>
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {currentStepData.a}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">a</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              {currentStepData.b}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">b</div>
          </div>
        </div>
        
        {currentStepData.quotient !== -1 && currentStepData.remainder !== -1 && (
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-600">
            <div className="grid grid-cols-2 gap-6 text-center">
              <div>
                <div className="text-xl font-bold text-purple-600 dark:text-purple-400">
                  {currentStepData.quotient}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">quotient</div>
              </div>
              <div>
                <div className="text-xl font-bold text-red-600 dark:text-red-400">
                  {currentStepData.remainder}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">remainder</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Visual Division */}
      {renderVisualDivision()}

      {/* Algorithm Steps History */}
      <div className="mb-6 bg-gray-50 dark:bg-gray-800 rounded-lg p-4 max-w-2xl">
        <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Steps:</h4>
        <div className="space-y-2 max-h-32 overflow-y-auto">
          {steps.slice(0, currentStep + 1).map((step, index) => (
            <div 
              key={index} 
              className={`text-sm p-2 rounded ${
                index === currentStep 
                  ? 'bg-blue-100 dark:bg-blue-900 text-blue-900 dark:text-blue-100'
                  : 'text-gray-600 dark:text-gray-400'
              }`}
            >
              {step.description}
            </div>
          ))}
        </div>
      </div>

      {/* Current Step Description */}
      <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-4 max-w-2xl text-center">
        <p className="text-gray-800 dark:text-gray-200 font-medium">
          {currentStepData.description}
        </p>
        {currentStepData.isComplete && (
          <div className="mt-2 text-green-600 dark:text-green-400 font-bold">
            🎉 Algorithm Complete!
          </div>
        )}
      </div>

      {/* Progress */}
      <div className="mt-4 text-sm text-gray-600 dark:text-gray-400">
        Step {currentStep + 1} of {steps.length}
      </div>
    </div>
  );
}