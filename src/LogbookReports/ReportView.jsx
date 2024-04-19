import React, { useEffect, useState } from "react";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";

export default function ReportView() {
  const creator = "info@greenwave.co.in";
  // ["avrajit.roy@greenwave.co.in"]);
  const [availableReport, setAvailableReport] = useState([]);

  const availableReportUrl =
    "http://localhost:8081/logbook/userwisereport?userId=";

  useEffect(() => {
    fetchUserWiseReport();
  }, []);

  const fetchUserWiseReport = async () => {
    try {
      await fetch(availableReportUrl + creator)
        .then((response) => response.json())
        .then((data) => {
          console.log("UserWiseReport : ", data.payload);
          setAvailableReport(data.payload);
        });
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div>
      <h3>Logbook Report View</h3>
      <DataTable
        value={availableReport}
        // selectionMode={"radiobutton"}
        // selection={selectedUsers}
        // onSelectionChange={(e) => setSelectedUsers(e.value)}
        dataKey="id"
        tableStyle={{ minWidth: "50rem" }}
      >
        <Column field="reportName" header="Report Name" />
        <Column field="formName" header="Form Name" />
        <Column field="versionNumber" header="Form Version" />
      </DataTable>
    </div>
  );
}
