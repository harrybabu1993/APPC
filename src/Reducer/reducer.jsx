import * as actions from "../Actions/actionTypes";
const initialState = {
  user: {
    id: 0,
    user_Name: "Gaurav Rawat",
    email_ID: "",
    ntid: "",
    isActive: true,
    role: "Admin"
  },

  loading: 0,
  notification: { open: false, message: "", type: "" },
};

export default function reducer(state = initialState, action) {
  switch (action.type) {
    case actions.SETLOADING:
      return {
        ...state,
        loading: action.payload.isDisplay
          ? state.loading + 1
          : state.loading > 0
          ? state.loading - 1
          : 0,
      };
    case actions.SETNOTIFICATION:
      return {
        ...state,
        notification: action.payload.notification,
      };
    case actions.SETUSERDETAILS:
      return {
        ...state,
        user: { ...state.user, ...action.payload.user },
      };

    default:
      return state;
  }
}
