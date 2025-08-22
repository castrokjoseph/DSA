import React, { useState, useEffect, useCallback } from 'react';
import { Play, Pause, RotateCcw, SkipForward, SkipBack } from 'lucide-react';

interface DijkstraVisualizationProps {
  onStepChange?: (step: number, totalSteps: number) => void;
}

interface Node {
  id: string;
  x: number;
  y: number;
  distance: number;
  visited: boolean;
  current: boolean;
  inQueue: boolean;
  previous: string | null;
}

interface Edge {
  from: string;
  to: string;
  weight: number;
  highlighted: boolean;
  inShortestPath: boolean;
}

interface DijkstraStep {
  nodes: Node[];
  edges: Edge[];
  queue: { id: string; distance: number }[];
  visited: string[];
  currentNode: string | null;
  description: string;
  distances: { [key: string]: number };
  shortestPath: string[];
}

const DijkstraVisualization: React.FC<DijkstraVisualizationProps> = ({ onStepChange }) => {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [steps, setSteps] = useState<DijkstraStep[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1500);
  const [startNode, setStartNode] = useState('A');
  const [endNode, setEndNode] = useState('F');

  const defaultGraph = {
    nodes: [
      { id: 'A', x: 100, y: 150 },
      { id: 'B', x: 250, y: 100 },
      { id: 'C', x: 250, y: 200 },
      { id: 'D', x: 400, y: 100 },
      { id: 'E', x: 400, y: 200 },
      { id: 'F', x: 550, y: 150 }
    ],
    edges: [
      { from: 'A', to: 'B', weight: 4 },
      { from: 'A', to: 'C', weight: 2 },
      { from: 'B', to: 'D', weight: 3 },
      { from: 'B', to: 'E', weight: 1 },
      { from: 'C', to: 'B', weight: 1 },
      { from: 'C', to: 'E', weight: 5 },
      { from: 'D', to: 'F', weight: 2 },
      { from: 'E', to: 'D', weight: 2 },
      { from: 'E', to: 'F', weight: 3 }
    ]
  };

  const generateSteps = useCallback((startNodeId: string, endNodeId: string): DijkstraStep[] => {
    const steps: DijkstraStep[] = [];
    const distances: { [key: string]: number } = {};
    const previous: { [key: string]: string | null } = {};
    const visited = new Set<string>();
    const queue: { id: string; distance: number }[] = [];
    const adjacencyList: { [key: string]: { node: string; weight: number }[] } = {};

    // Initialize distances and build adjacency list
    nodes.forEach(node => {
      distances[node.id] = node.id === startNodeId ? 0 : Infinity;
      previous[node.id] = null;
      queue.push({ id: node.id, distance: distances[node.id] });
      adjacencyList[node.id] = [];
    });

    edges.forEach(edge => {
      adjacencyList[edge.from].push({ node: edge.to, weight: edge.weight });
    });

    // Sort queue by distance
    queue.sort((a, b) => a.distance - b.distance);

    // Initial state
    steps.push({
      nodes: nodes.map(node => ({
        ...node,
        distance: distances[node.id],
        visited: false,
        current: node.id === startNodeId,
        inQueue: true,
        previous: null
      })),
      edges: edges.map(edge => ({ ...edge, highlighted: false, inShortestPath: false })),
      queue: [...queue],
      visited: [],
      currentNode: startNodeId,
      description: `Initialize: Set distance to ${startNodeId} = 0, all others = ∞. Add all nodes to priority queue.`,
      distances: { ...distances },
      shortestPath: []
    });

    while (queue.length > 0) {
      // Get node with minimum distance
      queue.sort((a, b) => a.distance - b.distance);
      const current = queue.shift()!;
      const currentNodeId = current.id;

      if (visited.has(currentNodeId) || distances[currentNodeId] === Infinity) {
        continue;
      }

      visited.add(currentNodeId);

      steps.push({
        nodes: nodes.map(node => ({
          ...node,
          distance: distances[node.id],
          visited: visited.has(node.id),
          current: node.id === currentNodeId,
          inQueue: queue.some(q => q.id === node.id) && !visited.has(node.id),
          previous: previous[node.id]
        })),
        edges: edges.map(edge => ({ ...edge, highlighted: false, inShortestPath: false })),
        queue: queue.filter(q => !visited.has(q.id)),
        visited: Array.from(visited),
        currentNode: currentNodeId,
        description: `Visit node ${currentNodeId} with distance ${distances[currentNodeId]}. Mark as visited.`,
        distances: { ...distances },
        shortestPath: []
      });

      // If we reached the end node, we can stop
      if (currentNodeId === endNodeId) {
        break;
      }

      // Update distances to neighbors
      const neighbors = adjacencyList[currentNodeId] || [];
      const updatedNeighbors: string[] = [];

      neighbors.forEach(({ node: neighborId, weight }) => {
        if (!visited.has(neighborId)) {
          const newDistance = distances[currentNodeId] + weight;
          if (newDistance < distances[neighborId]) {
            distances[neighborId] = newDistance;
            previous[neighborId] = currentNodeId;
            updatedNeighbors.push(neighborId);
            
            // Update queue
            const queueIndex = queue.findIndex(q => q.id === neighborId);
            if (queueIndex !== -1) {
              queue[queueIndex].distance = newDistance;
            }
          }
        }
      });

      if (updatedNeighbors.length > 0) {
        steps.push({
          nodes: nodes.map(node => ({
            ...node,
            distance: distances[node.id],
            visited: visited.has(node.id),
            current: node.id === currentNodeId,
            inQueue: queue.some(q => q.id === node.id) && !visited.has(node.id),
            previous: previous[node.id]
          })),
          edges: edges.map(edge => ({
            ...edge,
            highlighted: edge.from === currentNodeId && updatedNeighbors.includes(edge.to),
            inShortestPath: false
          })),
          queue: queue.filter(q => !visited.has(q.id)).sort((a, b) => a.distance - b.distance),
          visited: Array.from(visited),
          currentNode: currentNodeId,
          description: `Update distances: ${updatedNeighbors.map(n => `${n}=${distances[n]}`).join(', ')}`,
          distances: { ...distances },
          shortestPath: []
        });
      }
    }

    // Reconstruct shortest path
    const shortestPath: string[] = [];
    let current = endNodeId;
    while (current !== null) {
      shortestPath.unshift(current);
      current = previous[current];
    }

    // Final state with shortest path highlighted
    steps.push({
      nodes: nodes.map(node => ({
        ...node,
        distance: distances[node.id],
        visited: visited.has(node.id),
        current: false,
        inQueue: false,
        previous: previous[node.id]
      })),
      edges: edges.map(edge => {
        const isInPath = shortestPath.includes(edge.from) && shortestPath.includes(edge.to) &&
          Math.abs(shortestPath.indexOf(edge.from) - shortestPath.indexOf(edge.to)) === 1;
        return {
          ...edge,
          highlighted: false,
          inShortestPath: isInPath
        };
      }),
      queue: [],
      visited: Array.from(visited),
      currentNode: null,
      description: `Shortest path from ${startNodeId} to ${endNodeId}: ${shortestPath.join(' → ')} (distance: ${distances[endNodeId]})`,
      distances: { ...distances },
      shortestPath
    });

    return steps;
  }, [nodes, edges]);

  const initializeGraph = useCallback(() => {
    const initialNodes: Node[] = defaultGraph.nodes.map(node => ({
      ...node,
      distance: Infinity,
      visited: false,
      current: false,
      inQueue: false,
      previous: null
    }));
    
    const initialEdges: Edge[] = defaultGraph.edges.map(edge => ({
      ...edge,
      highlighted: false,
      inShortestPath: false
    }));
    
    setNodes(initialNodes);
    setEdges(initialEdges);
    
    // Generate steps after setting nodes and edges
    setTimeout(() => {
      const newSteps = generateSteps(startNode, endNode);
      setSteps(newSteps);
      setCurrentStep(0);
      setIsPlaying(false);
      onStepChange?.(0, newSteps.length);
    }, 0);
  }, [startNode, endNode, generateSteps, onStepChange]);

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
    if (edge.inShortestPath) return '#ef4444'; // red for shortest path
    if (edge.highlighted) return '#3b82f6'; // blue for highlighted
    return '#d1d5db'; // gray
  };

  const getEdgeWidth = (edge: Edge) => {
    if (edge.inShortestPath) return 4;
    if (edge.highlighted) return 3;
    return 2;
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
      <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Start Node:
          </label>
          <select
            value={startNode}
            onChange={(e) => setStartNode(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
          >
            {defaultGraph.nodes.map(node => (
              <option key={node.id} value={node.id}>{node.id}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            End Node:
          </label>
          <select
            value={endNode}
            onChange={(e) => setEndNode(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
          >
            {defaultGraph.nodes.map(node => (
              <option key={node.id} value={node.id}>{node.id}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="mb-6">
        <button
          onClick={initializeGraph}
          className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          Reset Graph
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

          <div className="flex justify-center">
            <svg width="650" height="300" className="border border-gray-300 dark:border-gray-600 rounded-lg">
              {/* Render edges */}
              {currentStepData.edges.map((edge, index) => {
                const fromNode = currentStepData.nodes.find(n => n.id === edge.from);
                const toNode = currentStepData.nodes.find(n => n.id === edge.to);
                if (!fromNode || !toNode) return null;
                
                const midX = (fromNode.x + toNode.x) / 2;
                const midY = (fromNode.y + toNode.y) / 2;
                
                return (
                  <g key={`edge-${index}`}>
                    <line
                      x1={fromNode.x}
                      y1={fromNode.y}
                      x2={toNode.x}
                      y2={toNode.y}
                      stroke={getEdgeColor(edge)}
                      strokeWidth={getEdgeWidth(edge)}
                      className="transition-all duration-300"
                      markerEnd="url(#arrowhead)"
                    />
                    <circle
                      cx={midX}
                      cy={midY}
                      r="12"
                      fill="white"
                      stroke={getEdgeColor(edge)}
                      strokeWidth="2"
                    />
                    <text
                      x={midX}
                      y={midY}
                      textAnchor="middle"
                      dy="0.35em"
                      fontSize="10"
                      fontWeight="bold"
                      fill={getEdgeColor(edge)}
                    >
                      {edge.weight}
                    </text>
                  </g>
                );
              })}
              
              {/* Arrow marker definition */}
              <defs>
                <marker
                  id="arrowhead"
                  markerWidth="10"
                  markerHeight="7"
                  refX="9"
                  refY="3.5"
                  orient="auto"
                >
                  <polygon
                    points="0 0, 10 3.5, 0 7"
                    fill="#d1d5db"
                  />
                </marker>
              </defs>
              
              {/* Render nodes */}
              {currentStepData.nodes.map((node) => (
                <g key={node.id}>
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={25}
                    fill={getNodeColor(node)}
                    stroke="#374151"
                    strokeWidth={2}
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
                  <text
                    x={node.x}
                    y={node.y + 8}
                    textAnchor="middle"
                    dy="0.35em"
                    fill="white"
                    fontSize="10"
                  >
                    {node.distance === Infinity ? '∞' : node.distance}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg">
              <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">Priority Queue</h4>
              <div className="space-y-2">
                {currentStepData.queue.length === 0 ? (
                  <div className="text-gray-500 dark:text-gray-400 italic">Empty</div>
                ) : (
                  currentStepData.queue
                    .sort((a, b) => a.distance - b.distance)
                    .map((item, index) => (
                      <div
                        key={`queue-${index}`}
                        className="bg-yellow-500 text-white px-3 py-2 rounded-md font-medium flex justify-between"
                      >
                        <span>{item.id}</span>
                        <span>{item.distance === Infinity ? '∞' : item.distance}</span>
                      </div>
                    ))
                )}
              </div>
            </div>
            
            <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg">
              <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">Distances</h4>
              <div className="space-y-2">
                {Object.entries(currentStepData.distances).map(([nodeId, distance]) => (
                  <div
                    key={nodeId}
                    className={`px-3 py-2 rounded-md font-medium flex justify-between ${
                      currentStepData.visited.includes(nodeId)
                        ? 'bg-green-500 text-white'
                        : 'bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200'
                    }`}
                  >
                    <span>{nodeId}</span>
                    <span>{distance === Infinity ? '∞' : distance}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {currentStepData.shortestPath.length > 0 && (
            <div className="bg-red-100 dark:bg-red-900 p-4 rounded-lg">
              <h4 className="text-lg font-semibold text-red-800 dark:text-red-200 mb-2">Shortest Path</h4>
              <div className="flex items-center gap-2 flex-wrap">
                {currentStepData.shortestPath.map((nodeId, index) => (
                  <React.Fragment key={nodeId}>
                    <div className="bg-red-500 text-white px-3 py-1 rounded-md font-medium">
                      {nodeId}
                    </div>
                    {index < currentStepData.shortestPath.length - 1 && (
                      <span className="text-red-600 dark:text-red-400 font-bold">→</span>
                    )}
                  </React.Fragment>
                ))}
              </div>
              <div className="mt-2 text-sm text-red-700 dark:text-red-300">
                Total Distance: {currentStepData.distances[endNode] === Infinity ? '∞' : currentStepData.distances[endNode]}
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
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-sm mt-2">
          <div className="flex items-center gap-2">
            <div className="w-4 h-1 bg-gray-300"></div>
            <span className="text-gray-700 dark:text-gray-300">Normal Edge</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-1 bg-blue-500"></div>
            <span className="text-gray-700 dark:text-gray-300">Highlighted</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-1 bg-red-500"></div>
            <span className="text-gray-700 dark:text-gray-300">Shortest Path</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DijkstraVisualization;