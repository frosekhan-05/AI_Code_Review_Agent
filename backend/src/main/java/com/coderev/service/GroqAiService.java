package com.coderev.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import java.util.*;

@Service
public class GroqAiService {

    @Value("${groq.api.key}")
    private String apiKey;

    private final RestTemplate restTemplate = new RestTemplate();

    public String analyzeCode(String code, String language, String description) {
        if (apiKey == null || apiKey.trim().isEmpty() || apiKey.equals("your_groq_api_key_here")) {
            throw new RuntimeException("GROQ_API_KEY is not configured in backend properties.");
        }

        String url = "https://api.groq.com/openai/v1/chat/completions";

        String prompt = "You are an expert senior software engineer and code reviewer. Perform a comprehensive, thorough code review of the following " + language + " code.\n\n" +
                (description != null && !description.trim().isEmpty() ? "Project Context: " + description + "\n" : "") +
                "Source Code:\n```" + language.toLowerCase() + "\n" + code + "\n```\n\n" +
                "Analyze the code across ALL these dimensions:\n" +
                "1. Syntax & Logic Errors, Bugs\n" +
                "2. Security Vulnerabilities (SQL injection, XSS, hardcoded secrets, etc.)\n" +
                "3. Performance Issues (time/space complexity, nested loops, etc.)\n" +
                "4. Code Quality (readability, naming, structure, dead code, unused variables)\n" +
                "5. Best Practices for " + language + "\n" +
                "6. Missing error handling, null checks, input validation\n" +
                "7. Code smells and anti-patterns\n" +
                "8. Detailed Complexity Analysis (MUST calculate time and space complexity, including best/average/worst cases). The AI should inspect Loops, Nested loops, Recursion, Sorting, Searching, HashMaps, Trees, Graphs, Dynamic Programming, and Divide and Conquer. The AI should NEVER return \"Unknown\" if the complexity can be estimated.\n\n" +
                "Return ONLY a valid JSON object (no markdown, no extra text) matching this exact schema:\n" +
                "{\n" +
                "  \"score\": <integer 0-100, honest assessment>,\n" +
                "  \"rating\": \"<Excellent|Good|Average|Poor|Critical>\",\n" +
                "  \"overall_complexity\": \"<Low|Medium|High|Very High>\",\n" +
                "  \"summary\": \"<2-3 sentences: overall quality, main strengths and weaknesses>\",\n" +
                "  \"bug_count\": <total number of bugs found>,\n" +
                "  \"warning_count\": <total number of warnings>,\n" +
                "  \"bugs\": [\n" +
                "    {\n" +
                "      \"id\": 1,\n" +
                "      \"type\": \"<NullPointerException|InfiniteLoop|ArrayIndexError|DivisionByZero|LogicError|etc>\",\n" +
                "      \"severity\": \"<High|Medium|Low>\",\n" +
                "      \"line\": \"<line number or 'N/A'>\",\n" +
                "      \"title\": \"<short title>\",\n" +
                "      \"description\": \"<detailed description of the bug>\",\n" +
                "      \"why_problem\": \"<why this causes issues>\",\n" +
                "      \"fix\": \"<concrete fix suggestion>\",\n" +
                "      \"fixed_snippet\": \"<corrected code snippet for this specific bug>\"\n" +
                "    }\n" +
                "  ],\n" +
                "  \"security_issues\": [\n" +
                "    {\n" +
                "      \"id\": 1,\n" +
                "      \"type\": \"<SQLInjection|XSS|HardcodedPassword|WeakAuth|CommandInjection|InsecureFileHandling|MissingValidation|etc>\",\n" +
                "      \"severity\": \"<High|Medium|Low>\",\n" +
                "      \"line\": \"<line number or 'N/A'>\",\n" +
                "      \"title\": \"<short title>\",\n" +
                "      \"description\": \"<detailed description>\",\n" +
                "      \"why_problem\": \"<potential attack vector and impact>\",\n" +
                "      \"fix\": \"<how to remediate>\"\n" +
                "    }\n" +
                "  ],\n" +
                "  \"performance_issues\": [\n" +
                "    {\n" +
                "      \"id\": 1,\n" +
                "      \"type\": \"<NestedLoop|InefficientAlgorithm|MemoryLeak|RedundantCalculation|etc>\",\n" +
                "      \"severity\": \"<High|Medium|Low>\",\n" +
                "      \"line\": \"<line number or 'N/A'>\",\n" +
                "      \"title\": \"<short title>\",\n" +
                "      \"description\": \"<description>\",\n" +
                "      \"time_complexity\": \"<O(n) notation if applicable>\",\n" +
                "      \"space_complexity\": \"<O(n) notation if applicable>\",\n" +
                "      \"fix\": \"<optimization suggestion>\"\n" +
                "    }\n" +
                "  ],\n" +
                "  \"quality_issues\": [\n" +
                "    {\n" +
                "      \"id\": 1,\n" +
                "      \"type\": \"<NamingConvention|DeadCode|UnusedVariable|MissingComment|LongFunction|DuplicateCode|PoorFormatting|etc>\",\n" +
                "      \"severity\": \"<High|Medium|Low>\",\n" +
                "      \"line\": \"<line number or 'N/A'>\",\n" +
                "      \"title\": \"<short title>\",\n" +
                "      \"description\": \"<description>\",\n" +
                "      \"fix\": \"<improvement suggestion>\"\n" +
                "    }\n" +
                "  ],\n" +
                "  \"suggestions\": [\n" +
                "    \"<actionable best practice suggestion 1>\",\n" +
                "    \"<actionable best practice suggestion 2>\"\n" +
                "  ],\n" +
                "  \"metrics\": {\n" +
                "    \"readability\": 70,\n" +
                "    \"maintainability\": 70,\n" +
                "    \"security\": 70,\n" +
                "    \"performance\": 70,\n" +
                "    \"best_practices\": 70\n" +
                "  },\n" +
                "  \"timeComplexity\": {\n" +
                "    \"best\": \"<O(...)>\",\n" +
                "    \"average\": \"<O(...)>\",\n" +
                "    \"worst\": \"<O(...)>\"\n" +
                "  },\n" +
                "  \"spaceComplexity\": \"<O(...)>\",\n" +
                "  \"complexityExplanation\": \"<1-2 sentences explaining the time and space complexity>\",\n" +
                "  \"fixed_code\": \"<complete corrected and improved version of the entire code, preserving original functionality>\"\n" +
                "}\n\n" +
                "Be honest, thorough, and constructive.";

        Map<String, Object> message = new HashMap<>();
        message.put("role", "user");
        message.put("content", prompt);

        Map<String, Object> responseFormat = new HashMap<>();
        responseFormat.put("type", "json_object");

        Map<String, Object> payload = new HashMap<>();
        payload.put("model", "llama-3.3-70b-versatile"); // High quality Groq model
        payload.put("messages", Collections.singletonList(message));
        payload.put("response_format", responseFormat);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(apiKey);
        
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(payload, headers);

        int maxRetries = 3;
        int delayMs = 2000;

        for (int i = 0; i < maxRetries; i++) {
            try {
                System.out.println("--- Sending request to Groq API ---");
                System.out.println("Model: llama-3.3-70b-versatile");
                ResponseEntity<Map> response = restTemplate.exchange(url, HttpMethod.POST, entity, Map.class);
                if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                    List choices = (List) response.getBody().get("choices");
                    if (choices != null && !choices.isEmpty()) {
                        Map choice = (Map) choices.get(0);
                        Map messageResponse = (Map) choice.get("message");
                        if (messageResponse != null) {
                            String content = (String) messageResponse.get("content");
                            if (content != null) {
                                System.out.println("--- Raw AI Response received ---");
                                System.out.println(content);
                                return cleanJsonResponse(content);
                            }
                        }
                    }
                }
                throw new RuntimeException("Empty or malformed response from Groq API.");
            } catch (org.springframework.web.client.HttpClientErrorException e) {
                System.err.println("HTTP Client Error Body: " + e.getResponseBodyAsString());
                if (e.getStatusCode() == HttpStatus.TOO_MANY_REQUESTS) {
                    System.err.println("[Attempt " + (i + 1) + "] Groq API Quota/Rate limit hit: " + e.getMessage());
                    if (i == maxRetries - 1) throw new RuntimeException("AI quota exceeded. Please try again later.");
                } else {
                    System.err.println("Groq API Client Error: " + e.getMessage());
                    throw new RuntimeException("AI service client error: " + e.getMessage() + "\nDetails: " + e.getResponseBodyAsString());
                }
            } catch (org.springframework.web.client.HttpServerErrorException e) {
                System.err.println("HTTP Server Error Body: " + e.getResponseBodyAsString());
                System.err.println("[Attempt " + (i + 1) + "] Groq API Server overload: " + e.getMessage());
                if (i == maxRetries - 1) throw new RuntimeException("AI service is currently unavailable.");
            } catch (org.springframework.web.client.ResourceAccessException e) {
                System.err.println("[Attempt " + (i + 1) + "] Groq API Network timeout: " + e.getMessage());
                if (i == maxRetries - 1) throw new RuntimeException("Network timeout connecting to AI service.");
            } catch (Exception e) {
                System.err.println("Unexpected Groq API Error: " + e.getMessage());
                e.printStackTrace();
                throw new RuntimeException("AI service request failed: " + e.getMessage());
            }

            try {
                System.out.println("Retrying Groq API in " + delayMs + "ms...");
                Thread.sleep(delayMs);
                delayMs *= 2;
            } catch (InterruptedException ie) {
                Thread.currentThread().interrupt();
                throw new RuntimeException("Retry interrupted");
            }
        }
        throw new RuntimeException("AI service request failed after " + maxRetries + " attempts.");
    }

    private String cleanJsonResponse(String response) {
        if (response == null) return "{}";
        int start = response.indexOf('{');
        int end = response.lastIndexOf('}');
        if (start != -1 && end != -1 && start <= end) {
            return response.substring(start, end + 1);
        }
        return response.trim();
    }
}
