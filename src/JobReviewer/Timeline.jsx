import { Typography } from "@mui/material";
import React, { useEffect, useState } from "react";

export default function Timeline({ activityList }) {
  const [currentActivity, setCurrentActivity] = useState(null);
  const checkJobProgress = () => {
    let currentAct = activityList.find((activity) => (
      activity.actvityStatus !== "Completed"))?.activityName
        console.log("Currecnt act::::",currentAct)
    currentAct && setCurrentActivity(currentAct);
  };
  useEffect(() => {
    checkJobProgress();
  }, []);
  return (
    <div style={{ padding: "1rem" }}>
      {currentActivity === null && <i className="pi pi-check"></i>}
      {currentActivity !== null && (
        <>
          <i className="pi pi-spin pi-spinner"></i>
          <Typography sx={{ fontSize: "0.9rem", fontWeight: "500" }}>
            {currentActivity}
          </Typography>
        </>
      )}
    </div>
  );
}
