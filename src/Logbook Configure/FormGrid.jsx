import { Grid, Paper, Box } from "@mui/material";
import { Dialog } from "primereact/dialog";
import { useEffect, useState } from "react";
import FormDesign from "./FormDesign";
const parseCssString = (cssString) => {
  return cssString
    ? cssString.split(";").reduce((acc, rule) => {
        const [property, value] = rule.split(":");
        if (property && value) {
          acc[property.trim()] = value.trim();
        }
        return acc;
      }, {})
    : {};
};

const FormGrid = ({ data, setSheetDetails }) => {
  const [visible, setVisible] = useState(false);
  const [clickedCell, setClickedCell] = useState(null);

  // Calculate the maximum colspan (this will represent 100% width)
  const maxColSpan = Math.max(
    ...data.flatMap((item) => item.cellInfo.map((cell) => cell.colSpan))
  );
  // Calculate the maximum rowspan (for proper height handling)
  const maxRowSpan = Math.max(
    ...data.flatMap((item) => item.cellInfo.map((cell) => cell.rowSpan))
  );

  useEffect(() => {
    if (clickedCell) {
      // Only update if the clicked cell has changed
      const updatedData = data.map((form) => ({
        ...form,
        cellInfo: form.cellInfo.map((cell) =>
          cell.cellId === clickedCell.cellId ? clickedCell : cell
        ),
      }));

      // Ensure we only update the state when there's a change
      if (JSON.stringify(updatedData) !== JSON.stringify(data)) {
        setSheetDetails(updatedData); // Update the main sheetDetails state
      }
    }
  }, [clickedCell, data, setSheetDetails]);

  return (
    <div>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: `repeat(${maxColSpan}, 1fr)`,
          gap: 0.2,
          padding: "1px",
        }}
      >
        {data.map((form, formIndex) =>
          form.cellInfo.map((cell, cellIndex) => {
            const parsedStyles = parseCssString(cell.cellCSS); // Parse the cellCss

            return (
              <Paper
                key={`${formIndex}-${cellIndex}`}
                elevation={3}
                sx={{
                  gridColumn: `span ${cell.colSpan}`, // Handle column span dynamically
                  gridRow: `span ${cell.rowSpan}`, // Handle row span dynamically
                  padding: "20px",
                  textAlign: "center",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  ...parsedStyles, // Apply parsed CSS styles dynamically
                }}
                onClick={() => {
                  setClickedCell(cell);
                  setVisible(true);
                  console.log("Clicked Cell : ", cell);
                }}
                // style={{ cursor: "pointer" }}
              >
                {/* Display aliasId or cellId */}
                {cell.aliasId || cell.cellId}
              </Paper>
            );
          })
        )}
      </Box>

      <Dialog
        header={
          <>
            <h3>
              {clickedCell?.aliasId} ({clickedCell?.cellId})
            </h3>
          </>
        }
        visible={visible}
        style={{ width: "50vw" }}
        onHide={() => setVisible(false)}
      >
        <FormDesign
          cell={clickedCell}
          setClickedCell={setClickedCell}
          setVisible={setVisible}
        />
      </Dialog>
    </div>
  );
};

export default FormGrid;
