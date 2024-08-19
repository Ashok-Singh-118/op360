import React, { useState } from "react";
import Timeline, { CursorMarker } from "react-calendar-timeline";
import "react-calendar-timeline/lib/Timeline.css";
import moment from "moment";

// Sample data
const jsonData = [
  {
    jobId: "J20240813T125325263",
    jobName: "I am Testing",
    actvityList: [
      {
        activityId: "A20240807T161937992",
        activityName: "Act1",
        actualActivityStartTime: "2024-08-13T07:30:19.000+00:00",
        actualActivityEndTime: "2024-08-13T10:02:14.000+00:00",
      },
      {
        activityId: "A20240807T162006338",
        activityName: "Act2",
        actualActivityStartTime: "2024-08-13T10:02:18.000+00:00",
        actualActivityEndTime: "2024-08-13T10:20:20.000+00:00",
      },
    ],
  },
];

// Transform data
const groups = jsonData.map((job, index) => ({
  id: index + 1,
  title: job.jobName,
}));

const items = jsonData.flatMap((job) =>
  job.actvityList.map((activity) => {
    const start = moment(activity.actualActivityStartTime);
    const end = moment(activity.actualActivityEndTime);
    const duration = moment.duration(end.diff(start)).humanize();
    return {
      id: activity.activityId,
      group: jsonData.indexOf(job) + 1,
      title: activity.activityName,
      start_time: start.toDate(),
      end_time: end.toDate(),
      duration,
    };
  })
);

const ReactCalendarTimeline = () => {
  const [cursorText, setCursorText] = useState("");

  const handleItemHover = (item) => {
    if (item) {
      setCursorText(
        `${item.title} | Duration: ${item.duration} | Start: ${moment(
          item.start_time
        ).format("HH:mm:ss")} | End: ${moment(item.end_time).format(
          "HH:mm:ss"
        )}`
      );
    } else {
      setCursorText("");
    }
  };

  return (
    <div>
      <Timeline
        groups={groups}
        items={items}
        defaultTimeStart={moment().startOf("day").toDate()}
        defaultTimeEnd={moment().endOf("day").toDate()}
        canMove
        canResize
        itemHeight={50}
        sidebarWidth={150}
        lineHeight={50}
        onItemHover={handleItemHover}
      >
        <CursorMarker>
          {({ styles, cursorTime }) => (
            <div
              style={{
                ...styles,
                backgroundColor: "rgba(255, 255, 255, 0.7)",
                padding: "5px",
                borderRadius: "4px",
                color: "black",
                pointerEvents: "none",
              }}
            >
              {cursorText}
            </div>
          )}
        </CursorMarker>
      </Timeline>
    </div>
  );
};

export default ReactCalendarTimeline;
