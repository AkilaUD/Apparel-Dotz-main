-- =============================================
-- Stored Procedures for Apperaldotz Application
-- MS SQL Server 2022
-- =============================================

USE ApperaldotzDb;
GO

-- =============================================
-- Products Stored Procedures
-- =============================================

-- Get Products by Collection with Pagination
CREATE OR ALTER PROCEDURE sp_GetProductsByCollection
    @CollectionId INT,
    @PageNumber INT = 1,
    @PageSize INT = 10,
    @IncludeInactive BIT = 0
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        p.Id,
        p.Name,
        p.Description,
        p.Price,
        p.ImageUrl,
        p.Category,
        p.CollectionId,
        p.IsActive,
        p.CreatedAt,
        c.Name AS CollectionName
    FROM Products p
    INNER JOIN Collections c ON p.CollectionId = c.Id
    WHERE p.CollectionId = @CollectionId
        AND (@IncludeInactive = 1 OR p.IsActive = 1)
    ORDER BY p.CreatedAt DESC
    OFFSET (@PageNumber - 1) * @PageSize ROWS
    FETCH NEXT @PageSize ROWS ONLY;
    
    -- Return total count
    SELECT COUNT(*) AS TotalCount
    FROM Products
    WHERE CollectionId = @CollectionId
        AND (@IncludeInactive = 1 OR IsActive = 1);
END;
GO

-- Search Products
CREATE OR ALTER PROCEDURE sp_SearchProducts
    @SearchTerm NVARCHAR(200),
    @Category NVARCHAR(100) = NULL,
    @MinPrice DECIMAL(18,2) = NULL,
    @MaxPrice DECIMAL(18,2) = NULL,
    @PageNumber INT = 1,
    @PageSize INT = 20
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        p.Id,
        p.Name,
        p.Description,
        p.Price,
        p.ImageUrl,
        p.Category,
        p.CollectionId,
        c.Name AS CollectionName,
        p.CreatedAt
    FROM Products p
    INNER JOIN Collections c ON p.CollectionId = c.Id
    WHERE p.IsActive = 1
        AND c.IsActive = 1
        AND (
            @SearchTerm IS NULL 
            OR p.Name LIKE '%' + @SearchTerm + '%'
            OR p.Description LIKE '%' + @SearchTerm + '%'
            OR c.Name LIKE '%' + @SearchTerm + '%'
        )
        AND (@Category IS NULL OR p.Category = @Category)
        AND (@MinPrice IS NULL OR p.Price >= @MinPrice)
        AND (@MaxPrice IS NULL OR p.Price <= @MaxPrice)
    ORDER BY p.CreatedAt DESC
    OFFSET (@PageNumber - 1) * @PageSize ROWS
    FETCH NEXT @PageSize ROWS ONLY;
    
    -- Return total count
    SELECT COUNT(*) AS TotalCount
    FROM Products p
    INNER JOIN Collections c ON p.CollectionId = c.Id
    WHERE p.IsActive = 1
        AND c.IsActive = 1
        AND (
            @SearchTerm IS NULL 
            OR p.Name LIKE '%' + @SearchTerm + '%'
            OR p.Description LIKE '%' + @SearchTerm + '%'
            OR c.Name LIKE '%' + @SearchTerm + '%'
        )
        AND (@Category IS NULL OR p.Category = @Category)
        AND (@MinPrice IS NULL OR p.Price >= @MinPrice)
        AND (@MaxPrice IS NULL OR p.Price <= @MaxPrice);
END;
GO

-- Get Featured Products (Latest or Most Popular)
CREATE OR ALTER PROCEDURE sp_GetFeaturedProducts
    @Count INT = 10
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT TOP (@Count)
        p.Id,
        p.Name,
        p.Description,
        p.Price,
        p.ImageUrl,
        p.Category,
        p.CollectionId,
        c.Name AS CollectionName,
        p.CreatedAt
    FROM Products p
    INNER JOIN Collections c ON p.CollectionId = c.Id
    WHERE p.IsActive = 1 AND c.IsActive = 1
    ORDER BY p.CreatedAt DESC;
END;
GO

-- =============================================
-- Collections Stored Procedures
-- =============================================

-- Get Collection with Products
CREATE OR ALTER PROCEDURE sp_GetCollectionWithProducts
    @CollectionId INT
AS
BEGIN
    SET NOCOUNT ON;
    
    -- Get Collection Info
    SELECT 
        Id,
        Name,
        Description,
        ImageUrl,
        IsActive,
        CreatedAt
    FROM Collections
    WHERE Id = @CollectionId;
    
    -- Get Products in Collection
    SELECT 
        Id,
        Name,
        Description,
        Price,
        ImageUrl,
        Category,
        IsActive,
        CreatedAt
    FROM Products
    WHERE CollectionId = @CollectionId
        AND IsActive = 1
    ORDER BY CreatedAt DESC;
END;
GO

-- =============================================
-- Contact Messages Stored Procedures
-- =============================================

-- Get Recent Messages
CREATE OR ALTER PROCEDURE sp_GetRecentMessages
    @Count INT = 50,
    @UnreadOnly BIT = 0
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT TOP (@Count)
        Id,
        Name,
        Email,
        Phone,
        Subject,
        Message,
        IsRead,
        CreatedAt,
        ReadAt
    FROM ContactMessages
    WHERE @UnreadOnly = 0 OR IsRead = 0
    ORDER BY CreatedAt DESC;
