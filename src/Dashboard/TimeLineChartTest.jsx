import React, { useState } from "react";
import { Chart } from "react-google-charts";
import { Panel } from "primereact/panel";
import { Button } from "primereact/button"; // PrimeReact button component

const transformData = (data) => {
  console.log("Timeline Data : ", JSON.stringify(data));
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
      if (startTime.getFullYear() >= 2000 && endTime.getFullYear() >= 2000) {
        chartData.push([job.jobId, activity.activityName, startTime, endTime]);
      }
    });
  });
  return chartData;
};

const TimelineChartTest = ({ key, header, groupBy }) => {
  const [zoomLevel, setZoomLevel] = useState(1);
  const [startTime, setStartTime] = useState(null);
  const [endTime, setEndTime] = useState(null);

  const jsonData = [
    {
      jobId: "J20240813T125325263",
      jobName: "I am Testing",
      groupId: "NA",
      jobScheduleStartTime: "25/08/2024 00:00:00",
      jobScheduleStopTime: "25/08/2024 00:29:00",
      jobActualStartTime: "01/01/1900 00:00:00",
      jobActualStopTime: "01/01/1900 00:00:00",
      jobElapsedTime: "0d:0h:0m",
      progress: "100",
      priority: "Normal",
      tag: null,
      taskTemplate: "Task SR",
      activityId: "A20240807T162006338",
      activityName: "Act2",
      logBook: "80360 FiamaGBB FamilyClebrtnPck",
      performer: "Awadesh Verma",
      approver: null,
      activityStartTime: "13/08/2024 15:32:18",
      activityStoptime: "13/08/2024 15:32:20",
      actvityList: [
        {
          taskId: "T20240807T161903864",
          activityId: "A20240807T161937992",
          activityName: "Act1",
          actualActivityStartTime: "2024-08-13T07:30:19.000+00:00",
          actualActivityEndTime: "2024-08-13T10:02:14.000+00:00",
        },
        {
          taskId: "T20240807T161903864",
          activityId: "A20240807T162006338",
          activityName: "Act2",
          actualActivityStartTime: "2024-08-13T10:02:18.000+00:00",
          actualActivityEndTime: "2024-08-13T10:20:20.000+00:00",
        },
      ],
    },
  ];

  const data = transformData(jsonData);

  const handleZoomIn = () => {
    setZoomLevel((prevZoom) => Math.min(prevZoom * 2, 32)); // Zoom in, max zoom level
  };

  const handleZoomOut = () => {
    setZoomLevel((prevZoom) => Math.max(prevZoom / 2, 1)); // Zoom out, min zoom level
  };

  const calculateTimeRange = () => {
    if (!startTime || !endTime) {
      const minDate = new Date(Math.min(...data.slice(1).map((row) => row[2])));
      const maxDate = new Date(Math.max(...data.slice(1).map((row) => row[3])));
      setStartTime(minDate);
      setEndTime(maxDate);
      return { minDate, maxDate };
    }
    return { minDate: startTime, maxDate: endTime };
  };

  const { minDate, maxDate } = calculateTimeRange();

  const rangeDuration = maxDate - minDate;
  const zoomedDuration = rangeDuration / zoomLevel;

  const options = {
    timeline: {
      showRowLabels: true,
      colorByRowData: true,
      showBarLabels: true,
    },
    hAxis: {
      format: "MMM dd, yyyy HH:mm:ss",
      minValue: new Date(
        minDate.getTime() + rangeDuration / 2 - zoomedDuration / 2
      ),
      maxValue: new Date(
        minDate.getTime() + rangeDuration / 2 + zoomedDuration / 2
      ),
    },
  };

  return (
    <div>
      <Panel header={header} toggleable>
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            marginBottom: "10px",
          }}
        >
          <Button
            label="Zoom In"
            icon="pi pi-search-plus"
            onClick={handleZoomIn}
          />
          <Button
            label="Zoom Out"
            icon="pi pi-search-minus"
            onClick={handleZoomOut}
            style={{ marginLeft: "10px" }}
          />
        </div>
        <Chart
          chartType="Timeline"
          data={data}
          options={options}
          legendToggle
          aria-label="Project Timeline Chart"
        />
      </Panel>
    </div>
  );
};

export default TimelineChartTest;
