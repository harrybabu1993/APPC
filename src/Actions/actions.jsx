import * as actions from "./actionTypes";

export function setLoading(isDisplay) {
  return {
    type: actions.SETLOADING,
    payload: { isDisplay },
  };
}

export function setNotification(notification) {
  return {
    type: actions.SETNOTIFICATION,
    payload: { notification },
  };
}

export function setUserDetails(user) {
  return {
    type: actions.SETUSERDETAILS,
    payload: { user },
  };
}
