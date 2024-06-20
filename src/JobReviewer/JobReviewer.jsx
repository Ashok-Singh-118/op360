import {
  Box,
  Button,
  Container,
  Grid,
  Paper,
  Stack,
  Typography,
  styled,
} from "@mui/material";
import PendingOutlinedIcon from "@mui/icons-material/PendingOutlined";
import AutorenewOutlinedIcon from "@mui/icons-material/AutorenewOutlined";
import ThumbUpOutlinedIcon from "@mui/icons-material/ThumbUpOutlined";
import ThumbDownOutlinedIcon from "@mui/icons-material/ThumbDownOutlined";
import React, { useEffect, useState } from "react";
import ApprovedTable from "./ApproveTable";
import axios from "axios";
import Chart from "./Chart";
import { useNavigate } from "react-router-dom";

const PaddedPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(2),
  // textAlign: "center",
  color: theme.palette.text.secondary,
}));

const JobReviewer = () => {
  const [jobs, setJobs] = useState([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [approvedCount, setApprovedCount] = useState(0);
  const [rejectedCount, setRejectedCount] = useState(0);
  const [filter, setFilter] = useState("");
  const navigate = useNavigate();
  // const reviewer='info@greenwave.co.in'
  const reviewer = sessionStorage.getItem("username");
  const [showpipispinner,setShowpipispinner]=useState(true)
  const [isDisabled,setDisabled]=useState([])

  const fetchData = async () => {
    try {
      const username = "user123";
      const password = "pass123";

      // Encode the username and password in base64
      const credentials = btoa(`${username}:${password}`);

      const response = await axios.get(
        `http://localhost:8099/jobs/jobreview/${reviewer}`,
        {
          headers: {
            Authorization: `Bearer ${sessionStorage.getItem("token")}`,
            "Content-Type": "application/json",
          },
        }
      );
      const data = response.data;
      let jobDetails = data.map((job) => ({
        ...job,
        reviewStarted: isReviewStarted(job),
      }));
      console.log("Job Details:",jobDetails)
      
      let pendingCountUpdate = 0;
      let approvedCountUpdate = 0;
      let rejectedCountUpdate = 0;
      jobDetails.forEach((element) => {
        if (element.jobStatus !== "Not Started") {
          pendingCountUpdate = pendingCountUpdate + 1;
        }
        if (element.jobStatus === "Completed")
          approvedCountUpdate = approvedCountUpdate + 1;
        if (element.jobStatus === "Rejected")
          rejectedCountUpdate = rejectedCountUpdate + 1;
      });
      setPendingCount(pendingCountUpdate);
      setRejectedCount(rejectedCountUpdate);
      setJobs(jobDetails);

      const responseApprovedCount = await axios.get(
        `http://localhost:8084/tasks/getCompletedJobCount/${reviewer}`,
        {
          headers: {
            Authorization: `Bearer ${sessionStorage.getItem("token")}`,
            
            "Content-Type": "application/json",
          },
        }
      );
      let approvedJobCount = responseApprovedCount.data;
      console.log("ApprovedJob count:", approvedJobCount);
      setApprovedCount(approvedJobCount);
    } catch {}
  };
  const isReviewStarted = (row) => {
    const check = row.task.activityList.every((activity) => {
      return activity.actvityStatus === "Completed";
    });
    const checkSelfJob=row.task.activityList.every((activity) => {
      return activity.performer === row.approver;
    })
    return check || checkSelfJob; // Return the result
  };
  const handleUseeffectFunctions=async()=>{
    await fetchData()
    setShowpipispinner(false)
    setDisabled([])
  }

  React.useEffect(() => {

    handleUseeffectFunctions();
  }, []);
  React.useEffect(() => {
    const interval = setInterval(() => {
      handleUseeffectFunctions();
    }, 1000);
    return () => clearInterval(interval);
  }, []);
  return (
    <div>
      {showpipispinner &&
            <div style={{display:'flex',flexDirection:'column',alignItems:'center'}}>
              <i className="pi pi-spin pi-spinner"  style={{ fontSize: '40px' }} />
              </div>
              
            }
      {!showpipispinner &&
      <Grid container>
        <Grid item xs={12}>
          <Container maxWidth="lg">
            <Grid container spacing={2} mt={3}>
              <Grid item container xs={2} spacing={0.5}>
                <Grid item xs={12}>
                  <PaddedPaper
                    elevation={3}
                    sx={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <Typography>Pending</Typography>
                    <Stack direction="row" spacing={2}>
                      <Button
                        variant="contained"
                        color="warning"
                        startIcon={<AutorenewOutlinedIcon fontSize="small" />}
                        size="small"
                      >
                        {pendingCount}
                      </Button>
                    </Stack>
                  </PaddedPaper>
                </Grid>
                <Grid item container spacing={0.5}>
                  <Grid item xs={12}>
                    <PaddedPaper elevation={12}>
                      <Chart data={pendingCount} />
                    </PaddedPaper>
                  </Grid>
                </Grid>
              </Grid>

              <Grid item container xs={2} spacing={0.5}>
                <Grid item xs={12}>
                  <PaddedPaper
                    elevation={24}
                    sx={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <Typography>Approved</Typography>
                    <Stack direction="row" spacing={2}>
                      <Button
                        variant="contained"
                        color="success"
                        startIcon={<ThumbUpOutlinedIcon fontSize="small" />}
                        size="small"
                      >
                        {approvedCount}
                      </Button>
                    </Stack>
                  </PaddedPaper>
                </Grid>
                <Grid item container spacing={0.5}>
                  <Grid item xs={12}>
                    <PaddedPaper elevation={12}>
                      <Chart data={approvedCount} />
                    </PaddedPaper>
                  </Grid>
                </Grid>
              </Grid>

              <Grid item container xs={2} spacing={0.5}>
                <Grid item xs={12}>
                  <PaddedPaper
                    elevation={12}
                    sx={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <Typography>Rejected</Typography>
                    <Stack direction="row" spacing={2}>
                      <Button
                        variant="contained"
                        color="error"
                        startIcon={<ThumbDownOutlinedIcon fontSize="small" />}
                        size="small"
                      >
                        {rejectedCount}
                      </Button>
                    </Stack>
                  </PaddedPaper>
                </Grid>
                <Grid item container spacing={0.5}>
                  <Grid item xs={12}>
                    <PaddedPaper elevation={12}>
                      <Chart data={rejectedCount} />
                    </PaddedPaper>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
            <Grid container spacing={2} mt={3}>
              <Grid item xs={12}>
                <PaddedPaper
                  elevation={3}
                  // sx={{ display: "flex", justifyContent: "center" }}
                >
                  <Box sx={{ width: "100%", typography: "body1" }}>
                    <ApprovedTable
                      filter={filter}
                      setFilter={setFilter}
                      rows={jobs}
                      isDisabled={isDisabled}
                      setDisabled={setDisabled}
                    />
                  </Box>
                </PaddedPaper>
              </Grid>
            </Grid>
          </Container>
        </Grid>
      </Grid>
      }
    </div>
  );
};

export default JobReviewer;
