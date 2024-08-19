import React, { useEffect } from "react";
import JobPieChart from "./JobPiechart";
import HorizontalGraph from "./HorizontalGraph";
import {
  Avatar,
  Button,
  Grid,
  Stack,
  Tooltip,
  Typography,
  styled,
  Paper,
  Modal,
  Box,
  Chip,
  Badge,
} from "@mui/material";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import { green, orange, red } from "@mui/material/colors";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import { useState } from "react";

const PaddedPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(2),
  // textAlign: "center",
  color: theme.palette.text.secondary,
}));
const BoldTableCell = styled(TableCell)(({ theme }) => ({
  // fontWeight: 'bold',
  backgroundColor: "black",
  color: "white",
}));

export default function Stats({ open, setOpen, data, jobDetails }) {
  //States
  const [pendingjobs, setPendingJobs] = useState(null);
  const [approvedjobs, setApprovedJobs] = useState(null);
  const [rejectedjobs, setRejectedJobs] = useState(null);

  const [todaysActivities, setTodaysActivities] = useState(null);
  const [approvedActivities, setApprovedActivities] = useState(null);
  const [rejectedActivities, setRejectedActivities] = useState(null);

  //Functions
  const handleClose = () => setOpen(false);

  //Function to convert object to array(from this {2023-01-03:1,2023-01-04:1} to this [{date:2023-01-03,value:1,date:2023-01-04,value:2}])
  const convertHorizontalGraphToArray = (obj) => {
    const convertedArray = Object.keys(obj).map((date) => ({
      date: date,
      value: obj[date],
    }));
    return convertedArray;
  };
  const convertPieChartToArray = (obj) => {
    const convertedArray = Object.keys(obj).map((key) => ({
      label: key === "ontime" ? "On Time" : "Late",
      value: obj[key],
      color: key === "ontime" ? "green" : "red",
    }));
    return convertedArray;
  };

  const renderdata = () => {
    if (
      data &&
      Object.keys(data).length > 0 &&
      Object.keys(data.approved).length > 0
    )
      setApprovedJobs(convertHorizontalGraphToArray(data.approved));
    else setApprovedJobs(null);
    if (
      data &&
      Object.keys(data).length > 0 &&
      Object.keys(data.pending).length > 0
    )
      setPendingJobs(convertHorizontalGraphToArray(data.pending));
    else setPendingJobs(null);
    if (
      data &&
      Object.keys(data).length > 0 &&
      Object.keys(data.rejected).length > 0
    )
      setRejectedJobs(convertHorizontalGraphToArray(data.rejected));
    else setRejectedJobs(null);

    if (
      data &&
      Object.keys(data).length > 0 &&
      Object.keys(data.approvedactivities).length > 0
    )
      setApprovedActivities(convertPieChartToArray(data.approvedactivities));
    else setApprovedActivities(null);
    if (
      data &&
      Object.keys(data).length > 0 &&
      Object.keys(data.rejectedactivities).length > 0
    )
      setRejectedActivities(convertPieChartToArray(data.rejectedactivities));
    else setRejectedActivities(null);
    if (
      data &&
      Object.keys(data).length > 0 &&
      Object.keys(data.todaysactivities).length > 0
    )
      setTodaysActivities(convertPieChartToArray(data.todaysactivities));
    else setTodaysActivities(null);
  };
  //Use effect
  useEffect(() => {
    renderdata();
  }, [data]);
  useEffect(() => {
    console.log("Today;s activities::", todaysActivities);
  }, [todaysActivities]);
  return (
    <Modal
      open={open}
      onClose={handleClose}
      aria-labelledby="stats-modal"
      aria-describedby="stats-modal-description"
      sx={{
        marginLeft: "10%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: "80%",
      }}
    >
      <>
        <Grid container spacing={1} mt={3}>
          <Grid item xs={4}>
            <PaddedPaper
              elevation={3}
              sx={{ display: "flex", flexDirection: "row", height: "55px" }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                 
                }}
              >
                <Typography sx={{ marginRight: "1rem"}}>Pending</Typography>

                <Stack
                  direction="row"
                  spacing={1}
                  columnGap="1.2rem"
                  sx={{ width: "100%" }}
                >
                  <Tooltip title="Low Priority Job">
                    {/* <Button
                      variant="contained"
                      
                      color="info"
                      startIcon={<InfoOutlinedIcon fontSize="small" />}
                      size="small"
                    >
                      {data?.criticalitycount?.low}
                    </Button> */}
                    <Badge
                      color="info"
                      sx={{ fontSize: "2rem" }}
                      badgeContent={data?.criticalitycount?.low}
                      showZero
                    ></Badge>
                  </Tooltip>
                  <Tooltip title="Normal Priority Job">
                    {/* <Button
                      variant="contained"
                      color="warning"
                      startIcon={<WarningAmberOutlinedIcon fontSize="small" />}
                      size="small"
                    >
                      {data?.criticalitycount?.normal}
                    </Button> */}
                    <Badge
                      color="success"
                      badgeContent={data?.criticalitycount?.normal}
                      showZero
                    ></Badge>
                  </Tooltip>
                  <Tooltip title="Critical Priority Job">
                    {/* <Button
                      variant="contained"
                      color="error"
                      startIcon={<CancelOutlinedIcon fontSize="small" />}
                      size="small"
                    >
                      {data?.criticalitycount?.critical}
                    </Button> */}
                    <Badge
                      color="error"
                      badgeContent={data?.criticalitycount?.critical}
                      showZero
                    ></Badge>
                  </Tooltip>
                </Stack>
              </div>
            </PaddedPaper>
          </Grid>
          <Grid item xs={4}>
            <PaddedPaper
              elevation={3}
              // sx={{ display: "flex", justifyContent: "center" }}
            >
              <Typography>Approved</Typography>
            </PaddedPaper>
          </Grid>
          <Grid item xs={4}>
            <PaddedPaper
              elevation={3}
              // sx={{ display: "flex", justifyContent: "center" }}
            >
              <Typography>Rejected</Typography>
            </PaddedPaper>
          </Grid>
          <Grid item xs={2}>
            <PaddedPaper
              elevation={3}
              sx={{
                display: "flex",
                flexDirection: "row",
                justifyContent: "space-between",
              }}
            >
              <Typography>Job</Typography>
              <Avatar
                sx={{
                  bgcolor: orange[500],
                  width: 24,
                  height: 24,
                  //marginLeft: 10,
                }}
              >
                {data?.jobCountBasedOnStatus?.notstarted}
              </Avatar>
            </PaddedPaper>
          </Grid>
          <Grid item xs={2}>
            <PaddedPaper
              elevation={3}
              sx={{
                display: "flex",
                flexDirection: "row",
                justifyContent: "space-between",
              }}
            >
              <Typography>Activity</Typography>
              <Avatar
                sx={{
                  bgcolor: orange[500],
                  width: 24,
                  height: 24,
                  //marginLeft: 10,
                }}
              >
                {data?.activityCountBasedOnStatus?.notstarted}
              </Avatar>
            </PaddedPaper>
          </Grid>
          <Grid item xs={2}>
            <PaddedPaper
              elevation={3}
              sx={{
                display: "flex",
                flexDirection: "row",
                justifyContent: "space-between",
              }}
            >
              <Typography>Job</Typography>
              <Avatar
                sx={{
                  bgcolor: green[500],
                  width: 24,
                  height: 24,
                  //marginLeft: 10,
                }}
              >
                {data?.jobCountBasedOnStatus?.approved}
              </Avatar>
            </PaddedPaper>
          </Grid>
          <Grid item xs={2}>
            <PaddedPaper
              elevation={3}
              sx={{
                display: "flex",
                flexDirection: "row",
                justifyContent: "space-between",
              }}
            >
              <Typography>Activity</Typography>
              <Avatar
                sx={{
                  bgcolor: green[500],
                  width: 24,
                  height: 24,
                  //marginLeft: 10,
                }}
              >
                {data?.activityCountBasedOnStatus?.approved}
              </Avatar>
            </PaddedPaper>
          </Grid>
          <Grid item xs={2}>
            <PaddedPaper
              elevation={3}
              sx={{
                display: "flex",
                flexDirection: "row",
                justifyContent: "space-between",
              }}
            >
              <Typography>Job</Typography>
              <Avatar
                sx={{
                  bgcolor: red[500],
                  width: 24,
                  height: 24,
                  //marginLeft: 10,
                }}
              >
                {data?.jobCountBasedOnStatus?.rejected}
              </Avatar>
            </PaddedPaper>
          </Grid>
          <Grid item xs={2}>
            <PaddedPaper
              elevation={3}
              sx={{
                display: "flex",
                flexDirection: "row",
                justifyContent: "space-between",
              }}
            >
              <Typography>Activity</Typography>
              <Avatar
                sx={{
                  bgcolor: red[500],
                  width: 24,
                  height: 24,
                  // marginLeft: 10,
                }}
              >
                {data?.activityCountBasedOnStatus?.rejected}
              </Avatar>
            </PaddedPaper>
          </Grid>
          <Grid item xs={2}>
            <PaddedPaper elevation={3}>
              <HorizontalGraph dataset={pendingjobs} />
            </PaddedPaper>
          </Grid>
          <Grid item xs={2}>
            <PaddedPaper elevation={3}>
              <JobPieChart
                dataset={todaysActivities}
                label={"Today's Glance"}
                nullvalue={"No activity to display"}
              />
            </PaddedPaper>
          </Grid>
          <Grid item xs={2}>
            <PaddedPaper elevation={3}>
              <HorizontalGraph dataset={approvedjobs} />
            </PaddedPaper>
          </Grid>
          <Grid item xs={2}>
            <PaddedPaper elevation={3}>
              <JobPieChart
                label={"Approved Activity"}
                dataset={approvedActivities}
                nullvalue={"No activity to display"}
              />
            </PaddedPaper>
          </Grid>
          <Grid item xs={2}>
            <PaddedPaper elevation={3}>
              <HorizontalGraph dataset={rejectedjobs} />
            </PaddedPaper>
          </Grid>

          <Grid item xs={2}>
            <PaddedPaper elevation={3}>
              <JobPieChart
                label={"Rejected Activity"}
                dataset={rejectedActivities}
                nullvalue={"No activity to display"}
              />
            </PaddedPaper>
          </Grid>
        </Grid>
        <br />
        <TableContainer component={Paper} sx={{ maxHeight: "25rem" }}>
          <Table>
            <TableHead>
              <TableRow>
                <BoldTableCell align="center">Job Name</BoldTableCell>
                <BoldTableCell align="center">Job ID</BoldTableCell>
                <BoldTableCell align="center">Status</BoldTableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {jobDetails?.map((job, index) => (
                <TableRow key={index}>
                  <TableCell align="center">{job.jobName}</TableCell>
                  <TableCell align="center">{job.jobID}</TableCell>
                  <TableCell align="center">
                    <Chip
                      label={job.jobStatus}
                      size="small"
                      color={
                        job.jobStatus.toLowerCase() === "started"
                          ? "success"
                          : job.jobStatus.toLowerCase() === "completed"
                          ? "primary"
                          : job.jobStatus.toLowerCase() === "sent for approvral"
                          ? "success"
                          : job.jobStatus.toLowerCase() === "rejected"
                          ? "error"
                          : "default"
                      }
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </>
    </Modal>
  );
}
