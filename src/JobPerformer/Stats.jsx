import {
  Avatar,
  Badge,
  Box,
  Chip,
  Collapse,
  Grid,
  IconButton,
  Modal,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
  styled,
} from "@mui/material"; // Import Material UI components
import { green, orange, red } from "@mui/material/colors"; // Import color utilities from Material UI
import React, { useEffect, useState } from "react"; // Import React and useEffect hook
import HorizontalGraph from "./HorizontalGraph"; // Import HorizontalGraph component
import JobPieChart from "./JobPiechart"; // Import JobPieChart component
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown"; // Icon for downward arrow
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight"; // Icon for rightward arrow

// Styled Paper component with padding
const PaddedPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(2),
  // textAlign: "center", // Center text alignment (commented out)
  color: theme.palette.text.secondary, // Set text color
}));

// Styled TableCell component with bold text and specific background color
const BoldTableCell = styled(TableCell)(({ theme }) => ({
  // fontWeight: 'bold', // Bold font weight (commented out)
  backgroundColor: "black", // Set background color to black
  color: "white", // Set text color to white
}));

// // Defining styles for various components using a styles object
// const styles = {
//   typography: {
//     fontSize: "0.9rem", // Setting font size
//     color: "white", // Setting text color to white
//     fontWeight: 400, // Setting font weight
//     textAlign: "center", // Center aligning text
//   },
//   jobHead: {
//     backgroundColor: "#263238", // Setting background color for job header
//     padding: "12px", // Setting padding for job header
//   },
//   activityHead: {
//     backgroundColor: "#565b5e", // Setting background color for activity header
//     padding: "7px", // Setting padding for activity header
//     width: "900px", // Setting width for activity header
//   },
//   tableCellHeader: {
//     padding: "5px", // Setting padding for table header cells
//   },
//   tableCell: {
//     padding: "10px", // Setting padding for table cells
//   },
// };
// Main Stats component
export default function Stats({ open, setOpen, data, jobDetails }) {
  // States to manage job and activity counts
  const [pendingjobs, setPendingJobs] = useState(null); // State for pending jobs
  const [approvedjobs, setApprovedJobs] = useState(null); // State for approved jobs
  const [rejectedjobs, setRejectedJobs] = useState(null); // State for rejected jobs

  const [todaysActivities, setTodaysActivities] = useState(null); // State for today's activities
  const [approvedActivities, setApprovedActivities] = useState(null); // State for approved activities
  const [rejectedActivities, setRejectedActivities] = useState(null); // State for rejected activities
  const [openRows, setOpenRows] = useState([]); //State to  track which rows are open

  //Function to expand a job and display it's activities
  const handleRowClick = (index) => {
    const newRows = Array(jobDetails?.length).fill(false); // Create a new array to track the open/closed state of each row, initialized to false
    let newOpenRows = null;
    console.log("Open....", openRows?.length);
    newOpenRows = openRows?.length === 0 ? newRows : openRows; // Initialize newOpenRows; if there are no currently open rows, use the newRows array
    newOpenRows = newOpenRows.map((row, i) => {
      return i === index ? !row : false;
    });
    setOpenRows(newOpenRows);//Set the open rows with new set of values
  };
  // Function to close the modal
  const handleClose = () => setOpen(false);

  // Function to convert object to array for horizontal graph
  const convertHorizontalGraphToArray = (obj) => {
    const convertedArray = Object.keys(obj).map((date) => ({
      date: date,
      value: obj[date],
    }));
    return convertedArray; // Return the converted array
  };

  // Function to convert object to array for pie chart
  const convertPieChartToArray = (obj) => {
    const convertedArray = Object.keys(obj).map((key) => ({
      label: key === "ontime" ? "On Time" : "Late", // Set label based on key
      value: obj[key], // Set value from object
      color: key === "ontime" ? "green" : "red", // Set color based on key
    }));
    return convertedArray; // Return the converted array
  };

  // Function to render data into state variables
  const renderdata = () => {
    if (
      data &&
      Object.keys(data).length > 0 &&
      Object.keys(data.approved).length > 0
    )
      setApprovedJobs(convertHorizontalGraphToArray(data.approved));
    // Set approved jobs data
    else setApprovedJobs(null); // Set to null if no data

    if (
      data &&
      Object.keys(data).length > 0 &&
      Object.keys(data.pending).length > 0
    )
      setPendingJobs(convertHorizontalGraphToArray(data.pending));
    // Set pending jobs data
    else setPendingJobs(null); // Set to null if no data

    if (
      data &&
      Object.keys(data).length > 0 &&
      Object.keys(data.rejected).length > 0
    )
      setRejectedJobs(convertHorizontalGraphToArray(data.rejected));
    // Set rejected jobs data
    else setRejectedJobs(null); // Set to null if no data

    if (
      data &&
      Object.keys(data).length > 0 &&
      Object.keys(data.approvedactivities).length > 0
    )
      setApprovedActivities(convertPieChartToArray(data.approvedactivities));
    // Set approved activities data
    else setApprovedActivities(null); // Set to null if no data

    if (
      data &&
      Object.keys(data).length > 0 &&
      Object.keys(data.rejectedactivities).length > 0
    )
      setRejectedActivities(convertPieChartToArray(data.rejectedactivities));
    // Set rejected activities data
    else setRejectedActivities(null); // Set to null if no data

    if (
      data &&
      Object.keys(data).length > 0 &&
      Object.keys(data.todaysactivities).length > 0
    )
      setTodaysActivities(convertPieChartToArray(data.todaysactivities));
    // Set today's activities data
    else setTodaysActivities(null); // Set to null if no data
  };

  // Use effect to render data on component mount
  useEffect(() => {
    renderdata(); // Call renderdata function
  }, [data]);

  // JSX for the modal content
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
          {/* Grid items for displaying job and activity counts */}
          <Grid item xs={12} sm={12} md={4} lg={4} xl={4}>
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
                <Typography sx={{ marginRight: "1rem" }}>Pending</Typography>

                <Stack
                  direction="row"
                  spacing={1}
                  columnGap="1.2rem"
                  sx={{ width: "100%" }}
                >
                  {/* Badges for low, normal, and critical priority jobs */}
                  <Tooltip title="Low Priority Job">
                    <Badge
                      color="info"
                      sx={{ fontSize: "2rem" }}
                      badgeContent={data?.criticalitycount?.low}
                      showZero
                    ></Badge>
                  </Tooltip>
                  <Tooltip title="Normal Priority Job">
                    <Badge
                      color="success"
                      badgeContent={data?.criticalitycount?.normal}
                      showZero
                    ></Badge>
                  </Tooltip>
                  <Tooltip title="Critical Priority Job">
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
          {/* More grid items for displaying job and activity counts */}
          <Grid item xs={12} sm={12} md={4} lg={4} xl={4}>
            <PaddedPaper
              elevation={3}
              // sx={{ display: "flex", justifyContent: "center" }}
            >
              <Typography>Approved</Typography>
            </PaddedPaper>
          </Grid>
          <Grid item xs={12} sm={12} md={4} lg={4} xl={4}>
            <PaddedPaper
              elevation={3}
              // sx={{ display: "flex", justifyContent: "center" }}
            >
              <Typography>Rejected</Typography>
            </PaddedPaper>
          </Grid>
          {/* More grid items for displaying job and activity counts */}
          <Grid item xs={6} sm={6} md={2} lg={2} xl={2}>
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
                  // marginLeft: 10,
                }}
              >
                {data?.jobCountBasedOnStatus?.notstarted}
              </Avatar>
            </PaddedPaper>
          </Grid>
          <Grid item xs={6} sm={6} md={2} lg={2} xl={2}>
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
                  // marginLeft: 10,
                }}
              >
                {data?.activityCountBasedOnStatus?.notstarted}
              </Avatar>
            </PaddedPaper>
          </Grid>
          {/* More grid items for displaying job and activity counts */}
          <Grid item xs={6} sm={6} md={2} lg={2} xl={2}>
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
                  // marginLeft: 10,
                }}
              >
                {data?.jobCountBasedOnStatus?.approved}
              </Avatar>
            </PaddedPaper>
          </Grid>
          <Grid item xs={6} sm={6} md={2} lg={2} xl={2}>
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
                  // marginLeft: 10,
                }}
              >
                {data?.activityCountBasedOnStatus?.approved}
              </Avatar>
            </PaddedPaper>
          </Grid>
          {/* More grid items for displaying job and activity counts */}
          <Grid item xs={6} sm={6} md={2} lg={2} xl={2}>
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
                  // marginLeft: 10,
                }}
              >
                {data?.jobCountBasedOnStatus?.rejected}
              </Avatar>
            </PaddedPaper>
          </Grid>
          <Grid item xs={6} sm={6} md={2} lg={2} xl={2}>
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
          {/* Grid items for displaying horizontal graphs */}
          <Grid item xs={6} sm={6} md={2} lg={2} xl={2}>
            <PaddedPaper elevation={3}>
              <HorizontalGraph dataset={pendingjobs} />
            </PaddedPaper>
          </Grid>
          <Grid item xs={6} sm={6} md={2} lg={2} xl={2}>
            <PaddedPaper elevation={3}>
              <JobPieChart
                dataset={todaysActivities}
                label={"Today's Glance"}
                nullvalue={"No activity to display"}
              />
            </PaddedPaper>
          </Grid>
          {/* More grid items for displaying horizontal graphs */}
          <Grid item xs={6} sm={6} md={2} lg={2} xl={2}>
            <PaddedPaper elevation={3}>
              <HorizontalGraph dataset={approvedjobs} />
            </PaddedPaper>
          </Grid>
          <Grid item xs={6} sm={6} md={2} lg={2} xl={2}>
            <PaddedPaper elevation={3}>
              <JobPieChart
                label={"Approved Activity"}
                dataset={approvedActivities}
                nullvalue={"No activity to display"}
              />
            </PaddedPaper>
          </Grid>
          <Grid item xs={6} sm={6} md={2} lg={2} xl={2}>
            <PaddedPaper elevation={3}>
              <HorizontalGraph dataset={rejectedjobs} />
            </PaddedPaper>
          </Grid>

          <Grid item xs={6} sm={6} md={2} lg={2} xl={2}>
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
        {/* Table for displaying job details */}

        <TableContainer component={Paper} sx={{ maxHeight: "25rem" }}>
          <Table>
            <TableHead>
              <TableRow>
                <BoldTableCell></BoldTableCell>
                <BoldTableCell align="center">Job Name</BoldTableCell>
                <BoldTableCell align="center">Status</BoldTableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {jobDetails?.map((job, index) => (
                <React.Fragment key={index}>
                  <TableRow key={index}>
                    <TableCell>
                      <IconButton
                        aria-label="expand row"
                        size="small"
                        onClick={() => handleRowClick(index)}
                      >
                        {openRows[index] ? (
                          <KeyboardArrowDownIcon />
                        ) : (
                          <KeyboardArrowRightIcon />
                        )}
                      </IconButton>
                    </TableCell>
                    <TableCell align="center">{job.jobName}</TableCell>
                    <TableCell align="center">
                      <Chip
                        label={job.jobStatus}
                        size="small"
                        color={
                          job.jobStatus.toLowerCase() === "started"
                            ? "success"
                            : job.jobStatus.toLowerCase() === "completed"
                            ? "primary"
                            : job.jobStatus.toLowerCase() ===
                              "sent for approval"
                            ? "success"
                            : job.jobStatus.toLowerCase() === "rejected"
                            ? "error"
                            : "default"
                        }
                      />
                    </TableCell>
                  </TableRow>
                  {openRows[index] && (
                    <TableRow>
                      <TableCell colSpan={12}>
                        <Collapse
                          in={openRows[index]}
                          timeout="auto"
                          unmountOnExit
                        >
                          {/* collapsible table which contains the details of the activities
                           * for the expanded job
                           */}
                          <Box>
                            <Table size="small" aria-label="purchases">
                              <TableHead>
                                <TableRow>
                                  <TableCell
                                    className="Expanded-MuiDatatableTableHeader"
                                    sx={{ color: "white" }}
                                    align="center"
                                  >
                                    Activity Name
                                  </TableCell>
                                  <TableCell
                                    className="Expanded-MuiDatatableTableHeader"
                                    sx={{ color: "white" }}
                                    align="center"
                                  >
                                    Status
                                  </TableCell>
                                </TableRow>
                              </TableHead>
                              <TableBody>
                                {job.task.activityList.map(
                                  (activity, activityIndex) => (
                                    <TableRow key={activityIndex}>
                                      <TableCell align="center">
                                        <Chip
                                          label={activity.activityName}
                                          color={
                                            activity.enforce === true
                                              ? "warning"
                                              : "default"
                                          }
                                        />
                                      </TableCell>
                                      <TableCell align="center">
                                        {/* <Chip
                                        size="small"
                                        label={activity.actvityStatus}
                                        color={
                                          activity.actvityStatus === "Completed"
                                            ? "success"
                                            : activity.actvityStatus ===
                                              "Sent For Approval"
                                            ? "primary"
                                            : "default"
                                        }
                                        
                                      /> */}
                                        <Chip
                                          label={activity.actvityStatus}
                                          color={
                                            activity.actvityStatus.toLowerCase() ===
                                            "started"
                                              ? "success"
                                              : activity.actvityStatus.toLowerCase() ===
                                                "completed"
                                              ? "primary"
                                              : activity.actvityStatus.toLowerCase() ===
                                                "sent for approval"
                                              ? "success"
                                              : activity.actvityStatus.toLowerCase() ===
                                                "rejected"
                                              ? "error"
                                              : "default"
                                          }
                                        />
                                      </TableCell>
                                    </TableRow>
                                  )
                                )}
                              </TableBody>
                            </Table>
                          </Box>
                        </Collapse>
                      </TableCell>
                    </TableRow>
                  )}
                </React.Fragment>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </>
    </Modal>
  );
}
