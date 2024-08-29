import { TextField } from "@mui/material";
import React from "react";

function InputTextBox({ elem, onTextChange }) {
  // console.log("elem.value", elem.value);
  return (
    <>
      <TextField
        fullWidth
        label={elem.aliasId}
        // value={elem.value ? elem.value : ""}
        onChange={onTextChange}
        defaultValue={elem.value ? elem.value : ""}
        // onBlur={() => onCellValueChange(col)}
        type="text"
        disabled={elem.disabled}
        required={elem.requiredfield}
      />
    </>
  );
}

export default InputTextBox;
