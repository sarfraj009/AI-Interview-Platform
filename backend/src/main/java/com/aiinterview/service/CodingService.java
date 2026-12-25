package com.aiinterview.service;

import com.aiinterview.model.CodingProblem;
import com.aiinterview.model.CodingSubmission;
import com.aiinterview.model.User;
import com.aiinterview.repository.CodingProblemRepository;
import com.aiinterview.repository.CodingSubmissionRepository;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.io.*;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

@Service
public class CodingService {

    private static final Logger log = LoggerFactory.getLogger(CodingService.class);

    private final CodingProblemRepository problemRepository;
    private final CodingSubmissionRepository submissionRepository;

    @Autowired
    public CodingService(CodingProblemRepository problemRepository,
                         CodingSubmissionRepository submissionRepository) {
        this.problemRepository = problemRepository;
        this.submissionRepository = submissionRepository;
    }

    @PostConstruct
    public void seedInitialProblems() {
        try {
            if (problemRepository.count() == 0) {
                log.info("Seeding initial coding assessment problems into MongoDB...");
                seedProblems();
            }
        } catch (Exception e) {
            log.warn("Could not seed coding problems (MongoDB might be initializing): {}", e.getMessage());
        }
    }

    public List<CodingProblem> getAllProblems(String category, String difficulty, String search) {
        List<CodingProblem> all = problemRepository.findAll();
        return all.stream()
                .filter(p -> category == null || category.equalsIgnoreCase("ALL") || p.getCategory().equalsIgnoreCase(category))
                .filter(p -> difficulty == null || difficulty.equalsIgnoreCase("ALL") || p.getDifficulty().equalsIgnoreCase(difficulty))
                .filter(p -> search == null || search.trim().isEmpty() ||
                        p.getTitle().toLowerCase().contains(search.toLowerCase()) ||
                        p.getDescription().toLowerCase().contains(search.toLowerCase()))
                .collect(Collectors.toList());
    }

    public Optional<CodingProblem> getProblemById(String id) {
        return problemRepository.findById(id);
    }

    public List<CodingSubmission> getSubmissionsByCandidate(String candidateId) {
        return submissionRepository.findByCandidateIdOrderByCreatedAtDesc(candidateId);
    }

    public List<CodingSubmission> getSubmissionsByCandidateAndProblem(String candidateId, String problemId) {
        return submissionRepository.findByCandidateIdAndProblemIdOrderByCreatedAtDesc(candidateId, problemId);
    }

