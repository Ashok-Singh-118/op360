// File: TimelineChart.js
import React, { useRef } from "react";
import { Chart } from "react-google-charts";
import { Panel } from "primereact/panel";
import { ShowChartTwoTone } from "@mui/icons-material";
import { json } from "react-router-dom";

const transformData = (data) => {
  //console.log("Timeline Data : ",JSON.stringify(data))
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
      const startTime = new Date(activity.actualActivityStartTime);
      const endTime = new Date(activity.actualActivityEndTime);

      // Check if both startTime and endTime are in the year 2000 or later
      if (startTime.getFullYear() >= 2000 && endTime.getFullYear() >= 2000) {
        chartData.push([job.jobId, activity.activityName, startTime, endTime]);
      }
    });
  });

  return chartData;
};

const TimelineChart = ({ key, jsonData, header, groupBy }) => {
  const ref = useRef(null);
  const data = transformData(jsonData);

  const options = {
    timeline: {
      showRowLabels: true,
      colorByRowData: true,
      ShowChartTwoTone: true,
      showBarLabels: true,
    },
    hAxis: {
      format: "MMM dd, yyyy HH:mm:ss",
    },
    //avoidOverlappingGridLines: false,
  };

  return (
    <div>
      <Panel header={header} toggleable>
        <Chart
          chartType="Timeline"
          data={data}
          options={options}
          // width="100%"
          // height="500px"
          legendToggle
          aria-label="Project Timeline Chart"
        />
      </Panel>
    </div>
  );
};

export default TimelineChart;
