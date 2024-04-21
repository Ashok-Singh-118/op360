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
      fontWeight: 400,
    },
    jobHead: {
      backgroundColor: '#263238',
    },
    activityHead: {
      backgroundColor: '#546e7a',
    },
  };
  
  const [open, setOpen] = useState(false);
  return (
    <TableContainer component={Paper} sx={{ maxHeight: 340 }}>
      <Table aria-label="collapsible table" stickyHeader>
        <TableHead>
          <TableRow>
            <TableCell align="left" sx={styles.jobHead}></TableCell>
            <TableCell align="left" sx={styles.jobHead}>
              <Typography variant="body1" fontWeight="bold" sx={styles.typography }>Job ID</Typography>
            </TableCell>
            <TableCell align="right" sx={styles.jobHead}>
              <Typography variant="body1" fontWeight="bold" sx={styles.typography }>Job Name</Typography>
            </TableCell>
            <TableCell align="right" sx={styles.jobHead}>
              <Typography variant="body1" fontWeight="bold" sx={styles.typography }>Logbook</Typography>
            </TableCell>
            <TableCell align="right" sx={styles.jobHead}>
              <Typography variant="body1" fontWeight="bold" sx={styles.typography }>Performer</Typography>
            </TableCell>
            <TableCell align="right" sx={styles.jobHead}>
              <Typography variant="body1" fontWeight="bold" sx={styles.typography }>Schedule Start Time</Typography>
            </TableCell>
            <TableCell align="right" sx={styles.jobHead}>
              <Typography variant="body1" fontWeight="bold" sx={styles.typography }>Schedule Stop Time</Typography>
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
                    onClick={() => setOpen(!open)}
                  >
                    {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                  </IconButton>
                </TableCell>
                <TableCell align="left">{row["Job ID"]}</TableCell>
                <TableCell align="right">{row["Job Name"]}</TableCell>
                <TableCell align="right">{row["Logbook"]}</TableCell>
                <TableCell align="right">{row["Performer"]}</TableCell>
                <TableCell align="right">{row["Schedule Start Time"]}</TableCell>
                <TableCell align="right">{row["Schedule Stop Time"]}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell sx={{ paddingBottom: 0, paddingTop: 0 }} colSpan={12}>
                  <Collapse in={open} timeout="auto" unmountOnExit>
                    <Box sx={{ margin: 1}}>
                      <Table size="small" aria-label="purchases">
                        <TableHead>
                          <TableRow>
                            <TableCell sx={styles.activityHead}>
                              <Typography variant="body1" fontWeight="bold" sx={styles.typography }>Order</Typography>
                            </TableCell>
                            <TableCell sx={styles.activityHead}>
                              <Typography variant="body1" fontWeight="bold" sx={styles.typography }>Activity Name</Typography>
                            </TableCell>
                            <TableCell sx={styles.activityHead}>
                              <Typography variant="body1" fontWeight="bold" sx={styles.typography }>Log book</Typography>
                            </TableCell>
                            <TableCell sx={styles.activityHead}>
                              <Typography variant="body1" fontWeight="bold" sx={styles.typography }>Schedule Start Time</Typography>
                            </TableCell>
                            <TableCell sx={styles.activityHead}>
                              <Typography variant="body1" fontWeight="bold" sx={styles.typography }>Schedule Stop Time</Typography>
                            </TableCell>
                            <TableCell sx={styles.activityHead}>
                              <Typography variant="body1" fontWeight="bold" sx={styles.typography }>Actual Start Time</Typography>
                            </TableCell>
                            <TableCell sx={styles.activityHead}>
                              <Typography variant="body1" fontWeight="bold" sx={styles.typography }>Actual Stop Time</Typography>
                            </TableCell>
                            <TableCell sx={styles.activityHead}>
                              <Typography variant="body1" fontWeight="bold" sx={styles.typography }>Status</Typography>
                            </TableCell>
                            <TableCell sx={styles.activityHead}>
                              <Typography variant="body1" fontWeight="bold" sx={styles.typography }>Attachment</Typography>
                            </TableCell>
                            <TableCell sx={styles.activityHead}>
                              <Typography variant="body1" fontWeight="bold" sx={styles.typography }>Action</Typography>
                            </TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {row.Order.map((activity, activityIndex) => (
                            <TableRow key={activityIndex}>
                              <TableCell>{activityIndex + 1}</TableCell>
                              <TableCell>{activity["Activity Name"]}</TableCell>
                              <TableCell>{activity["Log book"]}</TableCell>
                              <TableCell>{activity["Schedule Start Time"]}</TableCell>
                              <TableCell>{activity["Schedule Stop Time"]}</TableCell>
                              <TableCell>{activity["Actual Start Time"]}</TableCell>
                              <TableCell>{activity["Actual Stop Time"]}</TableCell>
                              <TableCell>{activity["Status"]}</TableCell>
                              <TableCell>{activity["Attachment"]}</TableCell>
                              <TableCell>{activity["Action"]}</TableCell>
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
