package com.aiinterview.service;

import com.aiinterview.model.QuestionBankItem;
import com.aiinterview.repository.QuestionBankRepository;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class QuestionBankService {

    private static final Logger log = LoggerFactory.getLogger(QuestionBankService.class);

    private final QuestionBankRepository questionBankRepository;

    @Autowired
    public QuestionBankService(QuestionBankRepository questionBankRepository) {
        this.questionBankRepository = questionBankRepository;
    }

    @PostConstruct
    public void seedInitialQuestions() {
        try {
            if (questionBankRepository.count() == 0) {
                log.info("Seeding verified question bank entries into MongoDB...");
                seedQuestionBank();
            }
        } catch (Exception e) {
            log.warn("Could not seed question bank: {}", e.getMessage());
        }
    }

    public List<QuestionBankItem> getQuestions(String category, String difficulty, String search, String userId, boolean bookmarkedOnly) {
        List<QuestionBankItem> all = questionBankRepository.findAll();

        return all.stream()
                .filter(q -> category == null || category.equalsIgnoreCase("ALL") || q.getCategory().equalsIgnoreCase(category))
                .filter(q -> difficulty == null || difficulty.equalsIgnoreCase("ALL") || q.getDifficulty().equalsIgnoreCase(difficulty))
                .filter(q -> !bookmarkedOnly || (userId != null && q.getBookmarkedBy().contains(userId)))
                .filter(q -> search == null || search.trim().isEmpty() ||
                        q.getQuestion().toLowerCase().contains(search.toLowerCase()) ||
                        q.getSuggestedAnswer().toLowerCase().contains(search.toLowerCase()) ||
                        q.getTags().stream().anyMatch(t -> t.toLowerCase().contains(search.toLowerCase())))
                .collect(Collectors.toList());
    }

    public Optional<QuestionBankItem> getQuestionById(String id) {
        Optional<QuestionBankItem> q = questionBankRepository.findById(id);
        q.ifPresent(item -> {
            item.setViewCount(item.getViewCount() + 1);
            questionBankRepository.save(item);
        });
        return q;
    }

    public QuestionBankItem toggleBookmark(String questionId, String userId) {
        QuestionBankItem q = questionBankRepository.findById(questionId)
                .orElseThrow(() -> new IllegalArgumentException("Question not found"));

        if (q.getBookmarkedBy().contains(userId)) {
            q.getBookmarkedBy().remove(userId);
        } else {
            q.getBookmarkedBy().add(userId);
        }

        return questionBankRepository.save(q);
    }

    public Optional<QuestionBankItem> getRandomQuestion(String category, String difficulty) {
        List<QuestionBankItem> matches = getQuestions(category, difficulty, null, null, false);
        if (matches.isEmpty()) {
            return Optional.empty();
        }
        int randIdx = new Random().nextInt(matches.size());
        return Optional.of(matches.get(randIdx));
    }

    public QuestionBankItem createQuestion(QuestionBankItem item) {
        item.setCreatedAt(Instant.now());
        return questionBankRepository.save(item);
    }

    public void deleteQuestion(String id) {
        questionBankRepository.deleteById(id);
    }

    private void seedQuestionBank() {
        List<QuestionBankItem> list = new ArrayList<>();

        // HR
        list.add(new QuestionBankItem("HR", "Easy",
                "Tell me about yourself and your professional background.",
                "Structure your response chronologically using the Present-Past-Future model: describe your current role and recent achievements, highlight key past technical projects and education, and explain why this role excites your future trajectory.",
                Arrays.asList("Keep response under 2 minutes", "Focus on technical impact", "Show enthusiasm for team vision"),
                Arrays.asList("Introduction", "Behavioral", "Career Story")));

        list.add(new QuestionBankItem("HR", "Medium",
                "Describe a situation where you had a disagreement with a team member. How was it resolved?",
                "Use the STAR method (Situation, Task, Action, Result). Focus on objective criteria (benchmarking, performance metrics, code reviews) rather than personal differences, and show how consensus was reached.",
                Arrays.asList("Use STAR method", "Focus on empathy and facts", "Highlight constructive outcomes"),
                Arrays.asList("Conflict Resolution", "Communication", "Teamwork")));

        // JavaScript
        list.add(new QuestionBankItem("JavaScript", "Medium",
                "Explain the JavaScript Event Loop, microtasks, and macrotasks.",
                "The JavaScript engine runs single-threaded. Synchronous code executes on the Call Stack. Asynchronous callbacks are queued: Promises and queueMicrotask go to the Microtask Queue, while setTimeout and I/O go to the Macrotask (Callback) Queue. The Event Loop processes all microtasks before picking the next macrotask.",
                Arrays.asList("Single-threaded execution", "Call stack vs Queues", "Microtask priority over macrotasks"),
                Arrays.asList("Event Loop", "Asynchronous", "Promises")));

        list.add(new QuestionBankItem("JavaScript", "Easy",
                "What is the difference between '==' and '===' in JavaScript?",
                "'==' performs type coercion before comparison (e.g. '5' == 5 is true), while '===' is the strict equality operator checking both value and type without coercion ('5' === 5 is false). Strict equality should almost always be preferred in production.",
                Arrays.asList("Type coercion in loose equality", "Strict comparison checks type", "Avoid implicit bugs"),
                Arrays.asList("Operators", "Type Coercion", "Basics")));

        // React
        list.add(new QuestionBankItem("React", "Medium",
                "How does the React Virtual DOM work and what is reconciliation?",
                "The Virtual DOM is a lightweight in-memory representation of real DOM nodes. When state or props change, React creates a new VDOM tree and compares it with the previous tree using a diffing algorithm (Reconciliation). Only modified elements are patched to the real browser DOM, minimizing expensive reflows and repaints.",
                Arrays.asList("In-memory tree diffing", "Fiber reconciliation architecture", "Batching updates to real DOM"),
                Arrays.asList("Virtual DOM", "Reconciliation", "Performance")));

        list.add(new QuestionBankItem("React", "Hard",
                "When should you use useMemo, useCallback, and React.memo, and what are their trade-offs?",
                "React.memo prevents component re-renders if props are shallowly unchanged. useCallback memoizes callback function references passed to child components. useMemo caches expensive computation outputs. Trade-off: overusing them introduces memory overhead and shallow comparison checks that can exceed the re-render cost for trivial components.",
                Arrays.asList("Referential equality", "Expensive computation caching", "Shallow comparison overhead"),
                Arrays.asList("Hooks", "Performance", "Optimization")));

        // Node.js & Express.js
        list.add(new QuestionBankItem("Node.js", "Medium",
                "How does Node.js handle concurrency despite being single-threaded?",
                "Node.js uses libuv which manages an event-driven loop and a thread pool (default 4 worker threads). Non-blocking operations (like network sockets) use OS kernel mechanisms (epoll/kqueue). Heavy blocking tasks (file I/O, DNS lookup, crypto) are offloaded to libuv's worker thread pool without blocking the main event loop.",
                Arrays.asList("libuv thread pool", "Non-blocking I/O", "Kernel event multiplexing"),
                Arrays.asList("libuv", "Concurrency", "I/O")));

        list.add(new QuestionBankItem("Express.js", "Easy",
                "What is middleware in Express.js and how does the middleware chain execute?",
                "Middleware functions have access to the request object (req), response object (res), and next middleware function (next). They can execute code, modify req/res, end the request cycle, or pass control using next(). If next() is not called, the request hangs.",
                Arrays.asList("Request-response pipeline", "Error-handling middleware (4 parameters)", "Sequential next() invocation"),
                Arrays.asList("Middleware", "Routing", "Architecture")));

        // Java
        list.add(new QuestionBankItem("Java", "Hard",
                "How does Java 17 Garbage Collection work, and what are the key differences between G1 and ZGC?",
                "Garbage collection reclaims unreachable heap memory. The heap is typically generational (Young vs Old). G1 (Garbage-First) divides the heap into regions and collects regions with the most garbage first with targeted pause times. ZGC is a scalable, low-latency concurrent garbage collector that performs all heavy work concurrently, keeping pause times under 1ms regardless of heap size.",
                Arrays.asList("Generational heap", "Concurrent marking & compaction", "ZGC colored pointers & load barriers"),
                Arrays.asList("JVM", "Garbage Collection", "Performance Tuning")));

        list.add(new QuestionBankItem("Java", "Medium",
                "Explain the differences between HashMap, ConcurrentHashMap, and synchronized Map.",
                "HashMap is not thread-safe. Collections.synchronizedMap synchronizes the whole map using a single lock, creating contention under high concurrency. ConcurrentHashMap provides thread safety with high throughput using lock-striping (in Java 7) and CAS (Compare-And-Swap) with synchronized bucket heads (in Java 8+), allowing multiple readers and segmented writers.",
                Arrays.asList("Thread safety trade-offs", "CAS operations", "Bucket-level locking"),
                Arrays.asList("Collections", "Concurrency", "Multithreading")));

        // Python
        list.add(new QuestionBankItem("Python", "Medium",
                "What is the Global Interpreter Lock (GIL) in CPython and how does it affect multithreading?",
                "The GIL is a mutex that allows only one thread to execute Python bytecode at a time, even on multi-core processors. It protects CPython memory management and reference counts. CPU-bound multithreading does not achieve true parallelism; developers should use the multiprocessing module, C-extensions, or asynchronous event loops (asyncio).",
                Arrays.asList("CPython thread synchronization", "CPU-bound vs I/O-bound tasks", "multiprocessing vs threading"),
                Arrays.asList("GIL", "Multithreading", "Internals")));

        // SQL & DBMS
        list.add(new QuestionBankItem("SQL", "Medium",
                "What is the difference between Clustered and Non-Clustered Indexes?",
                "A clustered index determines the physical storage order of rows in a table; hence, a table can only have one clustered index (usually primary key). Non-clustered indexes create a separate structure with pointers (row IDs or clustered index keys) back to the actual data rows, allowing multiple secondary lookup paths.",
                Arrays.asList("Physical data ordering", "B-Tree leaf nodes structure", "Table can have only 1 clustered index"),
                Arrays.asList("Indexing", "Performance", "Database")));

        list.add(new QuestionBankItem("DBMS", "Hard",
                "Explain the ACID properties and database transaction isolation levels.",
                "ACID: Atomicity (all or nothing), Consistency (preserves schema constraints), Isolation (concurrent transactions don't interfere), Durability (persisted on disk). Isolation levels from lowest to highest: Read Uncommitted (dirty reads), Read Committed (non-repeatable reads), Repeatable Read (phantom reads), and Serializable (complete strict ordering).",
                Arrays.asList("Atomicity, Consistency, Isolation, Durability", "Dirty reads, Non-repeatable reads, Phantom reads", "Optimistic vs Pessimistic locking"),
                Arrays.asList("ACID", "Transactions", "Isolation Levels")));

        // MongoDB
        list.add(new QuestionBankItem("MongoDB", "Medium",
                "When should you embed documents vs create referenced relationships in MongoDB?",
                "Embed documents for 1-to-1 or 1-to-few relationships where data is frequently accessed together, when atomic single-document updates are desired, and data is bounded in size (under 16MB limit). Use references for 1-to-many, many-to-many, or unbounded growing data to avoid document bloat and duplicate updates.",
                Arrays.asList("Document size limit (16MB)", "Data access patterns", "Atomic document updates"),
                Arrays.asList("Data Modeling", "Schema Design", "NoSQL")));

        // System Design
        list.add(new QuestionBankItem("System Design", "Hard",
                "How would you design a distributed rate limiter for a public API gateway?",
                "Implement algorithms such as Token Bucket or Sliding Window Counter. Store rate counts in a distributed, in-memory cache like Redis using Lua scripts for atomic increments and TTL expiration. Use consistent hashing or API key partitioning to distribute traffic across Redis clusters, and return HTTP 429 Too Many Requests with Retry-After headers when limits are breached.",
                Arrays.asList("Token Bucket vs Sliding Window", "Redis Lua script atomicity", "HTTP 429 rate limit responses"),
                Arrays.asList("Rate Limiting", "Scalability", "Redis")));

        // Operating Systems
        list.add(new QuestionBankItem("Operating Systems", "Medium",
                "What are the four necessary conditions for a deadlock, and how can they be prevented?",
                "The four Coffman conditions: Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait. Prevention strategies: eliminate circular wait by enforcing strict linear resource ordering; eliminate hold and wait by requiring processes to request all resources upfront; allow resource preemption; or use algorithms like Banker's Algorithm for deadlock avoidance.",
                Arrays.asList("Coffman conditions", "Resource allocation graphs", "Banker's Algorithm"),
                Arrays.asList("Deadlock", "Process Management", "OS")));

        // Computer Networks
        list.add(new QuestionBankItem("Computer Networks", "Medium",
                "Explain the TCP 3-way handshake and 4-way termination handshake.",
                "Connection setup: 1. Client sends SYN (seq=x). 2. Server responds with SYN-ACK (seq=y, ack=x+1). 3. Client sends ACK (ack=y+1). Termination: 1. Host A sends FIN. 2. Host B sends ACK. 3. Host B sends FIN when finished. 4. Host A sends ACK and waits in TIME_WAIT to ensure ACK arrival.",
                Arrays.asList("SYN, SYN-ACK, ACK", "Sequence and Acknowledgement numbers", "TIME_WAIT state purpose"),
                Arrays.asList("TCP/IP", "Networking", "Protocols")));

        // OOP
        list.add(new QuestionBankItem("OOP", "Easy",
                "Explain the SOLID principles of object-oriented design.",
                "S: Single Responsibility (one reason to change), O: Open/Closed (open for extension, closed for modification), L: Liskov Substitution (subtypes must be substitutable for base types), I: Interface Segregation (small, client-specific interfaces), D: Dependency Inversion (depend on abstractions, not concretions).",
                Arrays.asList("Maintainable architectures", "Decoupled abstractions", "Design patterns foundation"),
                Arrays.asList("SOLID", "Design Principles", "OOP")));

        // DSA
        list.add(new QuestionBankItem("Data Structures and Algorithms", "Medium",
                "Explain the difference between Dijkstra's algorithm and the Bellman-Ford algorithm for shortest paths.",
                "Dijkstra uses a greedy approach with a priority queue to find shortest paths from a single source in non-negative edge weight graphs with O((V + E) log V) time. Bellman-Ford can handle negative edge weights and detects negative cycles by relaxing all edges V-1 times with O(V * E) time complexity.",
                Arrays.asList("Greedy vs Dynamic Programming", "Negative weight cycles", "Time complexity trade-offs"),
                Arrays.asList("Graphs", "Shortest Path", "Algorithms")));

        questionBankRepository.saveAll(list);
    }
}
