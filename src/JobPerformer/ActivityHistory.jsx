import React, { useEffect, useRef, useState } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Dialog } from "primereact/dialog";
import "primereact/resources/themes/lara-light-indigo/theme.css";
import "primereact/resources/primereact.min.css";
import "primeicons/primeicons.css";
import { fetchHistoricalActivities } from "./JobPerformerAPI";
import DateField from "../components/shared/DateField/DateField.component";
import { Calendar } from "primereact/calendar";
import { Avatar, Badge, Chip, IconButton, Tooltip, Typography } from "@mui/material";
import { formatDatetime } from "../JobAssign/helper";
import { deriveInitials } from "./JobHelper";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { OverlayPanel } from "primereact/overlaypanel";
import LViewWithProps from "../Logbook/View/LViewWithProps";

const ActivityHistory = ({
  performer,
  groups,
  activityHistoryModal,
  setActivityHistoryModal,
}) => {
  const [activities, setActivities] = useState(null);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [modalInfo, setModalInfo] = useState(null); //state to hold modal info
  const [showLogbook,setShowLogbook]=useState(false); //state to show logbook
  const [logbookdata,setLogbookdata]=useState({}); //set the logbook data to empty object
  const op = useRef(null);
  useEffect(() => {
    fetchActivities(fromDate, toDate);
  }, [fromDate, toDate]);
  const fetchActivities = async (fromDate, toDate) => {
    if (fromDate && toDate) {
      const historicalActivities = await fetchHistoricalActivities(
        performer,
        fromDate,
        toDate
      );
      console.log("Historical activities:", historicalActivities);
      setActivities(historicalActivities);
    }
  };
  return (
    <Dialog
      header={<Tooltip sx={{marginBottom:'20px', cursor:'pointer'}} title="Activities which are either completed or aborted"><Chip  label="Historical Activities"/></Tooltip>}
      visible={activityHistoryModal}
      onHide={() => {
        setFromDate(null);
        setToDate(null);
        setActivityHistoryModal(false);
        setActivities(null)
      }}
      modal
    >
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
            <Typography>From Date</Typography>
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
          </div>
          <div>
            {/* Date selection for the To Date */}
            <Typography>To Date</Typography>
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
          </div>
        </div>
        
          <DataTable
            value={activities}
            className="UserInfoTableStyle HeaderColor dataTableStyle"
            paginator
            rows={5}
            rowsPerPageOptions={[5, 10, 15, 50]}
          >
            <Column field="jobName" header="Job Name" sortable />
            <Column field="activityName" header="Activity Name" body={(row)=><Tooltip style={{zIndex:'1000000'}} title={row.logbook}><Chip color={row.logbook?.length>0?'primary':'default'} label={row.activityName} onClick={()=>{setShowLogbook(true);setLogbookdata({jobId:row.jobId,activityId:row.activityId})}}/></Tooltip>} sortable />
            <Column
              field="approver"
              header="Approver"
              body={(row) => (
                <Tooltip placement="top" title={row.approver}>
                  <Badge
                    sx={{
                      "& .MuiBadge-badge": {
                        backgroundColor: "#9c27b0",
                      },
                    }}
                    overlap="circular"
                  >
                    <Avatar
                      //sizes={10}
                      sx={{
                        bgcolor: "#9c27b0",
                        fontSize: "0.90rem",
                        width: "35px",
                        height: "35px",
                      }}
                    >
                      {
                        deriveInitials(row.approver) //function to derive initials of the approver
                      }
                    </Avatar>
                  </Badge>
                </Tooltip>
              )}
              sortable
            />
            <Column
              header="Scheduled Start vs Stop"
              field="scheduledActivityStartTime"
              sortable
              body={(row) => (
                <>
                  <p style={{ margin: "0 0 4px 0", padding: 0 }}>
                    {formatDatetime(row.scheduledActivityEndTime)}
                  </p>
                  <p style={{ margin: 0, padding: 0 }}>
                    {formatDatetime(row.scheduledActivityEndTime)}
                  </p>
                </>
              )}
            />
            <Column field="actvityStatus" header="Activity Status" />
            <Column
              header="Actual Start vs Stop"
              field="actualActivityStartTime"
              sortable
              body={(row) => (
                <>
                  <p style={{ margin: "0 0 4px 0", padding: 0 }}>
                    {formatDatetime(row.actualActivityStartTime)}
                  </p>
                  <p style={{ margin: 0, padding: 0 }}>
                    {row.actualActivityEndTime&&formatDatetime(row.actualActivityEndTime)}
                    {!row.actualActivityEndTime&&'---'}
                  </p>
                </>
              )}
            />
            <Column
              field="remarks"
              body={(row) =>{
                return <>{row?.remarks?.length > 0 && (
                  <IconButton
                    onClick={(e) => {
                      setModalInfo({
                        header: "Reviewer Remarks",
                        content: row.remarks,
                      }); //set the modal info with the current remarks
                      op.current.toggle(e); //toggle the useRef variable to display the overlay panel
                    }}
                  >
                    <VisibilityIcon />
                  </IconButton>
                )}</>
              }}
              header="Remarks"
            />
          </DataTable>
        
      </div>
      <OverlayPanel ref={op}>{modalInfo?.content}</OverlayPanel>
      <Dialog
        visible={showLogbook}
        onHide={() => {
          setShowLogbook(false); //set the state to show logbook to false
          setLogbookdata({}); //set the logbook data to empty object
        }}
        maximizable
        blockScroll
        // style={{ width: isMobile || isTab ? "100%" : "" }}
      >
        <div>
          {/* Display the logbook data using custom component*/}
          <LViewWithProps
            jobId={logbookdata.jobId}
            activityId={logbookdata.activityId}
          ></LViewWithProps>
        </div>
      </Dialog>
    </Dialog>
  );
};

export default ActivityHistory;
