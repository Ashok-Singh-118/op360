import { Typography } from "@mui/material";
import { Calendar } from "primereact/calendar";
import { FloatLabel } from 'primereact/floatlabel';

export default function DateSelection({fromDate,toDate,setFromDate,setToDate}) {
  return (
    <div className="card">
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          gap: "20px",
          marginBottom: "20px",
        }}
      >
        <div>
            <FloatLabel>
          <Calendar
            id="fromDate"
           
            showButtonBar
            showIcon
            dateFormat="dd/mm/yy"
            value={fromDate} // Set the current value of fromDate
            onChange={(e) => {
              setFromDate(e.value); // Update fromDate state
            }}
            variant="outlined"
          />
          {!fromDate&&<label htmlFor="to_date">From Date</label>}
            </FloatLabel>
        </div>
        <div>
          {/* Date selection for the To Date */}
          <FloatLabel>
          <Calendar
            dateFormat="dd/mm/yy"
            id="toDate"
            showButtonBar
            minDate={fromDate}
            value={toDate} // Set the current value of toDate
            onChange={(e) => {
              setToDate(e.value); // Update toDate state
            }}
            showIcon
          />
          {!toDate&&<label htmlFor="to_date">To Date</label>}
            </FloatLabel>
        </div>
      </div>
    </div>
  );
}
