import React from "react";
import Timeline from "react-calendar-timeline";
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
      {
        activityId: "A20240807T162006339",
        activityName: "Act3",
        actualActivityStartTime: "2024-08-13T07:30:19.000+00:00",
        actualActivityEndTime: "2024-08-13T10:02:14.000+00:00",
      },
    ],
  },
];

// Transform data to create a group for each activity
const groups = [];
const items = [];
let groupId = 1;

jsonData.forEach((job) => {
  job.actvityList.forEach((activity) => {
    const start = moment(activity.actualActivityStartTime);
    const end = moment(activity.actualActivityEndTime);
    const duration = moment.duration(end.diff(start)).humanize();

    // Create a new group for each activity to prevent overlapping
    groups.push({
      id: groupId,
      title: `${job.jobName} - ${activity.activityName}`,
    });

    items.push({
      id: activity.activityId,
      group: groupId,
      title: `${activity.activityName} (${duration})`,
      start_time: start.toDate(),
      end_time: end.toDate(),
      duration,
    });

    groupId += 1; // Increment groupId for the next activity
  });
});

const ReactCalendarTimeline = () => {
  return (
    <div>
      <Timeline
        groups={groups}
        items={items}
        defaultTimeStart={moment().startOf("day").toDate()}
        defaultTimeEnd={moment().endOf("day").toDate()}
        canMove
        canResize
        itemHeightRatio={0.75} // Adjust height ratio for visual clarity
        sidebarWidth={150}
        lineHeight={50}
        stackItems={false} // Disable stacking to force separate lines
        itemRenderer={({ item, itemContext, getItemProps, getResizeProps }) => {
          return (
            <div
              {...getItemProps({
                style: {
                  background: itemContext.selected ? "lightgreen" : "lightblue",
                  color: "black",
                  borderRadius: 4,
                  border: "1px solid gray",
                  boxShadow: "0 2px 3px rgba(0,0,0,0.2)",
                  overflow: "hidden",
                  whiteSpace: "nowrap",
                  height: "100%", // Ensure full height usage for visual clarity
                },
              })}
            >
              <div style={{ padding: "4px 8px" }}>{itemContext.title}</div>
            </div>
          );
        }}
      />
    </div>
  );
};

export default ReactCalendarTimeline;
