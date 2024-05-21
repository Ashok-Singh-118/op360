import React from "react";
import DatatableForUser from "./DatatableForUser";
import CardDataView from "./CardDataView";

const AssetOrUserTableContainer = ({ jsonData }) => {
  // const jsonData = {
  //   Manufacturing: [
  //     {
  //       jobId: "J20240416114233873",
  //       jobName: "Sreepriya",
  //       priority: "Critical",
  //       intPriority: 3,
  //       plannedProgress: 100,
  //       progress: 0,
  //       asset: "Weighing Scale,Weighing Scale,Weighing Scale,Weighing Scale",
  //       workStatus: "Late",
  //       statusMsg: "29610 Minutes",
  //       currentPerformer: "NA",
  //       currentActivity: "Dispensing",
  //       performers: [],
  //       groupId: "tag123",
  //       taskName: "Manufacturing",
  //       instrument: "NA",
  //       taskId: "T20240408115606566",
  //     },
  //     {
  //       jobId: "J20240416114941661",
  //       jobName: "Manufacturing_Sreepriya",
  //       priority: "Critical",
  //       intPriority: 3,
  //       plannedProgress: 100,
  //       progress: 0,
  //       asset: "Weighing Scale,Weighing Scale,Weighing Scale,Weighing Scale",
  //       workStatus: "Late",
  //       statusMsg: "28170 Minutes",
  //       currentPerformer: "NA",
  //       currentActivity: "Dispensing",
  //       performers: [],
  //       groupId: "tag_Sree",
  //       taskName: "Manufacturing",
  //       instrument: "NA",
  //       taskId: "T20240408115606566",
  //     },
  //   ],
  //   "Nimyle and GBB": [
  //     {
  //       jobId: "J20240416150930761",
  //       jobName: "Nimyle and GBB",
  //       priority: "Critical",
  //       intPriority: 3,
  //       plannedProgress: 100,
  //       progress: 0,
  //       asset: "Asset 1",
  //       workStatus: "Late",
  //       statusMsg: "29685 Minutes",
  //       currentPerformer: "NA",
  //       currentActivity: "1st Activity",
  //       performers: [],
  //       groupId: "NA",
  //       taskName: "Nimyle and GBB",
  //       instrument: "NA",
  //       taskId: "T202311271124482448",
  //     },
  //   ],
  // };
  return (
    <div>
      {Object.entries(jsonData).map(([header, data]) => (
        <CardDataView header={header} products={data} />
      ))}
    </div>
  );
};

export default AssetOrUserTableContainer;
