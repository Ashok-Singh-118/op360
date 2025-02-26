import { Chip } from "@mui/material";
import { Affix } from "antd";
import React from "react";

export default function CustomScrollBottom() {
  const scrollToBottom = () => {
    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: "smooth",
    });
  };
  return (
    <Affix>
      <Chip
        color="info"
        size="small"
        icon={
          <i style={{ fontSize: ".6rem" }} className="pi pi-arrow-down"></i>
        }
        onClick={scrollToBottom}
        label="Scroll to bottom"
      />
    </Affix>
  );
}
