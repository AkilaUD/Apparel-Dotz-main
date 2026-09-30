-- =============================================
-- Apperaldotz Database Creation Script
-- MS SQL Server 2022
-- =============================================

USE master;
GO

-- Drop database if exists
IF EXISTS (SELECT name FROM sys.databases WHERE name = 'ApperaldotzDb')
BEGIN
    ALTER DATABASE ApperaldotzDb SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE ApperaldotzDb;
END
GO

-- Create database
CREATE DATABASE ApperaldotzDb
ON PRIMARY 
(
    NAME = N'ApperaldotzDb_Data',
    FILENAME = N'C:\Program Files\Microsoft SQL Server\MSSQL16.MSSQLSERVER\MSSQL\DATA\ApperaldotzDb.mdf',
    SIZE = 100MB,
    MAXSIZE = UNLIMITED,
    FILEGROWTH = 10MB
)
LOG ON 
(
    NAME = N'ApperaldotzDb_Log',
    FILENAME = N'C:\Program Files\Microsoft SQL Server\MSSQL16.MSSQLSERVER\MSSQL\DATA\ApperaldotzDb_log.ldf',
    SIZE = 50MB,
    MAXSIZE = 2GB,
    FILEGROWTH = 10MB
);
GO

USE ApperaldotzDb;
GO

-- =============================================
-- Create Tables
-- =============================================

-- Collections Table
CREATE TABLE Collections (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Name NVARCHAR(200) NOT NULL,
    Description NVARCHAR(MAX) NULL,
    ImageUrl NVARCHAR(500) NULL,
    IsActive BIT NOT NULL DEFAULT 1,
    CreatedAt DATETIME2(7) NOT NULL DEFAULT GETUTCDATE(),
    UpdatedAt DATETIME2(7) NULL,
    CONSTRAINT CK_Collections_Name CHECK (LEN(Name) > 0)
);
GO

-- Products Table
CREATE TABLE Products (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Name NVARCHAR(200) NOT NULL,
    Description NVARCHAR(MAX) NULL,
    Price DECIMAL(18,2) NOT NULL,
    ImageUrl NVARCHAR(500) NULL,
    Category NVARCHAR(100) NULL,
    CollectionId INT NOT NULL,
    IsActive BIT NOT NULL DEFAULT 1,
    CreatedAt DATETIME2(7) NOT NULL DEFAULT GETUTCDATE(),
    UpdatedAt DATETIME2(7) NULL,
    CONSTRAINT FK_Products_Collections FOREIGN KEY (CollectionId) 
        REFERENCES Collections(Id) ON DELETE CASCADE,
    CONSTRAINT CK_Products_Name CHECK (LEN(Name) > 0),
    CONSTRAINT CK_Products_Price CHECK (Price >= 0)
);
GO

-- ContactMessages Table
CREATE TABLE ContactMessages (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Name NVARCHAR(100) NOT NULL,
    Email NVARCHAR(100) NOT NULL,
    Phone NVARCHAR(20) NULL,
    Subject NVARCHAR(200) NULL,
    Message NVARCHAR(MAX) NOT NULL,
    IsRead BIT NOT NULL DEFAULT 0,
    CreatedAt DATETIME2(7) NOT NULL DEFAULT GETUTCDATE(),
    ReadAt DATETIME2(7) NULL,
    CONSTRAINT CK_ContactMessages_Name CHECK (LEN(Name) > 0),
    CONSTRAINT CK_ContactMessages_Email CHECK (Email LIKE '%@%.%')
);
GO

-- JobPostings Table
CREATE TABLE JobPostings (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Title NVARCHAR(200) NOT NULL,
    Description NVARCHAR(MAX) NOT NULL,
    Location NVARCHAR(200) NULL,
    JobType NVARCHAR(50) NULL,
    Requirements NVARCHAR(MAX) NULL,
    IsActive BIT NOT NULL DEFAULT 1,
    CreatedAt DATETIME2(7) NOT NULL DEFAULT GETUTCDATE(),
    ClosingDate DATETIME2(7) NULL,
    UpdatedAt DATETIME2(7) NULL,
    CONSTRAINT CK_JobPostings_Title CHECK (LEN(Title) > 0)
);
GO

