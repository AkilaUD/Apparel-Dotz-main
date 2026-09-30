using ApparelDotz.Api.Data; using ApparelDotz.Api.Models; using Microsoft.AspNetCore.Authorization; using Microsoft.AspNetCore.Mvc; using Microsoft.EntityFrameworkCore;
namespace ApparelDotz.Api.Controllers;
[ApiController,Route("api/jobs")]
public class JobsController(AppDbContext db):ControllerBase{
 [HttpGet] public async Task<IActionResult> Get([FromQuery]string? search,[FromQuery]string? location,[FromQuery]int page=1,[FromQuery]int pageSize=12){var q=db.JobPostings.AsNoTracking().Where(x=>x.IsActive);if(!string.IsNullOrWhiteSpace(search))q=q.Where(x=>x.Title.Contains(search)||x.Description.Contains(search));if(!string.IsNullOrWhiteSpace(location))q=q.Where(x=>x.Location==location);var total=await q.CountAsync();var items=await q.OrderByDescending(x=>x.CreatedAt).Skip((Math.Max(1,page)-1)*pageSize).Take(Math.Clamp(pageSize,1,100)).Select(x=>new JobDto(x.Id,x.Title,x.Description,x.Location,x.JobType,x.Requirements,x.CreatedAt,x.ClosingDate)).ToListAsync();return Ok(new{items,total,page,pageSize});}
 [HttpPost,Authorize(Roles="Admin")] public async Task<IActionResult> Create(JobPosting item){item.Id=0;db.JobPostings.Add(item);await db.SaveChangesAsync();return Ok(item);}
 [HttpPut("{id:int}"),Authorize(Roles="Admin")] public async Task<IActionResult> Update(int id,JobPosting item){if(id!=item.Id)return BadRequest();db.Entry(item).State=EntityState.Modified;await db.SaveChangesAsync();return NoContent();}
 [HttpDelete("{id:int}"),Authorize(Roles="Admin")] public async Task<IActionResult> Delete(int id){var x=await db.JobPostings.FindAsync(id);if(x is null)return NotFound();x.IsActive=false;await db.SaveChangesAsync();return NoContent();}
}
[ApiController,Route("api/contact")]
public class ContactController(AppDbContext db):ControllerBase{
 [HttpPost] public async Task<IActionResult> Create(ContactCreateDto dto){var x=new ContactMessage{Name=dto.Name,Email=dto.Email,Phone=dto.Phone,Subject=dto.Subject,Message=dto.Message};db.ContactMessages.Add(x);await db.SaveChangesAsync();return Ok(new{id=x.Id,message="Thanks — your message has been received."});}
 [HttpGet,Authorize(Roles="Admin")] public async Task<IActionResult> Get()=>Ok(await db.ContactMessages.AsNoTracking().OrderByDescending(x=>x.CreatedAt).ToListAsync());
 [HttpPut("{id:int}/read"),Authorize(Roles="Admin")] public async Task<IActionResult> Read(int id){var x=await db.ContactMessages.FindAsync(id);if(x is null)return NotFound();x.IsRead=true;await db.SaveChangesAsync();return NoContent();}
}
[ApiController,Route("api/talent")]
public class TalentController(AppDbContext db):ControllerBase{
 [HttpGet,Authorize(Roles="Admin")] public async Task<IActionResult> Get()=>Ok(await db.TalentApplications.AsNoTracking().OrderByDescending(x=>x.CreatedAt).ToListAsync());
 [HttpPost] public async Task<IActionResult> Create(TalentCreateDto dto){var x=new TalentApplication{Name=dto.Name,Email=dto.Email,Phone=dto.Phone,Portfolio=dto.Portfolio,Skills=dto.Skills,Experience=dto.Experience,ResumeUrl=dto.ResumeUrl};db.TalentApplications.Add(x);await db.SaveChangesAsync();return Ok(new{id=x.Id,message="Your application has been submitted."});}
 [HttpPut("{id:int}/review"),Authorize(Roles="Admin")] public async Task<IActionResult> Review(int id){var x=await db.TalentApplications.FindAsync(id);if(x is null)return NotFound();x.IsReviewed=true;await db.SaveChangesAsync();return NoContent();}
}
