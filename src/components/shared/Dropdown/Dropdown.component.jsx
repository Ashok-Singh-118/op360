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

import React, { useEffect } from "react";
import { Dropdown as PrimeReactDropdown } from "primereact/dropdown";
import { getQueryResult } from "../../../Logbook/LogbookApi";

/**
 * Dropdown component with error handling and dynamic options loading.
 * @param {object} elem - The element data, including value, options, and required field status.
 * @param {function} onCellValueChange - The callback to handle changes in the dropdown value.
 * @param {boolean} error - Whether the dropdown field is in an error state.
 * @param {string} helperText - The helper text to display when there's an error.
 * @param {function} findSQL - Function to generate SQL based on `depExpressionLogic`.
 * @param {function} getQueryResult - Function to execute SQL and fetch dropdown options.
 * @param {function} setGridDataTest - Function to update the grid data.
 * @param {array} updatedGridDataTest - The latest grid data.
 */
function Dropdown({
  elem,
  onCellValueChange,
  error,
  helperText,
  findSQL,
  setGridDataTest,
  updatedGridDataTest,
}) {
  useEffect(() => {
    async function fetchDropdownOptions() {
      console.log(" my dropdown elem comp :  ", elem);
      if (elem.fieldType !== "Dropdown") {
        return;
      }
      if (!elem.dropDownFields || elem.dropDownFields.length === 0) {
        if (elem.depExpressionLogic && elem.depExpressionLogic.trim() !== "") {
          try {
            console.log("My grif data in dropdown : ", updatedGridDataTest);
            console.log("my find com in true : ", findSQL);
            let sql = await findSQL(
              elem.depExpressionLogic,
              elem,
              updatedGridDataTest
            );
            console.log("Generated SQL:", sql);
            if (sql) {
              let sqlRes = await getQueryResult(sql);
              if (sqlRes) {
                elem.dropDownFields = sqlRes;
                setGridDataTest([...updatedGridDataTest]); // Update grid data
              }
            }
          } catch (error) {
            console.error("Error fetching dropdown options:", error);
          }
        }
      }
    }
    fetchDropdownOptions();
  }, []);

  return (
    <div style={{ marginBottom: "1rem" }}>
      <label>
        {elem.requiredfield && <span style={{ color: "red" }}>*</span>}
      </label>
      <PrimeReactDropdown
        // value={elem.value || ""}
        value={
          (elem.dropDownFields || []).find(
            (option) =>
              option.itemValue?.toLowerCase?.() === elem.value?.toLowerCase?.()
          )?.itemValue || ""
        }
        placeholder="Select One"
        onChange={onCellValueChange}
        required={elem.requiredfield}
        options={elem.dropDownFields || []}
        optionLabel="itemLabel"
        optionValue="itemValue"
        disabled={elem.disabled}
        filter
        showClear={
          (elem.dropDownFields || []).find(
            (option) =>
              option.itemValue?.toLowerCase?.() === elem.value?.toLowerCase?.()
          )?.itemValue
            ? true
            : false
        }
        invalid={error && !elem.value}
      />
      {error && !elem.value && (
        <small style={{ color: "red" }}>{helperText}</small>
      )}
    </div>
  );
}

export default Dropdown;