END;
GO

-- Mark Message as Read
CREATE OR ALTER PROCEDURE sp_MarkMessageAsRead
    @MessageId INT
AS
BEGIN
    SET NOCOUNT ON;
    
    UPDATE ContactMessages
    SET IsRead = 1,
        ReadAt = GETUTCDATE()
    WHERE Id = @MessageId;
    
    SELECT @@ROWCOUNT AS RowsAffected;
END;
GO

-- =============================================
-- Jobs Stored Procedures
-- =============================================

-- Get Active Job Postings
CREATE OR ALTER PROCEDURE sp_GetActiveJobs
AS
BEGIN
    SET NOCOUNT ON;
    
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
        AND (ClosingDate IS NULL OR ClosingDate > GETUTCDATE())
    ORDER BY CreatedAt DESC;
END;
GO

-- =============================================
-- Talent Applications Stored Procedures
-- =============================================

-- Get Applications with Filter
CREATE OR ALTER PROCEDURE sp_GetTalentApplications
    @ReviewedOnly BIT = 0,
    @UnreviewedOnly BIT = 0,
    @PageNumber INT = 1,
    @PageSize INT = 20
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        Id,
        Name,
        Email,
        Phone,
        Portfolio,
        Skills,
        Experience,
        ResumeUrl,
        IsReviewed,
        CreatedAt,
        ReviewedAt,
        Notes
    FROM TalentApplications
    WHERE (@ReviewedOnly = 0 OR IsReviewed = 1)
        AND (@UnreviewedOnly = 0 OR IsReviewed = 0)
    ORDER BY CreatedAt DESC
    OFFSET (@PageNumber - 1) * @PageSize ROWS
    FETCH NEXT @PageSize ROWS ONLY;
    
    -- Return total count
    SELECT COUNT(*) AS TotalCount
    FROM TalentApplications
    WHERE (@ReviewedOnly = 0 OR IsReviewed = 1)
        AND (@UnreviewedOnly = 0 OR IsReviewed = 0);
END;
GO

-- Mark Application as Reviewed
CREATE OR ALTER PROCEDURE sp_MarkApplicationAsReviewed
    @ApplicationId INT,
    @Notes NVARCHAR(MAX) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    UPDATE TalentApplications
    SET IsReviewed = 1,
        ReviewedAt = GETUTCDATE(),
        Notes = COALESCE(@Notes, Notes)
    WHERE Id = @ApplicationId;
    
    SELECT @@ROWCOUNT AS RowsAffected;
END;
GO

-- =============================================
-- Statistics and Dashboard Procedures
-- =============================================

-- Get Dashboard Statistics
CREATE OR ALTER PROCEDURE sp_GetDashboardStats
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        (SELECT COUNT(*) FROM Collections WHERE IsActive = 1) AS TotalCollections,
        (SELECT COUNT(*) FROM Products WHERE IsActive = 1) AS TotalProducts,
        (SELECT COUNT(*) FROM ContactMessages WHERE IsRead = 0) AS UnreadMessages,
        (SELECT COUNT(*) FROM JobPostings WHERE IsActive = 1) AS ActiveJobs,
        (SELECT COUNT(*) FROM TalentApplications WHERE IsReviewed = 0) AS PendingApplications,
        (SELECT AVG(Price) FROM Products WHERE IsActive = 1) AS AverageProductPrice,
        (SELECT COUNT(*) FROM ContactMessages WHERE CreatedAt >= DATEADD(DAY, -7, GETUTCDATE())) AS MessagesThisWeek,
        (SELECT COUNT(*) FROM TalentApplications WHERE CreatedAt >= DATEADD(DAY, -30, GETUTCDATE())) AS ApplicationsThisMonth;
END;
GO

-- Get Product Statistics by Category
CREATE OR ALTER PROCEDURE sp_GetProductStatsByCategory
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        Category,
        COUNT(*) AS ProductCount,
        AVG(Price) AS AveragePrice,
        MIN(Price) AS MinPrice,
        MAX(Price) AS MaxPrice,
        SUM(CASE WHEN IsActive = 1 THEN 1 ELSE 0 END) AS ActiveProducts
    FROM Products
    GROUP BY Category
    ORDER BY ProductCount DESC;
END;
GO

-- =============================================
-- Utility Procedures
-- =============================================

-- Cleanup Old Data
CREATE OR ALTER PROCEDURE sp_CleanupOldData
    @DaysToKeep INT = 365
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @CutoffDate DATETIME2(7) = DATEADD(DAY, -@DaysToKeep, GETUTCDATE());
    DECLARE @DeletedCount INT;
    
    -- Archive or delete old read messages
    DELETE FROM ContactMessages
    WHERE IsRead = 1 
        AND ReadAt < @CutoffDate;
    
    SET @DeletedCount = @@ROWCOUNT;
    
    -- Archive or delete old reviewed applications (older than specified days)
    DELETE FROM TalentApplications
    WHERE IsReviewed = 1 
        AND ReviewedAt < @CutoffDate;
    
    SET @DeletedCount = @DeletedCount + @@ROWCOUNT;
    
    SELECT 
        @DeletedCount AS TotalRecordsDeleted,
        'Cleanup completed successfully' AS Status;
END;
GO

PRINT 'Stored Procedures created successfully!';
GO
