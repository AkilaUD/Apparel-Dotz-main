# 🗄️ SQL Server 2022 Database Setup Guide

## Complete Setup for Apperaldotz Application

This guide provides step-by-step instructions for setting up MS SQL Server 2022 with the Apperaldotz application.

---

## 📋 Prerequisites

✅ **MS SQL Server 2022** installed and running
✅ **SQL Server Management Studio (SSMS)** 19.x or later
✅ **.NET 8.0 SDK** installed
✅ **Visual Studio Code** or **Visual Studio 2022**

---

## 🚀 Quick Setup Steps

### Step 1: Verify SQL Server is Running

```powershell
# Check SQL Server service status
Get-Service -Name MSSQLSERVER

# If not running, start it
Start-Service -Name MSSQLSERVER
```

### Step 2: Run Database Creation Script

**Option A: Using SQL Server Management Studio (SSMS)**

1. Open **SQL Server Management Studio**
2. Connect to your SQL Server instance (usually `localhost` or `.`)
3. Click **File** → **Open** → **File**
4. Navigate to: `c:\Users\user\Desktop\apperal\ApperaldotzFrontend\Database\CreateDatabase.sql`
5. Click **Execute** (F5)
6. Wait for completion message

**Option B: Using Command Line (sqlcmd)**

```powershell
# Navigate to database folder
cd "c:\Users\user\Desktop\apperal\ApperaldotzFrontend\Database"

# Execute the script
sqlcmd -S localhost -E -i CreateDatabase.sql
```

**Option C: Using PowerShell**

```powershell
# Execute database creation script
Invoke-Sqlcmd -ServerInstance "localhost" -InputFile "c:\Users\user\Desktop\apperal\ApperaldotzFrontend\Database\CreateDatabase.sql"
```

### Step 3: Create Stored Procedures (Optional but Recommended)

```powershell
# Using sqlcmd
sqlcmd -S localhost -E -d ApperaldotzDb -i StoredProcedures.sql

# OR using PowerShell
Invoke-Sqlcmd -ServerInstance "localhost" -Database "ApperaldotzDb" -InputFile "c:\Users\user\Desktop\apperal\ApperaldotzFrontend\Database\StoredProcedures.sql"
```

### Step 4: Verify Database Creation

**Option A: Using SSMS**
1. In SSMS, refresh the **Databases** folder
2. Expand **ApperaldotzDb**
3. Verify these tables exist:
   - Collections
   - Products
   - ContactMessages
   - JobPostings
   - TalentApplications

**Option B: Using SQL Query**

```sql
USE ApperaldotzDb;
GO

-- Check all tables
SELECT TABLE_NAME 
FROM INFORMATION_SCHEMA.TABLES 
WHERE TABLE_TYPE = 'BASE TABLE'
ORDER BY TABLE_NAME;

-- Check record counts
SELECT 
    'Collections' AS TableName, COUNT(*) AS RecordCount FROM Collections
UNION ALL
SELECT 'Products', COUNT(*) FROM Products
UNION ALL
SELECT 'ContactMessages', COUNT(*) FROM ContactMessages
UNION ALL
SELECT 'JobPostings', COUNT(*) FROM JobPostings
UNION ALL
SELECT 'TalentApplications', COUNT(*) FROM TalentApplications;
```

Expected Results:
- Collections: 4 records
- Products: 14 records
- ContactMessages: 3 records
- JobPostings: 4 records
- TalentApplications: 2 records

### Step 5: Update Connection String (if needed)

The connection string is already configured in `appsettings.json`. If your SQL Server uses a different instance name or authentication:

**For Named Instance:**
```json
"DefaultConnection": "Server=localhost\\SQLEXPRESS;Database=ApperaldotzDb;Trusted_Connection=true;TrustServerCertificate=true;MultipleActiveResultSets=true;"
```

