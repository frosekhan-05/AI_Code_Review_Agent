import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Scanner;

public class TestGroq {

    public static void main(String[] args) {

        String apiKey = System.getenv("GROQ_API_KEY");

        if (apiKey == null || apiKey.isBlank()) {
            System.out.println("Error: GROQ_API_KEY environment variable is not set.");
            return;
        }

        try {
            URL url = new URL("https://api.groq.com/openai/v1/chat/completions");
            HttpURLConnection http = (HttpURLConnection) url.openConnection();

            http.setRequestMethod("POST");
            http.setDoOutput(true);

            http.setRequestProperty("Authorization", "Bearer " + apiKey);
            http.setRequestProperty("Content-Type", "application/json");

            String json = """
            {
              "model": "llama-3.3-70b-versatile",
              "messages": [
                {
                  "role": "user",
                  "content": "Return ONLY a valid JSON object matching this schema: {'key':'value'}"
                }
              ],
              "response_format": {
                "type": "json_object"
              }
            }
            """;

            try (OutputStream os = http.getOutputStream()) {
                os.write(json.getBytes(StandardCharsets.UTF_8));
            }

            int responseCode = http.getResponseCode();
            System.out.println("Response Code: " + responseCode);

            InputStream inputStream = (responseCode >= 200 && responseCode < 300)
                    ? http.getInputStream()
                    : http.getErrorStream();

            try (Scanner scanner = new Scanner(inputStream, StandardCharsets.UTF_8)) {
                String response = scanner.useDelimiter("\\A").hasNext() ? scanner.next() : "";
                System.out.println(response);
            }

            http.disconnect();

        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}