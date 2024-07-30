import {
  Modal,
  Paper,
  styled,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import React from "react";

export default function JobDetails({open, setOpen, jobDetails}) {
  //Functions
  const handleClose = () => {
    setOpen(false);
  };
  const BoldTableCell = styled(TableCell)(({ theme }) => ({
    // fontWeight: 'bold',
    backgroundColor: "black",
    color: "white",
  }));

  return (
    <div>
      <Modal
        open={open}
        onClose={handleClose}
        aria-labelledby="stats-modal"
        aria-describedby="stats-modal-description"
        sx={{
          marginLeft: "10%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          width: "80%",
        }}
      >
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <BoldTableCell>Job Name</BoldTableCell>
                <BoldTableCell>Job ID</BoldTableCell>
                <BoldTableCell>Status</BoldTableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {jobDetails?.map((job, index) => (
                <TableRow key={index}>
                  <TableCell>{job.jobName}</TableCell>
                  <TableCell>{job.jobID}</TableCell>
                  <TableCell>{job.jobStatus}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Modal>
    </div>
  );
}
