using appcAPI.IRepositories;

namespace appcAPI.UnitWork
{
    public interface IUnitOfWork
    {
        string SqlConnectionString { get; }
        string DatabricksDSN { get; }
        string ExportPath { get; }
        string UploadPath { get; }

        string TemplatePath { get; }
        IUserRespository Users { get; }
        IDBRepository DB { get; }
    }
}
