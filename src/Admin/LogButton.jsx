import { Dialog } from "primereact/dialog";
import { Column } from "primereact/column";
import { Tag } from "primereact/tag";
import { DataTable } from "primereact/datatable";
import { useEffect, useState } from "react";
import { Accordion, AccordionTab } from "primereact/accordion";
import { Card } from "primereact/card";
import ActiveStatus from "../components/shared/tag/ActiveStatus";
import MyButton from "../components/shared/button/MyButton";
import AdminButton from "../components/shared/tag/AdminButton";
import { Button } from "primereact/button";

export default function LogButton(props) {
  // let [transDialogVisible, setTransDialogVisible] = useState(false);

  let [transactions, setTransactions] = useState(props.trData);

  transactions = props.trData;

  let dialogStyle = {
    position: "relative",
    right: 20,
    backgroundColor: "white",
    width: 1100,
    height: 600,
    color: "black",
    padding: 20,
    // bottom: 200,
    fontSize: 17,
    border: "1px solid grey",
  };

  const informationStyle = {
    backgroundColor: "white",
    color: "black",
    border: "1px solid grey",
  };

  const renderInformationBox = (rowData) => {
    return (
      <Card style={informationStyle}>
        <p>{rowData.data}</p>
      </Card>
    );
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

    console.log(oldData);

    console.log(Object.keys(oldData));

    // console.log(keyValueArray);

    return (
      <div>
        <Accordion style={{ fontSize: 18 }}>
          <AccordionTab>
            <h2 style={{ textAlign: "center", width: 900 }}>OLD DATA</h2>

            {/* ==========================USE GRID HERE IN PLACE OF DATATABLE====================================== */}

            {/* <DataTable value={keyValueArrayForOld} style={dataStyle}>

                        <Column style={{ border: '2px solid black', padding: 10, fontSize : 18, textAlign : 'center' }} field='key' header='Field'></Column>

                        <Column style={{ border: '2px solid black', padding: 10 }} field='value' header='Value' body={listRenderer}></Column>

                    </DataTable> */}

            <div class="grid">
              <div class="col-6">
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
                  <AdminButton
                    text={oldData.g360Admin === true ? "yes" : "no"}
                    adminStatus={oldData.g360Admin}
                  ></AdminButton>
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
                  <AdminButton
                    text={oldData.active === true ? "yes" : "no"}
                    adminStatus={oldData.active}
                  ></AdminButton>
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
                  <AdminButton
                    text={oldData.firstLoginRequired === true ? "yes" : "no"}
                    adminStatus={oldData.firstLoginRequired}
                  ></AdminButton>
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
                  <AdminButton
                    text={newData.g360Admin === true ? "yes" : "no"}
                    adminStatus={newData.g360Admin}
                  ></AdminButton>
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
                  <AdminButton
                    text={newData.active === true ? "yes" : "no"}
                    adminStatus={newData.active}
                  ></AdminButton>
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
                  <AdminButton
                    text={newData.firstLoginRequired === true ? "yes" : "no"}
                    adminStatus={newData.firstLoginRequired === true}
                  ></AdminButton>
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
        </Accordion>
      </div>
    );
  };

  return (
    <div>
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
        header="LOGS"
        visible={props.visible}
        onHide={props.onHideHandler}
      >
        <p className="m-0">
          <h1>Logs</h1>

          <DataTable
            key="transaction_id"
            value={transactions}
            tableStyle={{ minWidth: "50rem", fontSize: 18 }}
          >
            <Column field="" header="" body={renderOldAndNewData}></Column>
            {/* <Column style={dataStyle} field="" header="NewData" body={renderNewData}></Column> */}
            <Column field="id" header="email"></Column>
            <Column field="transaction_id" header="Transaction ID"></Column>
            <Column field="timestamp" header="Time"></Column>
            <Column field="modified_by" header="Modified By"></Column>
            <Column
              field="data"
              header="Information"
              body={renderInformationBox}
            ></Column>
          </DataTable>
        </p>
      </Dialog>
    </div>
  );
}
