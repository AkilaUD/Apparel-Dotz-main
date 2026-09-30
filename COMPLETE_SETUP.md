# 🎉 SETUP COMPLETE - Apperaldotz Full-Stack Application

## ✅ What Has Been Configured

Your Apperaldotz application is now a **complete full-stack solution** with MS SQL Server 2022 backend!

---

## 📦 Project Structure

```
ApperaldotzFrontend/
├── Controllers/              # 5 REST API Controllers
│   ├── ProductsController.cs
│   ├── CollectionsController.cs
│   ├── ContactController.cs
│   ├── JobsController.cs
│   └── TalentController.cs
│
├── Models/                   # 5 Data Models
│   ├── Product.cs
│   ├── Collection.cs
│   ├── ContactMessage.cs
│   ├── JobPosting.cs
│   └── TalentApplication.cs
│
├── Data/                     # Database Context
│   └── ApplicationDbContext.cs
│
├── Services/                 # Business Logic
│   └── DatabaseInitializationService.cs
│
├── Database/                 # SQL Server Scripts
│   ├── CreateDatabase.sql          (Complete DB creation)
│   ├── StoredProcedures.sql        (16 optimized procedures)
│   ├── Setup-Database.ps1          (Automated PowerShell setup)
│   ├── SQLSERVER_SETUP.md          (Detailed guide)
│   └── QUICK_START.md              (Quick reference)
│
└── Components/               # Blazor Frontend (existing)
    ├── Pages/
    └── Layout/
```

---

## 🗄️ Database Features

### Tables (5)
- ✅ Collections
- ✅ Products
- ✅ ContactMessages
- ✅ JobPostings
- ✅ TalentApplications

### Relationships
- ✅ Products → Collections (Foreign Key with CASCADE DELETE)

### Performance Optimizations
- ✅ 12 Non-clustered indexes on key columns
- ✅ 4 Views for common queries
- ✅ 16 Stored procedures for complex operations
- ✅ Constraints for data integrity

### Seed Data (27 records)
- ✅ 4 Collections (Summer, Winter, Spring, Urban)
- ✅ 14 Products (across all collections)
- ✅ 4 Job Postings
- ✅ 3 Sample Contact Messages
- ✅ 2 Talent Applications

---

## 🚀 API Endpoints

### Base URL: `https://localhost:7017/api`

| Endpoint | Methods | Description |
|----------|---------|-------------|
| `/products` | GET, POST, PUT, DELETE | Product management |
| `/products/{id}` | GET, PUT, DELETE | Single product |
| `/products/collection/{id}` | GET | Products by collection |
| `/collections` | GET, POST, PUT, DELETE | Collection management |
| `/collections/{id}` | GET, PUT, DELETE | Single collection |
| `/contact` | GET, POST, DELETE | Contact messages |
| `/contact/{id}/read` | PUT | Mark message as read |
| `/jobs` | GET, POST, PUT, DELETE | Job postings |
| `/talent` | GET, POST, DELETE | Talent applications |
| `/talent/{id}/review` | PUT | Mark application reviewed |

**Swagger Documentation**: https://localhost:7017/swagger

---

## ⚙️ Configuration Files

### appsettings.json
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=ApperaldotzDb;Trusted_Connection=true;TrustServerCertificate=true;MultipleActiveResultSets=true;"
  }
}
```

### Features Enabled in Program.cs
- ✅ SQL Server with retry logic (5 attempts)
- ✅ Automatic database initialization
- ✅ Swagger/OpenAPI documentation
- ✅ CORS enabled for API access
- ✅ Blazor Server with interactive components
- ✅ API Controllers routing
- ✅ Entity Framework Core logging

---

## 🎯 Next Steps to Run

### Option 1: Automatic Database Creation (Recommended)

The application will **automatically create the database** on first run:

```powershell
cd "c:\Users\user\Desktop\apperal\ApperaldotzFrontend"
dotnet run
```

The app will:
1. Connect to SQL Server
2. Create database if not exists
3. Create all tables and relationships
4. Insert seed data
5. Start the web server

### Option 2: Manual Database Setup (More Control)

**Using PowerShell Script:**
```powershell
cd "c:\Users\user\Desktop\apperal\ApperaldotzFrontend\Database"
.\Setup-Database.ps1
```

**Using SSMS:**
1. Open SQL Server Management Studio
2. Connect to `localhost`
3. Open: `Database/CreateDatabase.sql`
4. Execute (F5)

Then run the app:
```powershell
cd "c:\Users\user\Desktop\apperal\ApperaldotzFrontend"
dotnet run
```

---

## 🧪 Testing the Application

### 1. Start the Application
```powershell
dotnet run
```

### 2. Access Points

| Service | URL | Description |
|---------|-----|-------------|
| **Frontend** | https://localhost:7017 | Blazor web interface |
| **Swagger** | https://localhost:7017/swagger | Interactive API docs |
| **Products API** | https://localhost:7017/api/products | REST endpoint |

### 3. Test API with curl

**Get all products:**
```powershell
curl https://localhost:7017/api/products
```

**Get collections:**
```powershell
curl https://localhost:7017/api/collections
```

**Submit contact form:**
```powershell
curl -X POST https://localhost:7017/api/contact `
  -H "Content-Type: application/json" `
  -d '{\"name\":\"John Doe\",\"email\":\"john@example.com\",\"subject\":\"Question\",\"message\":\"Great products!\"}'
```