**For SQL Authentication:**
```json
"DefaultConnection": "Server=localhost;Database=ApperaldotzDb;User Id=sa;Password=YourPassword;TrustServerCertificate=true;MultipleActiveResultSets=true;"
```

**For Remote Server:**
```json
"DefaultConnection": "Server=192.168.1.100;Database=ApperaldotzDb;User Id=appuser;Password=YourPassword;TrustServerCertificate=true;MultipleActiveResultSets=true;"
```

### Step 6: Build and Run Application

```powershell
# Navigate to project folder
cd "c:\Users\user\Desktop\apperal\ApperaldotzFrontend"

# Restore packages
dotnet restore

# Build project
dotnet build

# Run application
dotnet run
```

### Step 7: Test the Application

Once running, open your browser:

- **Blazor Frontend**: https://localhost:7017
- **Swagger API Documentation**: https://localhost:7017/swagger
- **Test API Endpoint**: https://localhost:7017/api/products

---

## 📊 Database Schema Overview

### Tables Created

| Table Name | Description | Record Count (Seed Data) |
|------------|-------------|--------------------------|
| **Collections** | Product collections/categories | 4 |
| **Products** | Individual products | 14 |
| **ContactMessages** | Customer contact submissions | 3 |
| **JobPostings** | Job opportunities | 4 |
| **TalentApplications** | Artist/talent applications | 2 |

### Views Created

| View Name | Description |
|-----------|-------------|
| **vw_ActiveProducts** | Active products with collection info |
| **vw_CollectionStats** | Statistics by collection |
| **vw_UnreadMessages** | Unread contact messages |
| **vw_ActiveJobs** | Active job postings with days remaining |

### Stored Procedures Created (16 total)

**Products:**
- `sp_GetProductsByCollection` - Paginated products by collection
- `sp_SearchProducts` - Full-text product search with filters
- `sp_GetFeaturedProducts` - Latest/featured products

**Collections:**
- `sp_GetCollectionWithProducts` - Collection with all products

**Contact:**
- `sp_GetRecentMessages` - Recent messages with filters
- `sp_MarkMessageAsRead` - Mark message as read

**Jobs:**
- `sp_GetActiveJobs` - Active job listings

**Talent:**
- `sp_GetTalentApplications` - Paginated applications
- `sp_MarkApplicationAsReviewed` - Mark as reviewed

**Dashboard:**
- `sp_GetDashboardStats` - Overall statistics
- `sp_GetProductStatsByCategory` - Category analytics

**Utilities:**
- `sp_CleanupOldData` - Archive old records

---

## 🔧 Troubleshooting

### Problem: "Cannot connect to database"

**Solution 1: Check SQL Server is running**
```powershell
Get-Service -Name MSSQLSERVER
Start-Service -Name MSSQLSERVER
```

**Solution 2: Enable TCP/IP Protocol**
1. Open **SQL Server Configuration Manager**
2. Navigate to: **SQL Server Network Configuration** → **Protocols for MSSQLSERVER**
3. Enable **TCP/IP**
4. Restart SQL Server service

**Solution 3: Check Firewall**
```powershell
# Add firewall rule for SQL Server
New-NetFirewallRule -DisplayName "SQL Server" -Direction Inbound -Protocol TCP -LocalPort 1433 -Action Allow
```

### Problem: "Login failed for user"

**Solution 1: Use Windows Authentication**
```json
"DefaultConnection": "Server=localhost;Database=ApperaldotzDb;Trusted_Connection=true;TrustServerCertificate=true;"
```

**Solution 2: Enable SQL Server Authentication**
1. In SSMS, right-click server → **Properties**
2. Go to **Security** page
3. Select **SQL Server and Windows Authentication mode**
4. Restart SQL Server

**Solution 3: Create Login/User**
```sql
USE master;
GO
CREATE LOGIN appuser WITH PASSWORD = 'YourStrongPassword123!';
GO

USE ApperaldotzDb;
GO
CREATE USER appuser FOR LOGIN appuser;
GO
ALTER ROLE db_owner ADD MEMBER appuser;
GO
```

