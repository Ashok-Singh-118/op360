import { Grid, Paper, Box } from "@mui/material";
import { Dialog } from "primereact/dialog";
import { useEffect, useState } from "react";
import FormDesign from "./FormDesign";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import ContentPasteIcon from "@mui/icons-material/ContentPaste";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { Button } from "primereact/button";
import { InputSwitch } from "primereact/inputswitch";
import DateField from "../components/shared/DateField/DateField.component";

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
  const [checked, setChecked] = useState(false);
  const [visible, setVisible] = useState(false);
  const [clickedCell, setClickedCell] = useState(null);
  const [clickedCellForIcon, setClickedCellForIcon] = useState(null);
  const [copyMode, setCopyMode] = useState(false);
  const [copiedCell, setCopiedCell] = useState(null);
  const [pastedCells, setPastedCells] = useState(new Set());
  const [clickedCells, setClickedCells] = useState(new Set()); // Track clicked cells

  const maxColNum = Math.max(
    ...data.flatMap((item) => item.cellInfo.map((cell) => cell.colNum))
  );
  console.log("maxColSpan : ", maxColNum);
  const maxRowNum = Math.max(
    ...data.flatMap((item) => item.cellInfo.map((cell) => cell.rowNum))
  );

  const handleCopyCell = (cell) => {
    setCopiedCell(cell);
    setCopyMode(true);
    console.log("Copied Cell:", cell);
  };

  const handlePasteCell = (cell) => {
    console.log("copied cell : ", copiedCell, " css : ", copiedCell.cellCSS);
    if (copyMode && copiedCell) {
      const updatedCell = {
        ...cell,
        cellCSS: copiedCell.cellCSS,
      };

      const updatedData = data.map((form) => ({
        ...form,
        cellInfo: form.cellInfo.map((c) =>
          c.cellId === cell.cellId ? updatedCell : c
        ),
      }));

      setSheetDetails(updatedData);
      setPastedCells((prev) => new Set(prev).add(cell.cellId));
      console.log("Updated  Cell:", updatedCell);
      console.log("Pasted to Cell:", cell);
    }
  };

  const handleCancelCopyMode = () => {
    setCopyMode(false);
    setCopiedCell(null);
    setPastedCells(new Set());
  };

  useEffect(() => {
    if (clickedCell) {
      const updatedData = data.map((form) => ({
        ...form,
        cellInfo: form.cellInfo.map((cell) =>
          cell.cellId === clickedCell.cellId ? clickedCell : cell
        ),
      }));

      if (JSON.stringify(updatedData) !== JSON.stringify(data)) {
        setSheetDetails(updatedData);
      }
      if (clickedCellForIcon) {
        setClickedCells((prev) => new Set(prev).add(clickedCellForIcon.cellId)); // Mark cell as clicked
      }
    }
  }, [clickedCell, data, setSheetDetails, clickedCellForIcon]);

  return (
    <>
      {copyMode && (
        <Button
          label="Cancel Copy Mode"
          icon="pi pi-times"
          onClick={handleCancelCopyMode}
          style={{
            marginTop: "20px",
            backgroundColor: "#f44336",
            color: "white",
            border: "none",
            padding: "10px 20px",
            borderRadius: "4px",
            fontWeight: "bold",
          }}
        />
      )}
      <div>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: `repeat(${maxColNum}, 1fr)`,
            gap: 0.2,
            padding: "1px",
          }}
        >
          {data.map((form, formIndex) =>
            form.cellInfo.map((cell, cellIndex) => {
              const parsedStyles = parseCssString(cell.cellCSS);

              const isPasted = pastedCells.has(cell.cellId);
              const isClicked = clickedCells.has(cell.cellId); // Check if cell is clicked

              return (
                <Paper
                  key={`${formIndex}-${cellIndex}`}
                  elevation={3}
                  sx={{
                    // cursor: "pointer",
                    gridColumn: `span ${cell.colSpan}`,
                    gridRow: `span ${cell.rowSpan}`,
                    padding: "20px",
                    textAlign: "center",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    position: "relative",
                    ...parsedStyles,
                    ...(isPasted ? { backgroundColor: "#c8e6c9" } : {}),
                  }}
                  // onClick={() => {
                  //   if (copyMode) {
                  //     // handlePasteCell(cell);
                  //   } else {
                  //     setClickedCell(cell);
                  //     // setClickedCellForIcon(cell);
                  //     setVisible(true);
                  //     console.log("Clicked Cell : ", cell);
                  //   }
                  // }}
                >
                  {`${cell.aliasId}(${cell.cellId})`}

                  {!copyMode && (
                    <>
                      <i
                        className="pi pi-clone"
                        style={{
                          position: "absolute",
                          top: "5px",
                          right: "5px",
                          cursor: "pointer",
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopyCell(cell);
                        }}
                      ></i>

                      <i
                        className="pi pi-cog"
                        onClick={() => {
                          if (copyMode) {
                            // handlePasteCell(cell);
                          } else {
                            setClickedCell(cell);
                            // setClickedCellForIcon(cell);
                            setVisible(true);
                            console.log("Clicked Cell : ", cell);
                          }
                        }}
                        style={{
                          position: "absolute",
                          top: "30px",
                          right: "5px",
                          cursor: "pointer",
                        }}
                        // onClick={(e) => {
                        //   e.stopPropagation();
                        //   handleCopyCell(cell);
                        // }}
                      ></i>

                      <InputSwitch
                        checked={checked}
                        size="small"
                        style={{
                          position: "absolute",
                          top: "30px",
                          left: "5px",
                          cursor: "pointer",
                        }}
                        // onChange={(e) => {
                        //   setChecked(e.value);
                        //   // setClickedCell(cell);
                        // }}
                        // onClick={(e) => {
                        //   setClickedCell(cell);
                        // }}
                      ></InputSwitch>
                    </>
                  )}

                  {copyMode &&
                    copiedCell?.cellId !== cell.cellId &&
                    !isPasted && (
                      <ContentPasteIcon
                        fontSize=""
                        sx={{
                          position: "absolute",
                          top: "5px",
                          right: "5px",
                          cursor: "pointer",
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePasteCell(cell);
                          // setClickedCell(cell)
                          setClickedCellForIcon(cell);
                        }}
                      />
                    )}

                  {/* Display Completed Icon if the cell has been clicked */}
                  {/* {(isPasted || isClicked) && ( */}
                  {(isPasted || isClicked) && (
                    <CheckCircleIcon
                      fontSize=""
                      sx={{
                        position: "absolute",
                        top: "5px",
                        left: "5px",
                        color: "green",
                      }}
                    />
                  )}

                  {cell.fieldType === "Date" && (
                    <>
                      <DateField
                        elem={cell}
                        // onDateChange={(e) =>
                        //   onDateChange(e, elem, gridDataTest, setGridDataTest)
                        // }
                      />
                    </>
                  )}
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
          onHide={() => {
            setVisible(false);
            handleCancelCopyMode();
          }}
        >
          <FormDesign
            cell={clickedCell}
            setClickedCell={setClickedCell}
            setVisible={setVisible}
            setClickedCellForIcon={setClickedCellForIcon}
            clickedCellForIcon={clickedCellForIcon}
          />
        </Dialog>
      </div>
    </>
  );
};

export default FormGrid;
