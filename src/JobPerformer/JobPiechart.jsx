import * as React from 'react';
import Box from '@mui/material/Box';
import { PieChart } from '@mui/x-charts/PieChart';
import { Typography, colors } from '@mui/material';



export default function JobPieChart({dataset,label,nullvalue}) {
  const [itemData, setItemData] = React.useState();

  // Use dataset directly as the combinedData
const combinedData = dataset;

// Configure the series for the DoughnutChart
const series = [
  {
    innerRadius: 100, // Set the innerRadius to create a doughnut chart
    outerRadius: 150,
    id: 'series-1',
    data: combinedData,
    // colors: ['#f44336', '#4caf50'], // Red and green colors
 
  },
];
React.useEffect(()=>{console.log("Dataset piechart",JSON.stringify(dataset))},[])

  return (
    <Box >
      {dataset?.every((obj)=>obj.value===0) &&
      <Box sx={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center',padding: 2 }}>
     <Typography>{nullvalue}</Typography>
      </Box>
      }
      {dataset?.length>0 && !dataset.every((obj)=>obj.value===0) &&
      <Box sx={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <PieChart
            series={series}
            width={300} // Adjust width and height as per your requirement
            height={200}
            margin={{ bottom: 10, left: 10, right: 10, top: 10 }}
            slotProps={{
              legend: { hidden: true },
            }}
            onItemClick={(event, d) => setItemData(d)}
          />
          <Typography align="center">{label}</Typography>
        </Box>
       }
    </Box>
       
  );
}
