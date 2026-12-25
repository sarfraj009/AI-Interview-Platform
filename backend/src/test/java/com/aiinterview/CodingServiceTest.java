package com.aiinterview;

import com.aiinterview.model.CodingProblem;
import com.aiinterview.model.CodingSubmission;
import com.aiinterview.model.User;
import com.aiinterview.repository.CodingProblemRepository;
import com.aiinterview.repository.CodingSubmissionRepository;
import com.aiinterview.service.CodingService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

public class CodingServiceTest {

    private CodingService codingService;
    private CodingProblemRepository problemRepository;
    private CodingSubmissionRepository submissionRepository;

    @BeforeEach
    public void setup() {
        problemRepository = Mockito.mock(CodingProblemRepository.class);
        submissionRepository = Mockito.mock(CodingSubmissionRepository.class);
        codingService = new CodingService(problemRepository, submissionRepository);

        when(submissionRepository.save(any(CodingSubmission.class))).thenAnswer(i -> i.getArgument(0));
    }

    @Test
    public void testTwoSumJavaScriptExecutionInSandbox() {
        CodingProblem p = new CodingProblem();
        p.setId("p-two-sum");
        p.setTitle("Two Sum");
        List<CodingProblem.TestCase> cases = new ArrayList<>();
        cases.add(new CodingProblem.TestCase("[[2,7,11,15], 9]", "[0,1]", false));
        cases.add(new CodingProblem.TestCase("[[3,2,4], 6]", "[1,2]", false));
        p.setTestCases(cases);

        when(problemRepository.findById("p-two-sum")).thenReturn(Optional.of(p));

        User user = new User();
        user.setId("u-test");
        user.setEmail("test@example.com");

        String correctJsCode = "function twoSum(nums, target) {\n" +
                "  const map = new Map();\n" +
                "  for (let i = 0; i < nums.length; i++) {\n" +
                "    const diff = target - nums[i];\n" +
                "    if (map.has(diff)) return [map.get(diff), i];\n" +
                "    map.set(nums[i], i);\n" +
                "  }\n" +
                "  return [];\n" +
                "}";

        CodingSubmission sub = codingService.executeAndSubmit(user, "p-two-sum", "javascript", correctJsCode);

        assertNotNull(sub);
        assertEquals("ACCEPTED", sub.getStatus());
        assertEquals(2, sub.getPassedTests());
        assertEquals(2, sub.getTotalTests());
    }

    @Test
    public void testIncorrectCodeReturnsWrongAnswer() {
        CodingProblem p = new CodingProblem();
        p.setId("p-two-sum");
        p.setTitle("Two Sum");
        List<CodingProblem.TestCase> cases = new ArrayList<>();
        cases.add(new CodingProblem.TestCase("[[2,7,11,15], 9]", "[0,1]", false));
        p.setTestCases(cases);

        when(problemRepository.findById("p-two-sum")).thenReturn(Optional.of(p));

        User user = new User();
        user.setId("u-test");
        user.setEmail("test@example.com");

        String wrongJsCode = "function twoSum(nums, target) { return [99, 99]; }";

        CodingSubmission sub = codingService.executeAndSubmit(user, "p-two-sum", "javascript", wrongJsCode);

        assertNotNull(sub);
        assertEquals("WRONG_ANSWER", sub.getStatus());
        assertEquals(0, sub.getPassedTests());
    }
}
