import { Dropdown } from "primereact/dropdown"; // Import Dropdown
import { FileUpload } from "primereact/fileupload";
import { Toast } from "primereact/toast";
import React, { useEffect, useRef, useState } from "react";

import { Container } from "@mui/material";
import axios from "axios";
import { Panel } from "primereact/panel";
import FormGrid from "./FormGrid";
import { Avatar } from "primereact/avatar";
import DocumentForm from "./DocumentForm";
import { Button } from "primereact/button";
import { InputTextarea } from "primereact/inputtextarea";
import PickListDemo from "./PickListDemo";
import { getCurrentUser } from "../UserModuleUpdated/helper";
import {
  getTenantID,
  getUserDetailsByUserID,
} from "../UserModuleUpdated/UsermoduleApi";
import SnackbarComponent from "../components/shared/snackbar/customSnackbar";
import LogbookForm from "../Logbook/View/LogbookForm";
import { Dialog } from "primereact/dialog";
import CustomDialog from "../components/shared/dialog/dialog.component";

const ConfigureLogbook = () => {
  const [isFileUploaded, setIsFileUploaded] = useState(false);
  const toast = useRef(null);
  const [snackbarText, setSnackbarText] = useState("Data saved !"); // Text for the snackbar notification
  const [snackbarSeverity, setsnackbarSeverity] = useState("success"); // Severity level for the snackbar (success, error, etc.)
  const [snackbarOpen, setSnackbarOpen] = useState(false); // Boolean to control snackbar visibility

  const [sheetList, setSheetList] = useState([]); // State for storing sheet list
  const [selectedSheet, setSelectedSheet] = useState(null); // State for selected sheet
  const [allSheet, setAllSheet] = useState(null);
  const [sheetDetails, setSheetDetails] = useState([]);
  const [logTblQuery, setLogTblQuery] = useState("SELECT 1");
  const [department, setDepartment] = useState(null);
  const [group, setGroup] = useState([]); // Change initial state to an array for multiselect
  const [documentId, setDocumentId] = useState("");
  const [formatId, setFormatId] = useState("");
  const [textAreaValue, setTextAreaValue] = useState("");
  const [logData, setLogData] = useState([]);

  const [isViewLogbook, setIsViewLogbook] = useState(false);
  const [delOpen, setDelOpen] = useState(false); // Boolean to control delete confirmation dialog visibility
  const invoiceUploadHandler = ({ files }) => {
    const [file] = files;
    uploadInvoice(file);
  };
  const uploadInvoice = async (invfile) => {
    const file = new FormData();
    file.append("file", invfile);

    try {
      const response = await axios.post(
        `${process.env.REACT_APP_LOGBOOK}/logbook/uploadExcelFile`,
        file,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      const sheetList = Object.keys(response.data);
      setAllSheet(response.data);
      setSheetList(sheetList); // Set the sheet list from response
      console.log("log Response : ", response.data);
      console.log("Keys : ", sheetList);
      setIsFileUploaded(true);
    } catch (error) {
      console.log(error);
    }
  };

  const saveLogbook = async (datalocal) => {
    // const file = new FormData();
    // file.append("file", invfile);
    const tenantId = getTenantID();
    console.log(
      "link save form : ",
      `${process.env.REACT_APP_LOGBOOK}/logbook/saveForm/${tenantId}`
    );
    try {
      const response = await axios.post(
        `${process.env.REACT_APP_LOGBOOK}/logbook/saveForm/${tenantId}`,
        datalocal,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      // const sheetList = Object.keys(response.data);
      // setAllSheet(response.data);
      // setSheetList(sheetList); // Set the sheet list from response
      console.log("Save API Response : ", response.data);
      // console.log("Keys : ", sheetList);
      return response.data;
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (allSheet && selectedSheet != null && allSheet[selectedSheet]) {
      setSheetDetails(allSheet[selectedSheet]);
      console.log("Sheet Name : ", selectedSheet);
      console.log("Sheet Details : ", allSheet[selectedSheet]);
    }
  }, [selectedSheet, allSheet]);

  const handleSave = async () => {
    // setLogData([]);
    console.log("Final Sheet Details: ", sheetDetails);
    const loggedinuserDetails = await getUserDetailsByUserID(getCurrentUser());
    // console.log("details : ", loggedinuserDetails);
    const formObject = {
      formId: 0,
      formName: selectedSheet,
      userId: getCurrentUser(),
      saveSQL: textAreaValue,
      tableSQL: logTblQuery,
      deleteSQL: "DELETE Query",
      creationDate: new Date().toISOString(), // Current date-time in ISO format
      createdUser: loggedinuserDetails.userName,
      department: department,
      userGroup: group?.join(),
      documentId: documentId,
      formatId: formatId,
      versionNumber: 1,
      isActiveForm: true,
      tenantId: getTenantID(),
      cellInfo: sheetDetails.flatMap((form) => form.cellInfo),
    };

    console.log("Final Form Object:", formObject);

    // const sheetDetails1 = reverseProcess(formObject);

    // console.log("Reverse Form Object :", sheetDetails1);
    // setSheetDetails(sheetDetails1);

    const response = await saveLogbook(formObject);
    if (response?.status === 200) {
      setsnackbarSeverity(); // Clear any previous snackbar severity (might need a value)
      setSnackbarText("Logbook Saved Successfully"); // Set success message for snackbar
      setSnackbarOpen(true); // Open the snackbar to show the message
    } else {
      setsnackbarSeverity("error"); // Clear any previous snackbar severity (might need a value)
      setSnackbarText("Database Error"); // Set success message for snackbar
      setSnackbarOpen(true);
    }
  };
  // function reverseProcess(formObject) {
  //   const cellInfoGroups = {};

  //   // Group cells by row numbers or other specific properties
  //   formObject.cellInfo.forEach((cell) => {
  //     const key = `formId_${cell.rowNum}`; // Use rowNum, formId, or another criterion for grouping

  //     if (!cellInfoGroups[key]) {
  //       cellInfoGroups[key] = {
  //         formId: formObject.formId,
  //         formName: formObject.formName,
  //         userId: formObject.userId,
  //         saveSQL: formObject.saveSQL,
  //         tableSQL: formObject.tableSQL,
  //         deleteSQL: formObject.deleteSQL,
  //         creationDate: formObject.creationDate,
  //         createdUser: formObject.createdUser,
  //         department: formObject.department,
  //         userGroup: formObject.userGroup,
  //         documentId: formObject.documentId,
  //         formatId: formObject.formatId,
  //         versionNumber: formObject.versionNumber,
  //         isActiveForm: formObject.isActiveForm,
  //         tenantId: formObject.tenantId,
  //         cellInfo: [],
  //       };
  //     }

  //     cellInfoGroups[key].cellInfo.push(cell);
  //   });

  //   // Convert the object into an array format
  //   return Object.values(cellInfoGroups);
  // }
  const handleDelete = () => {
    // Reset states
    setIsFileUploaded(false); // Show the file upload component
    setSheetList([]);
    setSelectedSheet(null);
    setSheetDetails([]);
    setDelOpen(false);
  };

  const headerTemplate = (options) => {
    const className = `${options.className} justify-content-space-between`;

    return (
      <div className={className}>
        <div className="flex align-items-center gap-2">
          <Avatar
            size="small"
            shape="circle"
            label="1"
            style={{ backgroundColor: "#3f51b5", color: "white" }} // Indigo background with white text
          />

          <span className="font-bold">{selectedSheet}</span>
        </div>

        <div>
          {/* Red delete icon */}
          <button
            onClick={() => {
              setDelOpen(true);
            }}
            className="p-panel-header-icon p-link mr-2"
            style={{ color: "red" }}
            // onClick={handleDelete}
          >
            <span className="pi pi-trash"></span>
          </button>

          {/* Colorful rectangular View Logbook button */}
          <button
            className="p-button p-link mr-4"
            onClick={() => {
              setLogData([]);

              const updatedSheetDetails = sheetDetails.map((sheet) => {
                // Create a new object with cellData and nullify cellInfo
                const newSheet = { ...sheet, cellData: sheet.cellInfo };
                newSheet.cellInfo = null;
                return newSheet;
              });

              console.log(
                "updatedSheetDetails with cell data : ",
                updatedSheetDetails
              );
              setLogData(updatedSheetDetails);
              setIsViewLogbook(true);
            }}
            style={{
              backgroundColor: "#28a745", // Green background (you can change the color)
              color: "white", // White text color
              padding: "10px 20px", // Padding for the button
              borderRadius: "5px", // Rectangular shape with slightly rounded corners
              border: "none", // No border
              cursor: "pointer", // Pointer cursor on hover
            }}
            // onClick={handleViewLogbook}
          >
            View Logbook
          </button>

          {/* Existing toggler element */}
          {options.togglerElement}
        </div>
      </div>
    );
  };
  const documentHeaderTemplate = (options) => {
    const className = `${options.className} justify-content-space-between`;

    return (
      <div className={className}>
        <div className="flex align-items-center gap-2">
          {/* <Avatar
            // image="https://primefaces.org/cdn/primereact/images/avatar/amyelsner.png"
            size="small"
            shape="circle"
            label="1"
            style={{ backgroundColor: "#3f51b5", color: "white" }} // Indigo background with white text
          /> */}

          <span className="font-bold">{`Document Information for ${selectedSheet}`}</span>
        </div>

        <div>
          {/* Red delete icon */}
          <Button
            label="Export" // Button label
            icon="pi pi-download" // PrimeIcons download icon
            className="p-button p-link mr-4" // Use PrimeReact's built-in class for default styling
            style={{
              backgroundColor: "#003366", // Lighter navy blue color (change as needed)
              color: "white", // White text color
              padding: "10px 20px", // Padding for the button
              borderRadius: "5px", // Rectangular shape with slightly rounded corners
              border: "none", // No border
              cursor: "pointer", // Pointer cursor on hover
            }}
            // onClick={handleViewLogbook} // Uncomment and implement your click handler
          />

          {/* Existing toggler element */}
          {options.togglerElement}
        </div>
      </div>
    );
  };
  return (
    <Container maxWidth="lg">
      {!isFileUploaded ? (
        // Show file upload component if no file uploaded
        <FileUpload
          name="invoice"
          accept="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          customUpload={true}
          uploadHandler={invoiceUploadHandler}
          mode="basic"
          auto={true}
          chooseLabel="Upload Excel"
        />
      ) : (
        // Show the main content after file upload
        <div>
          {/* Dropdown for selecting sheet */}
          {sheetList.length > 0 && (
            <div className="mt-3">
              <Dropdown
                id="sheetDropdown"
                value={selectedSheet}
                options={sheetList.map((sheet) => ({
                  label: sheet,
                  value: sheet,
                }))}
                onChange={(e) => setSelectedSheet(e.value)}
                placeholder="Select a Sheet"
              />
            </div>
          )}

          <br></br>
          {sheetDetails.length > 0 && (
            <div>
              <Panel
                toggleable
                // header={`Document Information for ${selectedSheet}`}
                headerTemplate={documentHeaderTemplate}
              >
                <DocumentForm
                  department={department}
                  setDepartment={setDepartment}
                  group={group}
                  setGroup={setGroup}
                  documentId={documentId}
                  setDocumentId={setDocumentId}
                  formatId={formatId}
                  setFormatId={setFormatId}
                ></DocumentForm>
              </Panel>
              <br></br>
              <Panel toggleable headerTemplate={headerTemplate}>
                <FormGrid
                  data={sheetDetails}
                  setSheetDetails={setSheetDetails}
                />
              </Panel>
              <br></br>
              <Panel
                toggleable={true}
                collapsed={true}
                header={`Logbook Table Query`}
                // headerTemplate={documentHeaderTemplate}
              >
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-start",
                  }}
                >
                  <InputTextarea
                    autoResize
                    placeholder="Table Data Query"
                    value={logTblQuery}
                    onChange={(e) => setLogTblQuery(e.target.value)}
                    rows={3}
                    cols={30}
                    style={{ width: "100%" }} // Make the textarea full width
                  />
                  <br />
                  <Button
                    label="Execute" // Button label
                    className="p-button p-link mr-4" // Use PrimeReact's built-in class for default styling
                    style={{
                      backgroundColor: "#008866", // Desired button color
                      color: "white", // White text color
                      padding: "10px 20px", // Padding for the button
                      borderRadius: "5px", // Rectangular shape with slightly rounded corners
                      border: "none", // No border
                      cursor: "pointer", // Pointer cursor on hover
                      alignSelf: "flex-start", // Align button to the left
                    }}
                    // onClick={handleViewLogbook} // Uncomment and implement your click handler
                  />
                </div>
              </Panel>
              <br></br>
              <Panel
                toggleable={true}
                collapsed={true}
                header={"Logbook Save Query"}
              >
                {/* <PickListDemo
                  data={sheetDetails}
                  textAreaValue={textAreaValue}
                  setTextAreaValue={setTextAreaValue}
                ></PickListDemo> */}
              </Panel>
              <br></br>
              <Panel
                toggleable={true}
                collapsed={true}
                header={"Row Delete Statement"}
              ></Panel>
              <br></br>
              <Button
                onClick={handleSave}
                label="Save" // Button label
                icon="pi pi-save"
                disabled={!department || !documentId || !group || !formatId}
                className="p-button p-link mr-4" // Use PrimeReact's built-in class for default styling
                style={{
                  backgroundColor: "#4169e1", // Desired button color
                  color: "white", // White text color
                  padding: "10px 20px", // Padding for the button
                  borderRadius: "5px", // Rectangular shape with slightly rounded corners
                  border: "none", // No border
                  cursor: "pointer", // Pointer cursor on hover
                  alignSelf: "flex-start", // Align button to the left
                }}
              />
            </div>
          )}
        </div>
      )}
      <div>
        <SnackbarComponent
          openPopup={snackbarOpen} // State to control snackbar open/close
          setOpenPopup={setSnackbarOpen} // Function to update snackbar state
          dialogMessage={snackbarText} // Message to display in the snackbar
          snackbarSeverity={snackbarSeverity} // Severity level of the snackbar (e.g., success, error)
        />
      </div>
      <div>
        <Dialog
          header={selectedSheet}
          visible={isViewLogbook}
          maximizable
          style={{ width: "50vw" }}
          onHide={() => {
            if (!isViewLogbook) return;
            setIsViewLogbook(false);
          }}
        >
          <br></br>
          <LogbookForm logData={logData}></LogbookForm>
          <br></br>
        </Dialog>
        {/* {logData?.length > 0 && <LogbookForm logData={logData}></LogbookForm>} */}

        <CustomDialog
          open={delOpen} // State to control dialog open/close
          setOpen={setDelOpen} // Function to update dialog state
          proceedButtonText={"YES"} // Text for the proceed button
          proceedButtonClick={handleDelete} // Function to call on proceed
          cancelButtonText={"NO"} // Text for the cancel button
        />
      </div>
    </Container>
  );
};

export default ConfigureLogbook;
