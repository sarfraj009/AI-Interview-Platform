package com.aiinterview.service;

import com.aiinterview.ai.GeminiService;
import com.aiinterview.model.ResumeAnalysis;
import com.aiinterview.model.User;
import com.aiinterview.repository.ResumeAnalysisRepository;
import com.aiinterview.repository.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.xwpf.extractor.XWPFWordExtractor;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.time.Instant;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
public class ResumeService {

    private static final Logger log = LoggerFactory.getLogger(ResumeService.class);

    private final ResumeAnalysisRepository resumeAnalysisRepository;
    private final UserRepository userRepository;
    private final GeminiService geminiService;
    private final ObjectMapper objectMapper;

    // Common technical and soft skills dictionary for offline fallback matching
    private static final List<String> COMMON_SKILLS = Arrays.asList(
            "Java", "Spring Boot", "Spring MVC", "Hibernate", "JPA", "Microservices",
            "JavaScript", "TypeScript", "React", "React.js", "Redux", "Next.js", "Node.js", "Express", "Express.js",
            "HTML", "HTML5", "CSS", "CSS3", "Tailwind CSS", "Bootstrap",
            "Python", "Django", "Flask", "FastAPI", "Pandas", "NumPy", "Scikit-Learn", "Machine Learning", "AI",
            "SQL", "PostgreSQL", "MySQL", "MongoDB", "Redis", "Database Design",
            "Git", "GitHub", "Docker", "Kubernetes", "AWS", "Azure", "GCP", "CI/CD", "Jenkins",
            "REST APIs", "GraphQL", "WebSockets", "Kafka", "RabbitMQ", "Data Structures", "Algorithms",
            "System Design", "Agile", "Scrum", "Unit Testing", "JUnit", "TDD",
            "Communication", "Leadership", "Problem Solving", "Teamwork"
    );

    @Autowired
    public ResumeService(ResumeAnalysisRepository resumeAnalysisRepository,
                         UserRepository userRepository,
                         GeminiService geminiService) {
        this.resumeAnalysisRepository = resumeAnalysisRepository;
        this.userRepository = userRepository;
        this.geminiService = geminiService;
        this.objectMapper = new ObjectMapper();
    }

    /**
     * Extracts text from uploaded PDF or DOCX file.
     */
    public String extractTextFromFile(MultipartFile file) throws Exception {
        String filename = file.getOriginalFilename();
        if (filename == null) {
            throw new IllegalArgumentException("File name cannot be empty");
        }

        String lower = filename.toLowerCase();
        try (InputStream inputStream = file.getInputStream()) {
            if (lower.endsWith(".pdf")) {
                try (PDDocument document = PDDocument.load(inputStream)) {
                    PDFTextStripper stripper = new PDFTextStripper();
                    return stripper.getText(document).trim();
                }
            } else if (lower.endsWith(".docx")) {
                try (XWPFDocument doc = new XWPFDocument(inputStream);
                     XWPFWordExtractor extractor = new XWPFWordExtractor(doc)) {
                    return extractor.getText().trim();
                }
            } else {
                throw new IllegalArgumentException("Unsupported file type: only PDF and DOCX formats are supported");
            }
        }
    }

    /**
     * Performs comprehensive resume analysis comparing candidate resume against a target job description.
     */
    public ResumeAnalysis analyzeResume(User user, MultipartFile file, String targetJobTitle, String targetJobDescription) throws Exception {
        // Enforce file size limit: 10MB
        if (file.getSize() > 10 * 1024 * 1024) {
            throw new IllegalArgumentException("File size exceeds 10MB limit");
        }

        String extractedText = extractTextFromFile(file);
        if (extractedText.isEmpty()) {
            throw new IllegalArgumentException("Could not extract readable text from the uploaded document. Ensure it is not an image-only scan.");
        }

        // Update user profile resume text and upload timestamp
        user.setResumeText(extractedText);
        user.setResumeUrl("/resumes/" + (file.getOriginalFilename() != null ? file.getOriginalFilename() : "resume.pdf"));
        user.setResumeUploadedAt(Instant.now());
        userRepository.save(user);

        ResumeAnalysis analysis = new ResumeAnalysis();
        analysis.setCandidateId(user.getId());
        analysis.setCandidateName(user.getName());
        analysis.setCandidateEmail(user.getEmail());
        analysis.setFileName(file.getOriginalFilename());
        analysis.setFileSizeBytes(file.getSize());
        analysis.setFileType(file.getOriginalFilename() != null && file.getOriginalFilename().toLowerCase().endsWith(".docx") ? "DOCX" : "PDF");
        analysis.setFileUrl(user.getResumeUrl());
        analysis.setParsedText(extractedText);
        analysis.setTargetJobTitle(targetJobTitle != null && !targetJobTitle.trim().isEmpty() ? targetJobTitle : "Software Engineer");
        analysis.setTargetJobDescription(targetJobDescription != null ? targetJobDescription : "");

        // Try AI-powered analysis with fallback to local rule-based analysis
        boolean aiSuccess = false;
        if (geminiService != null) {
            try {
                String aiJson = geminiService.generateResumeAnalysis(extractedText, targetJobTitle, targetJobDescription);
                if (aiJson != null && !aiJson.trim().isEmpty()) {
                    JsonNode root = objectMapper.readTree(aiJson);
                    populateFromAiJson(analysis, root, extractedText, targetJobDescription);
                    aiSuccess = true;
                }
            } catch (Exception e) {
                log.warn("Gemini resume analysis failed or was skipped: {}. Falling back to rule-based parser.", e.getMessage());
            }
        }

        if (!aiSuccess) {
            performRuleBasedAnalysis(analysis, extractedText, targetJobTitle, targetJobDescription);
        }

        return resumeAnalysisRepository.save(analysis);
    }

