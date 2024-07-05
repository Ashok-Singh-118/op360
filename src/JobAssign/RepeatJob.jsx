import { Checkbox, Grid, TextField, Typography } from "@mui/material";
import { DateTimePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import React, { useState } from "react";
import { MobileDateTimePicker } from '@mui/x-date-pickers/MobileDateTimePicker';

const RepeatJob = ({fromDate,repeatJobDate,setRepeatJobDate,repeatInterval,setRepeatInterval,repeatHour,setRepeatHour
,repeatMinute,setRepeatMinute
}
) => {
   //const [date, setDate] = useState(dayjs());
   console.log('Current Selected FromDate() ',fromDate)
  return (
    <Grid container spacing={2}>
     

      <Grid item xs={12}>
        <Typography>Repeat Interval</Typography>
      </Grid>

      <Grid item xs={4}>
        <TextField
          fullWidth
          label="Day"
          type="number" // Use type "text" to allow input of numbers and decimals
          // defaultValue="0"
          value={repeatInterval}
          onChange={(e)=>{setRepeatInterval(e.target.value)}}
          // value={elem.numVal ? elem.numVal : ""}
          // onChange={handleInputChange}
          // onBlur={() => onCellValueChange(col)}
          required={true}
          InputProps={{
            inputProps: {
              max: "9999999999999",
              min: "0",
            },
          }}
        />
      </Grid>

      <Grid item xs={4}>
        <TextField
          fullWidth
          label="Hour"
          type="number" // Use type "text" to allow input of numbers and decimals
          value={repeatHour}
          // value={elem.numVal ? elem.numVal : ""}
          onChange={e=>setRepeatHour(e.target.value)}
          // onBlur={() => onCellValueChange(col)}
          required={true}
          InputProps={{
            inputProps: {
              max: "9999999999999",
              min: "0",
            },
          }}
        />
      </Grid>

      <Grid item xs={4}>
        <TextField
          fullWidth
          label="Minutes"
          type="number" // Use type "text" to allow input of numbers and decimals
          value={repeatMinute}
          // value={elem.numVal ? elem.numVal : ""}
           onChange={e=>setRepeatMinute(e.target.value)}
          // onBlur={() => onCellValueChange(col)}
          required={true}
          InputProps={{
            inputProps: {
              max: "9999999999999",
              min: "0",
            },
          }}
        />
      </Grid>

      <Grid item xs={12}>
        <Typography>Repeat Till</Typography>
      </Grid>

      <Grid item xs={12}>
        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <MobileDateTimePicker
            //   defaultValue={dayjs(elem.date) || null}
            label="From Date"
            value={repeatJobDate}
            onChange={(newValue) => setRepeatJobDate(newValue)}
            // renderInput={(params) => <TextField {...params} />}
            //   disabled={!elem.editable || elem.disabled}
            // openTo="year"
            //minDate={dayjs() } //!need to check the selected fromdate is given here 
            format="DD-MM-YYYY HH:mm"
            sx={{ width: "100%" }}
          />
        </LocalizationProvider>
      </Grid>
    </Grid>
  );
};

export default RepeatJob;
