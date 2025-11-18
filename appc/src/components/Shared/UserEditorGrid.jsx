import { useCallback } from "react";
import UsersAutocomplete from "./UsersAutocomplete";

export default function UserEditorGrid(params) {
  const CellValueChanged = useCallback(
    (event, newValue) => {
      params.onValueChange(newValue[params.name]);
      params.data.User_Name = newValue.User_Name;
      params.data.NTID = newValue.NTID;
      params.data.Email_ID = newValue.Email_ID;
      params.onCellValueChanged(params);
    },
    [params.data]
  );

  return (
    <>
      <UsersAutocomplete
        value={params.value}
        name={params.name}
        onChange={CellValueChanged}
        size="small"
        sx={{
          height: 20,
          backgroundColor: "#fff",
          "& input": {
            fontSize: "14px",
          },
        }}
        variant="standard"
        placeholder="Start Typing"
      />
    </>
  );
}
