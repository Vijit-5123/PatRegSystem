-- =====================================================
-- Application Storage Migration Verification Script
-- =====================================================

-- 1. Check if Applications table exists
SELECT 
    TABLE_NAME,
    TABLE_TYPE
FROM INFORMATION_SCHEMA.TABLES 
WHERE TABLE_NAME = 'Applications';

-- Expected: 1 row with TABLE_NAME = 'Applications'

-- =====================================================

-- 2. Verify table structure
SELECT 
    COLUMN_NAME,
    DATA_TYPE,
    IS_NULLABLE,
    CHARACTER_MAXIMUM_LENGTH
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_NAME = 'Applications'
ORDER BY ORDINAL_POSITION;

-- Expected columns:
-- Id (uniqueidentifier, NO)
-- FullName (nvarchar, NO)
-- Email (nvarchar, NO)
-- Phone (nvarchar, YES)
-- RoleRequested (nvarchar, NO)
-- LicenseNumber (nvarchar, YES)
-- YearsOfExperience (int, YES)
-- Organization (nvarchar, YES)
-- Motivation (nvarchar, YES)
-- Status (nvarchar, NO)
-- CreatedAt (datetime2, NO)

-- =====================================================

-- 3. Check indexes
SELECT 
    i.name AS IndexName,
    c.name AS ColumnName,
    i.type_desc AS IndexType
FROM sys.indexes i
INNER JOIN sys.index_columns ic ON i.object_id = ic.object_id AND i.index_id = ic.index_id
INNER JOIN sys.columns c ON ic.object_id = c.object_id AND ic.column_id = c.column_id
WHERE i.object_id = OBJECT_ID('Applications')
ORDER BY i.name, ic.key_ordinal;

-- Expected indexes:
-- PK_Applications (Id)
-- IX_Applications_Email (Email)
-- IX_Applications_Status (Status)
-- IX_Applications_CreatedAt (CreatedAt)

-- =====================================================

-- 4. Check if table is empty (initial state)
SELECT COUNT(*) AS TotalApplications
FROM Applications;

-- Expected: 0 (if fresh migration)

-- =====================================================

-- 5. View all applications (if any exist)
SELECT 
    Id,
    FullName,
    Email,
    RoleRequested,
    Status,
    CreatedAt
FROM Applications
ORDER BY CreatedAt DESC;

-- =====================================================

-- 6. Check applications by status
SELECT 
    Status,
    COUNT(*) AS Count
FROM Applications
GROUP BY Status;

-- Expected statuses: Pending, Approved, Rejected

-- =====================================================

-- 7. Verify migration history
SELECT 
    MigrationId,
    ProductVersion
FROM __EFMigrationsHistory
ORDER BY MigrationId;

-- Expected to see:
-- 20260225062744_Initial
-- 20260312000000_AddApplicationsTable

-- =====================================================

-- 8. Test INSERT (optional - for manual testing)
/*
INSERT INTO Applications (Id, FullName, Email, Phone, RoleRequested, LicenseNumber, YearsOfExperience, Organization, Motivation, Status, CreatedAt)
VALUES (
    NEWID(),
    'Test User',
    'test@example.com',
    '555-1234',
    'Doctor',
    'MD12345',
    5,
    'Test Hospital',
    'Testing migration',
    'Pending',
    GETUTCDATE()
);
*/

-- =====================================================

-- 9. Test SELECT after INSERT
/*
SELECT * FROM Applications WHERE Email = 'test@example.com';
*/

-- =====================================================

-- 10. Test UPDATE (optional - for manual testing)
/*
UPDATE Applications 
SET Status = 'Approved' 
WHERE Email = 'test@example.com';
*/

-- =====================================================

-- 11. Test DELETE (optional - for manual testing)
/*
DELETE FROM Applications WHERE Email = 'test@example.com';
*/

-- =====================================================

-- 12. Performance check - Index usage
SELECT 
    OBJECT_NAME(s.object_id) AS TableName,
    i.name AS IndexName,
    s.user_seeks,
    s.user_scans,
    s.user_lookups,
    s.user_updates
FROM sys.dm_db_index_usage_stats s
INNER JOIN sys.indexes i ON s.object_id = i.object_id AND s.index_id = i.index_id
WHERE OBJECT_NAME(s.object_id) = 'Applications'
ORDER BY s.user_seeks + s.user_scans + s.user_lookups DESC;

-- =====================================================

-- 13. Check table size
SELECT 
    t.NAME AS TableName,
    p.rows AS RowCounts,
    SUM(a.total_pages) * 8 AS TotalSpaceKB, 
    SUM(a.used_pages) * 8 AS UsedSpaceKB, 
    (SUM(a.total_pages) - SUM(a.used_pages)) * 8 AS UnusedSpaceKB
FROM sys.tables t
INNER JOIN sys.indexes i ON t.OBJECT_ID = i.object_id
INNER JOIN sys.partitions p ON i.object_id = p.OBJECT_ID AND i.index_id = p.index_id
INNER JOIN sys.allocation_units a ON p.partition_id = a.container_id
WHERE t.NAME = 'Applications'
GROUP BY t.Name, p.Rows;

-- =====================================================

-- 14. Verify foreign key constraints (should be none for Applications table)
SELECT 
    fk.name AS ForeignKeyName,
    OBJECT_NAME(fk.parent_object_id) AS TableName,
    COL_NAME(fkc.parent_object_id, fkc.parent_column_id) AS ColumnName,
    OBJECT_NAME(fk.referenced_object_id) AS ReferencedTable,
    COL_NAME(fkc.referenced_object_id, fkc.referenced_column_id) AS ReferencedColumn
FROM sys.foreign_keys fk
INNER JOIN sys.foreign_key_columns fkc ON fk.object_id = fkc.constraint_object_id
WHERE OBJECT_NAME(fk.parent_object_id) = 'Applications';

-- Expected: No rows (Applications table has no foreign keys)

-- =====================================================

-- 15. Summary Report
SELECT 
    'Applications Table' AS Component,
    CASE WHEN EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'Applications')
        THEN 'EXISTS' ELSE 'MISSING' END AS Status;

SELECT 
    'Primary Key' AS Component,
    CASE WHEN EXISTS (
        SELECT 1 FROM sys.indexes 
        WHERE object_id = OBJECT_ID('Applications') 
        AND is_primary_key = 1
    ) THEN 'EXISTS' ELSE 'MISSING' END AS Status;

SELECT 
    'Email Index' AS Component,
    CASE WHEN EXISTS (
        SELECT 1 FROM sys.indexes 
        WHERE object_id = OBJECT_ID('Applications') 
        AND name = 'IX_Applications_Email'
    ) THEN 'EXISTS' ELSE 'MISSING' END AS Status;

SELECT 
    'Status Index' AS Component,
    CASE WHEN EXISTS (
        SELECT 1 FROM sys.indexes 
        WHERE object_id = OBJECT_ID('Applications') 
        AND name = 'IX_Applications_Status'
    ) THEN 'EXISTS' ELSE 'MISSING' END AS Status;

SELECT 
    'CreatedAt Index' AS Component,
    CASE WHEN EXISTS (
        SELECT 1 FROM sys.indexes 
        WHERE object_id = OBJECT_ID('Applications') 
        AND name = 'IX_Applications_CreatedAt'
    ) THEN 'EXISTS' ELSE 'MISSING' END AS Status;

-- =====================================================
-- END OF VERIFICATION SCRIPT
-- =====================================================