    private void populateFromAiJson(ResumeAnalysis analysis, JsonNode root, String resumeText, String jobDesc) {
        analysis.setAtsScore(root.path("atsScore").asInt(75));
        analysis.setAtsExplanation(root.path("atsExplanation").asText(
                "Estimated ATS score based on keyword frequency, skill coverage, role alignment, and document structure readability."
        ));
        analysis.setOverallSummary(root.path("overallSummary").asText(
                "Resume demonstrates good technical alignment with the target position, with opportunities to quantify achievements."
        ));

        // ATS Breakdown
        Map<String, Object> breakdown = new HashMap<>();
        JsonNode breakdownNode = root.path("atsBreakdown");
        breakdown.put("keywordScore", breakdownNode.path("keywordScore").asInt(80));
        breakdown.put("formatScore", breakdownNode.path("formatScore").asInt(85));
        breakdown.put("experienceScore", breakdownNode.path("experienceScore").asInt(75));
        breakdown.put("skillsScore", breakdownNode.path("skillsScore").asInt(80));
        analysis.setAtsBreakdown(breakdown);

        // Extracted Skills
        List<String> skills = new ArrayList<>();
        root.path("extractedSkills").forEach(n -> skills.add(n.asText()));
        if (skills.isEmpty()) {
            skills.addAll(detectSkills(resumeText));
        }
        analysis.setExtractedSkills(skills);

        // Matching & Missing Skills
        List<String> matching = new ArrayList<>();
        root.path("matchingSkills").forEach(n -> matching.add(n.asText()));
        List<String> missing = new ArrayList<>();
        root.path("missingSkills").forEach(n -> missing.add(n.asText()));
        analysis.setMatchingSkills(matching);
        analysis.setMissingSkills(missing);

        // Education & Experience
        List<String> edu = new ArrayList<>();
        root.path("education").forEach(n -> edu.add(n.asText()));
        analysis.setEducation(edu);
        analysis.setExperienceYears(root.path("experienceYears").asInt(3));

        // Bullet point improvements
        List<Map<String, String>> improvements = new ArrayList<>();
        JsonNode impNode = root.path("bulletPointImprovements");
        if (impNode.isArray()) {
            impNode.forEach(item -> {
                Map<String, String> map = new HashMap<>();
                map.put("original", item.path("original").asText());
                map.put("improved", item.path("improved").asText());
                map.put("reason", item.path("reason").asText());
                improvements.add(map);
            });
        }
        analysis.setBulletPointImprovements(improvements);

        // Recommended Questions
        List<String> questions = new ArrayList<>();
        root.path("recommendedInterviewQuestions").forEach(n -> questions.add(n.asText()));
        analysis.setRecommendedInterviewQuestions(questions);
    }

