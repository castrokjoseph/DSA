import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Play, Clock, HardDrive, BookOpen } from 'lucide-react';
import { ALGORITHM_CATEGORIES } from '@/data/algorithms';

export default function AlgorithmCategory() {
  const { category } = useParams<{ category: string }>();
  const categoryData = ALGORITHM_CATEGORIES.find(cat => cat.id === category);

  if (!categoryData) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Category Not Found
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

  const difficultyColors = {
    Easy: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    Medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    Hard: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
  };

  const colorMap = {
    blue: 'from-blue-500 to-blue-600',
    green: 'from-green-500 to-green-600',
    purple: 'from-purple-500 to-purple-600',
    orange: 'from-orange-500 to-orange-600',
    red: 'from-red-500 to-red-600',
    indigo: 'from-indigo-500 to-indigo-600'
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header Section */}
      <div className={`bg-gradient-to-r ${colorMap[categoryData.color as keyof typeof colorMap]} text-white`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex items-center mb-6">
            <Link
              to="/algorithms"
              className="inline-flex items-center text-white/80 hover:text-white transition-colors mr-4"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back to Algorithms
            </Link>
          </div>
          
          <div className="flex items-center space-x-4 mb-6">
            <div className="w-16 h-16 bg-white/20 rounded-lg flex items-center justify-center">
              <BookOpen className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl md:text-5xl font-bold mb-2">
                {categoryData.name}
              </h1>
              <p className="text-xl text-white/90">
                {categoryData.description}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-6 text-white/90">
            <div className="flex items-center space-x-2">
              <BookOpen className="w-5 h-5" />
              <span>{categoryData.algorithms.length} Algorithms</span>
            </div>
            <div className="flex items-center space-x-2">
              <Play className="w-5 h-5" />
              <span>Interactive Visualizations</span>
            </div>
          </div>
        </div>
      </div>

      {/* Algorithms Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {categoryData.algorithms.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <BookOpen className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              No algorithms available
            </h3>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Algorithms for this category are coming soon!
            </p>
            <Link
              to="/algorithms"
              className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Browse Other Categories
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Available Algorithms
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                Click on any algorithm to start the interactive visualization
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {categoryData.algorithms.map((algorithm) => (
                <Link
                  key={algorithm.id}
                  to={`/algorithm/${algorithm.id}`}
                  className="group bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600"
                >
                  {/* Header */}
                  <div className="flex items-center justify-between mb-4">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${difficultyColors[algorithm.difficulty]}`}>
                      {algorithm.difficulty}
                    </span>
                    <Play className="w-5 h-5 text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors" />
                  </div>

                  {/* Title and Description */}
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {algorithm.name}
                  </h3>
                  
                  <p className="text-gray-600 dark:text-gray-300 mb-4 line-clamp-3">
                    {algorithm.description}
                  </p>

                  {/* Complexity Info */}
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center space-x-1">
                        <Clock className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-500 dark:text-gray-400">Time:</span>
                      </div>
                      <span className="font-mono text-gray-900 dark:text-white">{algorithm.timeComplexity}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center space-x-1">
                        <HardDrive className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-500 dark:text-gray-400">Space:</span>
                      </div>
                      <span className="font-mono text-gray-900 dark:text-white">{algorithm.spaceComplexity}</span>
                    </div>
                  </div>

                  {/* Applications */}
                  <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                    <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">Applications:</h4>
                    <div className="flex flex-wrap gap-2">
                      {algorithm.applications.slice(0, 2).map((app, index) => (
                        <span
                          key={index}
                          className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-2 py-1 rounded"
                        >
                          {app}
                        </span>
                      ))}
                      {algorithm.applications.length > 2 && (
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          +{algorithm.applications.length - 2} more
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}