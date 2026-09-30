using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Apperaldotz.Data;
using Apperaldotz.Models;

namespace Apperaldotz.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TalentController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public TalentController(ApplicationDbContext context)
    {
        _context = context;
    }

    // GET: api/Talent
    [HttpGet]
    public async Task<ActionResult<IEnumerable<TalentApplication>>> GetApplications()
    {
        return await _context.TalentApplications
            .OrderByDescending(t => t.CreatedAt)
            .ToListAsync();
    }

    // GET: api/Talent/5
    [HttpGet("{id}")]
    public async Task<ActionResult<TalentApplication>> GetApplication(int id)
    {
        var application = await _context.TalentApplications.FindAsync(id);

        if (application == null)
        {
            return NotFound();
        }

        return application;
    }

    // POST: api/Talent
    [HttpPost]
    public async Task<ActionResult<TalentApplication>> SubmitApplication(TalentApplication application)
    {
        application.CreatedAt = DateTime.UtcNow;
        _context.TalentApplications.Add(application);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetApplication), new { id = application.Id }, application);
    }

    // PUT: api/Talent/5/review
    [HttpPut("{id}/review")]
    public async Task<IActionResult> MarkAsReviewed(int id)
    {
        var application = await _context.TalentApplications.FindAsync(id);
        if (application == null)
        {
            return NotFound();
        }

        application.IsReviewed = true;
        await _context.SaveChangesAsync();

        return NoContent();
    }

    // DELETE: api/Talent/5
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteApplication(int id)
    {
        var application = await _context.TalentApplications.FindAsync(id);
        if (application == null)
        {
            return NotFound();
        }

        _context.TalentApplications.Remove(application);
        await _context.SaveChangesAsync();

        return NoContent();
    }
}
