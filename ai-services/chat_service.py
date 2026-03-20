from intent_classifier import IntentClassifier
from sql_templates import SQLTemplates
from db_service import DBService
from ckd_logic import CKDLogic
from datetime import datetime
from typing import Optional

# TASK 2: Import new LLM parser
from llm_parser import parse_query_with_llm


class ChatService:
    def __init__(self):
        self.intent_classifier = IntentClassifier()
        self.sql_templates = SQLTemplates()
        self.db_service = DBService()
        self.ckd_logic = CKDLogic()
        
        # Context memory for patient name
        self.last_patient_name = None
        self.last_patient_id = None

    def process_query(self, user_query: str) -> str:
        """
        ENHANCED: Hybrid AI system with LLM fallback
        
        TASK 2: Integrate hybrid logic
        TASK 4: Improve context memory
        """
        print(f"[CHAT] Processing query: {user_query}")
        
        # STEP 1: Try rule-based classification first (PRIMARY)
        rule_result = self.intent_classifier.classify(user_query)
        
        intents = rule_result.get("intents", [])
        patient_name = rule_result.get("patient_name")
        
        print(f"[RULE-BASED] Intents: {intents}, Patient: {patient_name}")
        
        # STEP 2: HYBRID LOGIC - Use LLM if rule-based is insufficient
        should_use_llm = (
            intents == ["unknown"] or  # Intent unknown
            patient_name is None or    # No patient name found
            len(intents) == 0          # No intents detected
        )
        
        if should_use_llm:
            print("[HYBRID] Rule-based insufficient, trying LLM...")
            llm_result = parse_query_with_llm(user_query)
            
            if llm_result:
                print(f"[LLM] Result: {llm_result}")
                
                # Override with LLM results if valid
                if llm_result.get("intents") and llm_result["intents"] != ["unknown"]:
                    intents = llm_result["intents"]
                    print(f"[HYBRID] Using LLM intents: {intents}")
                
                if llm_result.get("patient_name"):
                    patient_name = llm_result["patient_name"]
                    print(f"[HYBRID] Using LLM patient name: {patient_name}")
            else:
                print("[HYBRID] LLM parsing failed, using rule-based results")

        # TASK 4: Improved context handling
        if not patient_name:
            if self.last_patient_name:
                patient_name = self.last_patient_name
                print(f"[CONTEXT] Using previous patient: {patient_name}")
            else:
                return "Please specify the patient's full name. Example: 'What is Michael Thompson's creatinine?'"

        # Handle unknown intents with intelligent fallback
        if intents == ["unknown"] or not intents:
            return self._handle_unknown_intent_intelligent(user_query, patient_name)

        # Get PatientId
        patient_id = self.db_service.get_patient_id(patient_name)

        if not patient_id:
            return f"Patient '{patient_name}' not found in the system. Please check the spelling."

        # TASK 4: Only update context if valid patient found
        self.last_patient_name = patient_name
        self.last_patient_id = patient_id
        print(f"[CONTEXT] Updated context: {patient_name}")

        # Handle multiple intents
        responses = []
        
        for intent in intents:
            if intent == "unknown":
                continue
            
            # Handle CKD Stage separately
            if intent == "ckd_stage":
                response = self._handle_ckd_stage(patient_id, patient_name)
                responses.append(response)
                continue

            # Get SQL query from templates (SAFE)
            query, _ = self.sql_templates.get_query(intent)

            if not query:
                responses.append(f"No query template found for {intent}.")
                continue

            # Execute query safely
            results = self.db_service.execute_query(query, (patient_id,))

            if not results:
                responses.append(f"No {intent.replace('_', ' ')} data found for {patient_name}.")
                continue

            # Format response
            formatted = self._format_response(intent, results[0], patient_name)
            responses.append(formatted)

        # Combine multiple responses
        if responses:
            return " ".join(responses)
        
        return "Unable to process your request."

    # ==================================================
    # 🔹 CKD Stage Logic Handler
    # ==================================================
    def _handle_ckd_stage(self, patient_id: int, patient_name: str) -> str:
        # Try to get CKD stage from DB
        query = """
        SELECT CKDStage FROM KidneyProfiles WHERE PatientId = ?
        """

        result = self.db_service.execute_query(query, (patient_id,))

        if result and result[0].get("CKDStage"):
            stage = result[0]['CKDStage']
            return f"{patient_name} is in {stage}."

        # Fallback → calculate from eGFR
        query = """
        SELECT TOP 1 eGFR FROM LabResults
        WHERE PatientId = ?
        ORDER BY TestDate DESC
        """

        result = self.db_service.execute_query(query, (patient_id,))

        if not result:
            return f"No lab data available to determine CKD stage for {patient_name}."

        egfr = result[0].get("eGFR")
        stage = self.ckd_logic.calculate_stage(egfr)

        return f"{patient_name} is in {stage} based on latest eGFR of {egfr}."

    # ==================================================
    # 🔹 Response Formatter (ENHANCED)
    # ==================================================
    def _format_response(self, intent: str, data: dict, patient_name: str) -> str:
        """
        Enhanced response formatting with better wording and date handling
        """

        if intent == "latest_creatinine":
            creatinine = data.get('Creatinine')
            test_date = self._format_date(data.get('TestDate'))
            
            if creatinine is None:
                return f"No creatinine data available for {patient_name}."
            
            return f"{patient_name}'s most recent creatinine level is {creatinine}, recorded on {test_date}."

        elif intent == "latest_egfr":
            egfr = data.get('eGFR')
            test_date = self._format_date(data.get('TestDate'))
            
            if egfr is None:
                return f"No eGFR data available for {patient_name}."
            
            return f"{patient_name}'s most recent eGFR is {egfr}, recorded on {test_date}."

        elif intent == "last_lab_date":
            test_date = data.get('TestDate')
            
            if test_date is None:
                return f"No lab test records found for {patient_name}."
            
            formatted_date = self._format_date(test_date)
            return f"{patient_name}'s last lab test was on {formatted_date}."

        elif intent == "patient_summary":
            # TASK 6: Improved patient summary
            return self._build_comprehensive_summary(patient_name, data)

        return "Unable to format response."

    # ==================================================
    # 🔹 TASK 6: Comprehensive Patient Summary
    # ==================================================
    def _build_comprehensive_summary(self, patient_name: str, patient_data: dict) -> str:
        """
        TASK 6: Enhanced summary with all available patient information
        
        Includes:
        - Name and DOB
        - CKD stage
        - Latest creatinine
        - Latest eGFR
        - Graceful handling of missing data
        """
        try:
            first_name = patient_data.get('FirstName', 'Unknown')
            last_name = patient_data.get('LastName', 'Unknown')
            dob = self._format_date(patient_data.get('DateOfBirth'))
            ckd_stage = patient_data.get('CKDStage') or 'Not recorded'
            
            # Build base summary
            summary_parts = []
            summary_parts.append(f"{first_name} {last_name} (DOB: {dob}) is currently in {ckd_stage}.")
            
            # Get latest lab values if patient_id available
            if self.last_patient_id:
                # Get latest creatinine
                creat_query = """
                SELECT TOP 1 Creatinine, TestDate FROM LabResults
                WHERE PatientId = ?
                ORDER BY TestDate DESC
                """
                creat_result = self.db_service.execute_query(creat_query, (self.last_patient_id,))
                
                if creat_result and creat_result[0].get('Creatinine') is not None:
                    creatinine = creat_result[0]['Creatinine']
                    creat_date = self._format_date(creat_result[0].get('TestDate'))
                    summary_parts.append(f"Most recent creatinine level is {creatinine} (tested on {creat_date}).")
                
                # Get latest eGFR
                egfr_query = """
                SELECT TOP 1 eGFR, TestDate FROM LabResults
                WHERE PatientId = ?
                ORDER BY TestDate DESC
                """
                egfr_result = self.db_service.execute_query(egfr_query, (self.last_patient_id,))
                
                if egfr_result and egfr_result[0].get('eGFR') is not None:
                    egfr = egfr_result[0]['eGFR']
                    egfr_date = self._format_date(egfr_result[0].get('TestDate'))
                    summary_parts.append(f"Most recent eGFR is {egfr} (tested on {egfr_date}).")
            
            return " ".join(summary_parts)
        
        except Exception as e:
            print(f"Summary building error: {e}")
            return f"Basic information for {patient_name}: {patient_data.get('FirstName', 'Unknown')} {patient_data.get('LastName', 'Unknown')} (DOB: {self._format_date(patient_data.get('DateOfBirth'))})."

    # ==================================================
    # 🔹 Date Formatter
    # ==================================================
    def _format_date(self, date_value) -> str:
        """
        Convert datetime to readable format
        Handles None, string, and datetime objects
        """
        if date_value is None:
            return "Unknown date"
        
        try:
            # If it's a string, parse it
            if isinstance(date_value, str):
                # Handle format: "2026-02-21 00:00:00"
                dt = datetime.strptime(date_value, "%Y-%m-%d %H:%M:%S")
            else:
                # Assume it's already a datetime object
                dt = date_value
            
            # Format as: "Feb 21, 2026"
            return dt.strftime("%b %d, %Y")
        
        except Exception as e:
            print(f"Date formatting error: {e}")
            return str(date_value)

    # ==================================================
    # 🔹 TASK 5: Intelligent Unknown Intent Handler
    # ==================================================
    def _handle_unknown_intent_intelligent(self, user_query: str, patient_name: str) -> str:
        """
        TASK 5: Improved unknown response with helpful suggestions
        
        Instead of generic error, provide specific examples
        """
        return (
            f"I couldn't fully understand that query about {patient_name}, but I can help with:\n\n"
            f"• Latest creatinine - 'What is {patient_name}'s creatinine?'\n"
            f"• eGFR - 'What is {patient_name}'s eGFR?'\n"
            f"• CKD stage - 'What stage is {patient_name} in?'\n"
            f"• Lab history - 'When did {patient_name} last have a test?'\n"
            f"• Patient summary - 'Tell me about {patient_name}'\n\n"
            f"Try asking one of these questions!"
        )