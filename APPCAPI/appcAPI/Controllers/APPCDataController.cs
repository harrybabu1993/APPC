using Microsoft.AspNetCore.Mvc;
using System.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.Data.SqlClient;
using appcAPI.UnitWork;
using appcAPI.Models;
using Newtonsoft.Json;

using Microsoft.SqlServer.Server;
using System.Net.Mail;
using System;
using OfficeOpenXml;
using appcAPI.Services;
using Microsoft.Identity.Client;
using Microsoft.Extensions.Hosting;
using Microsoft.AspNetCore.Routing.Template;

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




        //[HttpGet]
        //public async Task<IActionResult> GetAPPCSupplierList()
        //{       
        //        using (SqlConnection sqlConnection = new SqlConnection(_unitOfWork.SqlConnectionString))
        //        try
        //        {
        //            sqlConnection.Open();

        //            using (SqlCommand sqlCommand = new SqlCommand("[dbo].[USP_APPC_GetAPPCSupplierList]", sqlConnection))
        //        {
        //            sqlCommand.CommandType = CommandType.StoredProcedure;
        //            sqlCommand.Parameters.AddWithValue("@flag", 1);

        //                SqlParameter outflag = sqlCommand.Parameters.Add("@outflag", SqlDbType.NVarChar, 4000);
        //            outflag.Direction = ParameterDirection.Output;



        //            DataTable dataTable = await _unitOfWork.DB.GetDataTable(sqlCommand);
        //            string result = outflag?.Value?.ToString();

        //            if (dataTable != null && dataTable.Rows.Count > 0)
        //            {
        //                var supplierList = JsonConvert.SerializeObject(dataTable);
        //                return Ok(supplierList);
        //            }
        //            else if (!string.IsNullOrWhiteSpace(result))
        //            {
        //                return BadRequest(result);
        //            }
        //            else
        //            {
        //                return NotFound("No supplier data found.");
        //            }
        //        }
        //    }
        //    catch (Exception ex)
        //    {
        //        return StatusCode(500, $"Error: {ex.Message}\n{ex.StackTrace}");
        //    }
        //}




        [HttpPost]
        public async Task<IActionResult> InsertUserCount()
        {
            try
            {
                using SqlConnection sqlConnection = new SqlConnection(_unitOfWork.SqlConnectionString);
                await sqlConnection.OpenAsync();
                string userName = await _unitOfWork.Users.GetUserID();

                using SqlCommand sqlCommand = new SqlCommand("[dbo].[usp_gscobi_apps_users_access_log]", sqlConnection)
                {
                    CommandType = CommandType.StoredProcedure
                };

                // Required flag
                sqlCommand.Parameters.AddWithValue("@QFlag", 2);
                sqlCommand.Parameters.AddWithValue("@UserID", userName);
                sqlCommand.Parameters.AddWithValue("@ApplicationName", "APP Supplier List");
                DataTable dataTable = await _unitOfWork.DB.GetDataTable(sqlCommand);

               


                    return Ok();
                
               
            }
            catch (Exception ex)
            {
                // Log ex.StackTrace in real app
                return StatusCode(500, "An unexpected error occurred while fetching supplier data.");
            }
        }



        [HttpPost]
        public async Task<IActionResult> GetAPPCSupplierList(SupplierFilterModel filters)
        {
            try
            {
                using SqlConnection sqlConnection = new SqlConnection(_unitOfWork.SqlConnectionString);
                await sqlConnection.OpenAsync();
                string userID = await _unitOfWork.Users.GetUserID();


                using SqlCommand sqlCommand = new SqlCommand("[dbo].[USP_APPC_GetAPPCSupplierList]", sqlConnection)
                {
                    CommandType = CommandType.StoredProcedure
                };

                // Required flag
                sqlCommand.Parameters.AddWithValue("@Flag", 1);
                sqlCommand.Parameters.AddWithValue("@NTID", userID);


                // Send filters as | separated strings, or NULL if empty
                sqlCommand.Parameters.AddWithValue("@VendorCodes", filters.VendorCodes != null && filters.VendorCodes.Any()
                    ? string.Join("|", filters.VendorCodes)
                    : (object)DBNull.Value);

                sqlCommand.Parameters.AddWithValue("@VendorNames", filters.VendorNames != null && filters.VendorNames.Any()
                    ? string.Join("|", filters.VendorNames)
                    : (object)DBNull.Value);

                sqlCommand.Parameters.AddWithValue("@SAMs", filters.SAMs != null && filters.SAMs.Any()
                    ? string.Join("|", filters.SAMs)
                    : (object)DBNull.Value);

                sqlCommand.Parameters.AddWithValue("@APPContractingFocals", filters.AppContractingFocals != null && filters.AppContractingFocals.Any()
                    ? string.Join("|", filters.AppContractingFocals)
                    : (object)DBNull.Value);

                sqlCommand.Parameters.AddWithValue("@Plants", filters.Plants != null && filters.Plants.Any()
                    ? string.Join("|", filters.Plants)
                    : (object)DBNull.Value);

                sqlCommand.Parameters.AddWithValue("@GlobalPaceEligibilitys", filters.GlobalPaceEligibilitys != null && filters.GlobalPaceEligibilitys.Any()
                    ? string.Join("|", filters.GlobalPaceEligibilitys)
                    : (object)DBNull.Value);
                sqlCommand.Parameters.AddWithValue("@AppFocals", filters.AppFocals != null && filters.AppFocals.Any()
                   ? string.Join("|", filters.AppFocals)
                   : (object)DBNull.Value);
                sqlCommand.Parameters.AddWithValue("@VendorStatuses", filters.VendorStatuses != null && filters.VendorStatuses.Any()
                   ? string.Join("|", filters.VendorStatuses)
                   : (object)DBNull.Value);
                sqlCommand.Parameters.AddWithValue("@pace_dash_agreement_signed", filters.AgreementOptions != null && filters.AgreementOptions.Any()
                  ? string.Join("|", filters.AgreementOptions)
                  : (object)DBNull.Value);
                sqlCommand.Parameters.AddWithValue("@IncludeDeactive", filters.IncludeDeactive != null ? filters.IncludeDeactive
                 : (object)DBNull.Value);

                SqlParameter outflag = sqlCommand.Parameters.Add("@outflag", SqlDbType.NVarChar, 4000);
                outflag.Direction = ParameterDirection.Output;

                DataTable dataTable = await _unitOfWork.DB.GetDataTable(sqlCommand);
                string result = outflag?.Value?.ToString();

                if (dataTable != null && dataTable.Rows.Count > 0)
                {
                    var supplierList = dataTable.AsEnumerable()
                        .Select(row => dataTable.Columns.Cast<DataColumn>()
                            .ToDictionary(col => col.ColumnName, col => row[col])
                        ).ToList();
                   
                    if (result == "APPFocal-Write")
                    {
                        dataTable.Columns.Remove("Modefied_By_Focal");
                    }
                    else if(string.IsNullOrWhiteSpace(result) || result == "APPFocal")
                    {

                        //dataTable.Columns.Remove("Created_By");
                        //dataTable.Columns.Remove("Created_Date");
                        dataTable.Columns.Remove("Updated_By");
                        dataTable.Columns.Remove("Updated_Date");
                        dataTable.Columns.Remove("Comments");
                        dataTable.Columns.Remove("Modefied_By_Focal");

                    }
                    ExportService exportService = new ExportService(_unitOfWork);
                    string fileName = await exportService.CreateExport(dataTable, "APP Supplier List");
                    // Convert DataTable to clean JSON array
                    var data = new
                    {
                        supplierList,
                        exportFileName = fileName
                    };
                   

                    return Ok(data);
                }
                else if (!string.IsNullOrWhiteSpace(result))
                {
                    return BadRequest("No supplier data found.");
                }
                else
                {
                    return NotFound("No supplier data found.");
                }
            }
            catch (Exception ex)
            {
                // Log ex.StackTrace in real app
                return StatusCode(500, "An unexpected error occurred while fetching supplier data.");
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
                        sqlCommand.Parameters.AddWithValue("@VendorCode", VendorCode.Trim());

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
                                APPFocalUser_ID = dataSet.Tables[2].AsEnumerable().Select(sam => sam.Field<string>("User_Name")).ToList(),
                                APPFocalEmail_ID = dataSet.Tables[2].AsEnumerable().Select(sam => sam.Field<string>("Email_ID")).ToList(),
                                VendorName = dataSet.Tables[3].AsEnumerable().Select(sam => sam.Field<string>("VendorName")).ToList(),
                                SAM = dataSet.Tables[4].AsEnumerable().Select(sam => sam.Field<string>("SAM")).ToList()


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
            using (SqlConnection sqlConnection = new SqlConnection(_unitOfWork.SqlConnectionString))
            {
                try
                {
                    if (formdata == null)
                        return BadRequest("Formdata is null.");

                    await sqlConnection.OpenAsync();

                    string userID = await _unitOfWork.Users.GetUserID();
                    string userName = await _unitOfWork.Users.GetUserName();
                    string Plant = (formdata.Plant?.Length > 0)
                        ? string.Join("|", formdata.Plant)
                        : string.Empty;


                    using (SqlCommand sqlCommand = new SqlCommand("[dbo].[USP_APPC_Create_Update_Request]", sqlConnection))
                    {
                        sqlCommand.CommandType = CommandType.StoredProcedure;
                        sqlCommand.Parameters.AddWithValue("@flag", 1);
                        sqlCommand.Parameters.AddWithValue("@VendorCode", formdata.VendorCode);
                        sqlCommand.Parameters.AddWithValue("@VendorName", formdata.VendorName);
                        sqlCommand.Parameters.AddWithValue("@VendorStatus", formdata.VendorStatus);
                        sqlCommand.Parameters.AddWithValue("@Region", formdata.Region);
                        sqlCommand.Parameters.AddWithValue("@Location", formdata.Location);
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
                        //sqlCommand.Parameters.AddWithValue("@GlobalPACEEligibility", formdata.Global_Pace_Eligibility);
                        sqlCommand.Parameters.AddWithValue("@GlobalPACEEligibility4060", formdata.Global_Pace_Eligibility._4060);
                        sqlCommand.Parameters.AddWithValue("@GlobalPACEEligibility4070", formdata.Global_Pace_Eligibility._4070);
                        sqlCommand.Parameters.AddWithValue("@GlobalPACEEligibility4030", formdata.Global_Pace_Eligibility._4030);
                        sqlCommand.Parameters.AddWithValue("@GlobalPACEEligibility4020", formdata.Global_Pace_Eligibility._4020);
                        sqlCommand.Parameters.AddWithValue("@Consigned", formdata.Consigned);
                        sqlCommand.Parameters.AddWithValue("@Comments", formdata.Comments);
                        sqlCommand.Parameters.AddWithValue("@PACELiabilityTerm", formdata.Pace_liability_Term);
                        sqlCommand.Parameters.AddWithValue("@DASHLiabilityTerm", formdata.Dash_liability_Term);
                        sqlCommand.Parameters.AddWithValue("@PACELT4060", formdata.PaceLT._4060);
                        sqlCommand.Parameters.AddWithValue("@PACELT4070", formdata.PaceLT._4070);
                        sqlCommand.Parameters.AddWithValue("@PACELT4030", formdata.PaceLT._4030);
                        sqlCommand.Parameters.AddWithValue("@PACELT4020", formdata.PaceLT._4020);
                        sqlCommand.Parameters.AddWithValue("@DASHLT4060", formdata.DashLT._4060);
                        sqlCommand.Parameters.AddWithValue("@DASHLT4070", formdata.DashLT._4070);
                        sqlCommand.Parameters.AddWithValue("@DASHLT4030", formdata.DashLT._4030);
                        sqlCommand.Parameters.AddWithValue("@DASHLT4020", formdata.DashLT._4020);
                        sqlCommand.Parameters.AddWithValue("@APPFocal", formdata.App_Focal);
                        sqlCommand.Parameters.AddWithValue("@StrategySegment", formdata.Strategy_Segment);
                        sqlCommand.Parameters.AddWithValue("@Serialization_Supplier", formdata.Serialization_Supplier);
                        sqlCommand.Parameters.AddWithValue("@pace_dash_agreement_signed", formdata.pace_dash_agreement_signed);
                        sqlCommand.Parameters.AddWithValue("@NTID", userName);

                        SqlParameter outflag = sqlCommand.Parameters.Add("@outflag", SqlDbType.NVarChar, 4000);
                        outflag.Direction = ParameterDirection.Output;

                        await _unitOfWork.DB.GetDataTable(sqlCommand);

                        string result = outflag.Value?.ToString()?.Trim();

                        //Success case
                        if (!string.IsNullOrEmpty(result) && result.Contains("Sucessfully", StringComparison.OrdinalIgnoreCase))
                        {
                            return Ok(new
                            {
                                Message = result
                            });
                        }
                        //Validation or duplicate combo
                        else if (!string.IsNullOrWhiteSpace(result))
                        {
                            return BadRequest(result);
                        }
                        else
                        {
                            return NotFound("Error while adding data. No response from stored procedure.");
                        }
                    }
                }
                catch (Exception ex)
                {
                    return BadRequest(ex.Message);
                }
            }
        }


        [HttpPost]
        public async Task<IActionResult> ValidateRequest(SupplierList formdata)
        {
            using SqlConnection sqlConnection = new SqlConnection(_unitOfWork.SqlConnectionString);

            try
            {
                if (formdata == null)
                    return BadRequest("Form data is null.");

                string Plant = formdata.Plant != null && formdata.Plant.Length > 0
                                ? string.Join("|", formdata.Plant)
                                : string.Empty;

                formdata.GUID = Guid.NewGuid().ToString();

                await sqlConnection.OpenAsync();

                using SqlCommand sqlCommand = new SqlCommand("[dbo].[USP_APPC_Create_Update_Request]", sqlConnection)
                {
                    CommandType = CommandType.StoredProcedure
                };

                // ✅ Add SP parameters
                sqlCommand.Parameters.AddWithValue("@flag", 2);
                sqlCommand.Parameters.AddWithValue("@GUID", formdata.GUID);
                sqlCommand.Parameters.AddWithValue("@VendorCode", formdata.VendorCode);
                sqlCommand.Parameters.AddWithValue("@VendorName", formdata.VendorName);
                sqlCommand.Parameters.AddWithValue("@VendorStatus", formdata.VendorStatus);
                sqlCommand.Parameters.AddWithValue("@Region", formdata.Region);
                sqlCommand.Parameters.AddWithValue("@Location", formdata.Location);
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
                //sqlCommand.Parameters.AddWithValue("@GlobalPACEEligibility", formdata.Global_Pace_Eligibility);
                sqlCommand.Parameters.AddWithValue("@GlobalPACEEligibility4060", formdata.Global_Pace_Eligibility._4060);
                sqlCommand.Parameters.AddWithValue("@GlobalPACEEligibility4070", formdata.Global_Pace_Eligibility._4070);
                sqlCommand.Parameters.AddWithValue("@GlobalPACEEligibility4030", formdata.Global_Pace_Eligibility._4030);
                sqlCommand.Parameters.AddWithValue("@GlobalPACEEligibility4020", formdata.Global_Pace_Eligibility._4020);
                sqlCommand.Parameters.AddWithValue("@Consigned", formdata.Consigned);
                sqlCommand.Parameters.AddWithValue("@Comments", formdata.Comments);
                sqlCommand.Parameters.AddWithValue("@PACELiabilityTerm", formdata.Pace_liability_Term);
                sqlCommand.Parameters.AddWithValue("@DASHLiabilityTerm", formdata.Dash_liability_Term);
                sqlCommand.Parameters.AddWithValue("@PACELT4060", formdata.PaceLT._4060);
                sqlCommand.Parameters.AddWithValue("@PACELT4070", formdata.PaceLT._4070);
                sqlCommand.Parameters.AddWithValue("@PACELT4030", formdata.PaceLT._4030);
                sqlCommand.Parameters.AddWithValue("@PACELT4020", formdata.PaceLT._4020);
                sqlCommand.Parameters.AddWithValue("@DASHLT4060", formdata.DashLT._4060);
                sqlCommand.Parameters.AddWithValue("@DASHLT4070", formdata.DashLT._4070);
                sqlCommand.Parameters.AddWithValue("@DASHLT4030", formdata.DashLT._4030);
                sqlCommand.Parameters.AddWithValue("@DASHLT4020", formdata.DashLT._4020);
                sqlCommand.Parameters.AddWithValue("@APPFocal", formdata.App_Focal);
                sqlCommand.Parameters.AddWithValue("@StrategySegment", formdata.Strategy_Segment);
                sqlCommand.Parameters.AddWithValue("@Serialization_Supplier", formdata.Serialization_Supplier);
                sqlCommand.Parameters.AddWithValue("@pace_dash_agreement_signed", formdata.pace_dash_agreement_signed);

                // Output parameter
                SqlParameter outflag = sqlCommand.Parameters.Add("@outflag", SqlDbType.NVarChar, 4000);
                outflag.Direction = ParameterDirection.Output;

                // Execute SP
                await _unitOfWork.DB.GetDataTable(sqlCommand);
                string result = outflag?.Value?.ToString()?.Trim();
                if (!string.IsNullOrEmpty(result) && result.Equals("OK", StringComparison.OrdinalIgnoreCase))
                {
                    return Ok(new
                    {
                        message = "Validation successful. No duplicates found.",
                        guid = formdata.GUID
                    });
                }
                else
                {
                    return BadRequest(result);
                }
            }
            catch (Exception ex)
            {
                return BadRequest(new
                {
                    message = "Exception occurred during validation.",
                    error = ex.Message
                });
            }
            finally
            {
                sqlConnection.Close();
            }
        }


        [HttpPost]
        public async Task<IActionResult> UpdateVendorRequest(SupplierList formdata)
        {
            using SqlConnection sqlConnection = new SqlConnection(_unitOfWork.SqlConnectionString);
            try
            {
                if (formdata == null)
                    return BadRequest("Form data is null.");
                string userID = await _unitOfWork.Users.GetUserID();
                string userName = await _unitOfWork.Users.GetUserName();
                // Flatten plant array into string (if multiple selected)
                string Plant = (formdata.Plant?.Length > 0)
                    ? string.Join("|", formdata.Plant)
                    : string.Empty;

                await sqlConnection.OpenAsync();

                using SqlCommand sqlCommand = new SqlCommand("[dbo].[USP_APPC_Create_Update_Request]", sqlConnection)
                {
                    CommandType = CommandType.StoredProcedure
                };

                // ✅ Pass @Flag = 3 for update or insert (based on existence)
                sqlCommand.Parameters.AddWithValue("@flag", 3);
                sqlCommand.Parameters.AddWithValue("@GUID", formdata.GUID ?? Guid.NewGuid().ToString());
                sqlCommand.Parameters.AddWithValue("@VendorCode", formdata.VendorCode);
                sqlCommand.Parameters.AddWithValue("@UniqueID", formdata.UniqueID);
                sqlCommand.Parameters.AddWithValue("@VendorName", formdata.VendorName);
                sqlCommand.Parameters.AddWithValue("@VendorStatus", formdata.VendorStatus);
                sqlCommand.Parameters.AddWithValue("@Region", formdata.Region);
                sqlCommand.Parameters.AddWithValue("@Location", formdata.Location);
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
                //sqlCommand.Parameters.AddWithValue("@GlobalPACEEligibility", formdata.Global_Pace_Eligibility);
                sqlCommand.Parameters.AddWithValue("@GlobalPACEEligibility4060", formdata.Global_Pace_Eligibility._4060);
                sqlCommand.Parameters.AddWithValue("@GlobalPACEEligibility4070", formdata.Global_Pace_Eligibility._4070);
                sqlCommand.Parameters.AddWithValue("@GlobalPACEEligibility4030", formdata.Global_Pace_Eligibility._4030);
                sqlCommand.Parameters.AddWithValue("@GlobalPACEEligibility4020", formdata.Global_Pace_Eligibility._4020);
                sqlCommand.Parameters.AddWithValue("@Consigned", formdata.Consigned);
                sqlCommand.Parameters.AddWithValue("@Comments", formdata.Comments);
                sqlCommand.Parameters.AddWithValue("@PACELiabilityTerm", formdata.Pace_liability_Term);
                sqlCommand.Parameters.AddWithValue("@DASHLiabilityTerm", formdata.Dash_liability_Term);
                sqlCommand.Parameters.AddWithValue("@PACELT4060", formdata.PaceLT?._4060);
                sqlCommand.Parameters.AddWithValue("@PACELT4070", formdata.PaceLT?._4070);
                sqlCommand.Parameters.AddWithValue("@PACELT4030", formdata.PaceLT?._4030);
                sqlCommand.Parameters.AddWithValue("@PACELT4020", formdata.PaceLT?._4020);
                sqlCommand.Parameters.AddWithValue("@DASHLT4060", formdata.DashLT?._4060);
                sqlCommand.Parameters.AddWithValue("@DASHLT4070", formdata.DashLT?._4070);
                sqlCommand.Parameters.AddWithValue("@DASHLT4030", formdata.DashLT?._4030);
                sqlCommand.Parameters.AddWithValue("@DASHLT4020", formdata.DashLT?._4020);
                sqlCommand.Parameters.AddWithValue("@APPFocal", formdata.App_Focal);
                sqlCommand.Parameters.AddWithValue("@StrategySegment", formdata.Strategy_Segment);
                sqlCommand.Parameters.AddWithValue("@Serialization_Supplier", formdata.Serialization_Supplier);
                sqlCommand.Parameters.AddWithValue("@pace_dash_agreement_signed", formdata.pace_dash_agreement_signed);
                sqlCommand.Parameters.AddWithValue("@NTID", userName);

                // Output parameter for result message
                SqlParameter outflag = sqlCommand.Parameters.Add("@outflag", SqlDbType.NVarChar, 4000);
                outflag.Direction = ParameterDirection.Output;

                // Execute stored procedure
                await _unitOfWork.DB.GetDataTable(sqlCommand);

                // Read output message
                string result = outflag?.Value?.ToString()?.Trim();

                if (!string.IsNullOrEmpty(result))
                {
                    if (result.Contains("updated", StringComparison.OrdinalIgnoreCase))
                    {
                        return Ok(new { Message = result, Status = "Updated" });
                    }
                    else
                    {
                        return BadRequest(new { Message = result });
                    }
                }

                return NotFound("Error: No response received from stored procedure.");
            }
            catch (Exception ex)
            {
                return BadRequest(new
                {
                    message = "Exception occurred during update or insert.",
                    error = ex.Message
                });
            }
            finally
            {
                sqlConnection.Close();
            }
        }




        [HttpPost]
        public async Task<IActionResult> UpdateStatus([FromBody] StatusUpdate formdata)
        {
            if (formdata == null || formdata.UniqueIDs.Length <= 0)
            {
                return BadRequest("UniqueID cannot be null or empty.");
            }

            string uniqueIDs = string.Empty;

            if (formdata.UniqueIDs.Length > 0)
            {
                uniqueIDs = string.Join("|", formdata.UniqueIDs);
            }
            string userName = await _unitOfWork.Users.GetUserName();

            using (SqlConnection sqlConnection = new SqlConnection(_unitOfWork.SqlConnectionString))
            {
                try
                {
                    SqlCommand sqlCommand = new SqlCommand("[dbo].[USP_APPC_GetAPPCSupplierList]", sqlConnection);
                    sqlCommand.CommandType = CommandType.StoredProcedure;

                    sqlCommand.Parameters.AddWithValue("@UniqueIDs", uniqueIDs);
                    sqlCommand.Parameters.AddWithValue("@Status", formdata.Status);
                    sqlCommand.Parameters.AddWithValue("@NTID", userName);
                    sqlCommand.Parameters.AddWithValue("@Flag", 4);

                    SqlParameter outflagParameter = sqlCommand.Parameters.Add("@outflag", SqlDbType.NVarChar, 4000);
                    outflagParameter.Direction = ParameterDirection.Output;

                    await sqlConnection.OpenAsync();
                    await _unitOfWork.DB.GetDataTable(sqlCommand);

                    string outflag = outflagParameter.Value?.ToString();

                    if (!string.IsNullOrEmpty(outflag))
                    {
                        if (outflag.Contains("Success", StringComparison.OrdinalIgnoreCase))
                            return Ok(outflag);
                        else
                            return BadRequest(outflag);
                    }
                    else
                    {
                        return BadRequest("Some error occurred while updating status.");
                    }
                }
                catch (Exception ex)
                {
                    return BadRequest(ex.Message);
                }
                finally
                {
                    sqlConnection.Close();
                }
            }
        }


        [HttpDelete]
        public async Task<IActionResult> DeleteAPPCSupplier(string[] UniqueIDs)
        {
            if (UniqueIDs == null || UniqueIDs.Length <= 0)
            {
                return BadRequest("UniqueID cannot be null or empty.");
            }

            string uniqueIDs = string.Empty;

            if (UniqueIDs.Length > 0)
            {
                uniqueIDs = string.Join("|", UniqueIDs);
            }

            using (SqlConnection sqlConnection = new SqlConnection(_unitOfWork.SqlConnectionString))
            {
                try
                {
                    SqlCommand sqlCommand = new SqlCommand("[dbo].[USP_APPC_GetAPPCSupplierList]", sqlConnection);
                    sqlCommand.CommandType = CommandType.StoredProcedure;

                    sqlCommand.Parameters.AddWithValue("@Flag", 5);
                    sqlCommand.Parameters.AddWithValue("@UniqueIDs", uniqueIDs);

                    SqlParameter outflagParameter = sqlCommand.Parameters.Add("@outflag", SqlDbType.NVarChar, 4000);
                    outflagParameter.Direction = ParameterDirection.Output;

                    await sqlConnection.OpenAsync();
                    await _unitOfWork.DB.GetDataTable(sqlCommand);

                    string outflag = outflagParameter.Value?.ToString();

                    if (!string.IsNullOrEmpty(outflag))
                    {
                        if (outflag.Contains("Deleted Successfully", StringComparison.OrdinalIgnoreCase))
                            return Ok(outflag);
                        else
                            return BadRequest(outflag);
                    }
                    else
                    {
                        return BadRequest("Some error occurred while deleting supplier.");
                    }
                }
                catch (Exception ex)
                {
                    return BadRequest(ex.Message);
                }
                finally
                {
                    sqlConnection.Close();
                }
            }
        }




        [HttpPost]
        public async Task<IActionResult> MassuploadInsertValidation(IFormFile file)
        {
            if (file == null || file.Length == 0)
            {
                return BadRequest("No file uploaded or file is empty.");
            }

            try
            {

                var extension = Path.GetExtension(file.FileName);
                if (extension.ToLower() != ".xlsx")
                {
                    return BadRequest("Only .xlsx files are supported.");
                }

                using var stream = new MemoryStream();
                await file.CopyToAsync(stream);
                stream.Position = 0;

                using var package = new OfficeOpenXml.ExcelPackage(stream);
                var worksheet = package.Workbook.Worksheets[0];
                var rowCount = worksheet.Dimension.Rows;
                var colCount = worksheet.Dimension.Columns;

                var requiredFields = new List<string>
        {
           "Vendor Code *",
           "Plant *",
           "Short Name for Amendment *",
            "Docusign Yes/No *",
            "APP Contracting Focal *",
              "Global PACE Eligibility *",
            "PACE Workable Status *",
            "DASH Workable Status *",
             "Consigned *",
        "Serialization Supplier *",
        };

   

              

                var valiPlants = new HashSet<string> { "4060", "4070", "4030", "4020" };
                var YesNovalidation = new HashSet<string> { "Yes", "No" };

                var ConsignedandSeriealizationvalues = new HashSet<string> { "Yes", "No", "N/A, Non-PACE Supplier" };
                var GSTAgencyValidation = new HashSet<string> { "Completed", "Not Required", "Pending" };

                var WorkableStatusValidation = new HashSet<string> { "Yes", "No", "No, New Adds on Hold", "Yes, Pending Set Up" };

                var GolbalPcaeeligibleValidation = new HashSet<string> { "Eligible", "Eligible but not onboarded", "Not Eligible, POR not aligned", "N/A, Non-PACE Supplier" };
                ExcelPackage.LicenseContext = LicenseContext.NonCommercial;
                var headers = new List<string>();
                var headerToIndex = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);

                for (int col = 1; col <= colCount; col++)
                {
                    var header = worksheet.Cells[1, col].Text.Trim();
                    if (!string.IsNullOrEmpty(header))
                    {
                        headers.Add(header);
                    }
                    else
                    {
                        colCount = colCount - 1;
                    }
                    
                    if (!string.IsNullOrWhiteSpace(header))
                    {
                        headerToIndex[header] = col;
                    }
                }

                if (!requiredFields.All(field => headerToIndex.ContainsKey(field)))
                {
                    return BadRequest("The uploaded file does not contain all required fields.");
                }

                var dataTable = new DataTable();
                foreach (var header in headers)
                {

                   dataTable.Columns.Add(header);
   
                }

                for (int row = 2; row <= rowCount; row++)
                {
                    bool isRowEmpty = true;
                    for (int col = 1; col <= colCount; col++)
                    {
                        if (!string.IsNullOrWhiteSpace(worksheet.Cells[row, col].Text))
                        {
                            isRowEmpty = false;
                            break;
                        }
                    }

                    if (isRowEmpty)
                    {
                        continue; // Skip fully empty rows
                    }

                    // Validate required fields are not empty
                    foreach (var field in requiredFields)
                    {
                        var colIndex = headerToIndex[field];
                        var value = worksheet.Cells[row, colIndex].Text?.Trim();
                        if (string.IsNullOrWhiteSpace(value))
                        {
                            return BadRequest(new { message = $"Missing data in required column '{field}' at row {row}." });
                        }

                        // Validate allowed values
                        if (field.Equals("Plant *", StringComparison.OrdinalIgnoreCase) && !valiPlants.Contains(value))
                        {
                            return BadRequest($"Invalid Plant* value '{value}' at row {row}. Allowed values: {string.Join(", ", valiPlants)}");
                        }

                        if (field.Equals("Docusign *", StringComparison.OrdinalIgnoreCase) && !YesNovalidation.Contains(value))
                        {
                            return BadRequest($"Invalid Docusign value '{value}' at row {row}. Allowed values: {string.Join(", ", YesNovalidation)}");
                        }

                        if (field.Equals("PACE Workable Status *", StringComparison.OrdinalIgnoreCase) && !WorkableStatusValidation.Contains(value))
                        {
                            return BadRequest($"Invalid PACE Workable Status value '{value}' at row {row}. Allowed values: {string.Join(", ", WorkableStatusValidation)}");
                        }

                        if (field.Equals("DASH  Workable Status *", StringComparison.OrdinalIgnoreCase) && !WorkableStatusValidation.Contains(value))
                        {
                            return BadRequest($"Invalid DASH  Workable Status value '{value}' at row {row}. Allowed values: {string.Join(", ", WorkableStatusValidation)}");
                        }

                        if (field.Equals("Global PACE Eligibility *", StringComparison.OrdinalIgnoreCase) && !GolbalPcaeeligibleValidation.Contains(value))
                        {
                            return BadRequest($"Invalid Global PACE Eligibility value '{value}' at row {row}. Allowed values: {string.Join(", ", GolbalPcaeeligibleValidation)}");
                        }

                        if (field.Equals("Consigned *", StringComparison.OrdinalIgnoreCase) && !ConsignedandSeriealizationvalues.Contains(value))
                        {
                            return BadRequest($"Invalid Consigned* value '{value}' at row {row}. Allowed values: {string.Join(", ", ConsignedandSeriealizationvalues)}");
                        }

                        if (field.Equals("Serialization Supplier *", StringComparison.OrdinalIgnoreCase) && !ConsignedandSeriealizationvalues.Contains(value))
                        {
                            return BadRequest($"Invalid Serialization Supplier* value '{value}' at row {row}. Allowed values: {string.Join(", ", ConsignedandSeriealizationvalues)}");
                        }

                    }

                    // Add row to DataTable
                    var dataRow = dataTable.NewRow();
                    for (int col = 1; col <= colCount; col++)
                    {
                        dataRow[col - 1] = worksheet.Cells[row, col].Text?.Trim();
                    }
                    dataTable.Rows.Add(dataRow);
                }

                if (dataTable.Rows.Count == 0)
                {
                    return BadRequest("Excel file contains no valid data rows.");
                }

                using var sqlConnection = new SqlConnection(_unitOfWork.SqlConnectionString);
                await sqlConnection.OpenAsync();
                String GUID = Guid.NewGuid().ToString();
                using var cmd = new SqlCommand("dbo.USP_APPC_MassUpload", sqlConnection)
                {
                    CommandType = CommandType.StoredProcedure,
                    CommandTimeout = 340
                };

                cmd.Parameters.AddWithValue("@ExcelData", dataTable);
                cmd.Parameters.AddWithValue("@UserID", await _unitOfWork.Users.GetUserName());
                cmd.Parameters.AddWithValue("@flag", '1');
                cmd.Parameters.AddWithValue("@GUID", GUID);

                var outFlag = cmd.Parameters.Add("@outflag", SqlDbType.VarChar, 1000);
                outFlag.Direction = ParameterDirection.Output;

                DataTable resultTable = await _unitOfWork.DB.GetDataTable(cmd); ;
                var result = outFlag.Value.ToString();

                if (result == "Successfully Validated.")
                {
                    var supplierList = resultTable.AsEnumerable()
                       .Select(row => resultTable.Columns.Cast<DataColumn>()
                           .ToDictionary(col => col.ColumnName, col => row[col])
                       ).ToList();

                    return Ok(supplierList);

                }
                else
                {

                    var supplierListerror = resultTable.AsEnumerable()
                      .Select(row => resultTable.Columns.Cast<DataColumn>()
                          .ToDictionary(col => col.ColumnName, col => row[col])
                      ).ToList();



                    return BadRequest(new
                    {
                        message = result,
                        errors = supplierListerror
                    });
                }
            }
            catch (Exception ex)
            {
                return BadRequest($"An error occurred: {ex.Message}");
            }
        }


        [HttpPost]
        public async Task<IActionResult> MassuploadCFUpdateValidation(IFormFile file)
        {
            if (file == null || file.Length == 0)
            {
                return BadRequest("No file uploaded or file is empty.");
            }

            try
            {

                var extension = Path.GetExtension(file.FileName);
                if (extension.ToLower() != ".xlsx")
                {
                    return BadRequest("Only .xlsx files are supported.");
                }

                using var stream = new MemoryStream();
                await file.CopyToAsync(stream);
                stream.Position = 0;

                using var package = new OfficeOpenXml.ExcelPackage(stream);
                var worksheet = package.Workbook.Worksheets[0];
                var rowCount = worksheet.Dimension.Rows;
                var colCount = worksheet.Dimension.Columns;

                var requiredFields = new List<string>
        {
           "Vendor Code *",
           "Plant *",
           "Short Name for Amendment *",
            "Docusign Yes/No *",
            "APP Contracting Focal *",
              "Global PACE Eligibility *",
            "PACE Workable Status *",
            "DASH Workable Status *",
             "Consigned *",
        "Serialization Supplier *",
        };





                var valiPlants = new HashSet<string> { "4060", "4070", "4030", "4020" };
                var YesNovalidation = new HashSet<string> { "Yes", "No" };
                var ConsignedandSeriealizationvalues = new HashSet<string> { "Yes", "No", "N/A, Non-PACE Supplier" };

                var GSTAgencyValidation = new HashSet<string> { "Completed", "Not Required", "Pending Sign" };

                var WorkableStatusValidation = new HashSet<string> { "Yes", "No", "No, New Adds on Hold", "Yes, Pending Set Up" };

                var GolbalPcaeeligibleValidation = new HashSet<string> { "Eligible", "Eligible but not onboarded", "Not Eligible, POR not aligned", "N/A, Non-PACE Supplier" };
                ExcelPackage.LicenseContext = LicenseContext.NonCommercial;
                var headers = new List<string>();
                var headerToIndex = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);

                for (int col = 1; col <= colCount; col++)
                {
                    var header = worksheet.Cells[1, col].Text.Trim();
                    if (!string.IsNullOrEmpty(header)){
                        headers.Add(header);
                    }
                    else
                    {
                        colCount = colCount - 1;
                    }
                    if (!string.IsNullOrEmpty(header))
                    {
                        headerToIndex[header] = col;
                    }
                }

                if (!requiredFields.All(field => headerToIndex.ContainsKey(field)))
                {
                    return BadRequest("The uploaded file does not contain all required fields.");
                }

                var dataTable = new DataTable();
                foreach (var header in headers)
                {

                    dataTable.Columns.Add(header);

                }

                for (int row = 2; row <= rowCount; row++)
                {
                    bool isRowEmpty = true;
                    for (int col = 1; col <= colCount; col++)
                    {
                        if (!string.IsNullOrWhiteSpace(worksheet.Cells[row, col].Text))
                        {
                            isRowEmpty = false;
                            break;
                        }
                    }

                    if (isRowEmpty)
                    {
                        continue; // Skip fully empty rows
                    }

                    // Validate required fields are not empty
                    foreach (var field in requiredFields)
                    {
                        var colIndex = headerToIndex[field];
                        var value = worksheet.Cells[row, colIndex].Text?.Trim();
                        if (string.IsNullOrWhiteSpace(value))
                        {
                            return BadRequest(new { message = $"Missing data in required column '{field}' at row {row}." });
                        }

                        // Validate allowed values
                        if (field.Equals("Plant *", StringComparison.OrdinalIgnoreCase) && !valiPlants.Contains(value))
                        {
                            return BadRequest($"Invalid Plant* value '{value}' at row {row}. Allowed values: {string.Join(", ", valiPlants)}");
                        }

                        if (field.Equals("Docusign *", StringComparison.OrdinalIgnoreCase) && !YesNovalidation.Contains(value))
                        {
                            return BadRequest($"Invalid Docusign value '{value}' at row {row}. Allowed values: {string.Join(", ", YesNovalidation)}");
                        }

                        if (field.Equals("PACE Workable Status *", StringComparison.OrdinalIgnoreCase) && !WorkableStatusValidation.Contains(value))
                        {
                            return BadRequest($"Invalid PACE Workable Status value '{value}' at row {row}. Allowed values: {string.Join(", ", WorkableStatusValidation)}");
                        }

                        if (field.Equals("DASH  Workable Status *", StringComparison.OrdinalIgnoreCase) && !WorkableStatusValidation.Contains(value))
                        {
                            return BadRequest($"Invalid DASH  Workable Status value '{value}' at row {row}. Allowed values: {string.Join(", ", WorkableStatusValidation)}");
                        }

                        if (field.Equals("Global PACE Eligibility *", StringComparison.OrdinalIgnoreCase) && !GolbalPcaeeligibleValidation.Contains(value))
                        {
                            return BadRequest($"Invalid Global PACE Eligibility value '{value}' at row {row}. Allowed values: {string.Join(", ", GolbalPcaeeligibleValidation)}");
                        }

                        if (field.Equals("Consigned *", StringComparison.OrdinalIgnoreCase) && !ConsignedandSeriealizationvalues.Contains(value))
                        {
                            return BadRequest($"Invalid Consigned * value '{value}' at row {row}. Allowed values: {string.Join(", ", ConsignedandSeriealizationvalues)}");
                        }

                        if (field.Equals("Serialization Supplier *", StringComparison.OrdinalIgnoreCase) && !ConsignedandSeriealizationvalues.Contains(value))
                        {
                            return BadRequest($"Invalid Serialization Supplier* value '{value}' at row {row}. Allowed values: {string.Join(", ", ConsignedandSeriealizationvalues)}");
                        }

                    }

                    // Add row to DataTable
                    var dataRow = dataTable.NewRow();
                    for (int col = 1; col <= colCount; col++)
                    {
                        dataRow[col - 1] = worksheet.Cells[row, col].Text?.Trim();
                    }
                    dataTable.Rows.Add(dataRow);
                }

                if (dataTable.Rows.Count == 0)
                {
                    return BadRequest("Excel file contains no valid data rows.");
                }

                using var sqlConnection = new SqlConnection(_unitOfWork.SqlConnectionString);
                await sqlConnection.OpenAsync();
                String GUID = Guid.NewGuid().ToString();
                using var cmd = new SqlCommand("dbo.USP_APPC_MassUpload", sqlConnection)
                {
                    CommandType = CommandType.StoredProcedure,
                    CommandTimeout = 340
                };

                cmd.Parameters.AddWithValue("@ExcelData", dataTable);
                cmd.Parameters.AddWithValue("@UserID", await _unitOfWork.Users.GetUserName());
                cmd.Parameters.AddWithValue("@flag", '3');
                cmd.Parameters.AddWithValue("@GUID", GUID);

                var outFlag = cmd.Parameters.Add("@outflag", SqlDbType.VarChar, 1000);
                outFlag.Direction = ParameterDirection.Output;

                DataTable resultTable = await _unitOfWork.DB.GetDataTable(cmd); ;
                var result = outFlag.Value.ToString();

                if (result == "Successfully Validated.")
                {
                    var supplierList = resultTable.AsEnumerable()
                       .Select(row => resultTable.Columns.Cast<DataColumn>()
                           .ToDictionary(col => col.ColumnName, col => row[col])
                       ).ToList();

                    return Ok(supplierList);

                }
                else
                {

                    var supplierListerror = resultTable.AsEnumerable()
                      .Select(row => resultTable.Columns.Cast<DataColumn>()
                          .ToDictionary(col => col.ColumnName, col => row[col])
                      ).ToList();



                    return BadRequest(new
                    {
                        message = result,
                        errors = supplierListerror
                    });
                }
            }
            catch (Exception ex)
            {
                return BadRequest($"An error occurred: {ex.Message}");
            }
        }



        [HttpPost]
        public async Task<IActionResult> UpdateMassUpload(MasssuploadInsert formdata)
        {
            if (formdata == null || formdata.TempIds.Length <= 0)
            {
                return BadRequest("Select Any one record.");
            }

            string TempIds = string.Empty;

            if (formdata.TempIds.Length > 0)
            {
                TempIds = string.Join("|", formdata.TempIds);
            }
            string userName = await _unitOfWork.Users.GetUserName();

            using (SqlConnection sqlConnection = new SqlConnection(_unitOfWork.SqlConnectionString))
            {
                try
                {
                    SqlCommand sqlCommand = new SqlCommand("[dbo].[USP_APPC_MassUpload]", sqlConnection);
                    sqlCommand.CommandType = CommandType.StoredProcedure;

                    sqlCommand.Parameters.AddWithValue("@TempIds", TempIds);
                    sqlCommand.Parameters.AddWithValue("@GUID", formdata.GUID);
                    sqlCommand.Parameters.AddWithValue("@UserID", userName);
                    sqlCommand.Parameters.AddWithValue("@Flag", 4);

                    SqlParameter outflagParameter = sqlCommand.Parameters.Add("@outflag", SqlDbType.NVarChar, 4000);
                    outflagParameter.Direction = ParameterDirection.Output;

                    await sqlConnection.OpenAsync();
                    await _unitOfWork.DB.GetDataTable(sqlCommand);

                    string outflag = outflagParameter.Value?.ToString();

                    if (!string.IsNullOrEmpty(outflag))
                    {
                        if (outflag.Contains("Request Updated Sucessfully", StringComparison.OrdinalIgnoreCase))
                            return Ok(outflag);
                        else
                            return BadRequest(outflag);
                    }
                    else
                    {
                        return BadRequest("Some error occurred while Updating data.");
                    }
                }
                catch (Exception ex)
                {
                    return BadRequest(ex.Message);
                }
                finally
                {
                    sqlConnection.Close();
                }
            }
        }

        [HttpPost]
        public async Task<IActionResult> UpdateAPPFocalMassUpload(MasssuploadInsert formdata)
        {
            if (formdata == null || formdata.TempIds.Length <= 0)
            {
                return BadRequest("Select Any one record.");
            }

            string TempIds = string.Empty;

            if (formdata.TempIds.Length > 0)
            {
                TempIds = string.Join("|", formdata.TempIds);
            }
            string userName = await _unitOfWork.Users.GetUserName();

            using (SqlConnection sqlConnection = new SqlConnection(_unitOfWork.SqlConnectionString))
            {
                try
                {
                    SqlCommand sqlCommand = new SqlCommand("[dbo].[USP_APPC_MassUpload]", sqlConnection);
                    sqlCommand.CommandType = CommandType.StoredProcedure;

                    sqlCommand.Parameters.AddWithValue("@TempIds", TempIds);
                    sqlCommand.Parameters.AddWithValue("@GUID", formdata.GUID);
                    sqlCommand.Parameters.AddWithValue("@UserID", userName);
                    sqlCommand.Parameters.AddWithValue("@Flag", 6);

                    SqlParameter outflagParameter = sqlCommand.Parameters.Add("@outflag", SqlDbType.NVarChar, 4000);
                    outflagParameter.Direction = ParameterDirection.Output;

                    await sqlConnection.OpenAsync();
                    await _unitOfWork.DB.GetDataTable(sqlCommand);

                    string outflag = outflagParameter.Value?.ToString();

                    if (!string.IsNullOrEmpty(outflag))
                    {
                        if (outflag.Contains("Request Updated Sucessfully", StringComparison.OrdinalIgnoreCase))
                            return Ok(outflag);
                        else
                            return BadRequest(outflag);
                    }
                    else
                    {
                        return BadRequest("Some error occurred while Updating data.");
                    }
                }
                catch (Exception ex)
                {
                    return BadRequest(ex.Message);
                }
                finally
                {
                    sqlConnection.Close();
                }
            }
        }


        [HttpPost]
        public async Task<IActionResult> APPFUpdateValidation(IFormFile file)
        {
            if (file == null || file.Length == 0)
            {
                return BadRequest("No file uploaded or file is empty.");
            }

            try
            {

                var extension = Path.GetExtension(file.FileName);
                if (extension.ToLower() != ".xlsx")
                {
                    return BadRequest("Only .xlsx files are supported.");
                }

                using var stream = new MemoryStream();
                await file.CopyToAsync(stream);
                stream.Position = 0;

                using var package = new OfficeOpenXml.ExcelPackage(stream);
                var worksheet = package.Workbook.Worksheets[0];
                var rowCount = worksheet.Dimension.Rows;
                var colCount = worksheet.Dimension.Columns;

                var requiredFields = new List<string>
                        {
                           "Vendor Code *",
                        "APP Focal",
                        };





              
                ExcelPackage.LicenseContext = LicenseContext.NonCommercial;
                var headers = new List<string>();
                var headerToIndex = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);

                for (int col = 1; col <= colCount; col++)
                {
                    var header = worksheet.Cells[1, col].Text.Trim();
                    if (!string.IsNullOrEmpty(header))
                    {
                        headers.Add(header);
                    }
                    else
                    {
                        colCount = colCount - 1;
                    }
                    
                    if (!string.IsNullOrWhiteSpace(header))
                    {
                        headerToIndex[header] = col;
                    }
                }

                if (!requiredFields.All(field => headerToIndex.ContainsKey(field)))
                {
                    return BadRequest("The uploaded file does not contain all required fields.");
                }

                var dataTable = new DataTable();
                foreach (var header in headers)
                {

                    dataTable.Columns.Add(header);

                }

                for (int row = 2; row <= rowCount; row++)
                {
                    bool isRowEmpty = true;
                    for (int col = 1; col <= colCount; col++)
                    {
                        if (!string.IsNullOrWhiteSpace(worksheet.Cells[row, col].Text))
                        {
                            isRowEmpty = false;
                            break;
                        }
                    }

                    if (isRowEmpty)
                    {
                        continue; // Skip fully empty rows
                    }

                    // Validate required fields are not empty
                    foreach (var field in requiredFields)
                    {
                        var colIndex = headerToIndex[field];
                        var value = worksheet.Cells[row, colIndex].Text?.Trim();
                        if (string.IsNullOrWhiteSpace(value))
                        {
                            return BadRequest(new { message = $"Missing data in required column '{field}' at row {row}." });
                        }
                    }

                    // Add row to DataTable
                    var dataRow = dataTable.NewRow();
                    for (int col = 1; col <= colCount; col++)
                    {
                        dataRow[col - 1] = worksheet.Cells[row, col].Text?.Trim();
                    }
                    dataTable.Rows.Add(dataRow);
                }

                if (dataTable.Rows.Count == 0)
                {
                    return BadRequest("Excel file contains no valid data rows.");
                }

                using var sqlConnection = new SqlConnection(_unitOfWork.SqlConnectionString);
                await sqlConnection.OpenAsync();
                String GUID = Guid.NewGuid().ToString();
                using var cmd = new SqlCommand("dbo.USP_APPC_MassUpload", sqlConnection)
                {
                    CommandType = CommandType.StoredProcedure,
                    CommandTimeout = 340
                };

                cmd.Parameters.AddWithValue("@ExcelDataAPPFocalUpdate", dataTable);
                cmd.Parameters.AddWithValue("@UserID", await _unitOfWork.Users.GetUserName());
                cmd.Parameters.AddWithValue("@flag", '5');
                cmd.Parameters.AddWithValue("@GUID", GUID);

                var outFlag = cmd.Parameters.Add("@outflag", SqlDbType.VarChar, 1000);
                outFlag.Direction = ParameterDirection.Output;

                DataTable resultTable = await _unitOfWork.DB.GetDataTable(cmd); ;
                var result = outFlag.Value.ToString();

                if (result == "Successfully Validated.")
                {
                    var supplierList = resultTable.AsEnumerable()
                       .Select(row => resultTable.Columns.Cast<DataColumn>()
                           .ToDictionary(col => col.ColumnName, col => row[col])
                       ).ToList();

                    return Ok(supplierList);

                }
                else
                {

                    var supplierListerror = resultTable.AsEnumerable()
                      .Select(row => resultTable.Columns.Cast<DataColumn>()
                          .ToDictionary(col => col.ColumnName, col => row[col])
                      ).ToList();



                    return BadRequest(new
                    {
                        message = result,
                        errors = supplierListerror
                    });
                }
            }
            catch (Exception ex)
            {
                return BadRequest($"An error occurred: {ex.Message}");
            }
        }



        [HttpPost]
        public async Task<IActionResult> InsertMassUpload(MasssuploadInsert formdata)
        {
            if (formdata == null || formdata.TempIds.Length <= 0)
            {
                return BadRequest("Select Any one record.");
            }

            string TempIds = string.Empty;

            if (formdata.TempIds.Length > 0)
            {
                TempIds = string.Join("|", formdata.TempIds);
            }
            string userName = await _unitOfWork.Users.GetUserName();

            using (SqlConnection sqlConnection = new SqlConnection(_unitOfWork.SqlConnectionString))
            {
                try
                {
                    SqlCommand sqlCommand = new SqlCommand("[dbo].[USP_APPC_MassUpload]", sqlConnection);
                    sqlCommand.CommandType = CommandType.StoredProcedure;

                    sqlCommand.Parameters.AddWithValue("@TempIds", TempIds);
                    sqlCommand.Parameters.AddWithValue("@GUID", formdata.GUID);
                    sqlCommand.Parameters.AddWithValue("@UserID", userName);
                    sqlCommand.Parameters.AddWithValue("@Flag", 2);

                    SqlParameter outflagParameter = sqlCommand.Parameters.Add("@outflag", SqlDbType.NVarChar, 4000);
                    outflagParameter.Direction = ParameterDirection.Output;

                    await sqlConnection.OpenAsync();
                    await _unitOfWork.DB.GetDataTable(sqlCommand);

                    string outflag = outflagParameter.Value?.ToString();

                    if (!string.IsNullOrEmpty(outflag))
                    {
                        if (outflag.Contains("Request Added Sucessfully", StringComparison.OrdinalIgnoreCase))
                            return Ok(outflag);
                        else
                            return BadRequest(outflag);
                    }
                    else
                    {
                        return BadRequest("Some error occurred while inserting data.");
                    }
                }
                catch (Exception ex)
                {
                    return BadRequest(ex.Message);
                }
                finally
                {
                    sqlConnection.Close();
                }
            }
        }

        [HttpGet("{fileName}")]
        public async Task<IActionResult> DownloadExport(string fileName)
        {
            try
            {
                string filePath = Path.Combine(_unitOfWork.ExportPath, fileName);
                return File(System.IO.File.ReadAllBytes(filePath), "application/octet-stream", fileName);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }


        [HttpGet("{type}")]
        public async Task<IActionResult> DownloadTemplate(string type)
        {
            ExcelPackage.LicenseContext = LicenseContext.NonCommercial;

            string templateFileName = "";
            string sheetName = string.Empty; // main sheet
            string hiddenSheetName = string.Empty; // your template's hidden sheet name

            // Identify template
            if (type?.ToLower() == "appcontracting")
            {
                templateFileName = "Contracting Focal Template.xlsx";
                sheetName = "Contracting Focal Template";
                hiddenSheetName = "List for drop down menu";
            }
               
            else if (type?.ToLower() == "appfocal")
            {
                templateFileName = "APP Focal Template.xlsx";
                sheetName = "APP Focal Template";
                hiddenSheetName = "List for drop down menu ";
            }
              
            else
                return BadRequest("Invalid template type");



            FileInfo fileInfo = new FileInfo(_unitOfWork.TemplatePath + @"\" + templateFileName);

            ExcelPackage package = new ExcelPackage(fileInfo);

            ExcelWorksheet hiddenSheet = package.Workbook.Worksheets[hiddenSheetName];

            ExcelWorksheet mainSheet = package.Workbook.Worksheets[sheetName];



            // Clear old dropdown values
            // hiddenSheet.Columns[3].Clear();  // Column C
            //-------------------------------------------------------------------
            // 1️⃣ APP CONTRACTING FOCAL TEMPLATE
            //-------------------------------------------------------------------
            if (type.ToLower() == "appcontracting")
            {
                DataTable contractingUsers = await GetAllUserRoles("APPContractingFocal");


                // Write values into HiddenSheet COLUMN C
                for (int i = 0; i < contractingUsers.Rows.Count; i++)
                    hiddenSheet.Cells[i + 1, 3].Value = contractingUsers.Rows[i]["User_Name"];  // Col C = index 3

               

                // Set dropdown in main sheet column L (L2:L500)
                var dv = mainSheet.DataValidations.AddListValidation("L2:L500");
                dv.Formula.ExcelFormula = $"'{hiddenSheetName}'!$C$1:$C${contractingUsers.Rows.Count}";
            }

            //-------------------------------------------------------------------
            // 2️⃣ APP FOCAL TEMPLATE
            //-------------------------------------------------------------------
            else if (type.ToLower() == "appfocal")
            {
                DataTable focalUsers = await GetAllUserRoles("APPFocal");
              

                // Write values into HiddenSheet COLUMN A
                for (int i = 0; i < focalUsers.Rows.Count; i++)
                    hiddenSheet.Cells[i + 1, 1].Value = focalUsers.Rows[i]["User_Name"];  // Col C = index 3

                // Set dropdown in main sheet column C (C2:C500)
                var dv = mainSheet.DataValidations.AddListValidation("C2:C500");
                dv.Formula.ExcelFormula = $"'{hiddenSheetName}'!$A$1:$A${focalUsers.Rows.Count}";
            }

            //-------------------------------------------------------------------

            return File(
                package.GetAsByteArray(),
              "application/octet-stream",
                templateFileName
            );
        }


        [HttpGet]
        public async Task<DataTable> GetAllUserRoles( string UserRole)
        {
            using SqlConnection sqlConnection = new SqlConnection(_unitOfWork.SqlConnectionString);
            string userID = await _unitOfWork.Users.GetUserID();
            try
            {
                using SqlCommand sqlCommand = new SqlCommand("[dbo].[USP_APPC_UserRoles_CRUD]", sqlConnection);
                sqlCommand.CommandType = CommandType.StoredProcedure;
                sqlCommand.Parameters.AddWithValue("@flag", UserRole);
                sqlCommand.Parameters.AddWithValue("@userID", userID);
                SqlParameter outflag = sqlCommand.Parameters.Add("@outflag", SqlDbType.NVarChar, 4000);

                sqlConnection.Open();


                DataTable dataTable = await _unitOfWork.DB.GetDataTable(sqlCommand);
                string result = outflag?.Value?.ToString();

                if (dataTable != null && dataTable.Rows.Count > 0)
                {
                    return dataTable;
                }
                else
                {
                    throw new Exception("No Data ");
                }
              
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }


        [HttpPost]
        public async Task<IActionResult> GetUserChangeLog([FromBody] UserChangeLogRequest request)
        {
            if (request == null || request.UniqueIds == null || !request.UniqueIds.Any())
            {
                return BadRequest("At least one UniqueId is required.");
            }

            using SqlConnection sqlConnection = new SqlConnection(_unitOfWork.SqlConnectionString);
            try
            {
                using SqlCommand sqlCommand = new SqlCommand("[dbo].[USP_APPC_GetUserChangeLog]", sqlConnection);
                sqlCommand.CommandType = CommandType.StoredProcedure;
                
                sqlCommand.Parameters.AddWithValue("@UniqueIDs", request.UniqueIds != null && request.UniqueIds.Any()
                    ? string.Join("|", request.UniqueIds)
                    : (object)DBNull.Value);
                sqlCommand.Parameters.AddWithValue("@flag", 1);

                SqlParameter outflag = sqlCommand.Parameters.Add("@outflag", SqlDbType.NVarChar, 4000);
                outflag.Direction = ParameterDirection.Output;

                await sqlConnection.OpenAsync();
                DataTable dataTable = await _unitOfWork.DB.GetDataTable(sqlCommand);
                string result = outflag?.Value?.ToString();

                if (dataTable != null && dataTable.Rows.Count > 0)
                {
                    var changeLogData = dataTable.AsEnumerable()
                        .Select(row => dataTable.Columns.Cast<DataColumn>()
                            .ToDictionary(col => col.ColumnName, col => row[col])
                        ).ToList();

                    return Ok(changeLogData);
                }
                else if (!string.IsNullOrWhiteSpace(result))
                {
                    return BadRequest(result);
                }
                else
                {
                    return NotFound("No change log data found for the specified UniqueId(s).");
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"An error occurred while fetching change log data: {ex.Message}");
            }
            finally
            {
                sqlConnection.Close();
            }
        }
    }
}