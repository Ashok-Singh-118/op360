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
import { Checkbox } from "primereact/checkbox";
import NumberBox from "../components/shared/NumberBox/NumberBox.component";
import CommentBox from "../components/shared/CommentBox/CommentBox.component";
import InputTextBox from "../components/shared/TextBox/InputTextBox.component";
import Image from "../components/shared/Image/Image.component";
import DateTimeField from "../components/shared/DateField/DateTimeField.component";
import TimeField from "../components/shared/DateField/TimeField.component";
import Dropdown from "../components/shared/Dropdown/Dropdown.component";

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

const FormGrid = ({ sheetDetails, setSheetDetails }) => {
  const [checked, setChecked] = useState(false);

  const [visible, setVisible] = useState(false);
  const [clickedCell, setClickedCell] = useState(null);
  const [toggledCell, setToggledCell] = useState(null);
  const [clickedCellForIcon, setClickedCellForIcon] = useState(null);
  const [copyMode, setCopyMode] = useState(false);
  const [copiedCell, setCopiedCell] = useState(null);
  const [pastedCells, setPastedCells] = useState(new Set());
  const [clickedCells, setClickedCells] = useState(new Set()); // Track clicked cells

  const [switchStates, setSwitchStates] = useState({});
  const [showCheckbox, setShowCheckbox] = useState(false); // Controls Checkbox visibility
  const [selectedCells, setSelectedCells] = useState(new Set());
  const [gridProperties, setGridPropertes] = useState({
    maxColNum: 0,
    occupiedGrid: [],
  });

  useEffect(() => {
    const maxColNum = Math.max(
      ...sheetDetails.flatMap((item) =>
        item.cellInfo.map((cell) => cell.colNum)
      )
    );
    const maxRowNum = Math.max(
      ...sheetDetails.flatMap((item) =>
        item.cellInfo.map((cell) => cell.rowNum)
      )
    );
    const occupiedGrid = Array.from({ length: maxRowNum }, () =>
      Array(maxColNum).fill(false)
    );

    sheetDetails.forEach((form) => {
      form.cellInfo.forEach((cell) => {
        // Mark cells as occupied based on their rowNum and colNum
        for (let i = 0; i < cell.rowSpan; i++) {
          for (let j = 0; j < cell.colSpan; j++) {
            const rowIndex = cell.rowNum - 1 + i;
            const colIndex = cell.colNum - 1 + j;

            // Check if the indices are within bounds
            if (rowIndex < maxRowNum && colIndex < maxColNum) {
              occupiedGrid[rowIndex][colIndex] = true;
            }
          }
        }
      });
    });

    setGridPropertes({
      ...gridProperties,
      occupiedGrid: occupiedGrid,
      maxColNum: maxColNum,
    });
  }, []);

  const handleCheckboxChange = (e, cell) => {
    console.log("Checked Cell : ", cell);
    const updatedSelectedCells = new Set(selectedCells);

    if (e.checked) {
      updatedSelectedCells.add(cell.cellId); // Add to selected if checked
    } else {
      updatedSelectedCells.delete(cell.cellId); // Remove from selected if unchecked
    }

    console.log("selected Note : ", updatedSelectedCells);
    setSelectedCells(updatedSelectedCells);
    handleSwitchOff(updatedSelectedCells);
  };

  // Function to handle when the switch is toggled off
  const handleSwitchOff = (selectedCells) => {
    if (checkIfAnySwitchIsOn(switchStates)) {
      console.log("States : ", switchStates);

      console.log("Selected Cells Main : ", Array.from(selectedCells).length);
      console.log("Selected Cells Main Not Length : ", selectedCells);

      // if (Array.from(selectedCells).length === 0) {
      //   return;
      // }

      const selectedCellObjects = Array.from(selectedCells)
        .map((cellId) => {
          const cell = sheetDetails
            .flatMap((form) => form.cellInfo)
            .find((cell) => cell.cellId === cellId);

          // Add dependent: true if the cell exists and matches the condition
          if (cell) {
            return {
              ...cell,
              dependent: true,
            };
          }
          return null; // Handle cases where the cell is not found
        })
        .filter(Boolean); // Remove any null values from the resulting array

      console.log("Selected Cells:", selectedCellObjects);

      const updatedSheetDetailsWithDependentFields = sheetDetails.map(
        (form) => {
          return {
            ...form,
            cellInfo: form.cellInfo.map((cell) => {
              if (cell.cellId === switchStates.toggledCellId) {
                // Update dependentFields and dependent only for toggledCellId
                return {
                  ...cell,
                  dependentFields: selectedCellObjects,
                  // dependent: true, // Set `dependent` to true for toggled cell
                };
              } else if (selectedCells.has(cell.cellId)) {
                // Set `dependent: true` for other selected cells without modifying `dependentFields`
                return {
                  ...cell,
                  dependent: true,
                };
              }
              return cell; // Return the original object if no condition matches
            }),
          };
        }
      );

      console.log(
        "updatedSheetDetailsWithDependentFields ",
        updatedSheetDetailsWithDependentFields
      );

      setSheetDetails(updatedSheetDetailsWithDependentFields);
      // setSelectedCells(new Set());
    }
  };

  // Function to check if any switch is ON
  const checkIfAnySwitchIsOn = (updatedSwitchStates) => {
    return Object.values(updatedSwitchStates).includes(true);
  };

  const handleCopyCell = (cell) => {
    setCopiedCell(cell);
    setCopyMode(true);
    console.log("Copied Cell:", cell);
  };

  const handlePasteCell = (cell) => {
    console.log("copied cell: ", copiedCell, " css: ", copiedCell?.cellCSS);

    if (copyMode && copiedCell) {
      const updatedCell = {
        ...cell,
        cellCSS: copiedCell.cellCSS,
      };

      const updatedData = sheetDetails.map((form) => ({
        ...form,
        cellInfo: form.cellInfo.map((c) =>
          c.cellId === cell.cellId ? updatedCell : c
        ),
      }));

      setSheetDetails(updatedData);

      // Update pasted cells immutably
      setPastedCells((prev) => new Set([...prev, cell.cellId]));

      console.log("Updated Cell:", updatedCell);
      console.log("Pasted to Cell:", cell);
    }
  };

  const handleCancelCopyMode = () => {
    setCopyMode(false);
    setCopiedCell(null);
    setPastedCells(new Set());
  };

  useEffect(() => {
    console.log("clicked Cell In UseEffect : ", clickedCell);
    if (clickedCell) {
      const updatedData = sheetDetails.map((form) => ({
        ...form,
        cellInfo: form.cellInfo.map((cell) =>
          cell.cellId === clickedCell.cellId ? clickedCell : cell
        ),
      }));

      if (JSON.stringify(updatedData) !== JSON.stringify(sheetDetails)) {
        setSheetDetails(updatedData);
      }
      if (clickedCellForIcon) {
        setClickedCells((prev) => new Set(prev).add(clickedCellForIcon.cellId)); // Mark cell as clicked
      }
    }
  }, [clickedCell, sheetDetails, setSheetDetails, clickedCellForIcon]);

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
            gridTemplateColumns: `repeat(${gridProperties?.maxColNum}, 1fr)`,
            gap: 0.2,
            padding: "1px",
          }}
        >
          {sheetDetails.map((form, formIndex) =>
            form.cellInfo.map((cell, cellIndex) => {
              const parsedStyles = parseCssString(cell.cellCSS);

              const isPasted = pastedCells.has(cell.cellId);
              const isClicked = clickedCells.has(cell.cellId);

              return (
                <Paper
                  key={`${formIndex}-${cellIndex}`}
                  elevation={3}
                  sx={{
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
                >
                  {`${cell.aliasId}(${cell.cellId})`}
                  {!copyMode && (
                    <>
                      {!showCheckbox && (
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
                      )}
                      {!showCheckbox && (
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
                      )}

                      <InputSwitch
                        checked={switchStates[cell.cellId] || false} // Default to false if not set
                        size="small"
                        disabled={
                          showCheckbox && cell.cellId !== toggledCell?.cellId
                        }
                        style={{
                          position: "absolute",
                          top: "2px",
                          left: "5px",
                          cursor: "pointer",
                        }}
                        onChange={(e) => {
                          const newSwitchStates = {
                            ...switchStates,
                            [cell.cellId]: e.value, // Update state for this specific cell
                            toggledCellId: cell.cellId,
                          };
                          setSwitchStates(newSwitchStates);
                          setToggledCell(cell);
                          // Check if any switch is on, update showCheckbox accordingly
                          const updatedSelectedCells = new Set(selectedCells); // Make a copy of selectedCells

                          if (
                            cell.dependentFields &&
                            Array.isArray(cell.dependentFields)
                          ) {
                            cell.dependentFields.forEach((field) => {
                              if (field.cellId) {
                                updatedSelectedCells.add(field.cellId); // Add dependent field's cellId to the set
                              }
                            });
                          }
                          setSelectedCells(updatedSelectedCells);
                          console.log(
                            "cell for check box fill : ",
                            updatedSelectedCells
                          );
                          setShowCheckbox(
                            checkIfAnySwitchIsOn(newSwitchStates)
                          );

                          console.log(
                            `CellId: ${cell.cellId}, Switch is now: ${
                              e.value ? "On" : "Off"
                            }`
                          );

                          // If switch is turned off, handle the selected cells logic
                          if (!e.value) {
                            // handleSwitchOff();
                            setSwitchStates({});
                            setSelectedCells(new Set());
                          }
                        }}
                      />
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

                  {showCheckbox && cell.cellId === toggledCell?.cellId && (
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
                          setToggledCell(null);
                          // handleSwitchOff();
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
                  )}

                  {showCheckbox && cell.cellId !== toggledCell?.cellId && (
                    <Checkbox
                      checked={selectedCells.has(cell.cellId)} // Check if cell is selected
                      style={{
                        position: "absolute",
                        bottom: "5px",
                        left: "5px",
                        cursor: "pointer",
                      }}
                      onChange={(e) => handleCheckboxChange(e, cell)} // Handle checkbox change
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
                  {cell.editable && cell.fieldType === "Number" && (
                    <NumberBox
                      label={cell.aliasId}
                      value={cell.value}
                      disabled={cell.disabled}
                      // onNumberChange={(e) =>
                      //   onNumberChange(e, elem, gridDataTest, setGridDataTest)
                      // }
                      required={cell.requiredfield}
                      max={cell.maxVal}
                      min={cell.minVal}
                    />
                  )}
                  {cell.editable && cell.fieldType === "CommentBox" && (
                    <CommentBox
                      label={cell.aliasId}
                      value={cell.value}
                      // onCommentChange={(e) =>
                      //   onCommentChange(e, cell, gridDataTest, setGridDataTest)
                      // }
                      required={cell.requiredfield}
                    />
                  )}
                  {cell.editable && cell.fieldType === "Text" && (
                    <InputTextBox
                      // label={elem.aliasId}
                      // value={elem.value}
                      // disabled={elem.disabled}
                      // required={elem.requiredfield}
                      elem={cell}
                      // onTextChange={(e) =>
                      //   onTextChange(
                      //     e,
                      //     elem,
                      //     gridDataTest,
                      //     setGridDataTest,
                      //     pollObj,
                      //     setPollObj
                      //   )
                      // }
                    />
                  )}
                  {cell.fieldType === "Button" && (
                    <Button
                      variant="contained"
                      color="primary"
                      // endIcon={values.isPlay ? <PauseIcon /> : <PlayArrowIcon />}
                      // onClick={(e) =>
                      //   handleButtonClick(
                      //     e,
                      //     elem,
                      //     gridDataTest,
                      //     setGridDataTest,
                      //     pollObj,
                      //     setPollObj
                      //   )
                      // }
                    >
                      {cell.buttonKeyValue}
                    </Button>
                  )}
                  {cell.fieldType === "Image" && (
                    <Image
                      elem={cell}
                      height={30}
                      // width={elem.imgWidth}
                      width={30}
                    />
                  )}
                  {cell.editable && cell.fieldType === "Dropdown" && (
                    <Dropdown
                      elem={cell}
                      //  onCellValueChange={(e) =>
                      //    onCellValueChange(
                      //      e,
                      //      elem,
                      //      gridDataTest,
                      //      setGridDataTest,
                      //      pollObj,
                      //      setPollObj
                      //    )
                      //  }
                    />
                  )}
                  {cell.editable && cell.fieldType === "DateTime" && (
                    <DateTimeField
                      elem={cell}
                      // onDateTimeChange={(e) =>
                      //   onDateTimeChange(e, elem, gridDataTest, setGridDataTest)
                      // }
                    />
                  )}
                  {cell.fieldType === "Time" && <TimeField elem={cell} />}

                  {cell.editable && cell.fieldType === "Boolean" && (
                    <Checkbox
                      title={cell.aliasId}
                      checked={cell.tickVal || false}
                      // onChange={(e) =>
                      //   onBooleanChange(e, elem, gridDataTest, setGridDataTest)
                      // }
                      required={cell.requiredfield}
                      // disabled={!elem.editable || elem.disabled}
                    />
                  )}
                  {cell.fieldType === "URL" && (
                    <Button
                      iconPos="right"
                      icon={"pi pi-external-link"}
                      label={cell.url}
                      link
                      onClick={() =>
                        window.open(`http://${cell.url}`, "_blank")
                      }
                    />
                  )}
                </Paper>
              );
            })
          )}
          {/* {gridProperties?.occupiedGrid.map((row, rowIndex) =>
            row.map((isOccupied, colIndex) => {
              if (!isOccupied) {
                return (
                  <Paper
                    key={`empty-${rowIndex}-${colIndex}`}
                    elevation={0} // No shadow for empty cells
                    sx={{
                      gridColumn: `span ${colIndex + 1}`,
                      gridRow: `span ${rowIndex + 1}`,
                      gridColumnStart: colIndex + 1,
                      gridRowStart: rowIndex + 1,
                      padding: "35px",
                      textAlign: "center",
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      position: "relative",
                      border: "2px",
                      // borderColor: "black",
                      //backgroundColor: "red", // Light background for empty cells
                      boxShadow: 2,
                    }}
                  />
                );
              }
              return null; // Return null for occupied spaces
            })
          )} */}
        </Box>
        <Dialog
          header={
            <>
              <h3>
                {clickedCell?.aliasId} ({clickedCell?.cellId})
              </h3>
            </>
          }
          maximizable
          blockScroll
          visible={visible}
          style={{ width: "50vw" }}
          onHide={() => {
            setVisible(false);
            setClickedCell(null);
            setToggledCell(null);
            setSwitchStates({});
            setShowCheckbox(false);
            handleCancelCopyMode();
            setSelectedCells(new Set());
          }}
        >
          <FormDesign
            cell={clickedCell}
            setClickedCell={setClickedCell}
            setVisible={setVisible}
            setClickedCellForIcon={setClickedCellForIcon}
            clickedCellForIcon={clickedCellForIcon}
            setShowCheckbox={setShowCheckbox}
            setSwitchStates={setSwitchStates}
            setToggledCell={setToggledCell}
            setSelectedCells={setSelectedCells}
          />
        </Dialog>
      </div>
    </>
  );
};

export default FormGrid;
