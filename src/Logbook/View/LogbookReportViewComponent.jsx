import { Container, Grid, Paper, TextField } from "@mui/material";
import React, { useEffect, useState } from "react";
import { getAllCellInfoByFormNameAndVersion } from "../LogbookApi";
import Image from "../../components/shared/Image/Image.component";
import { extendTokenExpiration } from "../../helper/AuthService";

export default function LogbookReportViewComponent({ gridData }) {
  const [colTot, setColTot] = useState();
  const [cellData, setCellData] = useState([]);
  const [rowTot, setRowTot] = useState();

  useEffect(() => {
    extendTokenExpiration();
    console.log(
      "LogbookReportViewComponent gridData.formName :=>  ",
      gridData.formName
    );
    console.log("LogbookReportViewComponent gridData :=>  ", gridData);
    async function fetchData() {
      let data = await getAllCellInfoByFormNameAndVersion(
        gridData.formName,
        gridData.formversion
      );
      console.log("getAllCellInfoByFormNameAndVersion is : ", data);
      setCellData(data);
      setColTot(() =>
        data[0].cellData.reduce((sum, elem) => sum + elem.colsSpan, 0)
      );
      setRowTot(() => data.length);
    }
    fetchData();
  }, []);

  const containerStyle = {
    display: "grid",
    gridTemplateColumns: `repeat(${colTot}, 1fr)`,
    gap: "2px",
    //position: "relative",
    //maxHeight: `${containerStyleHeight}px`,
  };

  const convertCssStringToMuiStyles = (cssString) => {
    if (!cssString) {
      return {};
    }
    const cssArray = cssString.split(";").map((style) => style.trim());
    const muiStyles = {};

    cssArray.forEach((style) => {
      const [property, value] = style.split(":").map((part) => part.trim());
      if (property && value) {
        const camelCaseProperty = property.replace(
          /-([a-z])/g,
          (match, letter) => letter.toUpperCase()
        );
        muiStyles[camelCaseProperty] = value;
      }
    });

    return muiStyles;
  };

  // const renderContent = (elem) => {
  //   if (elem.editable && elem.fieldType !== "Image") {
  //     return gridData.logbookData.hasOwnProperty(elem.cellId)
  //       ? gridData.logbookData[elem.cellId].value
  //       : elem.aliasId;
  //   } else if (!elem.editable && elem.fieldType === "Text") {
  //     // return elem.aliasId;
  //     return gridData.logbookData.hasOwnProperty(elem.cellId)
  //       ? gridData.logbookData[elem.cellId].value
  //         ? gridData.logbookData[elem.cellId].value
  //         : elem.aliasId
  //       : elem.aliasId;
  //   } else if (elem.fieldType === "Image") {
  //     return <Image height={elem.imgHeight} width={elem.imgWidth} />;
  //   }
  //   return null;
  // };

  const renderContent = (elem) => {
    if (elem.fieldType === "Image") {
      return <Image height={elem.imgHeight} width={elem.imgWidth} />;
    } else if (elem.editable) {
      return gridData?.logbookData?.[elem.cellId]?.value || elem.aliasId;
    } else if (elem.fieldType === "Text") {
      return gridData?.logbookData?.[elem.cellId]?.value || elem.aliasId;
    }
    return null;
  };

  return (
    // <div style={{ height: `${rowTot * containerStyleHeight}px` }}>
    <div>
      <Grid style={containerStyle}>
        {cellData.map((item, index) =>
          item.cellData.map((elem, ind) => (
            <Paper
              key={elem.cellId}
              style={{
                padding: "1rem",
                fontSize: "0.8rem",
                gridColumn: `span ${elem.colsSpan}`,
                gridRow: `span ${elem.rowSpan}`,
                ...convertCssStringToMuiStyles(elem.cellCss),
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              {renderContent(elem)}
            </Paper>
          ))
        )}
        {/* <Paper
          key="footer"
          style={{
            padding: "1rem",
            fontSize: "0.8rem",
            gridColumn: `span ${colTot}`,
            gridRow: "span 1",
            backgroundColor: "rgba(0,0,0,0.5)",
          }}
        >
          Footer
        </Paper> */}
      </Grid>
    </div>
  );
}

//   return (
//     <div style={{ height: `${rowTot * containerStyleHeight}px` }}>
//       <Grid style={containerStyle}>
//         {cellData.map((item, index) =>
//           item.cellData.map((elem, ind) => (
//             <Paper
//               key={elem.cellId}
//               style={{
//                 padding: "20px",
//                 gridColumn: `span ${elem.colsSpan}`,
//                 gridRow: `span ${elem.rowSpan}`,
//                 ...convertCssStringToMuiStyles(elem.cellCss),
//               }}
//             >
//               {elem.editable &&
//                 elem.fieldType !== "Image" &&
//                 (gridData.logbookData.hasOwnProperty(elem.cellId) ? (
//                   // <TextField value={gridData.logbookData[elem.cellId].value} />
//                   {gridData.logbookData[elem.cellId].value}
//                 ) : (
//                   // <TextField value={elem.aliasId} disabled="true" />
//                   {elem.aliasId}
//                 ))}
//               {!elem.editable && elem.fieldType === "Text" && (
//                 // <TextField
//                 //   value={elem.aliasId}
//                 //   InputProps={{
//                 //     readOnly: true,
//                 //   }}
//                 // />
//                 {elem.aliasId}
//               )}
//               {elem.fieldType === "Image" && (
//                 <Image height={elem.imgHeight} width={elem.imgWidth} />
//               )}
//             </Paper>
//           ))
//         )}
//       </Grid>
//     </div>
//   );
// }