-- TalentApplications Table
CREATE TABLE TalentApplications (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Name NVARCHAR(100) NOT NULL,
    Email NVARCHAR(100) NOT NULL,
    Phone NVARCHAR(20) NULL,
    Portfolio NVARCHAR(500) NULL,
    Skills NVARCHAR(MAX) NULL,
    Experience NVARCHAR(MAX) NULL,
    ResumeUrl NVARCHAR(500) NULL,
    IsReviewed BIT NOT NULL DEFAULT 0,
    CreatedAt DATETIME2(7) NOT NULL DEFAULT GETUTCDATE(),
    ReviewedAt DATETIME2(7) NULL,
    Notes NVARCHAR(MAX) NULL,
    CONSTRAINT CK_TalentApplications_Name CHECK (LEN(Name) > 0),
    CONSTRAINT CK_TalentApplications_Email CHECK (Email LIKE '%@%.%')
);
GO

-- =============================================
-- Create Indexes for Performance
-- =============================================

-- Collections Indexes
CREATE NONCLUSTERED INDEX IX_Collections_IsActive ON Collections(IsActive) INCLUDE (Name, CreatedAt);
CREATE NONCLUSTERED INDEX IX_Collections_CreatedAt ON Collections(CreatedAt DESC);
GO

-- Products Indexes
CREATE NONCLUSTERED INDEX IX_Products_CollectionId ON Products(CollectionId) INCLUDE (Name, Price, IsActive);
CREATE NONCLUSTERED INDEX IX_Products_IsActive ON Products(IsActive) INCLUDE (Name, Price, Category);
CREATE NONCLUSTERED INDEX IX_Products_Category ON Products(Category) WHERE IsActive = 1;
CREATE NONCLUSTERED INDEX IX_Products_CreatedAt ON Products(CreatedAt DESC);
GO

-- ContactMessages Indexes
CREATE NONCLUSTERED INDEX IX_ContactMessages_IsRead ON ContactMessages(IsRead) INCLUDE (CreatedAt, Name, Email);
CREATE NONCLUSTERED INDEX IX_ContactMessages_CreatedAt ON ContactMessages(CreatedAt DESC);
GO

-- JobPostings Indexes
CREATE NONCLUSTERED INDEX IX_JobPostings_IsActive ON JobPostings(IsActive) INCLUDE (Title, CreatedAt);
CREATE NONCLUSTERED INDEX IX_JobPostings_ClosingDate ON JobPostings(ClosingDate) WHERE IsActive = 1;
GO

-- TalentApplications Indexes
CREATE NONCLUSTERED INDEX IX_TalentApplications_IsReviewed ON TalentApplications(IsReviewed) INCLUDE (CreatedAt, Name, Email);
CREATE NONCLUSTERED INDEX IX_TalentApplications_CreatedAt ON TalentApplications(CreatedAt DESC);
GO

-- =============================================
-- Insert Seed Data
-- =============================================

-- Collections
SET IDENTITY_INSERT Collections ON;
GO

INSERT INTO Collections (Id, Name, Description, ImageUrl, IsActive, CreatedAt) VALUES
(1, 'Summer Collection 2025', 'Fresh and vibrant summer styles featuring light fabrics and bright colors perfect for the warm season.', '/images/collections/summer-2025.jpg', 1, GETUTCDATE()),
(2, 'Winter Collection 2024', 'Cozy and warm winter wear with premium materials to keep you comfortable during cold weather.', '/images/collections/winter-2024.jpg', 1, GETUTCDATE()),
(3, 'Spring Essentials', 'Transitional pieces perfect for the changing spring weather with versatile styles.', '/images/collections/spring-essentials.jpg', 1, GETUTCDATE()),
(4, 'Urban Street Style', 'Contemporary urban fashion with bold designs and modern aesthetics.', '/images/collections/urban-street.jpg', 1, GETUTCDATE());

SET IDENTITY_INSERT Collections OFF;
GO

-- Products
SET IDENTITY_INSERT Products ON;
GO

INSERT INTO Products (Id, Name, Description, Price, ImageUrl, Category, CollectionId, IsActive, CreatedAt) VALUES
-- Summer Collection Products
(1, 'Classic Cotton T-Shirt', 'Comfortable 100% cotton t-shirt in various colors. Breathable fabric perfect for everyday wear.', 29.99, '/images/products/classic-tshirt.jpg', 'Tops', 1, 1, GETUTCDATE()),
(2, 'Premium Denim Jeans', 'Stylish slim-fit denim jeans with premium stretch fabric. Available in multiple washes.', 79.99, '/images/products/denim-jeans.jpg', 'Bottoms', 1, 1, GETUTCDATE()),
(3, 'Summer Linen Shirt', 'Lightweight linen shirt perfect for hot summer days. Wrinkle-resistant and breathable.', 59.99, '/images/products/linen-shirt.jpg', 'Tops', 1, 1, GETUTCDATE()),
(4, 'Beach Shorts', 'Quick-dry beach shorts with elastic waistband. Perfect for summer activities.', 39.99, '/images/products/beach-shorts.jpg', 'Bottoms', 1, 1, GETUTCDATE()),

