import { Server } from "../../public/Environment/Server";
import { Urls } from "../../public/Environment/Urls";
import * as actions from "../Actions/actions";
import store from "../Store/store";

export function setNotification(notification) {
  store.dispatch(actions.setNotification(notification));
}

export function setLoading(loading) {
  store.dispatch(actions.setLoading(loading));
}
export function getLoginUserDetails() {
  setLoading(true);

  const fetchData = async () => {
    const response = await fetch(
      `${Server.URL}${Urls.User.GetLoginUserDetails}`,
      {
        method: "GET",
        credentials: "include",
      }
    );
    if (response.statusText === "OK") {
      setLoading(false);
      await response.json().then((data) => {
        store.dispatch(actions.setUserDetails(data));
      });
    } else {
      setLoading(false);
      response.text().then((data) => {
        console.error(data);
      });
    }
  };

  fetchData().catch((e) => {
    setLoading(false);
    console.error(e);
  });
}
