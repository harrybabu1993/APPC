using appcAPI.UnitWork;
using Microsoft.AspNetCore.Server.IISIntegration;

var builder = WebApplication.CreateBuilder(args);


// Optional: Enable CORS if needed
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp", policy =>
    {
        policy.WithOrigins("http://localhost:5173")
              .AllowAnyMethod()
              .AllowAnyHeader()
              .AllowCredentials();
    });
});

builder.Services.AddControllers();
// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddAuthentication(IISDefaults.AuthenticationScheme);
builder.Services.AddHttpContextAccessor();
if (builder.Environment.IsDevelopment())
{
    builder.Services.AddSingleton<IUnitOfWork, UnitOfWork>(provider =>
                                new UnitOfWork(new HttpContextAccessor(),
                                builder.Configuration.GetConnectionString("APPC"),//DataBase Name
                                builder.Configuration.GetConnectionString("DatabricksDSNQA"),
                                builder.Configuration.GetValue<string>("ExportPath"),
                                builder.Configuration.GetValue<string>("UploadPath"),
                                builder.Configuration.GetValue<string>("TemplatePath")
                                ));
}
else
{
    builder.Services.AddSingleton<IUnitOfWork, UnitOfWork>(provider =>
                                new UnitOfWork(new HttpContextAccessor(),
                                builder.Configuration.GetConnectionString("APPC"),
                                builder.Configuration.GetConnectionString("DatabricksDSN"),
                                builder.Configuration.GetValue<string>("ExportPath"),
                                builder.Configuration.GetValue<string>("UploadPath"),
                                builder.Configuration.GetValue<string>("TemplatePath")
                                ));
}
builder.Services.AddMvc();

var app = builder.Build();

//Configure the HTTP request pipeline.
//if (app.Environment.IsDevelopment())
//{
app.UseSwagger();
app.UseSwaggerUI();
//}
app.UseRouting();
app.UseCors("AllowReactApp");
app.UseAuthorization();
app.UseAuthentication();
app.UseEndpoints(endpoints => endpoints.MapControllers());

app.MapControllers();

app.Run();
