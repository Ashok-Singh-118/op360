// File: TimelineChart.js
import React, { useRef } from "react";
import { Chart } from "react-google-charts";
import { Panel } from "primereact/panel";
import { ShowChartTwoTone } from "@mui/icons-material";

const transformData = (data) => {
  const chartData = [
    [
      { type: "string", id: "Job" },
      { type: "string", id: "Activity" },
      { type: "date", id: "Start" },
      { type: "date", id: "End" },
    ],
  ];

  data.forEach((job) => {
    job.actvityList.forEach((activity) => {
      chartData.push([
        job.jobId,
        activity.activityName,
        new Date(activity.scheduledActivityStartTime),
        new Date(activity.scheduledActivityEndTime),
      ]);
    });
  });

  return chartData;
};

const TimelineChart = ({ key, jsonData, header, groupBy }) => {
  console.log("timeline data : ", jsonData);
  const ref = useRef(null);
  const data = transformData(jsonData);

  const options = {
    timeline: {
      showRowLabels: true,
      colorByRowLabel: true,
      ShowChartTwoTone: true,
    },
    hAxis: {
      format: "MMM dd, yyyy HH:mm:ss", // Display the date and time format
    },
  };

  return (
    <div>
      <Panel header={header} toggleable>
        <Chart
          chartType="Timeline"
          data={data}
          options={options}
          // width="100%"
          height="300px"
          legendToggle
          aria-label="Project Timeline Chart"
        />
      </Panel>
    </div>
  );
};

export default TimelineChart;
