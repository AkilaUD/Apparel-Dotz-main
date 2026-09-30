# ✅ Backend API Successfully Added!

## What's Been Created

Your Apperaldotz project now includes a **complete REST API backend** integrated into the same Blazor application. Both frontend and backend will be hosted together on `apperalditz.runasp.net`.

### 📁 New Files Created

#### Models (Data Entities)
- ✅ `Models/Product.cs` - Product information
- ✅ `Models/Collection.cs` - Product collections
- ✅ `Models/ContactMessage.cs` - Contact form submissions
- ✅ `Models/JobPosting.cs` - Job listings
- ✅ `Models/TalentApplication.cs` - Talent applications

#### Database
- ✅ `Data/ApplicationDbContext.cs` - Entity Framework database context with seed data

#### API Controllers
- ✅ `Controllers/ProductsController.cs` - Products CRUD API
- ✅ `Controllers/CollectionsController.cs` - Collections CRUD API
- ✅ `Controllers/ContactController.cs` - Contact messages API
- ✅ `Controllers/JobsController.cs` - Job postings API
- ✅ `Controllers/TalentController.cs` - Talent applications API

#### Configuration
- ✅ `Program.cs` - Updated with API services, Swagger, and database configuration
- ✅ `appsettings.json` - Added database connection string
- ✅ `Apperaldotz.csproj` - Added Entity Framework Core and Swagger packages

## 🚀 Quick Start Guide

### Step 1: Build the Project
```powershell
cd "c:\Users\user\Desktop\apperal\ApperaldotzFrontend"
dotnet build
```

### Step 2: Create Database (Choose One Option)

#### Option A: Using Code (Recommended for Quick Start)
Add this code to `Program.cs` before `app.Run()`:
```csharp
// Auto-create database on startup
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    db.Database.EnsureCreated();
}
```

#### Option B: Using EF Migrations (Production Recommended)
```powershell
# Install EF Core tools as local tool
dotnet new tool-manifest
dotnet tool install dotnet-ef

# Create migration
dotnet ef migrations add InitialCreate

# Apply to database
dotnet ef database update
```

### Step 3: Run the Application
```powershell
dotnet run
```

### Step 4: Test the API
- **Blazor Frontend**: https://localhost:7017
- **Swagger UI**: https://localhost:7017/swagger
- **API Example**: https://localhost:7017/api/products

## 📡 API Endpoints Overview

### Products
```
GET    /api/products                    - List all products
GET    /api/products/{id}               - Get specific product
GET    /api/products/collection/{id}    - Products by collection
POST   /api/products                    - Create product
PUT    /api/products/{id}               - Update product
DELETE /api/products/{id}               - Delete product
```

### Collections
```
GET    /api/collections       - List all collections
GET    /api/collections/{id}  - Get specific collection
POST   /api/collections       - Create collection
PUT    /api/collections/{id}  - Update collection
DELETE /api/collections/{id}  - Delete collection
```

### Contact
```
GET    /api/contact           - List all messages
POST   /api/contact           - Submit message
PUT    /api/contact/{id}/read - Mark as read
DELETE /api/contact/{id}      - Delete message
```

### Jobs
```
GET    /api/jobs       - List job postings
POST   /api/jobs       - Create job posting
PUT    /api/jobs/{id}  - Update job posting
DELETE /api/jobs/{id}  - Delete job posting
```

### Talent
```
GET    /api/talent           - List applications
POST   /api/talent           - Submit application
PUT    /api/talent/{id}/review - Mark as reviewed
DELETE /api/talent/{id}      - Delete application
```

## 🌐 Deployment to apperalditz.runasp.net

### Current Setup
- **Site**: http://apperalditz.runasp.net
- **Deployment**: Web Deploy (MSDeploy)
- **Profile**: site32551-WebDeploy.pubxml

### Publishing Steps

