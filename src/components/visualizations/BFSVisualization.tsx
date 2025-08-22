import React, { useState, useEffect, useCallback } from 'react';
import { Play, Pause, RotateCcw, SkipForward, SkipBack } from 'lucide-react';

interface BFSVisualizationProps {
  onStepChange?: (step: number, totalSteps: number) => void;
}

interface Node {
  id: string;
  x: number;
  y: number;
  visited: boolean;
  current: boolean;
  inQueue: boolean;
  level: number;
}

interface Edge {
  from: string;
  to: string;
  traversed: boolean;
}

interface BFSStep {
  nodes: Node[];
  edges: Edge[];
  queue: string[];
  visited: string[];
  currentNode: string | null;
  description: string;
  level: number;
}

const BFSVisualization: React.FC<BFSVisualizationProps> = ({ onStepChange }) => {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [steps, setSteps] = useState<BFSStep[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1000);
  const [startNode, setStartNode] = useState('A');

  const defaultGraph = {
    nodes: [
      { id: 'A', x: 200, y: 100 },
      { id: 'B', x: 100, y: 200 },
      { id: 'C', x: 300, y: 200 },
      { id: 'D', x: 50, y: 300 },
      { id: 'E', x: 150, y: 300 },
      { id: 'F', x: 250, y: 300 },
      { id: 'G', x: 350, y: 300 }
    ],
    edges: [
      { from: 'A', to: 'B' },
      { from: 'A', to: 'C' },
      { from: 'B', to: 'D' },
      { from: 'B', to: 'E' },
      { from: 'C', to: 'F' },
      { from: 'C', to: 'G' },
      { from: 'E', to: 'F' }
    ]
  };

  const generateSteps = useCallback((startNodeId: string): BFSStep[] => {
    const steps: BFSStep[] = [];
    const visited = new Set<string>();
    const queue: string[] = [startNodeId];
    const adjacencyList: { [key: string]: string[] } = {};
    const nodeLevels: { [key: string]: number } = {};
    let currentLevel = 0;

    // Build adjacency list
    edges.forEach(edge => {
      if (!adjacencyList[edge.from]) adjacencyList[edge.from] = [];
      if (!adjacencyList[edge.to]) adjacencyList[edge.to] = [];
      adjacencyList[edge.from].push(edge.to);
      adjacencyList[edge.to].push(edge.from);
    });

    // Set start node level
    nodeLevels[startNodeId] = 0;

    // Initial state
    steps.push({
      nodes: nodes.map(node => ({
        ...node,
        visited: false,
        current: node.id === startNodeId,
        inQueue: node.id === startNodeId,
        level: node.id === startNodeId ? 0 : -1
      })),
      edges: edges.map(edge => ({ ...edge, traversed: false })),
      queue: [startNodeId],
      visited: [],
      currentNode: startNodeId,
      description: `Starting BFS from node ${startNodeId}. Add ${startNodeId} to queue.`,
      level: 0
    });

    while (queue.length > 0) {
      const currentNodeId = queue.shift()!;
      
      if (!visited.has(currentNodeId)) {
        visited.add(currentNodeId);
        currentLevel = nodeLevels[currentNodeId] || 0;
        
        steps.push({
          nodes: nodes.map(node => ({
            ...node,
            visited: visited.has(node.id),
            current: node.id === currentNodeId,
            inQueue: queue.includes(node.id),
            level: nodeLevels[node.id] || -1
          })),
          edges: edges.map(edge => ({
            ...edge,
            traversed: (visited.has(edge.from) && visited.has(edge.to))
          })),
          queue: [...queue],
          visited: Array.from(visited),
          currentNode: currentNodeId,
          description: `Visit node ${currentNodeId} at level ${currentLevel}. Mark as visited.`,
          level: currentLevel
        });

        // Add neighbors to queue
        const neighbors = adjacencyList[currentNodeId] || [];
        const unvisitedNeighbors = neighbors.filter(neighbor => 
          !visited.has(neighbor) && !queue.includes(neighbor)
        );
        
        unvisitedNeighbors.forEach(neighbor => {
          queue.push(neighbor);
          nodeLevels[neighbor] = currentLevel + 1;
        });

        if (unvisitedNeighbors.length > 0) {
          steps.push({
            nodes: nodes.map(node => ({
              ...node,
              visited: visited.has(node.id),
              current: node.id === currentNodeId,
              inQueue: queue.includes(node.id),
              level: nodeLevels[node.id] || -1
            })),
            edges: edges.map(edge => ({
              ...edge,
              traversed: (visited.has(edge.from) && visited.has(edge.to))
            })),
            queue: [...queue],
            visited: Array.from(visited),
            currentNode: currentNodeId,
            description: `Add unvisited neighbors of ${currentNodeId} to queue: [${unvisitedNeighbors.join(', ')}] at level ${currentLevel + 1}`,
            level: currentLevel
          });
        }
      }
    }

    steps.push({
      nodes: nodes.map(node => ({
        ...node,
        visited: visited.has(node.id),
        current: false,
        inQueue: false,
        level: nodeLevels[node.id] || -1
      })),
      edges: edges.map(edge => ({
        ...edge,
        traversed: (visited.has(edge.from) && visited.has(edge.to))
      })),
      queue: [],
      visited: Array.from(visited),
      currentNode: null,
      description: 'BFS traversal complete! All reachable nodes have been visited level by level.',
      level: currentLevel
    });

    return steps;
  }, [nodes, edges]);

  const initializeGraph = useCallback(() => {
    const initialNodes: Node[] = defaultGraph.nodes.map(node => ({
      ...node,
      visited: false,
      current: false,
      inQueue: false,
      level: -1
    }));
    
    const initialEdges: Edge[] = defaultGraph.edges.map(edge => ({
      ...edge,
      traversed: false
    }));
    
    setNodes(initialNodes);
    setEdges(initialEdges);
    
    // Generate steps after setting nodes and edges
    setTimeout(() => {
      const newSteps = generateSteps(startNode);
      setSteps(newSteps);
      setCurrentStep(0);
      setIsPlaying(false);
      onStepChange?.(0, newSteps.length);
    }, 0);
  }, [startNode, generateSteps, onStepChange]);

  useEffect(() => {
    initializeGraph();
  }, [initializeGraph]);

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
    if (node.visited) return '#10b981'; // green
    if (node.inQueue) return '#f59e0b'; // yellow
    return '#6b7280'; // gray
  };

  const getEdgeColor = (edge: Edge) => {
    return edge.traversed ? '#10b981' : '#d1d5db';
  };

  const getLevelColor = (level: number) => {
    const colors = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899'];
    return colors[level % colors.length] || '#6b7280';
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Start Node:
        </label>
        <div className="flex gap-2">
          <select
            value={startNode}
            onChange={(e) => setStartNode(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
          >
            {defaultGraph.nodes.map(node => (
              <option key={node.id} value={node.id}>{node.id}</option>
            ))}
          </select>
          <button
            onClick={initializeGraph}
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Reset Graph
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
              Current Level: {currentStepData.level}
            </div>
          </div>

          <div className="flex justify-center">
            <svg width="400" height="400" className="border border-gray-300 dark:border-gray-600 rounded-lg">
              {/* Render edges */}
              {currentStepData.edges.map((edge, index) => {
                const fromNode = currentStepData.nodes.find(n => n.id === edge.from);
                const toNode = currentStepData.nodes.find(n => n.id === edge.to);
                if (!fromNode || !toNode) return null;
                
                return (
                  <line
                    key={`edge-${index}`}
                    x1={fromNode.x}
                    y1={fromNode.y}
                    x2={toNode.x}
                    y2={toNode.y}
                    stroke={getEdgeColor(edge)}
                    strokeWidth={edge.traversed ? 3 : 2}
                    className="transition-all duration-300"
                  />
                );
              })}
              
              {/* Render nodes */}
              {currentStepData.nodes.map((node) => (
                <g key={node.id}>
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={20}
                    fill={getNodeColor(node)}
                    stroke={node.level >= 0 ? getLevelColor(node.level) : '#374151'}
                    strokeWidth={node.level >= 0 ? 4 : 2}
                    className="transition-all duration-300"
                  />
                  <text
                    x={node.x}
                    y={node.y - 5}
                    textAnchor="middle"
                    dy="0.35em"
                    fill="white"
                    fontSize="14"
                    fontWeight="bold"
                  >
                    {node.id}
                  </text>
                  {node.level >= 0 && (
                    <text
                      x={node.x}
                      y={node.y + 8}
                      textAnchor="middle"
                      dy="0.35em"
                      fill="white"
                      fontSize="10"
                    >
                      L{node.level}
                    </text>
                  )}
                </g>
              ))}
            </svg>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg">
              <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">Queue (FIFO)</h4>
              <div className="flex flex-wrap gap-2">
                {currentStepData.queue.length === 0 ? (
                  <div className="text-gray-500 dark:text-gray-400 italic">Empty</div>
                ) : (
                  currentStepData.queue.map((nodeId, index) => (
                    <div
                      key={`queue-${index}`}
                      className="bg-yellow-500 text-white px-3 py-2 rounded-md font-medium"
                    >
                      {nodeId}
                    </div>
                  ))
                )}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                Front → Back
              </div>
            </div>
            
            <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg">
              <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">Visited Nodes</h4>
              <div className="flex flex-wrap gap-2">
                {currentStepData.visited.length === 0 ? (
                  <div className="text-gray-500 dark:text-gray-400 italic">None</div>
                ) : (
                  currentStepData.visited.map((nodeId, index) => (
                    <div
                      key={`visited-${index}`}
                      className="bg-green-500 text-white px-3 py-1 rounded-md font-medium"
                    >
                      {nodeId}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Level visualization */}
          <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg">
            <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">Levels</h4>
            <div className="space-y-2">
              {Array.from({ length: Math.max(...currentStepData.nodes.map(n => n.level)) + 1 }, (_, level) => {
                const nodesAtLevel = currentStepData.nodes.filter(n => n.level === level);
                if (nodesAtLevel.length === 0) return null;
                
                return (
                  <div key={level} className="flex items-center gap-2">
                    <div 
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: getLevelColor(level) }}
                    ></div>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Level {level}:
                    </span>
                    <div className="flex gap-1">
                      {nodesAtLevel.map(node => (
                        <span 
                          key={node.id}
                          className="text-sm bg-gray-200 dark:bg-gray-600 px-2 py-1 rounded"
                        >
                          {node.id}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <div className="mt-8 p-4 bg-gray-100 dark:bg-gray-700 rounded-lg">
        <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">Legend</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-gray-500 rounded-full"></div>
            <span className="text-gray-700 dark:text-gray-300">Unvisited</span>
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
            <span className="text-gray-700 dark:text-gray-300">Visited</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BFSVisualization;