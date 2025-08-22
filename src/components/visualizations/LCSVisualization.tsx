import React, { useState, useEffect, useCallback } from 'react';
import { Play, Pause, RotateCcw, SkipForward, SkipBack } from 'lucide-react';

interface LCSVisualizationProps {
  onStepChange?: (step: number, totalSteps: number) => void;
}

interface LCSStep {
  dp: number[][];
  currentI: number;
  currentJ: number;
  action: 'init' | 'compare' | 'match' | 'nomatch' | 'traceback' | 'complete';
  description: string;
  lcs: string;
  tracebackPath: { i: number; j: number }[];
  highlightCells: { i: number; j: number; type: 'current' | 'comparing' | 'traceback' }[];
  currentChars: { char1: string; char2: string; match: boolean };
}

const LCSVisualization: React.FC<LCSVisualizationProps> = ({ onStepChange }) => {
  const [steps, setSteps] = useState<LCSStep[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1000);
  const [string1, setString1] = useState('ABCDGH');
  const [string2, setString2] = useState('AEDFHR');
  const [selectedExample, setSelectedExample] = useState('example1');

  const examples = {
    example1: { str1: 'ABCDGH', str2: 'AEDFHR', name: 'Classic Example' },
    example2: { str1: 'AGGTAB', str2: 'GXTXAYB', name: 'DNA Sequence' },
    example3: { str1: 'HELLO', str2: 'WORLD', name: 'Simple Words' },
    example4: { str1: 'ABC', str2: 'DEF', name: 'No Common' },
    example5: { str1: 'PROGRAMMING', str2: 'ALGORITHM', name: 'Long Strings' }
  };

  const generateSteps = useCallback((str1: string, str2: string): LCSStep[] => {
    const steps: LCSStep[] = [];
    const m = str1.length;
    const n = str2.length;
    const dp: number[][] = Array(m + 1).fill(null).map(() => Array(n + 1).fill(0));

    // Initial state
    steps.push({
      dp: dp.map(row => [...row]),
      currentI: -1,
      currentJ: -1,
      action: 'init',
      description: `Initialize DP table for strings "${str1}" and "${str2}". First row and column are 0 (empty string cases).`,
      lcs: '',
      tracebackPath: [],
      highlightCells: [],
      currentChars: { char1: '', char2: '', match: false }
    });

    // Fill the DP table
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const char1 = str1[i - 1];
        const char2 = str2[j - 1];
        const isMatch = char1 === char2;

        steps.push({
          dp: dp.map(row => [...row]),
          currentI: i,
          currentJ: j,
          action: 'compare',
          description: `Comparing '${char1}' (from "${str1}") with '${char2}' (from "${str2}") at position (${i}, ${j}).`,
          lcs: '',
          tracebackPath: [],
          highlightCells: [
            { i, j, type: 'current' },
            { i: i - 1, j: j - 1, type: 'comparing' },
            { i: i - 1, j, type: 'comparing' },
            { i, j: j - 1, type: 'comparing' }
          ],
          currentChars: { char1, char2, match: isMatch }
        });

        if (isMatch) {
          dp[i][j] = dp[i - 1][j - 1] + 1;
          steps.push({
            dp: dp.map(row => [...row]),
            currentI: i,
            currentJ: j,
            action: 'match',
            description: `Characters match! dp[${i}][${j}] = dp[${i-1}][${j-1}] + 1 = ${dp[i-1][j-1]} + 1 = ${dp[i][j]}`,
            lcs: '',
            tracebackPath: [],
            highlightCells: [
              { i, j, type: 'current' },
              { i: i - 1, j: j - 1, type: 'comparing' }
            ],
            currentChars: { char1, char2, match: true }
          });
        } else {
          dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
          steps.push({
            dp: dp.map(row => [...row]),
            currentI: i,
            currentJ: j,
            action: 'nomatch',
            description: `Characters don't match. dp[${i}][${j}] = max(dp[${i-1}][${j}], dp[${i}][${j-1}]) = max(${dp[i-1][j]}, ${dp[i][j-1]}) = ${dp[i][j]}`,
            lcs: '',
            tracebackPath: [],
            highlightCells: [
              { i, j, type: 'current' },
              { i: i - 1, j, type: 'comparing' },
              { i, j: j - 1, type: 'comparing' }
            ],
            currentChars: { char1, char2, match: false }
          });
        }
      }
    }

    // Traceback to find the actual LCS
    let lcs = '';
    let i = m, j = n;
    const tracebackPath: { i: number; j: number }[] = [];

    steps.push({
      dp: dp.map(row => [...row]),
      currentI: i,
      currentJ: j,
      action: 'traceback',
      description: `Starting traceback from dp[${m}][${n}] = ${dp[m][n]} to find the actual LCS.`,
      lcs: '',
      tracebackPath: [],
      highlightCells: [{ i, j, type: 'current' }],
      currentChars: { char1: '', char2: '', match: false }
    });

    while (i > 0 && j > 0) {
      tracebackPath.push({ i, j });
      
      if (str1[i - 1] === str2[j - 1]) {
        lcs = str1[i - 1] + lcs;
        steps.push({
          dp: dp.map(row => [...row]),
          currentI: i,
          currentJ: j,
          action: 'traceback',
          description: `Characters '${str1[i-1]}' match. Add to LCS and move diagonally to (${i-1}, ${j-1}).`,
          lcs,
          tracebackPath: [...tracebackPath],
          highlightCells: [
            { i, j, type: 'current' },
            { i: i - 1, j: j - 1, type: 'traceback' }
          ],
          currentChars: { char1: str1[i-1], char2: str2[j-1], match: true }
        });
        i--;
        j--;
      } else if (dp[i - 1][j] > dp[i][j - 1]) {
        steps.push({
          dp: dp.map(row => [...row]),
          currentI: i,
          currentJ: j,
          action: 'traceback',
          description: `dp[${i-1}][${j}] (${dp[i-1][j]}) > dp[${i}][${j-1}] (${dp[i][j-1]}). Move up to (${i-1}, ${j}).`,
          lcs,
          tracebackPath: [...tracebackPath],
          highlightCells: [
            { i, j, type: 'current' },
            { i: i - 1, j, type: 'traceback' }
          ],
          currentChars: { char1: str1[i-1], char2: str2[j-1], match: false }
        });
        i--;
      } else {
        steps.push({
          dp: dp.map(row => [...row]),
          currentI: i,
          currentJ: j,
          action: 'traceback',
          description: `dp[${i}][${j-1}] (${dp[i][j-1]}) >= dp[${i-1}][${j}] (${dp[i-1][j]}). Move left to (${i}, ${j-1}).`,
          lcs,
          tracebackPath: [...tracebackPath],
          highlightCells: [
            { i, j, type: 'current' },
            { i, j: j - 1, type: 'traceback' }
          ],
          currentChars: { char1: str1[i-1], char2: str2[j-1], match: false }
        });
        j--;
      }
    }

    tracebackPath.push({ i, j });

    // Final result
    steps.push({
      dp: dp.map(row => [...row]),
      currentI: -1,
      currentJ: -1,
      action: 'complete',
      description: `LCS found: "${lcs}" with length ${lcs.length}. The longest common subsequence between "${str1}" and "${str2}" is "${lcs}".`,
      lcs,
      tracebackPath,
      highlightCells: tracebackPath.map(({ i, j }) => ({ i, j, type: 'traceback' as const })),
      currentChars: { char1: '', char2: '', match: false }
    });

    return steps;
  }, []);

  const initializeVisualization = useCallback(() => {
    const newSteps = generateSteps(string1, string2);
    setSteps(newSteps);
    setCurrentStep(0);
    setIsPlaying(false);
    onStepChange?.(0, newSteps.length);
  }, [string1, string2, generateSteps, onStepChange]);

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

  const handleExampleChange = (exampleKey: string) => {
    const example = examples[exampleKey as keyof typeof examples];
    setSelectedExample(exampleKey);
    setString1(example.str1);
    setString2(example.str2);
  };

  const currentStepData = steps[currentStep];

  const getCellColor = (i: number, j: number) => {
    if (!currentStepData) return 'bg-white dark:bg-gray-800';
    
    const highlight = currentStepData.highlightCells.find(h => h.i === i && h.j === j);
    if (highlight) {
      switch (highlight.type) {
        case 'current': return 'bg-blue-500 text-white';
        case 'comparing': return 'bg-yellow-200 dark:bg-yellow-800';
        case 'traceback': return 'bg-green-200 dark:bg-green-800';
      }
    }
    
    return 'bg-white dark:bg-gray-800';
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'init': return 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200';
      case 'compare': return 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200';
      case 'match': return 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200';
      case 'nomatch': return 'bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-200';
      case 'traceback': return 'bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200';
      case 'complete': return 'bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200';
      default: return 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200';
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
      <div className="mb-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Select Example:
          </label>
          <select
            value={selectedExample}
            onChange={(e) => handleExampleChange(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
          >
            {Object.entries(examples).map(([key, example]) => (
              <option key={key} value={key}>{example.name}</option>
            ))}
          </select>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              String 1:
            </label>
            <input
              type="text"
              value={string1}
              onChange={(e) => setString1(e.target.value.toUpperCase())}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              placeholder="Enter first string"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              String 2:
            </label>
            <input
              type="text"
              value={string2}
              onChange={(e) => setString2(e.target.value.toUpperCase())}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              placeholder="Enter second string"
            />
          </div>
        </div>
        
        <button
          onClick={initializeVisualization}
          className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          Generate LCS Visualization
        </button>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Animation Speed: {speed}ms
        </label>
        <input
          type="range"
          min="500"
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
          {/* Action indicator */}
          <div className={`p-3 rounded-lg text-center ${getActionColor(currentStepData.action)}`}>
            <h3 className="text-lg font-semibold mb-1">
              Action: {currentStepData.action.charAt(0).toUpperCase() + currentStepData.action.slice(1)}
            </h3>
            <p className="text-sm">{currentStepData.description}</p>
            {currentStepData.currentChars.char1 && (
              <p className="text-xs mt-1 opacity-75">
                Comparing: '{currentStepData.currentChars.char1}' vs '{currentStepData.currentChars.char2}' 
                {currentStepData.currentChars.match ? ' ✅ Match' : ' ❌ No Match'}
              </p>
            )}
          </div>

          {/* String display */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg">
              <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">String 1: "{string1}"</h4>
              <div className="flex gap-1">
                {string1.split('').map((char, index) => (
                  <div
                    key={index}
                    className={`w-8 h-8 flex items-center justify-center border border-gray-300 dark:border-gray-600 rounded ${
                      currentStepData.currentI > 0 && index === currentStepData.currentI - 1
                        ? 'bg-blue-500 text-white'
                        : 'bg-white dark:bg-gray-800'
                    }`}
                  >
                    {char}
                  </div>
                ))}
              </div>
            </div>
            
            <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg">
              <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">String 2: "{string2}"</h4>
              <div className="flex gap-1">
                {string2.split('').map((char, index) => (
                  <div
                    key={index}
                    className={`w-8 h-8 flex items-center justify-center border border-gray-300 dark:border-gray-600 rounded ${
                      currentStepData.currentJ > 0 && index === currentStepData.currentJ - 1
                        ? 'bg-blue-500 text-white'
                        : 'bg-white dark:bg-gray-800'
                    }`}
                  >
                    {char}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* DP Table */}
          <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg">
            <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4 text-center">Dynamic Programming Table</h4>
            <div className="overflow-x-auto">
              <div className="inline-block min-w-full">
                <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${string2.length + 2}, 1fr)` }}>
                  {/* Header row */}
                  <div className="w-8 h-8 flex items-center justify-center bg-gray-300 dark:bg-gray-600 font-bold text-xs"></div>
                  <div className="w-8 h-8 flex items-center justify-center bg-gray-300 dark:bg-gray-600 font-bold text-xs">ε</div>
                  {string2.split('').map((char, index) => (
                    <div key={index} className="w-8 h-8 flex items-center justify-center bg-gray-300 dark:bg-gray-600 font-bold text-xs">
                      {char}
                    </div>
                  ))}
                  
                  {/* Table rows */}
                  {currentStepData.dp.map((row, i) => (
                    <React.Fragment key={i}>
                      <div className="w-8 h-8 flex items-center justify-center bg-gray-300 dark:bg-gray-600 font-bold text-xs">
                        {i === 0 ? 'ε' : string1[i - 1]}
                      </div>
                      {row.map((cell, j) => (
                        <div
                          key={`${i}-${j}`}
                          className={`w-8 h-8 flex items-center justify-center border border-gray-300 dark:border-gray-600 text-xs font-medium transition-all duration-300 ${
                            getCellColor(i, j)
                          }`}
                        >
                          {cell}
                        </div>
                      ))}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Current LCS */}
          {currentStepData.lcs && (
            <div className="bg-green-100 dark:bg-green-900 p-4 rounded-lg">
              <h4 className="text-lg font-semibold text-green-800 dark:text-green-200 mb-2">Current LCS</h4>
              <div className="flex items-center gap-2">
                <span className="text-green-700 dark:text-green-300">LCS so far:</span>
                <div className="flex gap-1">
                  {currentStepData.lcs.split('').map((char, index) => (
                    <div
                      key={index}
                      className="w-8 h-8 flex items-center justify-center bg-green-500 text-white rounded font-bold"
                    >
                      {char}
                    </div>
                  ))}
                </div>
                <span className="text-green-700 dark:text-green-300">Length: {currentStepData.lcs.length}</span>
              </div>
            </div>
          )}

          {/* Final result */}
          {currentStepData.action === 'complete' && (
            <div className="bg-emerald-100 dark:bg-emerald-900 p-4 rounded-lg">
              <h4 className="text-lg font-semibold text-emerald-800 dark:text-emerald-200 mb-2">Final Result</h4>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-emerald-700 dark:text-emerald-300">Longest Common Subsequence:</span>
                  <div className="flex gap-1">
                    {currentStepData.lcs.split('').map((char, index) => (
                      <div
                        key={index}
                        className="w-8 h-8 flex items-center justify-center bg-emerald-500 text-white rounded font-bold"
                      >
                        {char}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="text-emerald-700 dark:text-emerald-300">
                  Length: {currentStepData.lcs.length}
                </div>
                <div className="text-emerald-700 dark:text-emerald-300">
                  Similarity: {((currentStepData.lcs.length / Math.max(string1.length, string2.length)) * 100).toFixed(1)}%
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="mt-8 p-4 bg-gray-100 dark:bg-gray-700 rounded-lg">
        <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">Legend</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-blue-500 rounded"></div>
            <span className="text-gray-700 dark:text-gray-300">Current Cell</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-yellow-200 dark:bg-yellow-800 rounded"></div>
            <span className="text-gray-700 dark:text-gray-300">Comparing</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-200 dark:bg-green-800 rounded"></div>
            <span className="text-gray-700 dark:text-gray-300">Traceback Path</span>
          </div>
        </div>
      </div>

      <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900 rounded-lg">
        <h4 className="text-lg font-semibold text-blue-800 dark:text-blue-200 mb-2">Algorithm Explanation</h4>
        <div className="text-sm text-blue-700 dark:text-blue-300 space-y-2">
          <p><strong>LCS Problem:</strong> Find the longest subsequence common to two sequences. A subsequence doesn't need to be contiguous.</p>
          <p><strong>DP Formula:</strong> If chars match: dp[i][j] = dp[i-1][j-1] + 1, else: dp[i][j] = max(dp[i-1][j], dp[i][j-1])</p>
          <p><strong>Time Complexity:</strong> O(m × n) where m and n are the lengths of the two strings</p>
          <p><strong>Space Complexity:</strong> O(m × n) for the DP table</p>
          <p><strong>Applications:</strong> DNA sequence analysis, file comparison, version control, plagiarism detection</p>
        </div>
      </div>
    </div>
  );
};

export default LCSVisualization;