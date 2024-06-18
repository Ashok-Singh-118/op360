import React, { useEffect, useState } from "react";
import { Dropdown } from "primereact/dropdown";
import { Checkbox } from "primereact/checkbox";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { Avatar } from "primereact/avatar";
import { Tooltip } from "primereact/tooltip";
import { InputText } from "primereact/inputtext";
import {
  Alert,
  Box,
  Chip,
  Container,
  Divider,
  Slide,
  Snackbar,
  Typography,
} from "@mui/material";
import {
  getActiveFormInfoApi,
  getEditableFormInfoApi,
  getUserWiseReportApi,
  getUserWiseReportInfoApi,
  getUsersApi,
  saveLogbookConfigApi,
} from "./LogbookReportsApi";
import { extendTokenExpiration } from "../helper/AuthService";
import { ProgressBar } from "primereact/progressbar";

export default function ReportConfigurator() {
  // const creator = "info@greenwave.co.in";
  const creator = sessionStorage.getItem("username");
  const [selectedCity, setSelectedCity] = useState(null);
  const [selectedCells, setSelectedCells] = useState([]);
  const [form, setForm] = useState();
  const [cellData, setCellData] = useState([]);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState(null);
  const [User, setuser] = useState([]);
  const [availableReport, setAvailableReport] = useState([]);
  const [showReportConfig, setShowReportConfig] = useState(false);
  const [showReportConfigWithData, setShowReportConfigWithData] =
    useState(false);
  const [editedReportAliasIds, setEditedReportAliasIds] = useState({});
  const [reportName, setReportName] = useState("");
  const [
    selectedAvailableReportSharedUser,
    setSelectedAvailableReportSharedUser,
  ] = useState([]);
  const [selectedAvailableReportInfo, setSelectedAvailableReportInfo] =
    useState([]);
  const [reportConfig, setReportConfig] = useState({
    formId: 0,
    reportName: "",
    formName: "",
    versionNumber: 0,
    creator: "",
    sharedUser: "",
    cellId: "",
    reportAliasId: "",
    formAliasId: "",
  });
  const [reportData, setReportData] = useState({
    cellId: "",
    reportAliasId: "",
    formAliasId: "",
    fieldType: "",
  });
  const [passwordErrorOpen, setPasswordErrorOpen] = useState(false);
  const [snackbarText, setSnackbarText] = useState("");
  const [snackbarSeverity, setsnackbarSeverity] = useState("");
  // Inside the ReportConfigurator component

  const handleClose = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setPasswordErrorOpen(false);
  };

  const handleClick = () => {
    setPasswordErrorOpen(true);
  };

  // const activeFormUrl = "http://localhost:8081/logbook/activeforminfo";

  // const usersDataUrl = "http://localhost:8081/logbook/users";

  // const userwisereport = "http://localhost:8081/logbook/userwisereport?userId=";

  // const userwisereportInfo =
  //   "http://localhost:8081/logbook/userwisereportinfo?reportName=";

  // const saveLogbookConfigUrl =
  //   "http://localhost:8081/logbook/insertreport?reportName=";

  useEffect(() => {
    extendTokenExpiration();
    const fetchData = async () => {
      // try {
      //   await fetch(activeFormUrl)
      //     .then((response) => response.json())
      //     .then((data) => {
      //       console.log("setForm : ", data.payload);
      //       setForm(data.payload);
      //     });
      // } catch (error) {
      //   console.log(error);
      // }
      const data = await getActiveFormInfoApi();
      setForm(data);
    };
    fetchData();
    fetchUser();
    fetchUserWiseReport();
  }, []);

  useEffect(() => {
    if (selectedAvailableReportSharedUser.length > 0) {
      setSelectedUsers(
        selectedAvailableReportSharedUser.map((user) => ({ userId: user }))
      );
    }
  }, [selectedAvailableReportSharedUser]);

  useEffect(() => {
    if (selectedCity) {
      const fetchCellData = async () => {
        // console.log(
        //   "http://localhost:8081/logbook/editableforminfo/versions?version=" +
        //     selectedCity.versionNumber +
        //     "&formName=" +
        //     selectedCity.formName
        // );
        // try {
        //   const response = await fetch(
        //     "http://localhost:8081/logbook/editableforminfo/versions?version=" +
        //       selectedCity.versionNumber +
        //       "&formName=" +
        //       selectedCity.formName
        //   );
        //   const data = await response.json();
        //   console.log("data.payload cell : ", data.payload);
        //   setCellData(data.payload);
        // } catch (error) {
        //   console.log(error);
        // }
        const data = await getEditableFormInfoApi(selectedCity);
        setCellData(data);
      };
      fetchCellData();
    }
  }, [selectedCity]);

  const saveLogbookConfig = async () => {
    if (reportConfig === null || reportConfig === "") {
      handleClick();
      setSnackbarText(`ReportConfig must be filled`);
      setsnackbarSeverity("error");
      return;
    }
    if (reportData === null || reportData === "") {
      handleClick();
      setSnackbarText(`ReportData must be filled`);
      setsnackbarSeverity("error");
      return;
    }
    console.log("selectedUsers : ", selectedUsers);
    const sharedUserListString = selectedUsers
      .map((user) => user.userId)
      .join(",");
    if (selectedUsers === null || selectedUsers === "") {
      handleClick();
      setSnackbarText(`selectedUsers must be filled`);
      setsnackbarSeverity("error");
      return;
    }
    console.log("sharedUserListString : ", sharedUserListString);
    setReportConfig({ ...reportConfig, sharedUser: sharedUserListString });
    console.log("reportConfig : ", reportConfig);
    console.log("reportData : : ==> ", reportData);
    //   await fetch(saveLogbookConfigUrl + `${reportName}`, {
    //     method: "POST",
    //     headers: {
    //       "Content-Type": "application/json",
    //     },
    //     body: JSON.stringify({
    //       reportConfig: reportConfig,
    //       reportData: reportData,
    //       creatorId: "info@greenwave.co.in",
    //       sharedUserLists: sharedUserListString,
    //     }),
    //   });
    // } catch (error) {
    //   console.log(error);
    // }
    const data = await saveLogbookConfigApi(
      reportName,
      reportConfig,
      reportData,
      // "info@greenwave.co.in",
      sessionStorage.getItem("username"),
      sharedUserListString
    );
    console.log("saveLogbookConfig : ", data);
  };

  const fetchUser = async () => {
    // try {
    //   await fetch(usersDataUrl)
    //     .then((response) => response.json())
    //     .then((data) => {
    //       console.log("fetchUser : ", data.payload);
    //       setuser(data.payload);
    //       // const userIdList = data.payload.map((user) => user.userId);
    //       // setuser(userIdList);
    //     });
    // } catch (error) {
    //   console.log(error);
    // }
    // };
    const data = await getUsersApi();
    console.log("fetchUser : ", data);
    setuser(data);
  };

  const fetchUserWiseReport = async () => {
    // try {
    //   await fetch(userwisereport + creator)
    //     .then((response) => response.json())
    //     .then((data) => {
    //       console.log("UserWiseReport : ", data.payload);
    //       setAvailableReport(data.payload);
    //     });
    // } catch (error) {
    //   console.log(error);
    // }
    const data = await getUserWiseReportApi(creator);
    console.log("fetchUserWiseReport : ", data);
    setAvailableReport(data);
  };

  const fetchUserWiseReportInfo = async (reportName) => {
    // try {
    //   await fetch(userwisereportInfo + reportName)
    //     .then((response) => response.json())
    //     .then((data) => {
    //       console.log("selectedAvailableReportInfo : ", data.payload);
    //       setSelectedAvailableReportInfo(data.payload);
    //       const sharedUsers = data.payload[0].sharedUser.split(",");
    //       console.log("sharedUsers : ", sharedUsers);
    //       setSelectedAvailableReportSharedUser(
    //         data.payload[0].sharedUser.split(",")
    //       );
    //       // Initialize the checked status of cells based on cellData
    //       const initialSelectedCells = data.payload.map((cell) => ({
    //         cellId: cell.cellId,
    //         reportAliasId: cell.reportAliasId,
    //         aliasId: cell.formAliasId,
    //       }));
    //       setReportName(reportName);
    //       console.log("initialSelectedCells : : ", initialSelectedCells);
    //       setSelectedCells(initialSelectedCells);
    //     });
    // } catch (error) {
    //   console.log(error);
    // }
    const data = await getUserWiseReportInfoApi(reportName);
    console.log("selectedAvailableReportInfo : ", data);
    setSelectedAvailableReportInfo(data);
    const sharedUsers = data[0].sharedUser.split(",");
    console.log("sharedUsers : ", sharedUsers);
    setSelectedAvailableReportSharedUser(data[0].sharedUser.split(","));
    // Initialize the checked status of cells based on cellData
    const initialSelectedCells = data.map((cell) => ({
      cellId: cell.cellId,
      reportAliasId: cell.reportAliasId,
      aliasId: cell.formAliasId,
    }));
    setReportName(reportName);
    console.log("initialSelectedCells : : ", initialSelectedCells);
    setSelectedCells(initialSelectedCells);
  };

  return (
    <>
      <Container maxWidth="lg" sx={{ padding: "0" }}>
        <Box sx={{ padding: "0", border: " 1px solid #e5e7eb" }}>
          {!showReportConfig && (
            <div style={{ border: " 1px solid #e5e7eb" }}>
              <DataTable
                value={availableReport}
                header={
                  <div style={{ padding: "0.5rem 0" }}>Available Reports</div>
                }
                dataKey="id"
                tableStyle={{ fontSize: "0.8rem" }}
                className="UserInfoTableStyle"
                emptyMessage={
                  <>
                    <ProgressBar
                      mode="indeterminate"
                      style={{ height: "6px" }}
                    ></ProgressBar>
                  </>
                }
              >
                <Column
                  field="reportName"
                  header="Report Name"
                  body={(rowData) => (
                    <Chip
                      color="info"
                      variant="outlined"
                      style={{ cursor: "pointer" }}
                      onClick={() => {
                        fetchUserWiseReportInfo(rowData.reportName);
                        setShowReportConfig(true);
                        setShowReportConfigWithData(true);
                        setSelectedCity({
                          formName: rowData.formName,
                          versionNumber: rowData.versionNumber,
                          formID: rowData.formID,
                        });
                        setReportConfig({
                          ...reportConfig,
                          formId: rowData.formID,
                          formName: rowData.formName,
                          versionNumber: rowData.versionNumber,
                          creator: creator,
                        });
                      }}
                      label={rowData.reportName}
                    />
                  )}
                />
                <Column field="formName" header="Form Name" />
                <Column field="versionNumber" header="Form Version" />
                <Column
                  field="sharedUser"
                  header="Shared User"
                  body={(rowData) => {
                    const names = rowData.sharedUser.split(",").map((email) => {
                      const nameParts = email.split("@")[0].trim().split(".");
                      // console.log("nameParts : ", nameParts);
                      const initials = nameParts
                        .map((part) => part.charAt(0).toUpperCase())
                        .join("");
                      return {
                        initials,
                        fullName: nameParts
                          .map(
                            (part) =>
                              part.charAt(0).toUpperCase() + part.slice(1)
                          )
                          .join(" "),
                      };
                    });
                    return (
                      <div
                        style={{ display: "flex", justifyContent: "center" }}
                      >
                        {names.map((name, index) => (
                          <div
                            style={{ display: "flex" }}
                            key={`${index}_div${name.fullName}`}
                          >
                            {/* <Tooltip
                          key={`${index}_tooltip${name.fullName}`}
                          target={`.${name.initials}`}
                          content={name.fullName}
                        /> */}

                            <Avatar
                              style={{
                                backgroundColor: "#66bb6a",
                                color: "#ffffff",
                                marginLeft: "0.3rem",
                              }}
                              key={`${index}_avatar${name.fullName}`}
                              label={name.initials}
                              className={name.initials}
                              shape="circle"
                            />
                          </div>
                        ))}
                      </div>
                    );
                  }}
                />
              </DataTable>
              <div style={{ position: "absolute", right: "5%", bottom: "5%" }}>
                <Button
                  icon="pi pi-plus"
                  rounded
                  severity="info"
                  aria-label="Add"
                  onClick={() => {
                    setShowReportConfig(true);
                  }}
                />
              </div>
            </div>
          )}
          {/* {showReportConfigWithData && showReportConfig && ( */}
          {showReportConfig && (
            <Container
              maxWidth="lg"
              sx={{ padding: "0 !important", background: "white" }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-evenly",
                  alignItems: "center",
                  flexDirection: "column",
                  padding: "1rem",
                }}
              >
                <Typography
                  sx={{ padding: "0.2rem 0.5rem", fontWeight: "600" }}
                >
                  Select Active Logbook
                </Typography>
                <Divider />
                {!showReportConfigWithData && (
                  <Dropdown
                    value={selectedCity}
                    onChange={(e) => {
                      setSelectedCells([]);
                      setSelectedCity(e.value);
                      console.log("creator : ", creator);
                      setReportConfig({
                        ...reportConfig,
                        formId: e.value.formID,
                        formName: e.value.formName,
                        versionNumber: e.value.versionNumber,
                        creator: creator,
                      });
                      // setReportData({
                      //   ...reportData,
                      // })
                      console.log("e.value : ", e.value);
                    }}
                    options={form}
                    optionLabel="formName"
                    placeholder="Select Active Logbook"
                  />
                )}

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-evenly",
                    alignItems: "center",
                    marginTop: "1rem",
                  }}
                >
                  {selectedCity && (
                    <>
                      <Chip
                        sx={{ marginRight: "0.7rem" }}
                        size="medium"
                        label={`Logbook Name: ${selectedCity.formName}`}
                      />

                      <Chip
                        label={`Logbook Version: ${selectedCity.versionNumber}`}
                      />
                    </>
                  )}
                </div>
              </div>

              <div>
                <div
                  style={{
                    display: "inline-block",
                    width: "100%",
                    background: "#f7f4f4",
                    border: "1px solid #eeeeee",
                  }}
                >
                  <Typography
                    sx={{ padding: "0.8rem 0.5rem", fontWeight: "600" }}
                  >
                    Select Columns
                  </Typography>
                </div>

                <div
                  class="grid-container"
                  style={{
                    display: "grid",
                    gridTemplateColumns: "auto auto",
                    padding: "0.8rem 1rem",
                  }}
                >
                  {cellData.map((cell, index) => (
                    <div key={index} style={{ paddingBottom: "10px" }}>
                      {showReportConfigWithData ? (
                        <Checkbox
                          inputId={cell.cellId}
                          // checked={selectedCells.includes(cell.cellId)}
                          checked={selectedCells.some(
                            (cel) => cel.cellId === cell.cellId
                          )}
                          // onChange={(e) => {
                          //   const checkedCells = [...selectedCells];
                          //   if (e.checked) {
                          //     checkedCells.push(cell.cellId);
                          //   } else {
                          //     const index = checkedCells.indexOf(cell.cellId);
                          //     if (index !== -1) {
                          //       checkedCells.splice(index, 1);
                          //     }
                          //   }
                          //   setSelectedCells(checkedCells);
                          //   console.log("selectedCells : ", selectedCells);
                          // }}
                        />
                      ) : (
                        <Checkbox
                          inputId={cell.cellId}
                          checked={selectedCells.includes(cell)}
                          onChange={(e) => {
                            const checkedCells = [...selectedCells];
                            if (e.checked) {
                              checkedCells.push(cell);
                            } else {
                              const index = checkedCells.indexOf(cell);
                              if (index !== -1) {
                                checkedCells.splice(index, 1);
                              }
                            }
                            setSelectedCells(checkedCells);
                            console.log("selectedCells : ", selectedCells);
                          }}
                        />
                      )}
                      <label htmlFor={cell.cellId}>
                        {cell.aliasId}, {cell.cellId}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div
                  style={{
                    display: "inline-block",
                    width: "100%",
                    background: "#f7f4f4",
                    border: "1px solid #eeeeee",
                  }}
                >
                  <Typography
                    sx={{ padding: "0.8rem 0.5rem", fontWeight: "600" }}
                  >
                    Selected Cells
                  </Typography>
                </div>

                <DataTable
                  value={selectedCells}
                  tableStyle={{ fontSize: "0.8rem" }}
                  className="UserInfoTableStyle"
                >
                  <Column field="cellId" header="CellId" />
                  <Column field="aliasId" header="Form AliasId" />
                  {showReportConfigWithData ? (
                    <Column field="reportAliasId" header="Report AliasId" />
                  ) : (
                    <Column
                      field="reportAliasId"
                      header="Report AliasId"
                      body={(rowData) => (
                        <InputText
                          type="text"
                          value={
                            editedReportAliasIds[rowData.cellId] ||
                            rowData.aliasId
                          }
                          onChange={(e) => {
                            setEditedReportAliasIds({
                              ...editedReportAliasIds,
                              [rowData.cellId]: e.target.value,
                            });
                            // setReportData({
                            //   ...reportData,
                            //   cellId: selectedCells.cellId,
                            //   fieldType: selectedCells.fieldType,
                            //   formAliasId: selectedCells.aliasId,
                            //   reportAliasId: e.target.value,
                            // });
                            const reportDataList = selectedCells.map(
                              (cell) => ({
                                cellId: cell.cellId,
                                reportAliasId:
                                  editedReportAliasIds[cell.cellId] ||
                                  cell.aliasId,
                                formAliasId: cell.aliasId,
                                fieldType: cell.fieldType,
                              })
                            );
                            setReportData(reportDataList);
                          }}
                        />
                      )}
                    />
                  )}
                  {/* <Column field="ReportAliasId" header="Report AliasId" /> */}
                </DataTable>
              </div>
              <div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    background: "#f7f4f4",
                    border: "1px solid #eeeeee",
                    width: "100%",
                  }}
                >
                  <Typography
                    sx={{ padding: "0.8rem 0.5rem", fontWeight: "600" }}
                  >
                    Report Preview
                  </Typography>

                  <div>
                    <label htmlFor="reportName">Report Name : </label>
                    {/* <InputText
                  id="reportName"
                  value={reportName}
                  onChange={(e) => {
                    setReportName(e.target.value);
                    setReportConfig({
                      ...reportConfig,
                      reportName: reportName,
                    });
                  }}
                /> */}
                    <InputText
                      id="reportName"
                      value={reportName}
                      onChange={(e) => {
                        const newValue = e.target.value;
                        setReportName(newValue);
                        setReportConfig({
                          ...reportConfig,
                          reportName: newValue,
                        });
                      }}
                    />
                  </div>
                </div>
                {/* <>
              <h3>Shared Users : </h3>
              {selectedUsers &&
                selectedUsers.map((name, index) => <>{name.userID}</>)}
            </> */}
                <>
                  {/* <h3>Shared Users:</h3> */}
                  {/* {showReportConfigWithData
                  ? selectedAvailableReportInfo &&
                    selectedAvailableReportSharedUser.map((user, index) => (
                      <div key={index}>{user}</div>
                    ))
                  : 
                    selectedUsers &&
                    selectedUsers.map((user, index) => (
                      <div key={index}>{user.userId}</div>
                    ))} */}
                </>
                {showReportConfigWithData ? (
                  <DataTable
                    value={[selectedCells]}
                    tableStyle={{ fontSize: "0.8rem" }}
                    className="UserInfoTableStyle"
                  >
                    {selectedCells.length > 0 &&
                      selectedCells.map((key, index) => (
                        <Column
                          key={index}
                          field={key.aliasId}
                          // header={key.aliasId}
                          header={key.reportAliasId}
                          body={(rowData) => {
                            console.log(
                              "rowData.fieldType : ",
                              rowData[rowData.length - 1].fieldType
                            );
                            console.log("rowData : ", rowData);
                            return rowData[rowData.length - 1].fieldType ===
                              "DateTime"
                              ? "2023-01-01 00:00:00"
                              : rowData[rowData.length - 1].fieldType === "Date"
                              ? "2023-01-01"
                              : rowData[rowData.length - 1].fieldType === "Text"
                              ? "abc xyz"
                              : rowData[rowData.length - 1].fieldType ===
                                "Boolean"
                              ? "true"
                              : rowData[rowData.length - 1].fieldType === "API"
                              ? "api"
                              : rowData[rowData.length - 1].fieldType ===
                                "Number"
                              ? Math.random()
                              : "abc xyz";
                          }}
                        />
                      ))}
                  </DataTable>
                ) : (
                  <DataTable
                    value={[selectedCells]}
                    tableStyle={{ fontSize: "0.8rem" }}
                    className="UserInfoTableStyle"
                  >
                    {selectedCells.length > 0 &&
                      selectedCells.map((key, index) => (
                        <Column
                          key={index}
                          field={key.aliasId}
                          // header={key.aliasId}
                          header={
                            editedReportAliasIds[key.cellId] || key.aliasId
                          }
                          body={(rowData) => {
                            console.log(
                              "rowData.fieldType : ",
                              rowData[rowData.length - 1].fieldType
                            );
                            console.log("rowData : ", rowData);
                            return rowData[rowData.length - 1].fieldType ===
                              "DateTime"
                              ? "2023-01-01 00:00:00"
                              : rowData[rowData.length - 1].fieldType === "Date"
                              ? "2023-01-01"
                              : rowData[rowData.length - 1].fieldType === "Text"
                              ? "abc xyz"
                              : rowData[rowData.length - 1].fieldType ===
                                "Boolean"
                              ? "true"
                              : rowData[rowData.length - 1].fieldType === "API"
                              ? "api"
                              : rowData[rowData.length - 1].fieldType ===
                                "Number"
                              ? Math.random()
                              : "abc xyz";
                          }}
                        />
                      ))}
                  </DataTable>
                )}
                <Dialog
                  header="User Information"
                  visible={dialogVisible}
                  style={{ width: "75vw" }}
                  maximizable
                  modal
                  contentStyle={{ height: "300px" }}
                  onHide={() => setDialogVisible(false)}
                  footer={() => {
                    return (
                      <Button
                        label="Ok"
                        icon="pi pi-check"
                        onClick={() => {
                          setDialogVisible(false);
                          console.log("selectedUsers : ", selectedUsers);
                        }}
                      />
                    );
                  }}
                >
                  <DataTable
                    value={User}
                    selectionMode={"checkbox"}
                    selection={selectedUsers}
                    onSelectionChange={(e) => {
                      setSelectedUsers(e.value);
                      console.log("e.value[0].userID : ", e.value);
                    }}
                    // onSelectionChange={(e) => {
                    //   const userId = e.value.userID;
                    //   setSelectedUsers(userId);
                    //   console.log("e.userID : ", userId);
                    // }}
                    dataKey="userId"
                    tableStyle={{ fontSize: "0.8rem" }}
                    className="UserInfoTableStyle"
                    defaultValue={selectedAvailableReportSharedUser}
                  >
                    <Column
                      key="selectionColumn"
                      selectionMode="multiple"
                      headerStyle={{ width: "3rem" }}
                    ></Column>
                    <Column field="userId" header="userID" />
                  </DataTable>
                </Dialog>
              </div>
              <div
                style={{
                  padding: "0.5rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Button
                  icon="pi pi-arrow-left"
                  rounded
                  label="Back"
                  size="small"
                  severity="secondary"
                  aria-label="Cancel"
                  onClick={() => {
                    setShowReportConfig(false);
                  }}
                />
                {!showReportConfigWithData && (
                  <div>
                    <Button
                      label="Share"
                      size="small"
                      style={{ margin: "0 1rem" }}
                      rounded
                      icon="pi pi-share-alt"
                      onClick={() => {
                        setDialogVisible(true);
                      }}
                    />
                    <Button
                      label="Save Report"
                      size="small"
                      severity="success"
                      rounded
                      icon="pi pi-send"
                      onClick={() => {
                        saveLogbookConfig();
                      }}
                    />
                  </div>
                )}
              </div>
            </Container>
          )}
          <Snackbar
            open={passwordErrorOpen}
            autoHideDuration={3000}
            onClose={handleClose}
            TransitionComponent={Slide}
            anchorOrigin={{ vertical: "top", horizontal: "right" }}
          >
            <Alert
              onClose={handleClose}
              severity={snackbarSeverity}
              variant="filled"
              sx={{ width: "100%" }}
            >
              {snackbarText}
            </Alert>
          </Snackbar>
        </Box>
      </Container>
      <br />
    </>
  );
}

