from typing import Tuple, Dict


class SQLTemplates:
    def __init__(self):
        pass

    def get_query(self, intent: str) -> Tuple[str, Dict]:
        """
        Returns SQL query and required parameters for a given intent
        """

        templates = {
            "latest_creatinine": self._latest_creatinine(),
            "latest_egfr": self._latest_egfr(),
            "last_lab_date": self._last_lab_date(),
            "patient_summary": self._patient_summary(),
        }

        return templates.get(intent, (None, {}))

    def _latest_creatinine(self):
        query = """
        SELECT TOP 1 Creatinine, TestDate
        FROM LabResults
        WHERE PatientId = ?
        ORDER BY TestDate DESC
        """
        return query, {}

    def _latest_egfr(self):
        query = """
        SELECT TOP 1 eGFR, TestDate
        FROM LabResults
        WHERE PatientId = ?
        ORDER BY TestDate DESC
        """
        return query, {}

    def _last_lab_date(self):
        query = """
        SELECT TOP 1 TestDate
        FROM LabResults
        WHERE PatientId = ?
        ORDER BY TestDate DESC
        """
        return query, {}

    def _patient_summary(self):
        query = """
        SELECT TOP 1 
            p.FirstName,
            p.LastName,
            p.DateOfBirth,
            kp.CKDStage
        FROM Patients p
        LEFT JOIN KidneyProfiles kp ON p.PatientId = kp.PatientId
        WHERE p.PatientId = ?
        """
        return query, {}