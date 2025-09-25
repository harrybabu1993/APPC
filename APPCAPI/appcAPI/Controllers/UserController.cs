using appcAPI.UnitWork;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace appcAPI.Controllers
{
    [Route("api/[controller]/[action]")]
    [ApiController]
    [Authorize]
    public class UserController : ControllerBase
    {
        private readonly IUnitOfWork _unitOfWork;
        public UserController(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        [HttpGet]
        public async Task<IActionResult> GetLoginUserDetails() {
            try
            {
                var user = new
                {
                    NTID = await _unitOfWork.Users.GetUserID(),
                    UserName = await _unitOfWork.Users.GetUserName(),
                    UserEmail = await _unitOfWork.Users.GetUserEmail(),
                };
                return Ok(user);
            }catch(Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }


    }
}
