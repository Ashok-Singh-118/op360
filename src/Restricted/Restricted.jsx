import React from 'react';
import { Chip, Typography, Box } from '@mui/material';
import LockIcon from '@mui/icons-material/Lock';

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
    </Box>
  );
}
