# =============================================
# Apperaldotz Database Setup Script
# PowerShell automation for SQL Server 2022
# =============================================

param(
    [string]$ServerInstance = "localhost",
    [string]$DatabaseName = "ApperaldotzDb",
    [switch]$Force
)

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  Apperaldotz Database Setup for SQL Server" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Function to check if SQL Server is accessible
function Test-SqlServerConnection {
    param([string]$Server)
    
    Write-Host "Checking SQL Server connection..." -ForegroundColor Yellow
    try {
        $query = "SELECT @@VERSION AS Version, SERVERPROPERTY('ProductVersion') AS ProductVersion"
        $result = Invoke-Sqlcmd -ServerInstance $Server -Query $query -ErrorAction Stop
        
        Write-Host "✓ SQL Server connected successfully!" -ForegroundColor Green
        Write-Host "  Version: $($result.Version.Split([Environment]::NewLine)[0])" -ForegroundColor Gray
        return $true
    }
    catch {
        Write-Host "✗ Failed to connect to SQL Server" -ForegroundColor Red
        Write-Host "  Error: $($_.Exception.Message)" -ForegroundColor Red
        return $false
    }
}

# Function to check if database exists
function Test-DatabaseExists {
    param([string]$Server, [string]$Database)
    
    try {
        $query = "SELECT COUNT(*) AS DbExists FROM sys.databases WHERE name = '$Database'"
        $result = Invoke-Sqlcmd -ServerInstance $Server -Query $query -ErrorAction Stop
        return ($result.DbExists -gt 0)
    }
    catch {
        return $false
    }
}

# Function to execute SQL script file
function Invoke-SqlScriptFile {
    param([string]$Server, [string]$ScriptPath, [string]$Database = "master")
    
    Write-Host "Executing script: $([System.IO.Path]::GetFileName($ScriptPath))" -ForegroundColor Yellow
    try {
        if ($Database -eq "master") {
            Invoke-Sqlcmd -ServerInstance $Server -InputFile $ScriptPath -ErrorAction Stop -Verbose
        } else {
            Invoke-Sqlcmd -ServerInstance $Server -Database $Database -InputFile $ScriptPath -ErrorAction Stop -Verbose
        }
        Write-Host "✓ Script executed successfully!" -ForegroundColor Green
        return $true
    }
    catch {
        Write-Host "✗ Script execution failed" -ForegroundColor Red
        Write-Host "  Error: $($_.Exception.Message)" -ForegroundColor Red
        return $false
    }
}

# Main execution
Write-Host "Configuration:" -ForegroundColor Cyan
Write-Host "  Server Instance: $ServerInstance" -ForegroundColor Gray
Write-Host "  Database Name: $DatabaseName" -ForegroundColor Gray
Write-Host ""

# Step 1: Test SQL Server connection
if (-not (Test-SqlServerConnection -Server $ServerInstance)) {
    Write-Host ""
    Write-Host "Please ensure:" -ForegroundColor Yellow
    Write-Host "  1. SQL Server 2022 is installed and running" -ForegroundColor Gray
    Write-Host "  2. SQL Server service (MSSQLSERVER) is started" -ForegroundColor Gray
    Write-Host "  3. You have permission to connect to SQL Server" -ForegroundColor Gray
    Write-Host ""
    Write-Host "To start SQL Server service, run:" -ForegroundColor Yellow
    Write-Host "  Start-Service -Name MSSQLSERVER" -ForegroundColor Cyan
    exit 1
}

Write-Host ""

# Step 2: Check if database already exists
$dbExists = Test-DatabaseExists -Server $ServerInstance -Database $DatabaseName

if ($dbExists) {
    if ($Force) {
        Write-Host "⚠ Database '$DatabaseName' already exists. Force flag is set." -ForegroundColor Yellow
        Write-Host "  Database will be dropped and recreated." -ForegroundColor Yellow
    } else {
        Write-Host "⚠ Database '$DatabaseName' already exists!" -ForegroundColor Yellow
        $response = Read-Host "Do you want to drop and recreate it? (yes/no)"
        if ($response -ne "yes") {
            Write-Host "Setup cancelled." -ForegroundColor Red
            exit 0
        }
    }
}

Write-Host ""

# Step 3: Execute CreateDatabase.sql
$scriptPath = Join-Path $PSScriptRoot "CreateDatabase.sql"
if (-not (Test-Path $scriptPath)) {
    Write-Host "✗ Script not found: $scriptPath" -ForegroundColor Red
    exit 1
}

Write-Host "Creating database and tables..." -ForegroundColor Cyan
if (-not (Invoke-SqlScriptFile -Server $ServerInstance -ScriptPath $scriptPath -Database "master")) {
    exit 1
}

Write-Host ""

# Step 4: Execute StoredProcedures.sql
$spScriptPath = Join-Path $PSScriptRoot "StoredProcedures.sql"
if (Test-Path $spScriptPath) {
    Write-Host "Creating stored procedures..." -ForegroundColor Cyan
    if (-not (Invoke-SqlScriptFile -Server $ServerInstance -ScriptPath $spScriptPath -Database $DatabaseName)) {
        Write-Host "⚠ Warning: Stored procedures creation had errors" -ForegroundColor Yellow
    }
} else {
    Write-Host "⚠ StoredProcedures.sql not found, skipping..." -ForegroundColor Yellow
}

Write-Host ""

# Step 5: Verify database creation
Write-Host "Verifying database setup..." -ForegroundColor Cyan
try {
    $query = @"
    USE $DatabaseName;
    SELECT 
        'Collections' AS TableName, COUNT(*) AS RecordCount FROM Collections
    UNION ALL
    SELECT 'Products', COUNT(*) FROM Products
    UNION ALL
    SELECT 'ContactMessages', COUNT(*) FROM ContactMessages
    UNION ALL
    SELECT 'JobPostings', COUNT(*) FROM JobPostings
    UNION ALL
    SELECT 'TalentApplications', COUNT(*) FROM TalentApplications
    ORDER BY TableName;
"@
    
    $results = Invoke-Sqlcmd -ServerInstance $ServerInstance -Query $query
    
    Write-Host ""
    Write-Host "Database Statistics:" -ForegroundColor Green
    foreach ($row in $results) {
        Write-Host "  $($row.TableName.PadRight(20)): $($row.RecordCount) records" -ForegroundColor Gray
    }
}
catch {
    Write-Host "✗ Verification failed" -ForegroundColor Red
    Write-Host "  Error: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  Database Setup Complete!" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "  1. Update connection string in appsettings.json (if needed)" -ForegroundColor Gray
Write-Host "  2. Run: dotnet build" -ForegroundColor Gray
Write-Host "  3. Run: dotnet run" -ForegroundColor Gray
Write-Host "  4. Open: https://localhost:7017/swagger" -ForegroundColor Gray
Write-Host ""
Write-Host "Connection String:" -ForegroundColor Cyan
Write-Host "  Server=$ServerInstance;Database=$DatabaseName;Trusted_Connection=true;TrustServerCertificate=true;" -ForegroundColor Gray
Write-Host ""
