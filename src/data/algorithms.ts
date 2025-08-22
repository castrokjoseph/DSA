import { Algorithm, ALGORITHM_CATEGORIES } from '@/types/algorithm';

export const ALGORITHMS: Algorithm[] = [
  // Searching Algorithms
  {
    id: 'linear-search',
    name: 'Linear Search',
    category: 'searching',
    difficulty: 'Easy',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    description: 'Search for an element by checking each element sequentially until found or end of array.',
    pseudoCode: [
      'for i = 0 to n-1:',
      '  if array[i] == target:',
      '    return i',
      'return -1'
    ],
    applications: ['Unsorted arrays', 'Small datasets', 'Simple search requirements'],
    keyPoints: ['Simple implementation', 'Works on unsorted data', 'Linear time complexity']
  },
  {
    id: 'binary-search',
    name: 'Binary Search',
    category: 'searching',
    difficulty: 'Medium',
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    description: 'Efficiently search in sorted arrays by repeatedly dividing search space in half.',
    pseudoCode: [
      'left = 0, right = n-1',
      'while left <= right:',
      '  mid = (left + right) / 2',
      '  if array[mid] == target: return mid',
      '  if array[mid] < target: left = mid + 1',
      '  else: right = mid - 1',
      'return -1'
    ],
    applications: ['Sorted arrays', 'Database indexing', 'Search optimization'],
    keyPoints: ['Requires sorted data', 'Logarithmic time complexity', 'Divide and conquer approach']
  },

  // Sorting Algorithms
  {
    id: 'bubble-sort',
    name: 'Bubble Sort',
    category: 'sorting',
    difficulty: 'Easy',
    timeComplexity: 'O(n²)',
    spaceComplexity: 'O(1)',
    description: 'Simple sorting algorithm that repeatedly steps through the list and swaps adjacent elements.',
    pseudoCode: [
      'for i = 0 to n-1:',
      '  for j = 0 to n-i-2:',
      '    if array[j] > array[j+1]:',
      '      swap(array[j], array[j+1])'
    ],
    applications: ['Educational purposes', 'Small datasets', 'Understanding sorting basics'],
    keyPoints: ['Simple implementation', 'Stable sorting', 'Poor performance on large data']
  },
  {
    id: 'quick-sort',
    name: 'Quick Sort',
    category: 'sorting',
    difficulty: 'Medium',
    timeComplexity: 'O(n log n) avg, O(n²) worst',
    spaceComplexity: 'O(log n)',
    description: 'Efficient divide-and-conquer sorting algorithm using pivot partitioning.',
    pseudoCode: [
      'function quickSort(array, low, high):',
      '  if low < high:',
      '    pivot = partition(array, low, high)',
      '    quickSort(array, low, pivot-1)',
      '    quickSort(array, pivot+1, high)'
    ],
    applications: ['General purpose sorting', 'In-place sorting', 'System libraries'],
    keyPoints: ['Divide and conquer', 'In-place sorting', 'Pivot selection matters']
  },
  {
    id: 'merge-sort',
    name: 'Merge Sort',
    category: 'sorting',
    difficulty: 'Medium',
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
    description: 'Stable divide-and-conquer sorting algorithm that merges sorted subarrays.',
    pseudoCode: [
      'function mergeSort(array):',
      '  if length <= 1: return array',
      '  mid = length / 2',
      '  left = mergeSort(array[0:mid])',
      '  right = mergeSort(array[mid:end])',
      '  return merge(left, right)'
    ],
    applications: ['Stable sorting required', 'External sorting', 'Linked lists'],
    keyPoints: ['Stable sorting', 'Guaranteed O(n log n)', 'Requires extra space']
  },

  // Graph Algorithms
  {
    id: 'dfs',
    name: 'Depth-First Search',
    category: 'graph',
    difficulty: 'Medium',
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    description: 'Graph traversal algorithm that explores as far as possible along each branch.',
    pseudoCode: [
      'function DFS(graph, start):',
      '  visited = set()',
      '  stack = [start]',
      '  while stack is not empty:',
      '    node = stack.pop()',
      '    if node not in visited:',
      '      visited.add(node)',
      '      for neighbor in graph[node]:',
      '        stack.append(neighbor)'
    ],
    applications: ['Path finding', 'Cycle detection', 'Topological sorting'],
    keyPoints: ['Uses stack (LIFO)', 'Explores depth first', 'Can detect cycles']
  },
  {
    id: 'bfs',
    name: 'Breadth-First Search',
    category: 'graph',
    difficulty: 'Medium',
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    description: 'Graph traversal algorithm that explores neighbors before going deeper.',
    pseudoCode: [
      'function BFS(graph, start):',
      '  visited = set()',
      '  queue = [start]',
      '  while queue is not empty:',
      '    node = queue.dequeue()',
      '    if node not in visited:',
      '      visited.add(node)',
      '      for neighbor in graph[node]:',
      '        queue.enqueue(neighbor)'
    ],
    applications: ['Shortest path', 'Level-order traversal', 'Connected components'],
    keyPoints: ['Uses queue (FIFO)', 'Explores breadth first', 'Finds shortest path']
  },
  {
    id: 'dijkstra',
    name: "Dijkstra's Algorithm",
    category: 'graph',
    difficulty: 'Hard',
    timeComplexity: 'O((V + E) log V)',
    spaceComplexity: 'O(V)',
    description: 'Find shortest paths from source to all vertices in weighted graph.',
    pseudoCode: [
      'function dijkstra(graph, start):',
      '  distances = {node: infinity for all nodes}',
      '  distances[start] = 0',
      '  priority_queue = [(0, start)]',
      '  while priority_queue:',
      '    current_distance, current = heappop(priority_queue)',
      '    for neighbor, weight in graph[current]:',
      '      distance = current_distance + weight',
      '      if distance < distances[neighbor]:',
      '        distances[neighbor] = distance',
      '        heappush(priority_queue, (distance, neighbor))'
    ],
    applications: ['GPS navigation', 'Network routing', 'Social networks'],
    keyPoints: ['Greedy algorithm', 'Uses priority queue', 'No negative weights']
  },

  // Dynamic Programming
  {
    id: 'fibonacci',
    name: 'Fibonacci (DP)',
    category: 'dynamic-programming',
    difficulty: 'Easy',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    description: 'Calculate Fibonacci numbers using dynamic programming to avoid redundant calculations.',
    pseudoCode: [
      'function fibonacci(n):',
      '  if n <= 1: return n',
      '  dp = [0, 1]',
      '  for i = 2 to n:',
      '    dp[i] = dp[i-1] + dp[i-2]',
      '  return dp[n]'
    ],
    applications: ['Mathematical sequences', 'Algorithm optimization', 'Teaching DP concepts'],
    keyPoints: ['Memoization', 'Bottom-up approach', 'Optimal substructure']
  },
  {
    id: 'knapsack',
    name: '0/1 Knapsack',
    category: 'dynamic-programming',
    difficulty: 'Hard',
    timeComplexity: 'O(nW)',
    spaceComplexity: 'O(nW)',
    description: 'Find maximum value that can be obtained with given weight limit.',
    pseudoCode: [
      'function knapsack(weights, values, W):',
      '  n = length(weights)',
      '  dp = 2D array[n+1][W+1]',
      '  for i = 1 to n:',
      '    for w = 1 to W:',
      '      if weights[i-1] <= w:',
      '        dp[i][w] = max(values[i-1] + dp[i-1][w-weights[i-1]], dp[i-1][w])',
      '      else:',
      '        dp[i][w] = dp[i-1][w]',
      '  return dp[n][W]'
    ],
    applications: ['Resource allocation', 'Investment planning', 'Optimization problems'],
    keyPoints: ['2D DP table', 'Optimal substructure', 'Space optimization possible']
  },

  // Additional Sorting Algorithms
  {
    id: 'insertion-sort',
    name: 'Insertion Sort',
    category: 'sorting',
    difficulty: 'Easy',
    timeComplexity: 'O(n²)',
    spaceComplexity: 'O(1)',
    description: 'Builds the final sorted array one item at a time by inserting elements in correct position.',
    pseudoCode: [
      'for i = 1 to n-1:',
      '  key = array[i]',
      '  j = i - 1',
      '  while j >= 0 and array[j] > key:',
      '    array[j+1] = array[j]',
      '    j = j - 1',
      '  array[j+1] = key'
    ],
    applications: ['Small datasets', 'Nearly sorted arrays', 'Online sorting'],
    keyPoints: ['Stable sorting', 'Adaptive algorithm', 'Good for small arrays']
  },
  {
    id: 'selection-sort',
    name: 'Selection Sort',
    category: 'sorting',
    difficulty: 'Easy',
    timeComplexity: 'O(n²)',
    spaceComplexity: 'O(1)',
    description: 'Finds minimum element and places it at the beginning, repeating for remaining array.',
    pseudoCode: [
      'for i = 0 to n-2:',
      '  min_idx = i',
      '  for j = i+1 to n-1:',
      '    if array[j] < array[min_idx]:',
      '      min_idx = j',
      '  swap(array[i], array[min_idx])'
    ],
    applications: ['Memory-constrained environments', 'Educational purposes', 'Small datasets'],
    keyPoints: ['In-place sorting', 'Not stable', 'Minimum swaps']
  },
  {
    id: 'heap-sort',
    name: 'Heap Sort',
    category: 'sorting',
    difficulty: 'Hard',
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(1)',
    description: 'Uses binary heap data structure to sort elements efficiently.',
    pseudoCode: [
      'function heapSort(array):',
      '  buildMaxHeap(array)',
      '  for i = n-1 down to 1:',
      '    swap(array[0], array[i])',
      '    heapify(array, 0, i)'
    ],
    applications: ['Priority queues', 'Memory-efficient sorting', 'Real-time systems'],
    keyPoints: ['In-place sorting', 'Not stable', 'Guaranteed O(n log n)']
  },

  // Additional Graph Algorithms
  {
    id: 'a-star',
    name: 'A* Algorithm',
    category: 'graph',
    difficulty: 'Hard',
    timeComplexity: 'O(b^d)',
    spaceComplexity: 'O(b^d)',
    description: 'Best-first search algorithm that finds optimal path using heuristic function.',
    pseudoCode: [
      'function aStar(start, goal, heuristic):',
      '  openSet = [start]',
      '  gScore = {start: 0}',
      '  fScore = {start: heuristic(start, goal)}',
      '  while openSet is not empty:',
      '    current = node in openSet with lowest fScore',
      '    if current == goal: return reconstructPath()',
      '    for neighbor in neighbors(current):',
      '      tentative_gScore = gScore[current] + distance(current, neighbor)',
      '      if tentative_gScore < gScore[neighbor]:',
      '        update scores and add to openSet'
    ],
    applications: ['Game AI pathfinding', 'Robotics navigation', 'GPS routing'],
    keyPoints: ['Uses heuristic function', 'Optimal if heuristic is admissible', 'Best-first search']
  },
  {
    id: 'topological-sort',
    name: 'Topological Sort',
    category: 'graph',
    difficulty: 'Medium',
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    description: 'Linear ordering of vertices in directed acyclic graph (DAG).',
    pseudoCode: [
      'function topologicalSort(graph):',
      '  visited = set()',
      '  stack = []',
      '  for vertex in graph:',
      '    if vertex not in visited:',
      '      dfsUtil(vertex, visited, stack)',
      '  return reverse(stack)'
    ],
    applications: ['Task scheduling', 'Course prerequisites', 'Build systems'],
    keyPoints: ['Only for DAGs', 'Multiple valid orderings', 'Uses DFS']
  },

  // Backtracking Algorithms
  {
    id: 'n-queens',
    name: 'N-Queens Problem',
    category: 'backtracking',
    difficulty: 'Hard',
    timeComplexity: 'O(N!)',
    spaceComplexity: 'O(N)',
    description: 'Place N queens on NxN chessboard so no two queens attack each other.',
    pseudoCode: [
      'function solveNQueens(n):',
      '  board = empty n×n board',
      '  solutions = []',
      '  backtrack(board, 0, solutions)',
      '  return solutions',
      '',
      'function backtrack(board, row, solutions):',
      '  if row == n: solutions.add(copy(board))',
      '  for col = 0 to n-1:',
      '    if isSafe(board, row, col):',
      '      board[row][col] = Queen',
      '      backtrack(board, row+1, solutions)',
      '      board[row][col] = Empty'
    ],
    applications: ['Constraint satisfaction', 'Game theory', 'Puzzle solving'],
    keyPoints: ['Backtracking technique', 'Constraint checking', 'Multiple solutions']
  },
  {
    id: 'sudoku-solver',
    name: 'Sudoku Solver',
    category: 'backtracking',
    difficulty: 'Hard',
    timeComplexity: 'O(9^(n*n))',
    spaceComplexity: 'O(n*n)',
    description: 'Solve 9x9 Sudoku puzzle using backtracking algorithm.',
    pseudoCode: [
      'function solveSudoku(board):',
      '  for row = 0 to 8:',
      '    for col = 0 to 8:',
      '      if board[row][col] == 0:',
      '        for num = 1 to 9:',
      '          if isValid(board, row, col, num):',
      '            board[row][col] = num',
      '            if solveSudoku(board): return true',
      '            board[row][col] = 0',
      '        return false',
      '  return true'
    ],
    applications: ['Puzzle games', 'Constraint satisfaction', 'Logic problems'],
    keyPoints: ['Backtracking with constraints', 'Recursive solution', 'Constraint propagation']
  },

  // Additional Dynamic Programming
  {
    id: 'lcs',
    name: 'Longest Common Subsequence',
    category: 'dynamic-programming',
    difficulty: 'Medium',
    timeComplexity: 'O(m*n)',
    spaceComplexity: 'O(m*n)',
    description: 'Find longest subsequence common to two sequences.',
    pseudoCode: [
      'function LCS(X, Y, m, n):',
      '  dp = 2D array[m+1][n+1]',
      '  for i = 0 to m:',
      '    for j = 0 to n:',
      '      if i == 0 or j == 0: dp[i][j] = 0',
      '      elif X[i-1] == Y[j-1]: dp[i][j] = dp[i-1][j-1] + 1',
      '      else: dp[i][j] = max(dp[i-1][j], dp[i][j-1])',
      '  return dp[m][n]'
    ],
    applications: ['DNA sequencing', 'File comparison', 'Version control'],
    keyPoints: ['2D DP table', 'Optimal substructure', 'Space optimization possible']
  },
  {
    id: 'coin-change',
    name: 'Coin Change',
    category: 'dynamic-programming',
    difficulty: 'Medium',
    timeComplexity: 'O(amount * coins)',
    spaceComplexity: 'O(amount)',
    description: 'Find minimum number of coins needed to make given amount.',
    pseudoCode: [
      'function coinChange(coins, amount):',
      '  dp = array[amount+1] filled with infinity',
      '  dp[0] = 0',
      '  for i = 1 to amount:',
      '    for coin in coins:',
      '      if coin <= i:',
      '        dp[i] = min(dp[i], dp[i-coin] + 1)',
      '  return dp[amount] if dp[amount] != infinity else -1'
    ],
    applications: ['Currency systems', 'Resource optimization', 'Change making'],
    keyPoints: ['Bottom-up DP', 'Greedy doesn\'t always work', 'Unbounded knapsack variant']
  },

  // Mathematical Algorithms
  {
    id: 'sieve-eratosthenes',
    name: 'Sieve of Eratosthenes',
    category: 'mathematical',
    difficulty: 'Medium',
    timeComplexity: 'O(n log log n)',
    spaceComplexity: 'O(n)',
    description: 'Efficiently find all prime numbers up to given limit.',
    pseudoCode: [
      'function sieveOfEratosthenes(n):',
      '  prime = boolean array[n+1] filled with true',
      '  prime[0] = prime[1] = false',
      '  for p = 2; p*p <= n; p++:',
      '    if prime[p]:',
      '      for i = p*p; i <= n; i += p:',
      '        prime[i] = false',
      '  return all indices where prime[i] is true'
    ],
    applications: ['Cryptography', 'Number theory', 'Mathematical computations'],
    keyPoints: ['Efficient prime generation', 'Sieving technique', 'Ancient algorithm']
  },
  {
    id: 'euclidean-gcd',
    name: 'Euclidean Algorithm (GCD)',
    category: 'mathematical',
    difficulty: 'Easy',
    timeComplexity: 'O(log min(a,b))',
    spaceComplexity: 'O(1)',
    description: 'Find greatest common divisor of two numbers efficiently.',
    pseudoCode: [
      'function gcd(a, b):',
      '  while b != 0:',
      '    temp = b',
      '    b = a % b',
      '    a = temp',
      '  return a'
    ],
    applications: ['Number theory', 'Cryptography', 'Fraction simplification'],
    keyPoints: ['Ancient algorithm', 'Very efficient', 'Basis for extended Euclidean']
  }
];

// Update categories with algorithms
ALGORITHM_CATEGORIES.forEach(category => {
  category.algorithms = ALGORITHMS.filter(algo => algo.category === category.id);
});

export { ALGORITHM_CATEGORIES };