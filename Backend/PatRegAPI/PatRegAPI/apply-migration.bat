@echo off
echo Creating AddApplicationsTable migration...
cd "c:\Users\VijitShetty\Davita Training\Week1Project\Backend\PatRegAPI\PatRegAPI"
dotnet ef migrations add AddApplicationsTable
echo.
echo Migration created. Now applying to database...
dotnet ef database update
echo.
echo Done!
pause
