import { Dialog } from "primereact/dialog";
import { Column } from "primereact/column";
import { Tag } from "primereact/tag";
import { DataTable } from "primereact/datatable";
import { useEffect, useState } from "react";
import { Accordion, AccordionTab } from "primereact/accordion";
import { Card } from "primereact/card";
import Paper from "@mui/material/Paper";
import ActiveStatus from "../components/shared/tag/ActiveStatus";
import MyButton from "../components/shared/button/MyButton";
import LogButtonDashboard from "../components/shared/tag/LogButtonDashboard";
import { Button } from "primereact/button";
import { toast } from "react-toastify";
import { Grid, Typography } from "@mui/material";

export default function LogButton(props) {
  // let [transDialogVisible, setTransDialogVisible] = useState(false);

  let [transactions, setTransactions] = useState(props.trData);

  const [expandedRows, setExpandedRows] = useState(null);

  const onRowExpand = (event) => {
    toast.current.show({
      severity: "info",
      summary: "Product Expanded",
      detail: event.data.name,
      life: 3000,
    });
  };

  const onRowCollapse = (event) => {
    toast.current.show({
      severity: "success",
      summary: "Product Collapsed",
      detail: event.data.name,
      life: 3000,
    });
  };

  const rowExpansionTemplate = (rowData) => {
    const oldData = JSON.parse(rowData.olddata);
    const newData = JSON.parse(rowData.newdata);

    return (
      <div>
        <Grid container sx={{ border: "1px solid #eeeeee" }}>
          <Grid
            container
            sx={{
              justifyContent: "center",
              padding: "0.7rem 1rem",
              borderBottom: "1px solid #eeeeee",
            }}
            item
            xs={12}
          >
            <Typography sx={{ fontWeight: "700" }}>OLD DATA</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>User ID</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>{oldData.userId}</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>User Name</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>{oldData.userName}</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>Phone</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography> {oldData.phone}</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>Group</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <>
              {" "}
              {oldData.group
                ? oldData.group.map((gr) => <Tag rounded value={gr}></Tag>)
                : ""}
            </>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>Department</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            {oldData.department}
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>WorkFlow Home Page</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            {oldData.workFlowHomePage}
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>G360 Admin</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <LogButtonDashboard
              text={oldData.g360Admin === true ? "Yes" : "No"}
              adminStatus={oldData.g360Admin}
            ></LogButtonDashboard>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>Active</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <LogButtonDashboard
              text={oldData.active === true ? "Yes" : "No"}
              adminStatus={oldData.active}
            ></LogButtonDashboard>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>Modified On</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            {oldData.modifiedOn}
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>Modified By</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            {oldData.modifiedBy}
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>Password Required For First Login</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <LogButtonDashboard
              text={oldData.firstLoginRequired === true ? "Yes" : "No"}
              adminStatus={oldData.firstLoginRequired}
            ></LogButtonDashboard>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>Password Duration</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            {oldData.passwordExpiryDuration}
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>Alloted pages</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            {oldData.allotedPages
              ? oldData.allotedPages.map((page) => (
                  <Tag
                    rounded
                    severity="success"
                    style={{ marginRight: "0.5rem" }}
                    value={page}
                  ></Tag>
                ))
              : ""}
          </Grid>
        </Grid>

        <br />
        <Grid sx={{ border: "1px solid #f5f5f5" }} container>
          <Grid
            item
            xs={12}
            container
            sx={{
              justifyContent: "center",
              padding: "0.7rem 1rem",
              borderBottom: "1px solid #eeeeee",
            }}
          >
            <Typography sx={{ fontWeight: "bold" }}>NEW DATA</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>User ID</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>{newData.userId}</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>User Name</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>{newData.userName}</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>Phone</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography> {newData.phone}</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>Group</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <>
              {" "}
              {newData.group
                ? newData.group.map((gr) => <Tag rounded value={gr}></Tag>)
                : ""}
            </>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>Department</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            {newData.department}
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>WorkFlow Home Page</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            {newData.workFlowHomePage}
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>G360 Admin</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <LogButtonDashboard
              text={newData.g360Admin === true ? "Yes" : "No"}
              adminStatus={newData.g360Admin}
            ></LogButtonDashboard>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>Active</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <LogButtonDashboard
              text={newData.active === true ? "Yes" : "No"}
              adminStatus={newData.active}
            ></LogButtonDashboard>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>Modified On</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            {newData.modifiedOn}
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>Modified By</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            {newData.modifiedBy}
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>Password Required For First Login</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <LogButtonDashboard
              text={newData.firstLoginRequired === true ? "Yes" : "No"}
              adminStatus={newData.firstLoginRequired}
            ></LogButtonDashboard>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>Password Duration</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            {newData.passwordExpiryDuration}
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>Alloted pages</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            {newData.allotedPages
              ? newData.allotedPages.map((page) => (
                  <Tag
                    rounded
                    severity="success"
                    style={{ marginRight: "0.5rem" }}
                    value={page}
                  ></Tag>
                ))
              : ""}
          </Grid>
        </Grid>
      </div>
    );
  };

  transactions = props.trData;

  let dialogStyle = {
    width: "80%",
    height: 600,
  };

  const informationStyle = {
    backgroundColor: "white",
    color: "black",
    border: "1px solid grey",
    padding: "0.5rem",
  };

  const renderInformationBox = (rowData) => {
    return <Paper style={{ padding: "0.8rem" }}>{rowData.data}</Paper>;
  };

  const dataStyle = {
    width: 1010,
    fontSize: 18,
    textAlign: "center",
    backgroundColor: "#cfc3b3",
  };

  const colStyle = {
    border: "1px solid grey",
  };

  const listRenderer = (rowData) => {
    const value = rowData.value;

    if (Array.isArray(value)) {
      return (
        <div>
          {value.map((ele) => {
            console.log(ele);

            return <h3>{ele}</h3>;
          })}
        </div>
      );
    } else if (typeof value === "boolean") {
      return <ActiveStatus status={value}></ActiveStatus>;
    } else return <h3>{value}</h3>;
  };

  const renderOldAndNewData = (rowData) => {
    const oldData = JSON.parse(rowData.olddata);

    const newData = JSON.parse(rowData.newdata);

    // const keyValueArrayForOld = Object.entries(oldData).map(([key, value]) => ({ key, value }));

    // const keyValueArrayForNew = Object.entries(newData).map(([key, value]) => ({ key, value }));

    console.log("tes", oldData);

    console.log(Object.keys(oldData));

    // console.log(keyValueArray);

    return (
      <div>
        {/* <Accordion style={{ fontSize: 18 }}>
          <AccordionTab style={{ background: "red" }}>
            <h2 style={{ textAlign: "center", width: 900 }}>OLD DATA</h2>
            <div class="grid">
              <div class="col-12">
                <div class="text-center p-3 border-round-sm bg-primary font-bold">
                  <h3>user ID</h3>
                </div>
              </div>
              <div class="col-6">
                <div class="text-center p-3 border-round-sm bg-primary font-bold ">
                  {oldData.userId}
                </div>
              </div>
            </div>

            <div class="grid">
              <div class="col">
                <div class="text-center p-3 border-round-sm bg-primary font-bold">
                  <h3>user name</h3>
                </div>
              </div>
              <div class="col">
                <div class="text-center p-3 border-round-sm bg-primary font-bold ">
                  {oldData.userName}
                </div>
              </div>
            </div>

            <div class="grid">
              <div class="col">
                <div class="text-center p-3 border-round-sm bg-primary font-bold">
                  <h3>phone</h3>
                </div>
              </div>
              <div class="col">
                <div class="text-center p-3 border-round-sm bg-primary font-bold ">
                  {oldData.phone}
                </div>
              </div>
            </div>

            <div class="grid">
              <div class="col">
                <div class="text-center p-3 border-round-sm bg-primary font-bold">
                  <h3>group</h3>
                </div>
              </div>

              <div class="col">
                <div class="text-center p-3 border-round-sm bg-primary font-bold ">
                  {oldData.group
                    ? oldData.group.map((gr) => <Tag value={gr}></Tag>)
                    : ""}
                </div>
              </div>
            </div>

            <div class="grid">
              <div class="col">
                <div class="text-center p-3 border-round-sm bg-primary font-bold">
                  <h3>department</h3>
                </div>
              </div>

              <div class="col">
                <div class="text-center p-3 border-round-sm bg-primary font-bold ">
                  {oldData.department}
                </div>
              </div>
            </div>

            <div class="grid">
              <div class="col">
                <div class="text-center p-3 border-round-sm bg-primary font-bold">
                  <h3>WorkFlow Home Page</h3>
                </div>
              </div>

              <div class="col">
                <div class="text-center p-3 border-round-sm bg-primary font-bold ">
                  {oldData.workFlowHomePage}
                </div>
              </div>
            </div>

            <div class="grid">
              <div class="col">
                <div class="text-center p-3 border-round-sm bg-primary font-bold">
                  <h3>G360 Admin</h3>
                </div>
              </div>

              <div class="col">
                <div class="text-center p-3 border-round-sm bg-primary font-bold ">
                  <LogButtonDashboard
                    text={oldData.g360Admin === true ? "yes" : "no"}
                    adminStatus={oldData.g360Admin}
                  ></LogButtonDashboard>
                </div>
              </div>
            </div>

            <div class="grid">
              <div class="col">
                <div class="text-center p-3 border-round-sm bg-primary font-bold">
                  <h3>Active</h3>
                </div>
              </div>

              <div class="col">
                <div class="text-center p-3 border-round-sm bg-primary font-bold ">
                  <LogButtonDashboard
                    text={oldData.active === true ? "yes" : "no"}
                    adminStatus={oldData.active}
                  ></LogButtonDashboard>
                </div>
              </div>
            </div>

            <div class="grid">
              <div class="col">
                <div class="text-center p-3 border-round-sm bg-primary font-bold">
                  <h3>Modified on</h3>
                </div>
              </div>

              <div class="col">
                <div class="text-center p-3 border-round-sm bg-primary font-bold ">
                  {oldData.modifiedOn}
                </div>
              </div>
            </div>

            <div class="grid">
              <div class="col">
                <div class="text-center p-3 border-round-sm bg-primary font-bold">
                  <h3>Modified by</h3>
                </div>
              </div>

              <div class="col">
                <div class="text-center p-3 border-round-sm bg-primary font-bold ">
                  {oldData.modifiedBy}
                </div>
              </div>
            </div>

            <div class="grid">
              <div class="col-6">
                <div class="text-center p-3 border-round-sm bg-primary font-bold">
                  <h3>Password required for first login</h3>
                </div>
              </div>

              <div class="col-6">
                <div class="text-center p-3 border-round-sm bg-primary font-bold ">
                  <LogButtonDashboard
                    text={oldData.firstLoginRequired === true ? "yes" : "no"}
                    adminStatus={oldData.firstLoginRequired}
                  ></LogButtonDashboard>
                </div>
              </div>
            </div>

            <div class="grid">
              <div class="col-6">
                <div class="text-center p-3 border-round-sm bg-primary font-bold">
                  <h3>Password duration</h3>
                </div>
              </div>

              <div class="col-6">
                <div class="text-center p-3 border-round-sm bg-primary font-bold ">
                  {oldData.passwordExpiryDuration}
                </div>
              </div>
            </div>

            <div class="grid">
              <div class="col-6">
                <div class="text-center p-3 border-round-sm bg-primary font-bold">
                  <h3>Alloted pages</h3>
                </div>
              </div>

              <div class="col-6">
                <div class="text-center p-3 border-round-sm bg-primary font-bold ">
                  {oldData.allotedPages
                    ? oldData.allotedPages.map((page) => (
                        <Tag value={page}></Tag>
                      ))
                    : ""}
                </div>
              </div>
            </div>

            <br></br>

            <h2 style={{ textAlign: "center" }}>NEW DATA</h2>

            <div class="grid">
              <div class="col-6">
                <div class="text-center p-3 border-round-sm bg-primary font-bold">
                  <h3>user ID</h3>
                </div>
              </div>
              <div class="col-6">
                <div class="text-center p-3 border-round-sm bg-primary font-bold ">
                  {newData.userId}
                </div>
              </div>
            </div>

            <div class="grid">
              <div class="col">
                <div class="text-center p-3 border-round-sm bg-primary font-bold">
                  <h3>user name</h3>
                </div>
              </div>
              <div class="col">
                <div class="text-center p-3 border-round-sm bg-primary font-bold ">
                  {newData.userName}
                </div>
              </div>
            </div>

            <div class="grid">
              <div class="col">
                <div class="text-center p-3 border-round-sm bg-primary font-bold">
                  <h3>phone</h3>
                </div>
              </div>
              <div class="col">
                <div class="text-center p-3 border-round-sm bg-primary font-bold ">
                  {newData.phone}
                </div>
              </div>
            </div>

            <div class="grid">
              <div class="col">
                <div class="text-center p-3 border-round-sm bg-primary font-bold">
                  <h3>group</h3>
                </div>
              </div>

              <div class="col">
                <div class="text-center p-3 border-round-sm bg-primary font-bold ">
                  {newData.group
                    ? newData.group.map((gr) => <Tag value={gr}></Tag>)
                    : ""}
                </div>
              </div>
            </div>

            <div class="grid">
              <div class="col">
                <div class="text-center p-3 border-round-sm bg-primary font-bold">
                  <h3>department</h3>
                </div>
              </div>

              <div class="col">
                <div class="text-center p-3 border-round-sm bg-primary font-bold ">
                  {newData.department}
                </div>
              </div>
            </div>

            <div class="grid">
              <div class="col">
                <div class="text-center p-3 border-round-sm bg-primary font-bold">
                  <h3>WorkFlow Home Page</h3>
                </div>
              </div>

              <div class="col">
                <div class="text-center p-3 border-round-sm bg-primary font-bold ">
                  {newData.workFlowHomePage}
                </div>
              </div>
            </div>

            <div class="grid">
              <div class="col">
                <div class="text-center p-3 border-round-sm bg-primary font-bold">
                  <h3>G360 Admin</h3>
                </div>
              </div>

              <div class="col">
                <div class="text-center p-3 border-round-sm bg-primary font-bold ">
                  <LogButtonDashboard
                    text={newData.g360Admin === true ? "yes" : "no"}
                    adminStatus={newData.g360Admin}
                  ></LogButtonDashboard>
                </div>
              </div>
            </div>

            <div class="grid">
              <div class="col">
                <div class="text-center p-3 border-round-sm bg-primary font-bold">
                  <h3>Active</h3>
                </div>
              </div>

              <div class="col">
                <div class="text-center p-3 border-round-sm bg-primary font-bold ">
                  <LogButtonDashboard
                    text={newData.active === true ? "yes" : "no"}
                    adminStatus={newData.active}
                  ></LogButtonDashboard>
                </div>
              </div>
            </div>

            <div class="grid">
              <div class="col">
                <div class="text-center p-3 border-round-sm bg-primary font-bold">
                  <h3>Modified on</h3>
                </div>
              </div>

              <div class="col">
                <div class="text-center p-3 border-round-sm bg-primary font-bold ">
                  {newData.modifiedOn}
                </div>
              </div>
            </div>

            <div class="grid">
              <div class="col">
                <div class="text-center p-3 border-round-sm bg-primary font-bold">
                  <h3>Modified by</h3>
                </div>
              </div>

              <div class="col">
                <div class="text-center p-3 border-round-sm bg-primary font-bold ">
                  {newData.modifiedBy}
                </div>
              </div>
            </div>

            <div class="grid">
              <div class="col-6">
                <div class="text-center p-3 border-round-sm bg-primary font-bold">
                  <h3>Password required for first login</h3>
                </div>
              </div>

              <div class="col-6">
                <div class="text-center p-3 border-round-sm bg-primary font-bold ">
                  <LogButtonDashboard
                    text={newData.firstLoginRequired === true ? "yes" : "no"}
                    adminStatus={newData.firstLoginRequired === true}
                  ></LogButtonDashboard>
                </div>
              </div>
            </div>

            <div class="grid">
              <div class="col-6">
                <div class="text-center p-3 border-round-sm bg-primary font-bold">
                  <h3>Password duration</h3>
                </div>
              </div>

              <div class="col-6">
                <div class="text-center p-3 border-round-sm bg-primary font-bold ">
                  {newData.passwordExpiryDuration}
                </div>
              </div>
            </div>

            <div class="grid">
              <div class="col-6">
                <div class="text-center p-3 border-round-sm bg-primary font-bold">
                  <h3>Alloted pages</h3>
                </div>
              </div>

              <div class="col-6">
                <div class="text-center p-3 border-round-sm bg-primary font-bold ">
                  {newData.allotedPages
                    ? newData.allotedPages.map((page) => (
                        <Tag value={page}></Tag>
                      ))
                    : ""}
                </div>
              </div>
            </div>
          </AccordionTab>
        </Accordion> */}
      </div>
    );
  };

  return (
    <>
      {/* <Tag onClick={props.onClickHandler}>
        <i
          className="pi pi-file"
          style={{ fontSize: "2.5rem", margin: 10, border: "white" }}
        ></i>
      </Tag> */}
      <Button
        onClick={props.onClickHandler}
        rounded
        severity="warning"
        icon="pi pi-file"
        //size="small"
        style={{ width: "35px", height: "35px" }}
      />

      <Dialog
        style={dialogStyle}
        header={
          <>
            <Typography sx={{ fontSize: "1rem", fontWeight: "bold" }}>
              Logs
            </Typography>
          </>
        }
        visible={props.visible}
        onHide={props.onHideHandler}
      >
        <>
          <Grid container sx={{ background: "red" }}>
            <Grid item xs={12}>
              <DataTable
                style={{ fontSize: "0.8rem" }}
                key="transaction_id"
                header={transactions.id}
                value={transactions}
                expandedRows={expandedRows}
                onRowToggle={(e) => setExpandedRows(e.data)}
                rowExpansionTemplate={rowExpansionTemplate}
              >
                {/* <Column field="" header="" body={renderOldAndNewData}></Column> */}

                <Column
                  expander={renderOldAndNewData}
                  style={{ width: "5rem" }}
                />
                {/* <Column field="id" header="Email"></Column> */}
                <Column field="transaction_id" header="Transaction ID"></Column>
                <Column field="timestamp" header="Time" sortable></Column>
                <Column
                  field="modified_by"
                  header="Modified By"
                  sortable
                ></Column>
                <Column
                  field="data"
                  header="Information"
                  body={renderInformationBox}
                ></Column>
              </DataTable>
            </Grid>
          </Grid>
        </>
      </Dialog>
    </>
  );
}
