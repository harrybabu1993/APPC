namespace appcAPI.Models
{
    public class SupplierFilterModel
    {
        public List<string> VendorCodes { get; set; }
        public List<string> VendorNames { get; set; }
        public List<string> SAMs { get; set; }
        public List<string> AppContractingFocals { get; set; }
        public List<string> Plants { get; set; }
        public List<string> GlobalPaceEligibilitys { get; set; }
        public List<string> AppFocals { get; set; }
        public List<string> VendorStatuses { get; set; }
        public List<string> AgreementOptions { get; set; }
        public bool? IncludeDeactive { get; set; }
    }
}
