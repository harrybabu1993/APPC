using Microsoft.Data.SqlClient;
using System.Data;

namespace appcAPI.IRepositories
{
    public interface IDBRepository
    {
        Task<DataSet> GetDataSet(SqlCommand sqlCommand);
        Task<DataTable> GetDataTable(SqlCommand sqlCommand);
        
    }
}
