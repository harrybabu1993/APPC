import { Autocomplete, TextField } from "@mui/material";
import { useState } from "react";
import { Server } from "../../../public/Environment/Server";
import { Urls } from "../../../public/Environment/Urls";

export default function UsersAutocomplete({
  sx = {},
  value = "",
  onChange,
  name = "",
  label = "",
  placeholder = "",
  size = "small",
  variant = "outlined",
}) {
  const [options, setOptions] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [inputValue, setInputValue] = useState("");

  function getUserNames(search) {
    console.log("CALLED GET USERS");
    const fetchData = async () => {
      const response = await fetch(
        `${Server.URL}${Urls.Admin.GetEmployeeDetails}/${
          !!search ? search : null
        }`,
        {
          method: "GET",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      if (response.statusText === "OK") {
        response.json().then((data) => {
          setOptions(data);
        });
      } else {
        response.text().then((text) => {
          console.error(text);
        });
      }
    };
    fetchData().catch((error) => {
      console.error(error);
    });
  }

  function handleChange(event, value) {
    onChange(event, value);
  }

  return (
    <>
      <Autocomplete
        fullWidth
        sx={sx}
        options={options}
        value={value}
        getOptionLabel={(option) => (!!option[name] ? option[name] : option)}
        onChange={handleChange}
        inputValue={inputValue}
        onInputChange={(event, newValue) => {
          setInputValue(newValue);
          if (!!event) {
            if (newValue.length > 2 && event.type === "change") {
              getUserNames(newValue);
              setIsOpen(true);
            } else {
              setOptions([]);
              setIsOpen(true);
              handleChange(event, "");
            }
          }
        }}
        renderInput={(params) => (
          <TextField
            size={size}
            fullWidth
            autoFocus
            {...params}
            name={name}
            variant={variant}
            placeholder={placeholder}
          />
        )}
        name={name}
        size={size}
        loading={isLoading}
        popupIcon={false}
        open={isOpen}
        onOpen={() => {
          if (!value) {
            setOptions([]);
          }
          if (options.length == 0) {
            setIsOpen(false);
          }
          setIsOpen(true);
        }}
        onClose={() => setIsOpen(false)}
        autoFocus={true}
        selectOnFocus={true}
      />
    </>
  );
}
