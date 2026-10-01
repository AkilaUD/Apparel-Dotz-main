using ApparelDotz.Api.Data;
using ApparelDotz.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ApparelDotz.Api.Controllers;

/// <summary>
/// Everything a signed-in user can do with their own data. Every query is scoped by the user id
/// taken from the validated token, so one account can never read or mutate another's records.
/// </summary>
[Route("api/account")]
[Authorize]
public sealed class AccountController(AppDbContext db) : ApiControllerBase
{
    // ---------------------------------------------------------------------------------------
    // Saved products
    // ---------------------------------------------------------------------------------------

    /// <summary>Lists the products the caller has saved.</summary>
    [HttpGet("saved-products")]
    [ProducesResponseType(typeof(IReadOnlyList<SavedProductDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> ListSavedProducts(CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        // Opt out of the catalog's soft-delete filter: a saved product the customer liked must stay
        // visible even after the catalog deactivates it. Hard-deleted rows still disappear.
        var saved = await db.SavedProducts
            .IgnoreQueryFilters()
            .Include(x => x.Product)
                .ThenInclude(p => p!.Variants)
            .Where(x => x.UserId == userId && x.Product!.DeletedAt == null)
            .OrderByDescending(x => x.SavedAt)
            .ToListAsync(cancellationToken);

        return Ok(saved.Select(x => x.ToDto()).ToArray());
    }

    /// <summary>Saves a product, or does nothing if it is already saved.</summary>
    [HttpPut("saved-products/{productId:int}")]
    [ProducesResponseType(typeof(SavedProductDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> SaveProduct(int productId, CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        if (!await db.Products.AnyAsync(x => x.Id == productId, cancellationToken))
            return NotFoundProblem("Product not found.");

        var existing = await db.SavedProducts
            .Include(x => x.Product)
            .SingleOrDefaultAsync(x => x.UserId == userId && x.ProductId == productId, cancellationToken);

        if (existing is not null)
            return Ok(existing.ToDto());

        var saved = new SavedProduct { UserId = userId, ProductId = productId };
        db.SavedProducts.Add(saved);
        await db.SaveChangesAsync(cancellationToken);

        return Ok(await ReloadSavedProductAsync(userId, productId, cancellationToken));
    }

    [HttpDelete("saved-products/{productId:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> UnsaveProduct(int productId, CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        await db.SavedProducts
            .Where(x => x.UserId == userId && x.ProductId == productId)
            .ExecuteDeleteAsync(cancellationToken);

        return NoContent();
    }

    // ---------------------------------------------------------------------------------------
    // Saved jobs
    // ---------------------------------------------------------------------------------------

    [HttpGet("saved-jobs")]
    [ProducesResponseType(typeof(IReadOnlyList<SavedJobDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> ListSavedJobs(CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var saved = await db.SavedJobs
            .IgnoreQueryFilters()
            .AsNoTracking()
            .Include(x => x.JobPosting)
            .Where(x => x.UserId == userId)
            .OrderByDescending(x => x.SavedAt)
            .ToListAsync(cancellationToken);

        return Ok(saved.Select(x => x.ToDto()).ToArray());
    }

    [HttpPut("saved-jobs/{jobId:int}")]
    [ProducesResponseType(typeof(SavedJobDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> SaveJob(int jobId, CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        if (!await db.JobPostings.AnyAsync(x => x.Id == jobId, cancellationToken))
            return NotFoundProblem("Job posting not found.");

        var existing = await db.SavedJobs
            .Include(x => x.JobPosting)
            .SingleOrDefaultAsync(x => x.UserId == userId && x.JobPostingId == jobId, cancellationToken);

        if (existing is not null)
            return Ok(existing.ToDto());

        db.SavedJobs.Add(new SavedJob { UserId = userId, JobPostingId = jobId });
        await db.SaveChangesAsync(cancellationToken);

        var savedJob = await db.SavedJobs
            .AsNoTracking()
            .Include(x => x.JobPosting)
            .SingleAsync(x => x.UserId == userId && x.JobPostingId == jobId, cancellationToken);

        return Ok(savedJob.ToDto());
    }

    [HttpDelete("saved-jobs/{jobId:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> UnsaveJob(int jobId, CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        await db.SavedJobs
            .Where(x => x.UserId == userId && x.JobPostingId == jobId)
            .ExecuteDeleteAsync(cancellationToken);

        return NoContent();
    }

    // ---------------------------------------------------------------------------------------
    // Own submissions
    // ---------------------------------------------------------------------------------------

    /// <summary>Job applications the caller has submitted.</summary>
    [HttpGet("applications")]
    [ProducesResponseType(typeof(PagedResult<JobApplicationDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> ListMyApplications([FromQuery] PageQuery query, CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        // JobPosting has a soft-delete filter, so opt out to keep application history readable.
        var applications = db.JobApplications
            .IgnoreQueryFilters()
            .AsNoTracking()
            .Include(x => x.JobPosting)
            .Where(x => x.UserId == userId);

        var total = await applications.CountAsync(cancellationToken);

        var page = await applications
            .OrderByDescending(x => x.AppliedAt)
            .Skip(query.Skip)
            .Take(query.PageSize)
            .ToListAsync(cancellationToken);

        return Ok(PagedResult<JobApplicationDto>.Create(
            page.Select(a => a.ToDto()).ToArray(), query.Page, query.PageSize, total));
    }

    /// <summary>Contact enquiries the caller has sent.</summary>
    [HttpGet("contact-messages")]
    [ProducesResponseType(typeof(PagedResult<ContactMessageDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> ListMyContactMessages([FromQuery] PageQuery query, CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var messages = db.ContactMessages
            .AsNoTracking()
            .Where(x => x.UserId == userId);

        var total = await messages.CountAsync(cancellationToken);

        var page = await messages
            .OrderByDescending(x => x.CreatedAt)
            .Skip(query.Skip)
            .Take(query.PageSize)
            .ToListAsync(cancellationToken);

        return Ok(PagedResult<ContactMessageDto>.Create(
            page.Select(m => m.ToDto()).ToArray(), query.Page, query.PageSize, total));
    }

    /// <summary>Talent applications the caller has submitted.</summary>
    [HttpGet("talent-applications")]
    [ProducesResponseType(typeof(PagedResult<TalentApplicationDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> ListMyTalentApplications([FromQuery] PageQuery query, CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var applications = db.TalentApplications
            .AsNoTracking()
            .Where(x => x.UserId == userId);

        var total = await applications.CountAsync(cancellationToken);

        var page = await applications
            .OrderByDescending(x => x.CreatedAt)
            .Skip(query.Skip)
            .Take(query.PageSize)
            .ToListAsync(cancellationToken);

        return Ok(PagedResult<TalentApplicationDto>.Create(
            page.Select(a => a.ToDto()).ToArray(), query.Page, query.PageSize, total));
    }

    // ---------------------------------------------------------------------------------------
    // Addresses
    // ---------------------------------------------------------------------------------------

    [HttpGet("addresses")]
    [ProducesResponseType(typeof(IReadOnlyList<AddressDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> ListAddresses(CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var addresses = await db.Addresses
            .AsNoTracking()
            .Where(x => x.UserId == userId)
            .OrderByDescending(x => x.IsDefault)
            .ThenByDescending(x => x.CreatedAt)
            .ToListAsync(cancellationToken);

        return Ok(addresses.Select(a => a.ToDto()).ToArray());
    }

    [HttpPost("addresses")]
    [ProducesResponseType(typeof(AddressDto), StatusCodes.Status201Created)]
    public async Task<IActionResult> CreateAddress(CreateAddressDto dto, CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var address = new Address
        {
            UserId = userId,
            Label = dto.Label?.Trim() ?? string.Empty,
            RecipientName = dto.RecipientName.Trim(),
            Line1 = dto.Line1.Trim(),
            Line2 = dto.Line2?.Trim() ?? string.Empty,
            City = dto.City.Trim(),
            PostalCode = dto.PostalCode.Trim(),
            Country = dto.Country.Trim(),
            IsDefault = dto.IsDefault
        };

        if (address.IsDefault)
            await ClearOtherDefaultsAsync(userId, excludeId: null, cancellationToken);

        db.Addresses.Add(address);
        await db.SaveChangesAsync(cancellationToken);

        return Created($"/api/account/addresses/{address.Id}", address.ToDto());
    }

    [HttpPut("addresses/{id:int}")]
    [ProducesResponseType(typeof(AddressDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> UpdateAddress(int id, CreateAddressDto dto, CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var address = await db.Addresses
            .SingleOrDefaultAsync(x => x.Id == id && x.UserId == userId, cancellationToken);

        if (address is null)
            return NotFoundProblem("Address not found.");

        address.Label = dto.Label?.Trim() ?? string.Empty;
        address.RecipientName = dto.RecipientName.Trim();
        address.Line1 = dto.Line1.Trim();
        address.Line2 = dto.Line2?.Trim() ?? string.Empty;
        address.City = dto.City.Trim();
        address.PostalCode = dto.PostalCode.Trim();
        address.Country = dto.Country.Trim();
        address.IsDefault = dto.IsDefault;

        if (address.IsDefault)
            await ClearOtherDefaultsAsync(userId, address.Id, cancellationToken);

        await db.SaveChangesAsync(cancellationToken);

        return Ok(address.ToDto());
    }

    [HttpDelete("addresses/{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> DeleteAddress(int id, CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var address = await db.Addresses
            .SingleOrDefaultAsync(x => x.Id == id && x.UserId == userId, cancellationToken);

        if (address is null)
            return NotFoundProblem("Address not found.");

        db.Addresses.Remove(address);
        await db.SaveChangesAsync(cancellationToken);

        return NoContent();
    }

    // ---------------------------------------------------------------------------------------

    private async Task ClearOtherDefaultsAsync(string userId, int? excludeId, CancellationToken cancellationToken)
    {
        var others = await db.Addresses
            .Where(x => x.UserId == userId && x.IsDefault && (excludeId == null || x.Id != excludeId))
            .ToListAsync(cancellationToken);

        foreach (var address in others)
            address.IsDefault = false;
    }

    private async Task<SavedProductDto> ReloadSavedProductAsync(string userId, int productId, CancellationToken cancellationToken)
    {
        var saved = await db.SavedProducts
            .IgnoreQueryFilters()
            .AsNoTracking()
            .Include(x => x.Product)
            .SingleAsync(x => x.UserId == userId && x.ProductId == productId, cancellationToken);

        return saved.ToDto();
    }

    private IActionResult NotFoundProblem(string detail) =>
        Problem(detail: detail, statusCode: StatusCodes.Status404NotFound, title: "Not found");
}
