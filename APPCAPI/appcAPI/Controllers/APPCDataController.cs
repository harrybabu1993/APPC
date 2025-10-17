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
        public async Task<IActionResult> GetAPPCSupplierList(SupplierFilterModel filters)
        {
            try
            {
                using SqlConnection sqlConnection = new SqlConnection(_unitOfWork.SqlConnectionString);
                await sqlConnection.OpenAsync();

                using SqlCommand sqlCommand = new SqlCommand("[dbo].[USP_APPC_GetAPPCSupplierList]", sqlConnection)
                {
                    CommandType = CommandType.StoredProcedure
                };

                // Required flag
                sqlCommand.Parameters.AddWithValue("@Flag", 1);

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

                SqlParameter outflag = sqlCommand.Parameters.Add("@outflag", SqlDbType.NVarChar, 4000);
                outflag.Direction = ParameterDirection.Output;

                DataTable dataTable = await _unitOfWork.DB.GetDataTable(sqlCommand);
                string result = outflag?.Value?.ToString();

                if (dataTable != null && dataTable.Rows.Count > 0)
                {
                    // Convert DataTable to clean JSON array
                    var supplierList = dataTable.AsEnumerable()
                        .Select(row => dataTable.Columns.Cast<DataColumn>()
                            .ToDictionary(col => col.ColumnName, col => row[col])
                        ).ToList();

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


                    using (SqlCommand sqlCommand = new SqlCommand("[GSCA_SWP_APPS].[USP_APPC_Create_Update_Request]", sqlConnection))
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

                using SqlCommand sqlCommand = new SqlCommand("[GSCA_SWP_APPS].[USP_APPC_Create_Update_Request]", sqlConnection)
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

                using SqlCommand sqlCommand = new SqlCommand("[GSCA_SWP_APPS].[USP_APPC_Create_Update_Request]", sqlConnection)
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
                sqlCommand.Parameters.AddWithValue("@GlobalPACEEligibility", formdata.Global_Pace_Eligibility);
                sqlCommand.Parameters.AddWithValue("@Consigned", formdata.Consigned);
                sqlCommand.Parameters.AddWithValue("@Comments", formdata.Comments);
                sqlCommand.Parameters.AddWithValue("@PACELiabilityTerm", formdata.Pace_liability_Term);
                sqlCommand.Parameters.AddWithValue("@DASHLiabilityTerm", formdata.Dash_liability_Term);
                sqlCommand.Parameters.AddWithValue("@PACELT4060", formdata.PaceLT?._4060);
                sqlCommand.Parameters.AddWithValue("@PACELT4070", formdata.PaceLT?._4070);
                sqlCommand.Parameters.AddWithValue("@PACELT4080", formdata.PaceLT?._4080);
                sqlCommand.Parameters.AddWithValue("@PACELT4090", formdata.PaceLT?._4090);
                sqlCommand.Parameters.AddWithValue("@DASHLT4060", formdata.DashLT?._4060);
                sqlCommand.Parameters.AddWithValue("@DASHLT4070", formdata.DashLT?._4070);
                sqlCommand.Parameters.AddWithValue("@DASHLT4080", formdata.DashLT?._4080);
                sqlCommand.Parameters.AddWithValue("@DASHLT4090", formdata.DashLT?._4090);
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
            if (formdata == null || formdata.UniqueIDs.Length<=0)
            {
                return BadRequest("UniqueID cannot be null or empty.");
            }
            
            string uniqueIDs=string.Empty;

            if (formdata.UniqueIDs.Length > 0)
            {
                uniqueIDs=string.Join("|",formdata.UniqueIDs);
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
                uniqueIDs = string.Join("|",UniqueIDs);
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

    }
}