import React, { useState, useEffect, useCallback } from 'react';
import { Play, Pause, RotateCcw, SkipForward, SkipBack } from 'lucide-react';

interface TopologicalSortVisualizationProps {
  onStepChange?: (step: number, totalSteps: number) => void;
}

interface Node {
  id: string;
  x: number;
  y: number;
  inDegree: number;
  visited: boolean;
  current: boolean;
  inQueue: boolean;
  processed: boolean;
  label: string;
}

interface Edge {
  from: string;
  to: string;
  processed: boolean;
}

interface TopologicalStep {
  nodes: Node[];
  edges: Edge[];
  queue: string[];
  result: string[];
  currentNode: string | null;
  description: string;
  inDegrees: { [key: string]: number };
  phase: 'init' | 'processing' | 'complete';
}

const TopologicalSortVisualization: React.FC<TopologicalSortVisualizationProps> = ({ onStepChange }) => {
  const [steps, setSteps] = useState<TopologicalStep[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1200);
  const [selectedGraph, setSelectedGraph] = useState('courses');

  const graphExamples = {
    courses: {
      name: 'Course Prerequisites',
      nodes: [
        { id: 'A', x: 100, y: 100, label: 'Math 101' },
        { id: 'B', x: 300, y: 100, label: 'Physics 101' },
        { id: 'C', x: 500, y: 100, label: 'Chemistry 101' },
        { id: 'D', x: 200, y: 200, label: 'Calculus' },
        { id: 'E', x: 400, y: 200, label: 'Physics 201' },
        { id: 'F', x: 300, y: 300, label: 'Engineering' }
      ],
      edges: [
        { from: 'A', to: 'D' }, // Math 101 → Calculus
        { from: 'B', to: 'E' }, // Physics 101 → Physics 201
        { from: 'D', to: 'F' }, // Calculus → Engineering
        { from: 'E', to: 'F' }, // Physics 201 → Engineering
        { from: 'C', to: 'F' }  // Chemistry 101 → Engineering
      ]
    },
    tasks: {
      name: 'Project Tasks',
      nodes: [
        { id: 'A', x: 100, y: 150, label: 'Design' },
        { id: 'B', x: 250, y: 100, label: 'Research' },
        { id: 'C', x: 250, y: 200, label: 'Planning' },
        { id: 'D', x: 400, y: 100, label: 'Development' },
        { id: 'E', x: 400, y: 200, label: 'Testing' },
        { id: 'F', x: 550, y: 150, label: 'Deployment' }
      ],
      edges: [
        { from: 'A', to: 'C' }, // Design → Planning
        { from: 'B', to: 'D' }, // Research → Development
        { from: 'C', to: 'D' }, // Planning → Development
        { from: 'C', to: 'E' }, // Planning → Testing
        { from: 'D', to: 'F' }, // Development → Deployment
        { from: 'E', to: 'F' }  // Testing → Deployment
      ]
    },
    simple: {
      name: 'Simple DAG',
      nodes: [
        { id: 'A', x: 150, y: 100, label: 'A' },
        { id: 'B', x: 300, y: 100, label: 'B' },
        { id: 'C', x: 450, y: 100, label: 'C' },
        { id: 'D', x: 225, y: 200, label: 'D' },
        { id: 'E', x: 375, y: 200, label: 'E' }
      ],
      edges: [
        { from: 'A', to: 'D' },
        { from: 'B', to: 'D' },
        { from: 'B', to: 'E' },
        { from: 'C', to: 'E' }
      ]
    }
  };

  const generateSteps = useCallback((graphData: any): TopologicalStep[] => {
    const steps: TopologicalStep[] = [];
    const nodes: Node[] = graphData.nodes.map((node: any) => ({
      ...node,
      inDegree: 0,
      visited: false,
      current: false,
      inQueue: false,
      processed: false
    }));
    
    const edges: Edge[] = graphData.edges.map((edge: any) => ({
      ...edge,
      processed: false
    }));

    // Calculate initial in-degrees
    const inDegrees: { [key: string]: number } = {};
    nodes.forEach(node => {
      inDegrees[node.id] = 0;
    });
    
    edges.forEach(edge => {
      inDegrees[edge.to]++;
    });
    
    // Update nodes with in-degrees
    nodes.forEach(node => {
      node.inDegree = inDegrees[node.id];
    });

    // Initial state
    steps.push({
      nodes: nodes.map(node => ({ ...node })),
      edges: edges.map(edge => ({ ...edge })),
      queue: [],
      result: [],
      currentNode: null,
      description: 'Initial graph with calculated in-degrees. Nodes with in-degree 0 have no dependencies.',
      inDegrees: { ...inDegrees },
      phase: 'init'
    });

    // Find all nodes with in-degree 0
    const queue: string[] = [];
    nodes.forEach(node => {
      if (node.inDegree === 0) {
        queue.push(node.id);
        node.inQueue = true;
      }
    });

    steps.push({
      nodes: nodes.map(node => ({ ...node })),
      edges: edges.map(edge => ({ ...edge })),
      queue: [...queue],
      result: [],
      currentNode: null,
      description: `Found ${queue.length} node(s) with in-degree 0: [${queue.join(', ')}]. Add them to the queue.`,
      inDegrees: { ...inDegrees },
      phase: 'init'
    });

    const result: string[] = [];
    
    // Process nodes using Kahn's algorithm
    while (queue.length > 0) {
      const currentNodeId = queue.shift()!;
      const currentNode = nodes.find(n => n.id === currentNodeId)!;
      
      // Mark current node
      currentNode.current = true;
      currentNode.inQueue = false;
      
      steps.push({
        nodes: nodes.map(node => ({ ...node })),
        edges: edges.map(edge => ({ ...edge })),
        queue: [...queue],
        result: [...result],
        currentNode: currentNodeId,
        description: `Process node ${currentNodeId} (${currentNode.label}). Add it to the topological order.`,
        inDegrees: { ...inDegrees },
        phase: 'processing'
      });
      
      // Add to result
      result.push(currentNodeId);
      currentNode.processed = true;
      currentNode.current = false;
      
      steps.push({
        nodes: nodes.map(node => ({ ...node })),
        edges: edges.map(edge => ({ ...edge })),
        queue: [...queue],
        result: [...result],
        currentNode: currentNodeId,
        description: `Node ${currentNodeId} added to result. Now process its outgoing edges.`,
        inDegrees: { ...inDegrees },
        phase: 'processing'
      });
      
      // Process all outgoing edges
      const outgoingEdges = edges.filter(edge => edge.from === currentNodeId);
      
      for (const edge of outgoingEdges) {
        edge.processed = true;
        inDegrees[edge.to]--;
        const targetNode = nodes.find(n => n.id === edge.to)!;
        targetNode.inDegree = inDegrees[edge.to];
        
        steps.push({
          nodes: nodes.map(node => ({ ...node })),
          edges: edges.map(edge => ({ ...edge })),
          queue: [...queue],
          result: [...result],
          currentNode: currentNodeId,
          description: `Remove edge ${currentNodeId} → ${edge.to}. In-degree of ${edge.to} becomes ${inDegrees[edge.to]}.`,
          inDegrees: { ...inDegrees },
          phase: 'processing'
        });
        
        // If in-degree becomes 0, add to queue
        if (inDegrees[edge.to] === 0 && !targetNode.processed && !targetNode.inQueue) {
          queue.push(edge.to);
          targetNode.inQueue = true;
          
          steps.push({
            nodes: nodes.map(node => ({ ...node })),
            edges: edges.map(edge => ({ ...edge })),
            queue: [...queue],
            result: [...result],
            currentNode: currentNodeId,
            description: `In-degree of ${edge.to} is now 0. Add ${edge.to} to the queue.`,
            inDegrees: { ...inDegrees },
            phase: 'processing'
          });
        }
      }
    }

    // Final state
    const isValidTopologicalSort = result.length === nodes.length;
    steps.push({
      nodes: nodes.map(node => ({ ...node, current: false, inQueue: false })),
      edges: edges.map(edge => ({ ...edge })),
      queue: [],
      result: [...result],
      currentNode: null,
      description: isValidTopologicalSort 
        ? `Topological sort complete! Order: ${result.map(id => {
            const node = nodes.find(n => n.id === id);
            return `${id} (${node?.label})`;
          }).join(' → ')}`
        : 'Graph contains a cycle! Topological sort is not possible.',
      inDegrees: { ...inDegrees },
      phase: 'complete'
    });

    return steps;
  }, []);

  const initializeVisualization = useCallback(() => {
    const graphData = graphExamples[selectedGraph as keyof typeof graphExamples];
    const newSteps = generateSteps(graphData);
    setSteps(newSteps);
    setCurrentStep(0);
    setIsPlaying(false);
    onStepChange?.(0, newSteps.length);
  }, [selectedGraph, generateSteps, onStepChange]);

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

  const currentStepData = steps[currentStep];

  const getNodeColor = (node: Node) => {
    if (node.current) return '#ef4444'; // red
    if (node.processed) return '#10b981'; // green
    if (node.inQueue) return '#f59e0b'; // yellow
    return '#6b7280'; // gray
  };

  const getNodeBorderColor = (node: Node) => {
    if (node.current) return '#dc2626';
    if (node.processed) return '#059669';
    if (node.inQueue) return '#d97706';
    return '#374151';
  };

  const getEdgeColor = (edge: Edge) => {
    return edge.processed ? '#d1d5db' : '#374151';
  };

  const getEdgeStyle = (edge: Edge) => {
    return edge.processed ? 'dashed' : 'solid';
  };

  const getPhaseColor = (phase: string) => {
    switch (phase) {
      case 'init': return 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200';
      case 'processing': return 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200';
      case 'complete': return 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200';
      default: return 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200';
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Select Graph Example:
        </label>
        <div className="flex gap-2">
          <select
            value={selectedGraph}
            onChange={(e) => setSelectedGraph(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
          >
            {Object.entries(graphExamples).map(([key, graph]) => (
              <option key={key} value={key}>{graph.name}</option>
            ))}
          </select>
          <button
            onClick={initializeVisualization}
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Reset Visualization
          </button>
        </div>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Animation Speed: {speed}ms
        </label>
        <input
          type="range"
          min="500"
          max="2500"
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
          {/* Phase indicator */}
          <div className={`p-3 rounded-lg text-center ${getPhaseColor(currentStepData.phase)}`}>
            <h3 className="text-lg font-semibold mb-1">
              Phase: {currentStepData.phase === 'init' ? 'Initialization' : 
                      currentStepData.phase === 'processing' ? 'Processing' : 'Complete'}
            </h3>
            <p className="text-sm">{currentStepData.description}</p>
          </div>

          {/* Graph visualization */}
          <div className="bg-gray-100 dark:bg-gray-700 p-6 rounded-lg">
            <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4 text-center">Dependency Graph</h4>
            <div className="flex justify-center">
              <svg width="650" height="400" className="border border-gray-300 dark:border-gray-600 rounded-lg">
                {/* Render edges */}
                {currentStepData.edges.map((edge, index) => {
                  const fromNode = currentStepData.nodes.find(n => n.id === edge.from);
                  const toNode = currentStepData.nodes.find(n => n.id === edge.to);
                  if (!fromNode || !toNode) return null;
                  
                  return (
                    <g key={`edge-${index}`}>
                      <defs>
                        <marker
                          id={`arrowhead-${index}`}
                          markerWidth="10"
                          markerHeight="7"
                          refX="9"
                          refY="3.5"
                          orient="auto"
                        >
                          <polygon
                            points="0 0, 10 3.5, 0 7"
                            fill={getEdgeColor(edge)}
                          />
                        </marker>
                      </defs>
                      <line
                        x1={fromNode.x}
                        y1={fromNode.y}
                        x2={toNode.x}
                        y2={toNode.y}
                        stroke={getEdgeColor(edge)}
                        strokeWidth={edge.processed ? 1 : 2}
                        strokeDasharray={getEdgeStyle(edge) === 'dashed' ? '5,5' : 'none'}
                        markerEnd={`url(#arrowhead-${index})`}
                        className="transition-all duration-300"
                      />
                    </g>
                  );
                })}
                
                {/* Render nodes */}
                {currentStepData.nodes.map((node) => (
                  <g key={node.id}>
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={25}
                      fill={getNodeColor(node)}
                      stroke={getNodeBorderColor(node)}
                      strokeWidth={3}
                      className="transition-all duration-300"
                    />
                    <text
                      x={node.x}
                      y={node.y - 5}
                      textAnchor="middle"
                      dy="0.35em"
                      fill="white"
                      fontSize="12"
                      fontWeight="bold"
                    >
                      {node.id}
                    </text>
                    <text
                      x={node.x}
                      y={node.y + 8}
                      textAnchor="middle"
                      dy="0.35em"
                      fill="white"
                      fontSize="10"
                    >
                      {node.inDegree}
                    </text>
                    <text
                      x={node.x}
                      y={node.y + 35}
                      textAnchor="middle"
                      dy="0.35em"
                      fill="#6b7280"
                      fontSize="10"
                      className="dark:fill-gray-400"
                    >
                      {node.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Queue */}
            <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg">
              <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">Queue (In-degree 0)</h4>
              <div className="space-y-2">
                {currentStepData.queue.length === 0 ? (
                  <div className="text-gray-500 dark:text-gray-400 italic">Empty</div>
                ) : (
                  currentStepData.queue.map((nodeId, index) => {
                    const node = currentStepData.nodes.find(n => n.id === nodeId);
                    return (
                      <div
                        key={`queue-${index}`}
                        className="bg-yellow-500 text-white px-3 py-2 rounded-md font-medium"
                      >
                        {nodeId} ({node?.label})
                      </div>
                    );
                  })
                )}
              </div>
            </div>
            
            {/* In-degrees */}
            <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg">
              <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">In-Degrees</h4>
              <div className="space-y-2">
                {Object.entries(currentStepData.inDegrees)
                  .sort(([a], [b]) => a.localeCompare(b))
                  .map(([nodeId, degree]) => {
                    const node = currentStepData.nodes.find(n => n.id === nodeId);
                    return (
                      <div
                        key={nodeId}
                        className={`px-3 py-2 rounded-md font-medium flex justify-between ${
                          degree === 0 && !node?.processed
                            ? 'bg-yellow-500 text-white'
                            : node?.processed
                            ? 'bg-green-500 text-white'
                            : 'bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200'
                        }`}
                      >
                        <span>{nodeId}</span>
                        <span>{degree}</span>
                      </div>
                    );
                  })
                }
              </div>
            </div>
            
            {/* Result */}
            <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg">
              <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">Topological Order</h4>
              <div className="space-y-2">
                {currentStepData.result.length === 0 ? (
                  <div className="text-gray-500 dark:text-gray-400 italic">None yet</div>
                ) : (
                  currentStepData.result.map((nodeId, index) => {
                    const node = currentStepData.nodes.find(n => n.id === nodeId);
                    return (
                      <div
                        key={`result-${index}`}
                        className="bg-green-500 text-white px-3 py-2 rounded-md font-medium flex justify-between"
                      >
                        <span>{index + 1}. {nodeId}</span>
                        <span className="text-xs opacity-75">({node?.label})</span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Final result */}
          {currentStepData.phase === 'complete' && currentStepData.result.length > 0 && (
            <div className="bg-green-100 dark:bg-green-900 p-4 rounded-lg">
              <h4 className="text-lg font-semibold text-green-800 dark:text-green-200 mb-2">Final Topological Order</h4>
              <div className="flex items-center gap-2 flex-wrap">
                {currentStepData.result.map((nodeId, index) => {
                  const node = currentStepData.nodes.find(n => n.id === nodeId);
                  return (
                    <React.Fragment key={nodeId}>
                      <div className="bg-green-500 text-white px-3 py-2 rounded-md font-medium">
                        {nodeId} ({node?.label})
                      </div>
                      {index < currentStepData.result.length - 1 && (
                        <span className="text-green-600 dark:text-green-400 font-bold">→</span>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="mt-8 p-4 bg-gray-100 dark:bg-gray-700 rounded-lg">
        <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">Legend</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-gray-500 rounded-full"></div>
            <span className="text-gray-700 dark:text-gray-300">Unprocessed</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-yellow-500 rounded-full"></div>
            <span className="text-gray-700 dark:text-gray-300">In Queue</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-red-500 rounded-full"></div>
            <span className="text-gray-700 dark:text-gray-300">Current</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-500 rounded-full"></div>
            <span className="text-gray-700 dark:text-gray-300">Processed</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 text-sm mt-2">
          <div className="flex items-center gap-2">
            <div className="w-4 h-1 bg-gray-800"></div>
            <span className="text-gray-700 dark:text-gray-300">Active Edge</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-1 bg-gray-300" style={{ borderTop: '1px dashed #d1d5db' }}></div>
            <span className="text-gray-700 dark:text-gray-300">Removed Edge</span>
          </div>
        </div>
      </div>

      <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900 rounded-lg">
        <h4 className="text-lg font-semibold text-blue-800 dark:text-blue-200 mb-2">Algorithm Explanation</h4>
        <div className="text-sm text-blue-700 dark:text-blue-300 space-y-2">
          <p><strong>Kahn's Algorithm:</strong> Repeatedly remove nodes with in-degree 0 and update the in-degrees of their neighbors.</p>
          <p><strong>Applications:</strong> Course scheduling, task ordering, dependency resolution, build systems.</p>
          <p><strong>Time Complexity:</strong> O(V + E) where V is vertices and E is edges</p>
          <p><strong>Space Complexity:</strong> O(V) for the queue and in-degree array</p>
          <p><strong>Note:</strong> Only works on Directed Acyclic Graphs (DAGs). If the graph has cycles, not all nodes will be processed.</p>
        </div>
      </div>
    </div>
  );
};

export default TopologicalSortVisualization;