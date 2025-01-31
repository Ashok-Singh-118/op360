import { Calendar } from "primereact/calendar";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import React, { useEffect } from "react";

// Extend dayjs with the customParseFormat plugin
dayjs.extend(customParseFormat);

function DateField({ elem, onDateChange, setGridDataTest, gridDataTest }) {
  console.log("elem.value : ", elem.value);

  // Try to parse the date explicitly using dayjs with customParseFormat plugin
  const parsedDate = dayjs(elem.value, ["DD-MM-YYYY", "YYYY-MM-DD"], true); // Allow parsing both formats
  console.log(
    "Parsed date : ",
    parsedDate.isValid() ? parsedDate.format("YYYY-MM-DD") : "Invalid Date"
  );

  useEffect(() => {
    if (gridDataTest) {
      let updatedGridDataTest = gridDataTest.map((item) => ({
        ...item,
        cellData: item.cellData.map((cell) => {
          if (cell.cellId === elem.cellId) {
            return {
              ...cell,
              value: elem.value
                ? parsedDate.isValid()
                  ? parsedDate.format("YYYY-MM-DD")
                  : dayjs(new Date()).format("YYYY-MM-DD")
                : dayjs(new Date()).format("YYYY-MM-DD"),
            };
          }
          return cell;
        }),
      }));
      console.log("Updated grid data for date: ", updatedGridDataTest);
      setGridDataTest(updatedGridDataTest);
    }
  }, []);

  return (
    <>
      <Calendar
        value={
          parsedDate.isValid()
            ? new Date(parsedDate)
            : new Date(dayjs(new Date()))
        }
        onChange={onDateChange}
        showIcon
        disabled={!elem.editable || elem.disabled}
        dateFormat="dd-mm-yy"
        required={elem.requiredfield}
      />
    </>
  );
}

export default DateField;
