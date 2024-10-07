import React, { useEffect, useState } from "react";
import { Dropdown } from "primereact/dropdown";
import { Checkbox } from "primereact/checkbox";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { Avatar } from "primereact/avatar";
import { InputText } from "primereact/inputtext";
import {
  Alert,
  Box,
  Chip,
  Container,
  Divider,
  Slide,
  Snackbar,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  getActiveFormInfoApi,
  getEditableFormInfoApi,
  getUserWiseReportApi,
  getUserWiseReportInfoApi,
  saveLogbookConfigApi,
  updateSharedUserApi,
} from "./LogbookReportsApi";
import { decryptTokenId, extendTokenExpiration } from "../helper/AuthService";
import { ProgressBar } from "primereact/progressbar";
// import { OverlayPanel } from "primereact/overlaypanel";
import { fetchAllUsers } from "../UserModuleUpdated/UsermoduleApi";

export default function ReportConfigurator() {
  const creator = decryptTokenId(
    sessionStorage.getItem(process.env.REACT_APP_USERID)
  );
  const [selectedLogbookInfo, setSelectedLogbookInfo] = useState(null);
  const [selectedCells, setSelectedCells] = useState([]);
  const [form, setForm] = useState();
  const [cellData, setCellData] = useState([]);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [User, setuser] = useState([]);
  const [availableReport, setAvailableReport] = useState([]);
  const [loader, setLoader] = useState();
  const [showReportConfig, setShowReportConfig] = useState(false);
  const [showReportConfigWithData, setShowReportConfigWithData] =
    useState(false);
  const [editedReportAliasIds, setEditedReportAliasIds] = useState([]);
  const [reportName, setReportName] = useState("");
  const [
    selectedAvailableReportSharedUser,
    setSelectedAvailableReportSharedUser,
  ] = useState([]);
  // const [selectedAvailableReportInfo, setSelectedAvailableReportInfo] = useState([]);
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
  const [errorOpen, setErrorOpen] = useState(false);
  const [snackbarText, setSnackbarText] = useState("");
  const [snackbarSeverity, setsnackbarSeverity] = useState("");
  // const [isFormValid, setIsFormValid] = useState(false);

  const [columnLoading, setColumnLoading] = useState(false);

  const [inputErrors, setInputErrors] = useState([]);
  const [hasEmptyFields, setHasEmptyFields] = useState(false);

  const resetAllStates = () => {
    setSelectedLogbookInfo(null);
    setSelectedCells([]);
    // setForm();
    setCellData([]);
    setDialogVisible(false);
    setSelectedUsers([]);
    // setuser([]);
    setShowReportConfig(false);
    setShowReportConfigWithData(false);
    setEditedReportAliasIds({});
    setReportName("");
    setSelectedAvailableReportSharedUser([]);
    // setSelectedAvailableReportInfo([]);
    setReportConfig({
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
    setReportData({
      cellId: "",
      reportAliasId: "",
      formAliasId: "",
      fieldType: "",
    });
  };

  const handleClose = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setErrorOpen(false);
  };

  const handleClick = () => {
    setErrorOpen(true);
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
      const data = await getActiveFormInfoApi();
      // if (!data) {
      //   handleClick();
      //   setSnackbarText(`no report found ! `);
      //   setsnackbarSeverity("error");
      //   return;
      // }
      if (data) {
        console.log("getActiveFormInfoApi : ", data);
        setForm(data);
      } else {
        setForm();
      }
    };
    fetchData();
    fetchUser();
    fetchUserWiseReport();
  }, []);

  useEffect(() => {
    if (selectedAvailableReportSharedUser.length > 0) {
      // const nullStringCheck = selectedAvailableReportSharedUser.filter(
      //   (str) => str !== ""
      // );
      setSelectedUsers(
        selectedAvailableReportSharedUser.map((user) => ({ userID: user }))
        // nullStringCheck.map((user) => ({ userID: user }))
      );
    }
  }, [selectedAvailableReportSharedUser, setSelectedAvailableReportSharedUser]);

  useEffect(() => {
    // if (selectedLogbookInfo) {
    //   const fetchCellData = async () => {
    //     const data = await getEditableFormInfoApi(selectedLogbookInfo);
    //     setCellData(data);
    //   };
    //   fetchCellData();
    // } else {
    //   setCellData([]);
    // }
    if (selectedLogbookInfo) {
      const fetchCellData = async () => {
        setColumnLoading(true); // Start loading
        const data = await getEditableFormInfoApi(selectedLogbookInfo);
        setCellData(data);
        setColumnLoading(false); // End loading
      };
      fetchCellData();
    } else {
      setCellData([]);
    }
  }, [selectedLogbookInfo]);

  // useEffect(() => {
  //   setIsFormValid(
  //     reportName && reportData && selectedUsers && selectedCells.length > 0
  //   );
  // }, [reportName, reportData, selectedUsers, selectedCells]);

  const saveLogbookConfig = async () => {
    if (!reportName || reportName.trim() === "") {
      handleClick();
      setSnackbarText(`ReportName Cells must be selected !`);
      setsnackbarSeverity("error");
      return;
    }

    if (!reportData) {
      handleClick();
      setSnackbarText(`ReportData must be selected !`);
      setsnackbarSeverity("error");
      return;
    }

    if (!selectedUsers) {
      handleClick();
      setSnackbarText(`Users must be selected !`);
      setsnackbarSeverity("error");
      return;
    }

    if (selectedCells.length === 0) {
      handleClick();
      setSnackbarText(`Cells must be selected !`);
      setsnackbarSeverity("error");
      return;
    }

    // Additional validation for specific fields
    if (!reportConfig) {
      handleClick();
      setSnackbarText(`ReportConfig must be filled !`);
      setsnackbarSeverity("error");
      return;
    }

    if (hasEmptyFields) {
      handleClick();
      setSnackbarText(`All Report AliasId fields must be filled !`);
      setsnackbarSeverity("error");
      return;
    }

    let sharedUserListString = "";
    if (Array.isArray(selectedUsers)) {
      sharedUserListString = selectedUsers.map((user) => user.userID).join(",");
    } else if (
      selectedUsers &&
      typeof selectedUsers === "object" &&
      selectedUsers.userID
    ) {
      sharedUserListString = selectedUsers.userID;
    }

    if (!sharedUserListString) {
      handleClick();
      setSnackbarText(`Selected users must be filled`);
      setsnackbarSeverity("error");
      return;
    }

    // If all validations pass, proceed with saving the report
    setReportConfig({ ...reportConfig, sharedUser: sharedUserListString });

    console.log("reportConfig : : ==> ", reportConfig);
    console.log("reportData : : ==> ", reportData);
    console.log("reportName : : ==> ", reportName);
    console.log("creator : : ==> ", creator);
    console.log("sharedUserListString : : ==> ", sharedUserListString);

    const data = await saveLogbookConfigApi(
      reportName.trim().replace(/\s+/g, " "),
      reportConfig,
      reportData,
      creator,
      sharedUserListString
    );
    console.log("saveLogbookConfig : ", data);

    if (data.status === 200) {
      handleClick();
      setSnackbarText(`${data.data}`);
      setsnackbarSeverity("success");
      setShowReportConfig(true);
      fetchUserWiseReport();
      await resetAllStates();
    } else {
      handleClick();
      setSnackbarText(`${data.data}`);
      setsnackbarSeverity("error");
    }
  };

  const updateSharedUsers = async (reportName, sharedUsers) => {
    console.log("reportName : ", reportName);
    console.log("sharedUsers : ", sharedUsers);
    const data = await updateSharedUserApi(reportName, sharedUsers);
    console.log("updateSharedUsers : ", data);
    // await window.location.reload();
    // setShowReportConfig(true);
    fetchUserWiseReport();
    if (showReportConfigWithData) {
      await resetAllStates();
      if (data.status === 200) {
        handleClick();
        setSnackbarText(`${data.data}`);
        setsnackbarSeverity("success");
        return;
      } else {
        handleClick();
        setSnackbarText(`${data.data}`);
        setsnackbarSeverity("error");
        return;
      }
    }
  };

  const fetchUser = async () => {
    const data = await fetchAllUsers();
    console.log("fetchUser : ", data);
    // const user = data.find((user) => user.userID === creator);
    // const usersData = data.filter((user) => user.userID !== creator);
    // setSelectedUsers(user);
    // console.log("creator details : ", user);
    const activeUsers = data.filter((user) => user.active === true);
    const activeUsersWithoutCreator = activeUsers.filter(
      (user) => user.userID !== creator
    );
    console.log("activeUsersWithoutCreator : ", activeUsersWithoutCreator);
    setuser(activeUsersWithoutCreator);
  };

  const fetchUserWiseReport = async () => {
    setLoader(true);
    if (creator) {
      const data = await getUserWiseReportApi(creator);
      console.log("fetchUserWiseReport : ", data);
      setAvailableReport(data);
    } else {
      setAvailableReport([]);
    }
    setLoader(false);
  };

  const fetchUserWiseReportInfo = async (reportName) => {
    const data = await getUserWiseReportInfoApi(reportName);
    console.log("selectedAvailableReportInfo : ", data);
    // setSelectedAvailableReportInfo(data);
    const sharedUsers = data[0]?.sharedUser.split(",");
    console.log("fetchUserWiseReportInfo sharedUsers : ", sharedUsers);
    setSelectedAvailableReportSharedUser(data[0]?.sharedUser.split(","));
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
                  loader ? (
                    <ProgressBar
                      mode="indeterminate"
                      style={{ height: "6px" }}
                    ></ProgressBar>
                  ) : (
                    "No Data Available"
                  )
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
                        setSelectedLogbookInfo({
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
                          <Tooltip title={name.fullName}>
                            <div
                              style={{ display: "flex" }}
                              key={`${index}_div${name.fullName}`}
                            >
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
                                onClick={(e) => {
                                  console.log(name.fullName);
                                  // return (
                                  //   <OverlayPanel>
                                  //     <Typography>{name.fullName}</Typography>
                                  //   </OverlayPanel>
                                  // );
                                }}
                              />
                            </div>
                          </Tooltip>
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
                    value={selectedLogbookInfo}
                    filter
                    onChange={(e) => {
                      setSelectedCells([]);
                      setSelectedLogbookInfo(e.value);
                      setReportConfig({
                        ...reportConfig,
                        formId: e.value.formID,
                        formName: e.value.formName,
                        versionNumber: e.value.versionNumber,
                        creator: creator,
                      });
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
                  {selectedLogbookInfo && (
                    <>
                      <Chip
                        sx={{ marginRight: "0.7rem" }}
                        size="medium"
                        label={`Logbook Name: ${selectedLogbookInfo.formName}`}
                      />

                      <Chip
                        label={`Logbook Version: ${selectedLogbookInfo.versionNumber}`}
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

                {columnLoading ? (
                  <ProgressBar
                    mode="indeterminate"
                    style={{ height: "6px" }}
                  ></ProgressBar> // Show loading indicator
                ) : (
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
                            disabled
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
                              console.log("checkedCells : ", checkedCells);
                              const reportDataList = checkedCells.map(
                                (cell) => ({
                                  cellId: cell.cellId,
                                  reportAliasId:
                                    editedReportAliasIds[cell.cellId] ||
                                    cell.aliasId,
                                  formAliasId: cell.aliasId,
                                  fieldType: cell.fieldType,
                                })
                              );
                              console.log("reportDataList2 : ", reportDataList);
                              setReportData(reportDataList);
                            }}
                          />
                        )}
                        <label htmlFor={cell.cellId}>
                          {cell.aliasId}, {cell.cellId}
                        </label>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {selectedCells.length > 0 && (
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
                              editedReportAliasIds[rowData.cellId] !== undefined
                                ? editedReportAliasIds[rowData.cellId]
                                : rowData.aliasId
                            }
                            onChange={(e) => {
                              console.log("hasEmptyFields : ", hasEmptyFields);
                              const newValue = e.target.value;
                              setEditedReportAliasIds({
                                ...editedReportAliasIds,
                                [rowData.cellId]: newValue,
                              });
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
                              console.log("reportDataList : ", reportDataList);
                              setReportData(reportDataList);
                              // Check if any fields are empty and update hasEmptyFields
                              const isAnyFieldEmpty = selectedCells.some(
                                (cell) => {
                                  const value =
                                    editedReportAliasIds[cell.cellId];
                                  return value === "" || value === undefined;
                                }
                              );
                              setHasEmptyFields(isAnyFieldEmpty); // Update hasEmptyFields state
                              setInputErrors((prevErrors) =>
                                prevErrors.filter((id) => id !== rowData.cellId)
                              );
                              console.error("inputErrors : ", inputErrors);
                            }}
                            onBlur={() => {
                              console.log(
                                "editedReportAliasIds[rowData.cellId] : ",
                                editedReportAliasIds[rowData.cellId]
                              );
                              console.log(
                                "editedReportAliasIds : ",
                                editedReportAliasIds
                              );
                              console.log("[rowData.cellId] : ", [
                                rowData.cellId,
                              ]);

                              // Check for empty fields without alerts
                              const isAnyFieldEmpty = selectedCells.some(
                                (cell) => {
                                  const value =
                                    editedReportAliasIds[cell.cellId];
                                  return value === "" || value === undefined;
                                }
                              );

                              setHasEmptyFields(isAnyFieldEmpty); // Update hasEmptyFields state
                            }}
                          />
                        )}
                      />
                    )}
                    {/* <Column field="ReportAliasId" header="Report AliasId" /> */}
                  </DataTable>
                </div>
              )}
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
                    <InputText
                      id="reportName"
                      disabled={showReportConfigWithData}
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
                {showReportConfigWithData ? (
                  // <DataTable
                  //   value={[selectedCells]}
                  //   tableStyle={{ fontSize: "0.8rem" }}
                  //   className="UserInfoTableStyle"
                  // >
                  //   {selectedCells.length > 0 &&
                  //     selectedCells.map((key, index) => (
                  //       <Column
                  //         key={index}
                  //         field={key.aliasId}
                  //         // header={key.aliasId}
                  //         header={key.reportAliasId}
                  //         body={(rowData) => {
                  //           console.log(
                  //             "rowData.fieldType : ",
                  //             rowData[rowData.length - 1].fieldType
                  //           );
                  //           console.log("rowData : ", rowData);
                  //           return rowData[rowData.length - 1].fieldType ===
                  //             "DateTime"
                  //             ? "2023-01-01 00:00:00"
                  //             : rowData[rowData.length - 1].fieldType === "Date"
                  //             ? "2023-01-01"
                  //             : rowData[rowData.length - 1].fieldType === "Text"
                  //             ? "abc xyz"
                  //             : rowData[rowData.length - 1].fieldType ===
                  //               "Boolean"
                  //             ? "true"
                  //             : rowData[rowData.length - 1].fieldType === "API"
                  //             ? "api"
                  //             : rowData[rowData.length - 1].fieldType ===
                  //               "Number"
                  //             ? Math.random()
                  //             : "abc xyz";
                  //         }}
                  //       />
                  //     ))}
                  // </DataTable>
                  <DataTable
                    value={selectedCells}
                    tableStyle={{ fontSize: "0.8rem" }}
                    className="UserInfoTableStyle"
                  >
                    <Column
                      header="Field"
                      body={(rowData) => {
                        return rowData.reportAliasId || rowData.aliasId;
                      }}
                    />
                    <Column
                      header="Type"
                      body={(rowData) => {
                        console.log("rowData.fieldType : ", rowData.fieldType);
                        console.log("rowData : ", rowData);
                        return rowData.fieldType === "DateTime"
                          ? "2023-01-01 00:00:00"
                          : rowData.fieldType === "Date"
                          ? "2023-01-01"
                          : rowData.fieldType === "Text"
                          ? "abc xyz"
                          : rowData.fieldType === "Boolean"
                          ? "true"
                          : rowData.fieldType === "API"
                          ? "api"
                          : rowData.fieldType === "Number"
                          ? Math.random()
                          : rowData.fieldType === "Button"
                          ? "button"
                          : "abc xyz";
                      }}
                    />
                  </DataTable>
                ) : (
                  // <DataTable
                  //   value={[selectedCells]}
                  //   tableStyle={{ fontSize: "0.8rem" }}
                  //   className="UserInfoTableStyle"
                  // >
                  //   {selectedCells.length > 0 &&
                  //     selectedCells.map((key, index) => (
                  //       <Column
                  //         key={index}
                  //         field={key.aliasId}
                  //         // header={key.aliasId}
                  //         header={
                  //           editedReportAliasIds[key.cellId] || key.aliasId
                  //         }
                  //         body={(rowData) => {
                  //           console.log(
                  //             "rowData.fieldType : ",
                  //             rowData[rowData.length - 1].fieldType
                  //           );
                  //           console.log("rowData : ", rowData);
                  //           return rowData[rowData.length - 1].fieldType ===
                  //             "DateTime"
                  //             ? "2023-01-01 00:00:00"
                  //             : rowData[rowData.length - 1].fieldType === "Date"
                  //             ? "2023-01-01"
                  //             : rowData[rowData.length - 1].fieldType === "Text"
                  //             ? "abc xyz"
                  //             : rowData[rowData.length - 1].fieldType ===
                  //               "Boolean"
                  //             ? "true"
                  //             : rowData[rowData.length - 1].fieldType === "API"
                  //             ? "api"
                  //             : rowData[rowData.length - 1].fieldType ===
                  //               "Number"
                  //             ? Math.random()
                  //             : "abc xyz";
                  //         }}
                  //       />
                  //     ))}
                  // </DataTable>
                  <DataTable
                    value={selectedCells}
                    tableStyle={{ fontSize: "0.8rem" }}
                    className="UserInfoTableStyle"
                  >
                    <Column
                      header="Field"
                      body={(rowData) => {
                        return rowData.aliasId;
                      }}
                    />
                    <Column
                      header="Type"
                      body={(rowData) => {
                        console.log("rowData.fieldType : ", rowData.fieldType);
                        console.log("rowData : ", rowData);
                        return rowData.fieldType === "DateTime"
                          ? "2023-01-01 00:00:00"
                          : rowData.fieldType === "Date"
                          ? "2023-01-01"
                          : rowData.fieldType === "Text"
                          ? "abc xyz"
                          : rowData.fieldType === "Boolean"
                          ? "true"
                          : rowData.fieldType === "API"
                          ? "api"
                          : rowData.fieldType === "Number"
                          ? Math.random()
                          : rowData.fieldType === "Button"
                          ? "button"
                          : "abc xyz";
                      }}
                    />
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
                          // Check if any userID is selected
                          if (selectedUsers && selectedUsers.length > 0) {
                            setDialogVisible(false);
                            // console.log("selectedUsers: ", selectedUsers);
                            // const selectedUserNames = selectedUsers.map(
                            //   (user) => user.userID
                            // );
                            // selectedUserNames.push(creator);
                            // Adding creator email and join with selected users
                            // const selectedUserEmails = `${creator},${selectedUsers
                            //   .map((user) => user.userID)
                            //   .join(",")}`;
                            const emailSet = new Set();
                            emailSet.add(creator);
                            selectedUsers.forEach((user) => {
                              emailSet.add(user.userID);
                            });
                            const selectedUserEmails =
                              Array.from(emailSet).join(",");
                            updateSharedUsers(reportName, selectedUserEmails);
                          } else {
                            // If no user is selected, show an alert or console log
                            console.log("No userID selected");
                            handleClick();
                            setSnackbarText("No user selected");
                            setsnackbarSeverity("error");
                            updateSharedUsers(reportName, creator);
                            setDialogVisible(false);
                            // return;
                          }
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
                      console.log("creator : ", creator);
                    }}
                    dataKey="userID"
                    tableStyle={{ fontSize: "0.8rem" }}
                    className="UserInfoTableStyle"
                    defaultValue={selectedAvailableReportSharedUser}
                    disabled
                  >
                    <Column
                      key="selectionColumn"
                      selectionMode="multiple"
                      headerStyle={{ width: "3rem" }}
                    ></Column>
                    <Column
                      filter
                      filterPlaceholder="Search by name"
                      style={{ minWidth: "12rem" }}
                      field="userID"
                      header="userID"
                    />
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
                    // window.location.reload();
                    fetchUserWiseReport();
                    resetAllStates();
                  }}
                />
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
                {!showReportConfigWithData && (
                  <div>
                    {/* <Button
                      label="Share"
                      size="small"
                      style={{ margin: "0 1rem" }}
                      rounded
                      icon="pi pi-share-alt"
                      onClick={() => {
                        setDialogVisible(true);
                      }}
                    /> */}
                    <Button
                      label="Save Report"
                      size="small"
                      severity="success"
                      rounded
                      icon="pi pi-send"
                      // disabled={!isFormValid}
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
            open={errorOpen}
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
