import React, { useRef, useState, useEffect } from "react";
import { Toast } from "primereact/toast";
import { FileUpload } from "primereact/fileupload";
import { Dropdown } from "primereact/dropdown"; // Import Dropdown

import axios from "axios";
import FormGrid from "./FormGrid";

const ConfigureLogbook = () => {
  const toast = useRef(null);
  const [sheetList, setSheetList] = useState([]); // State for storing sheet list
  const [selectedSheet, setSelectedSheet] = useState(null); // State for selected sheet
  const [allSheet, setAllSheet] = useState(null);
  const [sheetDetails, setSheetDetails] = useState([]);
  const invoiceUploadHandler = ({ files }) => {
    const [file] = files;
    uploadInvoice(file);
  };

  const uploadInvoice = async (invfile) => {
    const file = new FormData();
    file.append("file", invfile);

    try {
      const response = await axios.post(
        "http://localhost:9090/logbook/uploadExcelFile",
        file,
        {
          headers: {
            Authorization: `Bearer ${sessionStorage.getItem("token")}`,
          },
        }
      );

      const sheetList = Object.keys(response.data);
      setAllSheet(response.data);
      setSheetList(sheetList); // Set the sheet list from response
      console.log("log Response : ", response.data);
      console.log("Keys : ", sheetList);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (allSheet && selectedSheet != null && allSheet[selectedSheet]) {
      setSheetDetails(allSheet[selectedSheet]);
    }
  }, [selectedSheet, allSheet]);

  return (
    <div>
      <center>
        <Toast ref={toast}></Toast>

        <FileUpload
          name="invoice"
          accept="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" // Corrected accept type for xlsx
          customUpload={true}
          uploadHandler={invoiceUploadHandler}
          mode="basic"
          auto={true}
          chooseLabel="Upload Excel"
        />

        {/* Dropdown for selecting sheet */}
        {sheetList.length > 0 && (
          <div className="mt-3">
            <label htmlFor="sheetDropdown">Select Sheet:</label>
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
        <br></br>
        {sheetDetails.length > 0 && (
          <div>
            <center>
              <FormGrid data={sheetDetails} setSheetDetails={setSheetDetails} />
            </center>
          </div>
        )}
      </center>
    </div>
  );
};

export default ConfigureLogbook;
