using appcAPI.UnitWork;
using OfficeOpenXml;
using OfficeOpenXml.Style;
using System.Data;

namespace appcAPI.Services
{
    public class ExportService
    {
        public readonly IUnitOfWork _unitOfWork;
        public ExportService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        private static Dictionary<string, string> PopulateFieldMappings()
        {
            Dictionary<string, string> dic = new Dictionary<string, string>();
            dic.Add("Active Status", "Status");
            dic.Add("Vendor Code", "VendorCode");
            dic.Add("Vendor Name", "VendorName");
            dic.Add("Plant", "Plant");
            dic.Add("Unique ID", "UniqueID");
            dic.Add("PACE/DASH Agreement Signed", "pace_dash_agreement_signed");
            dic.Add("OA #", "OA");
            dic.Add("PACE SA #", "PaceSA");
            dic.Add("PACE2 SA #", "PaceSA1");
            dic.Add("DASH SA #", "DashSA");
            dic.Add("4060 GST Agency Status", "GST_Agency_Status");
            dic.Add("APP Contracting Focal", "Pace_Dash_Contracting_Focal");
            dic.Add("SAM", "SAM");
            dic.Add("SBM", "SBM");
            dic.Add("Region", "Region");
            dic.Add("Supplier Shipping Location", "Supplier_shipping_location");
            dic.Add("PACE LT", "Pace_LT");
            dic.Add("DASH LT", "Dash_LT");
            dic.Add("PACE Workable Status", "Pace_Workable_Status");
            dic.Add("DASH Workable Status", "Dash_Workable_Status");
            dic.Add("Global PACE Eligibility", "Global_Pace_Eligibility");
            dic.Add("Consigned", "Consigned");
            dic.Add("Serialization Supplier", "Serialization_Supplier");
            dic.Add("Short Name for Amendment", "Short_name_for_ammendement");
            dic.Add("Docusign Yes/No", "Docusign");
            dic.Add("PACE CWID", "Pace_CWID");
            dic.Add("DASH CWID", "Dash_CWID");
            dic.Add("PACE Liability Term", "Pace_liability_Term");
            dic.Add("DASH Liability Term", "Dash_liability_Term");
            dic.Add("PACT Yes/No", "Pact");
            dic.Add("Contracting Comment", "Comments");
            dic.Add("APP Focal", "App_Focal");
            dic.Add("Supplier Hierarchy Status Eligibility", "Supplier_Status_Eligibility");
            dic.Add("Supplier Hierarchy Status", "VendorStatus");
            dic.Add("Strategy Segment", "Strategy_Segment");
            dic.Add("Created By", "Created_By");
            dic.Add("Created Date", "Created_Date");
            dic.Add("Updated By", "Updated_By");
            dic.Add("Updated Date", "Updated_Date");
            dic.Add("Location/Region/LT Modified by Focal", "Modefied_By_Focal");
            return dic;
        }


