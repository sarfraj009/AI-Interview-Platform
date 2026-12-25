export const QUEST_LEVELS = [
  {
    id: 1,
    title: "Programming Basics",
    shortTitle: "Basics",
    description: "Foundational coding constructs, variables, scope, control flow, and procedural logic.",
    prerequisite: "None (Unlocked for all new recruits)",
    badge: "Tier 1",
    accent: "from-blue-500 to-cyan-500",
    color: "#38BDF8",
    requiredCount: 0
  },
  {
    id: 2,
    title: "Data Structures",
    shortTitle: "Data Structures",
    description: "Linear and non-linear memory structures: Arrays, Linked Lists, Trees, Stacks, and Graphs.",
    prerequisite: "Complete at least 2 Level 1 topics",
    badge: "Tier 2",
    accent: "from-indigo-500 to-violet-500",
    color: "#8B5CF6",
    requiredCount: 2
  },
  {
    id: 3,
    title: "Web Development",
    shortTitle: "Web Dev",
    description: "Modern full-stack web stack: HTML5, CSS3, ES6+, React architecture, Node.js and RESTful services.",
    prerequisite: "Complete at least 3 Level 2 topics",
    badge: "Tier 3",
    accent: "from-emerald-500 to-teal-500",
    color: "#34D399",
    requiredCount: 3
  },
  {
    id: 4,
    title: "Algorithms",
    shortTitle: "Algorithms",
    description: "Optimization, sorting, searching, recursion, backtracking, and dynamic programming.",
    prerequisite: "Complete at least 2 Level 3 topics",
    badge: "Tier 4",
    accent: "from-amber-500 to-orange-500",
    color: "#FBBF24",
    requiredCount: 2
  },
  {
    id: 5,
    title: "Expert Challenges",
    shortTitle: "Expert System",
    description: "Distributed systems, SQL/NoSQL schema modeling, OS concurrency, and networking protocols.",
    prerequisite: "Complete at least 2 Level 4 topics",
    badge: "Tier 5 Elite",
    accent: "from-rose-500 to-purple-600",
    color: "#F43F5E",
    requiredCount: 2
  }
];

export const QUEST_CATEGORIES = [
  "All Topics",
  "Programming",
  "Data Structures",
  "Algorithms",
  "Web Development",
  "Database",
  "Operating Systems",
  "Computer Networks"
];

