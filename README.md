# Apparel Dotz 👕

A complete full-stack apparel management system built with Blazor Server and ASP.NET Core Web API, featuring a modern e-commerce platform for fashion and apparel products.

## 🌟 Features

### Frontend (Blazor Server)
- ✨ Interactive Blazor Server UI with real-time updates
- 🎨 Modern Bootstrap-based responsive design
- 📱 Mobile-friendly interface
- 🏠 Multiple pages: Home, Products, Collections, About, Contact, Jobs, Talent

### Backend (ASP.NET Core Web API)
- 🔄 RESTful API with full CRUD operations
- 📊 Entity Framework Core with SQL Server 2022
- 🗄️ 5 database tables with relationships
- 📝 16 optimized stored procedures
- 🔍 Advanced search and filtering
- 📄 Automatic API documentation with Swagger/OpenAPI

### Database (MS SQL Server 2022)
- 💾 Complete database schema with indexes
- 🔗 Foreign key relationships
- 📊 Views for common queries
- 🚀 Performance optimizations
- 🌱 Seed data included (27 sample records)

## 🛠️ Tech Stack

- **Framework**: .NET 8.0
- **Frontend**: Blazor Server
- **Backend**: ASP.NET Core Web API
- **Database**: MS SQL Server 2022
- **ORM**: Entity Framework Core 8.0
- **API Documentation**: Swagger/OpenAPI
- **UI Framework**: Bootstrap 5

## 📋 Prerequisites

