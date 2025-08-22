export interface Algorithm {
  id: string;
  name: string;
  category: AlgorithmCategory;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  timeComplexity: string;
  spaceComplexity: string;
  description: string;
  pseudoCode: string[];
  applications: string[];
  keyPoints: string[];
}

export type AlgorithmCategory = 
  | 'searching'
  | 'sorting'
  | 'graph'
  | 'dynamic-programming'
  | 'greedy'
  | 'divide-conquer'
  | 'backtracking'
  | 'mathematical'
  | 'string'
  | 'linked-list'
  | 'tree';

export interface AlgorithmStep {
  id: number;
  description: string;
  code: string;
  highlight: number[];
  data: any;
}

export interface AnimationState {
  isPlaying: boolean;
  isPaused: boolean;
  currentStep: number;
  totalSteps: number;
  speed: number;
  data: any;
}

export interface CategoryInfo {
  id: AlgorithmCategory;
  name: string;
  description: string;
  icon: string;
  color: string;
  algorithms: Algorithm[];
}

export const ALGORITHM_CATEGORIES: CategoryInfo[] = [
  {
    id: 'searching',
    name: 'Searching Algorithms',
    description: 'Find elements efficiently in data structures',
    icon: 'Search',
    color: 'blue',
    algorithms: []
  },
  {
    id: 'sorting',
    name: 'Sorting Algorithms',
    description: 'Arrange elements in a specific order',
    icon: 'ArrowUpDown',
    color: 'green',
    algorithms: []
  },
  {
    id: 'graph',
    name: 'Graph Algorithms',
    description: 'Traverse and analyze graph structures',
    icon: 'Network',
    color: 'purple',
    algorithms: []
  },
  {
    id: 'dynamic-programming',
    name: 'Dynamic Programming',
    description: 'Solve complex problems by breaking them down',
    icon: 'Layers',
    color: 'orange',
    algorithms: []
  },
  {
    id: 'greedy',
    name: 'Greedy Algorithms',
    description: 'Make locally optimal choices',
    icon: 'Target',
    color: 'red',
    algorithms: []
  },
  {
    id: 'divide-conquer',
    name: 'Divide & Conquer',
    description: 'Break problems into smaller subproblems',
    icon: 'Split',
    color: 'indigo',
    algorithms: []
  },
  {
    id: 'backtracking',
    name: 'Backtracking',
    description: 'Explore solutions by trying partial solutions and abandoning them if they cannot lead to a complete solution',
    icon: 'RotateCcw',
    color: 'pink',
    algorithms: []
  },
  {
    id: 'mathematical',
    name: 'Mathematical Algorithms',
    description: 'Number theory and mathematical computations',
    icon: 'Calculator',
    color: 'teal',
    algorithms: []
  }
];