import * as React from "react";
import Stack from "@mui/material/Stack";
import Box from "@mui/material/Box";
import { SparkLineChart } from "@mui/x-charts/SparkLineChart";
import { Typography } from "@mui/material";

export default function Chart({ data, nullText }) {
  // Original data
  console.log("Data:::" + data);
  const originalData = [data];

  // Calculate the sum of all values
  const sum = originalData.reduce((acc, cur) => acc + cur, 0);

  // Convert data to represent percentages
  const percentageData = originalData.map((value) => (value / sum) * 100);

  return (
    <Stack direction="column" sx={{ width: "100%", alignItems: "center" }}>
      <Box sx={{ flexDirection: "column", alignItems: "center" }}>
        {data !== 0 && (
          <>
            <SparkLineChart
              data={percentageData} // Use percentage data
              plotType="bar"
              xAxis={{
                // scaleType: 'band',
                data: originalData,
              }}
              width={30}
              height={100}
              showTooltip
            />
            <Typography>{data}</Typography>
          </>
        )}
        {data === 0 && <Typography>{nullText}</Typography>}
      </Box>
    </Stack>
  );
}
