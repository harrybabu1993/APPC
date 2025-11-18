using appcAPI.Models;
using appcAPI.UnitWork;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Microsoft.IdentityModel.Tokens;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.Data;

namespace appcAPI.Controllers
{
    [Route("api/[controller]/[action]")]
    [ApiController]
    [Authorize]
    public class AdminController : ControllerBase
    {
        private readonly IUnitOfWork _unitOfWork;

        public AdminController(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        // GET ALL SEARCH EMPLOYEE NAME
        [HttpGet("{search}")]
        public async Task<IActionResult> GetEmployeeDetails(string search)
        {
            using SqlConnection sqlConnection = new SqlConnection(_unitOfWork.SqlConnectionString);
            try
            {
                using SqlCommand sqlCommand = new SqlCommand("[dbo].[USP_APPC_UserRoles_CRUD]", sqlConnection);
                sqlCommand.CommandType = CommandType.StoredProcedure;
                sqlCommand.Parameters.AddWithValue("@flag", "GETEMPLOYEEDETAILS");
                sqlCommand.Parameters.AddWithValue("@search", search);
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
                    return NotFound("No Employee Found.");
                }
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        // GET ALL USERS ROLES
        [HttpGet]
        public async Task<IActionResult> GetAllUserRoles()
        {
            using SqlConnection sqlConnection = new SqlConnection(_unitOfWork.SqlConnectionString);
            string userID = await _unitOfWork.Users.GetUserID();
            try
            {
                using SqlCommand sqlCommand = new SqlCommand("[dbo].[USP_APPC_UserRoles_CRUD]", sqlConnection);
                sqlCommand.CommandType = CommandType.StoredProcedure;
                sqlCommand.Parameters.AddWithValue("@flag", "GETALL");
                sqlCommand.Parameters.AddWithValue("@userID", userID);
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
                    return NotFound("No User Data found.");
                }
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }


        [HttpPost]
        public async Task<IActionResult> AddUpdateUser(UserRole[] users)
        {
            if (users == null) return BadRequest("User data cannot be null.");
            string userID = await _unitOfWork.Users.GetUserID();

            using SqlConnection sqlConnection = new SqlConnection(_unitOfWork.SqlConnectionString);
            try
            {
                using SqlCommand sqlCommand = new SqlCommand("[dbo].[USP_APPC_UserRoles_CRUD]", sqlConnection);
                sqlCommand.CommandType = CommandType.StoredProcedure;
                DataTable usersDt=new DataTable();
                usersDt.Columns.Add("id",typeof(long));
                usersDt.Columns.Add("User_Name",typeof(string));
                usersDt.Columns.Add("NTID", typeof(string));
                usersDt.Columns.Add("Email_ID", typeof(string));
                usersDt.Columns.Add("Role", typeof(string));
                usersDt.Columns.Add("IsActive", typeof(bool));
                foreach(UserRole user in users)
                {
                    usersDt.Rows.Add(user.Id,user.User_Name,user.NTID,user.Email_ID,user.Role,user.IsActive);
                }
                sqlCommand.Parameters.AddWithValue("@flag", "ADDUPDATE");
                sqlCommand.Parameters.AddWithValue("@users", usersDt);
                sqlCommand.Parameters.AddWithValue("@userID", userID ?? (object)DBNull.Value);

                SqlParameter outflagParameter = sqlCommand.Parameters.Add("@outflag", SqlDbType.NVarChar, 4000);
                outflagParameter.Direction = ParameterDirection.Output;

                sqlConnection.Open();
                DataTable dataTable = await _unitOfWork.DB.GetDataTable(sqlCommand);

                string outflagValue = outflagParameter?.Value?.ToString();
                if (!outflagValue.IsNullOrEmpty())
                {
                    if (outflagValue == "Saved Successfully.")
                    {
                        return Ok(outflagValue);
                    }
                    else
                    {
                        return BadRequest(outflagValue);
                    }
                }
                else
                {
                    return BadRequest("Error occured while Updating user.");
                }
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