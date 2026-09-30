namespace ApparelDotz.Api.Models;
public record ProductDto(int Id,string Name,string Description,decimal Price,string ImageUrl,string Category,int CollectionId,string? CollectionName);
public record CollectionDto(int Id,string Name,string Description,string ImageUrl,IReadOnlyList<ProductDto> Products);
public record JobDto(int Id,string Title,string Description,string Location,string JobType,string Requirements,DateTime CreatedAt,DateTime? ClosingDate);
public record ContactCreateDto(string Name,string Email,string Phone,string Subject,string Message);
public record TalentCreateDto(string Name,string Email,string Phone,string Portfolio,string Skills,string Experience,string ResumeUrl);
public record AuthResponse(string AccessToken,string RefreshToken,string UserId,string Email,IReadOnlyList<string> Roles);
public record LoginDto(string Email,string Password); public record RegisterDto(string Email,string Password); public record RefreshDto(string RefreshToken);
