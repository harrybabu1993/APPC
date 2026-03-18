import React from "react";
import UserContext from "./userContext";
import { useSelector } from "react-redux";

export default function UserProvider({ children }) {
  const userDetails = useSelector((state) => state.user);
  const user = {
    ...userDetails,
    isAdmin: userDetails.role === "Admin" && userDetails.isActive,
    isFocal: userDetails.role === "APPFocal" && userDetails.isActive,
    isFocalWrite: userDetails.role === "APPFocal-Write" && userDetails.isActive,
    isContractingFocal:
      userDetails.role === "APPContractingFocal" && userDetails.isActive,
  };

  return (
    <>
      <UserContext.Provider value={user}>{children}</UserContext.Provider>
    </>
  );
}

// useUser moved to separate file to satisfy react-refresh rule