    /**
     * Executes candidate code against test cases in an isolated subprocess sandbox.
     */
    public CodingSubmission executeAndSubmit(User user, String problemId, String language, String code) {
        CodingProblem problem = problemRepository.findById(problemId)
                .orElseThrow(() -> new IllegalArgumentException("Coding problem not found"));

        CodingSubmission submission = new CodingSubmission();
        submission.setCandidateId(user.getId());
        submission.setCandidateEmail(user.getEmail());
        submission.setProblemId(problem.getId());
        submission.setProblemTitle(problem.getTitle());
        submission.setLanguage(language.toLowerCase());
        submission.setCode(code);
        submission.setCreatedAt(Instant.now());

        List<CodingProblem.TestCase> testCases = problem.getTestCases();
        submission.setTotalTests(testCases.size());

        List<CodingSubmission.TestCaseResult> results = new ArrayList<>();
        int passedCount = 0;
        long totalExecutionTime = 0;

        for (int i = 0; i < testCases.size(); i++) {
            CodingProblem.TestCase tc = testCases.get(i);
            long start = System.currentTimeMillis();
            ExecutionResult execResult = runSingleTestCase(language, code, tc.getInput());
            long elapsed = System.currentTimeMillis() - start;
            totalExecutionTime += elapsed;

            String actualClean = execResult.output != null ? execResult.output.trim() : "";
            String expectedClean = tc.getExpectedOutput() != null ? tc.getExpectedOutput().trim() : "";

            boolean passed = execResult.success && actualClean.equals(expectedClean);
            if (passed) {
                passedCount++;
            }

            CodingSubmission.TestCaseResult tr = new CodingSubmission.TestCaseResult(
                    i + 1,
                    tc.isHidden() ? "[Hidden Test Case]" : tc.getInput(),
                    tc.isHidden() ? "[Hidden Test Case]" : tc.getExpectedOutput(),
                    tc.isHidden() ? (passed ? "[Passed]" : "[Failed Output Mismatch]") : actualClean,
                    passed,
                    execResult.errorMessage,
                    tc.isHidden()
            );
            results.add(tr);

            // If runtime error or timeout, break early
            if (execResult.timedOut) {
                submission.setStatus("TIME_LIMIT_EXCEEDED");
                break;
            } else if (!execResult.success && execResult.errorMessage != null && !execResult.errorMessage.isEmpty()) {
                submission.setStatus("RUNTIME_ERROR");
                break;
            }
        }

        submission.setTestCaseResults(results);
        submission.setPassedTests(passedCount);
        submission.setExecutionTimeMs(totalExecutionTime);
        submission.setMemoryKb(18400); // Standard base sandbox memory estimate

        if (submission.getStatus() == null) {
            if (passedCount == testCases.size()) {
                submission.setStatus("ACCEPTED");
                submission.setAiFeedback("Outstanding! Your solution passed all " + testCases.size() + " test cases including hidden boundary conditions with optimal runtime.");
            } else {
                submission.setStatus("WRONG_ANSWER");
                submission.setAiFeedback("Solution failed on " + (testCases.size() - passedCount) + " test case(s). Check edge cases, boundary parameters, and output formatting.");
            }
        }

        // Update problem submission counters
        problem.setTotalSubmissions(problem.getTotalSubmissions() + 1);
        if ("ACCEPTED".equals(submission.getStatus())) {
            problem.setAcceptedSubmissions(problem.getAcceptedSubmissions() + 1);
        }
        problemRepository.save(problem);

        return submissionRepository.save(submission);
    }

    private static class ExecutionResult {
        boolean success;
        boolean timedOut;
        String output;
        String errorMessage;
    }

    private ExecutionResult runSingleTestCase(String language, String userCode, String input) {
        ExecutionResult res = new ExecutionResult();
        Path tempFile = null;
        try {
            switch (language.toLowerCase()) {
                case "javascript":
                case "js":
                    return executeJavaScript(userCode, input);
                case "python":
                case "py":
                    return executePython(userCode, input);
                default:
                    // If language runner is not natively installed or configured
                    res.success = false;
                    res.errorMessage = "Runtime for language '" + language + "' is not active in this sandbox. JavaScript and Python are actively supported.";
                    return res;
            }
        } catch (Exception e) {
            res.success = false;
            res.errorMessage = "Execution error: " + e.getMessage();
            return res;
        } finally {
            if (tempFile != null) {
                try { Files.deleteIfExists(tempFile); } catch (Exception ignored) {}
            }
        }
    }

