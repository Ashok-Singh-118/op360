import React from "react";
import logo from "./Greenwave.jpg";

function Image({ height, width }) {
  return (
    <>
      <img
        // src={`/resources/logbookImages/${elem.imagePath}`}
        // src="D:/ReactSideBar/my-sidebar/public/logo512.png"
        src={logo}
        height={height}
        width={width}
        alt="NA"
        style={{ display: "block" }}
      />
    </>
  );
}

export default Image;
