// Importing necessary components from Material-UI for UI elements
import {
  Badge, // Badge component for displaying notifications or status
  CircularProgress, // CircularProgress component for loading indicators
  Container, Snackbar, // Container component for layout purposes
  Typography, // Typography component for text styling
} from "@mui/material";

// Importing Paper component for creating a paper-like surface
import Paper from "@mui/material/Paper";

// Importing TabPanel and TabView from PrimeReact for tabbed navigation
import { TabPanel, TabView } from "primereact/tabview";

// Importing React library for building user interfaces
import * as React from "react";

// Importing useState hook for managing state in functional components
import { useState } from "react";

// Importing hooks for routing and navigation
import { useLocation, useNavigate } from "react-router-dom";

// Importing API functions for fetching data related to user pages
import { fetchAllotedPagesByUserId } from "../CommonAPI";

// Importing API function for fetching pending approvals for self job creation
import { getPendingApprovalsForSelfJob } from "../SelfJobCreation/SelfJobCreationAPI";

// Importing helper functions for token management and authentication
import { decryptTokenId, extendTokenExpiration } from "../helper/AuthService";

// Importing ActivityReviewTable component for displaying activity reviews
import ActivityReviewTable from "./ActivityReviewTable";

// Importing API function for fetching activities to review
import { getActivitiesToReview } from "./ActivityReviewerAPI";

// Importing SelfJobTable component for displaying self job data
import SelfJobTable from "./SelfJobTable";
import SnackbarComponent from "../components/shared/snackbar/customSnackbar";
import CustomToast from "../components/shared/customToast/CustomToast";

/*
Row.propTypes = {
  row: PropTypes.shape({
    calories: PropTypes.number.isRequired,
    carbs: PropTypes.number.isRequired,
    fat: PropTypes.number.isRequired,
    history: PropTypes.arrayOf(
      PropTypes.shape({
        amount: PropTypes.number.isRequired,
        customerId: PropTypes.string.isRequired,
        date: PropTypes.string.isRequired,
      }),
    ).isRequired,
    name: PropTypes.string.isRequired,
    price: PropTypes.number.isRequired,
    protein: PropTypes.number.isRequired,
  }).isRequired,
};
*/

