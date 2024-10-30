// import { Typography } from "@mui/material";
// import React, { useEffect, useState } from "react";
// import { Timeline as PrimeReactTimeline } from "primereact/timeline";

// export default function Timeline({ activityList }) {
//   const [currentActivity, setCurrentActivity] = useState(null);

//   const checkJobProgress = () => {
//     let currentAct = activityList.find(
//       (activity) => activity.actvityStatus !== "Completed"
//     )?.activityName;
//     currentAct && setCurrentActivity(currentAct);
//   };

//   const activityNameList = (activityList) => {
//     return activityList.map((activity) => activity.activityName);
//   };

//   const customMarker = (activity) => {
//     if (activity.actvityStatus === "Completed") {
//       return <i style={{ color: 'green', }} className="pi pi-check"></i>;
//     } else {
//       return <i className="pi pi-spin pi-spinner"></i>;
//     }
//   };

//   useEffect(() => {
//     checkJobProgress();
//   }, [activityList]); // Added dependency to recheck when activityList changes

//   return (
//     <>
//       {/* <div style={{ padding: "1rem" }}>
//         {currentActivity === null && <i className="pi pi-check"></i>}
//         {currentActivity !== null && (
//           <>
//             <i className="pi pi-spin pi-spinner"></i>
//             <Typography sx={{ fontSize: "0.9rem", fontWeight: "500" }}>
//               {currentActivity}
//             </Typography>
//           </>
//         )}
//       </div> */}
//       <div className="card flex flex-column gap-3">
//         <PrimeReactTimeline
//           value={activityList}
//           layout="horizontal"
//           align="top"
//           marker={customMarker} // Pass the function directly
//           content={(item) => (
//             <Typography sx={{ fontSize: "0.9rem" }}>
//               {item.activityName}
//             </Typography>
//           )}
//         />
//       </div>
//     </>
//   );
// }
