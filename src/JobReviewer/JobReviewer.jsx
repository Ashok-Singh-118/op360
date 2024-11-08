// Importing necessary components and libraries
import {
  Box, CircularProgress, // A wrapper component for layout
  Container, // A responsive fixed-width container
  Grid, // A grid layout component for responsive design
  Paper, // A component that provides a material design paper effect
  styled, // A utility for creating styled components
} from "@mui/material"; // Importing Material-UI components

import { Skeleton } from "primereact/skeleton"; // Importing Skeleton for loading placeholders
import React, { useEffect, useState } from "react"; // Importing React and hooks for managing component lifecycle and state
import { useLocation, useNavigate } from "react-router-dom"; // Importing hooks for routing and navigation
import { fetchAllotedPagesByUserId } from "../CommonAPI"; // Function to fetch allotted pages based on user ID
import { decryptTokenId, extendTokenExpiration } from "../helper/AuthService"; // Functions for token management
import ApprovedTable from "./ApproveTable"; // Importing the component for displaying approved items
import { fetchJobsToReview } from "./JobReviewerAPI"; // Function to fetch jobs that need review

// Styled component for Paper with padding
const PaddedPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(2), // Applying padding from theme
  color: theme.palette.text.secondary, // Setting text color from theme
}));
const JobReviewer = () => {
  const REACT_APP_TENANTID = process.env.REACT_APP_TENANTID; //constant to store encrypted tenant from session storage
  const REACT_APP_USERID = process.env.REACT_APP_USERID; //constant to store encrypted tenant from userid

  const [jobs, setJobs] = useState([]); //state to store all jobs
  const [filter, setFilter] = useState(""); //state to store filtered jobs
  const currentPathName = useLocation().pathname; //React hook to fetch current path
  const navigate = useNavigate(); //React hook to navigate to a path
  // const reviewer='info@greenwave.co.in'
  const user = localStorage.getItem(REACT_APP_USERID); //fetch user from session storeage
  const reviewer = decryptTokenId(user); //decrypt user
  const [showpipispinner, setShowpipispinner] = useState(true); //state to show spinner before data load
  const [isDisabled, setDisabled] = useState([]); //state to disable a row when a button is clicked for that row
  const [renderTrigger, setRenderTrigger] = useState(0); //state to render useeffect when a row is updated

  //Function to fetch the pages alloted to the user and navigate to restricted page if the current page is not alloted
  const fetchAllotedPages = async () => {
    const allotedPages = await fetchAllotedPagesByUserId();
    if (!allotedPages.includes(currentPathName)) navigate("/restricted");
  };
  /**
   * Function to fetch data to review jobs
   */
  const fetchData = async () => {
    try {
      const response = await fetchJobsToReview(reviewer); //Function which calls an api to fetch data from db
      const data = response.data; //Fetch response
      let jobDetails = data.map((job) => ({
        ...job,
        reviewStarted: isReviewStarted(job),
      }));

      setJobs(jobDetails);
    } catch (error) {
      console.log("Error in fetchData", error);
    }
  };
  /**
   * Checks if all activities of a job have been reviewed
   * @param {Object} row - The job to check
   * @returns {Boolean} True if all activities have been reviewed, false otherwise
   */
  const isReviewStarted = (row) => {
    // Check if all activities have been reviewed
    const check = row.task.activityList.every((activity) => {
      return activity.actvityStatus === "Completed";
    });

    return check; // Return the result
  };

  //Function wrapped to be called in use effect
  const handleUseeffectFunctions = async () => {
    await extendTokenExpiration(); //function to extend token

    await fetchData(); //Function to fetch data
    setShowpipispinner(false);
  };
  //Useeffect called on initial render
  React.useEffect(() => {
    fetchAllotedPages();
    handleUseeffectFunctions();
  }, []);
  //Useeffect called when a row is updated for job details array
  useEffect(() => {
    handleUseeffectFunctions();

    setDisabled([]); //Reset the rows whose start/stop buttons are disabled
  }, [renderTrigger]);
  React.useEffect(() => {
    const interval = setInterval(() => {
      handleUseeffectFunctions();
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  //Return the component to be displayed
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
        {/* Container which wraps the jobs to review */}
        <Container maxWidth="lg">
          <Grid container columnSpacing={2}></Grid>
          <Grid container mt={3}>
            <Grid item xs={12}>
              {showpipispinner ? (
                <div style={{display: "grid",justifyItems: "center",height: "80vh",alignItems: "center"}}>
                <CircularProgress color="info" size="3rem"/>
                </div>
              ) : (
                <>
                  <PaddedPaper elevation={3} sx={{padding:"0.5rem"}}>
                    <Box sx={{ width: "100%", typography: "body1" }}>
                      {/* Component which contains the jobs to review */}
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
