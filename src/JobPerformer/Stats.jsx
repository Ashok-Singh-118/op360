import React from 'react'
import JobPieChart from "./JobPiechart";
import HorizontalGraph from "./HorizontalGraph";
import { Avatar, Button, Grid, Stack, Tooltip, Typography, styled ,Paper, Modal} from '@mui/material';
import { green, orange, red } from '@mui/material/colors';
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";

const PaddedPaper = styled(Paper)(({ theme }) => ({
    padding: theme.spacing(2),
    // textAlign: "center",
    color: theme.palette.text.secondary,
  }));
  
  
export default function Stats({open,setOpen}) {
    const handleClose = () => setOpen(false);

  return (
    <Modal open={open}
    onClose={handleClose}
    aria-labelledby="stats-modal"
    aria-describedby="stats-modal-description" sx={{marginLeft:'10%',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',width:'80%' }}>
        
    <Grid container spacing={1} mt={3}>
              <Grid item xs={4}>
                <PaddedPaper
                  elevation={3}
                   sx={{ display: "flex", flexDirection: "row", height:'55px'}}
                >
                  <Typography>Pending</Typography>
                  &nbsp;&nbsp;&nbsp;&nbsp;
                  <Stack direction="row" spacing={2}>
                      <Tooltip title="Low Priority Job">
                        <Button
                        variant="contained"
                        color="info"
                        startIcon={<InfoOutlinedIcon fontSize="small" />}
                        size="small"
                      >
                        2
                      </Button>
                      
                      </Tooltip>
                      <Tooltip title="Normal Priority Job">
                      
                      <Button
                        variant="contained"
                        color="warning"
                        startIcon={
                          <WarningAmberOutlinedIcon fontSize="small" />
                        }
                        size="small"
                      >
                        5
                      </Button>
                      </Tooltip>
                      <Tooltip title="Critical Priority Job">
                      
                      <Button
                        variant="contained"
                        color="error"
                        startIcon={<CancelOutlinedIcon fontSize="small" />}
                        size="small"
                      >
                        7
                      </Button>
                    </Tooltip>
                      </Stack>
                    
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
                   sx={{ display: "flex", flexDirection: "row" }}
                >
                  <Typography>Job</Typography>
                  <Avatar
                          sx={{
                            bgcolor: orange[500],
                            width: 24,
                            height: 24,
                            marginLeft:10
                          }}
                        >
                          5
                        </Avatar>
                </PaddedPaper>
                </Grid>
                <Grid item xs={2}>
                <PaddedPaper
                  elevation={3}
                   sx={{ display: "flex", flexDirection: "row" }}
                >
                  <Typography>Activity</Typography>
                  <Avatar
                          sx={{
                            bgcolor: orange[500],
                            width: 24,
                            height: 24,
                            marginLeft:10
                          }}
                        >
                          0
                        </Avatar>
                </PaddedPaper>
                </Grid>
                <Grid item xs={2}>
                <PaddedPaper
                  elevation={3}
                   sx={{ display: "flex", flexDirection: "row" }}
                >
                  <Typography>Job</Typography>
                  <Avatar
                          sx={{
                            bgcolor: green[500],
                            width: 24,
                            height: 24,
                            marginLeft:10
                          }}
                        >
                          0
                        </Avatar>
                </PaddedPaper>
                </Grid>
                <Grid item xs={2}>
                <PaddedPaper
                  elevation={3}
                   sx={{ display: "flex", flexDirection: "row" }}
                >
                  <Typography>Activity</Typography>
                  <Avatar
                          sx={{
                            bgcolor: green[500],
                            width: 24,
                            height: 24,
                            marginLeft:10
                          }}
                        >
                          0
                        </Avatar>
                </PaddedPaper>
                
                </Grid>
                <Grid item xs={2}>
                <PaddedPaper
                  elevation={3}
                   sx={{ display: "flex", flexDirection: "row" }}
                >
                  <Typography>Job</Typography>
                  <Avatar
                          sx={{
                            bgcolor: red[500],
                            width: 24,
                            height: 24,
                            marginLeft:10
                          }}
                        >
                          2
                        </Avatar>
                </PaddedPaper>
                </Grid>
                <Grid item xs={2}>
                <PaddedPaper
                  elevation={3}
                   sx={{ display: "flex", flexDirection: "row" }}
                >
                  <Typography>Activity</Typography>
                  <Avatar
                          sx={{
                            bgcolor: red[500],
                            width: 24,
                            height: 24,
                            marginLeft:10
                          }}
                        >
                          0
                        </Avatar>
                </PaddedPaper>
                
                </Grid>
                <Grid item xs={2}>
                <PaddedPaper
                  elevation={3}
                  // sx={{ display: "flex", justifyContent: "center" }}
                >
                  <HorizontalGraph 
                  dataset={
                    [
                      { date: '27', value: 5 },
                      { date: '28', value: 3 },
                      { date: '29', value: 7 },
                      { date: '30', value: 6 },
                      { date: '31', value: 9 },
                      { date: '01', value: 8 },
                    ]
                    }/>                    
                </PaddedPaper>
                </Grid>
                <Grid item xs={2}>
                <PaddedPaper
                  elevation={3}
                  // sx={{ display: "flex", justifyContent: "center" }}
                >
                  <JobPieChart dataset = {[
                    { label: 'On Time', value: 5, color:'green' },
                    { label: 'Late', value: 5 , color:'red' },
                    
                  ]} label={"Today's Glance"}
                  />                  
                </PaddedPaper>
                </Grid>
                <Grid item xs={2}>
                <PaddedPaper
                  elevation={3}
                  // sx={{ display: "flex", justifyContent: "center" }}
                >
                  <HorizontalGraph
                  dataset={
                    [
                      { date: '27', value: 5 },
                      { date: '28', value: 3 },
                      { date: '29', value: 2 },
                      { date: '30', value: 6 },
                      { date: '31', value: 1 },
                      { date: '01', value: 8 },
                    ]
                    }/>                     
                </PaddedPaper>
                </Grid>
                <Grid item xs={2}>
                <PaddedPaper
                  elevation={3}
                  // sx={{ display: "flex", justifyContent: "center" }}
                >
                  <JobPieChart 
                  label={"Approved Activity"}
                  
                  dataset = {[
                    { label: 'On Time', value: 10, color:'green' },
                    { label: 'Late', value: 3 , color:'red' },
                    
                  ]}/>                  
                </PaddedPaper>
                </Grid>
                <Grid item xs={2}>
                <PaddedPaper
                  elevation={3}
                  // sx={{ display: "flex", justifyContent: "center" }}
                >
                  <HorizontalGraph />                  
                  </PaddedPaper>
                </Grid>
                <Grid item xs={2}>
                <PaddedPaper
                  elevation={3}
                  // sx={{ display: "flex", justifyContent: "center" }}
                >
                  <JobPieChart label={"Rejected Activity"}/>                  
                </PaddedPaper>
                </Grid>
            
              
            </Grid>
           </Modal> 
  )
}