// import React, { useEffect, useState } from "react";
// import { Dropdown } from "primereact/dropdown";
// import { Checkbox } from "primereact/checkbox";
// import { Column } from "primereact/column";
// import { DataTable } from "primereact/datatable";
// import { Button } from "primereact/button";
// import { Dialog } from "primereact/dialog";
// import { Avatar } from "primereact/avatar";
// import { Tooltip } from "primereact/tooltip";
// import { InputText } from "primereact/inputtext";

// export default function ReportConfigurator() {
//   const creator = "info@greenwave.co.in";
//   const [selectedCity, setSelectedCity] = useState(null);
//   const [selectedCells, setSelectedCells] = useState([]);
//   const [form, setForm] = useState();
//   const [cellData, setCellData] = useState([]);
//   const [dialogVisible, setDialogVisible] = useState(false);
//   const [selectedUsers, setSelectedUsers] = useState(null);
//   const [User, setuser] = useState([]);
//   const [availableReport, setAvailableReport] = useState([]);
//   const [showReportConfig, setShowReportConfig] = useState(false);
//   const [showReportConfigWithData, setShowReportConfigWithData] =
//     useState(false);
//   const [editedReportAliasIds, setEditedReportAliasIds] = useState({});
//   const [reportName, setReportName] = useState("");
//   const [selectedAvailableReportInfo, setSelectedAvailableReportInfo] =
//     useState([]);
//   const [reportConfig, setReportConfig] = useState({
//     formId: 0,
//     reportName: "",
//     formName: "",
//     versionNumber: 0,
//     creator: "",
//     sharedUser: "",
//     cellId: "",
//     reportAliasId: "",
//     formAliasId: "",
//   });
//   const [reportData, setReportData] = useState({
//     cellId: "",
//     reportAliasId: "",
//     formAliasId: "",
//     fieldType: "",
//   });

