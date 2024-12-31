import { TextField } from "@mui/material";
import React from "react";

function InputTextBox({ elem, onTextChange, onValueTextChange }) {
  return (
    <TextField
      fullWidth
      label={elem.aliasId}
      value={elem.value || ""}
      onChange={(e) => onValueTextChange(e, elem)}
      onBlur={(e) => onTextChange(e, elem)}
      type="text"
      disabled={elem.disabled}
      required={elem.requiredfield}
      error={
        elem.value === "" && elem.requiredfield && !elem.disabled ? true : false
      }
    />
  );
}

export default InputTextBox;
