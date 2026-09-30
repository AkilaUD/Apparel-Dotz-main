using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Apperaldotz.Data;
using Apperaldotz.Models;

namespace Apperaldotz.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CollectionsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public CollectionsController(ApplicationDbContext context)
    {
        _context = context;
    }

    // GET: api/Collections
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Collection>>> GetCollections()
    {
        return await _context.Collections
            .Include(c => c.Products)
            .Where(c => c.IsActive)
            .ToListAsync();
    }

    // GET: api/Collections/5
    [HttpGet("{id}")]
    public async Task<ActionResult<Collection>> GetCollection(int id)
    {
        var collection = await _context.Collections
            .Include(c => c.Products)
            .FirstOrDefaultAsync(c => c.Id == id);

        if (collection == null)
        {
            return NotFound();
        }

        return collection;
    }

    // POST: api/Collections
    [HttpPost]
    public async Task<ActionResult<Collection>> CreateCollection(Collection collection)
    {
        _context.Collections.Add(collection);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetCollection), new { id = collection.Id }, collection);
    }

    // PUT: api/Collections/5
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateCollection(int id, Collection collection)
    {
        if (id != collection.Id)
        {
            return BadRequest();
        }

        _context.Entry(collection).State = EntityState.Modified;

        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateConcurrencyException)
        {
            if (!CollectionExists(id))
            {
                return NotFound();
            }
            throw;
        }

        return NoContent();
    }

    // DELETE: api/Collections/5
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteCollection(int id)
    {
        var collection = await _context.Collections.FindAsync(id);
        if (collection == null)
        {
            return NotFound();
        }

        collection.IsActive = false; // Soft delete
        await _context.SaveChangesAsync();

        return NoContent();
    }

    private bool CollectionExists(int id)
    {
        return _context.Collections.Any(e => e.Id == id);
    }
}
