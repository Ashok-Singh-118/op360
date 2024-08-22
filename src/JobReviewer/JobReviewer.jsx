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
import { useLocation, useNavigate } from "react-router-dom";
import { fetchApprovedJobsCount, fetchJobsToReview } from "./JobReviewerAPI";
import { decrypt } from "crypto-js/aes";
import { decryptTokenId, extendTokenExpiration } from "../helper/AuthService";
import { fetchAllotedPagesByUserId } from "../CommonAPI";
import { Skeleton } from "primereact/skeleton";

const PaddedPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(2),
  // textAlign: "center",
  color: theme.palette.text.secondary,
}));

const JobReviewer = () => {
  const REACT_APP_TENANTID=process.env.REACT_APP_TENANTID
  const REACT_APP_USERID=process.env.REACT_APP_USERID

  const [jobs, setJobs] = useState([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [approvedCount, setApprovedCount] = useState(0);
  const [rejectedCount, setRejectedCount] = useState(0);
  const [filter, setFilter] = useState("");
  const currentPathName = useLocation().pathname;
  const navigate = useNavigate();
  // const reviewer='info@greenwave.co.in'
  const user = sessionStorage.getItem(REACT_APP_USERID);
  const reviewer = decryptTokenId(user);
  const [showpipispinner, setShowpipispinner] = useState(true);
  const [isDisabled, setDisabled] = useState([]);
  const [renderTrigger, setRenderTrigger] = useState(0);

  const fetchAllotedPages = async () => {
    const allotedPages = await fetchAllotedPagesByUserId();
    if (!allotedPages.includes(currentPathName)) navigate("/restricted");
  };

  const fetchData = async () => {
    try {
      const response = await fetchJobsToReview(reviewer);
      const data = response.data;
      let jobDetails = data.map((job) => ({
        ...job,
        reviewStarted: isReviewStarted(job),
      }));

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

      const responseApprovedCount = await fetchApprovedJobsCount(reviewer);
      let approvedJobCount = responseApprovedCount.data;
      setApprovedCount(approvedJobCount);
    } catch (error) {
      console.log("Error in fetchData", error);
    }
  };
  const isReviewStarted = (row) => {
    const check = row.task.activityList.every((activity) => {
      return activity.actvityStatus === "Completed";
    });

    return check; // Return the result
  };
  const handleUseeffectFunctions = async () => {
    await extendTokenExpiration()
    
    await fetchData();
    setShowpipispinner(false);
  };

  React.useEffect(() => {
    fetchAllotedPages();
    handleUseeffectFunctions();
  }, []);
  useEffect(() => {
    handleUseeffectFunctions();

    setDisabled([]);
  }, [renderTrigger]);
  React.useEffect(() => {
    const interval = setInterval(() => {
      handleUseeffectFunctions();
    }, 5000);
    return () => clearInterval(interval);
  }, []);
  return (
    <div>
      {/* {showpipispinner && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <i className="pi pi-spin pi-spinner" style={{ fontSize: "40px" }} />
        </div>
      )} */}
      {/* {!showpipispinner && ( */}
      <>
        <Container maxWidth="lg">
          {/* <Grid container columnSpacing={2}>
            <Grid item xs={4}>
              {showpipispinner ? (
                <Skeleton height="12rem"></Skeleton>
              ) : (
                <>
                  <Grid item xs={12}>
                    <PaddedPaper
                      elevation={2}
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
                  <Grid item container mt={1}>
                    {/* <Grid item xs={12}>
                      <PaddedPaper elevation={2}>
                        <Chart
                          data={pendingCount}
                          nullText={"No Pending Jobs"}
                        />
                      </PaddedPaper>
                    </Grid> */}
                  </Grid>
                </>
              )}
            </Grid>

            <Grid item xs={4}>
              {showpipispinner ? (
                <Skeleton height="12rem"></Skeleton>
              ) : (
                <>
                  <Grid item xs={12}>
                    <PaddedPaper
                      elevation={2}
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
                  <Grid item container mt={1}>
                    {/* <Grid item xs={12}>
                      <PaddedPaper elevation={2}>
                        <Chart
                          data={approvedCount}
                          nullText={"No Approved Jobs"}
                        />
                      </PaddedPaper>
                    </Grid> */}
                  </Grid>
                </>
              )}
            </Grid>

            <Grid item xs={4}>
              {showpipispinner ? (
                <Skeleton height="12rem"></Skeleton>
              ) : (
                <>
                  <Grid item xs={12}>
                    <PaddedPaper
                      elevation={2}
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
                  <Grid item container mt={1}>
                    {/* <Grid item xs={12}>
                      <PaddedPaper elevation={2}>
                        <Chart
                          data={rejectedCount}
                          nullText={"No Rejected Jobs"}
                        />
                      </PaddedPaper>
                    </Grid> */}
                  </Grid>
                </>
              )}
            </Grid>
          </Grid> */}
          <Grid container mt={3}>
            <Grid item xs={12}>
              {showpipispinner ? (
                <Skeleton height="25rem"></Skeleton>
              ) : (
                <>
                  <PaddedPaper elevation={3}>
                    <Box sx={{ width: "100%", typography: "body1" }}>
                      <ApprovedTable
                        renderTrigger={renderTrigger}
                        setRenderTrigger={setRenderTrigger}
                        filter={filter}
                        setFilter={setFilter}
                        rows={jobs}
                        isDisabled={isDisabled}
                        setDisabled={setDisabled}
                      />
                    </Box>
                  </PaddedPaper>
                </>
              )}
            </Grid>
          </Grid>
        </Container>
      </>
      {/* )} */}
    </div>
  );
};

export default JobReviewer;
