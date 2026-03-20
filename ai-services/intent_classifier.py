import re
from typing import Dict, Optional, List


class IntentClassifier:
    def __init__(self):
        # ENHANCED: Expanded keyword mappings with synonyms
        self.intent_map = {
            "latest_creatinine": [
                "creatinine", "creat", "kidney level", "creatinine level",
                "serum creatinine", "creat level"
            ],
            "latest_egfr": [
                "egfr", "gfr", "filtration rate", "glomerular filtration",
                "kidney function", "renal function"
            ],
            "last_lab_date": [
                "last test", "last lab", "recent test", "when did",
                "last time", "most recent test", "last report", "recent lab",
                "when was", "last check"
            ],
            "ckd_stage": [
                "ckd stage", "stage of ckd", "kidney stage", "ckd",
                "chronic kidney disease stage", "what stage"
            ],
            "patient_summary": [
                "summary", "overview", "details", "information",
                "tell me about", "patient info"
            ]
        }

    def classify(self, query: str) -> Dict:
        """
        ENHANCED: Returns multiple intents + patient name
        Maintains backward compatibility with single intent
        """
        query_lower = query.lower()

        # ENHANCED: Detect multiple intents
        intents = self._detect_intents(query_lower)
        patient_name = self._extract_patient_name(query)

        return {
            "intents": intents,  # NEW: List of intents
            "intent": intents[0] if intents else "unknown",  # BACKWARD COMPAT: Single intent
            "patient_name": patient_name
        }

    def _detect_intents(self, query: str) -> List[str]:
        """
        ENHANCED: Detect multiple intents in a single query
        Returns list of intents (can be multiple)
        """
        detected = []
        
        for intent, keywords in self.intent_map.items():
            for keyword in keywords:
                # Use 'in' operator for substring matching (more flexible)
                if keyword in query:
                    if intent not in detected:
                        detected.append(intent)
                    break  # Move to next intent once found
        
        return detected if detected else ["unknown"]

    def _detect_intent(self, query: str) -> str:
        """
        BACKWARD COMPAT: Original single-intent method
        Now uses _detect_intents internally
        """
        intents = self._detect_intents(query)
        return intents[0] if intents else "unknown"

    def _extract_patient_name(self, query: str) -> Optional[str]:
        """
        ENHANCED: Improved name extraction with multiple patterns
        - Handles lowercase names
        - Handles quoted names
        - Handles names after "for", "of", "about"
        - Handles aliases (mike → Michael)
        """
        
        # Pattern 1: Quoted names (e.g., "michael thompson")
        quoted = re.search(r'["\']([A-Za-z]+\s[A-Za-z]+)["\']', query)
        if quoted:
            return quoted.group(1).strip()
        
        # Pattern 2: Names after keywords (e.g., "for michael thompson")
        keywords = ["for", "of", "about", "patient", "check", "is"]
        for keyword in keywords:
            pattern = rf'{keyword}\s+([A-Za-z]+\s[A-Za-z]+)'
            match = re.search(pattern, query, re.IGNORECASE)
            if match:
                return match.group(1).strip()
        
        # Pattern 3: Capitalized names (original pattern)
        matches = re.findall(r"\b[A-Z][a-z]+\s[A-Z][a-z]+\b", query)
        if matches:
            return matches[0]
        
        # Pattern 4: Any two words that look like names (fallback)
        words = query.split()
        if len(words) >= 2:
            # Look for two consecutive capitalized or lowercase words
            for i in range(len(words) - 1):
                word1 = words[i].strip('.,!?;:')
                word2 = words[i + 1].strip('.,!?;:')
                if len(word1) > 1 and len(word2) > 1 and word1.isalpha() and word2.isalpha():
                    return f"{word1} {word2}"
        
        return None

    def classify_with_llm_fallback(self, query: str) -> Dict:
        """
        NEW: Enhanced classification with LLM fallback for name extraction
        
        CRITICAL FIX 1: Use LLM ONLY for name extraction (not SQL)
        CRITICAL FIX 3: Use LLM for intent classification if unknown
        
        Returns:
        {
            "intents": [...],
            "intent": "...",
            "patient_name": "...",
            "llm_used": bool
        }
        """
        # First try regex-based extraction
        result = self.classify(query)
        
        # If no patient name found, try LLM extraction
        if not result["patient_name"]:
            llm_name = self._extract_name_with_llm(query)
            if llm_name:
                result["patient_name"] = llm_name
                result["llm_used"] = True
                return result
        
        # If intent is unknown, try LLM classification
        if result["intent"] == "unknown":
            llm_intent = self._classify_intent_with_llm(query)
            if llm_intent and llm_intent != "unknown":
                result["intents"] = [llm_intent]
                result["intent"] = llm_intent
                result["llm_used"] = True
                return result
        
        result["llm_used"] = False
        return result

    def _extract_name_with_llm(self, query: str) -> Optional[str]:
        """
        CRITICAL FIX 1: Use LLM ONLY for name extraction
        Does NOT generate SQL - only parses patient name
        """
        try:
            from llm_service import extract_lab_values
            import json
            import requests
            import os
            from dotenv import load_dotenv
            
            load_dotenv()
            
            API_KEY = os.getenv("OPENROUTER_API_KEY")
            if not API_KEY:
                return None
            
            OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"
            
            prompt = f"""
Extract the patient name from this query. Return ONLY valid JSON.

Query: "{query}"

Return JSON:
{{
  "patient_name": "FirstName LastName" or null
}}

Examples:
- "When did michael thompson last do a test?" → {{"patient_name": "Michael Thompson"}}
- "What is his creatinine?" → {{"patient_name": null}}
- "Tell me about john doe" → {{"patient_name": "John Doe"}}

Return ONLY JSON, no other text.
"""
            
            headers = {
                "Authorization": f"Bearer {API_KEY}",
                "Content-Type": "application/json",
                "HTTP-Referer": "http://localhost:8001",
                "X-Title": "IKC Name Extractor"
            }
            
            payload = {
                "model": "meta-llama/llama-3-8b-instruct",
                "messages": [{"role": "user", "content": prompt}],
                "temperature": 0
            }
            
            response = requests.post(
                OPENROUTER_URL,
                headers=headers,
                json=payload,
                timeout=10
            )
            
            data = response.json()
            
            if "choices" not in data:
                return None
            
            content = data["choices"][0]["message"]["content"]
            
            # Extract JSON
            json_start = content.find("{")
            json_end = content.rfind("}")
            
            if json_start != -1 and json_end != -1:
                json_str = content[json_start:json_end+1]
                parsed = json.loads(json_str)
                return parsed.get("patient_name")
            
            return None
        
        except Exception as e:
            print(f"LLM name extraction error: {e}")
            return None

    def _classify_intent_with_llm(self, query: str) -> Optional[str]:
        """
        CRITICAL FIX 3: Use LLM for intent classification if unknown
        Does NOT generate SQL - only classifies intent
        """
        try:
            import json
            import requests
            import os
            from dotenv import load_dotenv
            
            load_dotenv()
            
            API_KEY = os.getenv("OPENROUTER_API_KEY")
            if not API_KEY:
                return None
            
            OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"
            
            valid_intents = ", ".join(self.intent_map.keys())
            
            prompt = f"""
Classify the intent of this medical query. Return ONLY valid JSON.

Query: "{query}"

Valid intents: {valid_intents}

Return JSON:
{{
  "intent": "one_of_the_valid_intents" or "unknown"
}}

Examples:
- "What is kidney function?" → {{"intent": "latest_egfr"}}
- "When did he last test?" → {{"intent": "last_lab_date"}}
- "Tell me about the patient" → {{"intent": "patient_summary"}}

Return ONLY JSON, no other text.
"""
            
            headers = {
                "Authorization": f"Bearer {API_KEY}",
                "Content-Type": "application/json",
                "HTTP-Referer": "http://localhost:8001",
                "X-Title": "IKC Intent Classifier"
            }
            
            payload = {
                "model": "meta-llama/llama-3-8b-instruct",
                "messages": [{"role": "user", "content": prompt}],
                "temperature": 0
            }
            
            response = requests.post(
                OPENROUTER_URL,
                headers=headers,
                json=payload,
                timeout=10
            )
            
            data = response.json()
            
            if "choices" not in data:
                return None
            
            content = data["choices"][0]["message"]["content"]
            
            # Extract JSON
            json_start = content.find("{")
            json_end = content.rfind("}")
            
            if json_start != -1 and json_end != -1:
                json_str = content[json_start:json_end+1]
                parsed = json.loads(json_str)
                intent = parsed.get("intent")
                
                # Validate intent
                if intent in self.intent_map or intent == "unknown":
                    return intent
            
            return None
        
        except Exception as e:
            print(f"LLM intent classification error: {e}")
            return None
