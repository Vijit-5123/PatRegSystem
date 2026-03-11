-- Manual SQL Script to Create Applications Table
-- Run this in SQL Server Management Studio or Azure Data Studio

USE [YourDatabaseName]; -- Replace with your actual database name
GO

-- Create Applications Table
CREATE TABLE [dbo].[Applications] (
    [Id] UNIQUEIDENTIFIER NOT NULL PRIMARY KEY,
    [FullName] NVARCHAR(MAX) NOT NULL,
    [Email] NVARCHAR(450) NOT NULL,
    [Phone] NVARCHAR(MAX) NULL,
    [RoleRequested] NVARCHAR(MAX) NOT NULL,
    [LicenseNumber] NVARCHAR(MAX) NULL,
    [YearsOfExperience] INT NULL,
    [Organization] NVARCHAR(MAX) NULL,
    [Motivation] NVARCHAR(MAX) NULL,
    [Status] NVARCHAR(450) NOT NULL,
    [CreatedAt] DATETIME2 NOT NULL
);
GO

-- Create Indexes
CREATE INDEX [IX_Applications_Email] ON [dbo].[Applications] ([Email]);
CREATE INDEX [IX_Applications_Status] ON [dbo].[Applications] ([Status]);
CREATE INDEX [IX_Applications_CreatedAt] ON [dbo].[Applications] ([CreatedAt]);
GO

-- Add migration record to history
INSERT INTO [dbo].[__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES ('20260312000000_AddApplicationsTable', '8.0.11');
GO

-- Verify table was created
SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'Applications';
GO

PRINT 'Applications table created successfully!';
