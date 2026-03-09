-- Update existing patients with auto-generated MRNs
-- This script generates unique MRNs for all patients that currently have NULL or empty MRN values

DECLARE @Year INT = YEAR(GETUTCDATE());
DECLARE @PatientId INT;
DECLARE @NewMRN NVARCHAR(20);

DECLARE patient_cursor CURSOR FOR
SELECT Id FROM Patients WHERE MRN IS NULL OR MRN = '';

OPEN patient_cursor;
FETCH NEXT FROM patient_cursor INTO @PatientId;

WHILE @@FETCH_STATUS = 0
BEGIN
    -- Generate a unique MRN using GUID
    SET @NewMRN = 'IKC-' + CAST(@Year AS NVARCHAR(4)) + '-' + 
                  UPPER(SUBSTRING(REPLACE(CAST(NEWID() AS NVARCHAR(36)), '-', ''), 1, 6));
    
    -- Update the patient record
    UPDATE Patients 
    SET MRN = @NewMRN 
    WHERE Id = @PatientId;
    
    FETCH NEXT FROM patient_cursor INTO @PatientId;
END;

CLOSE patient_cursor;
DEALLOCATE patient_cursor;

-- Verify the update
SELECT COUNT(*) AS PatientsWithMRN FROM Patients WHERE MRN IS NOT NULL AND MRN != '';
SELECT COUNT(*) AS PatientsWithoutMRN FROM Patients WHERE MRN IS NULL OR MRN = '';
