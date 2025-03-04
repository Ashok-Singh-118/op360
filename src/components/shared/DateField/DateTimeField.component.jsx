import { DateTimePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { Calendar } from "primereact/calendar";
import React from "react";

function DateTimeField({ elem, onDateTimeChange, error, helperText }) {
  return (
    <>
      {elem.requiredfield && <span style={{ color: "red" }}>*</span>}{" "}
      {/* <LocalizationProvider dateAdapter={AdapterDayjs}>
        <DateTimePicker
          // defaultValue={dayjs(elem.date) || null}
          defaultValue={elem.value ? dayjs(elem.value) : dayjs(new Date())}
          label="Date Time picker"
          // value={dayjs(elem.date) || null}
          onChange={onDateTimeChange}
          // renderInput={(params) => <TextField {...params} />}
          required={elem.requiredfield}
          disabled={!elem.editable || elem.disabled}
          openTo="year"
          format={
            elem.datepattern.trim() === ""
              ? "DD-MM-YYYY HH:mm:ss"
              : elem.datepattern
                  .split(" ")[0]
                  .toUpperCase()
                  .replaceAll("/", "-")
                  .concat(" HH:mm:ss")
            //: "DD-MM-YYYY HH:mm:ss"
          }
        />
      </LocalizationProvider> */}
      <Calendar
        value={
          elem.value ? new Date(dayjs(elem.value)) : null
          //new Date(dayjs(new Date()))
        }
        onChange={onDateTimeChange}
        showIcon
        showSeconds
        showTime
        hourFormat="24"
        disabled={!elem.editable || elem.disabled}
        dateFormat="dd-mm-yy"
        className="logbookDateTimeFieldStyle"
        // dateFormat={
        //   elem.datepattern.trim() === ""
        //     ? "DD-MM-YYYY HH:mm:ss"
        //     : elem.datepattern
        //         .split(" ")[0]
        //         .toUpperCase()
        //         .replaceAll("/", "-")
        //         .concat(" HH:mm:ss")
        // }
        required={elem.requiredfield}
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
      {/* {"Value" + elem.value + " error:" + error} */}
    </>
  );
}

export default DateTimeField;
