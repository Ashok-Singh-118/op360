import { TextField } from "@mui/material";
import React from "react";

function NumberBox({
  label,
  value,
  disabled,
  onNumberChange,
  onValueNumberChange,
  required,
  max,
  min,
}) {
  console.log("Current number value:", value);
  return (
    <TextField
      fullWidth
      label={label}
      type="number"
      value={value || 0} // Use value for controlled component
      onChange={(e) => onValueNumberChange(e)} // Real-time value updates
      onBlur={(e) => onNumberChange(e)} // Additional logic on blur
      disabled={disabled}
      required={required}
      InputProps={{
        inputProps: {
          max: max,
          min: min,
        },
      }}
    />
  );
}

export default NumberBox;
