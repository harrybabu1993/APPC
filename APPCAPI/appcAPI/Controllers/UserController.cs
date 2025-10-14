using appcAPI.UnitWork;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using System.Data;

namespace appcAPI.Controllers
{
    [Route("api/[controller]/[action]")]
    [ApiController]
    [Authorize]
    public class UserController : ControllerBase
    {
        private readonly IUnitOfWork _unitOfWork;
        public UserController(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        [HttpGet]
        public async Task<IActionResult> GetLoginUserDetails() {
                SqlConnection sqlConnection = new SqlConnection(_unitOfWork.SqlConnectionString);
            string userID = await _unitOfWork.Users.GetUserID();
            try
            {

                using SqlCommand sqlCommand = new SqlCommand("[dbo].[USP_APPC_UserRoles_CRUD]", sqlConnection);
                sqlCommand.CommandType = CommandType.StoredProcedure;
                sqlCommand.Parameters.AddWithValue("@flag", "GET");
                sqlCommand.Parameters.AddWithValue("@userID", userID);
                SqlParameter outflag = sqlCommand.Parameters.Add("@outflag", SqlDbType.NVarChar, 4000);
                sqlConnection.Open();
                DataTable dataTable = await _unitOfWork.DB.GetDataTable(sqlCommand);
                string result = outflag?.Value?.ToString();


                var user = new
                {
                    id = dataTable.AsEnumerable().Select(s => s.Field<long>("id")).FirstOrDefault(),
                    NTID = await _unitOfWork.Users.GetUserID(),
                    User_Name = await _unitOfWork.Users.GetUserName(),
                    Email_ID = await _unitOfWork.Users.GetUserEmail(),
                    Role = dataTable.AsEnumerable().Select(s => s.Field<string>("Role")).FirstOrDefault(),
                    IsActive = dataTable.AsEnumerable().Select(s => s.Field<bool>("IsActive")).FirstOrDefault(),
                };
                return Ok(user);
            }catch(Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

    }
}