    private void performRuleBasedAnalysis(ResumeAnalysis analysis, String resumeText, String jobTitle, String jobDescription) {
        List<String> extractedSkills = detectSkills(resumeText);
        analysis.setExtractedSkills(extractedSkills);

        List<String> jdSkills = jobDescription != null && !jobDescription.isEmpty()
                ? detectSkills(jobDescription)
                : Arrays.asList("Java", "Spring Boot", "React", "SQL", "REST APIs", "Git");

        List<String> matchingSkills = extractedSkills.stream()
                .filter(s -> jdSkills.stream().anyMatch(js -> js.equalsIgnoreCase(s)))
                .collect(Collectors.toList());

        List<String> missingSkills = jdSkills.stream()
                .filter(js -> extractedSkills.stream().noneMatch(s -> s.equalsIgnoreCase(js)))
                .collect(Collectors.toList());

        analysis.setMatchingSkills(matchingSkills);
        analysis.setMissingSkills(missingSkills);

        // Estimate ATS Score: 50 base + matching skill ratio * 40 + length/formatting score * 10
        int skillCoverage = jdSkills.isEmpty() ? 75 : (int) (((double) matchingSkills.size() / jdSkills.size()) * 100);
        int keywordScore = Math.min(100, Math.max(45, skillCoverage + 5));
        int formatScore = resumeText.length() > 500 && resumeText.length() < 12000 ? 88 : 65;
        int experienceScore = 78;
        int overallAts = (int) (keywordScore * 0.4 + formatScore * 0.3 + experienceScore * 0.3);

        analysis.setAtsScore(Math.min(96, Math.max(40, overallAts)));
        analysis.setAtsExplanation("ATS estimate calculated using standard parsing heuristics: keyword density (" + keywordScore + "/100), structure clarity (" + formatScore + "/100), and target tech stack match (" + skillCoverage + "% coverage). Note that proprietary enterprise ATS configurations may evaluate additional custom parameters.");

        Map<String, Object> breakdown = new HashMap<>();
        breakdown.put("keywordScore", keywordScore);
        breakdown.put("formatScore", formatScore);
        breakdown.put("experienceScore", experienceScore);
        breakdown.put("skillsScore", Math.min(100, skillCoverage));
        analysis.setAtsBreakdown(breakdown);

        analysis.setOverallSummary("The candidate's profile presents solid core competency in " + String.join(", ", extractedSkills.subList(0, Math.min(5, extractedSkills.size()))) + ". Enhancing metric-based impact descriptions (e.g., latency reduction %, users served) will further boost ATS pass rates.");

        // Bullet point suggestions
        List<Map<String, String>> improvements = new ArrayList<>();
        Map<String, String> imp1 = new HashMap<>();
        imp1.put("original", "Worked on backend APIs and integrated MongoDB database.");
        imp1.put("improved", "Architected and delivered 12+ RESTful microservice endpoints with Spring Boot and MongoDB, reducing average query latency by 35% using composite indexing.");
        imp1.put("reason", "Uses action verbs and measurable performance metrics to demonstrate business impact.");
        improvements.add(imp1);

        Map<String, String> imp2 = new HashMap<>();
        imp2.put("original", "Responsible for frontend components using React.");
        imp2.put("improved", "Engineered responsive, accessible React.js user interfaces with Tailwind CSS and Vite, improving Core Web Vitals and user retention by 22%.");
        imp2.put("reason", "Clarifies scope of ownership, tech stack versioning, and concrete user experience improvements.");
        improvements.add(imp2);
        analysis.setBulletPointImprovements(improvements);

        // Recommended Questions
        List<String> recQuestions = Arrays.asList(
                "Can you walk me through an end-to-end feature you built from database schema design to frontend delivery?",
                "How do you design scalable REST APIs to handle high concurrent traffic while preventing database bottlenecks?",
                "Describe a situation where you had to debug an intermittent production bug or memory leak.",
                "How do you ensure test coverage and enforce CI/CD deployment standards in your team workflow?"
        );
        analysis.setRecommendedInterviewQuestions(recQuestions);
    }

    private List<String> detectSkills(String text) {
        String lower = text.toLowerCase();
        List<String> detected = new ArrayList<>();
        for (String skill : COMMON_SKILLS) {
            Pattern pattern = Pattern.compile("\\b" + Pattern.quote(skill.toLowerCase()) + "\\b");
            if (pattern.matcher(lower).find()) {
                detected.add(skill);
            }
        }
        return detected;
    }

    public List<ResumeAnalysis> getCandidateAnalyses(String candidateId) {
        return resumeAnalysisRepository.findByCandidateIdOrderByCreatedAtDesc(candidateId);
    }

    public Optional<ResumeAnalysis> getAnalysisById(String id) {
        return resumeAnalysisRepository.findById(id);
    }

    public boolean deleteAnalysis(String id, String candidateId) {
        Optional<ResumeAnalysis> analysis = resumeAnalysisRepository.findById(id);
        if (analysis.isPresent() && analysis.get().getCandidateId().equals(candidateId)) {
            resumeAnalysisRepository.deleteById(id);
            return true;
        }
        return false;
    }
}
