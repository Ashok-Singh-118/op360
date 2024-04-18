import {
  Alert,
  Checkbox,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Snackbar,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  styled,
  tableCellClasses,
} from "@mui/material";
import React, { useEffect, useState } from "react";
import { fetchAllUsers, getAllUserGroupsData } from "./JobAssignAPI";
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
const StyledTableCell = styled(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.head}`]: {
    backgroundColor: theme.palette.common.black,
    color: theme.palette.common.white,
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: 14,
  },
}));

const StyledTableRow = styled(TableRow)(({ theme }) => ({
  "&:nth-of-type(odd)": {
    backgroundColor: theme.palette.action.hover,
  },
  // hide last border
  "&:last-child td, &:last-child th": {
    border: 0,
  },
}));

const handleSnackBarClose = (event, reason, setOpenSnack) => {
  if (reason === "clickaway") {
    return;
  }

  setOpenSnack(false);
};

const ActivityDetails = ({ task,currentActivityDetailsObject,setCurrentActivityDetailsObject,selectedOption,currentAssetForSelectedTask,userEditedActivityDetails,setUserEditedActivityDetails
  ,performerList, setPerformerList,approverList, setApproverList
}) => {
  const [openSnack, setOpenSnack] = useState(false);
  const [copytoallperformer, setCopytoallperformer] = useState(false);
  const [performer, setPerformer] = useState("");
  //const [performerList, setPerformerList] = useState([]);
  const [asset, setAsset] = useState("");
  const [assetList, setAssetList] = useState([]);
  //const [approver, setApprover] = useState("");
  //const [approverList, setApproverList] = useState([]);
  const [checked, setChecked] = useState(true);
  //This is for creating activity JSON

  function createActivity(taskId, taskName, jobId, activityId, activityName, sequence, logbook, duration, xPos, yPos, performer, approver, scheduledActivityStartTime, scheduledActivityEndTime, actualActivityStartTime, actualActivityEndTime, notBelongToPerformer, notBelongToApprover, actvityStatus, isActvityBtnDisableOnCompletion, isActvityBtnDisbleForActvtOrder, actAbrv, available, performerAvlReasons, assetAvailable, assetAvlReasons, actualActvtyStrt, actualActvtEnd, reviewerActivityStartTime, reviewerActivityStopTime, remarks, assetId, assetName, assetIDList, assetNameList, groupOrDept, groupOrDeptName, performerType, getGroupOrDeptWisePerformer, completedActivity, pendingActivity, rejectedActivity, date, actvtCount, actFile, buffer, delayDueToBuffer, enforce, selectedAssetList, selectedAssetIdsList) {
    return {
        taskId: taskId,
        taskName: taskName,
        jobId: jobId,
        activityId: activityId,
        activityName: activityName,
        sequence: sequence,
        logbook: logbook,
        duration: duration,
        xPos: xPos,
        yPos: yPos,
        performer: performer,
        approver: approver,
        scheduledActivityStartTime: scheduledActivityStartTime,
        scheduledActivityEndTime: scheduledActivityEndTime,
        actualActivityStartTime: actualActivityStartTime,
        actualActivityEndTime: actualActivityEndTime,
        notBelongToPerformer: notBelongToPerformer,
        notBelongToApprover: notBelongToApprover,
        actvityStatus: actvityStatus,
        isActvityBtnDisableOnCompletion: isActvityBtnDisableOnCompletion,
        isActvityBtnDisbleForActvtOrder: isActvityBtnDisbleForActvtOrder,
        actAbrv: actAbrv,
        available: available,
        performerAvlReasons: performerAvlReasons,
        assetAvailable: assetAvailable,
        assetAvlReasons: assetAvlReasons,
        actualActvtyStrt: actualActvtyStrt,
        actualActvtEnd: actualActvtEnd,
        reviewerActivityStartTime: reviewerActivityStartTime,
        reviewerActivityStopTime: reviewerActivityStopTime,
        remarks: remarks,
        assetId: assetId,
        assetName: assetName,
        assetIDList: assetIDList,
        assetNameList: assetNameList,
        groupOrDept: groupOrDept,
        groupOrDeptName: groupOrDeptName,
        performerType: performerType,
        getGroupOrDeptWisePerformer: getGroupOrDeptWisePerformer,
        completedActivity: completedActivity,
        pendingActivity: pendingActivity,
        rejectedActivity: rejectedActivity,
        date: date,
        actvtCount: actvtCount,
        actFile: actFile,
        buffer: buffer,
        delayDueToBuffer: delayDueToBuffer,
        enforce: enforce,
        selectedAssetList: selectedAssetList,
        selectedAssetIdsList: selectedAssetIdsList
    };
}

  

  async function getAllPerformerAndApprover() {
    console.log("getAllPerformerAndApprover()");
    let allUsers = await fetchAllUsers();
    let fetched_performerList = [];
    let fetched_approverList=[]
    allUsers.forEach((user) => {
      if (user.allotedPages.includes("Performer"))
      {
        fetched_performerList.push(user.userId);
      }
      if(user.allotedPages.includes("ActivityReviewer"))
      {
        fetched_approverList.push(user.userId);
      }
    });
    console.log('Fetched Performer List : ',fetched_performerList)
    console.log('Fetched Approver List : ',fetched_approverList)
    setPerformerList(fetched_performerList)
    setApproverList(fetched_approverList)
  }


  const fetchCurrentActivityList=(activityList)=>
  {
    const newList = activityList.map(obj => {
      // Apply the function constructor to create a new Activity object
      return createActivity(
        obj.taskId || null,
        obj.taskName || null,
        obj.jobId || null,
        obj.activityId || null,
        obj.activityName || null,
        obj.sequence || null,
        obj.logbook || null,
        obj.duration || null,
        obj.xPos || null,
        obj.yPos || null,
        obj.performer || "",
        obj.approver || "",
        obj.scheduledActivityStartTime || null,
        obj.scheduledActivityEndTime || null,
        obj.actualActivityStartTime || null,
        obj.actualActivityEndTime || null,
        obj.notBelongToPerformer || false,
        obj.notBelongToApprover || false,
        obj.actvityStatus || null,
        obj.isActvityBtnDisableOnCompletion || false,
        obj.isActvityBtnDisbleForActvtOrder || false,
        obj.actAbrv || null,
        obj.available || true,
        obj.performerAvlReasons || [],
        obj.assetAvailable || true,
        obj.assetAvlReasons || [],
        obj.actualActvtyStrt || null,
        obj.actualActvtEnd || null,
        obj.reviewerActivityStartTime || null,
        obj.reviewerActivityStopTime || null,
        obj.remarks || null,
        obj.assetId || "",
        obj.assetName || "",
        obj.assetIDList || [],
        obj.assetNameList || [],
        obj.groupOrDept || false,
        obj.groupOrDeptName || null,
        obj.performerType || null,
        obj.getGroupOrDeptWisePerformer || null,
        obj.completedActivity || 0,
        obj.pendingActivity || 0,
        obj.rejectedActivity || 0,
        obj.date || null,
        obj.actvtCount || 0,
        obj.actFile || null,
        obj.buffer || 0,
        obj.delayDueToBuffer || null,
        obj.enforce || false,
        obj.selectedAssetList || null,
        obj.selectedAssetIdsList || null
      );
  });
  return newList;
  }
  useEffect(()=>
{
  
  if(currentAssetForSelectedTask&&currentAssetForSelectedTask.activityList)
  {
    // currentAssetForSelectedTask.activityList.fo
    
    if(!userEditedActivityDetails)
    {
      getAllPerformerAndApprover()
  console.log('Fetched Activity List : ',currentAssetForSelectedTask)
      let updatedActivityList=fetchCurrentActivityList(currentAssetForSelectedTask.activityList);
    console.log("Updated Activity List : ",updatedActivityList)
    setCurrentActivityDetailsObject(updatedActivityList);
    }
  }
},[])

const handlePerformerChange = async(event, row, index) => {
  
  const updatedList = [...currentActivityDetailsObject];
  const updatedObject = { ...updatedList[index] };
  updatedObject.performer = event.target.value;
  updatedList[index] = updatedObject;
  setCurrentActivityDetailsObject(updatedList)
  setUserEditedActivityDetails(true)
};

const handleApproverChange= (event, row, index) => {
  
  const updatedList = [...currentActivityDetailsObject];
  const updatedObject = { ...updatedList[index] };
  updatedObject.approver = event.target.value;
  updatedList[index] = updatedObject;
  setCurrentActivityDetailsObject(updatedList)
  setUserEditedActivityDetails(true)
};

const handleAssetChange = (event, row, index) => {
  const updatedList = [...currentActivityDetailsObject];
  const updatedObject = { ...updatedList[index] };
  const selectedAsset = event.target.value;
  updatedObject.assetName = selectedAsset;

  if (updatedObject.assetNameList) {
      const findIndex = updatedObject.assetNameList.findIndex(asset => asset === selectedAsset);
      if (findIndex !== -1) {
          if (updatedObject.assetIDList) {
              updatedObject.assetId = updatedObject.assetIDList[findIndex];
          }
      }
  }

  updatedList[index] = updatedObject;
  setCurrentActivityDetailsObject(updatedList);
  setUserEditedActivityDetails(true);
};



  return (
    <>
      {/* <Snackbar
        open={openSnack}
        // autoHideDuration={6000}
        onClose={(event, reason) =>
          handleSnackBarClose(event, reason, setOpenSnack)
        }
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={(event, reason) =>
            handleSnackBarClose(event, reason, setOpenSnack)
          }
          severity="warning"
          variant="filled"
          sx={{ width: "100%", alignItems: "center" }}
        >
          <Typography variant="h6">Invalid Date Selection</Typography>
          <Typography variant="body1">
            Job can't be assigned in past.
          </Typography>
        </Alert>
      </Snackbar> */}

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: "10px",
        }}
      >
        <div>
          Current Group :
          <span style={{ fontWeight: "bold", color: "#0E2954" }}>
            &nbsp;{task.split("=>")[0]}
          </span>
        </div>
        <div>
          Copy to All Performer
          <Checkbox
            checked={copytoallperformer}
            onChange={(event) => {
              setCopytoallperformer(event.target.checked);
            }}
            inputProps={{ "aria-label": "controlled" }}
          />
        </div>
      </div>

      <TableContainer component={Paper} sx={{ mt: 2 }}>
        <Table sx={{ minWidth: 700 }} aria-label="customized table">
          <TableHead>
            <TableRow>
              <StyledTableCell align="center">Sequence</StyledTableCell>
              <StyledTableCell align="center">Activity Name</StyledTableCell>
              <StyledTableCell align="center">User Available</StyledTableCell>
              <StyledTableCell align="center">Performer</StyledTableCell>
              <StyledTableCell align="center">Apporover</StyledTableCell>
              {/* {selectedOption === "UserGroup" ? (
                <StyledTableCell align="center">User Group</StyledTableCell>
              ) : null}
              {selectedOption === "Department" ? (
                <StyledTableCell align="center">Department</StyledTableCell>
              ) : null} */}
              <StyledTableCell align="center">Asset Available</StyledTableCell>
              <StyledTableCell align="center">Select Asset</StyledTableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {
              currentActivityDetailsObject.map((row, index) => (
                <StyledTableRow
                  key={index + 1}
                  //   {row.cellId}
                >
                  <StyledTableCell align="center" component="th" scope="row">
                    {index + 1}
                  </StyledTableCell>
                  <StyledTableCell align="center">
                    {row.activityName}
                  </StyledTableCell>
                  <StyledTableCell align="center">
                    {(row.available && (
                      <CheckCircleIcon sx={{ color: "#4477CE" }} />
                    )) || <CancelIcon sx={{ color: "red" }} />}
                  </StyledTableCell>
                  <StyledTableCell align="center">
                    <FormControl required fullWidth>
                      <InputLabel id="demo-simple-select-required-label">
                        Select Performer
                      </InputLabel>
                      <Select
                        labelId="demo-simple-select-required-label"
                        id="demo-simple-select-required"
                        label="Select performer"
                        value={row.performer}
                        onChange={(event)=>{handlePerformerChange(event,row,index)}}
                        title="Select performer"
                        //   disabled={elem.disabled}
                        required={true}
                        fullWidth
                      >
                        {performerList.map((itm, index) => (
                          <MenuItem key={index} value={itm}>
                            {itm}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </StyledTableCell>
                  <StyledTableCell align="center">
                    <FormControl required fullWidth>
                      <InputLabel id="demo-simple-select-required-label">
                        Select Approver
                      </InputLabel>
                      <Select
                        labelId="demo-simple-select-required-label"
                        id="demo-simple-select-required"
                        label="Select Approver"
                        value={row.approver}
                        onChange={(event)=>{handleApproverChange(event,row,index)}}
                        title="Select Approver"
                        //   disabled={elem.disabled}
                        required={true}
                        fullWidth
                      >
                        {approverList.map((itm, index) => (
                          <MenuItem key={index} value={itm}>
                            {itm}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </StyledTableCell>
                  {/* {selectedOption === "UserGroup" ? (
                <StyledTableCell align="center">
                  <Switch
                    checked={checked}
                    onChange={(event) => setChecked(event.target.checked)}
                    inputProps={{ "aria-label": "controlled" }}
                  />
                </StyledTableCell>
              ) : null} */}
                  {/* {selectedOption === "Department" ? (
                <StyledTableCell align="center">
                  <Switch
                    checked={checked}
                    onChange={(event) => setChecked(event.target.checked)}
                    inputProps={{ "aria-label": "controlled" }}
                  />
                </StyledTableCell>
              ) : null} */}
                  <StyledTableCell align="center">
                    {(row.assetAvailable && (
                      <CheckCircleIcon sx={{ color: "#4477CE" }} />
                    )) || <CancelIcon sx={{ color: "red" }} />}
                  </StyledTableCell>
                  <StyledTableCell align="center">
                    <FormControl fullWidth >
                      <InputLabel id="demo-simple-select-required-label">
                        Select Asset
                      </InputLabel>
                      <Select
                        id="asset-table"
                        label="Select Asset"
                        value={row.assetName}
                        onChange={(event) => handleAssetChange(event,row,index)}
                        title="Select Asset"
                        //   disabled={elem.disabled}
                        disabled={row.performer===''||row.approver===''}
                        fullWidth
                      >
                        {row.assetNameList &&
                          row.assetNameList.map((itm, index) => (
                            <MenuItem key={index} value={itm}>
                              {itm}
                            </MenuItem>
                          ))}
                      </Select>
                    </FormControl>
                  </StyledTableCell>
                </StyledTableRow>
              ))}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  );
};

export default ActivityDetails;
