# Backend API Setup Guide

## Overview
Your Blazor application now includes a full REST API backend in the same project! Both frontend and backend can be hosted together on the same site.

## Project Structure
```
ApperaldotzFrontend/
├── Controllers/          # API Controllers
│   ├── ProductsController.cs
│   ├── CollectionsController.cs
│   ├── ContactController.cs
│   ├── JobsController.cs
│   └── TalentController.cs
├── Models/              # Data Models
│   ├── Product.cs
│   ├── Collection.cs
│   ├── ContactMessage.cs
│   ├── JobPosting.cs
│   └── TalentApplication.cs
├── Data/                # Database Context
│   └── ApplicationDbContext.cs
└── Components/          # Blazor Frontend (existing)
```

## API Endpoints

### Products API
- `GET /api/products` - Get all products
- `GET /api/products/{id}` - Get product by ID
- `GET /api/products/collection/{collectionId}` - Get products by collection
- `POST /api/products` - Create new product
- `PUT /api/products/{id}` - Update product
- `DELETE /api/products/{id}` - Soft delete product

### Collections API
- `GET /api/collections` - Get all collections
- `GET /api/collections/{id}` - Get collection by ID
- `POST /api/collections` - Create new collection
- `PUT /api/collections/{id}` - Update collection
- `DELETE /api/collections/{id}` - Soft delete collection

### Contact API
- `GET /api/contact` - Get all contact messages
- `GET /api/contact/{id}` - Get message by ID
- `POST /api/contact` - Submit contact message
- `PUT /api/contact/{id}/read` - Mark message as read
- `DELETE /api/contact/{id}` - Delete message

### Jobs API
- `GET /api/jobs` - Get all job postings
- `GET /api/jobs/{id}` - Get job by ID
- `POST /api/jobs` - Create new job posting
- `PUT /api/jobs/{id}` - Update job posting
- `DELETE /api/jobs/{id}` - Soft delete job posting

### Talent API
- `GET /api/talent` - Get all talent applications
- `GET /api/talent/{id}` - Get application by ID
- `POST /api/talent` - Submit talent application
- `PUT /api/talent/{id}/review` - Mark application as reviewed
- `DELETE /api/talent/{id}` - Delete application

## Local Setup Instructions

### 1. Restore NuGet Packages
```powershell
dotnet restore
```

### 2. Create Database Migration
```powershell
dotnet ef migrations add InitialCreate
```

### 3. Update Database
```powershell
dotnet ef database update
```

### 4. Run the Application
```powershell
dotnet run
```

### 5. Access the Application
- **Frontend (Blazor)**: https://localhost:7017
- **API Swagger UI**: https://localhost:7017/swagger
- **API Base URL**: https://localhost:7017/api

## Production Deployment (runasp.net)

### Option 1: Using SQL Server Database (Recommended for Production)

1. **Update Connection String** in `appsettings.json`:
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=your-server.database.windows.net;Database=ApperaldotzDb;User Id=your-username;Password=your-password;Encrypt=True;TrustServerCertificate=False;"
  }
}
```

2. **Publish the Project**:
```powershell
dotnet publish -c Release -r win-x86 --self-contained
```

3. **Deploy using Web Deploy** (same as before):
- Use the existing publish profile: `site32551-WebDeploy.pubxml`
- Right-click project → Publish

### Option 2: Using SQLite (Free, No External Database Required)

If you want to use SQLite instead (easier for free hosting):

1. **Update `Apperaldotz.csproj`**:
```xml
<PackageReference Include="Microsoft.EntityFrameworkCore.Sqlite" Version="8.0.0" />
```

2. **Update `Program.cs`**:
```csharp
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("DefaultConnection")));
```

3. **Update `appsettings.json`**:
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Data Source=apperaldotz.db"
  }
}
```

4. **Create new migration**:
```powershell
dotnet ef migrations add InitialCreate
dotnet ef database update
```

## Testing the API

### Using Swagger (Recommended)
1. Run the application locally
2. Navigate to: `https://localhost:7017/swagger`
3. Test all endpoints interactively

### Using cURL
```powershell
# Get all products
curl https://localhost:7017/api/products

# Create a contact message
curl -X POST https://localhost:7017/api/contact `
  -H "Content-Type: application/json" `
  -d '{"name":"John Doe","email":"john@example.com","subject":"Test","message":"Hello"}'
```

### Using JavaScript (from Blazor pages)
```javascript
// Fetch products
const response = await fetch('/api/products');
const products = await response.json();

// Submit contact form
const response = await fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(contactData)
});
```

## Database Schema

### Products Table
- Id (int, PK)
- Name (string, 200)
- Description (string)
- Price (decimal 18,2)
- ImageUrl (string)
- Category (string)
- CollectionId (int, FK)
- IsActive (bool)
- CreatedAt (datetime)

### Collections Table
- Id (int, PK)
- Name (string, 200)
- Description (string)
- ImageUrl (string)
- IsActive (bool)
- CreatedAt (datetime)

### ContactMessages Table
- Id (int, PK)
- Name (string, 100)
- Email (string, 100)
- Phone (string)
- Subject (string)
- Message (string)
- CreatedAt (datetime)
- IsRead (bool)

### JobPostings Table
- Id (int, PK)
- Title (string, 200)
- Description (string)
- Location (string)
- JobType (string)
- Requirements (string)
- IsActive (bool)
- CreatedAt (datetime)
- ClosingDate (datetime, nullable)

### TalentApplications Table
- Id (int, PK)
- Name (string, 100)
- Email (string, 100)
- Phone (string)
- Portfolio (string)
- Skills (string)
- Experience (string)
- ResumeUrl (string)
- CreatedAt (datetime)
- IsReviewed (bool)

## Hosting on Same Site (apperalditz.runasp.net)

**Good News**: Your frontend and backend are now in ONE project, so they will deploy together!

- **Frontend**: `http://apperalditz.runasp.net/`
- **API**: `http://apperalditz.runasp.net/api/products`
- **Swagger**: `http://apperalditz.runasp.net/swagger` (only in Development mode)

## Next Steps

1. ✅ Install Entity Framework CLI tools (if not installed):
   ```powershell
   dotnet tool install --global dotnet-ef
   ```

2. ✅ Create and apply migrations (see commands above)

3. ✅ Test API locally using Swagger

4. ✅ Update Blazor pages to consume the API

5. ✅ Deploy to production using existing publish profile

## Notes

- The database connection string uses LocalDB for local development
- For production, update the connection string to use your hosting provider's database
- All endpoints support CORS for cross-origin requests
- Soft deletes are used (IsActive flag) instead of hard deletes
- Sample data is seeded automatically (2 collections, 3 products)

## Support

For issues or questions:
- Check Swagger UI for API documentation
- Review EF Core logs in console output
- Check Application Insights (if configured)