### 4. Test with Swagger UI

1. Open https://localhost:7017/swagger
2. Expand any endpoint (e.g., GET /api/products)
3. Click "Try it out"
4. Click "Execute"
5. See response with data!

---

## 📊 Database Verification

### Check if database exists:
```powershell
sqlcmd -S localhost -E -Q "SELECT name FROM sys.databases WHERE name = 'ApperaldotzDb'"
```

### View data:
```sql
USE ApperaldotzDb;

-- Check record counts
SELECT 'Collections' AS Table, COUNT(*) AS Count FROM Collections
UNION ALL
SELECT 'Products', COUNT(*) FROM Products;

-- View sample products
SELECT TOP 5 
    p.Name AS Product,
    p.Price,
    c.Name AS Collection
FROM Products p
JOIN Collections c ON p.CollectionId = c.Id;
```

---

## 🌐 Deployment to Production

### For apperalditz.runasp.net:

1. **Update connection string** in `appsettings.json` with production database:
```json
"DefaultConnection": "Server=production-server;Database=ApperaldotzDb;User Id=dbuser;Password=YourPassword;Encrypt=true;"
```

2. **Run database script** on production SQL Server:
   - Upload and execute `CreateDatabase.sql`
   - Upload and execute `StoredProcedures.sql`

3. **Publish application:**
```powershell
dotnet publish -c Release -r win-x86 --self-contained
```

4. **Deploy** using existing Web Deploy profile

**Result**: Both frontend and backend API will be live on the same domain!
- Frontend: http://apperalditz.runasp.net/
- API: http://apperalditz.runasp.net/api/products

---

## 🔍 Monitoring & Logs

### Application Logs
When you run `dotnet run`, you'll see:
```
info: Microsoft.EntityFrameworkCore.Database.Command[20101]
      Database connection verified successfully.
      Database Statistics: Collections: 4, Products: 14, Messages: 3, Jobs: 4, Applications: 2
```

### SQL Server Logs
Located at: `C:\Program Files\Microsoft SQL Server\MSSQL16.MSSQLSERVER\MSSQL\Log\ERRORLOG`

---

## 📚 Documentation Files

All documentation is in the `Database/` folder:

| File | Purpose |
|------|---------|
| `QUICK_START.md` | Fast setup guide |
| `SQLSERVER_SETUP.md` | Detailed SQL Server configuration |
| `CreateDatabase.sql` | Complete database creation script |
| `StoredProcedures.sql` | 16 stored procedures |
| `Setup-Database.ps1` | Automated PowerShell setup |

---

## 🛠️ Troubleshooting

### SQL Server not running?
```powershell
Start-Service -Name MSSQLSERVER
```

### Cannot connect?
Check connection string in `appsettings.json` matches your SQL Server instance.

### Database already exists?
The app will use existing database. To recreate:
```sql
DROP DATABASE ApperaldotzDb;
```

### Need to reset data?
Re-run `CreateDatabase.sql` script.

---

## ✨ Key Features

### Backend
- ✅ RESTful API with 10+ endpoints
- ✅ Entity Framework Core ORM
- ✅ SQL Server 2022 database
- ✅ Stored procedures for performance
- ✅ Automatic database initialization
- ✅ Connection retry logic
- ✅ Swagger documentation

### Frontend
- ✅ Blazor Server interactive UI
- ✅ Bootstrap styling
- ✅ Multiple pages (Home, Products, Collections, etc.)
- ✅ Static file serving

### DevOps
- ✅ Auto database creation
- ✅ Seed data included
- ✅ PowerShell automation scripts
- ✅ Ready for production deployment
- ✅ Same-site hosting (frontend + backend)

---

## 🎯 What You Can Do Now

1. ✅ **Run locally**: `dotnet run`
2. ✅ **Test APIs**: Visit https://localhost:7017/swagger
3. ✅ **View frontend**: Visit https://localhost:7017
4. ✅ **Query database**: Use SSMS or sqlcmd
5. ✅ **Add more data**: Use Swagger UI or SSMS
6. ✅ **Deploy to production**: Use existing publish profile

---

## 📞 Connection Strings Reference

### Local Development (Windows Authentication):
```
Server=localhost;Database=ApperaldotzDb;Trusted_Connection=true;TrustServerCertificate=true;
```

### Local Development (SQL Authentication):
```
Server=localhost;Database=ApperaldotzDb;User Id=sa;Password=YourPassword;TrustServerCertificate=true;
```

### Production:
```
Server=production-server;Database=ApperaldotzDb;User Id=appuser;Password=SecurePass123!;Encrypt=true;
```

---

## 🎉 Summary

You now have a **complete, production-ready** full-stack application:

- ✅ **Frontend**: Blazor Server UI
- ✅ **Backend**: ASP.NET Core Web API
- ✅ **Database**: MS SQL Server 2022
- ✅ **Documentation**: Swagger + detailed guides
- ✅ **Deployment**: Ready for apperalditz.runasp.net
- ✅ **Sample Data**: 27 records ready to use

**Everything works in ONE project and can be hosted on ONE site!**

---

## 🚀 Start Command

```powershell
cd "c:\Users\user\Desktop\apperal\ApperaldotzFrontend"
dotnet run
```

Then open: **https://localhost:7017/swagger**

**Your full-stack apparel management system is ready!** 🎊
