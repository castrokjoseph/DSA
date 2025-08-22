import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle, Circle, Clock, Star, BookOpen, Target } from 'lucide-react';
import { ALGORITHMS } from '@/data/algorithms';
import { Algorithm } from '@/types/algorithm';

interface LearningPathItem {
  id: string;
  title: string;
  description: string;
  algorithms: Algorithm[];
  estimatedTime: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  prerequisites: string[];
}

const LEARNING_PATHS: LearningPathItem[] = [
  {
    id: 'fundamentals',
    title: 'Algorithm Fundamentals',
    description: 'Start your journey with basic searching and sorting algorithms',
    algorithms: ALGORITHMS.filter(alg => ['linear-search', 'binary-search', 'bubble-sort'].includes(alg.id)),
    estimatedTime: '2-3 hours',
    difficulty: 'Beginner',
    prerequisites: []
  },
  {
    id: 'sorting-mastery',
    title: 'Sorting Algorithm Mastery',
    description: 'Master all major sorting algorithms and understand their trade-offs',
    algorithms: ALGORITHMS.filter(alg => alg.category === 'sorting'),
    estimatedTime: '4-6 hours',
    difficulty: 'Intermediate',
    prerequisites: ['Algorithm Fundamentals']
  },
  {
    id: 'graph-algorithms',
    title: 'Graph Algorithm Explorer',
    description: 'Dive deep into graph traversal and shortest path algorithms',
    algorithms: ALGORITHMS.filter(alg => alg.category === 'graph'),
    estimatedTime: '6-8 hours',
    difficulty: 'Advanced',
    prerequisites: ['Algorithm Fundamentals']
  },
  {
    id: 'dynamic-programming',
    title: 'Dynamic Programming Journey',
    description: 'Learn to solve complex problems with dynamic programming techniques',
    algorithms: ALGORITHMS.filter(alg => alg.category === 'dynamic-programming'),
    estimatedTime: '8-10 hours',
    difficulty: 'Advanced',
    prerequisites: ['Algorithm Fundamentals', 'Graph Algorithm Explorer']
  }
];

export default function LearningPath() {
  const [completedAlgorithms, setCompletedAlgorithms] = useState<Set<string>>(new Set());
  const [selectedPath, setSelectedPath] = useState<string | null>(null);

  const toggleAlgorithmCompletion = (algorithmId: string) => {
    const newCompleted = new Set(completedAlgorithms);
    if (newCompleted.has(algorithmId)) {
      newCompleted.delete(algorithmId);
    } else {
      newCompleted.add(algorithmId);
    }
    setCompletedAlgorithms(newCompleted);
  };

  const getPathProgress = (path: LearningPathItem) => {
    const completed = path.algorithms.filter(alg => completedAlgorithms.has(alg.id)).length;
    return Math.round((completed / path.algorithms.length) * 100);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Beginner':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'Intermediate':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'Advanced':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Learning Paths
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            Structured learning journeys to master algorithms step by step. 
            Choose a path that matches your skill level and goals.
          </p>
        </div>

        {/* Progress Overview */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 flex items-center">
            <Target className="mr-2" size={24} />
            Your Progress
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                {completedAlgorithms.size}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Algorithms Completed</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 dark:text-green-400">
                {LEARNING_PATHS.filter(path => getPathProgress(path) === 100).length}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Paths Completed</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                {Math.round(LEARNING_PATHS.reduce((acc, path) => acc + getPathProgress(path), 0) / LEARNING_PATHS.length)}%
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Overall Progress</div>
            </div>
          </div>
        </div>

        {/* Learning Paths */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {LEARNING_PATHS.map((path) => {
            const progress = getPathProgress(path);
            const isSelected = selectedPath === path.id;
            
            return (
              <div key={path.id} className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
                {/* Path Header */}
                <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                        {path.title}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-300 mb-4">
                        {path.description}
                      </p>
                      
                      {/* Path Info */}
                      <div className="flex flex-wrap gap-2 mb-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          getDifficultyColor(path.difficulty)
                        }`}>
                          {path.difficulty}
                        </span>
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400 flex items-center">
                          <Clock className="mr-1" size={12} />
                          {path.estimatedTime}
                        </span>
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400 flex items-center">
                          <BookOpen className="mr-1" size={12} />
                          {path.algorithms.length} algorithms
                        </span>
                      </div>

                      {/* Prerequisites */}
                      {path.prerequisites.length > 0 && (
                        <div className="mb-4">
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Prerequisites:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {path.prerequisites.map((prereq) => (
                              <span key={prereq} className="text-xs bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400 px-2 py-1 rounded">
                                {prereq}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <button
                      onClick={() => setSelectedPath(isSelected ? null : path.id)}
                      className="ml-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      {isSelected ? 'Collapse' : 'Expand'}
                    </button>
                  </div>

                  {/* Progress Bar */}
                  <div className="mb-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Progress</span>
                      <span className="text-sm text-gray-600 dark:text-gray-400">{progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${progress}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                {/* Algorithm List */}
                {isSelected && (
                  <div className="p-6">
                    <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                      Algorithms in this path:
                    </h4>
                    <div className="space-y-3">
                      {path.algorithms.map((algorithm) => {
                        const isCompleted = completedAlgorithms.has(algorithm.id);
                        
                        return (
                          <div key={algorithm.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                            <div className="flex items-center space-x-3">
                              <button
                                onClick={() => toggleAlgorithmCompletion(algorithm.id)}
                                className="text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300"
                              >
                                {isCompleted ? <CheckCircle size={20} /> : <Circle size={20} />}
                              </button>
                              <div>
                                <h5 className={`font-medium ${
                                  isCompleted 
                                    ? 'text-gray-500 dark:text-gray-400 line-through' 
                                    : 'text-gray-900 dark:text-white'
                                }`}>
                                  {algorithm.name}
                                </h5>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                  {algorithm.description}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <span className={`px-2 py-1 rounded text-xs font-medium ${
                                getDifficultyColor(algorithm.difficulty)
                              }`}>
                                {algorithm.difficulty}
                              </span>
                              <Link
                                to={`/algorithm/${algorithm.id}`}
                                className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 transition-colors"
                              >
                                Learn
                              </Link>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Recommendations */}
        <div className="mt-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-8 text-white">
          <h2 className="text-2xl font-bold mb-4 flex items-center">
            <Star className="mr-2" size={24} />
            Recommended Next Steps
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-semibold mb-2">For Beginners</h3>
              <p className="text-blue-100 mb-2">
                Start with "Algorithm Fundamentals" to build a solid foundation in basic searching and sorting.
              </p>
              <Link
                to="/algorithm/linear-search"
                className="inline-block bg-white text-blue-600 px-4 py-2 rounded font-medium hover:bg-blue-50 transition-colors"
              >
                Start with Linear Search
              </Link>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-2">For Advanced Learners</h3>
              <p className="text-blue-100 mb-2">
                Challenge yourself with graph algorithms and dynamic programming for complex problem-solving.
              </p>
              <Link
                to="/algorithm/dfs"
                className="inline-block bg-white text-blue-600 px-4 py-2 rounded font-medium hover:bg-blue-50 transition-colors"
              >
                Explore Graph Algorithms
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}