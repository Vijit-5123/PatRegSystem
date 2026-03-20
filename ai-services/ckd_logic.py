class CKDLogic:
    def __init__(self):
        pass

    def calculate_stage(self, egfr: float) -> str:
        """
        Determine CKD stage based on eGFR value
        """

        if egfr is None:
            return "Unknown"

        try:
            egfr = float(egfr)

            if egfr >= 90:
                return "Stage 1"
            elif 60 <= egfr < 90:
                return "Stage 2"
            elif 45 <= egfr < 60:
                return "Stage 3a"
            elif 30 <= egfr < 45:
                return "Stage 3b"
            elif 15 <= egfr < 30:
                return "Stage 4"
            else:
                return "Stage 5"

        except Exception:
            return "Unable to determine stage"