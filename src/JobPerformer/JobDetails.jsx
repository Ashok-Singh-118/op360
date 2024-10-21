// Importing necessary components and utilities from Material-UI library
import {
  Modal, // Component for displaying modal dialogs
  Paper, // Component for creating a paper-like surface
  styled, // Utility for creating styled components
  Table, // Component for rendering tables
  TableBody, // Component for the body section of a table
  TableCell, // Component for individual cells in a table
  TableContainer, // Component for wrapping the table with a container
  TableHead, // Component for the header section of a table
  TableRow, // Component for individual rows in a table
} from "@mui/material"; // Importing from the Material-UI core package

import React from "react"; // Importing React library to use JSX and create components

// JobDetails component definition
export default function JobDetails({ open, setOpen, jobDetails }) {
  // Function to handle closing the modal
  const handleClose = () => {
    setOpen(false); // Set the open state to false to close the modal
  };

  // Styled component for bold table cells
  const BoldTableCell = styled(TableCell)(({ theme }) => ({
    // Custom styling for bold table cells
    backgroundColor: "black", // Set background color to black
    color: "white", // Set text color to white
  }));

  return (
    <div>
      {/* Modal component to display job details */}
      <Modal
        open={open} // Modal visibility controlled by 'open' prop
        onClose={handleClose} // Close modal when triggered
        aria-labelledby="stats-modal" // Accessibility label for modal
        aria-describedby="stats-modal-description" // Accessibility description for modal
        sx={{
          marginLeft: "10%", // Margin on the left side
          display: "flex", // Flexbox for layout
          flexDirection: "column", // Stack children vertically
          alignItems: "center", // Center children horizontally
          justifyContent: "center", // Center children vertically
          width: "80%", // Set width of the modal
        }}
      >
        {/* Table container to hold job details */}
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                {/* Header cells for the table */}
                <BoldTableCell>Job Name</BoldTableCell>
                <BoldTableCell>Job ID</BoldTableCell>
                <BoldTableCell>Status</BoldTableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {/* Map through jobDetails array to create table rows */}
              {jobDetails?.map((job, index) => (
                <TableRow key={index}> {/* Unique key for each row */}
                  <TableCell>{job.jobName}</TableCell> {/* Job name cell */}
                  <TableCell>{job.jobID}</TableCell> {/* Job ID cell */}
                  <TableCell>{job.jobStatus}</TableCell> {/* Job status cell */}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Modal>
    </div>
  );
}