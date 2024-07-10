import * as React from "react";
import { useState } from "react";
import Paper from "@mui/material/Paper";
import { Grid, Container, Skeleton, TextField } from "@mui/material";
import ActivityReviewTable from "./ActivityReviewTable";
import { getActivitiesToReview } from "./ActivityReviewerAPI";
import { decryptTokenId } from "../helper/AuthService";
import { useLocation, useNavigate } from "react-router-dom";
import { fetchAllotedPagesByUserId } from "../CommonAPI";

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
  const currentPathName=useLocation().pathname
  const navigate=useNavigate()
  const [jobs, setJobs] = useState([]);
  // const reviewer='info@greenwave.co.in'
  const user = sessionStorage.getItem("username");
  const reviewer=decryptTokenId(user)
  const [filter, setFilter] = useState("");
  const [showpipispinner, setShowpipispinner] = useState(true);
  const [isDisabled, setDisabled] = useState([]);
  const [renderTrigger,setRenderTrigger]=useState(0)

  const fetchAllotedPages=async()=>{
    const allotedPages=await fetchAllotedPagesByUserId()
    console.log("Path in performer:",currentPathName)
    if(!allotedPages.includes(currentPathName)) 
      navigate("/restricted")
   }
   
  const fetchData = async () => {
    try {
      console.log(object)
      const response=await getActivitiesToReview(reviewer)
      console.log("Fetched activities:",response.data)
      const data = response.data;
      setJobs(data);
      
    } catch {}
  };
  const handleUseeffectFunctions = async () => {
    await fetchData();
    setShowpipispinner(false);
    
  };
  const handleRenderUseEffectOnStateChange=async()=>{
    await handleUseeffectFunctions();
    setDisabled([])
    
  }
  React.useEffect(() => {
    fetchAllotedPages()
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
    <div>
      {showpipispinner && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <i className="pi pi-spin pi-spinner" style={{ fontSize: "40px" }} />
        </div>
      )}
      {!showpipispinner && (
        <Grid container sx={{ padding: "0 !important" }}>
          <Grid container spacing={5}>
            <Grid item xs={12} mt={2}>
              <Container maxWidth="lg">
                <Paper
                  elevation={4}
                  sx={{
                    display: "flex",
                    justifyContent: "center",
                    //height: "10vh",
                    alignItems: "center",
                  }}
                >
                  {/* <Typography
                variant="body1"
                fontWeight="bold"
                sx={{ fontFamily: "Arial, sans-serif" }}
              >
                Activities To Review
              </Typography> */}
                </Paper>
                <Paper elevation={4}>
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
              </Container>
            </Grid>
          </Grid>
        </Grid>
      )}
    </div>
  );
}
