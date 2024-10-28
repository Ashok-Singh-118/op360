import React from "react";
import CardDataView from "./CardDataView";

const AssetOrUserTableContainer = ({ jsonData, groupType }) => {
  // Log the incoming JSON data for debugging purposes
  console.log("Json Data A : ", jsonData);

  // Log the groupType to check the current grouping
  console.log("GroupType A : ", groupType);

  const result = {}; // Object to hold grouped data

  // Loop through each item in jsonData
  jsonData.forEach((item) => {
    let groupKey = ""; // Variable to determine the grouping key

    // Determine the grouping key based on groupType
    if (groupType === "Task") {
      groupKey = item.task.taskName; // Group by task name
    } else if (groupType === "Tag") {
      groupKey = item.groupId; // Group by group ID
    }

    // Initialize an array for this group key if it doesn't exist
    if (!result[groupKey]) {
      result[groupKey] = [];
    }

    // Push the current item into the corresponding group
    result[groupKey].push(item);
  });

  // Log the final grouped result for verification
  console.log("Result : ", result);

  return (
    <div>
      {/* Render CardDataView for each group */}
      {Object.entries(result).map(([header, data]) => (
        <CardDataView header={header} products={data} key={header} /> // Adding key for each CardDataView
      ))}
    </div>
  );
};

export default AssetOrUserTableContainer;

// jsonData = {
//   "Low Job Test 12-08-24": [
//     {
//       jobId: "J20240812T104936321",
//       jobName: "Job tested by Ashok (12-08-24)",
//       priority: "Low",
//       intPriority: 1,
//       plannedProgress: 100,
//       progress: 100,
//       asset: "NA",
//       workStatus: "Late",
//       statusMsg: "6013 Minutes",
//       currentPerformer: "NA",
//       currentActivity: "NA",
//       performers: [],
//       groupId: "Low Job Test 12-08-24",
//       task: {
//         activityList: [
//           {
//             actAbrv: null,
//             actFile: null,
//             activityFileData: null,
//             activityId: "A20240807T161937992",
//             activityName: "Act1",
//             scheduledActivityEndTime: "2024-08-12T05:37:11.000+00:00",
//             scheduledActivityStartTime: "2024-08-12T05:20:11.000+00:00",
//             taskId: "T20240807T161903864",
//             taskName: "Task SR",
//           },
//           {
//             actAbrv: null,
//             actFile: null,
//             activityFileData: null,
//             activityId: "A20240807T162006338",
//             activityName: "Act2",
//             scheduledActivityEndTime: "2024-08-12T05:49:11.000+00:00",
//             scheduledActivityStartTime: "2024-08-12T05:37:11.000+00:00",
//             taskId: "T20240807T161903864",
//             taskName: "Task SR",
//           },
//         ],
//         assetGroup: "ITC PCPB ULUBERIA",
//         noOfActivites: 0,
//         statusTransition: 0,
//         taskId: "T20240807T161903864",
//         taskName: "Task SR",
//       },
//     },
//   ],
//   "Critical Job Test 12-08-24": [
//     {
//       jobId: "J20240812T112254488",
//       jobName: "Critical Job tested by Ashok (12-08-24)",
//       priority: "Critical",
//       intPriority: 3,
//       plannedProgress: 100,
//       progress: 100,
//       asset: "NA",
//       workStatus: "Late",
//       statusMsg: "5978 Minutes",
//       currentPerformer: "NA",
//       currentActivity: "NA",
//       performers: [],
//       groupId: "Critical Job Test 12-08-24",
//       task: {
//         activityList: [
//           {
//             actAbrv: null,
//             actFile: null,
//             activityFileData: null,
//             activityId: "A20240807T161937992",
//             activityName: "Act1",
//             scheduledActivityEndTime: "2024-08-12T06:12:54.000+00:00",
//             scheduledActivityStartTime: "2024-08-12T05:55:54.000+00:00",
//             taskId: "T20240807T161903864",
//             taskName: "Task SR",
//           },
//           {
//             actAbrv: null,
//             actFile: null,
//             activityFileData: null,
//             activityId: "A20240807T162006338",
//             activityName: "Act2",
//             scheduledActivityEndTime: "2024-08-12T06:24:54.000+00:00",
//             scheduledActivityStartTime: "2024-08-12T06:12:54.000+00:00",
//             taskId: "T20240807T161903864",
//             taskName: "Task SR",
//           },
//         ],
//         assetGroup: "ITC PCPB ULUBERIA",
//         noOfActivites: 0,
//         statusTransition: 0,
//         taskId: "T20240807T161903864",
//         taskName: "Task SR1",
//       },
//     },
//   ],
// };