//   const activeFormUrl = "http://localhost:8081/logbook/activeforminfo";

//   const usersDataUrl = "http://localhost:8081/logbook/users";

//   const userwisereport = "http://localhost:8081/logbook/userwisereport?userId=";

//   const userwisereportInfo =
//     "http://localhost:8081/logbook/userwisereportinfo?reportName=";

//   const saveLogbookConfigUrl =
//     "http://localhost:8081/logbook/insertreport?reportName=";

//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         await fetch(activeFormUrl)
//           .then((response) => response.json())
//           .then((data) => {
//             console.log("setForm : ", data.payload);
//             setForm(data.payload);
//           });
//       } catch (error) {
//         console.log(error);
//       }
//     };
//     fetchData();
//     fetchUser();
//     fetchUserWiseReport();
//   }, []);

//   useEffect(() => {
//     if (selectedCity) {
//       const fetchCellData = async () => {
//         try {
//           const response = await fetch(
//             "http://localhost:8081/logbook/editableforminfo/versions/1?formName=" +
//               // "http://localhost:8081/logbook/reports/formName?formName=" +
//               selectedCity.formName
//           );
//           const data = await response.json();
//           console.log("data.payload cell : ", data.payload);
//           setCellData(data.payload);
//         } catch (error) {
//           console.log(error);
//         }
//       };
//       fetchCellData();
//     }
//   }, [selectedCity]);

