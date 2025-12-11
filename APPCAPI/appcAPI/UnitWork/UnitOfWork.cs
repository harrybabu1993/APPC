using appcAPI.IRepositories;
using appcAPI.Repositories;

namespace appcAPI.UnitWork
{
    public class UnitOfWork : IUnitOfWork
    {
        private readonly HttpContextAccessor _contextAccessor;
        private readonly string _sqlConnectionString;
        private readonly string _databricksDSN;
        private readonly string _exportPath;
        private readonly string _templatePath;
        private readonly string _uploadPath;
        private IUserRespository _userRespository;
        private IDBRepository _dbRepository;

        public UnitOfWork(HttpContextAccessor contextAccessor, string sqlConnectionString, string databricksDSN, string exportPath, string uploadPath,string templatePath)
        {
            _contextAccessor = contextAccessor;
            _sqlConnectionString = sqlConnectionString;
            _databricksDSN = databricksDSN;
            _exportPath = exportPath;
            _templatePath = templatePath;
            _uploadPath = uploadPath;
        }

        public string SqlConnectionString => _sqlConnectionString;
        public string DatabricksDSN => _databricksDSN;
        public string ExportPath => _exportPath;

        public string TemplatePath => _templatePath;

        public IUserRespository Users => _userRespository ??= new UserRepository(_contextAccessor, _sqlConnectionString);
        public IDBRepository DB => _dbRepository ??= new DBRepository(_sqlConnectionString, _databricksDSN);

        public string UploadPath => _uploadPath;
    }
}
