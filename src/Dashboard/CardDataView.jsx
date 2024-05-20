import React, { useState } from "react";
import { DataView, DataViewLayoutOptions } from "primereact/dataview";
import { Tag } from "primereact/tag";
import { Rating } from "primereact/rating";
import { Button } from "primereact/button";
import { ProgressBar } from "primereact/progressbar";
import { Avatar } from "primereact/avatar";
import { Panel } from "primereact/panel";
import { Tooltip } from "primereact/tooltip";
import { Grid } from "@mui/material";

export default function CardDataView({ products, header }) {
  const [layout, setLayout] = useState("grid");

  const getSeverity = (priority) => {
    switch (priority) {
      case "Critical":
        return "danger";
      case "Normal":
        return "warning";
      default:
        return "info";
    }
  };

  const getSeverityWithIcon = (workStatus) => {
    switch (workStatus) {
      case "Late":
        return "danger";
      case "On-Time":
        return "Success";
      case "Yet-to-Start":
        return "info";
      default:
        return "warning";
    }
  };

  const getAvatarLabel = (email) => {
    if (email === "NA") {
      return "NA";
    }
    const namePart = email.split("@")[0];
    const initials = namePart
      .split(".")
      .map((part) => part.charAt(0).toUpperCase())
      .join("");
    return initials;
  };

  const getTooltipText = (currentPerformer) => {
    if (currentPerformer === "NA") {
      return "CurrentPerformer";
    } else {
      return currentPerformer + " (CurrentPerformer)";
    }
  };

  // const listItem = (product, index) => {
  //   return (
  //     <div className="p-col-12" key={index}>
  //       <div className="product-list-item">
  //         <div className="product-details">
  //           <Tag
  //             value={product.jobName}
  //             severity={getSeverity(product.priority)}
  //           />
  //           <Avatar
  //             label={product.currentPerformer}
  //             // size="large"
  //             // style={{ backgroundColor: '#2196F3', color: '#ffffff' }}
  //             shape="circle"
  //           />
  //           <Tag
  //             value={product.workStatus}
  //             severity={getSeverityWithIcon(product.workStatus)}
  //           />
  //         </div>
  //         <Tag value={product.asset} />
  //         <Tag value={product.statusMsg} />

  //         <Tag value={product.currentActivity} />
  //         <div className="product-progress">
  //           <p>Actual</p>

  //           <ProgressBar
  //             value={product.progress}
  //             displayValueTemplate={() => `${product.progress}%`}
  //           />
  //           <p>Plan</p>
  //           <ProgressBar
  //             value={product.plannedProgress}
  //             className="p-mt-2"
  //             displayValueTemplate={() => `${product.plannedProgress}%`}
  //           />
  //         </div>
  //       </div>
  //     </div>
  //   );
  // };

  // const gridItem = (product) => {
  //   return (
  //     <div className="p-col-12 p-md-6 p-lg-4" key={product.jobId}>
  //       <div className="product-grid-item">
  //         <div className="product-details">
  //           <Tag
  //             value={product.jobName}
  //             severity={getSeverity(product.priority)}
  //           />

  //           <Avatar
  //             label={product.currentPerformer}
  //             // size="large"
  //             // style={{ backgroundColor: '#2196F3', color: '#ffffff' }}
  //             shape="circle"
  //           />
  //           <Tag
  //             value={product.workStatus}
  //             severity={getSeverityWithIcon(product.workStatus)}
  //           />
  //           <Tag value={product.asset} />
  //           <Tag value={product.statusMsg} />

  //           <Tag value={product.currentActivity} />
  //         </div>
  //         <div className="product-progress">
  //           <p>Actual</p>

  //           <ProgressBar
  //             value={product.progress}
  //             displayValueTemplate={() => `${product.progress}%`}
  //           />
  //           <p>Plan</p>

  //           <ProgressBar
  //             value={product.plannedProgress}
  //             className="p-mt-2"
  //             displayValueTemplate={() => `${product.plannedProgress}%`}
  //           />
  //         </div>
  //       </div>
  //     </div>
  //   );
  // };

  const listItem = (product, index) => {
    const avatarLabel = getAvatarLabel(product.currentPerformer);
    const tooltipText = getTooltipText(product.currentPerformer);

    return (
      <div
        className="p-col-12"
        key={index}
        style={{ padding: "1em", boxSizing: "border-box" }}
      >
        <div
          className="product-list-item"
          style={{
            border: "1px solid #ccc",
            borderRadius: "8px",
            padding: "1em",
            backgroundColor: "#f9f9f9",
            marginBottom: "1em",
          }}
        >
          <div className="product-details" style={{ marginBottom: "1em" }}>
            <Tooltip target=".tag" position="right" />
            <Tag
              value={product.jobName}
              severity={getSeverity(product.priority)}
              style={{ marginBottom: "0.5em" }}
              className="tag" // Add a class name to target the Tag component
              tooltip={product.jobName}
              data-pr-tooltip={product.jobId}
            />
            <Avatar
              label={avatarLabel}
              style={{
                backgroundColor: "#2196F3",
                color: "#ffffff",
                marginBottom: "0.5em",
              }}
              shape="circle"
              className="avatar"
              data-pr-tooltip={tooltipText}
            />
            <Tooltip target=".avatar" />
            <Tag
              value={product.workStatus === " " ? "NA" : product.workStatus}
              severity={getSeverityWithIcon(product.workStatus)}
              style={{ marginBottom: "0.5em" }}
            />
          </div>
          <Tag value={product.asset} style={{ marginBottom: "0.5em" }} />
          <Tag value={product.statusMsg} style={{ marginBottom: "0.5em" }} />
          <Tag
            value={
              product.currentActivity === " " ? "NA" : product.currentActivity
            }
            style={{ marginBottom: "0.5em" }}
          />
          <div className="product-progress">
            <p style={{ margin: "0 0 0.5em 0" }}>Actual</p>
            <ProgressBar
              value={product.progress}
              displayValueTemplate={() => `${product.progress}%`}
              style={{ height: "20px", marginBottom: "0.5em" }}
            />
            <p style={{ margin: "0 0 0.5em 0" }}>Plan</p>
            <ProgressBar
              value={product.plannedProgress}
              className="p-mt-2"
              displayValueTemplate={() => `${product.plannedProgress}%`}
              style={{ height: "20px" }}
            />
          </div>
        </div>
      </div>
    );
  };
  const gridItem = (product) => {
    const avatarLabel = getAvatarLabel(product.currentPerformer);
    const tooltipText = getTooltipText(product.currentPerformer);

    return (
      // <Grid container>
      //   <Grid xs={6}>p</Grid>
      //   <Grid xs={6}>q</Grid>
      // </Grid>
      <div
        key={product.jobId}
        style={{ padding: "1em", boxSizing: "border-box", width: "50%" }}
      >
        <div
          className="product-grid-item"
          style={{
            border: "1px solid #ccc",
            borderRadius: "8px",
            padding: "1em",
            backgroundColor: "#f9f9f9",
          }}
        >
          <div className="product-details" style={{ marginBottom: "1em" }}>
            <Tooltip target=".tag" position="right" />
            <Tag
              value={product.jobName}
              severity={getSeverity(product.priority)}
              style={{ marginBottom: "0.5em" }}
              className="tag" // Add a class name to target the Tag component
              tooltip={product.jobName}
              data-pr-tooltip={product.jobId}
            />
            <Avatar
              label={avatarLabel}
              style={{
                backgroundColor: "#2196F3",
                color: "#ffffff",
                marginBottom: "0.5em",
              }}
              shape="circle"
              data-pr-tooltip={tooltipText}
            />
            <Tooltip target=".p-avatar" />
            <Tag
              value={product.workStatus === " " ? "NA" : product.workStatus}
              severity={getSeverityWithIcon(product.workStatus)}
              style={{ marginBottom: "0.5em" }}
            />
            <br></br>
            <Tag value={product.asset} style={{ marginBottom: "0.5em" }} />
            <Tag value={product.statusMsg} style={{ marginBottom: "0.5em" }} />
            <Tag
              value={
                product.currentActivity === " " ? "NA" : product.currentActivity
              }
              style={{ marginBottom: "0.5em" }}
            />
          </div>
          <div className="product-progress">
            <p style={{ margin: "0 0 0.5em 0" }}>Actual</p>
            <ProgressBar
              value={product.progress}
              displayValueTemplate={() => `${product.progress}%`}
              style={{ height: "20px", marginBottom: "0.5em" }} // Set the width to 80%
            />
            <p style={{ margin: "0 0 0.5em 0" }}>Plan</p>
            <ProgressBar
              value={product.plannedProgress}
              className="p-mt-2"
              displayValueTemplate={() => `${product.plannedProgress}%`}
              style={{ height: "20px" }}
            />
          </div>
        </div>
      </div>
    );
  };

  const itemTemplate = (product) => {
    if (!product) {
      return;
    }

    //return layout === "list" ? listItem(product) : gridItem(product);

    if (layout === "list") return listItem(product);
    else if (layout === "grid") return gridItem(product);
  };

  return (
    <div className="card">
      <Panel header={header === " " ? "Self Assigned Job" : header} toggleable>
        <DataView
          style={{ border: "1px solid #ccc", padding: "10px" }}
          value={products}
          layout={layout}
          itemTemplate={itemTemplate}
          header={
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span style={{ fontSize: "16px", fontWeight: "bold" }}></span>

              <DataViewLayoutOptions
                layout={layout}
                onChange={(e) => setLayout(e.value)}
              />
            </div>
          }
        />
      </Panel>
    </div>
  );
}
