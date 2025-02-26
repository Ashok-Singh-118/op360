import React from "react";
import { utils, writeFile } from "xlsx";
import { Button } from "primereact/button";

const ExcelDownloader = ({ data }) => {
  const handleDownload = () => {
    const maxRows = Math.max(
      ...data.map((row) =>
        row.cellInfo.reduce((acc, cell) => Math.max(acc, cell.rowNum), 0)
      )
    );
    const maxCols = Math.max(
      ...data.map((row) =>
        row.cellInfo.reduce(
          (acc, cell) => Math.max(acc, cell.colNum + (cell.colSpan || 1) - 1),
          0
        )
      )
    );

    const sheetData = Array.from({ length: maxRows }, () =>
      new Array(maxCols).fill("")
    );
    const mergedCells = [];

    data.forEach((row) => {
      row.cellInfo.forEach((cell) => {
        const rowIndex = cell.rowNum - 1;
        let colIndex = cell.colNum - 1;

        while (sheetData[rowIndex][colIndex] !== "") colIndex++;
        sheetData[rowIndex][colIndex] = cell.aliasId || "";

        if (cell.colSpan > 1 || cell.rowSpan > 1) {
          mergedCells.push({
            s: { r: rowIndex, c: colIndex },
            e: {
              r: rowIndex + (cell.rowSpan || 1) - 1,
              c: colIndex + (cell.colSpan || 1) - 1,
            },
          });
        }
      });
    });

    const worksheet = utils.aoa_to_sheet(sheetData);
    worksheet["!merges"] = mergedCells;

    const workbook = utils.book_new();
    utils.book_append_sheet(workbook, worksheet, "Sheet1");
    writeFile(workbook, "SheetDetails.xlsx");
  };

  return (
    <Button
      size="small"
      icon="pi pi-download"
      label="Excel"
      className="p-button-raised p-button-secondary"
      onClick={handleDownload}
    />
  );
};

export default ExcelDownloader;
