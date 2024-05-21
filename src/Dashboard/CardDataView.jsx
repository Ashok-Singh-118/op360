import React, { useState } from "react";
import { DataView, DataViewLayoutOptions } from "primereact/dataview";
import { Tag } from "primereact/tag";
import Chip from "@mui/material/Chip";
import { Rating } from "primereact/rating";
import { Button } from "primereact/button";
import { ProgressBar } from "primereact/progressbar";
import { Avatar } from "primereact/avatar";
import { Panel } from "primereact/panel";
import { Tooltip } from "primereact/tooltip";
import { Grid } from "@mui/material";
import "primeicons/primeicons.css";
import { PrimeReactProvider } from "primereact/api";
import "primeflex/primeflex.css";
import "primereact/resources/primereact.css";
import "primereact/resources/themes/lara-light-indigo/theme.css";

export default function CardDataView({ products, header }) {
  const [layout, setLayout] = useState("grid");

  const getSeverity = (priority) => {
    switch (priority) {
      case "Critical":
        return "danger";
      case "Normal":
        return "success";
      default:
        return "warning";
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
        className="col-12"
        key={index}
        style={{
          padding: "0.5rem 0.5rem 0rem 0.5rem",
          boxSizing: "border-box",
        }}
      >
        <div
          className="product-list-item"
          style={{
            border: "1px solid #ccc",
            borderRadius: "8px",
            padding: "1em",
            backgroundColor: "#f9f9f9",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <div className="product-details">
              <Tooltip target=".tag" position="right" />
              <Tag
                icon="pi pi-check"
                value={
                  <div>
                    {product.jobName} ({product.jobId})
                  </div>
                }
                severity={getSeverity(product.priority)}
                style={{ marginBottom: "0.7em" }}
                className="tag" // Add a class name to target the Tag component
                data-pr-tooltip={product.jobId}
              />
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  columnGap: "0.7rem",
                  marginBottom: "0.5rem",
                }}
              >
                <Chip label={product.asset} />
                <Tag
                  rounded
                  value={product.priority === " " ? "NA" : product.priority}
                  severity={getSeverityWithIcon(product.priority)}
                />
              </div>
            </div>
            <div style={{ display: "grid" }}>
              <Tag
                rounded
                value={product.workStatus === " " ? "NA" : product.workStatus}
                severity={getSeverityWithIcon(product.workStatus)}
                style={{ marginBottom: "0.5em" }}
              />
              <Chip label={product.statusMsg} />
            </div>
          </div>
          <div className="product-progress">
            <p style={{ margin: "0 0 0.5em 0" }}>Actual</p>
            <ProgressBar
              value={product.progress}
              displayValueTemplate={() => `${product.progress}%`}
              style={{ height: "12px", marginBottom: "0.5em" }}
            />
            <p style={{ margin: "0 0 0.5em 0" }}>Plan</p>
            <ProgressBar
              value={product.plannedProgress}
              className="p-mt-2"
              color="#64b5f6"
              displayValueTemplate={() => `${product.plannedProgress}%`}
              style={{ height: "12px" }}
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
        className="col-6 p-1"
        key={product.jobId}
        // style={{ padding: "1em", boxSizing: "border-box", width: "50%" }}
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
          <div className="product-details">
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <div style={{ display: "grid", justifyItems: "start" }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    marginBottom: "0.5rem",
                  }}
                >
                  <Avatar
                    label={avatarLabel}
                    style={{
                      backgroundColor: "#2196F3",
                      color: "#ffffff",
                      marginRight: "0.7rem",
                    }}
                    shape="circle"
                    data-pr-tooltip={tooltipText}
                  />

                  <Tooltip target=".tag" position="right" />
                  <Tag
                    rounded
                    value={product.jobName}
                    icon="pi pi-check"
                    severity={getSeverity(product.priority)}
                    className="tag" // Add a class name to target the Tag component
                    tooltip={product.jobName}
                    data-pr-tooltip={product.jobId}
                  />
                </div>
                <Chip label={product.asset} style={{ marginBottom: "0.5em" }} />
                <Tag
                  value={
                    product.currentActivity === " "
                      ? "NA"
                      : product.currentActivity
                  }
                  style={{ marginBottom: "0.5em" }}
                />
              </div>
              <div
                style={{
                  display: "grid",
                  alignContent: "center",
                  marginBottom: "1.52rem",
                }}
              >
                <Tooltip target=".p-avatar" />
                <Tag
                  value={product.workStatus === " " ? "NA" : product.workStatus}
                  severity={getSeverityWithIcon(product.workStatus)}
                  style={{ marginBottom: "0.5em" }}
                />

                <Chip
                  label={product.statusMsg}
                  style={{ marginBottom: "0.5em" }}
                />
              </div>
            </div>
          </div>
          <div className="product-progress">
            <p style={{ margin: "0 0 0.5em 0" }}>Actual</p>
            <ProgressBar
              value={product.progress}
              displayValueTemplate={() => `${product.progress}%`}
              style={{ height: "12px", marginBottom: "0.5em" }} // Set the width to 80%
            />
            <p style={{ margin: "0 0 0.5em 0" }}>Plan</p>
            <ProgressBar
              value={product.plannedProgress}
              className="p-mt-2"
              color="#64b5f6"
              displayValueTemplate={() => `${product.plannedProgress}%`}
              style={{ height: "12px" }}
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
      <Panel
        style={{ padding: "0" }}
        className="col-12 panelContant"
        header={<div>{header === " " ? "Self Assigned Job" : header}</div>}
        toggleable
      >
        <DataView
          style={{
            borderLeft: "1px solid #ccc",
            borderRight: "1px solid #ccc",
            padding: "0",
          }}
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
