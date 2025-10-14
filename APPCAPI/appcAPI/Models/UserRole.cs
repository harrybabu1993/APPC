namespace appcAPI.Models
{
    public class UserRole
    {
        public long Id { get; set; }
        public string NTID { get; set; }
        public string User_Name { get; set; }
        public string Email_ID { get; set; }
        public string Role { get; set; }
        public bool IsActive { get; set; }
    }
}
