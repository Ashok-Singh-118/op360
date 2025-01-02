import React, { useState } from "react";
import "./SwitchButton.css";
import GroupIcon from "@mui/icons-material/Group";
import PersonIcon from "@mui/icons-material/Person";

const SwitchButton = ({ isPublicAccess, setIsPublicAccess }) => {
  const [isDay, setIsDay] = useState(true);

  const toggleSwitch = () => {
    console.log("My toggle : ", isDay);
    setIsPublicAccess(isDay);
    setIsDay(!isDay);
  };

  return (
    <div
      className={`switch-container ${isDay ? "day" : "night"}`}
      onClick={toggleSwitch}
    >
      <div className="switch-ball">
        {isDay ? (
          <>
            <PersonIcon></PersonIcon>
          </>
        ) : (
          <>
            <GroupIcon></GroupIcon>
          </>
        )}
      </div>
      <span className={`switch-label ${isDay ? "label-night" : "label-day"}`}>
        {isDay ? "Only Me" : "Public"}
      </span>
    </div>
  );
};

export default SwitchButton;
