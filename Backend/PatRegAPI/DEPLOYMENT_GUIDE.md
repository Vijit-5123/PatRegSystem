# Quick Deployment Guide - Application Storage Migration

## Prerequisites
- Stop the running PatRegAPI application
- Ensure SQL Server is accessible
- Backup existing `Storage/applications.json` (if needed)

---

## Step-by-Step Deployment

### 1. Stop Running Application
```bash
# Find and stop the PatRegAPI process
# In Windows Task Manager or via command line
```

### 2. Navigate to Project Directory
```bash
cd "c:\Users\VijitShetty\Davita Training\Week1Project\Backend\PatRegAPI\PatRegAPI"
```

### 3. Apply Database Migration
```bash
dotnet ef database update
```

**Expected Output:**
```
Build started...
Build succeeded.
Applying migration '20260312000000_AddApplicationsTable'.
Done.
```

### 4. Verify Migration Success
```bash
# Check if migration was applied
dotnet ef migrations list
```

You should see:
```
20260225062744_Initial
20260312000000_AddApplicationsTable (Applied)
```

### 5. Start the Application
```bash
dotnet run
```

**Expected Output:**
```
info: Microsoft.Hosting.Lifetime[14]
      Now listening on: http://*:10000
info: Microsoft.Hosting.Lifetime[0]
      Application started.
```

---

## Verification Steps

### Test 1: Submit Application
```bash
# Use Postman or curl to test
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

### Test 2: Retrieve Applications (Admin)
```bash
GET https://localhost:7065/api/applications
Authorization: Bearer <admin_jwt_token>
```

### Test 3: Check Database
```sql
-- Connect to SQL Server and run:
SELECT * FROM Applications;
```

---

## Troubleshooting

### Issue: Migration Fails
```bash
# Check connection string
dotnet user-secrets list

# Verify database connectivity
dotnet ef dbcontext info
```

### Issue: Build Errors
```bash
# Clean and rebuild
dotnet clean
dotnet build
```

### Issue: Application Running
```bash
# Error: "The process cannot access the file"
# Solution: Stop the running application first
```

---

## Rollback (If Needed)

### Remove Migration
```bash
dotnet ef database update 20260225062744_Initial
dotnet ef migrations remove
```

### Restore JSON Service
1. Revert changes to `ApplicationService.cs`
2. Restart application

---

## Production Deployment (Render)

### Update Environment Variables
```
ConnectionStrings__DefaultConnection=<YOUR_SQL_SERVER_CONNECTION>
```

### Deploy
```bash
git add .
git commit -m "Migrate application storage to database"
git push origin main
```

Render will automatically:
1. Build the application
2. Apply migrations
3. Start the service

---

## Success Indicators

✅ Migration applied without errors  
✅ Applications table exists in database  
✅ POST /api/applications creates DB records  
✅ GET /api/applications retrieves from DB  
✅ Admin dashboard displays applications  
✅ No errors in application logs  

---

## Support

If issues persist:
1. Check application logs in `Logs/` directory
2. Verify SQL Server connection
3. Ensure all files are saved
4. Restart IDE if needed

---

## Next Steps After Successful Migration

1. ✅ Test all application endpoints
2. ✅ Verify admin dashboard functionality
3. ✅ Test Join Us form submission
4. ✅ Monitor application logs
5. ✅ Deploy to production (Render)
6. ✅ Remove `Storage/applications.json` file (optional)

---

## Important Notes

- **No frontend changes required** - Angular app works as-is
- **API endpoints unchanged** - All routes remain the same
- **Data structure identical** - Same DTOs and models
- **Zero breaking changes** - Complete backward compatibility

---

## Contact

For questions or issues, refer to:
- `APPLICATION_STORAGE_REFACTORING.md` - Detailed documentation
- Application logs - `Logs/log-YYYYMMDD.txt`
