import React, { useState } from 'react';
import Paper from '@mui/material/Paper';
import TableContainer from '@mui/material/TableContainer';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableBody from '@mui/material/TableBody';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Collapse from '@mui/material/Collapse';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';

export default function SelfJobTable({ rows }) {
  const styles = {
    typography: {
      fontSize: '0.9rem',
      color: 'white',
      fontWeight: 'bold', // Changed from 400 to 'bold'
    },
    jobHead: {
      backgroundColor: '#263238',
    },
    activityHead: {
      backgroundColor: '#546e7a',
    },
  };

  const [openRows, setOpenRows] = useState(Array(rows.length).fill(false));

  const handleRowClick = (index) => {
    const newOpenRows = [...openRows];
    newOpenRows[index] = !newOpenRows[index];
    setOpenRows(newOpenRows);
  };

  return (
    <TableContainer component={Paper} sx={{ maxHeight: 340 }}>
      <Table aria-label="collapsible table" stickyHeader>
        <TableHead>
          <TableRow>
            <TableCell align="left" sx={styles.jobHead}></TableCell>
            <TableCell align="left" sx={styles.jobHead}>
              <Typography variant="body1" sx={styles.typography}>Job ID</Typography>
            </TableCell>
            <TableCell align="right" sx={styles.jobHead}>
              <Typography variant="body1" sx={styles.typography}>Job Name</Typography>
            </TableCell>
            <TableCell align="right" sx={styles.jobHead}>
              <Typography variant="body1" sx={styles.typography}>Logbook</Typography>
            </TableCell>
            <TableCell align="right" sx={styles.jobHead}>
              <Typography variant="body1" sx={styles.typography}>Performer</Typography>
            </TableCell>
            <TableCell align="right" sx={styles.jobHead}>
              <Typography variant="body1" sx={styles.typography}>Schedule Start Time</Typography>
            </TableCell>
            <TableCell align="right" sx={styles.jobHead}>
              <Typography variant="body1" sx={styles.typography}>Schedule Stop Time</Typography>
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row, index) => (
            <React.Fragment key={index}>
              <TableRow sx={{ '& > *': { borderBottom: 'unset' } }}>
                <TableCell>
                  <IconButton
                    aria-label="expand row"
                    size="small"
                    onClick={() => handleRowClick(index)}
                  >
                    {openRows[index] ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                  </IconButton>
                </TableCell>
                <TableCell align="left">{row.jobID}</TableCell>
                <TableCell align="right">{row.task.taskName}</TableCell>
                <TableCell align="right">{row.task.activityList[0].logbook}</TableCell>
                <TableCell align="right">{row.approver}</TableCell>
                <TableCell align="right">{row.scheduledJobStartTime}</TableCell>
                <TableCell align="right">{row.scheduledJobEndTime}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell sx={{ paddingBottom: 0, paddingTop: 0 }} colSpan={12}>
                  <Collapse in={openRows[index]} timeout="auto" unmountOnExit>
                    <Box sx={{ margin: 1 }}>
                      <Table size="small" aria-label="purchases">
                        <TableHead>
                          <TableRow>
                            <TableCell sx={styles.activityHead}>
                              <Typography variant="body1" sx={styles.typography}>Order</Typography>
                            </TableCell>
                            <TableCell sx={styles.activityHead}>
                              <Typography variant="body1" sx={styles.typography}>Activity Name</Typography>
                            </TableCell>
                            <TableCell sx={styles.activityHead}>
                              <Typography variant="body1" sx={styles.typography}>Logbook</Typography>
                            </TableCell>
                            <TableCell sx={styles.activityHead}>
                              <Typography variant="body1" sx={styles.typography}>Schedule Start Time</Typography>
                            </TableCell>
                            <TableCell sx={styles.activityHead}>
                              <Typography variant="body1" sx={styles.typography}>Schedule Stop Time</Typography>
                            </TableCell>
                            <TableCell sx={styles.activityHead}>
                              <Typography variant="body1" sx={styles.typography}>Actual Start Time</Typography>
                            </TableCell>
                            <TableCell sx={styles.activityHead}>
                              <Typography variant="body1" sx={styles.typography}>Actual Stop Time</Typography>
                            </TableCell>
                            <TableCell sx={styles.activityHead}>
                              <Typography variant="body1" sx={styles.typography}>Status</Typography>
                            </TableCell>
                            <TableCell sx={styles.activityHead}>
                              <Typography variant="body1" sx={styles.typography}>Attachment</Typography>
                            </TableCell>
                            <TableCell sx={styles.activityHead}>
                              <Typography variant="body1" sx={styles.typography}>Action</Typography>
                            </TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {row.task.activityList.map((activity, activityIndex) => (
                            <TableRow key={activityIndex}>
                              <TableCell>{activity.sequence}</TableCell>
                              <TableCell>{activity.activityName}</TableCell>
                              <TableCell>{activity.logbook}</TableCell>
                              <TableCell>{activity.scheduledActivityStartTime}</TableCell>
                              <TableCell>{activity.scheduledActivityEndTime}</TableCell>
                              <TableCell>{activity.actualActivityStartTime}</TableCell>
                              <TableCell>{activity.actualActivityEndTime}</TableCell>
                              <TableCell>{activity.actvityStatus}</TableCell>
                              {/* Assuming "Attachment" and "Action" are properties of activity */}
                              <TableCell>{activity.attachment}</TableCell>
                              <TableCell>{activity.action}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </Box>
                  </Collapse>
                </TableCell>
              </TableRow>
            </React.Fragment>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
