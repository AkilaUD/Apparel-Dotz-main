using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Apperaldotz.Data;
using Apperaldotz.Models;

namespace Apperaldotz.Controllers;

[ApiController]
[Route("api/[controller]")]
public class JobsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public JobsController(ApplicationDbContext context)
    {
        _context = context;
    }

    // GET: api/Jobs
    [HttpGet]
    public async Task<ActionResult<IEnumerable<JobPosting>>> GetJobs()
    {
        return await _context.JobPostings
            .Where(j => j.IsActive)
            .OrderByDescending(j => j.CreatedAt)
            .ToListAsync();
    }

    // GET: api/Jobs/5
    [HttpGet("{id}")]
    public async Task<ActionResult<JobPosting>> GetJob(int id)
    {
        var job = await _context.JobPostings.FindAsync(id);

        if (job == null)
        {
            return NotFound();
        }

        return job;
    }

    // POST: api/Jobs
    [HttpPost]
    public async Task<ActionResult<JobPosting>> CreateJob(JobPosting job)
    {
        _context.JobPostings.Add(job);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetJob), new { id = job.Id }, job);
    }

    // PUT: api/Jobs/5
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateJob(int id, JobPosting job)
    {
        if (id != job.Id)
        {
            return BadRequest();
        }

        _context.Entry(job).State = EntityState.Modified;

        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateConcurrencyException)
        {
            if (!JobExists(id))
            {
                return NotFound();
            }
            throw;
        }

        return NoContent();
    }

    // DELETE: api/Jobs/5
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteJob(int id)
    {
        var job = await _context.JobPostings.FindAsync(id);
        if (job == null)
        {
            return NotFound();
        }

        job.IsActive = false; // Soft delete
        await _context.SaveChangesAsync();

        return NoContent();
    }

    private bool JobExists(int id)
    {
        return _context.JobPostings.Any(e => e.Id == id);
    }
}
