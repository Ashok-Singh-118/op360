import React from 'react';
import LinearProgress from '@mui/material/LinearProgress';
import Box from '@mui/material/Box';
import { Typography } from '@mui/material';

/**
 * A component that displays a progress bar for a given list of activities.
 * The progress is calculated as the percentage of activities that have a status of "Completed"
 * 
 * @param {Array} activityList - The list of activities to show progress for
 * @returns {JSX.Element} A JSX element representing a progress bar
 */
export default function ActivityProgress({ activityList }) {
    /**
     * Calculates the progress as the percentage of activities that have a status of "Completed"
     * @returns {number} The progress value from 0 to 100
     */
    const progress = () => {
        return (Math.ceil(activityList.filter((activity)=>activity.actvityStatus==='Completed').length*100/activityList.length))
    
    };

    return (
        
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
      <Box sx={{ width: '100%', mr: 1 }}>
        <LinearProgress variant="determinate"  sx={{
                    borderRadius: "10px",
                    height: 10, // You can adjust the height of the progress bar here
                }} value={`${progress()}`} />
      </Box>
      <Box sx={{ minWidth: 35 }}>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {`${progress()}%`}
        </Typography>
      </Box>
    </Box>
  
    );
}
