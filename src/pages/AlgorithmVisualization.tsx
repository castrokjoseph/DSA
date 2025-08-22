import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Play, Pause, RotateCcw, SkipForward, SkipBack, Settings, Clock, HardDrive, Code, BookOpen } from 'lucide-react';
import { ALGORITHMS } from '@/data/algorithms';
import { Algorithm, AnimationState } from '@/types/algorithm';
import LinearSearchVisualization from '@/components/visualizations/LinearSearchVisualization';
import BinarySearchVisualization from '@/components/visualizations/BinarySearchVisualization';
import BubbleSortVisualization from '@/components/visualizations/BubbleSortVisualization';
import QuickSortVisualization from '@/components/visualizations/QuickSortVisualization';
import InsertionSortVisualization from '@/components/visualizations/InsertionSortVisualization';
import NQueensVisualization from '@/components/visualizations/NQueensVisualization';
import SieveVisualization from '@/components/visualizations/SieveVisualization';
import SelectionSortVisualization from '@/components/visualizations/SelectionSortVisualization';
import CoinChangeVisualization from '@/components/visualizations/CoinChangeVisualization';
import EuclideanVisualization from '@/components/visualizations/EuclideanVisualization';
import AStarVisualization from '@/components/visualizations/AStarVisualization';
import MergeSortVisualization from '@/components/visualizations/MergeSortVisualization';
import DFSVisualization from '@/components/visualizations/DFSVisualization';
import BFSVisualization from '@/components/visualizations/BFSVisualization';
import DijkstraVisualization from '@/components/visualizations/DijkstraVisualization';
import FibonacciVisualization from '@/components/visualizations/FibonacciVisualization';
import KnapsackVisualization from '@/components/visualizations/KnapsackVisualization';
import HeapSortVisualization from '@/components/visualizations/HeapSortVisualization';
import TopologicalSortVisualization from '@/components/visualizations/TopologicalSortVisualization';
import SudokuSolverVisualization from '@/components/visualizations/SudokuSolverVisualization';
import LCSVisualization from '@/components/visualizations/LCSVisualization';

const visualizationComponents = {
  'linear-search': LinearSearchVisualization,
  'binary-search': BinarySearchVisualization,
  'bubble-sort': BubbleSortVisualization,
  'quick-sort': QuickSortVisualization,
  'insertion-sort': InsertionSortVisualization,
  'selection-sort': SelectionSortVisualization,
  'merge-sort': MergeSortVisualization,
  'heap-sort': HeapSortVisualization,
  'dfs': DFSVisualization,
  'bfs': BFSVisualization,
  'dijkstra': DijkstraVisualization,
  'topological-sort': TopologicalSortVisualization,
  'a-star': AStarVisualization,
  'fibonacci': FibonacciVisualization,
  'knapsack': KnapsackVisualization,
  'coin-change': CoinChangeVisualization,
  'lcs': LCSVisualization,
  'n-queens': NQueensVisualization,
  'sudoku-solver': SudokuSolverVisualization,
  'sieve-of-eratosthenes': SieveVisualization,
  'euclidean-algorithm': EuclideanVisualization
};

