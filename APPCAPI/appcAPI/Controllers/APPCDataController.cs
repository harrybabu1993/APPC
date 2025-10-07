using Microsoft.AspNetCore.Mvc;
using System.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.Data.SqlClient;
using appcAPI.UnitWork;
using appcAPI.Models;
using Newtonsoft.Json;

namespace appcAPI.Controllers
{
    [Route("api/[controller]/[action]")]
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
                using (SqlConnection sqlConnection = new SqlConnection(_unitOfWork.SqlConnectionString))
                try
                {
                    sqlConnection.Open();

                    using (SqlCommand sqlCommand = new SqlCommand("[dbo].[USP_APPC_GetAPPCSupplierList]", sqlConnection))
                {
                    sqlCommand.CommandType = CommandType.StoredProcedure;
                    sqlCommand.Parameters.AddWithValue("@flag", 1);

                        SqlParameter outflag = sqlCommand.Parameters.Add("@outflag", SqlDbType.NVarChar, 4000);
                    outflag.Direction = ParameterDirection.Output;

                    

                    DataTable dataTable = await _unitOfWork.DB.GetDataTable(sqlCommand);
                    string result = outflag?.Value?.ToString();

                    if (dataTable != null && dataTable.Rows.Count > 0)
                    {
                        var supplierList = JsonConvert.SerializeObject(dataTable);
                        return Ok(supplierList);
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
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Error: {ex.Message}\n{ex.StackTrace}");
            }
        }


        [HttpGet]
        public async Task<IActionResult> GetVendorData(string VendorCode)
        {
            using (SqlConnection sqlConnection = new SqlConnection(_unitOfWork.SqlConnectionString))
                try
                {
                    sqlConnection.Open();

                    using (SqlCommand sqlCommand = new SqlCommand("[dbo].[USP_APPC_GetAPPCSupplierList]", sqlConnection))
                    {
                        sqlCommand.CommandType = CommandType.StoredProcedure;
                        sqlCommand.Parameters.AddWithValue("@flag", 2);
                        sqlCommand.Parameters.AddWithValue("@VendorCode", VendorCode);

                        SqlParameter outflag = sqlCommand.Parameters.Add("@outflag", SqlDbType.NVarChar, 4000);
                        outflag.Direction = ParameterDirection.Output;



                        DataTable dataTable = await _unitOfWork.DB.GetDataTable(sqlCommand);
                        string result = outflag?.Value?.ToString();

                        if (dataTable != null && dataTable.Rows.Count > 0)
                        {
                            var VendorData = JsonConvert.SerializeObject(dataTable);
                            return Ok(VendorData);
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
                }
                catch (Exception ex)
                {
                    return StatusCode(500, $"Error: {ex.Message}\n{ex.StackTrace}");
                }
        }

    }
}