export const QUEST_TOPICS = [
  // LEVEL 1: Programming Basics
  {
    id: "lvl1_variables",
    level: 1,
    category: "Programming",
    title: "Variables and Data Types",
    description: "Primitive vs reference types, memory allocation, immutability, type casting, and variable scoping.",
    icon: "Variable",
    questionCount: 12,
    difficulty: "Easy",
    xp: 50,
    jobTitle: "Software Engineer - Core Basics",
    techStack: "Java, JavaScript, Python, Memory Allocation, Data Types"
  },
  {
    id: "lvl1_loops",
    level: 1,
    category: "Programming",
    title: "Conditions and Loops",
    description: "Branching constructs, switch-case semantics, loop invariants, break/continue, and nested iterations.",
    icon: "Repeat",
    questionCount: 15,
    difficulty: "Easy",
    xp: 50,
    jobTitle: "Software Engineer - Control Flow",
    techStack: "Control Flow, If-Else, For/While Loops, Branch Prediction"
  },
  {
    id: "lvl1_functions",
    level: 1,
    category: "Programming",
    title: "Functions and Scope",
    description: "Call stack execution frames, closures, parameter passing by value vs reference, and recursion entry.",
    icon: "Code",
    questionCount: 14,
    difficulty: "Easy",
    xp: 50,
    jobTitle: "Software Engineer - Functions & Scope",
    techStack: "Functions, Call Stack, Scope, Closures, Stack Frames"
  },

  // LEVEL 2: Data Structures
  {
    id: "lvl2_arrays",
    level: 2,
    category: "Data Structures",
    title: "Arrays and Matrices",
    description: "Contiguous memory layout, dynamic array resizing, 2D matrix traversal, and two-pointer techniques.",
    icon: "Layers",
    questionCount: 20,
    difficulty: "Medium",
    xp: 75,
    jobTitle: "Software Engineer - Array Structures",
    techStack: "Arrays, Matrices, Memory Locality, Two-Pointer, Sliding Window"
  },
  {
    id: "lvl2_strings",
    level: 2,
    category: "Data Structures",
    title: "Strings and Parsing",
    description: "String pools, StringBuilder buffers, pattern matching, substring searching, and ASCII/Unicode encoding.",
    icon: "FileCode",
    questionCount: 18,
    difficulty: "Medium",
    xp: 75,
    jobTitle: "Software Engineer - String Algorithms",
    techStack: "Strings, String Pool, Regex, Sliding Window, Parsing"
  },
  {
    id: "lvl2_linked_lists",
    level: 2,
    category: "Data Structures",
    title: "Linked Lists",
    description: "Singly, doubly, and circular linked nodes, cycle detection with Floyd's algorithm, and list reversals.",
    icon: "GitBranch",
    questionCount: 16,
    difficulty: "Medium",
    xp: 80,
    jobTitle: "Software Engineer - Linked Lists",
    techStack: "Singly Linked List, Doubly Linked List, Floyd Cycle Detection, Pointers"
  },
  {
    id: "lvl2_stacks_queues",
    level: 2,
    category: "Data Structures",
    title: "Stacks and Queues",
    description: "LIFO vs FIFO mechanics, monotonic stacks, deque applications, and circular buffer implementations.",
    icon: "Database",
    questionCount: 15,
    difficulty: "Medium",
    xp: 75,
    jobTitle: "Software Engineer - Stacks & Queues",
    techStack: "Stack, Queue, Deque, Monotonic Stack, Expression Parsing"
  },
  {
    id: "lvl2_trees",
    level: 2,
    category: "Data Structures",
    title: "Binary Trees & BST",
    description: "Tree traversals (Inorder, Preorder, Postorder, BFS), binary search trees, and balance principles.",
    icon: "FolderTree",
    questionCount: 22,
    difficulty: "Hard",
    xp: 100,
    jobTitle: "Software Engineer - Tree Structures",
    techStack: "Binary Trees, BST, DFS, BFS, Lowest Common Ancestor, AVL"
  },
  {
    id: "lvl2_graphs",
    level: 2,
    category: "Data Structures",
    title: "Graphs and Traversals",
    description: "Adjacency lists, DFS/BFS graph traversals, topological sort, and cycle detection in directed graphs.",
    icon: "Network",
    questionCount: 20,
    difficulty: "Hard",
    xp: 100,
    jobTitle: "Software Engineer - Graph Theory",
    techStack: "Graphs, Adjacency List, BFS, DFS, Topological Sort, Dijkstra"
  },

  // LEVEL 3: Web Development
  {
    id: "lvl3_html_css_js",
    level: 3,
    category: "Web Development",
    title: "HTML, CSS & JS Core",
    description: "DOM tree lifecycle, CSS Flexbox/Grid layouts, JS Event Loop, Promises, and prototype inheritance.",
    icon: "Globe",
    questionCount: 25,
    difficulty: "Medium",
    xp: 80,
    jobTitle: "Frontend Web Developer",
    techStack: "HTML5, CSS3, JavaScript ES6+, Event Loop, DOM API, Web Storage"
  },
  {
    id: "lvl3_react",
    level: 3,
    category: "Web Development",
    title: "React & Component Architecture",
    description: "Virtual DOM reconciliation, custom hooks, useEffect lifecycle, state management, and memoization.",
    icon: "Boxes",
    questionCount: 22,
    difficulty: "Medium",
    xp: 90,
    jobTitle: "React.js Engineer",
    techStack: "React 18, React Hooks, Context API, Virtual DOM, Fiber Architecture"
  },
  {
    id: "lvl3_node_apis",
    level: 3,
    category: "Web Development",
    title: "Node.js & Backend APIs",
    description: "Node asynchronous I/O, Express routing, REST status conventions, JWT authentication, and CORS.",
    icon: "Server",
    questionCount: 20,
    difficulty: "Medium",
    xp: 90,
    jobTitle: "Backend Node.js Engineer",
    techStack: "Node.js, Express, REST APIs, JWT, Middleware, HTTP Headers"
  },

  // LEVEL 4: Algorithms
  {
    id: "lvl4_hashing",
    level: 4,
    category: "Algorithms",
    title: "Hashing & HashMaps",
    description: "Hash collision resolution (chaining vs open addressing), load factors, amortized O(1) lookups, and sets.",
    icon: "Hash",
    questionCount: 16,
    difficulty: "Medium",
    xp: 85,
    jobTitle: "Algorithm Specialist - Hashing",
    techStack: "Hash Functions, Collisions, HashMap, HashSet, Amortized Complexity"
  },
  {
    id: "lvl4_sorting_searching",
    level: 4,
    category: "Algorithms",
    title: "Sorting and Searching",
    description: "Binary search on answers, Quicksort partitioning, Mergesort divide-and-conquer, and stability.",
    icon: "ArrowUpDown",
    questionCount: 18,
    difficulty: "Medium",
    xp: 85,
    jobTitle: "Algorithm Specialist - Sorting & Searching",
    techStack: "Binary Search, QuickSort, MergeSort, HeapSort, In-Place Sorting"
  },
  {
    id: "lvl4_recursion",
    level: 4,
    category: "Algorithms",
    title: "Recursion & Backtracking",
    description: "Recursive base cases, pruning decision trees, N-Queens, permutation generation, and subset algorithms.",
    icon: "RotateCcw",
    questionCount: 18,
    difficulty: "Hard",
    xp: 110,
    jobTitle: "Algorithm Specialist - Backtracking",
    techStack: "Recursion, Backtracking, Subsets, Permutations, Sudoku Solver"
  },
  {
    id: "lvl4_dp",
    level: 4,
    category: "Algorithms",
    title: "Dynamic Programming",
    description: "Optimal substructure, overlapping subproblems, memoization vs bottom-up tabulation, and 0/1 Knapsack.",
    icon: "Cpu",
    questionCount: 24,
    difficulty: "Hard",
    xp: 125,
    jobTitle: "Algorithm Specialist - Dynamic Programming",
    techStack: "Dynamic Programming, Memoization, Tabulation, Knapsack, LCS, LIS"
  },

  // LEVEL 5: Expert Challenges
  {
    id: "lvl5_sql_dbms",
    level: 5,
    category: "Database",
    title: "SQL & DBMS Architecture",
    description: "ACID transactions, B-Tree vs Hash indexes, query execution plans, normalization, and locking levels.",
    icon: "Database",
    questionCount: 25,
    difficulty: "Hard",
    xp: 120,
    jobTitle: "Database & Backend Architect",
    techStack: "SQL, PostgreSQL, MongoDB, Index Optimization, ACID, Normalization"
  },
  {
    id: "lvl5_os_concurrency",
    level: 5,
    category: "Operating Systems",
    title: "Operating Systems & Concurrency",
    description: "Process vs thread memory spaces, virtual memory paging, deadlock prevention, semaphores, and race conditions.",
    icon: "Terminal",
    questionCount: 22,
    difficulty: "Hard",
    xp: 120,
    jobTitle: "Systems & Concurrency Engineer",
    techStack: "OS Kernels, Threads, Processes, Mutex, Semaphores, Deadlock, Virtual Memory"
  },
  {
    id: "lvl5_networks",
    level: 5,
    category: "Computer Networks",
    title: "Computer Networks & Protocols",
    description: "TCP 3-way handshake, UDP trade-offs, HTTP/1.1 vs HTTP/2/3, TLS encryption, and DNS resolution paths.",
    icon: "Radio",
    questionCount: 20,
    difficulty: "Hard",
    xp: 120,
    jobTitle: "Network Infrastructure Engineer",
    techStack: "TCP/IP, UDP, HTTP/2, HTTPS/TLS, DNS, WebSockets, OSI Model"
  },
  {
    id: "lvl5_system_design",
    level: 5,
    category: "Algorithms",
    title: "System Design & Scalability",
    description: "CAP theorem, load balancing strategies, caching tiers (Redis), database sharding, and message queues.",
    icon: "Zap",
    questionCount: 25,
    difficulty: "Hard",
    xp: 150,
    jobTitle: "Principal System Architect",
    techStack: "High-Level System Design, Microservices, Caching, Sharding, Kafka, CAP Theorem"
  }
];

