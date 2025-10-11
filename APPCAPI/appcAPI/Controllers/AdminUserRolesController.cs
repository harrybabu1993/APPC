using appcAPI.Models;
using appcAPI.UnitWork;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Newtonsoft.Json;
using System.Data;

namespace appcAPI.Controllers
{
    [Route("api/[controller]/[action]")]
    [ApiController]
    [Authorize]
    public class AdminUserRolesController : ControllerBase
    {
        private readonly IUnitOfWork _unitOfWork;

        public AdminUserRolesController(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        // GET ALL USERS
        [HttpGet]
        public async Task<IActionResult> GetAllUserRoles()
        {
            using SqlConnection sqlConnection = new SqlConnection(_unitOfWork.SqlConnectionString);
            try
            {
                using SqlCommand sqlCommand = new SqlCommand("[dbo].[USP_APPC_UserRoles_CRUD]", sqlConnection);
                sqlCommand.CommandType = CommandType.StoredProcedure;
                sqlCommand.Parameters.AddWithValue("@flag", "GET");
                SqlParameter outflag = sqlCommand.Parameters.Add("@outflag", SqlDbType.NVarChar, 4000);

                sqlConnection.Open();


                DataTable dataTable = await _unitOfWork.DB.GetDataTable(sqlCommand);
                string result = outflag?.Value?.ToString();

                if (dataTable != null && dataTable.Rows.Count > 0)
                {
                    var UserData = JsonConvert.SerializeObject(dataTable);
                    return Ok(UserData);
                }
                else if (!string.IsNullOrWhiteSpace(result))
                {
                    return BadRequest(result);
                }
                else
                {
                    return NotFound("No supplier data found.");
                }
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        // INSERT USER
        [HttpPost]
        public async Task<IActionResult> CreateUser( UserRole user)
        {
            if (user == null) return BadRequest("User data cannot be null.");

            using SqlConnection sqlConnection = new SqlConnection(_unitOfWork.SqlConnectionString);
            try
            {
                using SqlCommand sqlCommand = new SqlCommand("[dbo].[USP_APPC_UserRoles_CRUD]", sqlConnection);
                sqlCommand.CommandType = CommandType.StoredProcedure;

                sqlCommand.Parameters.AddWithValue("@flag", "INSERT");
                sqlCommand.Parameters.AddWithValue("@NTID", user.NTID ?? (object)DBNull.Value);
                sqlCommand.Parameters.AddWithValue("@User_Name", user.User_Name ?? (object)DBNull.Value);
                sqlCommand.Parameters.AddWithValue("@Email_ID", user.Email_ID ?? (object)DBNull.Value);
                sqlCommand.Parameters.AddWithValue("@Role", user.Role ?? (object)DBNull.Value);
                sqlCommand.Parameters.AddWithValue("@IsActive", user.IsActive);
                sqlCommand.Parameters.AddWithValue("@Created_By", user.Created_By ?? (object)DBNull.Value);
                sqlCommand.Parameters.AddWithValue("@Updated_By", user.Updated_By ?? (object)DBNull.Value);

                SqlParameter outflagParameter = sqlCommand.Parameters.Add("@outflag", SqlDbType.NVarChar, 4000);
                outflagParameter.Direction = ParameterDirection.Output;

                sqlConnection.Open();
                DataTable dataTable = await _unitOfWork.DB.GetDataTable(sqlCommand);

                // Convert DataTable to JSON-friendly list
                var list = dataTable.AsEnumerable()
                                    .Select(row => dataTable.Columns.Cast<DataColumn>()
                                        .ToDictionary(col => col.ColumnName, col => row[col]))
                                    .ToList();

                return Ok(list);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        // UPDATE USER
        [HttpPut]
        public async Task<IActionResult> UpdateUser(UserRole user)
        {
            if (user == null || string.IsNullOrEmpty(user.NTID))
                return BadRequest("NTID is required for update.");

            using SqlConnection sqlConnection = new SqlConnection(_unitOfWork.SqlConnectionString);
            string UserId = await _unitOfWork.Users.GetUserID();
            try
            {
                using SqlCommand sqlCommand = new SqlCommand("[dbo].[USP_APPC_UserRoles_CRUD]", sqlConnection);
                sqlCommand.CommandType = CommandType.StoredProcedure;

                sqlCommand.Parameters.AddWithValue("@flag", "UPDATE");
                sqlCommand.Parameters.AddWithValue("@NTID", user.NTID);
                sqlCommand.Parameters.AddWithValue("@User_Name", user.User_Name ?? (object)DBNull.Value);
                sqlCommand.Parameters.AddWithValue("@Email_ID", user.Email_ID ?? (object)DBNull.Value);
                sqlCommand.Parameters.AddWithValue("@Role", user.Role ?? (object)DBNull.Value);
                sqlCommand.Parameters.AddWithValue("@IsActive", user.IsActive);
                sqlCommand.Parameters.AddWithValue("@Updated_By", UserId ?? (object)DBNull.Value);

                SqlParameter outflagParameter = sqlCommand.Parameters.Add("@outflag", SqlDbType.NVarChar, 4000);
                outflagParameter.Direction = ParameterDirection.Output;

                sqlConnection.Open();
                DataTable dataTable = await _unitOfWork.DB.GetDataTable(sqlCommand);

                // Convert DataTable to JSON-friendly list
                var list = dataTable.AsEnumerable()
                                    .Select(row => dataTable.Columns.Cast<DataColumn>()
                                        .ToDictionary(col => col.ColumnName, col => row[col]))
                                    .ToList();

                return Ok(list);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        // DELETE / DEACTIVATE USER
        [HttpDelete("{NTID}")]
        public async Task<IActionResult> DeleteUser(string NTID)
        {
            if (string.IsNullOrEmpty(NTID))
                return BadRequest("NTID is required.");

            using SqlConnection sqlConnection = new SqlConnection(_unitOfWork.SqlConnectionString);
            string UserId = await _unitOfWork.Users.GetUserID();
            try
            {
                using SqlCommand sqlCommand = new SqlCommand("[dbo].[USP_APPC_UserRoles_CRUD]", sqlConnection);
                sqlCommand.CommandType = CommandType.StoredProcedure;

                sqlCommand.Parameters.AddWithValue("@flag", "DELETE");
                sqlCommand.Parameters.AddWithValue("@NTID", NTID);
                sqlCommand.Parameters.AddWithValue("@Updated_By", UserId ?? (object)DBNull.Value);

                SqlParameter outflagParameter = sqlCommand.Parameters.Add("@outflag", SqlDbType.NVarChar, 4000);
                outflagParameter.Direction = ParameterDirection.Output;

                sqlConnection.Open();
                DataTable dataTable = await _unitOfWork.DB.GetDataTable(sqlCommand);

                // Convert DataTable to JSON-friendly list
                var list = dataTable.AsEnumerable()
                                    .Select(row => dataTable.Columns.Cast<DataColumn>()
                                        .ToDictionary(col => col.ColumnName, col => row[col]))
                                    .ToList();

                return Ok(list);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }
    }
}