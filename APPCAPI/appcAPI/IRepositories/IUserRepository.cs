namespace appcAPI.IRepositories
{
    public interface IUserRespository
    {
        Task<string> GetUserID();
        Task<string> GetUserName();
        Task<string> GetUserEmail();
    }
}