export default function ActivityReviewer() {
  const currentPathName = useLocation().pathname; //Fetch the current url using React Hook
  const navigate = useNavigate(); //React hook to navigate to a given page
  const [jobs, setJobs] = useState([]); //Jobs whose activities are to be reviewed
  const [selfjobs, setSelfJobs] = useState([]); //Self jobs to be reviewed
  const REACT_APP_TENANTID = process.env.REACT_APP_TENANTID; //env variable to store keys of session storage
  const REACT_APP_USERID = process.env.REACT_APP_USERID; //env variable to store keys of session storage

  const [selfjobfilter, setSelfjobfilter] = useState(""); //state to store filter of self jobs
  // const reviewer='info@greenwave.co.in'
  const user = localStorage.getItem(REACT_APP_USERID); //fetch current user from session storage
  const reviewer = decryptTokenId(user); //decrypt it
  const [filter, setFilter] = useState(""); //State to store the filtered activities to review
  const [showpipispinner, setShowpipispinner] = useState(true); //State to  show or hide the spinner
  const [isDisabled, setDisabled] = useState([]); //state to hold the rows whose buttons are disabled
  const [renderTrigger, setRenderTrigger] = useState(0); //state to render useEffect when  changed
  const [isActivityReviewer, setIsActivityReviewer] = useState(0); //state to change tabs from activities to review and  self jobs to review
//   const toastRef = React.useRef(null);
      
  
//   const toastContent = () => {
//     toastRef.current.clear();
//     toastRef.current.show({
//         severity: 'info',
//         summary: 'Important Info',
//         life: 4000,  // Toast will auto-close after 40 seconds
//         sticky: true,  // Toast will remain until manually cleared
//         content: (props) => (
//             <div className="flex flex-column align-items-left" style={{ flex: '1' }}>
//               <div><b>Important Info</b></div>
//               <div>
//                 If logbook is present for a given activity, reviewer needs to view the logbook at least once in a session to approve or reject the activity.
//                 </div>
//             </div>
//         )
//     });
// };

  //Function to fetch the pages alloted to the user and navigate to restricted page if the current page is not alloted
  const fetchAllotedPages = async () => {
    const allotedPages = await fetchAllotedPagesByUserId();
    if (!allotedPages.includes(currentPathName)) navigate("/restricted");
  };
  //Function to count the activities to  be reviewed and self jobs to be reviewed
  const countActivitiesAndSelfJobs = () => {
    let activitycount = 0;
    let selfjobcount = selfjobs?.length; //Length of self jobs to be reviewed
    jobs?.map(
      (job) => (activitycount = activitycount + job?.task?.activityList?.length)
    ); //find the length of activites to reviewed from the state jobs
    return { activitycount, selfjobcount }; //Wrap the counts in an object
  };
  /**
   * Function to fetch data
   * */
  const fetchData = async () => {
    try {
      const response = await getActivitiesToReview(reviewer); //Fetch activities to review from api call
      const data = response.data;
      setJobs(data); //store the response in job
      const selfjobresponse = await getPendingApprovalsForSelfJob(reviewer);
      setSelfJobs(selfjobresponse);
    } catch (error) {
      console.log("Error in reviewer fetch data", error);
    }
  };
  //Functions to be called  in useEffect

  const handleUseeffectFunctions = async () => {
    await extendTokenExpiration(); //Function called to extend token expiration time
    await fetchData(); //Function to fetch data
    setShowpipispinner(false); //hide the spinner after data is fetched
  };
  //Functions to be called when a row is update
  const handleRenderUseEffectOnStateChange = async () => {
    await handleUseeffectFunctions();
    setDisabled([]); //reset the list which contains the activities whose buttons are disabled
  };
  //Function to merge all functions called on useEffect in initial render
  const functionCalledOnRender =async()=>{

  
  await fetchAllotedPages();//Function called to fetch alloted pages
  await handleUseeffectFunctions();//function called to fetch data
//    toastContent()//function called to show toast
// //   setOpenToast(true)
//   const delay = (ms) => new Promise(
//     resolve => setTimeout(resolve, ms));//close toast after few seconds
  
// await delay(10000);
// toastRef?.current?.clear();//clear toast

// setOpenToast(false)
}
  /**
   * Useeffect called when the component mounts
   */
  React.useEffect(() => {
    functionCalledOnRender()
  }, []);

  //useeffect called when an activity or self  job is updated
  React.useEffect(() => {
    handleRenderUseEffectOnStateChange();
  }, [renderTrigger]);

  //USeeffect called on interval
  React.useEffect(() => {
    const interval = setInterval(() => {
      handleUseeffectFunctions();
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <Container>
      {/* Display spinner when data is still loading */}
      {showpipispinner && (
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
          }}
        >
          <CircularProgress size={50} />
        </div>
      )}
      {!showpipispinner && (
        <Container maxWidth="xl" style={{ padding: "0 !important" }}>
          {" "}
          {/* Container which wraps the activity review tab and self jobs to review tab*/}
          <TabView
            activeIndex={isActivityReviewer}
            onTabChange={(e) => setIsActivityReviewer(e.index)}
            //sx={{ borderBottom: 1, borderColor: "divider" }}
            className="tabViewStyle noPadding"
          >
            {/** Header of activities to review tab */}
            <TabPanel
              header={
                <Badge
                  badgeContent={countActivitiesAndSelfJobs().activitycount}
                  color="info"
                >
                  <Typography>Activities To Review</Typography>
                </Badge>
              }
            >
              <Paper elevation={1}>
                {/*Component to render to review activities */}
                <ActivityReviewTable
                  renderTrigger={renderTrigger}
                  setRenderTrigger={setRenderTrigger}
                  filter={filter}
                  setFilter={setFilter}
                  rows={jobs}
                  isDisabled={isDisabled}
                  setDisabled={setDisabled}
                />
              </Paper>
            </TabPanel>
            <TabPanel
              header={
                <Badge
                  badgeContent={countActivitiesAndSelfJobs().selfjobcount}
                  color="info"
                >
                  <Typography>Self Jobs To Review</Typography>
                  {/*Header of self job tab */}
                </Badge>
              }
            >
              <Paper elevation={1}>
                {/*Component to render to review self jobs */}
                <SelfJobTable
                  renderTrigger={renderTrigger}
                  setRenderTrigger={setRenderTrigger}
                  filter={selfjobfilter}
                  setFilter={setSelfjobfilter}
                  rows={selfjobs}
                  isDisabled={isDisabled}
                  setDisabled={setDisabled}
                />
              </Paper>
            </TabPanel>
          </TabView>
        </Container>
      )}
      {/* <CustomToast  toastRef={toastRef} /> */}
      {/* <Snackbar open={openSnackbar} onClose={handleClose}  message={<div>If a logbook is present for a given activity the reviewer needs to view the logbook at least once in a session to approve or reject the activity.</div>} anchorOrigin={{ vertical: 'top', horizontal: 'right'} } color="#29b6f6" autoHideDuration={40000} sx={{width:'1px'}}/> */}
    </Container>
  );
}
