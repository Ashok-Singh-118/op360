import * as React from 'react';
import { BarChart } from '@mui/x-charts/BarChart';
import { Box, Typography } from '@mui/material';

// Dummy data for demonstration

const chartSetting = {
  width: 200,
  height: 200,
};

const valueFormatter = (value) => `${value} Jobs`;

export default function HorizontalGraph({dataset}) {
  return (
    <>
    {dataset &&
    <Box sx={{display:'flex', alignItems:'center'}}>
    <BarChart
      dataset={dataset} // Use dummyDataset here; replace with your actual dataset
      yAxis={[{ scaleType: 'band', dataKey: 'date' }]}
      series={[{ dataKey: 'value',  valueFormatter }]}
      layout="horizontal"
      {...chartSetting}
    />
    </Box>
    }

    {!dataset &&
    <Box sx={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <Typography>No Activity in the past 7 days</Typography>
     
     </Box>
}
    </>
  );
}
