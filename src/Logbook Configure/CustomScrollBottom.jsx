import { IconButton } from "@mui/material";
import { Affix } from "antd";
import React, { useEffect, useState } from "react";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import { motion } from "framer-motion";
import DownArrow from "./DownArrow";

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
      setVisible(window.scrollY > 400);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <Affix>
      {visible && (
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{
            duration: 0.7,
            ease: "easeOut",
          }}
          style={{ display: "flex", justifyContent: "flex-end", zIndex: 5 }}
        >
          <div  onClick={scrollToBottom}>
           <DownArrow/>
           </div>
          {/* <IconButton
            sx={{
              // border: "1px solid gray",
              // // borderRadius: "50%",
              // padding: "4px",
              // backgroundColor: "white",
              // boxShadow: "0 9px 25px 0 rgba(132, 128, 177, 0.28)",
              // borderColor: "#6cc3f3",
            }}
            onClick={scrollToBottom}
          >
            <ArrowDownwardIcon color="blue" />
          </IconButton> */}
        </motion.div>
      )}
    </Affix>
  );
}
