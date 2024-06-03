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
  const reviewer = sessionStorage.getItem("username");
  const [filter, setFilter] = useState("");
  const [showpipispinner,setShowpipispinner]=useState(true)
  const [isDisabled,setDisabled]=useState(false)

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
      setJobs(data);
    } catch {}
  };
  const handleUseeffectFunctions=async()=>{
    await fetchData();
    setShowpipispinner(false)
    setDisabled(false)
  }
  React.useEffect(() => {
    handleUseeffectFunctions()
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
      <Grid container spacing={5}>
        <Grid item xs={12} mt={3}>
          <Container maxWidth="lg">
            <Paper
              elevation={4}
              sx={{
                display: "flex",
                justifyContent: "center",
                height: "10vh",
                alignItems: "center",
              }}
            >
              <Typography
                variant="body1"
                fontWeight="bold"
                sx={{ fontFamily: "Arial, sans-serif" }}
              >
                Activities To Review
              </Typography>
            </Paper>
            <Paper elevation={4}>
              <ActivityReviewTable
                filter={filter}
                setFilter={setFilter}
                rows={jobs}
                isDisabled={isDisabled}
                setDisabled={setDisabled}
              />
            </Paper>
          </Container>
        </Grid>
        <Grid item xs={12} mt={3}>
          <Container maxWidth="lg">
            <Paper
              elevation={4}
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                height: "10vh",
              }}
            >
              <Typography
                variant="body1"
                fontWeight="bold"
                sx={{ fontFamily: "Arial, sans-serif" }}
              >
                Self Jobs To Review
              </Typography>
            </Paper>
            <Paper elevation={4}>
              <SelfJobTable filter={filter} setFilter={setFilter} rows={jobs}
              isDisabled={isDisabled}
              setDisabled={setDisabled} />
            </Paper>
          </Container>
        </Grid>
      </Grid>
    </Grid>
    }
    </div>
  );
}
