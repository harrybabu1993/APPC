using Microsoft.AspNetCore.Mvc;
using System.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.Data.SqlClient;
using appcAPI.UnitWork;
using appcAPI.Models;

namespace appcAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class APPCDataController : ControllerBase
    {
        private readonly IUnitOfWork _unitOfWork;

        public APPCDataController(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

       


        [HttpGet]
        public async Task<IActionResult> GetAPPCSupplierList()
        {
            SqlConnection sqlConnection = new SqlConnection(_unitOfWork.SqlConnectionString);
            try
            {
                sqlConnection.Open();
                using (SqlCommand sqlCommand = new SqlCommand("[dbo].[USP_APPC_GetAPPCSupplierList]", sqlConnection))
                {
                    sqlCommand.CommandType = CommandType.StoredProcedure;

                    // Only output parameter
                    SqlParameter outflag = sqlCommand.Parameters.Add("@outflag", SqlDbType.NVarChar, 4000);
                    outflag.Direction = ParameterDirection.Output;

                  

                    DataTable dataTable = await _unitOfWork.DB.GetDataTable(sqlCommand);
                    string result = outflag?.Value?.ToString();

                    if (dataTable != null && dataTable.Rows.Count > 0)
                        return Ok(dataTable);
                    else if (!string.IsNullOrWhiteSpace(result))
                        return BadRequest(result);
                    else
                        return NotFound("No supplier data found.");
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Error: {ex.Message}\n{ex.StackTrace}");
            }
            finally
            {
                sqlConnection.Close();
            }

        }
    }
}