//   const saveLogbookConfig = async () => {
//     try {
//       const sharedUserListString = selectedUsers
//         .map((name, index) => name.userID)
//         .join(",");
//       setReportConfig({ ...reportConfig, sharedUser: sharedUserListString });
//       console.log("reportConfig : ", reportConfig);
//       console.log("reportData : : ==> ", reportData);
//       await fetch(saveLogbookConfigUrl + `${reportName}`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           reportConfig: reportConfig,
//           reportData: reportData,
//           creatorId: "info@greenwave.co.in",
//           sharedUserLists: sharedUserListString,
//         }),
//       });
//     } catch (error) {
//       console.log(error);
//     }
//   };

//   const fetchUser = async () => {
//     try {
//       await fetch(usersDataUrl)
//         .then((response) => response.json())
//         .then((data) => {
//           console.log("fetchUser : ", data.payload);
//           setuser(data.payload);
//         });
//     } catch (error) {
//       console.log(error);
//     }
//   };

//   const fetchUserWiseReport = async () => {
//     try {
//       await fetch(userwisereport + creator)
//         .then((response) => response.json())
//         .then((data) => {
//           console.log("UserWiseReport : ", data.payload);
//           setAvailableReport(data.payload);
//         });
//     } catch (error) {
//       console.log(error);
//     }
//   };