### Problem: "Certificate chain not trusted"

**Solution:** Add `TrustServerCertificate=true` to connection string (already included)

### Problem: Database already exists error

**Solution:** Drop and recreate database
```sql
USE master;
GO
ALTER DATABASE ApperaldotzDb SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
DROP DATABASE ApperaldotzDb;
GO
-- Then run CreateDatabase.sql again
```

---

## 🧪 Testing Database with Queries

### Test Products API Data
```sql
USE ApperaldotzDb;
GO

-- Get all active products with collections
SELECT 
    p.Name AS ProductName,
    p.Price,
    p.Category,
    c.Name AS CollectionName
FROM Products p
INNER JOIN Collections c ON p.CollectionId = c.Id
WHERE p.IsActive = 1
ORDER BY p.CreatedAt DESC;
```

### Test Statistics
```sql
-- Execute dashboard stats procedure
EXEC sp_GetDashboardStats;

-- Get product statistics by category
EXEC sp_GetProductStatsByCategory;

-- Get collection stats view
SELECT * FROM vw_CollectionStats;
```

### Test Search Functionality
```sql
-- Search for products
EXEC sp_SearchProducts 
    @SearchTerm = 'jacket',
    @MinPrice = 50.00,
    @MaxPrice = 200.00,
    @PageNumber = 1,
    @PageSize = 10;

-- Get featured products
EXEC sp_GetFeaturedProducts @Count = 5;
```

---

## 📦 Backup and Restore

### Create Backup
```sql
BACKUP DATABASE ApperaldotzDb
TO DISK = 'C:\Backup\ApperaldotzDb.bak'
WITH FORMAT,
    MEDIANAME = 'ApperaldotzBackup',
    NAME = 'Full Backup of ApperaldotzDb';
GO
```

### Restore from Backup
```sql
USE master;
GO

RESTORE DATABASE ApperaldotzDb
FROM DISK = 'C:\Backup\ApperaldotzDb.bak'
WITH REPLACE,
    RECOVERY;
GO
```

---

## 🌐 Production Deployment

### For Production Server:

1. **Update Connection String in `appsettings.json`:**
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=your-production-server;Database=ApperaldotzDb;User Id=produser;Password=SecurePassword123!;Encrypt=true;TrustServerCertificate=false;MultipleActiveResultSets=true;"
  }
}
```

2. **Run scripts on production server:**
   - Execute `CreateDatabase.sql` on production SQL Server
   - Execute `StoredProcedures.sql` for optimized queries
   - Configure scheduled backups

3. **Security Best Practices:**
   - Use dedicated database user (not sa)
   - Use strong passwords
   - Enable SQL Server encryption
   - Configure firewall rules
   - Enable SQL Server auditing

---

## 📈 Performance Optimization

The database includes several performance optimizations:

✅ **Indexes:** 12 non-clustered indexes on frequently queried columns
✅ **Stored Procedures:** Compiled queries for better performance
✅ **Views:** Pre-joined data for common queries
✅ **Connection Pooling:** Enabled in connection string
✅ **Retry Logic:** Automatic retry on transient failures

---

## 📝 Next Steps

1. ✅ Run `CreateDatabase.sql` script
2. ✅ Run `StoredProcedures.sql` script
3. ✅ Build and run the application: `dotnet run`
4. ✅ Test API at https://localhost:7017/swagger
5. ✅ Verify data in SSMS
6. ✅ Deploy to production

---

## 🆘 Support

If you encounter issues:
1. Check SQL Server error logs: `C:\Program Files\Microsoft SQL Server\MSSQL16.MSSQLSERVER\MSSQL\Log\ERRORLOG`
2. Check application logs in console output
3. Verify connection string in `appsettings.json`
4. Test connection in SSMS first

---

**Database is now ready for use with MS SQL Server 2022!** 🎉
