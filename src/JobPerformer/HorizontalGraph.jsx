import * as React from "react";
import { BarChart } from "@mui/x-charts/BarChart";
import { Box, Typography } from "@mui/material";

// Dummy data for demonstration

const chartSetting = {
  //width: 150,
  height: "120",
};

const valueFormatter = (value) => `${value} Jobs`;

export default function HorizontalGraph({ dataset }) {
  return (
    <>
      {dataset && (
        <Box
          sx={{
            width: "100%",
            height: 125,
            display: "flex",
            alignItems: "center",
          }}
        >
          <BarChart
            dataset={dataset} // Use dummyDataset here; replace with your actual dataset
            yAxis={[{ scaleType: "band", dataKey: "date" }]}
            series={[{ dataKey: "value", valueFormatter }]}
            layout="horizontal"
            {...chartSetting}
            sx={{ width: "100%" }}
          />
        </Box>
      )}

      {!dataset && (
        <Box
          sx={{
            height: 125,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Typography>No Job in the past 7 days</Typography>
        </Box>
      )}
    </>
  );
}
