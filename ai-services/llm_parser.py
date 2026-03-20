import os
import json
import requests
from typing import Dict, List, Optional
from dotenv import load_dotenv

load_dotenv()


class LLMParser:
    def __init__(self):
        self.api_key = os.getenv("OPENROUTER_API_KEY")
        self.openrouter_url = "https://openrouter.ai/api/v1/chat/completions"
        
        # Define allowed intents (STRICT CONTROL)
        self.allowed_intents = [
            "latest_creatinine",
            "latest_egfr", 
            "last_lab_date",
            "ckd_stage",
            "patient_summary"
        ]
        
        # Stop phrases to ignore when extracting names
        self.stop_phrases = [
            "what", "when", "can", "tell", "give", "show", "how", "where",
            "why", "which", "who", "could", "would", "should", "please",
            "help", "find", "get", "check", "look", "see"
        ]

    def parse_query_with_llm(self, query: str) -> Optional[Dict]:
        """
        CRITICAL: LLM is ONLY used for parsing - NEVER for SQL generation
        
        Returns:
        {
            "patient_name": "Michael Thompson",
            "intents": ["latest_creatinine"],
            "confidence": "high|medium|low"
        }
        
        Returns None if parsing fails or LLM unavailable
        """
        if not self.api_key:
            print("LLM API key not available, falling back to rule-based")
            return None
        
        try:
            prompt = self._build_parsing_prompt(query)
            
            headers = {
                "Authorization": f"Bearer {self.api_key}",
                "Content-Type": "application/json",
                "HTTP-Referer": "http://localhost:8001",
                "X-Title": "IKC Query Parser"
            }
            
            payload = {
                "model": "meta-llama/llama-3-8b-instruct",
                "messages": [{"role": "user", "content": prompt}],
                "temperature": 0  # Deterministic output
            }
            
            response = requests.post(
                self.openrouter_url,
                headers=headers,
                json=payload,
                timeout=10  # Quick timeout for responsiveness
            )
            
            if response.status_code != 200:
                print(f"LLM API error: {response.status_code}")
                return None
            
            data = response.json()
            
            if "choices" not in data:
                print("Invalid LLM response format")
                return None
            
            content = data["choices"][0]["message"]["content"]
            return self._parse_llm_response(content)
        
        except Exception as e:
            print(f"LLM parsing error: {e}")
            return None

    def _build_parsing_prompt(self, query: str) -> str:
        """
        Build safe parsing prompt that CANNOT generate SQL
        """
        allowed_intents_str = ", ".join(self.allowed_intents)
        
        return f"""You are a medical query parser for a CKD patient management system.

CRITICAL: You MUST NOT generate SQL queries. Only parse the user query.

Extract from this query:
1. Patient full name (FirstName LastName format)
2. Medical intent(s)

ALLOWED INTENTS ONLY:
{allowed_intents_str}

RULES:
- Patient name must be a real person name (not "what", "when", "can", etc.)
- If no clear patient name, return null
- If intent unclear, return "unknown"
- Return ONLY valid JSON

EXAMPLES:
Query: "What is Michael Thompson's creatinine?"
Response: {{"patient_name": "Michael Thompson", "intents": ["latest_creatinine"], "confidence": "high"}}

Query: "Tell me John Doe's eGFR and last test date"
Response: {{"patient_name": "John Doe", "intents": ["latest_egfr", "last_lab_date"], "confidence": "high"}}

Query: "When did he last have a test?"
Response: {{"patient_name": null, "intents": ["last_lab_date"], "confidence": "medium"}}

Query: "What is kidney function for the patient?"
Response: {{"patient_name": null, "intents": ["latest_egfr"], "confidence": "medium"}}

USER QUERY: "{query}"

Return ONLY JSON:"""

    def _parse_llm_response(self, content: str) -> Optional[Dict]:
        """
        Safely parse LLM response with validation
        """
        try:
            # Extract JSON from response
            json_start = content.find("{")
            json_end = content.rfind("}")
            
            if json_start == -1 or json_end == -1:
                print("No JSON found in LLM response")
                return None
            
            json_str = content[json_start:json_end+1]
            parsed = json.loads(json_str)
            
            # Validate structure
            if not isinstance(parsed, dict):
                print("LLM response is not a dictionary")
                return None
            
            # Extract and validate patient name
            patient_name = parsed.get("patient_name")
            if patient_name and not self._is_valid_patient_name(patient_name):
                print(f"Invalid patient name detected: {patient_name}")
                patient_name = None
            
            # Extract and validate intents
            intents = parsed.get("intents", [])
            if not isinstance(intents, list):
                intents = [intents] if intents else []
            
            # Filter to only allowed intents
            valid_intents = [
                intent for intent in intents 
                if intent in self.allowed_intents
            ]
            
            if not valid_intents:
                valid_intents = ["unknown"]
            
            # Extract confidence
            confidence = parsed.get("confidence", "medium")
            if confidence not in ["high", "medium", "low"]:
                confidence = "medium"
            
            return {
                "patient_name": patient_name,
                "intents": valid_intents,
                "confidence": confidence
            }
        
        except json.JSONDecodeError as e:
            print(f"JSON parsing error: {e}")
            return None
        except Exception as e:
            print(f"Response parsing error: {e}")
            return None

    def _is_valid_patient_name(self, name: str) -> bool:
        """
        Validate that extracted name is actually a patient name
        TASK 3: Filter out common stop phrases
        """
        if not name or not isinstance(name, str):
            return False
        
        name_lower = name.lower().strip()
        
        # Check if name contains only stop phrases
        words = name_lower.split()
        if not words:
            return False
        
        # If all words are stop phrases, it's not a valid name
        valid_words = [word for word in words if word not in self.stop_phrases]
        if len(valid_words) == 0:
            return False
        
        # Must have at least 2 words for first/last name
        if len(words) < 2:
            return False
        
        # Basic validation: should contain alphabetic characters
        if not any(char.isalpha() for char in name):
            return False
        
        # Should not be common question words
        invalid_patterns = [
            "what is", "when did", "can you", "tell me", "give me",
            "show me", "how is", "where is", "why is"
        ]
        
        for pattern in invalid_patterns:
            if pattern in name_lower:
                return False
        
        return True


# Global instance for easy import
llm_parser = LLMParser()


def parse_query_with_llm(query: str) -> Optional[Dict]:
    """
    Convenience function for parsing queries with LLM
    
    SAFETY: This function ONLY parses - never generates SQL
    """
    return llm_parser.parse_query_with_llm(query)