//   const fetchUserWiseReportInfo = async (reportName) => {
//     try {
//       await fetch(userwisereportInfo + reportName)
//         .then((response) => response.json())
//         .then((data) => {
//           console.log("selectedAvailableReportInfo : ", data.payload);
//           setSelectedAvailableReportInfo(data.payload);
//         });
//     } catch (error) {
//       console.log(error);
//     }
//   };

//   return (
//     <>
//       {!showReportConfig && (
//         <div>
//           <h3>Available Reports</h3>
//           <DataTable
//             value={availableReport}
//             // selectionMode={"radiobutton"}
//             // selection={selectedUsers}
//             // onSelectionChange={(e) => setSelectedUsers(e.value)}
//             dataKey="id"
//             tableStyle={{ minWidth: "50rem" }}
//           >
//             {/* <Column field="reportName" header="Report Name" /> */}
//             <Column
//               field="reportName"
//               header="Report Name"
//               body={(rowData) => (
//                 <span
//                   style={{ cursor: "pointer", color: "blue" }}
//                   onClick={() => {
//                     fetchUserWiseReportInfo(rowData.reportName);
//                     setShowReportConfig(true);
//                     setSelectedCity({
//                       formName: rowData.formName,
//                       versionNumber: rowData.versionNumber,
//                       formID: rowData.formID,
//                     });
//                     setReportConfig({
//                       ...reportConfig,
//                       formId: rowData.formID,
//                       formName: rowData.formName,
//                       versionNumber: rowData.versionNumber,
//                       creator: creator,
//                     });
//                   }}
//                 >
//                   {rowData.reportName}
//                 </span>
//               )}
//             />
//             <Column field="formName" header="Form Name" />
//             <Column field="versionNumber" header="Form Version" />
//             <Column
//               field="sharedUser"
//               header="Shared User"
//               body={(rowData) => {
//                 const names = rowData.sharedUser.split(",").map((email) => {
//                   const nameParts = email.split("@")[0].trim().split(".");
//                   console.log("nameParts : ", nameParts);
//                   const initials = nameParts
//                     .map((part) => part.charAt(0).toUpperCase())
//                     .join("");
//                   return {
//                     initials,
//                     fullName: nameParts
//                       .map(
//                         (part) => part.charAt(0).toUpperCase() + part.slice(1)
//                       )
//                       .join(" "),
//                   };
//                 });
//                 return (
//                   <div style={{ display: "flex" }}>
//                     {names.map((name, index) => (
//                       <div
//                         style={{ display: "flex" }}
//                         key={`${index}_div${name.fullName}`}
//                       >
//                         <Tooltip
//                           key={`${index}_tooltip${name.fullName}`}
//                           target={`.${name.initials}`}
//                           content={name.fullName}
//                         />
//                         <Avatar
//                           key={`${index}_avatar${name.fullName}`}
//                           label={name.initials}
//                           className={name.initials}
//                           shape="circle"
//                           style={{ marginLeft: "0.5rem" }}
//                         />
//                       </div>
//                     ))}
//                   </div>
//                 );
//               }}
//             />
//           </DataTable>
//           <div style={{ position: "relative" }}>
//             <Button
//               style={{
//                 position: "absolute",
//                 right: "16px",
//                 bottom: "16px",
//               }}
//               icon="pi pi-plus"
//               rounded
//               severity="secondary"
//               aria-label="Add"
//               onClick={() => {
//                 setShowReportConfig(true);
//               }}
//             />
//           </div>
//         </div>
//       )}
//       {showReportConfig && (
//         <div>
//           <h3>Select Active Logbook</h3>
//           <div
//             style={{
//               display: "flex",
//               justifyContent: "space-evenly",
//               alignItems: "center",
//             }}
//           >
//             <Dropdown
//               value={selectedCity}
//               onChange={(e) => {
//                 setSelectedCells([]);
//                 setSelectedCity(e.value);
//                 console.log("creator : ", creator);
//                 setReportConfig({
//                   ...reportConfig,
//                   formId: e.value.formID,
//                   formName: e.value.formName,
//                   versionNumber: e.value.versionNumber,
//                   creator: creator,
//                 });
//                 // setReportData({
//                 //   ...reportData,
//                 // })
//                 console.log("e.value : ", e.value);
//               }}
//               options={form}
//               optionLabel="formName"
//               placeholder="Select Active Logbook"
//             />
//             {selectedCity && (
//               <>
//                 <h4>Logbook Name: {selectedCity.formName}</h4>
//                 <h4>Logbook Version: {selectedCity.versionNumber}</h4>
//               </>
//             )}
//           </div>
//           <div>
//             <div style={{ display: "inline-block" }}>
//               <h3>Select Columns</h3>
//             </div>
//             <div
//               // style={{
//               //   display: "flex",
//               //   justifyContent: "space-between ",
//               //   alignItems: "center",
//               //   flexWrap: "wrap",
//               //   width: "98vw",
//               // }}
//               class="grid-container"
//               style={{
//                 display: "grid",
//                 gridTemplateColumns: "auto auto auto",
//                 padding: "10px",
//               }}
//             >
//               {cellData.map((cell) => (
//                 <div style={{ paddingBottom: "10px" }}>
//                   <Checkbox
//                     inputId={cell.cellId}
//                     checked={selectedCells.includes(cell)}
//                     onChange={(e) => {
//                       const checkedCells = [...selectedCells];
//                       if (e.checked) {
//                         checkedCells.push(cell);
//                       } else {
//                         const index = checkedCells.indexOf(cell);
//                         if (index !== -1) {
//                           checkedCells.splice(index, 1);
//                         }
//                       }
//                       setSelectedCells(checkedCells);
//                       console.log("selectedCells : ", selectedCells);
//                     }}
//                   />
//                   <label htmlFor={cell.cellId}>
//                     {cell.aliasId}, {cell.cellId}
//                   </label>
//                 </div>
//               ))}
//             </div>
//           </div>
//           <div>
//             <h3>Selected Cells:</h3>
//             <DataTable value={selectedCells}>
//               <Column field="cellId" header="CellId" />
//               <Column field="aliasId" header="Form AliasId" />
//               <Column
//                 field="reportAliasId"
//                 header="Report AliasId"
//                 body={(rowData) => (
//                   <InputText
//                     type="text"
//                     value={
//                       editedReportAliasIds[rowData.cellId] || rowData.aliasId
//                     }
//                     onChange={(e) => {
//                       setEditedReportAliasIds({
//                         ...editedReportAliasIds,
//                         [rowData.cellId]: e.target.value,
//                       });
//                       // setReportData({
//                       //   ...reportData,
//                       //   cellId: selectedCells.cellId,
//                       //   fieldType: selectedCells.fieldType,
//                       //   formAliasId: selectedCells.aliasId,
//                       //   reportAliasId: e.target.value,
//                       // });
//                       const reportDataList = selectedCells.map((cell) => ({
//                         cellId: cell.cellId,
//                         reportAliasId:
//                           editedReportAliasIds[cell.cellId] || cell.aliasId,
//                         formAliasId: cell.aliasId,
//                         fieldType: cell.fieldType,
//                       }));
//                       setReportData(reportDataList);
//                     }}
//                   />
//                 )}
//               />
//               {/* <Column field="ReportAliasId" header="Report AliasId" /> */}
//             </DataTable>
//           </div>
//           <div>
//             <div
//               style={{
//                 display: "flex",
//                 alignItems: "center",
//                 justifyContent: "space-between",
//               }}
//             >
//               <h3>Report Preview</h3>
//               <Button
//                 label="Share"
//                 text
//                 icon="pi pi-share-alt"
//                 onClick={() => {
//                   setDialogVisible(true);
//                 }}
//               />
//               <div>
//                 <label htmlFor="reportName">Report Name : </label>
//                 {/* <InputText
//                   id="reportName"
//                   value={reportName}
//                   onChange={(e) => {
//                     setReportName(e.target.value);
//                     setReportConfig({
//                       ...reportConfig,
//                       reportName: reportName,
//                     });
//                   }}
//                 /> */}
//                 <InputText
//                   id="reportName"
//                   value={reportName}
//                   onChange={(e) => {
//                     const newValue = e.target.value;
//                     setReportName(newValue);
//                     setReportConfig({
//                       ...reportConfig,
//                       reportName: newValue,
//                     });
//                   }}
//                 />
//                 <Button
//                   label="Save"
//                   text
//                   icon="pi pi-send"
//                   onClick={() => {
//                     saveLogbookConfig();
//                   }}
//                 />
//               </div>
//             </div>
//             <>
//               <h3>Shared Users : </h3>
//               {selectedUsers &&
//                 selectedUsers.map((name, index) => <>{name.userID}</>)}
//             </>
//             <DataTable value={[selectedCells]}>
//               {selectedCells.length > 0 &&
//                 selectedCells.map((key, index) => (
//                   <Column
//                     key={key.aliasId}
//                     field={key.aliasId}
//                     // header={key.aliasId}
//                     header={editedReportAliasIds[key.cellId] || key.aliasId}
//                     body={(rowData) => {
//                       console.log(
//                         "rowData.fieldType : ",
//                         rowData[rowData.length - 1].fieldType
//                       );
//                       console.log("rowData : ", rowData);
//                       return rowData[rowData.length - 1].fieldType ===
//                         "DateTime"
//                         ? "2023-01-01 00:00:00"
//                         : rowData[rowData.length - 1].fieldType === "Date"
//                         ? "2023-01-01"
//                         : rowData[rowData.length - 1].fieldType === "Text"
//                         ? "abc xyz"
//                         : rowData[rowData.length - 1].fieldType === "Boolean"
//                         ? "true"
//                         : rowData[rowData.length - 1].fieldType === "API"
//                         ? "api"
//                         : rowData[rowData.length - 1].fieldType === "Number"
//                         ? Math.random()
//                         : "abc xyz";
//                     }}
//                   />
//                 ))}
//             </DataTable>
//             <Dialog
//               header="Flex Scroll"
//               visible={dialogVisible}
//               style={{ width: "75vw" }}
//               maximizable
//               modal
//               contentStyle={{ height: "300px" }}
//               onHide={() => setDialogVisible(false)}
//               footer={() => {
//                 return (
//                   <Button
//                     label="Ok"
//                     icon="pi pi-check"
//                     onClick={() => {
//                       setDialogVisible(false);
//                       console.log("selectedUsers : ", selectedUsers);
//                     }}
//                   />
//                 );
//               }}
//             >
//               <DataTable
//                 value={User}
//                 selectionMode={"checkbox"}
//                 selection={selectedUsers}
//                 onSelectionChange={(e) => {
//                   setSelectedUsers(e.value);
//                   console.log("e.value[0].userID : ", e.value);
//                 }}
//                 // onSelectionChange={(e) => {
//                 //   const userId = e.value.userID;
//                 //   setSelectedUsers(userId);
//                 //   console.log("e.userID : ", userId);
//                 // }}
//                 dataKey="userID"
//                 tableStyle={{ minWidth: "50rem" }}
//               >
//                 <Column
//                   selectionMode="multiple"
//                   headerStyle={{ width: "3rem" }}
//                 ></Column>
//                 <Column field="userID" header="userID" />
//               </DataTable>
//             </Dialog>
//           </div>
//           <div style={{ position: "relative" }}>
//             <Button
//               style={{
//                 position: "absolute",
//                 right: "16px",
//                 bottom: "16px",
//               }}
//               icon="pi pi-arrow-left"
//               rounded
//               severity="secondary"
//               aria-label="Cancel"
//               onClick={() => {
//                 setShowReportConfig(false);
//               }}
//             />
//           </div>
//         </div>
//       )}
//     </>
//   );
// }
