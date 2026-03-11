# Application Storage Migration - Execution Checklist

## Pre-Migration Checklist

### Backup & Preparation
- [ ] Backup current `Storage/applications.json` file (currently empty)
- [ ] Backup database (if contains production data)
- [ ] Verify SQL Server is running and accessible
- [ ] Confirm connection string is configured
- [ ] Stop all running instances of PatRegAPI

### Environment Verification
- [ ] .NET 8 SDK installed
- [ ] Entity Framework Core tools installed
- [ ] SQL Server accessible
- [ ] Database connection string valid
- [ ] Sufficient database permissions

---

## Migration Execution

### Step 1: Stop Application
```bash
# Windows Task Manager or:
taskkill /F /IM PatRegAPI.exe
```
- [ ] Application stopped successfully
- [ ] No processes using port 7065 or 10000

### Step 2: Navigate to Project
```bash
cd "c:\Users\VijitShetty\Davita Training\Week1Project\Backend\PatRegAPI\PatRegAPI"
```
- [ ] In correct directory
- [ ] Can see PatRegAPI.csproj file

### Step 3: Verify Migration Files
- [ ] `Migrations/20260312000000_AddApplicationsTable.cs` exists
- [ ] `Migrations/ApplicationDbContextModelSnapshot.cs` updated
- [ ] `Data/ApplicationDbContext.cs` includes Applications DbSet
- [ ] `Services/Implementations/ApplicationService.cs` refactored

### Step 4: Build Project
```bash
dotnet build
```
- [ ] Build succeeded
- [ ] No compilation errors
- [ ] All dependencies restored

### Step 5: Apply Migration
```bash
dotnet ef database update
```
- [ ] Migration applied successfully
- [ ] No errors in output
- [ ] "Done" message displayed

### Step 6: Verify Migration
```bash
dotnet ef migrations list
```
- [ ] `20260312000000_AddApplicationsTable` shows as Applied
- [ ] No pending migrations

---

## Post-Migration Verification

### Database Verification
Run `VERIFY_MIGRATION.sql` script:

- [ ] Applications table exists
- [ ] All columns present (11 columns)
- [ ] Primary key created (PK_Applications)
- [ ] Email index created (IX_Applications_Email)
- [ ] Status index created (IX_Applications_Status)
- [ ] CreatedAt index created (IX_Applications_CreatedAt)
- [ ] Migration recorded in __EFMigrationsHistory

### Application Startup
```bash
dotnet run
```
- [ ] Application starts without errors
- [ ] Listening on configured port
- [ ] No database connection errors
- [ ] Swagger UI accessible (if enabled)

### API Testing

#### Test 1: Submit Application (Public)
```bash
POST https://localhost:7065/api/applications
Content-Type: application/json

{
  "fullName": "Test User",
  "email": "test@example.com",
  "phone": "555-1234",
  "roleRequested": "Doctor",
  "licenseNumber": "MD12345",
  "yearsOfExperience": 5,
  "organization": "Test Hospital",
  "motivation": "Testing migration"
}
```
- [ ] Returns 201 Created
- [ ] Response includes application ID
- [ ] Record visible in database

#### Test 2: Get All Applications (Admin)
```bash
GET https://localhost:7065/api/applications
Authorization: Bearer <admin_token>
```
- [ ] Returns 200 OK
- [ ] Shows submitted application
- [ ] Data matches database

#### Test 3: Approve Application (Admin)
```bash
PUT https://localhost:7065/api/applications/{id}/approve
Authorization: Bearer <admin_token>
```
- [ ] Returns 204 No Content
- [ ] Status updated to "Approved" in database

#### Test 4: Reject Application (Admin)
```bash
PUT https://localhost:7065/api/applications/{id}/reject
Authorization: Bearer <admin_token>
```
- [ ] Returns 204 No Content
- [ ] Status updated to "Rejected" in database

#### Test 5: Delete Application (Admin)
```bash
DELETE https://localhost:7065/api/applications/{id}
Authorization: Bearer <admin_token>
```
- [ ] Returns 204 No Content
- [ ] Record removed from database

### Frontend Testing

#### Admin Dashboard
- [ ] Navigate to admin applications page
- [ ] Applications list loads
- [ ] Can see submitted applications
- [ ] Approve button works
- [ ] Reject button works
- [ ] Delete button works
- [ ] No console errors

