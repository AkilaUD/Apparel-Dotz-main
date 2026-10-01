using ApparelDotz.Api.Data;
using ApparelDotz.Api.Models;
using ApparelDotz.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ApparelDotz.Api.Controllers;

[Route("api")]
public sealed class EngagementController(
    AppDbContext db,
    SlugService slugs,
    ILogger<EngagementController> logger) : ApiControllerBase
{
    // ---------------------------------------------------------------------------------------
    // Jobs: public reads
    // ---------------------------------------------------------------------------------------

    /// <summary>Paged job listing. Only active postings are visible.</summary>
    [HttpGet("jobs")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(PagedResult<JobDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> ListJobs(
        [FromQuery] PageQuery query,
        [FromQuery] string? search = null,
        [FromQuery] string? jobType = null,
        [FromQuery] string? location = null,
        CancellationToken cancellationToken = default)
    {
        var jobs = db.JobPostings
            .AsNoTracking()
            .Include(x => x.Applications)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim();
            jobs = jobs.Where(x =>
                EF.Functions.Like(x.Title, $"%{term}%")
                || EF.Functions.Like(x.Description, $"%{term}%"));
        }

        if (!string.IsNullOrWhiteSpace(jobType))
            jobs = jobs.Where(x => x.JobType == jobType);

        if (!string.IsNullOrWhiteSpace(location))
            jobs = jobs.Where(x => x.Location == location);

        var total = await jobs.CountAsync(cancellationToken);

        var page = await jobs
            .OrderByDescending(x => x.CreatedAt)
            .ThenBy(x => x.Id)
            .Skip(query.Skip)
            .Take(query.PageSize)
            .ToListAsync(cancellationToken);

        var savedIds = await CurrentSavedJobIdsAsync(page.Select(j => j.Id), cancellationToken);

        return Ok(PagedResult<JobDto>.Create(
            page.Select(j => j.ToDto(savedIds.Contains(j.Id))).ToArray(),
            query.Page,
            query.PageSize,
            total));
    }

    [HttpGet("jobs/{id:int}")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(JobDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetJob(int id, CancellationToken cancellationToken)
    {
        var job = await db.JobPostings
            .AsNoTracking()
            .Include(x => x.Applications)
            .SingleOrDefaultAsync(x => x.Id == id, cancellationToken);

        if (job is null)
            return NotFoundProblem("Job posting not found.");

        return Ok(job.ToDto(await IsJobSavedAsync(id, cancellationToken)));
    }

    [HttpGet("jobs/by-slug/{slug}")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(JobDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetJobBySlug(string slug, CancellationToken cancellationToken)
    {
        var job = await db.JobPostings
            .AsNoTracking()
            .Include(x => x.Applications)
            .SingleOrDefaultAsync(x => x.Slug == slug, cancellationToken);

        if (job is null)
            return NotFoundProblem("Job posting not found.");

        return Ok(job.ToDto(await IsJobSavedAsync(job.Id, cancellationToken)));
    }

    /// <summary>Distinct job types and locations, for filter controls.</summary>
    [HttpGet("jobs/facets")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(JobFacetsDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetJobFacets(CancellationToken cancellationToken)
    {
        var types = await db.JobPostings.AsNoTracking()
            .Select(x => x.JobType).Distinct().OrderBy(x => x).ToListAsync(cancellationToken);

        var locations = await db.JobPostings.AsNoTracking()
            .Select(x => x.Location).Distinct().OrderBy(x => x).ToListAsync(cancellationToken);

        return Ok(new JobFacetsDto(types, locations));
    }

    // ---------------------------------------------------------------------------------------
    // Jobs: applications
    // ---------------------------------------------------------------------------------------

    /// <summary>
    /// Applies to a job. Anonymous applicants are accepted; a signed-in applicant is linked to their
    /// account so the application appears in their history.
    /// </summary>
    [HttpPost("jobs/{id:int}/apply")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(JobApplicationDto), StatusCodes.Status201Created)]
    public async Task<IActionResult> Apply(int id, ApplyToJobDto dto, CancellationToken cancellationToken)
    {
        var job = await db.JobPostings
            .SingleOrDefaultAsync(x => x.Id == id, cancellationToken);

        if (job is null)
            return NotFoundProblem("Job posting not found.");

        if (job.ClosingDate is { } closing && closing.Date < DateTime.UtcNow.Date)
            return Problem(
                detail: "This position has closed.",
                statusCode: StatusCodes.Status409Conflict,
                title: "Applications closed");

        var email = dto.Email.Trim().ToLowerInvariant();

        // A signed-in applicant cannot apply twice to the same posting.
        if (TryGetUserId(out var userId))
        {
            var alreadyApplied = await db.JobApplications
                .AnyAsync(x => x.JobPostingId == id && x.UserId == userId, cancellationToken);

            if (alreadyApplied)
                return Problem(
                    detail: "You have already applied for this position.",
                    statusCode: StatusCodes.Status409Conflict,
                    title: "Duplicate application");
        }

        var application = new JobApplication
        {
            JobPostingId = id,
            UserId = User.Identity?.IsAuthenticated == true ? userId : null,
            Name = dto.Name.Trim(),
            Email = email,
            Phone = dto.Phone?.Trim() ?? string.Empty,
            CoverLetter = dto.CoverLetter?.Trim() ?? string.Empty,
            ResumeUrl = dto.ResumeUrl?.Trim() ?? string.Empty,
            Status = ApplicationStatus.Submitted
        };

        db.JobApplications.Add(application);
        await db.SaveChangesAsync(cancellationToken);

        logger.LogInformation("Application {ApplicationId} received for job {JobId}", application.Id, id);

        application.JobPosting = job;
        return Created($"/api/applications/{application.Id}", application.ToDto());
    }

    // ---------------------------------------------------------------------------------------
    // Contact and talent
    // ---------------------------------------------------------------------------------------

    /// <summary>Records a contact enquiry, linking it to the caller when signed in.</summary>
    [HttpPost("contact")]
    [AllowAnonymous]
    [ProducesResponseType(StatusCodes.Status202Accepted)]
    public async Task<IActionResult> SendContactMessage(ContactCreateDto dto, CancellationToken cancellationToken)
    {
        var message = new ContactMessage
        {
            UserId = User.Identity?.IsAuthenticated == true ? RequireUserId() : null,
            Name = dto.Name.Trim(),
            Email = dto.Email.Trim().ToLowerInvariant(),
            Phone = dto.Phone?.Trim() ?? string.Empty,
            Subject = dto.Subject.Trim(),
            Message = dto.Message.Trim(),
            IsRead = false
        };

        db.ContactMessages.Add(message);
        await db.SaveChangesAsync(cancellationToken);

        logger.LogInformation("Contact message {MessageId} received", message.Id);

        return Accepted(new MessageDto("Thanks for getting in touch. We will reply shortly."));
    }

    /// <summary>Records a talent application, linking it to the caller when signed in.</summary>
    [HttpPost("talent")]
    [AllowAnonymous]
    [ProducesResponseType(StatusCodes.Status202Accepted)]
    public async Task<IActionResult> SubmitTalentApplication(TalentCreateDto dto, CancellationToken cancellationToken)
    {
        var application = new TalentApplication
        {
            UserId = User.Identity?.IsAuthenticated == true ? RequireUserId() : null,
            Name = dto.Name.Trim(),
            Email = dto.Email.Trim().ToLowerInvariant(),
            Phone = dto.Phone?.Trim() ?? string.Empty,
            Portfolio = dto.Portfolio?.Trim() ?? string.Empty,
            Skills = dto.Skills.Trim(),
            Experience = dto.Experience?.Trim() ?? string.Empty,
            ResumeUrl = dto.ResumeUrl?.Trim() ?? string.Empty,
            IsReviewed = false
        };

        db.TalentApplications.Add(application);
        await db.SaveChangesAsync(cancellationToken);

        logger.LogInformation("Talent application {ApplicationId} received", application.Id);

        return Accepted(new MessageDto("Application received. We will be in touch if there is a match."));
    }

    // ---------------------------------------------------------------------------------------
    // Admin: job management
    // ---------------------------------------------------------------------------------------

    [HttpPost("jobs")]
    [Authorize(Roles = AppUserRole.Admin)]
    [ProducesResponseType(typeof(JobDto), StatusCodes.Status201Created)]
    public async Task<IActionResult> CreateJob(CreateJobDto dto, CancellationToken cancellationToken)
    {
        var job = new JobPosting
        {
            Title = dto.Title.Trim(),
            Slug = await slugs.ForJobAsync(dto.Title, cancellationToken),
            Description = dto.Description.Trim(),
            Location = dto.Location.Trim(),
            JobType = dto.JobType.Trim(),
            Requirements = dto.Requirements?.Trim() ?? string.Empty,
            SalaryMin = dto.SalaryMin,
            SalaryMax = dto.SalaryMax,
            ClosingDate = dto.ClosingDate,
            IsActive = true
        };

        db.JobPostings.Add(job);
        await db.SaveChangesAsync(cancellationToken);

        return CreatedAtAction(nameof(GetJob), new { id = job.Id }, job.ToDto());
    }

    [HttpPut("jobs/{id:int}")]
    [Authorize(Roles = AppUserRole.Admin)]
    [ProducesResponseType(typeof(JobDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> UpdateJob(int id, UpdateJobDto dto, CancellationToken cancellationToken)
    {
        var job = await db.JobPostings
            .IgnoreQueryFilters()
            .SingleOrDefaultAsync(x => x.Id == id, cancellationToken);

        if (job is null)
            return NotFoundProblem("Job posting not found.");

        job.Title = dto.Title.Trim();
        job.Slug = await slugs.ForJobAsync(job.Title, cancellationToken);
        job.Description = dto.Description.Trim();
        job.Location = dto.Location.Trim();
        job.JobType = dto.JobType.Trim();
        job.Requirements = dto.Requirements?.Trim() ?? string.Empty;
        job.SalaryMin = dto.SalaryMin;
        job.SalaryMax = dto.SalaryMax;
        job.ClosingDate = dto.ClosingDate;
        job.IsActive = dto.IsActive;

        await db.SaveChangesAsync(cancellationToken);

        return Ok(job.ToDto());
    }

    [HttpDelete("jobs/{id:int}")]
    [Authorize(Roles = AppUserRole.Admin)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> DeleteJob(int id, CancellationToken cancellationToken)
    {
        var job = await db.JobPostings
            .IgnoreQueryFilters()
            .SingleOrDefaultAsync(x => x.Id == id, cancellationToken);

        if (job is null)
            return NotFoundProblem("Job posting not found.");

        job.IsActive = false;
        await db.SaveChangesAsync(cancellationToken);

        return NoContent();
    }

    // ---------------------------------------------------------------------------------------
    // Admin: review queues
    // ---------------------------------------------------------------------------------------

    [HttpGet("admin/applications")]
    [Authorize(Roles = AppUserRole.Admin)]
    [ProducesResponseType(typeof(PagedResult<JobApplicationDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> ListApplications(
        [FromQuery] PageQuery query,
        [FromQuery] ApplicationStatus? status = null,
        CancellationToken cancellationToken = default)
    {
        var applications = db.JobApplications
            .AsNoTracking()
            .Include(x => x.JobPosting)
            .AsQueryable();

        if (status.HasValue)
            applications = applications.Where(x => x.Status == status.Value);

        var total = await applications.CountAsync(cancellationToken);

        var page = await applications
            .OrderByDescending(x => x.AppliedAt)
            .Skip(query.Skip)
            .Take(query.PageSize)
            .ToListAsync(cancellationToken);

        return Ok(PagedResult<JobApplicationDto>.Create(
            page.Select(a => a.ToDto()).ToArray(), query.Page, query.PageSize, total));
    }

    [HttpPatch("admin/applications/{id:int}/status")]
    [Authorize(Roles = AppUserRole.Admin)]
    [ProducesResponseType(typeof(JobApplicationDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> UpdateApplicationStatus(
        int id,
        UpdateApplicationStatusDto dto,
        CancellationToken cancellationToken)
    {
        var application = await db.JobApplications
            .Include(x => x.JobPosting)
            .SingleOrDefaultAsync(x => x.Id == id, cancellationToken);

        if (application is null)
            return NotFoundProblem("Application not found.");

        application.Status = dto.Status;
        await db.SaveChangesAsync(cancellationToken);

        return Ok(application.ToDto());
    }

    [HttpGet("admin/contact-messages")]
    [Authorize(Roles = AppUserRole.Admin)]
    [ProducesResponseType(typeof(PagedResult<ContactMessageDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> ListContactMessages([FromQuery] PageQuery query, CancellationToken cancellationToken)
    {
        var messages = db.ContactMessages.AsNoTracking();

        var total = await messages.CountAsync(cancellationToken);

        var page = await messages
            .OrderByDescending(x => x.CreatedAt)
            .Skip(query.Skip)
            .Take(query.PageSize)
            .ToListAsync(cancellationToken);

        return Ok(PagedResult<ContactMessageDto>.Create(
            page.Select(m => m.ToDto()).ToArray(), query.Page, query.PageSize, total));
    }

    [HttpGet("admin/talent-applications")]
    [Authorize(Roles = AppUserRole.Admin)]
    [ProducesResponseType(typeof(PagedResult<TalentApplicationDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> ListTalentApplications([FromQuery] PageQuery query, CancellationToken cancellationToken)
    {
        var applications = db.TalentApplications.AsNoTracking();

        var total = await applications.CountAsync(cancellationToken);

        var page = await applications
            .OrderByDescending(x => x.CreatedAt)
            .Skip(query.Skip)
            .Take(query.PageSize)
            .ToListAsync(cancellationToken);

        return Ok(PagedResult<TalentApplicationDto>.Create(
            page.Select(a => a.ToDto()).ToArray(), query.Page, query.PageSize, total));
    }

    [HttpPatch("admin/talent-applications/{id:int}/review")]
    [Authorize(Roles = AppUserRole.Admin)]
    [ProducesResponseType(typeof(TalentApplicationDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> MarkTalentReviewed(int id, [FromQuery] bool isReviewed = true, CancellationToken cancellationToken = default)
    {
        var application = await db.TalentApplications.SingleOrDefaultAsync(x => x.Id == id, cancellationToken);

        if (application is null)
            return NotFoundProblem("Application not found.");

        application.IsReviewed = isReviewed;
        await db.SaveChangesAsync(cancellationToken);

        return Ok(application.ToDto());
    }

    // ---------------------------------------------------------------------------------------

    private async Task<HashSet<int>> CurrentSavedJobIdsAsync(IEnumerable<int> jobIds, CancellationToken cancellationToken)
    {
        if (User.Identity?.IsAuthenticated != true || !TryGetUserId(out var userId))
            return [];

        var ids = jobIds.ToList();
        if (ids.Count == 0)
            return [];

        var saved = await db.SavedJobs
            .AsNoTracking()
            .Where(x => x.UserId == userId && ids.Contains(x.JobPostingId))
            .Select(x => x.JobPostingId)
            .ToListAsync(cancellationToken);

        return [.. saved];
    }

    private async Task<bool> IsJobSavedAsync(int jobId, CancellationToken cancellationToken)
    {
        if (User.Identity?.IsAuthenticated != true || !TryGetUserId(out var userId))
            return false;

        return await db.SavedJobs
            .AsNoTracking()
            .AnyAsync(x => x.UserId == userId && x.JobPostingId == jobId, cancellationToken);
    }

    private IActionResult NotFoundProblem(string detail) =>
        Problem(detail: detail, statusCode: StatusCodes.Status404NotFound, title: "Not found");
}
