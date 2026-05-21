const { OpenAI } = require('openai');
const Interview = require('../models/Interview');

// Initialize OpenAI client if API key is provided
const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

// Rich set of pre-defined mock questions for robust offline development/fallback
const MOCK_QUESTIONS = {
  'MERN Stack': {
    Beginner: [
      'What are the core components of the MERN stack and how do they interact with each other?',
      'What is the difference between Virtual DOM and Real DOM in React?',
      'How do you handle routing in a MERN stack application?',
      'What is the purpose of Express.js in a MERN stack application?',
      'Explain how Mongoose connects a Node.js application to MongoDB.',
    ],
    Intermediate: [
      'Explain the MERN stack data flow during a standard API request-response cycle from frontend to database.',
      'How does React Server-Side Rendering (SSR) differ from Client-Side Rendering (CSR) in a MERN setup?',
      'What are the best practices for handling authentication and state management across a MERN app?',
      'Explain Mongoose middleware and pre-save hooks with a practical MERN stack example.',
      'How do you optimize the performance of MongoDB queries in a high-traffic Express backend?',
    ],
    Advanced: [
      'Design a scalable, secure microservices architecture for an enterprise-level MERN stack application.',
      'Explain React Server Components and their integration with a MERN stack ecosystem.',
      'Detail how to implement real-time synchronization between MongoDB and React client using MongoDB Change Streams and WebSockets.',
      'Explain advanced indexing strategies, aggregation pipelines, and sharding in MongoDB for MERN.',
      'How do you manage security vulnerabilities, CORS, CSRF, and rate limiting in a production Express API?',
    ],
  },
  'React': {
    Beginner: [
      'What is React and what are its key features?',
      'What are React Hooks and why are they used?',
      'Explain the difference between functional and class components.',
      'What is JSX and how does the browser read it?',
      'How do you pass data from parent to child components?',
    ],
    Intermediate: [
      'Explain the rendering cycle of a React component and how `useEffect` fits into it.',
      'What is the React Context API and when should it be preferred over state management libraries like Redux?',
      'How do you implement code splitting and lazy loading in a Vite + React application?',
      'Explain the difference between `useMemo` and `useCallback` with code examples.',
      'How do you handle forms, validation, and controlled vs. uncontrolled components in React?',
    ],
    Advanced: [
      'Explain React Fibers, the reconciliation algorithm, and concurrent mode rendering.',
      'Design a custom state synchronization hook that handles race conditions, caching, and state invalidation.',
      'How do you profile React application performance, locate memory leaks, and prevent unnecessary re-renders?',
      'Explain how React handles synthetic events and the event delegation mechanism internally.',
      'Explain the architecture of a custom rendering engine using React Reconciler.',
    ],
  },
  'Node.js': {
    Beginner: [
      'What is Node.js and how does it differ from browser-side JavaScript?',
      'Explain the event loop in Node.js in simple terms.',
      'What is `npm` and what is the difference between `dependencies` and `devDependencies`?',
      'How do you read a file synchronously vs asynchronously in Node.js?',
      'What is the purpose of the `module.exports` object?',
    ],
    Intermediate: [
      'Explain the phases of the Node.js Event Loop in detail (timers, poll, check, close, etc.).',
      'What is the difference between `process.nextTick()` and `setImmediate()`?',
      'Explain streams in Node.js, their types, and how you would pipe a large file read stream to a write stream.',
      'How do you handle errors globally and process uncaught exceptions/unhandled rejections in Node.js?',
      'What are worker threads, and when should you use them over clustering or async operations?',
    ],
    Advanced: [
      'Explain memory management in V8, garbage collection cycles, and how to debug a memory leak in Node.js production.',
      'How do you implement a highly scalable Node.js server that handles 100,000 concurrent websocket connections?',
      'Detail the implementation of custom writable, readable, and transform streams from scratch.',
      'Explain the differences between Node.js cluster module, PM2 cluster mode, and containerized scaling.',
      'How does Node.js interact with libuv, thread pools, and OS-level asynchronous system calls?',
    ],
  },
  'JavaScript': {
    Beginner: [
      'What are the data types available in JavaScript?',
      'Explain the difference between `var`, `let`, and `const`.',
      'What is the difference between `==` and `===`?',
      'What is closure in JavaScript and can you give a simple example?',
      'Explain arrow functions and how they differ from normal functions.',
    ],
    Intermediate: [
      'Explain prototype-based inheritance and prototype chains in JavaScript.',
      'What is scope chain and lexical scoping?',
      'Explain the difference between Call, Apply, and Bind with examples.',
      'What are Promises and how do they resolve async control flows compared to generator functions?',
      'Explain the event propagation phases (Capturing, Targeting, Bubbling) in the DOM.',
    ],
    Advanced: [
      'Deeply analyze Javascript memory allocation, execution contexts, variable hoisting, and scope environments.',
      'How do you implement a fully functional custom Promise class supporting `.then()`, `.catch()`, and `.all()`?',
      'Explain WeakMap and WeakSet, detailing their garbage collection mechanics and practical use cases.',
      'What is JavaScript Currying and how do you write a utility function to curry any input function dynamically?',
      'Explain the implementation details of the V8 engine compilation pipeline (Ignition and TurboFan).',
    ],
  },
  'DSA': {
    Beginner: [
      'What is a Linked List and how does it differ from an Array?',
      'Explain the Bubble Sort algorithm and its time complexity.',
      'What is a Stack and a Queue? Give real-world examples of their use.',
      'How do you find the middle element of a singly linked list in one pass?',
      'Explain Binary Search and its pre-requisites.',
    ],
    Intermediate: [
      'Explain Depth First Search (DFS) and Breadth First Search (BFS) algorithms on graphs and trees.',
      'What is a Hash Table and how are collisions resolved (chaining vs. open addressing)?',
      'Describe the concept of Dynamic Programming and solve the Fibonacci sequence efficiently using memoization.',
      'Explain how a Red-Black Tree or AVL tree maintains self-balancing guarantees.',
      'How do you find the longest common subsequence (LCS) between two strings?',
    ],
    Advanced: [
      'Design and implement a Least Recently Used (LRU) Cache with O(1) operations for get and put.',
      'Solve the "Merge k Sorted Lists" problem with an optimal heap structure, detailing space/time complexities.',
      'Explain Segment Trees or Fenwick Trees (Binary Indexed Trees) and how they support range query and update operations.',
      'Discuss the implementation and time complexity of Dijkstra\'s, Bellman-Ford, and Floyd-Warshall shortest path algorithms.',
      'Explain the sliding window technique, mono-stacks, and how they apply to the "Largest Rectangle in Histogram" problem.',
    ],
  },
  'HR Interview': {
    Beginner: [
      'Tell me about yourself and your professional journey.',
      'Why do you want to join our company?',
      'What are your greatest strengths and weaknesses?',
      'Describe a situation where you had to work in a team to achieve a goal.',
      'Where do you see yourself in five years?',
    ],
    Intermediate: [
      'Tell me about a time you had a conflict with a peer or supervisor and how you resolved it.',
      'How do you handle tight deadlines, pressure, and competing priorities in a project environment?',
      'Give an example of a mistake you made on a project, how you handled the fallout, and what you learned.',
      'How do you stay updated with technological shifts and decide what to learn next?',
      'How would you handle a situation where a key stakeholder disagrees with your technical approach?',
    ],
    Advanced: [
      'Describe a time you spearheaded a major technical migration or initiative. How did you get team buy-in?',
      'How do you mentor junior developers, manage constructive criticism, and grow engineering talent within your team?',
      'How do you balance engineering excellence/technical debt vs. fast product delivery and business constraints?',
      'Tell me about a time you failed to deliver a critical project milestones. How did you manage expectations and rebuild trust?',
      'What is your management/collaboration style when leading cross-functional teams with design, product, and QA?',
    ],
  },
  'DBMS': {
    Beginner: [
      'What is a Database Management System (DBMS) and what are its main types?',
      'What is SQL and how does it differ from NoSQL database models?',
      'Explain Primary Key, Foreign Key, and Unique Key constraints.',
      'What are the advantages of normalization in a database?',
      'What are DBMS JOINs? Name the primary types.',
    ],
    Intermediate: [
      'Explain ACID properties in database transaction management with real-world scenarios.',
      'What are database indexes? Explain the difference between Clustered and Non-clustered Indexes.',
      'What is Database Normalization? Explain 1NF, 2NF, 3NF, and BCNF with examples.',
      'Explain transaction isolation levels (Read Uncommitted, Read Committed, Repeatable Read, Serializable) and concurrency anomalies.',
      'How do you write and optimize complex SQL queries involving aggregations, subqueries, and window functions?',
    ],
    Advanced: [
      'Explain database sharding, replication patterns (master-slave, multi-master), and partition strategies for global scale.',
      'Explain how B-Trees and B+ Trees work internally and why they are selected for relational index representations.',
      'Explain the CAP theorem and Pacelc theorem, mapping MongoDB, Cassandra, and PostgreSQL behavior under partition states.',
      'How does Write-Ahead Logging (WAL) and MVCC (Multi-Version Concurrency Control) function in modern DBMS engines?',
      'Explain Query Optimizer plans, table scans, index scans, hash joins, and loop joins, detailing performance debug workflows.',
    ],
  },
  'Operating System': {
    Beginner: [
      'What is an Operating System and what are its core functionalities?',
      'Explain the difference between a process and a thread.',
      'What is Virtual Memory and what is its main benefit?',
      'What is a deadlock and what are the conditions required for a deadlock to occur?',
      'What is the difference between multitasking and multiprocessing?',
    ],
    Intermediate: [
      'Explain the CPU scheduling algorithms: FCFS, Shortest Job First, Round Robin, and Priority Scheduling.',
      'What is paging and segmentation? Explain page faults and how they are handled by the MMU.',
      'Describe Process Synchronization using Semaphores and Mutexes. How do they differ?',
      'Explain the Banker\'s Algorithm for deadlock avoidance.',
      'What is cache coherence and what are the techniques to maintain it in multi-core processors?',
    ],
    Advanced: [
      'Deeply analyze thread context switching overhead, kernel space vs. user space executions, and syscall transitions.',
      'Explain the buddy memory allocation system, slab allocation, and physical memory zone mappings in the Linux kernel.',
      'How do copy-on-write page sharing, dirty page flushing, and page replacement algorithms (LRU, Clock, Second Chance) work under heavy swap pressure?',
      'Detail the implementation of lock-free data structures using Compare-And-Swap (CAS) assembly instructions.',
      'Explain directory node (inode) structures, journaling file systems, and how system crashes maintain integrity via write logs.',
    ],
  },
};

