import React from 'react';
import { SparkLineChart } from '@mui/x-charts/SparkLineChart';

const data = [
  { date: '2024-04-15', value: 1 },
  { date: '2024-04-16', value: 5 },
  { date: '2024-04-17', value: 3 },
  { date: '2024-04-18', value: 2 },
  { date: '2024-04-19', value: 1 },
  { date: '2024-04-20', value: 0 },
  { date: '2024-04-17', value: 1 },
];

const SparkLineData = ({ data, maxHeight }) => {
  // Calculate the maximum value in the data
  console.log("MAx height: "+maxHeight)
  const max = Math.max(...data.map(entry => entry.value));
  
  // Scale the height based on the maximum value
  const scaleHeight = value => {
    console.log("Scale: "+max === 0 ? 0 : (value / max) * maxHeight)
    return(max === 0 ? 0 : (value / max) * maxHeight);}

  // Map each data point to a height scaled according to its value
  const scaledData = data.map(entry => (scaleHeight(entry.value)))

  return <SparkLineChart data={scaledData} height={maxHeight} plotType="bar" />;
};


const HorizontalGraph = () => {
  console.log("Horizontal Graph")
  const chartSetting = {
    width: 200,
    height: 200,
  };

  return <SparkLineData data={data} maxHeight={100} />;
};

export default HorizontalGraph;
