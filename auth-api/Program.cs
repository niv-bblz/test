using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.DependencyInjection;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();
app.UseSwagger();
app.UseSwaggerUI();

app.MapPost("/api/auth/login", (LoginRequest request) =>
{
    if (request.Email == "admin@example.com" && request.Password == "secret")
    {
        return Results.Ok(new LoginResponse("tok_abc123", request.Email, "admin"));
    }
    return Results.Unauthorized();
});

app.MapGet("/api/auth/users/{id}", (string id) =>
{
    return Results.Ok(new UserResponse(id, "user@example.com", "John Doe", "active", "2024-01-15"));
});

app.MapGet("/api/auth/users", () =>
{
    var users = new[]
    {
        new UserResponse("u1", "admin@example.com", "Admin User", "active", "2024-01-01"),
        new UserResponse("u2", "user@example.com", "John Doe", "active", "2024-01-15"),
    };
    return Results.Ok(new UsersListResponse(users, users.Length));
});

app.Run();

record LoginRequest(string Email, string Password);
record LoginResponse(string Token, string Email, string Role);
record UserResponse(string Id, string Email, string Name, string Status, string CreatedAt);
record UsersListResponse(UserResponse[] Users, int Total);
