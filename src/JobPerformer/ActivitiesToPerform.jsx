import { Box, Chip, Paper, styled, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip, Typography } from '@mui/material'
import React from 'react'

export default function ActivitiesToPerform({rows}) {

  // Define a styled component for a bold table cell
  const BoldTableCell = styled(TableCell)(({ theme }) => ({
    // Set the background color to black
    backgroundColor: "black",
    // Set the text color to white
    color: "white",
  }));
  return (
    <Box sx={{
      position: "absolute",
      top: "50%",
      left: "50%",
      // width: "50%",
      // height: "50%",
      transform: "translate(-50%, -50%)",
      // bgcolor: "",
      // boxShadow: 24,
      p: 4,
    }}>
          <TableContainer
            sx={{ maxHeight: 425,backdropFilter:'unset',padding:'2rem'}}
            component={Paper}
            
          >
            <Box>
              <Chip label="Upcoming Activities For The Given Job" color='warning'/>
            </Box>
            <br></br>
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  <BoldTableCell sx={{ padding: 1 }} align="center" className="MuiDatatableTableHeader">
                    <Typography className="MuiDatatableTableHeader-Font">
                      Job Name 
                    </Typography>
                  </BoldTableCell>
                  {/* Custom component to display table header in bold */}
                  <BoldTableCell sx={{ padding: 1 }} align="center" className="MuiDatatableTableHeader">
                  <Typography className="MuiDatatableTableHeader-Font">
                    Activity Name
                    </Typography>
                  </BoldTableCell>
                  
                  </TableRow>
              </TableHead>
              <TableBody>
                {rows.map(
                  (row, index) =>(!(row.activityName==='' || row.activityName===undefined ||row.activityName===null) &&
                      <TableRow key={index}>
                        <TableCell align="center">
                          <Tooltip title={row.jobid} placement="right">
                            <Typography
                              sx={{
                                fontSize: "0.85rem",
                                fontWeight: "600",
                                whiteSpace: "pre-line",
                                maxWidth: "9rem",
                              }}
                            >
                              {row.jobName}
                            </Typography>
                          </Tooltip>
                        </TableCell>

                        <TableCell align="center">
                          <div
                            style={{ display: "flex", flexDirection: "row" }}
                          >
                            {/* activate the logbook only when the activity is started and logbook is not null */}
                            
                              <Tooltip title={row.logbook} placement="right">
                                <Chip size="small" label={row.activityName} />
                              </Tooltip>
                            
                          </div>
                        </TableCell>
                        
                        
                      </TableRow>
                    )
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
  )
}