export const QUEST_CHALLENGES = [
  {
    id: "easy_algo_sprint",
    title: "Algorithm Novice Sprint",
    difficulty: "Easy",
    duration: "~10 mins",
    questionCount: 5,
    rewardPoints: 75,
    category: "Programming",
    description: "Fast-paced algorithmic verification focusing on two-pointers, basic string manipulation, and loop efficiency.",
    techStack: "Arrays, Loops, Two-Pointer, Time Complexity",
    jobTitle: "Junior Software Engineer - Algorithm Sprint"
  },
  {
    id: "medium_ds_crucible",
    title: "Data Structure Crucible",
    difficulty: "Medium",
    duration: "~15 mins",
    questionCount: 5,
    rewardPoints: 120,
    category: "Data Structures",
    description: "Intensive inquiry assessing Linked Lists, Tree balance, Stack applications, and HashMap collisions.",
    techStack: "Stacks, Queues, Binary Trees, HashMaps",
    jobTitle: "Software Engineer - Data Structures Crucible"
  },
  {
    id: "hard_dp_gauntlet",
    title: "Dynamic Programming Gauntlet",
    difficulty: "Hard",
    duration: "~20 mins",
    questionCount: 5,
    rewardPoints: 200,
    category: "Algorithms",
    description: "Hardcore scenario questions testing memoization, state-space transitions, and knapsack problem variations.",
    techStack: "Dynamic Programming, Memoization, Recursion, Optimization",
    jobTitle: "Senior Algorithm Engineer - DP Gauntlet"
  },
  {
    id: "mixed_fullstack_quest",
    title: "Full-Stack Enterprise Gauntlet",
    difficulty: "Mixed",
    duration: "~20 mins",
    questionCount: 5,
    rewardPoints: 150,
    category: "Web Development",
    description: "Comprehensive full-stack simulation bridging React hooks, REST concurrency, SQL indexes, and distributed architecture.",
    techStack: "React, Node.js, Spring Boot, SQL, REST APIs",
    jobTitle: "Full-Stack Engineer - Enterprise Gauntlet"
  }
];

export const LEVELS = QUEST_LEVELS;
export const TOPICS = QUEST_TOPICS;
export const CHALLENGES = QUEST_CHALLENGES;

export const CATEGORIES = [
  { id: 'ALL', label: 'All Topics' },
  { id: 'Programming', label: 'Programming' },
  { id: 'Data Structures', label: 'Data Structures' },
  { id: 'Algorithms', label: 'Algorithms' },
  { id: 'Web Development', label: 'Web Development' },
  { id: 'Database', label: 'Database' },
  { id: 'Operating Systems', label: 'Operating Systems' },
  { id: 'Computer Networks', label: 'Computer Networks' }
];

export const INITIAL_QUEST_STATE = {
  currentLevel: 1,
  unlockedLevels: [1],
  completedTopics: [],
  completedChallenges: [],
  totalPoints: 0,
  streak: 0,
  questionsSolved: 0,
  achievements: []
};

