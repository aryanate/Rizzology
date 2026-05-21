using Microsoft.EntityFrameworkCore;
using RizzologyBackend.Data;
using RizzologyBackend.Services;

var builder = WebApplication.CreateBuilder(args);

// Add database context targeting SQLite
builder.Services.AddDbContext<RizzologyDbContext>(options =>
    options.UseSqlite("Data Source=rizzology.db"));

// Register OpenAI / Zodiac analysis service
builder.Services.AddScoped<IOpenAiService, OpenAiService>();

// Register Controllers
builder.Services.AddControllers();

// Register OpenAPI (Swagger/Modern OpenAPI support)
builder.Services.AddOpenApi();

// Enable CORS for Next.js frontend calls (including local mobile network testing)
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

var app = builder.Build();

// Auto-generate SQLite database schema on startup if it doesn't exist
using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<RizzologyDbContext>();
    context.Database.EnsureCreated();
}

// Configure HTTP pipeline
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseCors("AllowAll");

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

app.Run();
