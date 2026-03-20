import os
import json
import requests
from dotenv import load_dotenv

load_dotenv()

API_KEY = os.getenv("OPENROUTER_API_KEY")

OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"


def extract_lab_values(text):

    prompt = f"""
You are extracting structured lab values from a medical report.

The report may contain multiple historical rows of results.

Return ONLY the MOST RECENT lab test values.

Fields to extract:
Creatinine
eGFR
BUN
Potassium
Hemoglobin
Albumin

Return STRICT JSON with numeric values only.

Example output:

{{
 "creatinine": 0.9,
 "egfr": 95,
 "bun": 12,
 "potassium": 4.0,
 "hemoglobin": 14.5,
 "albumin": 4.2
}}

Do NOT include explanations.
Do NOT include text.
Return JSON only.

Lab report text:
{text}
"""

    headers = {
        "Authorization": f"Bearer {API_KEY}",
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:8001",
        "X-Title": "IKC Lab Extractor"
    }

    payload = {
        "model": "meta-llama/llama-3-8b-instruct",
        "messages": [
            {
                "role": "user",
                "content": prompt
            }
        ],
        "temperature": 0
    }

    try:
        response = requests.post(
            OPENROUTER_URL,
            headers=headers,
            json=payload,
            timeout=30
        )

        data = response.json()
        print("OpenRouter response:", data)

        # Handle API error
        if "choices" not in data:
            return {}

        content = data["choices"][0]["message"]["content"]

        # Remove markdown blocks
        content = content.replace("```json", "").replace("```", "").strip()

        # Extract JSON portion if extra text exists
        json_start = content.find("{")
        json_end = content.rfind("}")

        if json_start != -1 and json_end != -1:
            content = content[json_start:json_end+1]

        parsed = json.loads(content)

        # Convert all values to float safely
        cleaned = {}

        for key, value in parsed.items():
            try:
                cleaned[key] = float(value)
            except:
                cleaned[key] = None

        return cleaned

    except Exception as e:
        print("LLM extraction error:", str(e))
        return {}