- [.NET 8.0 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [SQL Server 2022](https://www.microsoft.com/en-us/sql-server/sql-server-downloads) or SQL Server Express
- [SQL Server Management Studio (SSMS)](https://learn.microsoft.com/en-us/sql/ssms/download-sql-server-management-studio-ssms) (Optional)
- [Visual Studio 2022](https://visualstudio.microsoft.com/) or [VS Code](https://code.visualstudio.com/)

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/AkilaUD/Apparel-Dotz.git
cd Apparel-Dotz
```

### 2. Configure Database Connection

Update the connection string in `appsettings.json`:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=ApperaldotzDb;Trusted_Connection=true;TrustServerCertificate=true;MultipleActiveResultSets=true;"
  }
}
```

### 3. Setup Database

**Option A: Automatic (Recommended)**

The application will automatically create the database on first run:

```bash
dotnet run
```

**Option B: Manual Setup**

Using PowerShell:
```powershell
cd Database
.\Setup-Database.ps1
```

Or using SQL Server Management Studio:
1. Open `Database/CreateDatabase.sql`
2. Execute the script (F5)

### 4. Run the Application

```bash
dotnet restore
dotnet build
dotnet run
```

### 5. Access the Application

- **Frontend**: https://localhost:7017
- **API Documentation**: https://localhost:7017/swagger
- **API Base URL**: https://localhost:7017/api

## 📁 Project Structure

```
ApperaldotzFrontend/
├── Controllers/              # API Controllers
├── Models/                   # Data Models
├── Data/                     # Database Context
├── Services/                 # Business Logic
├── Components/               # Blazor Components
├── Database/                 # SQL Scripts & Documentation
└── wwwroot/                  # Static Files
```

## 🔌 API Endpoints

### Products
- `GET /api/products` - Get all active products
- `GET /api/products/{id}` - Get product by ID
- `POST /api/products` - Create new product
- `PUT /api/products/{id}` - Update product
- `DELETE /api/products/{id}` - Delete product

### Collections
- `GET /api/collections` - Get all collections
- `POST /api/collections` - Create collection

### Contact, Jobs, Talent
- Full CRUD operations available
- See Swagger documentation for details

## 🗄️ Database Schema

### Tables

| Table | Description | Records (Seed Data) |
|-------|-------------|---------------------|
| Collections | Product collections/categories | 4 |
| Products | Individual products | 14 |
| ContactMessages | Customer inquiries | 3 |
| JobPostings | Job opportunities | 4 |
| TalentApplications | Artist/designer applications | 2 |

## 🧪 Testing

### Using Swagger UI
1. Run the application
2. Navigate to https://localhost:7017/swagger
3. Test any endpoint interactively

## 📦 Deployment

### Production Deployment

1. Update connection string in `appsettings.json` for production database
2. Run database scripts on production SQL Server
3. Publish: `dotnet publish -c Release -r win-x64 --self-contained`
4. Deploy to web server

### Hosting Configuration

- **Site**: apperalditz.runasp.net
- **Method**: Web Deploy (MSDeploy)
- **Platform**: win-x86

## 📚 Documentation

Detailed documentation available in the `Database/` folder:

- **COMPLETE_SETUP.md** - Full project overview and setup guide
- **QUICK_START.md** - Fast reference for getting started
- **SQLSERVER_SETUP.md** - Detailed SQL Server configuration
- **BACKEND_README.md** - Backend API documentation

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## 👥 Authors

- **Akila UD** - [GitHub](https://github.com/AkilaUD)

## Project Overview
This is a premium, minimalistic fashion website built with Blazor Server. The design follows modern web design principles with clean layouts, elegant typography, and sophisticated color schemes.

## Design Features
- **Modern & Minimalistic**: Clean layouts with balanced whitespace
- **Premium Aesthetic**: Sophisticated color scheme and typography
- **Responsive Design**: Optimized for desktop and mobile devices
- **Consistent UI**: Unified navigation, buttons, and component styles

## Pages Included
1. **Home Page** (`/`) - Hero section, featured collections, and features
2. **About Us** (`/about`) - Company story, values, team, and mission
3. **Collections** (`/collections`) - Featured collections and style guide
4. **Products** (`/products`) - Product catalog with filters
5. **Services** (`/services`) - Comprehensive service offerings and testimonials
6. **Contact** (`/contact`) - Contact form, information, and FAQ

## Required Images
To complete the visual design, add the following images to the `wwwroot/images/` directory:

### Home Page Images
- `hero-fashion.jpg` (1200x500) - Main hero image
- `collection-women.jpg` (400x300) - Women's collection
- `collection-men.jpg` (400x300) - Men's collection
- `collection-accessories.jpg` (400x300) - Accessories collection

### About Page Images
- `about-story.jpg` (600x400) - Our story section
- `team-sarah.jpg` (200x200) - Team member photo
- `team-michael.jpg` (200x200) - Team member photo
- `team-emma.jpg` (200x200) - Team member photo

### Collections Page Images
- `collection-spring-2024.jpg` (800x500) - Featured collection
- `womens-collection.jpg` (600x400) - Women's collection
- `mens-collection.jpg` (600x400) - Men's collection
- `accessories-collection.jpg` (400x300) - Accessories
- `footwear-collection.jpg` (400x300) - Footwear
- `seasonal-collection.jpg` (300x300) - Seasonal items
- `formal-collection.jpg` (300x300) - Formal wear
- `style-guide.jpg` (600x400) - Style guide section

### Products Page Images
- `product-dress-1.jpg` (300x300) - Product image
- `product-blazer.jpg` (300x300) - Product image
- `product-casual-shirt.jpg` (300x300) - Product image
- `product-leather-bag.jpg` (300x300) - Product image
- `product-trousers.jpg` (300x300) - Product image
- `product-jewelry.jpg` (300x300) - Product image

### Services Page Images
- `service-personal-styling.jpg` (600x400) - Personal styling service
- `service-custom-tailoring.jpg` (600x400) - Custom tailoring service
- `service-vip-shopping.jpg` (600x400) - VIP shopping experience
- `client-jennifer.jpg` (100x100) - Client testimonial photo
- `client-david.jpg` (100x100) - Client testimonial photo
- `client-sophia.jpg` (100x100) - Client testimonial photo

## Color Scheme
- **Primary**: `#1a1a1a` (Dark charcoal)
- **Secondary**: `#666` (Medium gray)
- **Light Gray**: `#f8f9fa`
- **Background**: `#ffffff` (White)
- **Accent**: Linear gradients for premium feel

## Typography
- **Font Family**: Inter, Segoe UI, Tahoma, Geneva, Verdana, sans-serif
- **Headings**: 600-700 font weight
- **Body Text**: 400 font weight
- **Line Height**: 1.6 for optimal readability

## Running the Application
1. Ensure you have .NET 8 SDK installed
2. Navigate to the project directory
3. Run `dotnet run` to start the application
4. Open your browser to the displayed URL (typically https://localhost:5001)

## Customization
- **Colors**: Update the CSS custom properties in `app.css`
- **Images**: Replace placeholder images with high-quality brand images
- **Content**: Update text content in the Razor pages
- **Layout**: Modify the grid layouts in CSS for different arrangements

## Notes
- All images should be high-quality (minimum 1080p for hero images)
- Maintain consistent aspect ratios for better visual harmony
- Consider using WebP format for better performance
- Optimize images for web to ensure fast loading times

## Browser Support
- Modern browsers (Chrome, Firefox, Safari, Edge)
- Responsive design works on tablets and mobile devices
- CSS Grid and Flexbox used for layouts
