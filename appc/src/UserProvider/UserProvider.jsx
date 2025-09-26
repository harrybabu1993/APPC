import { createContext, useContext, useEffect } from "react";
import { useSelector } from "react-redux";


const UserContext = createContext();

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

export const useUser = () => {
  return useContext(UserContext);
};
