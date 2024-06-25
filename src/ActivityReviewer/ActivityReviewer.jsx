import * as React from "react";
import { useState } from "react";
import PropTypes from "prop-types";
import Box from "@mui/material/Box";
import Collapse from "@mui/material/Collapse";
import IconButton from "@mui/material/IconButton";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import { Grid, Container, Skeleton, TextField } from "@mui/material";
import ActivityReviewTable from "./ActivityReviewTable";
import SelfJobTable from "./SelfJobTable";
import axios from "axios";
import { getActivitiesToReview } from "./ActivityReviewerAPI";
import { decryptTokenId } from "../helper/AuthService";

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
  const [jobs, setJobs] = useState([]);
  // const reviewer='info@greenwave.co.in'
  const user = sessionStorage.getItem("username");
  const reviewer=decryptTokenId(user)
  const [filter, setFilter] = useState("");
  const [showpipispinner, setShowpipispinner] = useState(true);
  const [isDisabled, setDisabled] = useState([]);
  const [renderTrigger,setRenderTrigger]=useState(0)

  const fetchData = async () => {
    try {
      
      const response=await getActivitiesToReview(reviewer)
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
    handleUseeffectFunctions();
  }, []);
  React.useEffect(() => {
    handleRenderUseEffectOnStateChange();
  }, [renderTrigger]);
  React.useEffect(() => {
    const interval = setInterval(() => {
      handleUseeffectFunctions();
    }, 1000);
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