-- Winter Collection Products
(5, 'Wool Winter Jacket', 'Warm wool-blend winter jacket with premium insulation. Water-resistant outer shell.', 149.99, '/images/products/winter-jacket.jpg', 'Outerwear', 2, 1, GETUTCDATE()),
(6, 'Cashmere Sweater', 'Luxurious 100% cashmere sweater. Ultra-soft and warm for cold winter days.', 129.99, '/images/products/cashmere-sweater.jpg', 'Tops', 2, 1, GETUTCDATE()),
(7, 'Thermal Leggings', 'High-performance thermal leggings with moisture-wicking technology.', 49.99, '/images/products/thermal-leggings.jpg', 'Bottoms', 2, 1, GETUTCDATE()),
(8, 'Knit Scarf', 'Handcrafted knit scarf in multiple colors. Soft and cozy winter accessory.', 34.99, '/images/products/knit-scarf.jpg', 'Accessories', 2, 1, GETUTCDATE()),

-- Spring Essentials Products
(9, 'Light Windbreaker', 'Water-resistant windbreaker jacket perfect for spring weather. Packable design.', 69.99, '/images/products/windbreaker.jpg', 'Outerwear', 3, 1, GETUTCDATE()),
(10, 'Cotton Hoodie', 'Comfortable cotton-blend hoodie with kangaroo pocket. Perfect for layering.', 54.99, '/images/products/cotton-hoodie.jpg', 'Tops', 3, 1, GETUTCDATE()),

-- Urban Street Style Products
(11, 'Graphic Print Tee', 'Bold graphic print t-shirt with contemporary design. Premium quality print.', 39.99, '/images/products/graphic-tee.jpg', 'Tops', 4, 1, GETUTCDATE()),
(12, 'Cargo Pants', 'Modern cargo pants with multiple pockets. Tapered fit for urban style.', 89.99, '/images/products/cargo-pants.jpg', 'Bottoms', 4, 1, GETUTCDATE()),
(13, 'Bomber Jacket', 'Classic bomber jacket with modern twist. Premium nylon fabric.', 119.99, '/images/products/bomber-jacket.jpg', 'Outerwear', 4, 1, GETUTCDATE()),
(14, 'Sneaker Collection', 'Limited edition sneakers with unique colorways. Comfortable and stylish.', 99.99, '/images/products/sneakers.jpg', 'Footwear', 4, 1, GETUTCDATE());

SET IDENTITY_INSERT Products OFF;
GO

-- Job Postings
SET IDENTITY_INSERT JobPostings ON;
GO

INSERT INTO JobPostings (Id, Title, Description, Location, JobType, Requirements, IsActive, CreatedAt, ClosingDate) VALUES
(1, 'Fashion Designer', 'We are looking for a creative fashion designer to join our design team. You will be responsible for creating new clothing designs and managing the production process.', 'New York, NY', 'Full-time', 'Bachelor degree in Fashion Design, 3+ years experience, Proficient in Adobe Creative Suite, Strong portfolio', 1, GETUTCDATE(), DATEADD(MONTH, 2, GETUTCDATE())),
(2, 'Social Media Manager', 'Seeking an experienced social media manager to grow our brand presence across all platforms.', 'Remote', 'Full-time', 'Bachelor degree in Marketing or related field, 2+ years social media experience, Content creation skills, Analytics knowledge', 1, GETUTCDATE(), DATEADD(MONTH, 1, GETUTCDATE())),
(3, 'E-commerce Specialist', 'Join our team to optimize our online store and improve customer experience.', 'Los Angeles, CA', 'Full-time', 'Experience with Shopify/e-commerce platforms, SEO knowledge, Data analysis skills, Customer service oriented', 1, GETUTCDATE(), DATEADD(MONTH, 2, GETUTCDATE())),
(4, 'Photography Intern', 'Internship opportunity for aspiring fashion photographers. Learn product photography and styling.', 'New York, NY', 'Internship', 'Photography background, Portfolio required, Willingness to learn, Flexible schedule', 1, GETUTCDATE(), DATEADD(WEEK, 3, GETUTCDATE()));

