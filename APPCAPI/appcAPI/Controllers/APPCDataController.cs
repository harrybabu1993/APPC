using Microsoft.AspNetCore.Mvc;
using System.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.Data.SqlClient;
using appcAPI.UnitWork;
using appcAPI.Models;
using Newtonsoft.Json;
using Microsoft.SqlServer.Server;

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


        [HttpGet]
        public async Task<IActionResult> GetDropdownData()
        {
            using (SqlConnection sqlConnection = new SqlConnection(_unitOfWork.SqlConnectionString))
                try
                {
                    sqlConnection.Open();

                    using (SqlCommand sqlCommand = new SqlCommand("[dbo].[USP_APPC_GetAPPCSupplierList]", sqlConnection))
                    {
                        sqlCommand.CommandType = CommandType.StoredProcedure;
                        sqlCommand.Parameters.AddWithValue("@flag", 3);

                        SqlParameter outflag = sqlCommand.Parameters.Add("@outflag", SqlDbType.NVarChar, 4000);
                        outflag.Direction = ParameterDirection.Output;


                        DataSet dataSet = await _unitOfWork.DB.GetDataSet(sqlCommand);
                        if (dataSet.Tables.Count > 0)
                        {
                            var result = new
                            {
                                Location = dataSet.Tables[0].AsEnumerable().Select(sam => sam.Field<string>("Location")).ToList(),
                                User_Name = dataSet.Tables[1].AsEnumerable().Select(sam => sam.Field<string>("User_Name")).ToList(),
                                Email_ID = dataSet.Tables[1].AsEnumerable().Select(sam => sam.Field<string>("Email_ID")).ToList(),
                            
                            };
                            return Ok(result);
                        }
                        else
                        {
                            return BadRequest("Not able to dropdowns");
                        }



                    }
                }
                catch (Exception ex)
                {
                    return StatusCode(500, $"Error: {ex.Message}\n{ex.StackTrace}");
                }
        }



        [HttpPost]
        public async Task<IActionResult> CreateRequest(SupplierList formdata)
        {
            SqlConnection sqlConnection = new SqlConnection(_unitOfWork.SqlConnectionString);
            try
            {

                if (formdata == null)
                {
                    return BadRequest("Formdata is Null.");
                }
                else
                {
                    string userID = await _unitOfWork.Users.GetUserID();
                    string Plant = string.Empty;
                    if (formdata.Plant.Length > 0)
                    {
                        Plant = String.Join("|", formdata.Plant);
                    }

                      formdata.GUID= Guid.NewGuid().ToString();

                    using (SqlCommand sqlCommand = new SqlCommand("[GSCA_SWP_APPS].[USP_APPC_Create_Update_Request]", sqlConnection))
                    {
                        sqlCommand.CommandType = CommandType.StoredProcedure;
                        sqlCommand.Parameters.AddWithValue("@flag", 1);
                        sqlCommand.Parameters.AddWithValue("@GUID", formdata.GUID);
                        sqlCommand.Parameters.AddWithValue("@VendorCode", formdata.VendorCode);
                        sqlCommand.Parameters.AddWithValue("@VendorName", formdata.VendorName);
                        sqlCommand.Parameters.AddWithValue("@VendorStatus", formdata.VendorStatus);
                        sqlCommand.Parameters.AddWithValue("@Region", formdata.Region);
                        sqlCommand.Parameters.AddWithValue("@Location", formdata.Supplier_shipping_location);
                        sqlCommand.Parameters.AddWithValue("@SAM", formdata.SAMEmail);
                        sqlCommand.Parameters.AddWithValue("@SBM", formdata.SBMEmail);
                        sqlCommand.Parameters.AddWithValue("@Plant", Plant);
                        sqlCommand.Parameters.AddWithValue("@Amendment", formdata.Short_name_for_amendement);
                        sqlCommand.Parameters.AddWithValue("@Docusign", formdata.Docusign);
                        sqlCommand.Parameters.AddWithValue("@PACECWID", formdata.Pace_CWID);
                        sqlCommand.Parameters.AddWithValue("@DASHCWID", formdata.Dash_CWID);
                        sqlCommand.Parameters.AddWithValue("@APPContractingFocal", formdata.APP_Contracting_Focal);
                        sqlCommand.Parameters.AddWithValue("@4060GSTStatus", formdata.GST_Agency_Status);
                        sqlCommand.Parameters.AddWithValue("@PACEWorkableStatus", formdata.Pace_Workable_Status);
                        sqlCommand.Parameters.AddWithValue("@DASHWorkableStatus", formdata.Dash_Workable_Status);
                        sqlCommand.Parameters.AddWithValue("@GlobalPACEEligibility", formdata.Global_Pace_Eligibility);
                        sqlCommand.Parameters.AddWithValue("@Consigned", formdata.Consigned);
                        sqlCommand.Parameters.AddWithValue("@Comments", formdata.Comments);
                        sqlCommand.Parameters.AddWithValue("@PACELiabilityTerm", formdata.Pace_liability_Term);
                        sqlCommand.Parameters.AddWithValue("@DASHLiabilityTerm", formdata.Dash_liability_Term);
                        sqlCommand.Parameters.AddWithValue("@PACELT4060", formdata.PaceLT._4060);
                        sqlCommand.Parameters.AddWithValue("@PACELT4070", formdata.PaceLT._4070);
                        sqlCommand.Parameters.AddWithValue("@PACELT4080", formdata.PaceLT._4080);
                        sqlCommand.Parameters.AddWithValue("@PACELT4090", formdata.PaceLT._4090);
                        sqlCommand.Parameters.AddWithValue("@DASHLT4060", formdata.DashLT._4060);
                        sqlCommand.Parameters.AddWithValue("@DASHLT4070", formdata.DashLT._4070);
                        sqlCommand.Parameters.AddWithValue("@DASHLT4080", formdata.DashLT._4080);
                        sqlCommand.Parameters.AddWithValue("@DASHLT4090", formdata.DashLT._4090);
                        sqlCommand.Parameters.AddWithValue("@APPFocal", formdata.App_Focal);
                        sqlCommand.Parameters.AddWithValue("@StrategySegment", formdata.Strategy_Segment);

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
                            return NotFound("Error while adding data");
                        }
                    }

                }
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
            finally
            {
                sqlConnection.Dispose();
                sqlConnection.Close();
            }
        }


        [HttpPost]
        public async Task<IActionResult> ValidateRequest(SupplierList formdata)
        {
            SqlConnection sqlConnection = new SqlConnection(_unitOfWork.SqlConnectionString);
            try
            {

                if (formdata == null)
                {
                    return BadRequest("Formdata is Null.");
                }
                else
                {
                    string userID = await _unitOfWork.Users.GetUserID();
                    string Plant = string.Empty;
                    if (formdata.Plant.Length > 0)
                    {
                        Plant = String.Join("|", formdata.Plant);
                    }

                    formdata.GUID = Guid.NewGuid().ToString();

                    using (SqlCommand sqlCommand = new SqlCommand("[GSCA_SWP_APPS].[USP_APPC_Create_Update_Request]", sqlConnection))
                    {
                        sqlCommand.CommandType = CommandType.StoredProcedure;
                        sqlCommand.Parameters.AddWithValue("@flag", 2);
                        sqlCommand.Parameters.AddWithValue("@GUID", formdata.GUID);
                        sqlCommand.Parameters.AddWithValue("@VendorCode", formdata.VendorCode);
                        sqlCommand.Parameters.AddWithValue("@VendorName", formdata.VendorName);
                        sqlCommand.Parameters.AddWithValue("@VendorStatus", formdata.VendorStatus);
                        sqlCommand.Parameters.AddWithValue("@Region", formdata.Region);
                        sqlCommand.Parameters.AddWithValue("@Location", formdata.Supplier_shipping_location);
                        sqlCommand.Parameters.AddWithValue("@SAM", formdata.SAMEmail);
                        sqlCommand.Parameters.AddWithValue("@SBM", formdata.SBMEmail);
                        sqlCommand.Parameters.AddWithValue("@Plant", Plant);
                        sqlCommand.Parameters.AddWithValue("@Amendment", formdata.Short_name_for_amendement);
                        sqlCommand.Parameters.AddWithValue("@Docusign", formdata.Docusign);
                        sqlCommand.Parameters.AddWithValue("@PACECWID", formdata.Pace_CWID);
                        sqlCommand.Parameters.AddWithValue("@DASHCWID", formdata.Dash_CWID);
                        sqlCommand.Parameters.AddWithValue("@APPContractingFocal", formdata.APP_Contracting_Focal);
                        sqlCommand.Parameters.AddWithValue("@4060GSTStatus", formdata.GST_Agency_Status);
                        sqlCommand.Parameters.AddWithValue("@PACEWorkableStatus", formdata.Pace_Workable_Status);
                        sqlCommand.Parameters.AddWithValue("@DASHWorkableStatus", formdata.Dash_Workable_Status);
                        sqlCommand.Parameters.AddWithValue("@GlobalPACEEligibility", formdata.Global_Pace_Eligibility);
                        sqlCommand.Parameters.AddWithValue("@Consigned", formdata.Consigned);
                        sqlCommand.Parameters.AddWithValue("@Comments", formdata.Comments);
                        sqlCommand.Parameters.AddWithValue("@PACELiabilityTerm", formdata.Pace_liability_Term);
                        sqlCommand.Parameters.AddWithValue("@DASHLiabilityTerm", formdata.Dash_liability_Term);
                        sqlCommand.Parameters.AddWithValue("@PACELT4060", formdata.PaceLT._4060);
                        sqlCommand.Parameters.AddWithValue("@PACELT4070", formdata.PaceLT._4070);
                        sqlCommand.Parameters.AddWithValue("@PACELT4080", formdata.PaceLT._4080);
                        sqlCommand.Parameters.AddWithValue("@PACELT4090", formdata.PaceLT._4090);
                        sqlCommand.Parameters.AddWithValue("@DASHLT4060", formdata.DashLT._4060);
                        sqlCommand.Parameters.AddWithValue("@DASHLT4070", formdata.DashLT._4070);
                        sqlCommand.Parameters.AddWithValue("@DASHLT4080", formdata.DashLT._4080);
                        sqlCommand.Parameters.AddWithValue("@DASHLT4090", formdata.DashLT._4090);
                        sqlCommand.Parameters.AddWithValue("@APPFocal", formdata.App_Focal);
                        sqlCommand.Parameters.AddWithValue("@StrategySegment", formdata.Strategy_Segment);

                        SqlParameter outflag = sqlCommand.Parameters.Add("@outflag", SqlDbType.NVarChar, 4000);
                        outflag.Direction = ParameterDirection.Output;



                        DataTable dataTable = await _unitOfWork.DB.GetDataTable(sqlCommand);
                        string result = outflag?.Value?.ToString();

                        if (dataTable != null && dataTable.Rows.Count > 0)
                        {
                            var VendorData = JsonConvert.SerializeObject(dataTable);
                            return Ok(VendorData+ result);
                        }
                        else if (!string.IsNullOrWhiteSpace(result))
                        {
                            return BadRequest(result);
                        }
                        else
                        {
                            return NotFound("Error while adding data");
                        }
                    }

                }
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
            finally
            {
                sqlConnection.Dispose();
                sqlConnection.Close();
            }
        }


    }
}