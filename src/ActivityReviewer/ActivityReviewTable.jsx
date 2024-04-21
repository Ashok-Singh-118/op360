import * as React from 'react';
import { useState } from 'react';
import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import Collapse from '@mui/material/Collapse';
import IconButton from '@mui/material/IconButton';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import {
  Grid,
  Container
} from "@mui/material";


export default function ActivityReviewTable({ rows }) {
  const [open, setOpen] = useState(false);
  return (
    <TableContainer component={Paper} sx={{ maxHeight: 340 }}>
      <Table aria-label="collapsible table" stickyHeader>
        <TableHead className='c1' sx={{ backgroundColor: '#212121' }}> 
          <TableRow>
            <TableCell align="left"></TableCell>
            <TableCell align="left">
              <Typography variant="body1" fontWeight="bold">Job ID</Typography>
            </TableCell>
            <TableCell align="right">
              <Typography variant="body1" fontWeight="bold">JobName</Typography>
            </TableCell>
            <TableCell align="right">
              <Typography variant="body1" fontWeight="bold">Schedule Start Time</Typography>
            </TableCell>
            <TableCell align="right">
              <Typography variant="body1" fontWeight="bold">Schedule Stop Time</Typography>
            </TableCell>
            <TableCell align="right">
              <Typography variant="body1" fontWeight="bold">Priority</Typography>
            </TableCell>
            <TableCell align="right">
              <Typography variant="body1" fontWeight="bold">Status</Typography>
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
                <TableCell align="right">{row["Schedule Start Time"]}</TableCell>
                <TableCell align="right">{row["Schedule Stop Time"]}</TableCell>
                <TableCell align="right">{row["Priority"]}</TableCell>
                <TableCell align="right">{row["Status"]}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={6}>
                  <Collapse in={open} timeout="auto" unmountOnExit>
                    <Box sx={{ margin: 1 }}>
                      <Table size="small" aria-label="purchases">
                        <TableHead sx={{ backgroundColor: '#424242' }}>
                          <TableRow>
                            <TableCell>
                              <Typography variant="body1" fontWeight="bold">Order</Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body1" fontWeight="bold">Activity Name</Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body1" fontWeight="bold">Log book</Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body1" fontWeight="bold">Schedule Start Time</Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body1" fontWeight="bold">Schedule Stop Time</Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body1" fontWeight="bold">Actual Start Time</Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body1" fontWeight="bold">Actual Stop Time</Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body1" fontWeight="bold">Status</Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body1" fontWeight="bold">Attachment</Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body1" fontWeight="bold">Action</Typography>
                            </TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {row.Order.map((activity, activityIndex) => {
                            console.log("Table" + "");
                            return (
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
                            );
                          })}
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
