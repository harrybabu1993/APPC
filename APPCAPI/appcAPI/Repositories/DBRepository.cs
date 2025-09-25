using appcAPI.IRepositories;
using Microsoft.Data.SqlClient;
using System.Data;

namespace appcAPI.Repositories
{
    public class DBRepository : IDBRepository
    {
        private readonly string _sqlConnectionString;
        private readonly string _databricksDSN;
        public DBRepository(string sqlConnectionString, string databricksDSN)
        {
            _sqlConnectionString = sqlConnectionString;
            _databricksDSN = databricksDSN;
        }

        public async Task<DataSet> GetDataSet(SqlCommand sqlCommand)
        {
            try
            {
                DataSet dataSet = new DataSet();
                sqlCommand.CommandTimeout = 0;
                SqlDataAdapter adapter = new SqlDataAdapter(sqlCommand);
                adapter.Fill(dataSet);
                if (dataSet != null)
                {
                    return dataSet;
                }
                else { throw new Exception("DataSet is null."); }
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }

        public async Task<DataTable> GetDataTable(SqlCommand sqlCommand)
        {
            try
            {
                DataTable dataTable = new DataTable();
                sqlCommand.CommandTimeout = 0;
                SqlDataAdapter adapter = new SqlDataAdapter(sqlCommand);
                adapter.Fill(dataTable);
                if (dataTable != null)
                {
                    return dataTable;
                }
                else { throw new Exception("DataTable is null."); }
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }

       
    }
}
