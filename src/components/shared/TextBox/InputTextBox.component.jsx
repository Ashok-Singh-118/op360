import React from "react";
import { Box, TextField } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import KeyboardIcon from "@mui/icons-material/Keyboard";
/**
 * Default behavior for `onTextChange` (Triggered on Blur)
 * @param {object} e - The event object.
 * @param {object} elem - The element object containing the input properties.
 */
const defaultOnTextChange = (e, elem) => {
  console.log(
    `onBlur: ${elem.aliasId} field lost focus. Current value: ${elem.value}`
  );
  // Additional validation or save logic can be added here
};

/**
 * Default behavior for `onValueTextChange` (Triggered on Change)
 * @param {object} e - The event object.
 * @param {object} elem - The element object containing the input properties.
 */
const defaultOnValueTextChange = (e, elem) => {
  const updatedValue = e.target.value;
  console.log("Value updated:", updatedValue);
  // Typically, you would call a setter function here to update the parent state
  // For example: setElem({ ...elem, value: updatedValue });
};

function InputTextBox({
  elem,
  onTextChange = defaultOnTextChange, // Default onTextChange behavior
  onValueTextChange = defaultOnValueTextChange, // Default onValueTextChange behavior
  error,
  helperText,
  handleTextFieldClick,
  isHandwritingMode,
}) {
  console.log("my elem  in textbox: ", elem);
  // Rendering the TextField with the provided or default behaviors
  return (
    <>
      {elem.requiredfield && <span style={{ color: "red" }}>*</span>}{" "}
      <TextField
        fullWidth
        onClick={handleTextFieldClick}
        // label={elem.aliasId}
        value={elem.value || ""}
        onChange={(e) => onValueTextChange(e, elem)} // Uses default onValueTextChange if not passed
        onBlur={(e) => onTextChange(e, elem)} // Uses default onTextChange if not passed
        type="text"
        disabled={elem?.disabled}
        required={elem.requiredfield}
        readOnly={true}
        // error={elem.value === "" && elem.requiredfield && !elem.disabled}
        // helperText={
        //   elem.value === "" && elem.requiredfield && !elem.disabled
        //     ? "This field cannot be empty"
        //     : ""
        // }

        multiline={elem.fieldType === "CommentBox" ? true : false}
        maxRows={elem.fieldType === "CommentBox" ? 10 : 1}
        error={
          error &&
          (elem.value === null || elem.value === undefined || elem.value === "")
        } // Pass the error prop to TextField
        helperText={helperText} // Pass helperText to display error message
        InputProps={{
          readOnly: isHandwritingMode,
          // endAdornment: (
          //   <Box className="input-icon-wrapper">
          //     {isHandwritingMode ? (
          //       <EditIcon className="input-icon handwriting-icon" />
          //     ) : (
          //       <KeyboardIcon className="input-icon keyboard-icon" />
          //     )}
          //   </Box>
          // ),
          style: {
            cursor: isHandwritingMode ? "pointer" : "text",
          },
        }}
      />
      {/* {"Value" +
        (error && (elem.value === null || elem.value === "")) +
        elem.value} */}
    </>
  );
}

export default InputTextBox;