SET IDENTITY_INSERT JobPostings OFF;
GO

-- Sample Contact Messages (for demo)
INSERT INTO ContactMessages (Name, Email, Phone, Subject, Message, IsRead, CreatedAt) VALUES
('John Smith', 'john.smith@example.com', '+1-555-0101', 'Product Inquiry', 'Hi, I would like to know more about your summer collection and available sizes.', 0, GETUTCDATE()),
('Sarah Johnson', 'sarah.j@example.com', '+1-555-0102', 'Wholesale Partnership', 'We are interested in a wholesale partnership for our retail stores. Please contact us.', 1, DATEADD(DAY, -1, GETUTCDATE())),
('Mike Brown', 'mike.brown@example.com', '+1-555-0103', 'Quality Issue', 'I received my order but there seems to be a quality issue with one of the items.', 1, DATEADD(DAY, -2, GETUTCDATE()));
GO

-- Sample Talent Applications
INSERT INTO TalentApplications (Name, Email, Phone, Portfolio, Skills, Experience, ResumeUrl, IsReviewed, CreatedAt) VALUES
('Emma Wilson', 'emma.wilson@example.com', '+1-555-0201', 'https://emmawilson.portfolio.com', 'Fashion Design, Sketching, Pattern Making, Textile Knowledge', '5 years experience in fashion design, worked with major brands', '/resumes/emma-wilson.pdf', 0, GETUTCDATE()),
('Alex Turner', 'alex.turner@example.com', '+1-555-0202', 'https://alexturner.com', 'Photography, Styling, Adobe Photoshop, Lightroom', 'Professional photographer for 3 years, specializing in fashion photography', '/resumes/alex-turner.pdf', 1, DATEADD(DAY, -3, GETUTCDATE()));
GO

-- =============================================
-- Create Views for Common Queries
-- =============================================

-- View: Active Products with Collection Info
CREATE VIEW vw_ActiveProducts AS
SELECT 
    p.Id,
    p.Name AS ProductName,
    p.Description AS ProductDescription,
    p.Price,
    p.ImageUrl AS ProductImageUrl,
    p.Category,
    p.CreatedAt AS ProductCreatedAt,
    c.Id AS CollectionId,
    c.Name AS CollectionName,
    c.Description AS CollectionDescription,
    c.ImageUrl AS CollectionImageUrl
FROM Products p
INNER JOIN Collections c ON p.CollectionId = c.Id
WHERE p.IsActive = 1 AND c.IsActive = 1;
GO

-- View: Product Statistics by Collection
CREATE VIEW vw_CollectionStats AS
SELECT 
    c.Id AS CollectionId,
    c.Name AS CollectionName,
    COUNT(p.Id) AS TotalProducts,
    COUNT(CASE WHEN p.IsActive = 1 THEN 1 END) AS ActiveProducts,
    AVG(CASE WHEN p.IsActive = 1 THEN p.Price END) AS AveragePrice,
    MIN(CASE WHEN p.IsActive = 1 THEN p.Price END) AS MinPrice,
    MAX(CASE WHEN p.IsActive = 1 THEN p.Price END) AS MaxPrice
FROM Collections c
LEFT JOIN Products p ON c.Id = p.CollectionId
WHERE c.IsActive = 1
GROUP BY c.Id, c.Name;
GO

-- View: Unread Messages
CREATE VIEW vw_UnreadMessages AS
SELECT 
    Id,
    Name,
    Email,
    Phone,
    Subject,
    Message,
    CreatedAt
FROM ContactMessages
WHERE IsRead = 0;
GO

-- View: Active Job Postings
CREATE VIEW vw_ActiveJobs AS
SELECT 
    Id,
    Title,
    Description,
    Location,
    JobType,
    Requirements,
    CreatedAt,
    ClosingDate,
    DATEDIFF(DAY, GETUTCDATE(), ClosingDate) AS DaysRemaining
FROM JobPostings
WHERE IsActive = 1 
    AND (ClosingDate IS NULL OR ClosingDate > GETUTCDATE());
GO

PRINT 'Database created successfully!';
PRINT 'Collections: ' + CAST((SELECT COUNT(*) FROM Collections) AS VARCHAR);
PRINT 'Products: ' + CAST((SELECT COUNT(*) FROM Products) AS VARCHAR);
PRINT 'Job Postings: ' + CAST((SELECT COUNT(*) FROM JobPostings) AS VARCHAR);
GO
