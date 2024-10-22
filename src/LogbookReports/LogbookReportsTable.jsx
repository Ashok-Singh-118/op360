import React, { useState, useRef } from "react";
import { DataTable } from "primereact/datatable"; // Importing DataTable component from PrimeReact
import { Column } from "primereact/column"; // Importing Column component from PrimeReact
import { Button } from "primereact/button"; // Importing Button component from PrimeReact
import { Tooltip } from "primereact/tooltip"; // Importing Tooltip component for hints
import "primeicons/primeicons.css"; // PrimeReact icons CSS
import "primereact/resources/themes/saga-blue/theme.css"; // PrimeReact theme CSS
import "primereact/resources/primereact.min.css"; // PrimeReact main CSS

export default function LogbookReportsTable({ allLogbookReports }) {
  const dt = useRef(null); // Create a reference for the DataTable, used to export data later

  // Create columns for the table by using the keys from the first report object
  const cols = Object.keys(allLogbookReports[0]).map((key) => ({
    field: key, // Field is the data key (e.g., report ID, date, etc.)
    header: key.charAt(0).toUpperCase() + key.slice(1), // Capitalize the first letter of the column name
  }));

  // Prepare column data for export in CSV/PDF formats
  const exportColumns = cols.map((col) => ({
    title: col.header, // Title for the exported file (same as column header)
    dataKey: col.field, // The field to be included in the exported data
  }));

  // Export the data as CSV file (selectionOnly decides if we export only selected rows)
  const exportCSV = (selectionOnly) => {
    dt.current.exportCSV({ selectionOnly }); // Uses DataTable's export function
  };

  // Export the data as a PDF file using jsPDF and autoTable
  const exportPdf = () => {
    import("jspdf").then((jsPDF) => {
      import("jspdf-autotable").then(() => {
        const doc = new jsPDF.default(0, 0); // Create a new PDF document

        doc.autoTable(exportColumns, allLogbookReports); // Add table data to the PDF
        doc.save("logbookReports.pdf"); // Save the PDF with the name "logbookReports.pdf"
      });
    });
  };

  // Export the data as an Excel file using xlsx library
  const exportExcel = () => {
    import("xlsx").then((xlsx) => {
      const worksheet = xlsx.utils.json_to_sheet(allLogbookReports); // Convert the logbook reports to a sheet format
      const workbook = { Sheets: { data: worksheet }, SheetNames: ["data"] }; // Create a workbook with a sheet
      const excelBuffer = xlsx.write(workbook, {
        bookType: "xlsx",
        type: "array",
      });

      saveAsExcelFile(excelBuffer, "logbookReports"); // Save the file
    });
  };

  // Helper function to save the Excel file to the user's device
  const saveAsExcelFile = (buffer, fileName) => {
    import("file-saver").then((module) => {
      if (module && module.default) {
        let EXCEL_TYPE =
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8"; // MIME type for Excel files
        let EXCEL_EXTENSION = ".xlsx"; // File extension
        const data = new Blob([buffer], { type: EXCEL_TYPE }); // Create a Blob object from the buffer

        module.default.saveAs(
          data,
          fileName + "_export_" + new Date().getTime() + EXCEL_EXTENSION // Save the file with a unique timestamp
        );
      }
    });
  };

  // Header that contains export buttons for CSV, Excel, and PDF
  const header = (
    <div className="flex align-items-center justify-content-end gap-2">
      <Button
        type="button"
        icon="pi pi-file" // Icon for CSV
        rounded
        onClick={() => exportCSV(false)} // Exports all rows as CSV
        data-pr-tooltip="CSV" // Tooltip text for CSV button
        tooltip="CSV" // Tooltip hint
      />
      <Button
        type="button"
        icon="pi pi-file-excel" // Icon for Excel
        severity="success"
        rounded
        onClick={exportExcel} // Export data to Excel format
        data-pr-tooltip="XLS" // Tooltip text for Excel button
        tooltip="XLS" // Tooltip hint
      />
      <Button
        type="button"
        icon="pi pi-file-pdf" // Icon for PDF
        severity="warning"
        rounded
        onClick={exportPdf} // Export data to PDF format
        data-pr-tooltip="PDF" // Tooltip text for PDF button
        tooltip="PDF" // Tooltip hint
      />
    </div>
  );

  return (
    <div className="card">
      {/* Tooltip for export buttons */}
      <Tooltip target=".export-buttons>button" position="bottom" />

      {/* DataTable component for displaying logbook reports */}
      <DataTable
        ref={dt} // Assigning the reference to the DataTable for exporting purposes
        value={allLogbookReports} // Data to be displayed in the table
        showGridlines // Show gridlines for better readability
        tableStyle={{ fontSize: "0.8rem" }} // Smaller font size for compact display
        className="UserInfoTableStyle HeaderStyle HeaderColor" // Custom styles for table
        header={header} // Header with export buttons
      >
        {/* Mapping through each column and creating a <Column> for each key */}
        {cols.map((col, index) => (
          <Column
            key={index} // Unique key for each column
            field={col.field} // Field name corresponding to the column
            header={col.header} // Header text for the column
            sortable // Allows sorting by this column
            filterField={col.field} // Field for filtering
            filter // Enables filtering for this column
          />
        ))}
      </DataTable>
    </div>
  );
}
