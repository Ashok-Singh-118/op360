// // import React from "react";
// // import { Dropdown as PrimeDropdown } from "primereact/dropdown";

// // function Dropdown({ elem, onCellValueChange }) {
// //   return (
// //     <PrimeDropdown
// //       value={elem.value || null}
// //       onChange={(e) => onCellValueChange(e.value)}
// //       placeholder={elem.displayEmpty ? elem.labelStr : undefined}
// //       disabled={elem.disabled}
// //       required={elem.requiredfield}
// //       options={
// //         elem.dropDownFields?.map((itm) => ({
// //           label: itm.itemLabel,
// //           value: itm.itemValue,
// //         })) || []
// //       }
// //       filter
// //       optionLabel="label"
// //       optionValue="value"
// //       appendTo="self"
// //     />
// //   );
// // }

// // export default Dropdown;

// import React from "react";
// import { Dropdown as PrimeReactDropdwon } from "primereact/dropdown";

// function Dropdown({ elem, onCellValueChange }) {
//   return (
//     <>
//       {/* <FormControl fullWidth={elem.fullWidth}>
//         <InputLabel>Select One</InputLabel>
//         <Select
//           value={elem.value || ""} // Make sure to handle null values appropriately
//           label="Select One"
//           onChange={onCellValueChange}
//           title={elem.aliasId}
//           disabled={elem.disabled}
//           required={elem.requiredfield}
//           autoWidth={elem.autoWidth}
//           displayEmpty={elem.displayEmpty}
//           // onClick={() => test(elem, setGridDataTest)}
//         >
//           <MenuItem value="" disabled>
//             Select One
//           </MenuItem>
//           {elem.drpItems.map((itm) => (
//             <MenuItem key={itm.itemValue} value={itm.itemValue}>
//               {itm.itemLabel}
//             </MenuItem>
//           ))}
//         </Select>
//       </FormControl> */}
//       {/* <Select
//         value={elem.value || ""}
//         onChange={onCellValueChange}
//         title={elem.aliasId}
//         disabled={elem.disabled}
//         required={elem.requiredfield}
//         autoWidth={elem.autoWidth}
//         displayEmpty={elem.displayEmpty}
//       >
//         {elem.show && (
//           <MenuItem value="" disabled>
//             {elem?.labelStr}
//           </MenuItem>
//         )}
//         {elem?.dropDownFields?.map((itm, index) => (
//           <MenuItem key={index} value={itm.itemValue}>
//             {itm.itemLabel}
//           </MenuItem>
//         ))}
//       </Select> */}

//       <PrimeReactDropdwon
//         value={elem.value || ""}
//         placeholder="Select One"
//         onChange={onCellValueChange}
//         required={elem.requiredfield}
//         options={elem?.dropDownFields}
//         optionLabel="itemLabel"
//         optionValue="itemValue"
//         disabled={elem.disabled}
//         filter
//         focusOnHover={false}
//         showClear
//       />
//     </>
//   );
// }

// export default Dropdown;

import React from "react";
import { Dropdown as PrimeReactDropdwon } from "primereact/dropdown";

/**
 * Dropdown component with error handling.
 * @param {object} elem - The element data, including value, options, and required field status.
 * @param {function} onCellValueChange - The callback to handle changes in the dropdown value.
 * @param {boolean} error - Whether the dropdown field is in an error state.
 * @param {string} helperText - The helper text to display when there's an error.
 */
function Dropdown({ elem, onCellValueChange, error, helperText }) {
  return (
    <div style={{ marginBottom: "1rem" }}>
      <label>
        {/* {elem.aliasId}{" "} */}
        {elem.requiredfield && <span style={{ color: "red" }}>*</span>}{" "}
        {/* Show asterisk if required */}
      </label>
      <PrimeReactDropdwon
        value={elem.value || ""}
        placeholder="Select One"
        onChange={onCellValueChange}
        required={elem.requiredfield}
        options={elem?.dropDownFields}
        optionLabel="itemLabel"
        optionValue="itemValue"
        disabled={elem.disabled}
        filter
        focusOnHover={false}
        showClear
        // className={error ? "error-dropdown" : ""}
        invalid={
          error &&
          (elem.value === null || elem.value === undefined || elem.value === "")
        }
      />
      {error &&
        (elem.value === null ||
          elem.value === undefined ||
          elem.value === "") && (
          <small style={{ color: "red" }}>{helperText}</small>
        )}{" "}
      {/* Show helper text if there's an error */}
    </div>
  );
}

export default Dropdown;
