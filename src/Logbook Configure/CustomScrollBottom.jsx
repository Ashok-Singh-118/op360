import { Chip, Icon, IconButton } from "@mui/material";
import { Affix } from "antd";
import React, { useEffect, useState } from "react";
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import { ArrowDropDown } from "@mui/icons-material";

export default function CustomScrollBottom() {

  const [visible, setVisible] = useState(false);
  const scrollToBottom = () => {
    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: "smooth",
    });
  };

  useEffect(() => {
    const handleScroll = () => {
      // Show button after scrolling past 200px
      setVisible(window.scrollY > 400);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <Affix>
      {visible && <div style={{display: "flex", justifyContent: "flex-end"}}>
      <IconButton
        sx={{
          border: "1px solid gray", 
          borderRadius: "50%", // Square-like radius
          padding: "4px", // Adjust padding for better spacing
          backgroundColor: "white", // White background
          boxShadow:"0 9px 25px 0 rgba(132, 128, 177, 0.28)",
          borderColor: "#6cc3f3",

        }}
        // color="info"
        // size="small"
        // icon={
        //   <i style={{ fontSize: ".6rem" }} className="pi pi-arrow-down"></i>
        // }
        onClick={scrollToBottom}
        // label="Scroll to bottom"
      >
        <ArrowDownwardIcon color="info"/>
      </IconButton>
      </div>}
      
    </Affix>
  );
}