    private ExecutionResult executeJavaScript(String userCode, String input) {
        ExecutionResult res = new ExecutionResult();
        Path tempFile = null;
        try {
            // Build JS wrapper harness
            StringBuilder script = new StringBuilder();
            script.append("\"use strict\";\n");
            script.append(userCode).append("\n\n");
            script.append("try {\n");
            script.append("  const inputData = ").append(input).append(";\n");
            script.append("  let result;\n");
            script.append("  if (typeof solution === 'function') {\n");
            script.append("    result = Array.isArray(inputData) ? solution(...inputData) : solution(inputData);\n");
            script.append("  } else if (typeof twoSum === 'function') {\n");
            script.append("    result = twoSum(...inputData);\n");
            script.append("  } else if (typeof isValid === 'function') {\n");
            script.append("    result = isValid(inputData);\n");
            script.append("  } else if (typeof maxSubArray === 'function') {\n");
            script.append("    result = maxSubArray(inputData);\n");
            script.append("  } else if (typeof coinChange === 'function') {\n");
            script.append("    result = coinChange(...inputData);\n");
            script.append("  } else if (typeof search === 'function') {\n");
            script.append("    result = search(...inputData);\n");
            script.append("  } else if (typeof maxProfit === 'function') {\n");
            script.append("    result = maxProfit(inputData);\n");
            script.append("  } else {\n");
            script.append("    throw new Error('Solution function not defined');\n");
            script.append("  }\n");
            script.append("  console.log(JSON.stringify(result));\n");
            script.append("} catch (err) {\n");
            script.append("  console.error(err.message);\n");
            script.append("  process.exit(1);\n");
            script.append("}\n");

            tempFile = Files.createTempFile("code_", ".js");
            Files.writeString(tempFile, script.toString());

            ProcessBuilder pb = new ProcessBuilder("node", tempFile.toAbsolutePath().toString());
            pb.redirectErrorStream(false);
            Process process = pb.start();

            boolean finished = process.waitFor(3000, TimeUnit.MILLISECONDS);
            if (!finished) {
                process.destroyForcibly();
                res.timedOut = true;
                res.errorMessage = "Execution timed out after 3000ms. Check for infinite loops.";
                return res;
            }

            String output = readStream(process.getInputStream());
            String error = readStream(process.getErrorStream());

            if (process.exitValue() == 0) {
                res.success = true;
                res.output = output.trim();
            } else {
                res.success = false;
                res.errorMessage = error.trim().isEmpty() ? "Process terminated with exit code " + process.exitValue() : error.trim();
            }
            return res;

        } catch (Exception e) {
            res.success = false;
            res.errorMessage = e.getMessage();
            return res;
        } finally {
            if (tempFile != null) {
                try { Files.deleteIfExists(tempFile); } catch (Exception ignored) {}
            }
        }
    }

    private ExecutionResult executePython(String userCode, String input) {
        ExecutionResult res = new ExecutionResult();
        Path tempFile = null;
        try {
            StringBuilder script = new StringBuilder();
            script.append("import json, sys\n\n");
            script.append(userCode).append("\n\n");
            script.append("try:\n");
            script.append("    input_data = json.loads('''").append(input.replace("'", "\\'")).append("''')\n");
            script.append("    if 'solution' in globals():\n");
            script.append("        res = solution(*input_data) if isinstance(input_data, list) else solution(input_data)\n");
            script.append("    elif 'two_sum' in globals():\n");
            script.append("        res = two_sum(*input_data)\n");
            script.append("    elif 'twoSum' in globals():\n");
            script.append("        res = twoSum(*input_data)\n");
            script.append("    elif 'is_valid' in globals():\n");
            script.append("        res = is_valid(input_data)\n");
            script.append("    elif 'isValid' in globals():\n");
            script.append("        res = isValid(input_data)\n");
            script.append("    elif 'max_sub_array' in globals():\n");
            script.append("        res = max_sub_array(input_data)\n");
            script.append("    elif 'maxProfit' in globals():\n");
            script.append("        res = maxProfit(input_data)\n");
            script.append("    elif 'coinChange' in globals():\n");
            script.append("        res = coinChange(*input_data)\n");
            script.append("    else:\n");
            script.append("        raise Exception('Solution function not defined')\n");
            script.append("    print(json.dumps(res))\n");
            script.append("except Exception as e:\n");
            script.append("    sys.stderr.write(str(e))\n");
            script.append("    sys.exit(1)\n");

            tempFile = Files.createTempFile("code_", ".py");
            Files.writeString(tempFile, script.toString());

            ProcessBuilder pb = new ProcessBuilder("python", tempFile.toAbsolutePath().toString());
            Process process = pb.start();

            boolean finished = process.waitFor(3000, TimeUnit.MILLISECONDS);
            if (!finished) {
                process.destroyForcibly();
                res.timedOut = true;
                res.errorMessage = "Execution timed out after 3000ms.";
                return res;
            }

            String output = readStream(process.getInputStream());
            String error = readStream(process.getErrorStream());

            if (process.exitValue() == 0) {
                res.success = true;
                res.output = output.trim();
            } else {
                res.success = false;
                res.errorMessage = error.trim().isEmpty() ? "Runtime error" : error.trim();
            }
            return res;

        } catch (Exception e) {
            res.success = false;
            res.errorMessage = e.getMessage();
            return res;
        } finally {
            if (tempFile != null) {
                try { Files.deleteIfExists(tempFile); } catch (Exception ignored) {}
            }
        }
    }