1. **Choose Database Option**:
   
   **For SQLite (Easier, No External Database)**:
   - Update `Apperaldotz.csproj`:
     ```xml
     <PackageReference Include="Microsoft.EntityFrameworkCore.Sqlite" Version="8.0.0" />
     ```
   - Update `Program.cs`:
     ```csharp
     options.UseSqlite("Data Source=apperaldotz.db")
     ```

   **For SQL Server (Better for Production)**:
   - Keep current SQL Server configuration
   - Get database connection string from your hosting provider
   - Update `appsettings.json` with production connection string

2. **Publish**:
   ```powershell
   dotnet publish -c Release -r win-x86 --self-contained
   ```

3. **Deploy**:
   - In Visual Studio: Right-click project → Publish → Use existing profile
   - Or use command line Web Deploy

### After Deployment
Your API will be available at:
- **Frontend**: http://apperalditz.runasp.net/
- **API**: http://apperalditz.runasp.net/api/products
- **All endpoints**: http://apperalditz.runasp.net/api/*

## 💡 Using the API in Your Blazor Pages

### Example: Fetch Products in a Razor Component

```csharp
@page "/products"
@inject HttpClient Http

<h3>Products</h3>

@if (products == null)
{
    <p>Loading...</p>
}
else
{
    @foreach (var product in products)
    {
        <div class="product">
            <h4>@product.Name</h4>
            <p>@product.Description</p>
            <p>Price: $@product.Price</p>
        </div>
    }
}

@code {
    private List<Product>? products;

    protected override async Task OnInitializedAsync()
    {
        products = await Http.GetFromJsonAsync<List<Product>>("api/products");
    }
}
```

### Example: Submit Contact Form

```csharp
@page "/contact"
@inject HttpClient Http

<EditForm Model="@contactMessage" OnValidSubmit="@HandleSubmit">
    <InputText @bind-Value="contactMessage.Name" />
    <InputText @bind-Value="contactMessage.Email" />
    <InputTextArea @bind-Value="contactMessage.Message" />
    <button type="submit">Send</button>
</EditForm>

@code {
    private ContactMessage contactMessage = new();

    private async Task HandleSubmit()
    {
        var response = await Http.PostAsJsonAsync("api/contact", contactMessage);
        if (response.IsSuccessStatusCode)
        {
            // Show success message
        }
    }
}
```

## 📊 Sample Data Included

The database will be automatically seeded with:
- 2 Collections (Summer, Winter)
- 3 Products (T-Shirt, Jeans, Jacket)

## 🔧 Configuration Files

### Connection Strings

**Local Development** (`appsettings.Development.json`):
```json
"DefaultConnection": "Server=(localdb)\\mssqllocaldb;Database=ApperaldotzDb;Trusted_Connection=true"
```

**Production** (`appsettings.json`):
Update this before deployment with your production database connection string.

## ✨ Features

- ✅ RESTful API with full CRUD operations
- ✅ Entity Framework Core for database
- ✅ Swagger UI for API documentation and testing
- ✅ CORS enabled for API access
- ✅ Soft deletes (IsActive flag)
- ✅ Sample data seeding
- ✅ Blazor + API in one project
- ✅ Ready for deployment on same hosting

## 📝 Next Steps

1. **Test Locally**:
   ```powershell
   dotnet run
   ```
   Then visit https://localhost:7017/swagger

2. **Update Blazor Pages**: Modify your existing Blazor pages to use the API

3. **Configure Database**: Choose SQLite or SQL Server based on your hosting

4. **Deploy**: Publish to your existing site at apperalditz.runasp.net

## 🆘 Troubleshooting

### Database Connection Issues
- Check connection string in `appsettings.json`
- Ensure database server is accessible
- For SQLite, ensure file permissions

### API Not Found (404)
- Check that controllers are in `Controllers` folder
- Verify `app.MapControllers()` is in `Program.cs`
- Ensure API route is `/api/controllername`

### CORS Errors
- CORS is configured to allow all origins
- For production, update CORS policy in `Program.cs`

## 📚 Additional Resources

- See `BACKEND_README.md` for detailed documentation
- Test API using Swagger UI at `/swagger`
- Check API responses in browser dev tools

---

**You now have a complete full-stack application with Blazor frontend and REST API backend in ONE project!** 🎉
