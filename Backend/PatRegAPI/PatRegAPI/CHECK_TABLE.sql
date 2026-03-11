-- Quick verification script
-- Run this in SQL Server Management Studio or Azure Data Studio

-- Check if Applications table exists
SELECT 
    CASE 
        WHEN EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'Applications')
        THEN '✅ Applications table EXISTS'
        ELSE '❌ Applications table MISSING'
    END AS TableStatus;

-- If table exists, show structure
SELECT 
    COLUMN_NAME,
    DATA_TYPE,
    IS_NULLABLE
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_NAME = 'Applications'
ORDER BY ORDINAL_POSITION;

-- Check migration history
SELECT * FROM __EFMigrationsHistory
ORDER BY MigrationId;
