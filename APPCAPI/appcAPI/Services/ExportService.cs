using appcAPI.UnitWork;
using OfficeOpenXml;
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

        public async Task<string> CreateExport(DataTable dataTable, string fileType)
        {

            try
            {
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

                    List<string> currencyColumns = new List<string>()
                    {

                    };

                    List<string> percentColumns = new List<string>()
                    {
                    };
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

                        if (currencyColumns.Contains(colName))
                        {
                            ew.Column(i).Style.Numberformat.Format = "$#,##0.00;[Red]($#,##0.00)";
                        }
                        else if (percentColumns.Contains(colName))
                        {
                            ew.Column(i).Style.Numberformat.Format = "0.00%; [Red]-0.00%";
                            for (int j = 2; j <= rowcnt + 1; j++)
                            {
                                if (double.TryParse(ew.Cells[j, i].Value?.ToString(), out double val))
                                {
                                    ew.Cells[j, i].Value = val / 100;
                                }
                            }

                        }
                    }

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