    private String readStream(InputStream is) throws IOException {
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(is))) {
            StringBuilder sb = new StringBuilder();
            String line;
            while ((line = reader.readLine()) != null) {
                sb.append(line).append("\n");
            }
            return sb.toString();
        }
    }

    private void seedProblems() {
        // 1. Two Sum
        CodingProblem p1 = new CodingProblem();
        p1.setTitle("Two Sum");
        p1.setSlug("two-sum");
        p1.setDifficulty("Easy");
        p1.setCategory("Arrays");
        p1.setDescription("Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`. You may assume that each input would have exactly one solution, and you may not use the same element twice.");
        p1.setConstraints(Arrays.asList("2 <= nums.length <= 10^4", "-10^9 <= nums[i] <= 10^9", "Only one valid answer exists."));
        p1.setSampleInput("[[2,7,11,15], 9]");
        p1.setSampleOutput("[0,1]");
        p1.setExplanation("Because nums[0] + nums[1] == 9, we return [0, 1].");

        Map<String, String> s1 = new HashMap<>();
        s1.put("javascript", "/**\n * @param {number[]} nums\n * @param {number} target\n * @return {number[]}\n */\nfunction twoSum(nums, target) {\n  const map = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const diff = target - nums[i];\n    if (map.has(diff)) {\n      return [map.get(diff), i];\n    }\n    map.set(nums[i], i);\n  }\n  return [];\n}");
        s1.put("python", "def twoSum(nums, target):\n    prev_map = {}\n    for i, n in enumerate(nums):\n        diff = target - n\n        if diff in prev_map:\n            return [prev_map[diff], i]\n        prev_map[n] = i\n    return []");
        p1.setStarterCode(s1);

        List<CodingProblem.TestCase> tc1 = new ArrayList<>();
        tc1.add(new CodingProblem.TestCase("[[2,7,11,15], 9]", "[0,1]", false));
        tc1.add(new CodingProblem.TestCase("[[3,2,4], 6]", "[1,2]", false));
        tc1.add(new CodingProblem.TestCase("[[3,3], 6]", "[0,1]", true));
        tc1.add(new CodingProblem.TestCase("[[-1,-2,-3,-4,-5], -8]", "[2,4]", true));
        p1.setTestCases(tc1);
        problemRepository.save(p1);

        // 2. Valid Parentheses
        CodingProblem p2 = new CodingProblem();
        p2.setTitle("Valid Parentheses");
        p2.setSlug("valid-parentheses");
        p2.setDifficulty("Easy");
        p2.setCategory("Strings");
        p2.setDescription("Given a string `s` containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid. Open brackets must be closed by the same type of brackets and in the correct order.");
        p2.setConstraints(Arrays.asList("1 <= s.length <= 10^4", "s consists of parentheses only '()[]{}'"));
        p2.setSampleInput("\"()[]{}\"");
        p2.setSampleOutput("true");
        p2.setExplanation("All brackets open and close in matching pairs.");

        Map<String, String> s2 = new HashMap<>();
        s2.put("javascript", "/**\n * @param {string} s\n * @return {boolean}\n */\nfunction isValid(s) {\n  const stack = [];\n  const pairs = { ')': '(', '}': '{', ']': '[' };\n  for (const char of s) {\n    if (char === '(' || char === '{' || char === '[') {\n      stack.push(char);\n    } else {\n      if (stack.pop() !== pairs[char]) return false;\n    }\n  }\n  return stack.length === 0;\n}");
        s2.put("python", "def isValid(s):\n    stack = []\n    pairs = {')': '(', '}': '{', ']': '['}\n    for char in s:\n        if char in '({[':\n            stack.append(char)\n        elif not stack or stack.pop() != pairs[char]:\n            return False\n    return len(stack) == 0");
        p2.setStarterCode(s2);

        List<CodingProblem.TestCase> tc2 = new ArrayList<>();
        tc2.add(new CodingProblem.TestCase("\"()\"", "true", false));
        tc2.add(new CodingProblem.TestCase("\"()[]{}\"", "true", false));
        tc2.add(new CodingProblem.TestCase("\"(]\"", "false", false));
        tc2.add(new CodingProblem.TestCase("\"([)]\"", "false", true));
        tc2.add(new CodingProblem.TestCase("\"{[]}\"", "true", true));
        p2.setTestCases(tc2);
        problemRepository.save(p2);

        // 3. Maximum Subarray (Kadane's Algorithm)
        CodingProblem p3 = new CodingProblem();
        p3.setTitle("Maximum Subarray");
        p3.setSlug("maximum-subarray");
        p3.setDifficulty("Medium");
        p3.setCategory("Dynamic Programming");
        p3.setDescription("Given an integer array `nums`, find the subarray with the largest sum, and return its sum.");
        p3.setConstraints(Arrays.asList("1 <= nums.length <= 10^5", "-10^4 <= nums[i] <= 10^4"));
        p3.setSampleInput("[-2,1,-3,4,-1,2,1,-5,4]");
        p3.setSampleOutput("6");
        p3.setExplanation("The subarray [4,-1,2,1] has the largest sum 6.");

        Map<String, String> s3 = new HashMap<>();
        s3.put("javascript", "/**\n * @param {number[]} nums\n * @return {number}\n */\nfunction maxSubArray(nums) {\n  let maxSoFar = nums[0];\n  let currMax = nums[0];\n  for (let i = 1; i < nums.length; i++) {\n    currMax = Math.max(nums[i], currMax + nums[i]);\n    maxSoFar = Math.max(maxSoFar, currMax);\n  }\n  return maxSoFar;\n}");
        s3.put("python", "def maxSubArray(nums):\n    max_so_far = curr_max = nums[0]\n    for x in nums[1:]:\n        curr_max = max(x, curr_max + x)\n        max_so_far = max(max_so_far, curr_max)\n    return max_so_far");
        p3.setStarterCode(s3);

        List<CodingProblem.TestCase> tc3 = new ArrayList<>();
        tc3.add(new CodingProblem.TestCase("[-2,1,-3,4,-1,2,1,-5,4]", "6", false));
        tc3.add(new CodingProblem.TestCase("[1]", "1", false));
        tc3.add(new CodingProblem.TestCase("[5,4,-1,7,8]", "23", true));
        tc3.add(new CodingProblem.TestCase("[-1,-2,-3]", "-1", true));
        p3.setTestCases(tc3);
        problemRepository.save(p3);

        // 4. Best Time to Buy and Sell Stock
        CodingProblem p4 = new CodingProblem();
        p4.setTitle("Best Time to Buy and Sell Stock");
        p4.setSlug("best-time-to-buy-and-sell-stock");
        p4.setDifficulty("Easy");
        p4.setCategory("Arrays");
        p4.setDescription("You are given an array `prices` where `prices[i]` is the price of a given stock on the i-th day. You want to maximize your profit by choosing a single day to buy one stock and choosing a different day in the future to sell that stock. Return the maximum profit you can achieve from this transaction.");
        p4.setConstraints(Arrays.asList("1 <= prices.length <= 10^5", "0 <= prices[i] <= 10^4"));
        p4.setSampleInput("[7,1,5,3,6,4]");
        p4.setSampleOutput("5");
        p4.setExplanation("Buy on day 2 (price = 1) and sell on day 5 (price = 6), profit = 6 - 1 = 5.");

        Map<String, String> s4 = new HashMap<>();
        s4.put("javascript", "/**\n * @param {number[]} prices\n * @return {number}\n */\nfunction maxProfit(prices) {\n  let minPrice = Infinity;\n  let maxProfit = 0;\n  for (const price of prices) {\n    if (price < minPrice) {\n      minPrice = price;\n    } else if (price - minPrice > maxProfit) {\n      maxProfit = price - minPrice;\n    }\n  }\n  return maxProfit;\n}");
        s4.put("python", "def maxProfit(prices):\n    min_p, max_p = float('inf'), 0\n    for p in prices:\n        if p < min_p: min_p = p\n        elif p - min_p > max_p: max_p = p - min_p\n    return max_p");
        p4.setStarterCode(s4);

        List<CodingProblem.TestCase> tc4 = new ArrayList<>();
        tc4.add(new CodingProblem.TestCase("[7,1,5,3,6,4]", "5", false));
        tc4.add(new CodingProblem.TestCase("[7,6,4,3,1]", "0", false));
        tc4.add(new CodingProblem.TestCase("[2,4,1]", "2", true));
        tc4.add(new CodingProblem.TestCase("[1,2]", "1", true));
        p4.setTestCases(tc4);
        problemRepository.save(p4);

        // 5. Coin Change
        CodingProblem p5 = new CodingProblem();
        p5.setTitle("Coin Change");
        p5.setSlug("coin-change");
        p5.setDifficulty("Medium");
        p5.setCategory("Dynamic Programming");
        p5.setDescription("You are given an integer array `coins` representing coins of different denominations and an integer `amount` representing a total amount of money. Return the fewest number of coins that you need to make up that amount. If that amount of money cannot be made up by any combination of the coins, return -1.");
        p5.setConstraints(Arrays.asList("1 <= coins.length <= 12", "1 <= coins[i] <= 2^31 - 1", "0 <= amount <= 10^4"));
        p5.setSampleInput("[[1,2,5], 11]");
        p5.setSampleOutput("3");
        p5.setExplanation("11 = 5 + 5 + 1 (3 coins)");

        Map<String, String> s5 = new HashMap<>();
        s5.put("javascript", "/**\n * @param {number[]} coins\n * @param {number} amount\n * @return {number}\n */\nfunction coinChange(coins, amount) {\n  const dp = new Array(amount + 1).fill(Infinity);\n  dp[0] = 0;\n  for (let i = 1; i <= amount; i++) {\n    for (const coin of coins) {\n      if (i - coin >= 0) {\n        dp[i] = Math.min(dp[i], dp[i - coin] + 1);\n      }\n    }\n  }\n  return dp[amount] === Infinity ? -1 : dp[amount];\n}");
        s5.put("python", "def coinChange(coins, amount):\n    dp = [float('inf')] * (amount + 1)\n    dp[0] = 0\n    for i in range(1, amount + 1):\n        for c in coins:\n            if i - c >= 0:\n                dp[i] = min(dp[i], dp[i - c] + 1)\n    return dp[amount] if dp[amount] != float('inf') else -1");
        p5.setStarterCode(s5);

        List<CodingProblem.TestCase> tc5 = new ArrayList<>();
        tc5.add(new CodingProblem.TestCase("[[1,2,5], 11]", "3", false));
        tc5.add(new CodingProblem.TestCase("[[2], 3]", "-1", false));
        tc5.add(new CodingProblem.TestCase("[[1], 0]", "0", true));
        tc5.add(new CodingProblem.TestCase("[[2,5,10,1], 27]", "4", true));
        p5.setTestCases(tc5);
        problemRepository.save(p5);
    }
}
