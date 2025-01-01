import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { Calendar } from "primereact/calendar";
import dayjs from "dayjs";
import React, { useEffect } from "react";

function DateField({ elem, onDateChange, setGridDataTest, gridDataTest }) {
  console.log("elem.value : ", elem.value);
  console.log(
    "new Date(dayjs(elem.value)) : ",
    dayjs(elem.value).format("YYYY-MM-DD")
  );
  console.log(
    "new Date(dayjs(new Date()) : ",
    dayjs(new Date()).format("YYYY-MM-DD")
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
                ? dayjs(elem.value).format("YYYY-MM-DD")
                : dayjs(new Date()).format("YYYY-MM-DD"),
            };
          }
          return cell;
        }),
      }));
      console.log("Updated grid data for date :  ", updatedGridDataTest);
      setGridDataTest(updatedGridDataTest);
    }
  }, []);
  return (
    <>
      {/* <LocalizationProvider dateAdapter={AdapterDayjs}>
        <DatePicker
          label="Date picker"
          // defaultValue={dayjs(elem.date)}
          // value={dayjs(elem.value) || null}
          defaultValue={dayjs(elem.value) || null}
          onChange={onDateChange}
          // renderInput={(params) => (
          //   <TextField {...params} required={elem.requiredfield} />
          // )}
          disabled={!elem.editable || elem.disabled}
          format={
            elem.datepattern.trim() === ""
              ? "DD-MM-YYYY"
              : elem.datepattern.replaceAll("/", "-").toUpperCase()
          }
          openTo="day"
        />
      </LocalizationProvider> */}
      <Calendar
        value={
          elem.value ? new Date(dayjs(elem.value)) : new Date(dayjs(new Date()))
        }
        onChange={onDateChange}
        showIcon
        disabled={!elem.editable || elem.disabled}
        dateFormat="dd-mm-yy"
        required={elem.requiredfield}
        // dateFormat={
        //   elem.datepattern.trim() === ""
        //     ? "dd-mm-yy"
        //     : elem.datepattern.replaceAll("/", "-").toUpperCase()
        // }
      />
    </>
  );
}

export default DateField;
