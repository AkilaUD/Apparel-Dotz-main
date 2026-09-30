using ApparelDotz.Api.Models; using ApparelDotz.Api.Services; using Microsoft.AspNetCore.Identity; using Microsoft.AspNetCore.Mvc;
namespace ApparelDotz.Api.Controllers;
[ApiController,Route("api/auth")]
public class AuthController(UserManager<AppUser> users,SignInManager<AppUser> signIn,TokenService tokens):ControllerBase{
 [HttpPost("register")] public async Task<IActionResult> Register(RegisterDto dto){var user=new AppUser{UserName=dto.Email,Email=dto.Email};var result=await users.CreateAsync(user,dto.Password);if(!result.Succeeded)return BadRequest(result.Errors.Select(x=>x.Description));await users.AddToRoleAsync(user,"User");return Ok(await tokens.CreateAsync(user));}
 [HttpPost("login")] public async Task<IActionResult> Login(LoginDto dto){var user=await users.FindByEmailAsync(dto.Email);if(user is null||!(await signIn.CheckPasswordSignInAsync(user,dto.Password,false)).Succeeded)return Unauthorized(new{message="Invalid email or password."});return Ok(await tokens.CreateAsync(user));}
 [HttpPost("refresh")] public async Task<IActionResult> Refresh(RefreshDto dto){var response=await tokens.RefreshAsync(dto.RefreshToken);return response is null?Unauthorized():Ok(response);}
 [HttpPost("logout")] public IActionResult Logout()=>NoContent();
 [HttpGet("me"),Microsoft.AspNetCore.Authorization.Authorize] public async Task<IActionResult> Me(){var user=await users.GetUserAsync(User);return user is null?Unauthorized():Ok(new{id=user.Id,email=user.Email,roles=await users.GetRolesAsync(user)});}
}
