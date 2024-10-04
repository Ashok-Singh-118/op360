
import CloseIcon from "@mui/icons-material/Close";
import {
  Box,
  DialogTitle,
  IconButton,
  Modal,DialogContent,
  Divider,
  Chip
} from "@mui/material";
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import Stack from "@mui/material/Stack";
import { styled } from '@mui/material/styles';
import Paper from '@mui/material/Paper';
import dayjs from "dayjs";
import Button from '@mui/material/Button';
import { createNewAutoJob, updateJobTime } from "./SelfJobCreationAPI";
import { useNavigate } from "react-router-dom";
import { getAllCellInfoByFormNameAndVersion, getAllTransactions } from "../Logbook/LogbookApi";
import { decryptTokenId } from "../helper/AuthService";
import { setLocalVariablesForSelfJob } from "./SelfJobHelper";
import NotStartedIcon from '@mui/icons-material/NotStarted';
import StopCircleIcon from '@mui/icons-material/StopCircle';
import PlayCircleFilledWhiteIcon from '@mui/icons-material/PlayCircleFilledWhite';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { formatDatetime } from "../JobAssign/helper";
import { Watch } from "react-loader-spinner";
const style = {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    // width: 400,
    bgcolor: "background.paper",
    boxShadow: 24,
    // p: 4,
    borderRadius: "10px",
    maxWidth:600,
    maxHeight:900
  };

  const Item = styled(Paper)(({ theme }) => ({
    backgroundColor: theme.palette.mode === 'dark' ? '#1A2027' : '#fff',
    ...theme.typography.body2,
    padding: theme.spacing(1),
    textAlign: 'center',
    color: theme.palette.text.secondary,
  }));
  
