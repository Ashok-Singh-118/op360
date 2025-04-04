import React from 'react';
import { Chip, Typography, Box } from '@mui/material';
import LockIcon from '@mui/icons-material/Lock';
import ReplyIcon from "@mui/icons-material/Reply";
import { Link } from 'react-router-dom';
import LoginIcon from '@mui/icons-material/Login';

export default function Restricted() {
  return (
    <Box
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      minHeight="100vh"
      bgcolor="#f0f0f0"
    >
      {/* <Typography variant="h4" fontStyle={"italic"} gutterBottom>
        Restricted Access
      </Typography> */}
      <Chip
        icon={<LockIcon />}
        label="Restricted Access"
        color="error"
        variant="filled"
        sx={{ fontSize: '1.2rem', padding: '10px 20px' }}
      />
       <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          fontSize: "1.4rem",
        }}
      >
       <Link
  to="/"
  style={{
    margin: "14px",
    padding: "8px 16px",
    textAlign: "center",
    color: "white",
    backgroundColor: "#5CB338",
    borderRadius: "10px",
    textDecoration: "none",
    fontWeight: "100",
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    cursor: "pointer",
  }}
>
  <LoginIcon fontSize="small" />
  Back to Login Page
</Link>

      </div>
    </Box>
  );
}