// @desc    Generate interview questions
// @route   POST /api/interview/generate
// @access  Private
const generateQuestions = async (req, res) => {
  try {
    const { category, difficulty, questionCount } = req.body;
    const userId = req.user._id;

    if (!category || !difficulty || !questionCount) {
      return res.status(400).json({ success: false, message: 'Please provide category, difficulty, and questionCount' });
    }

    const parsedQuestionCount = parseInt(questionCount, 10);
    if (parsedQuestionCount !== 5 && parsedQuestionCount !== 10) {
      return res.status(400).json({ success: false, message: 'Question count must be 5 or 10' });
    }

    let questions = [];

    if (openai) {
      try {
        const prompt = `You are an expert technical recruiter. Generate exactly ${parsedQuestionCount} professional, distinct interview questions for a candidate preparing for a ${category} interview at the ${difficulty} level.
Return the response strictly as a JSON array of strings, where each element is a single question.
Example output format:
[
  "Question 1?",
  "Question 2?"
]
Ensure the questions range in depth according to the chosen difficulty level.
Do not include any markdown formatting, no \`\`\`json blocks, no leading/trailing comments. Return ONLY the raw JSON string containing the array.`;

        const response = await openai.chat.completions.create({
          model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.7,
        });

        const rawContent = response.choices[0].message.content.trim();
        // Clean markdown backticks if any
        const cleanedContent = rawContent
          .replace(/^```json\s*/i, '')
          .replace(/^```\s*/, '')
          .replace(/```$/, '')
          .trim();

        questions = JSON.parse(cleanedContent);
      } catch (aiError) {
        console.error('OpenAI API error during question generation:', aiError);
        // Fallback to mock questions if API errors out
        questions = getMockQuestions(category, difficulty, parsedQuestionCount);
      }
    } else {
      // Offline fallback
      questions = getMockQuestions(category, difficulty, parsedQuestionCount);
    }

    // Double check formatting or count
    if (!Array.isArray(questions) || questions.length === 0) {
      questions = getMockQuestions(category, difficulty, parsedQuestionCount);
    }

    // Limit to requested count
    questions = questions.slice(0, parsedQuestionCount);

    // Save initial interview record in database
    const interview = await Interview.create({
      userId,
      category,
      difficulty,
      questions,
      answers: Array(questions.length).fill(''),
    });

    res.status(200).json({
      success: true,
      data: interview,
    });
  } catch (error) {
    console.error('Generate Questions Error:', error);
    res.status(500).json({ success: false, message: 'Server error generating questions' });
  }
};

// Helper to retrieve pre-defined mock questions
function getMockQuestions(category, difficulty, count) {
  const categoryData = MOCK_QUESTIONS[category] || MOCK_QUESTIONS['JavaScript'];
  const difficultyData = categoryData[difficulty] || categoryData['Beginner'];
  
  // Return the desired number of questions (up to count)
  return difficultyData.slice(0, count);
}

// @desc    Evaluate interview answers
// @route   POST /api/interview/evaluate
// @access  Private
const evaluateAnswers = async (req, res) => {
  try {
    const { interviewId, answers } = req.body;

    if (!interviewId || !Array.isArray(answers)) {
      return res.status(400).json({ success: false, message: 'Please provide interviewId and answers array' });
    }

    // Retrieve interview from DB
    const interview = await Interview.findById(interviewId);
    if (!interview) {
      return res.status(404).json({ success: false, message: 'Interview session not found' });
    }

    // Check if the interview belongs to the logged-in user
    if (interview.userId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ success: false, message: 'Unauthorized access to this interview' });
    }

    const questions = interview.questions;
    let score = 0;
    let feedback = '';
    let strengths = [];
    let weaknesses = [];
    let improvements = [];
    let evaluations = [];

    if (openai) {
      try {
        const prompt = `You are an expert senior tech interviewer grading a candidate's responses for a ${interview.category} interview at the ${interview.difficulty} level.
Evaluate the following questions and the candidate's answers.

Questions:
${JSON.stringify(questions, null, 2)}

Candidate's Answers:
${JSON.stringify(answers, null, 2)}

Please provide your evaluation strictly in the following JSON format:
{
  "score": <overall score out of 100 as an integer number>,
  "feedback": "<overall feedback summary paragraph summarizing the performance>",
  "strengths": ["<strength 1>", "<strength 2>", ...],
  "weaknesses": ["<weakness 1>", "<weakness 2>", ...],
  "improvements": ["<improvement suggestion 1>", "<improvement suggestion 2>", ...],
  "evaluations": [
    {
      "question": "<the question>",
      "answer": "<candidate's answer>",
      "score": <score out of 10 as an integer number>,
      "feedback": "<specific feedback for this question, explaining what they answered well and what was missing or incorrect>"
    }
  ]
}
Make sure the "evaluations" array has exactly ${questions.length} elements corresponding directly to the questions.
Do not include any markdown formatting, no \`\`\`json blocks, no leading/trailing comments. Return ONLY the raw JSON string representing the object.`;

        const response = await openai.chat.completions.create({
          model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.2, // low temperature for consistent evaluation structure
        });

        const rawContent = response.choices[0].message.content.trim();
        const cleanedContent = rawContent
          .replace(/^```json\s*/i, '')
          .replace(/^```\s*/, '')
          .replace(/```$/, '')
          .trim();

        const evalResult = JSON.parse(cleanedContent);
        
        score = evalResult.score || 0;
        feedback = evalResult.feedback || 'Evaluation completed.';
        strengths = evalResult.strengths || [];
        weaknesses = evalResult.weaknesses || [];
        improvements = evalResult.improvements || [];
        evaluations = evalResult.evaluations || [];
      } catch (aiError) {
        console.error('OpenAI evaluation failed. Falling back to local scoring rules:', aiError);
        // Fallback to local scoring evaluation if AI fails
        const fallback = generateLocalEvaluation(questions, answers, interview.category, interview.difficulty);
        score = fallback.score;
        feedback = fallback.feedback;
        strengths = fallback.strengths;
        weaknesses = fallback.weaknesses;
        improvements = fallback.improvements;
        evaluations = fallback.evaluations;
      }
    } else {
      // Offline fallback
      const fallback = generateLocalEvaluation(questions, answers, interview.category, interview.difficulty);
      score = fallback.score;
      feedback = fallback.feedback;
      strengths = fallback.strengths;
      weaknesses = fallback.weaknesses;
      improvements = fallback.improvements;
      evaluations = fallback.evaluations;
    }

    // Update the DB record with answers and scores
    interview.answers = answers;
    interview.score = score;
    interview.feedback = feedback;
    interview.strengths = strengths;
    interview.weaknesses = weaknesses;
    interview.improvements = improvements;
    interview.evaluations = evaluations;

    await interview.save();

    res.status(200).json({
      success: true,
      data: interview,
    });
  } catch (error) {
    console.error('Evaluate Answers Error:', error);
    res.status(500).json({ success: false, message: 'Server error during answer evaluation' });
  }
};

// Generates local mock feedback when offline or OpenAI key is missing
function generateLocalEvaluation(questions, answers, category, difficulty) {
  let totalScore = 0;
  const evaluations = questions.map((q, idx) => {
    const ans = (answers[idx] || '').trim();
    let qScore = 0;
    let qFeedback = '';

    if (ans.length === 0) {
      qScore = 0;
      qFeedback = 'No answer was provided. To gain points, please describe the core concepts related to this question.';
    } else if (ans.length < 15) {
      qScore = 3;
      qFeedback = 'The answer is too brief. You mentioned some terms, but you should explain with proper structure, definition, or a code example.';
    } else if (ans.length < 50) {
      qScore = 6;
      qFeedback = 'Decent start. You understand the foundational concept but you should elaborate on practical application, trade-offs, or advanced edge cases.';
    } else {
      qScore = 9;
      qFeedback = 'Excellent answer! You covered the core principles, detailed the practical applications, and showed good technical communication skills.';
    }

    totalScore += qScore;
    return {
      question: q,
      answer: ans,
      score: qScore,
      feedback: qFeedback,
    };
  });

  const avgScorePercent = Math.round((totalScore / (questions.length * 10)) * 100);
  
  let feedback = '';
  let strengths = [];
  let weaknesses = [];
  let improvements = [];

  if (avgScorePercent < 50) {
    feedback = `The interview shows a basic level of understanding in ${category} (${difficulty}). However, key concepts are missing or need deeper study. Study the official docs and try explaining with concrete code snippets.`;
    strengths = ['Attempted the setup and provided answers.'];
    weaknesses = ['Answers lack depth and detailed explanations.', 'Many core technical terms were not elaborated.'];
    improvements = ['Write longer, detailed answers.', 'Use code blocks or pseudo-code to illustrate concepts.', 'Practice mock problems daily.'];
  } else if (avgScorePercent < 80) {
    feedback = `Good job! You have a solid grasp of ${category} at the ${difficulty} level. With some polishing around architecture patterns and edge cases, you will be fully ready for a production interview.`;
    strengths = ['Good conceptual definitions.', 'Demonstrated understanding of core APIs/workflows.'];
    weaknesses = ['Could provide more structural code examples.', 'Did not mention performance optimizations/drawbacks in detail.'];
    improvements = ['Incorporate performance optimization points.', 'Discuss alternative solutions and comparative analyses.'];
  } else {
    feedback = `Outstanding performance! You displayed advanced expertise in ${category} (${difficulty}). Your communication is precise, and you demonstrate great technical competence.`;
    strengths = ['Clear, thorough explanations.', 'Great structured arguments and terminology usage.', 'Strong demonstration of core logic.'];
    weaknesses = ['Minor room for architectural detailing in complex areas.'];
    improvements = ['Learn micro-optimization patterns.', 'Focus on design patterns and production scaling considerations.'];
  }

  return {
    score: avgScorePercent,
    feedback,
    strengths,
    weaknesses,
    improvements,
    evaluations,
  };
}

// @desc    Get user's interview history
// @route   GET /api/interview/history
// @access  Private
const getHistory = async (req, res) => {
  try {
    const userId = req.user._id;
    // Find all interviews where score is evaluated (i.e. score is not null)
    const history = await Interview.find({ userId, score: { $ne: null } })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: history,
    });
  } catch (error) {
    console.error('Get History Error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching history' });
  }
};

// @desc    Get details of a single interview session
// @route   GET /api/interview/:id
// @access  Private
const getInterviewDetails = async (req, res) => {
  try {
    const interview = await Interview.findById(req.params.id);

    if (!interview) {
      return res.status(404).json({ success: false, message: 'Interview session not found' });
    }

    // Check if user is authorized to see this interview
    if (interview.userId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ success: false, message: 'Unauthorized access to this interview session' });
    }

    res.status(200).json({
      success: true,
      data: interview,
    });
  } catch (error) {
    console.error('Get Interview Details Error:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving interview details' });
  }
};

module.exports = {
  generateQuestions,
  evaluateAnswers,
  getHistory,
  getInterviewDetails,
};
