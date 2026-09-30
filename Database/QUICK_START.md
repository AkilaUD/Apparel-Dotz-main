# ⚡ QUICK START GUIDE - SQL Server 2022 Setup

## 🚀 Fastest Way to Get Started

### Option 1: Automated Setup (Recommended)

```powershell
# Run the automated setup script
cd "c:\Users\user\Desktop\apperal\ApperaldotzFrontend\Database"
.\Setup-Database.ps1
```

This will:
- ✅ Check SQL Server connection
- ✅ Create database `ApperaldotzDb`
- ✅ Create all tables with relationships
- ✅ Insert seed data (27 records)
- ✅ Create stored procedures
- ✅ Verify everything is working

### Option 2: Manual Setup (SQL Server Management Studio)

1. **Open SSMS** and connect to `localhost`
2. **Open File**: `Database/CreateDatabase.sql`
3. **Press F5** to execute
4. **Done!** Database is ready

### Option 3: Using Entity Framework (Auto-Create)

The application will automatically create the database on first run:

```powershell
cd "c:\Users\user\Desktop\apperal\ApperaldotzFrontend"
dotnet run
```

The database will be created automatically when the app starts!

---

## 🔧 Current Configuration

Your project is already configured with:

**Connection String** (in `appsettings.json`):
```
Server=localhost;Database=ApperaldotzDb;Trusted_Connection=true;TrustServerCertificate=true;
```

**Features Enabled:**
- ✅ Automatic database initialization on startup
- ✅ Connection retry logic (5 attempts)
- ✅ 60-second command timeout
- ✅ Multiple active result sets
- ✅ Database logging in console

---

## 📝 What You Need to Do

### Step 1: Ensure SQL Server is Running

```powershell
# Check if running
Get-Service -Name MSSQLSERVER

# Start if stopped
Start-Service -Name MSSQLSERVER
```

### Step 2: Choose Setup Method

**A) Use Automated Script:**
```powershell
cd "c:\Users\user\Desktop\apperal\ApperaldotzFrontend\Database"
.\Setup-Database.ps1
```

**B) OR let the app create it:**
```powershell
cd "c:\Users\user\Desktop\apperal\ApperaldotzFrontend"
dotnet run
```

### Step 3: Test the Application

Open browser to:
- **Frontend**: https://localhost:7017
- **API Docs**: https://localhost:7017/swagger
- **API Test**: https://localhost:7017/api/products

---

## 🗂️ Database Structure

### Tables Created:
1. **Collections** (4 records) - Product categories
2. **Products** (14 records) - Individual products
3. **ContactMessages** (3 records) - Contact form submissions
4. **JobPostings** (4 records) - Job listings
5. **TalentApplications** (2 records) - Talent submissions

### Total Seed Data: 27 records ready to use!

---

## 🔍 Verify Database

### Using PowerShell:
```powershell
sqlcmd -S localhost -E -Q "USE ApperaldotzDb; SELECT name FROM sys.tables"
```

### Using SSMS:
1. Expand **Databases** → **ApperaldotzDb** → **Tables**
2. Right-click any table → **Select Top 1000 Rows**

### Using Application:
1. Run: `dotnet run`
2. Check console for: "Database connection verified successfully"
3. Check console for: "Database Statistics: Collections: 4, Products: 14..."

---

## 🎯 Testing API

Once running, test these endpoints:

```powershell
# Get all products
curl https://localhost:7017/api/products

# Get all collections
curl https://localhost:7017/api/collections

# Get specific collection with products
curl https://localhost:7017/api/collections/1

# Submit contact message
curl -X POST https://localhost:7017/api/contact `
  -H "Content-Type: application/json" `
  -d '{\"name\":\"Test User\",\"email\":\"test@example.com\",\"subject\":\"Test\",\"message\":\"Hello\"}'
```

---

## 🐛 Troubleshooting

### Problem: SQL Server not running
```powershell
Start-Service -Name MSSQLSERVER
```

### Problem: Cannot connect
Try different connection strings:

**Named Instance:**
```json
"Server=localhost\\SQLEXPRESS;Database=ApperaldotzDb;..."
```

**SQL Authentication:**
```json
"Server=localhost;Database=ApperaldotzDb;User Id=sa;Password=YourPassword;..."
```

### Problem: Permission denied
Run PowerShell or Command Prompt as **Administrator**

### Problem: Database already exists
**Option 1:** Use Force flag
```powershell
.\Setup-Database.ps1 -Force
```

**Option 2:** Drop manually in SSMS
```sql
DROP DATABASE ApperaldotzDb;
```

---

## 📦 Files Created

All database files are in: `Database/` folder

- ✅ `CreateDatabase.sql` - Complete database creation script
- ✅ `StoredProcedures.sql` - 16 optimized stored procedures
- ✅ `Setup-Database.ps1` - Automated PowerShell setup
- ✅ `SQLSERVER_SETUP.md` - Detailed documentation
- ✅ `QUICK_START.md` - This file!

---

## 🎉 You're Ready!

Your Apperaldotz application is now configured with:
- ✅ MS SQL Server 2022 database
- ✅ Complete REST API backend
- ✅ Blazor frontend
- ✅ Swagger documentation
- ✅ Auto-initialization
- ✅ Sample data ready

**Just run:** `dotnet run` **and you're live!**

---

## 📞 Connection String Reference

### Development (Local):
```
Server=localhost;Database=ApperaldotzDb;Trusted_Connection=true;TrustServerCertificate=true;MultipleActiveResultSets=true;
```

### Production:
```
Server=your-server.database.windows.net;Database=ApperaldotzDb;User Id=dbuser;Password=SecurePass123!;Encrypt=true;TrustServerCertificate=false;
```

### Docker SQL Server:
```
Server=localhost,1433;Database=ApperaldotzDb;User Id=sa;Password=YourStrong@Password;TrustServerCertificate=true;
```

---

**Need help? Check `SQLSERVER_SETUP.md` for detailed instructions!**
