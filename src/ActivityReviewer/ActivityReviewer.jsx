import * as React from "react";
import { useState } from "react";
import Paper from "@mui/material/Paper";
import {
  Grid,
  Container,
  Skeleton,
  TextField,
  CircularProgress,
  Fab,
  Typography,
  Badge,
} from "@mui/material";
import { TabView, TabPanel } from "primereact/tabview";

import ActivityReviewTable from "./ActivityReviewTable";
import { getActivitiesToReview } from "./ActivityReviewerAPI";
import { decryptTokenId, extendTokenExpiration } from "../helper/AuthService";
import { useLocation, useNavigate } from "react-router-dom";
import { fetchAllotedPagesByUserId } from "../CommonAPI";
import { getPendingApprovalsForSelfJob } from "../SelfJobCreation/SelfJobCreationAPI";
import SelfJobTable from "./SelfJobTable";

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
  const currentPathName = useLocation().pathname;
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [selfjobs, setSelfJobs] = useState([]);
  const REACT_APP_TENANTID = process.env.REACT_APP_TENANTID;
  const REACT_APP_USERID = process.env.REACT_APP_USERID;

  const [selfjobfilter, setSelfjobfilter] = useState("");
  // const reviewer='info@greenwave.co.in'
  const user = sessionStorage.getItem(REACT_APP_USERID);
  const reviewer = decryptTokenId(user);
  const [filter, setFilter] = useState("");
  const [showpipispinner, setShowpipispinner] = useState(true);
  const [isDisabled, setDisabled] = useState([]);
  const [renderTrigger, setRenderTrigger] = useState(0);
  const [isActivityReviewer, setIsActivityReviewer] = useState(0);

  const fetchAllotedPages = async () => {
    const allotedPages = await fetchAllotedPagesByUserId();
    console.log("Path in performer:", currentPathName);
    if (!allotedPages.includes(currentPathName)) navigate("/restricted");
  };
  const countActivitiesAndSelfJobs=()=>{
    let activitycount=0
    let selfjobcount=selfjobs?.length
    console.log("Self job count::",selfjobcount)
    jobs?.map((job)=>activitycount=activitycount+job?.task?.activityList?.length)
    return {activitycount,selfjobcount}
  }
  const fetchData = async () => {
    try {
      const response = await getActivitiesToReview(reviewer);
      const data = response.data;
      setJobs(data);
      const selfjobresponse = await getPendingApprovalsForSelfJob(reviewer);
      setSelfJobs(selfjobresponse);
      console.log("Self Job", selfjobresponse);
    } catch (error) {
      console.log("Error in reviewer fetch data", error);
    }
  };
  const handleUseeffectFunctions = async () => {
    await extendTokenExpiration();

    await fetchData();
    setShowpipispinner(false);
  };
  const handleRenderUseEffectOnStateChange = async () => {
    await handleUseeffectFunctions();
    setDisabled([]);
  };
  React.useEffect(() => {
    fetchAllotedPages();
    handleUseeffectFunctions();
  }, []);
  React.useEffect(() => {
    handleRenderUseEffectOnStateChange();
  }, [renderTrigger]);
  React.useEffect(() => {
    const interval = setInterval(() => {
      handleUseeffectFunctions();
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <Container>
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
          <TabView
            activeIndex={isActivityReviewer}
            onTabChange={(e) => setIsActivityReviewer(e.index)}
            sx={{ borderBottom: 1, borderColor: "divider" }}
          >
            <TabPanel
              header={
                <Badge badgeContent={countActivitiesAndSelfJobs().activitycount} color="info">
                  <Typography>Activities To Review</Typography>
                </Badge>
              }
            >
              <Paper elevation={1}>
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
                <Badge badgeContent={countActivitiesAndSelfJobs().selfjobcount} color="info">
                  <Typography>Self Jobs To Review</Typography>
                </Badge>
              }
            >
              <Paper elevation={1}>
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
    </Container>
  );
}
