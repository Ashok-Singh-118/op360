import React from 'react';
import { Chip, Typography, Box } from '@mui/material';
import LockIcon from '@mui/icons-material/Lock';
import ReplyIcon from "@mui/icons-material/Reply";
import { Link } from 'react-router-dom';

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
            margin: "10px",
            padding: "10px 20px",
            textAlign: "center",
            // fontSize: "1rem",
            transition: "0.5s",
            backgroundSize: "200% auto",
            color: "white",
            borderRadius: "10px",
            display: "block",
            border: "0px",
            fontWeight: "700",
            boxShadow: "0px 0px 14px -7px #f09819",
            backgroundImage:
              "linear-gradient(45deg, #FF512F 0%, #F09819 51%, #FF512F 100%)",
            cursor: "pointer",
            userSelect: "none",
            WebkitUserSelect: "none",
            touchAction: "manipulation",
          }}
        >
          <ReplyIcon fontSize="small" />
          Back to Login Page
        </Link>
      </div>
    </Box>
  );
}
