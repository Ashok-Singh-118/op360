import {
  Container,
  Grid,
  Paper,
  Typography,
  Divider,
  Button,
  CircularProgress,
} from "@mui/material";
import React, { useEffect, useState } from "react";
import Image from "../../components/shared/Image/Image.component";
import { extendTokenExpiration } from "../../helper/AuthService";
import { getAllCellInfoByFormNameAndVersion } from "../LogbookApi";
import { formatDatetime } from "../../JobAssign/helper";

export default function LogbookReportViewComponent({
  gridData,
  formatId,
  documentId,
  isLoading,
  tenentUserData,
  taskName,
  activityName,
  assetName,
  handleExportPDF,
}) {
  console.log("gridData ::--> ", gridData);
  console.log("formatId ::--> ", formatId);
  console.log("documentId ::--> ", documentId);
  console.log("isLoading ::--> ", isLoading);
  console.log("tenentUserData ::--> ", tenentUserData);
  console.log("taskName ::--> ", taskName);
  console.log("activityName ::--> ", activityName);
  console.log("assetName ::--> ", assetName);
  const [colTot, setColTot] = useState();
  const [cellData, setCellData] = useState([]);
  const [rowTot, setRowTot] = useState();
  const [showDataGrid, setShowDataGrid] = useState(false);

  console.log("tenentUserData : ", tenentUserData);

  useEffect(() => {
    extendTokenExpiration();
    async function fetchData() {
      setShowDataGrid(true);
      let data = await getAllCellInfoByFormNameAndVersion(
        gridData.formName,
        gridData.formversion
      );
      console.log("data ::--> ", data);
      setCellData(data);
      setColTot(() =>
        data[0].cellData.reduce((sum, elem) => sum + elem.colSpan, 0)
      );
      setRowTot(() => data.length);
      setShowDataGrid(false);
    }
    fetchData();
  }, [gridData.formName, gridData.formversion]);

  const containerStyle = {
    display: "grid",
    gridTemplateColumns: `repeat(${colTot}, 1fr)`,
    gap: "2px",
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

  const renderContent = (elem) => {
    if (elem.fieldType === "Image") {
      return (
        <img
          src={"data:image/png;base64," + elem.fileContent}
          height={elem.imgHeight}
          width={elem.imgWidth}
          alt="logo"
        />
      );
    } else if (elem.editable) {
      return gridData?.logbookData?.[elem.cellId]?.value
        ? gridData?.logbookData?.[elem.cellId]?.value
        : elem.aliasId;
    } else if (elem.fieldType === "Text") {
      return gridData?.logbookData?.[elem.cellId]?.value
        ? gridData?.logbookData?.[elem.cellId]?.value
        : elem.dependent
        ? ""
        : elem.aliasId;
    }
    return null;
  };

  return (
    <>
      {!showDataGrid ? (
        <div>
          <Divider sx={{ opacity: 1 }} />
          <Grid container sx={{ padding: "0.2rem 0.7rem" }}>
            <Grid item xs={3}>
              <Typography>
                Version Number: <span>{gridData.formversion}</span>
              </Typography>
            </Grid>
            <Grid item xs={3}>
              <Typography>Format Id: {formatId}</Typography>
            </Grid>
            <Grid item xs={3}>
              <Typography>Document Id: {documentId}</Typography>
            </Grid>
            <Grid item xs={3}>
              <Typography>
                Timestamp:{" "}
                {console.log("My Date : ", gridData?.transactionTimestamp)}
                {/* {gridData?.transactionTimestamp
                  ? new Date(gridData.transactionTimestamp)
                      .toLocaleString("en-GB", { timeZone: "Asia/Kolkata" })
                      .replace(",", "") // Remove the comma between date and time
                      .substring(0, 16) // Keep only the date and time portion (first 16 characters)
                  : ""} */}
                {gridData?.transactionTimestamp
                  ? formatDatetime(gridData.transactionTimestamp)
                  : ""}
              </Typography>
            </Grid>
          </Grid>
          <Divider />
          <div>
            {isLoading ? (
              <div>Loading...</div>
            ) : (
              <div>
                <Grid style={containerStyle}>
                  {cellData.map((item) =>
                    item.cellData.map((elem) => (
                      <Paper
                        key={elem.cellId}
                        style={{
                          padding: "1rem",
                          fontSize: "0.8rem",
                          gridColumn: `span ${elem.colSpan}`,
                          gridRow: `span ${elem.rowSpan}`,
                          ...convertCssStringToMuiStyles(elem.cellCSS),
                          display: "flex",
                          justifyContent: "center",
                          alignItems: "center",
                        }}
                      >
                        {renderContent(elem)}
                      </Paper>
                    ))
                  )}
                </Grid>
                <div
                  className="footer"
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    width: "100%",
                    padding: "1rem",
                  }}
                >
                  <div
                    className="FooterLeftSide"
                    style={{ marginLeft: "5rem", textAlign: "left" }}
                  >
                    <Typography>{tenentUserData?.plantName || "NA"}</Typography>
                    <Typography>{tenentUserData?.address || "NA"}</Typography>
                    <Typography>
                      Division: {tenentUserData?.division || "NA"}
                    </Typography>
                    <Typography>
                      Phone: {tenentUserData?.phoneNumber || "0000"}
                    </Typography>
                    <Typography>
                      Email: {tenentUserData?.email || "NA"}
                    </Typography>
                  </div>
                  <div
                    className="FooterRightSide"
                    style={{ marginRight: "5rem", textAlign: "left" }}
                  >
                    <Typography>Task Name: {taskName}</Typography>
                    <Typography>Job Id: {gridData.jobId}</Typography>
                    <Typography>Activity Name: {activityName}</Typography>
                    <Typography>Asset: {assetName}</Typography>
                    <Typography>Activity Id: {gridData.activityId}</Typography>
                  </div>
                </div>
              </div>
            )}
          </div>

          <Divider />
          {handleExportPDF !== undefined && handleExportPDF !== null && (
            <div>
              <br></br>
              <Button variant="contained" onClick={handleExportPDF}>
                Export PDF
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div
        // style={{
        //   position: "absolute",
        //   top: "50%",
        //   left: "50%",
        //   transform: "translate(-50%, -50%)",
        // }}
        >
          <CircularProgress
          // mode="indeterminate"
          // style={{ height: "6px" }}
          ></CircularProgress>
        </div>
      )}
    </>
  );
}