        public async Task<string> CreateExport(DataTable dataTable, string fileType)
        {

            try
            {

                       Dictionary<string, string> dc = new Dictionary<string, string>();
                        dc = PopulateFieldMappings();

                        foreach (var v in dc.Values)
                        {
                            for (int i = 0; i < dataTable.Columns.Count; i++)
                            {
                                if (v == dataTable.Columns[i].ToString())
                                {

                            dataTable.Columns[i].ColumnName = dc.Where(x => x.Value.Contains(dataTable.Columns[i].ToString())).Select(x => x.Key).FirstOrDefault();
                                    
                                  
                                    break;
                                }
                            }
                        }






                string fileExportPath = _unitOfWork.ExportPath;
                string fileName = string.Empty;
                string userID = await _unitOfWork.Users.GetUserID();
                string guid = Guid.NewGuid().ToString();
                if (!Directory.Exists(fileExportPath))
                {
                    Directory.CreateDirectory(fileExportPath);
                }
                fileName = "APPC " + fileType + " " + guid + ".xlsx";

                string fullPath = Path.Combine(fileExportPath, fileName);
                var files = Directory.GetFiles(fileExportPath);

                foreach (var file in files)
                {
                    var deleteFileinfo = new FileInfo(file);
                    if (deleteFileinfo.CreationTime < DateTime.Now.AddDays(-1))
                    {
                        deleteFileinfo.Delete();

                    }
                }

                FileInfo fileInfo = new FileInfo(fullPath);
                if (fileInfo.Exists)
                {
                    fileInfo.Delete();
                }







                ExcelPackage excelPackage = new ExcelPackage();
                ExcelPackage.LicenseContext = LicenseContext.NonCommercial;
                ExcelWorksheet ew = excelPackage.Workbook.Worksheets.Add(fileType);
                int colcnt = dataTable.Columns.Count;
                int rowcnt = dataTable.Rows.Count;
                if (rowcnt > 0)
                {

                   
                    ew.Cells["A1"].LoadFromDataTable(dataTable, true, OfficeOpenXml.Table.TableStyles.None);

                    ew.Cells[1, 1, 1, colcnt].Style.Fill.PatternType = OfficeOpenXml.Style.ExcelFillStyle.Solid;
                    ew.Cells[1, 1, 1, colcnt].Style.Fill.BackgroundColor.SetColor(System.Drawing.Color.FromArgb(79, 129, 189));
                    ew.Cells[1, 1, 1, colcnt].Style.Font.Color.SetColor(System.Drawing.Color.White);
                    ew.Cells[1, 1, 1, colcnt].Style.Font.Bold = true;
                    ew.Cells[1, 1, 1, colcnt].Style.HorizontalAlignment = OfficeOpenXml.Style.ExcelHorizontalAlignment.General;
                    ew.Columns.Width = 20;

                    for (int i = 1; i <= colcnt; i++)
                    {
                        string colName = ew.Cells[1, i].Text.Trim();

                        // Format "Unique ID" as numeric without decimals
                        if (colName == "Unique ID" || colName == "Vendor Code" || colName == "Plant" || colName == "PACE SA #" || colName == "DASH SA #" ||
                            colName == "PACE2 SA #" || colName == "OA #" || colName == "PACE LT" || colName == "DASH LT")
                        {
                            ew.Column(i).Style.Numberformat.Format = "0"; // No decimals
                            ew.Column(i).Style.HorizontalAlignment = OfficeOpenXml.Style.ExcelHorizontalAlignment.Left;

                            // Force the values to be treated as numeric
                            for (int j = 2; j <= rowcnt + 1; j++)
                            {
                                if (double.TryParse(ew.Cells[j, i].Value?.ToString(), out double numericValue))
                                {
                                    ew.Cells[j, i].Value = numericValue;
                                }
                            }
                        }
                        else if (colName == "Created Date" || colName == "Updated Date")
                        {
                            ew.Column(i).Style.Numberformat.Format = "MM/dd/yyyy";
                            ew.Column(i).Style.HorizontalAlignment = ExcelHorizontalAlignment.Right;
                            for (int j = 2; j <= rowcnt + 1; j++)
                            {
                                if (DateTime.TryParse(ew.Cells[j, i].Value?.ToString(), out DateTime numericValue))
                                {
                                    ew.Cells[j, i].Value = numericValue;
                                }
                            }


                        }
                        else 
                        {
                            ew.Column(i).Style.Numberformat.Format = "General";
                        }
                    }
                    var ignored = ew.IgnoredErrors.Add(ew.Cells[2, 1, rowcnt + 1, colcnt]);
                    ignored.NumberStoredAsText = true;

                }
                FileStream fileStream = new FileStream(fullPath, FileMode.Create, FileAccess.Write);
                await excelPackage.SaveAsAsync(fileStream);
                excelPackage.Dispose();
                fileStream.Close();
                return fileName;
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }


    }
}