export default function PendingJobsModal({
  openPendingJobDlg,
  setOpenPendingJobDlg,
  pendingJobDetailsForSelectedAsset,
  setSnackbarMessage,
  snackbarMessage,
  setSnackbarOpen,
  snackbarOpen,
  setSnackbarSeverity,
  snackbarSeverity,
  currentLogbookApprover,
  currentAutoJobName,
  setMainLogbookSelection
}

) {
    const navigate=useNavigate();
    const [transactionData, setTransactionData] = useState({});//Initially a blank object


    const fetchAllTransactionsData = async () => {
      console.log('fetchAllTransactionsData() called')
      // console.log('Current Parameters to fetch Logbook :  ',  pendingJobDetailsForSelectedAsset.jobid,
      //   pendingJobDetailsForSelectedAsset.activityid,
      //   pendingJobDetailsForSelectedAsset.formname,
      //   pendingJobDetailsForSelectedAsset.logbookversion)


      let data = await getAllTransactions(
        pendingJobDetailsForSelectedAsset.jobid,
        pendingJobDetailsForSelectedAsset.activityid,
        pendingJobDetailsForSelectedAsset.formname,
        pendingJobDetailsForSelectedAsset.logbookversion
      );
      console.log("Current Response : ", data);
      if (data) {
        console.log("data", data);
        setTransactionData(data);
      }
    };
    useEffect(()=>
  {
    console.log('useEffect() for PendingJobsModal')
    fetchAllTransactionsData(); 
  },[])

    const handleDialogClose = (event, reason) => {
        if (reason !== "backdropClick") {
            setOpenPendingJobDlg(false);
        //   handleReset()
        }
      };

      function createAutoJob(
        jobid,
        activityid,
        jobname,
        assetid,
        assetname,
        logbookid,
        formname,
        logbookversion,
        performer,
        reviewer,
        status
      ) {
        return {
          jobid: jobid,
          activityid: activityid !== undefined ? activityid : null,
          // jobname: "Auto job created by " + jobname,
          jobname:jobname,
          assetid: assetid !== undefined ? assetid : null,
          assetname: assetname !== undefined ? assetname : null,
          logbookid: logbookid,
          formname: formname,
          logbookversion: logbookversion,
          performer: performer,
          reviewer: reviewer,
          //activitystarttime: activitystarttime,
          status: status,
        };
      }
    
      const finishLastJob=async()=>
      {
        console.log('finishLastJob() called')
        const success=await updateJobTime(pendingJobDetailsForSelectedAsset)
          if(success)
          {
              setSnackbarMessage("Data updated successfully !")
              setSnackbarSeverity("success")
              setSnackbarOpen(true)
              setOpenPendingJobDlg(false)
              setMainLogbookSelection("")
          }
          else{
            setSnackbarMessage("Error !")
                setSnackbarSeverity("error")
                setSnackbarOpen(true)
            }
      }


      const updateJobDetails=async()=>
      {
          console.log('updateJobDetails() called')
          const success=await updateJobTime(pendingJobDetailsForSelectedAsset)
          if(success)
          {
              setSnackbarMessage("Data updated successfully !")
              setSnackbarSeverity("success")
              setSnackbarOpen(true)
              setOpenPendingJobDlg(false)
              //Now i need to create a new instance of job and gets navigated to the logbook
              const generateJobId = "AJ" + dayjs().format("YYYYMMDDTHHmmssSSS");
              const generateActivityId = "AA" + dayjs().format("YYYYMMDDTHHmmssSSS");
              console.log("Generated JobId : ", generateJobId);
              console.log("Generated ActivityId : ", generateActivityId);
              console.log('Current PendingJobDetails : ',pendingJobDetailsForSelectedAsset)
              const newAutoJob = createAutoJob(
                generateJobId,
                generateActivityId,
                // "info@greenwave.co.in", //Later on it will be changed dynamically ....
                // decryptTokenId(sessionStorage.getItem("username")),//Auto Job created by <> will be changed 
                pendingJobDetailsForSelectedAsset.jobname,
                pendingJobDetailsForSelectedAsset.id,
                pendingJobDetailsForSelectedAsset.assetName,
                pendingJobDetailsForSelectedAsset.logbookid,
                pendingJobDetailsForSelectedAsset.formname,
                pendingJobDetailsForSelectedAsset.logbookversion,
                // "info@greenwave.co.in",
                // decryptTokenId(sessionStorage.getItem("username")),
                pendingJobDetailsForSelectedAsset.performer,
                pendingJobDetailsForSelectedAsset.reviewer,
                "Started"
              );
          
              console.log("New Auto Job Object : ", newAutoJob);
              const success = await createNewAutoJob(newAutoJob);
              const currentTransactionData=await getAllTransactions(
                generateJobId,
                generateActivityId,
                pendingJobDetailsForSelectedAsset.formname,
                pendingJobDetailsForSelectedAsset.logbookversion
              );
              console.log('Current Transaction Data : ',currentTransactionData)
              if(!currentTransactionData)
              {
                console.error('Transaction Data fetch failed !')
                setSnackbarMessage("Error !")
                setSnackbarSeverity("error")
                setSnackbarOpen(true)
                return;
              }
              if (success) {
                localStorage.setItem("jobId", generateJobId);
                localStorage.setItem("activityId", generateActivityId);
                localStorage.setItem("formName", pendingJobDetailsForSelectedAsset.formname);
                localStorage.setItem("versionNumber", pendingJobDetailsForSelectedAsset.logbookversion);
                //Set LocalVariables
                setLocalVariablesForSelfJob // A similar new job is getting created 
                              (
                                 generateJobId
                                ,generateActivityId
                                ,pendingJobDetailsForSelectedAsset.jobname
                                ,pendingJobDetailsForSelectedAsset.reviewer
                                ,pendingJobDetailsForSelectedAsset.performer
                                ,pendingJobDetailsForSelectedAsset.status
                                ,pendingJobDetailsForSelectedAsset.remarks
                                ,pendingJobDetailsForSelectedAsset.formname
                                ,pendingJobDetailsForSelectedAsset.logbookversion
                                // ,new Date()
                                ,dayjs().format("DD-MM-YYYY HH:mm:ss")

                               
                              )
                navigate("/workflow/LogbookForm"
                  // , {
                  // state: {
                  //   jobId: generateJobId,
                  //   activityId: generateActivityId,
                  //   // userId: "info@greenwave.co.in", //Later on it will be changed dynamically
                  //   userId: currentLogbookApprover,
                  //   formName: pendingJobDetailsForSelectedAsset.formname,
                  //   versionNumber: pendingJobDetailsForSelectedAsset.logbookversion,
                  //   transactionData: currentTransactionData.length > 0 ? currentTransactionData[currentTransactionData.length-1]:{}, 
                  // },
                // }
              );
              }
          }
          else{
          setSnackbarMessage("Error Updating data !")
              setSnackbarSeverity("error")
              setSnackbarOpen(true)
          }
      }


      const pendingJobHeaders=["Job Id","Asset Id","Asset Name","Logbook","Performer","Reviewer","Current Status"]
      const pendingJobProps=["jobid","assetid","assetname","formname","performer","reviewer","status"]


     const handleContinuePreviousLogbook = async () => {
       console.log("handleContinuePreviousLogbook() called ");
       console.log('Current transaction : ',transactionData)

       const currentData = {
         jobId: pendingJobDetailsForSelectedAsset.jobid,
         activityId: pendingJobDetailsForSelectedAsset.activityid,
         userId: pendingJobDetailsForSelectedAsset.performer, //userId will be the performer right
         formName: pendingJobDetailsForSelectedAsset.formname,
         versionNumber: pendingJobDetailsForSelectedAsset.logbookversion,
         transactionData: transactionData.length > 0 ? transactionData[transactionData.length-1]:{},
       };
       console.log("Current Data : ", currentData);

       let data = await getAllCellInfoByFormNameAndVersion(
         pendingJobDetailsForSelectedAsset.formname,
         pendingJobDetailsForSelectedAsset.logbookversion
       );
       console.log("Cell Details of Form : ", data);
       if (data) {
        localStorage.setItem("jobId", pendingJobDetailsForSelectedAsset.jobid);
        localStorage.setItem("activityId", pendingJobDetailsForSelectedAsset.activityid);
        localStorage.setItem("formName", pendingJobDetailsForSelectedAsset.formname);
        localStorage.setItem("versionNumber", pendingJobDetailsForSelectedAsset.logbookversion);
        //Set Localvariables
        setLocalVariablesForSelfJob
                              (
                                pendingJobDetailsForSelectedAsset.jobid
                                ,pendingJobDetailsForSelectedAsset.activityid
                                ,pendingJobDetailsForSelectedAsset.jobname
                                ,pendingJobDetailsForSelectedAsset.reviewer
                                ,pendingJobDetailsForSelectedAsset.performer
                                ,pendingJobDetailsForSelectedAsset.status
                                ,pendingJobDetailsForSelectedAsset.remarks
                                ,pendingJobDetailsForSelectedAsset.formname
                                ,pendingJobDetailsForSelectedAsset.logbookversion
                                ,pendingJobDetailsForSelectedAsset.activitystarttime 
                                ? dayjs(pendingJobDetailsForSelectedAsset.activitystarttime).format("DD-MM-YYYY HH:mm:ss")
                                : null
                                ,pendingJobDetailsForSelectedAsset.activityendtime 
                                ? dayjs(pendingJobDetailsForSelectedAsset.activityendtime).format("DD-MM-YYYY HH:mm:ss")
                                : null
                                ,pendingJobDetailsForSelectedAsset.reviewstarttime 
                                ? dayjs(pendingJobDetailsForSelectedAsset.reviewstarttime).format("DD-MM-YYYY HH:mm:ss")
                                : null
                              )
         navigate("/workflow/LogbookForm"
        //   , {
        //    state: {
        //      jobId: pendingJobDetailsForSelectedAsset.jobid,
        //      activityId: pendingJobDetailsForSelectedAsset.activityid,
        //      userId: pendingJobDetailsForSelectedAsset.performer, //userId will be the performer right
        //      formName: pendingJobDetailsForSelectedAsset.formname,
        //      versionNumber: pendingJobDetailsForSelectedAsset.logbookversion,
        //      transactionData: transactionData.length > 0 ? transactionData[transactionData.length-1]:{},
        //    },
        //  }
        );
       } else {
         console.log("Logbook not found ! ");
         setSnackbarMessage("Logbook Not found !");
         setSnackbarSeverity("error");
         setSnackbarOpen(true);
       }
     };

  return (
    <div>
      <Modal
        open={openPendingJobDlg}
        onClose={(event, reason) => handleDialogClose(event, reason)}
        aria-labelledby="modal-title"
        aria-describedby="modal-description"
        disableEscapeKeyDown
        disableScrollLock
      >
        <Box sx={style}>
          <Box
            maxWidth="xl"
            sx={{
              //   display: "flex",
              //   justifyContent: "space-between",
              // maxHeight: "500px",
              width: "35rem",
              //height:"30rem"
              // overflow: "auto",
              // p: 2,
            }}
          >
            <IconButton
              aria-label="close"
              onClick={(event, reason) => handleDialogClose(event, reason)}
              sx={{
                position: "absolute",
                right: 8,
                top: 8,
                color: (theme) => theme.palette.grey[500],
              }}
            >
              <CloseIcon color="error" />
            </IconButton>
            <DialogTitle
              sx={{
                m: 0,
                p: 2,
                fontWeight: "bold",
                color: "blue",
                textAlign: "left",
                fontSize: "0.9rem",
                marginTop: "0.4rem",
              }}
              id="customized-dialog-title"
            >
              <Chip
                label={
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <div style={{paddingRight:".1rem"}}>
                    Asset / Logbook is busy
                    </div>
                    <Watch visible={true} height="18" width="36" />
                  </div>
                }
              />
            </DialogTitle>
            <Divider />
            <DialogContent>
              {pendingJobHeaders.map((element, index) => (
                <Fragment key={index}>
                  <Stack direction="row" spacing={4}>
                    <Stack direction="column" spacing={4} width={"150px"}>
                      <Item>{element}</Item>
                    </Stack>
                    <Stack direction="column" spacing={4}>
                      <div style={{ marginTop: "10px" }}>
                        {pendingJobDetailsForSelectedAsset[
                          pendingJobProps[index]
                        ]?.length > 0 ? (
                          <Chip
                            label={
                              pendingJobDetailsForSelectedAsset[
                                pendingJobProps[index]
                              ]
                            }
                          />
                        ):(
                          <Chip
                            label={
                              "NA"}
                              
                            
                          />
                        )}
                      </div>
                    </Stack>
                  </Stack>
                  <br />
                </Fragment>
              ))}

              <Stack direction="row" spacing={4}>
                <Stack direction="column" spacing={4} width={"150px"}>
                  <Item>Start Time</Item>
                </Stack>
                <Stack direction="column" spacing={4}>
                  <div style={{ marginTop: "10px" }}>
                    {/* {dayjs(
                      pendingJobDetailsForSelectedAsset.activitystarttime
                    ).format('D MMM YY h:mm A') } */}
                    <Chip
                      label={formatDatetime(
                        dayjs(
                          pendingJobDetailsForSelectedAsset.activitystarttime
                        )
                      )}
                    />
                  </div>
                </Stack>
              </Stack>
              <br />
              {pendingJobDetailsForSelectedAsset.performer ===
                currentLogbookApprover &&
                pendingJobDetailsForSelectedAsset.status &&
                pendingJobDetailsForSelectedAsset.status.toLowerCase() ===
                  "started" && (
                  <Stack direction="row" spacing={4} display="flex-start">
                    <Button
                      size="small"
                      startIcon=<StopCircleIcon />
                      color="secondary"
                      variant="contained"
                      onClick={finishLastJob}
                    >
                      Finish Last
                    </Button>
                    <Button
                      startIcon=<PlayCircleFilledWhiteIcon />
                      size="small"
                      color="warning"
                      variant="contained"
                      onClick={handleContinuePreviousLogbook}
                    >
                      Continue Previous
                    </Button>
                    <Button
                      startIcon=<PlayArrowIcon />
                      size="small"
                      color="success"
                      variant="contained"
                      onClick={updateJobDetails}
                    >
                      Start New
                    </Button>
                  </Stack>
                )}
            </DialogContent>
          </Box>
        </Box>
      </Modal>
    </div>
  );
}

 