#### Join Us Form
- [ ] Navigate to Join Us page
- [ ] Fill out form
- [ ] Submit successfully
- [ ] Success message displayed
- [ ] Application appears in admin dashboard

---

## Performance Verification

### Database Performance
```sql
-- Check index usage
SELECT * FROM sys.dm_db_index_usage_stats 
WHERE object_id = OBJECT_ID('Applications');
```
- [ ] Indexes being used
- [ ] No missing index warnings

### Application Performance
- [ ] Response times < 500ms
- [ ] No memory leaks
- [ ] No connection pool exhaustion
- [ ] Logs show no errors

---

## Cleanup (Optional)

### After Successful Migration
- [ ] Remove `Storage/applications.json` file
- [ ] Remove `Storage/` directory (if empty)
- [ ] Update `.gitignore` to exclude Storage folder
- [ ] Clean up old backup files

### Documentation
- [ ] Update README.md (if needed)
- [ ] Document migration in changelog
- [ ] Archive old JSON-based code (if needed)

---

## Rollback Checklist (If Needed)

### If Migration Fails
1. [ ] Stop application
2. [ ] Revert migration:
   ```bash
   dotnet ef database update 20260225062744_Initial
   ```
3. [ ] Remove migration:
   ```bash
   dotnet ef migrations remove
   ```
4. [ ] Restore ApplicationService.cs from backup
5. [ ] Rebuild and restart

### If Application Fails
1. [ ] Check logs in `Logs/` directory
2. [ ] Verify connection string
3. [ ] Check database permissions
4. [ ] Verify migration applied correctly
5. [ ] Restart SQL Server (if needed)

---

## Production Deployment Checklist

### Pre-Deployment
- [ ] All local tests passed
- [ ] Code committed to repository
- [ ] Migration files included in commit
- [ ] Connection string configured in Render
- [ ] Database accessible from Render

### Deployment
- [ ] Push to main branch
- [ ] Render auto-deploys
- [ ] Migration runs automatically
- [ ] Application starts successfully
- [ ] Health check passes

### Post-Deployment
- [ ] Test production API endpoints
- [ ] Verify data persistence
- [ ] Check application logs
- [ ] Monitor error rates
- [ ] Test frontend integration

---

## Success Criteria

### Technical Success
- ✅ Migration applied without errors
- ✅ All API endpoints working
- ✅ Data persists in database
- ✅ No breaking changes
- ✅ Frontend works unchanged
- ✅ Performance acceptable

### Business Success
- ✅ Join Us form submissions work
- ✅ Admin can review applications
- ✅ Approve/reject functionality works
- ✅ User creation flow intact
- ✅ No data loss
- ✅ Cloud deployment successful

---

## Sign-Off

### Development Team
- [ ] Code reviewed
- [ ] Tests passed
- [ ] Documentation complete
- [ ] Ready for deployment

### QA Team
- [ ] Functional testing complete
- [ ] Integration testing complete
- [ ] Performance testing complete
- [ ] Security testing complete

### DevOps Team
- [ ] Migration scripts reviewed
- [ ] Rollback plan verified
- [ ] Monitoring configured
- [ ] Alerts set up

---

## Notes & Issues

### Issues Encountered
_Document any issues found during migration:_

1. 
2. 
3. 

### Resolutions
_Document how issues were resolved:_

1. 
2. 
3. 

### Lessons Learned
_Document lessons for future migrations:_

1. 
2. 
3. 

---

## Timeline

| Phase | Estimated Time | Actual Time | Status |
|-------|---------------|-------------|--------|
| Pre-Migration | 15 min | | ⏳ |
| Migration Execution | 10 min | | ⏳ |
| Verification | 20 min | | ⏳ |
| Testing | 30 min | | ⏳ |
| Deployment | 15 min | | ⏳ |
| **Total** | **90 min** | | ⏳ |

---

## Contact Information

**Developer:** _Your Name_  
**Date:** March 12, 2026  
**Project:** PatRegAPI - Application Storage Migration  
**Version:** 1.0  

---

## Final Approval

- [ ] Development Lead Approval
- [ ] QA Lead Approval
- [ ] DevOps Lead Approval
- [ ] Product Owner Approval

**Approved By:** ___________________  
**Date:** ___________________  
**Signature:** ___________________  

---

**End of Checklist**

_Print this checklist and check off items as you complete them during migration._
