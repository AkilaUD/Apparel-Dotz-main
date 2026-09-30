using ApparelDotz.Api.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace ApparelDotz.Api.Data;
public class AppDbContext(DbContextOptions<AppDbContext> options) : IdentityDbContext<AppUser>(options)
{
    public DbSet<Product> Products => Set<Product>();
    public DbSet<Collection> Collections => Set<Collection>();
    public DbSet<JobPosting> JobPostings => Set<JobPosting>();
    public DbSet<ContactMessage> ContactMessages => Set<ContactMessage>();
    public DbSet<TalentApplication> TalentApplications => Set<TalentApplication>();
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();
    protected override void OnModelCreating(ModelBuilder b) { base.OnModelCreating(b); b.Entity<Product>().Property(x => x.Price).HasColumnType("decimal(18,2)"); b.Entity<Product>().HasOne(x => x.Collection).WithMany(x => x.Products).HasForeignKey(x => x.CollectionId).OnDelete(DeleteBehavior.Restrict); b.Entity<RefreshToken>().HasIndex(x => x.Token).IsUnique(); }
}