export default function AlgorithmVisualization() {
  const { id } = useParams<{ id: string }>();
  const algorithm = ALGORITHMS.find(algo => algo.id === id);
  
  const [animationState, setAnimationState] = useState<AnimationState>({
    isPlaying: false,
    isPaused: false,
    currentStep: 0,
    totalSteps: 0,
    speed: 1000, // milliseconds
    data: null
  });
  
  const [showPseudoCode, setShowPseudoCode] = useState(true);
  const [showComplexity, setShowComplexity] = useState(true);
  const [customInput, setCustomInput] = useState('');
  const [target, setTarget] = useState('');

  if (!algorithm) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Algorithm Not Found
          </h1>
          <Link
            to="/algorithms"
            className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
          >
            Back to Algorithms
          </Link>
        </div>
      </div>
    );
  }

  const VisualizationComponent = visualizationComponents[algorithm.id as keyof typeof visualizationComponents];

  const handlePlay = useCallback(() => {
    setAnimationState(prev => ({ ...prev, isPlaying: true, isPaused: false }));
  }, []);

  const handlePause = useCallback(() => {
    setAnimationState(prev => ({ ...prev, isPlaying: false, isPaused: true }));
  }, []);

  const handleReset = useCallback(() => {
    setAnimationState(prev => ({ 
      ...prev, 
      isPlaying: false, 
      isPaused: false, 
      currentStep: 0 
    }));
  }, []);

  const handleStepForward = useCallback(() => {
    setAnimationState(prev => ({
      ...prev,
      currentStep: Math.min(prev.currentStep + 1, prev.totalSteps - 1)
    }));
  }, []);

  const handleStepBackward = useCallback(() => {
    setAnimationState(prev => ({
      ...prev,
      currentStep: Math.max(prev.currentStep - 1, 0)
    }));
  }, []);

  const difficultyColors = {
    Easy: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    Medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    Hard: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link
                to="/algorithms"
                className="inline-flex items-center text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
              >
                <ArrowLeft className="w-5 h-5 mr-2" />
                Back
              </Link>
              <div>
                <div className="flex items-center space-x-3 mb-2">
                  <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                    {algorithm.name}
                  </h1>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${difficultyColors[algorithm.difficulty]}`}>
                    {algorithm.difficulty}
                  </span>
                </div>
                <p className="text-gray-600 dark:text-gray-300">
                  {algorithm.description}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {showComplexity && (
                <div className="text-right">
                  <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                    <Clock className="w-4 h-4" />
                    <span>Time: {algorithm.timeComplexity}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                    <HardDrive className="w-4 h-4" />
                    <span>Space: {algorithm.spaceComplexity}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Visualization Area */}
          <div className="lg:col-span-3">
            {/* Input Configuration */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Input Configuration
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Array/Data (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={customInput}
                    onChange={(e) => setCustomInput(e.target.value)}
                    placeholder="e.g., 64, 34, 25, 12, 22, 11, 90"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
                {(algorithm.category === 'searching') && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Target Value
                    </label>
                    <input
                      type="text"
                      value={target}
                      onChange={(e) => setTarget(e.target.value)}
                      placeholder="e.g., 25"
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                  </div>
                )}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  onClick={() => setCustomInput('64,34,25,12,22,11,90')}
                  className="px-3 py-1 text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  Random Array
                </button>
                <button
                  onClick={() => setCustomInput('1,2,3,4,5,6,7,8,9,10')}
                  className="px-3 py-1 text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  Sorted Array
                </button>
                <button
                  onClick={() => setCustomInput('10,9,8,7,6,5,4,3,2,1')}
                  className="px-3 py-1 text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  Reverse Sorted
                </button>
              </div>
            </div>

            {/* Visualization Canvas */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Visualization
                </h3>
                <div className="flex items-center space-x-2">
                  <label className="text-sm text-gray-600 dark:text-gray-400">Speed:</label>
                  <input
                    type="range"
                    min="100"
                    max="2000"
                    step="100"
                    value={animationState.speed}
                    onChange={(e) => setAnimationState(prev => ({ ...prev, speed: parseInt(e.target.value) }))}
                    className="w-20"
                  />
                  <span className="text-sm text-gray-600 dark:text-gray-400 w-12">
                    {(2100 - animationState.speed) / 200}x
                  </span>
                </div>
              </div>
              
              <div className="min-h-[400px] flex items-center justify-center border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
                {VisualizationComponent ? (
                  <VisualizationComponent
                    algorithm={algorithm}
                    animationState={animationState}
                    setAnimationState={setAnimationState}
                    customInput={customInput}
                    target={target}
                  />
                ) : (
                  <div className="text-center">
                    <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                      Visualization Coming Soon
                    </h4>
                    <p className="text-gray-600 dark:text-gray-300">
                      This algorithm visualization is currently being developed.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Control Panel */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <button
                    onClick={animationState.isPlaying ? handlePause : handlePlay}
                    className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
                  >
                    {animationState.isPlaying ? (
                      <><Pause className="w-4 h-4 mr-2" /> Pause</>
                    ) : (
                      <><Play className="w-4 h-4 mr-2" /> Play</>
                    )}
                  </button>
                  
                  <button
                    onClick={handleStepBackward}
                    disabled={animationState.currentStep === 0}
                    className="inline-flex items-center px-3 py-2 bg-gray-600 hover:bg-gray-700 disabled:bg-gray-400 text-white font-medium rounded-lg transition-colors"
                  >
                    <SkipBack className="w-4 h-4" />
                  </button>
                  
                  <button
                    onClick={handleStepForward}
                    disabled={animationState.currentStep >= animationState.totalSteps - 1}
                    className="inline-flex items-center px-3 py-2 bg-gray-600 hover:bg-gray-700 disabled:bg-gray-400 text-white font-medium rounded-lg transition-colors"
                  >
                    <SkipForward className="w-4 h-4" />
                  </button>
                  
                  <button
                    onClick={handleReset}
                    className="inline-flex items-center px-3 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors"
                  >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Reset
                  </button>
                </div>
                
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Step {animationState.currentStep + 1} of {animationState.totalSteps || 1}
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Pseudo Code */}
            {showPseudoCode && (
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
                    <Code className="w-5 h-5 mr-2" />
                    Pseudo Code
                  </h3>
                  <button
                    onClick={() => setShowPseudoCode(false)}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    ×
                  </button>
                </div>
                <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 font-mono text-sm">
                  {algorithm.pseudoCode.map((line, index) => (
                    <div
                      key={index}
                      className={`py-1 px-2 rounded ${
                        index === animationState.currentStep
                          ? 'bg-blue-100 dark:bg-blue-900 text-blue-900 dark:text-blue-100'
                          : 'text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      <span className="text-gray-400 mr-2">{index + 1}</span>
                      {line}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Key Points */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Key Points
              </h3>
              <ul className="space-y-2">
                {algorithm.keyPoints.map((point, index) => (
                  <li key={index} className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0" />
                    <span className="text-gray-700 dark:text-gray-300 text-sm">{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Applications */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Applications
              </h3>
              <div className="space-y-2">
                {algorithm.applications.map((app, index) => (
                  <div key={index} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
                    <span className="text-gray-700 dark:text-gray-300 text-sm">{app}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Settings */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                <Settings className="w-5 h-5 mr-2" />
                Display Options
              </h3>
              <div className="space-y-3">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={showPseudoCode}
                    onChange={(e) => setShowPseudoCode(e.target.checked)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">Show Pseudo Code</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={showComplexity}
                    onChange={(e) => setShowComplexity(e.target.checked)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">Show Complexity</span>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}