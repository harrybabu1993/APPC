import React from "react";
import UserContext from "./userContext";
import { useSelector } from "react-redux";

export default function UserProvider({ children }) {
  const userDetails = useSelector((state) => state.user);
  const user = {
    ...userDetails,
    isAdmin: userDetails.userRole === "Admin" && userDetails.active,
    isReadOnly: userDetails.userRole === "Read" && userDetails.active,
    isWriteOnly: userDetails.userRole === "Read/Write" && userDetails.active,
  };

  return (
    <>
      <UserContext.Provider value={user}>{children}</UserContext.Provider>
    </>
  );
}

// useUser moved to separate file to satisfy react-refresh rule
