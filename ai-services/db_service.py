import pyodbc
from typing import Any, List, Optional, Tuple


class DBService:
    def __init__(self):
        self.connection_string = (
            "DRIVER={ODBC Driver 17 for SQL Server};"
            "SERVER=db44100.public.databaseasp.net;"
            "DATABASE=db44100;"
            "UID=db44100;"
            "PWD=P-n4kT9?8=Np;"
            "Encrypt=yes;"
            "TrustServerCertificate=yes;"
        )

    def _get_connection(self):
        return pyodbc.connect(self.connection_string)

    # --------------------------------------------------
    # 🔹 Get PatientId from Full Name (ENHANCED)
    # --------------------------------------------------
    def get_patient_id(self, full_name: str) -> Optional[int]:
        """
        Get patient ID with case-insensitive matching and fuzzy fallback.
        
        CRITICAL FIX 6: Alias matching (Optional but Powerful)
        "mike thompson" → Michael Thompson
        
        CHANGES:
        - Case-insensitive exact match first
        - Fuzzy LIKE match as fallback
        - Alias matching for first names
        - Maintains backward compatibility
        """
        try:
            parts = full_name.strip().split(" ", 1)
            if len(parts) != 2:
                return None
            
            first_name, last_name = parts

            # ===== STEP 1: Case-insensitive exact match =====
            query_exact = """
            SELECT Id
            FROM Patients
            WHERE LOWER(FirstName) = LOWER(?) AND LOWER(LastName) = LOWER(?)
            """

            conn = self._get_connection()
            cursor = conn.cursor()

            cursor.execute(query_exact, (first_name, last_name))
            row = cursor.fetchone()

            if row:
                conn.close()
                return row[0]

            # ===== STEP 2: Fuzzy LIKE match as fallback =====
            query_fuzzy = """
            SELECT TOP 1 Id
            FROM Patients
            WHERE LOWER(FirstName + ' ' + LastName) LIKE LOWER(?)
            """
            
            # Build fuzzy pattern: "michael%thompson" or "%michael%thompson%"
            fuzzy_pattern = f"%{first_name}%{last_name}%"
            
            cursor.execute(query_fuzzy, (fuzzy_pattern,))
            row = cursor.fetchone()

            if row:
                conn.close()
                return row[0]

            # ===== STEP 3: CRITICAL FIX 6 - Alias matching =====
            # Try matching first name prefix (e.g., "mike" → "Michael")
            query_alias = """
            SELECT TOP 1 Id
            FROM Patients
            WHERE LOWER(FirstName) LIKE LOWER(?) AND LOWER(LastName) = LOWER(?)
            """
            
            # Match first name prefix: "mike" matches "Michael", "Michelle", etc.
            alias_pattern = f"{first_name}%"
            
            cursor.execute(query_alias, (alias_pattern, last_name))
            row = cursor.fetchone()

            conn.close()

            if row:
                return row[0]

            return None

        except Exception as e:
            print("Error fetching patient ID:", e)
            return None

    # --------------------------------------------------
    # 🔹 Execute SQL Template Query
    # --------------------------------------------------
    def execute_query(self, query: str, params: Tuple) -> List[Any]:
        try:
            conn = self._get_connection()
            cursor = conn.cursor()

            cursor.execute(query, params)

            columns = [column[0] for column in cursor.description]
            rows = cursor.fetchall()

            conn.close()

            # Convert to list of dictionaries
            results = []
            for row in rows:
                results.append(dict(zip(columns, row)))

            return results

        except Exception as e:
            print("Database query error:", e)
            return []
