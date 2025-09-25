using appcAPI.IRepositories;
using System.DirectoryServices.AccountManagement;

namespace appcAPI.Repositories
{
    public class UserRepository : IUserRespository
    {
        private HttpContextAccessor _contextAccessor;
        private string _sqlConnectionString;
        public UserRepository(HttpContextAccessor contextAccessor, string sqlConnectionString)
        {
            _contextAccessor = contextAccessor;
            _sqlConnectionString = sqlConnectionString;
        }

        public async Task<string> GetUserID()
        {
            try
            {
                string windowLogin = _contextAccessor.HttpContext.User.Identity.Name;
                if (windowLogin != null)
                {
                    windowLogin = windowLogin.Split("\\")[1];
                    return windowLogin;
                }
                else
                {
                    throw new Exception("Not able to get User details");
                }
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }


        public async Task<string> GetUserName()
        {
            try
            {
                PrincipalContext principalContext = new PrincipalContext(System.DirectoryServices.AccountManagement.ContextType.Domain);
                UserPrincipal user = UserPrincipal.FindByIdentity(principalContext, _contextAccessor.HttpContext.User.Identity.Name);
                return user.DisplayName;
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }

        public async Task<string> GetUserEmail()
        {
            try
            {
                PrincipalContext principalContext = new PrincipalContext(ContextType.Domain);
                UserPrincipal user = UserPrincipal.FindByIdentity(principalContext, _contextAccessor.HttpContext.User.Identity.Name);
                return user.EmailAddress;
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }

    }
}
