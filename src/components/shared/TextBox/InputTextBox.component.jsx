import { TextField } from "@mui/material";
import React from "react";

function InputTextBox({ elem, onTextChange }) {
  // console.log("elem.disabled ?", elem.disabled);
  return (
    <>
      <TextField
        fullWidth
        label={elem.aliasId}
        // value={elem.value ? elem.value : ""}
        onBlur={onTextChange}
        // onChange={onValueTextChange}
        defaultValue={elem.value ? elem.value : ""}
        // onBlur={() => onCellValueChange(col)}
        type="text"
        disabled={elem.disabled}
        required={elem.requiredfield}
        error={
          elem.value === "" && elem.requiredfield && !elem.disabled
            ? true
            : false
        }
      />
    </>
  );
}

export default InputTextBox;
