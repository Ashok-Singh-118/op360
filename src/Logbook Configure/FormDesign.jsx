import React, { useEffect, useState } from "react";
import { InputText } from "primereact/inputtext";
import { Dropdown } from "primereact/dropdown";
import { ToggleButton } from "primereact/togglebutton";
import { InputNumber } from "primereact/inputnumber";
import { Button } from "primereact/button";
import { Chip, Divider } from "@mui/material";

import { FileUpload } from "primereact/fileupload";
import { Calendar } from "primereact/calendar";
import { InputTextarea } from "primereact/inputtextarea";

const FormDesign = ({ cell, setClickedCell, setVisible }) => {
  // States and their setters
  const [cellName, setCellName] = useState("");
  // const [fieldType, setFieldType] = useState("Text");
  const [isJsonValid, setIsJsonValid] = useState(false);
  const [editable, setEditable] = useState(false);
  const [required, setRequired] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [colSpan, setColSpan] = useState(1);
  const [rowSpan, setRowSpan] = useState(1);
  const [valueExpression, setValueExpression] = useState("");
  const [cellUpdateSQL, setCellUpdateSQL] = useState("");
  const [cellCSS, setCellCSS] = useState("");
  const [selectedFieldType, setSelectedFieldType] = useState(null);
  const [formValues, setFormValues] = useState({
    // minVal: cell.numMinVal || -999, // Default value for minVal
    // maxVal: cell.numMaxVal || 999,
    // datepattern: "dd/MM/yyyy",
  });
  const [imagePreview, setImagePreview] = useState(null); // State for image preview

  // Field types
  const fieldTypes = [
    { label: "Text", value: "Text" },
    { label: "Number", value: "Number" },
    { label: "Date", value: "Date" },
    { label: "CommentBox", value: "CommentBox" },
    { label: "Dropdown", value: "Dropdown" },
    { label: "Boolean", value: "Boolean" },
    { label: "DateTime", value: "DateTime" },
    { label: "Button", value: "Button" },
    { label: "URL", value: "URL" },
    { label: "File", value: "File" },
    { label: "Time", value: "Time" },
    { label: "REST API", value: "API" },
    { label: "Image", value: "Image" },
  ];

  useEffect(() => {
    if (cell) {
      setCellName(cell.aliasId || "");
      setSelectedFieldType(cell.fieldType || null);
      setEditable(cell.editable || false);
      setRequired(cell.requiredField || false);
      setColSpan(cell.colSpan || 1);
      setRowSpan(cell.rowSpan || 1);
      setCellCSS(cell.cellCSS || "");

      // Initialize formValues based on the cell object or fallback to defaults
      setFormValues({
        minVal: cell.numMinVal !== null ? cell.numMinVal : -999,
        maxVal: cell.numMaxVal !== null ? cell.numMaxVal : 999,
        datepattern: cell.datePattern || "dd/MM/yyyy",
        imgHeight: cell.imgHeight !== null ? cell.imgHeight : 0,
        imgWidth: cell.imgWidth !== null ? cell.imgWidth : 0,
        apiUrl: cell.apiUrl || "",
        apiBody: cell.apiBody || "",
        apiMethod: cell.apiMethod || null,
        buttonKey: cell.buttonKeyValue || "",
        selectedIcon: cell.buttonIcon || null,
        // Additional fields
        numDecimalPoint:
          cell.numDecimalPoint !== null ? cell.numDecimalPoint : 0,
        dbColName: cell.dbColName || "",
        depSql: cell.depSql || "",
        imagePath: cell.imagePath || "",
        componentCss: cell.componentCss || "",
        saveSql: cell.saveSql || "",
        ajaxUpdateStr: cell.ajaxUpdateStr || "",
        autoRefresh: cell.autoRefresh || false,
        refreshInterval:
          cell.refreshInterval !== null ? cell.refreshInterval : 0,
        versionNumber: cell.versionNumber || 0,
        expressionField: cell.expressionField || false,
        disabledExpression: cell.disabledExpression || null,
        disabledExpType: cell.disabledExpType || false,
        pollStartExpType: cell.pollStartExpType || false,
        pollStartExpression: cell.pollStartExpression || null,
        pollStopExpType: cell.pollStopExpType || false,
        pollStopExpression: cell.pollStopExpression || null,
        buttonArguments: cell.buttonArguments || "",
        buttonLogic: cell.buttonLogic || "",
        buttonClassName: cell.buttonClassName || "",
        buttonType: cell.buttonType || "",
        globalSql: cell.globalSql || "",
        fileContent: cell.fileContent || null,
        drpItems: cell.drpItems || [],
        url: cell.url || "",
      });

      // If there's an image path, set the preview for the image
      if (cell.imagePath) {
        setImagePreview(cell.imagePath);
      }
    }
  }, [cell]);

  // Handlers for updating state
  const handleCellNameChange = (e) => setCellName(e.target.value);
  // const handleFieldTypeChange = (e) => setFieldType(e.value);
  const handleEditableChange = (e) => setEditable(e.value);
  const handleRequiredChange = (e) => setRequired(e.value);
  const handleAutoRefreshChange = (e) => setAutoRefresh(e.value);
  const handleColSpanChange = (e) => setColSpan(e.value);
  const handleRowSpanChange = (e) => setRowSpan(e.value);
  const handleValueExpressionChange = (e) => setValueExpression(e.target.value);
  const handleCellUpdateSQLChange = (e) => setCellUpdateSQL(e.target.value);
  const handleCellCSSChange = (e) => setCellCSS(e.target.value);
  const handleFieldChange = (e) => {
    setSelectedFieldType(e.value);

    setFormValues({
      ...formValues,
      datepattern:
        cell.datePattern !== null &&
        cell.datePattern !== undefined &&
        cell.datePattern === ""
          ? cell.datePattern
          : e.value === "DateTime"
          ? "dd/MM/yyyy hh:mm"
          : "dd/MM/yyyy",
    });
    // setFormValues({
    //   // minVal: -999, // Default value for minVal
    //   // maxVal: 999,
    //   // datepattern: "dd/MM/yyyy",
    // });
  };
  const validateJson = () => {
    try {
      JSON.parse(formValues.apiUrl);
      setIsJsonValid(true);
      console.log("JSON Valid");
    } catch (error) {
      setIsJsonValid(false);
      console.log("JSON Valid");
    }
  };
  const handleImageUpload = (e) => {
    const file = e.files[0];
    const reader = new FileReader();
    reader.onload = (event) => {
      setImagePreview(event.target.result); // Set image preview URL
      setFormValues({ ...formValues, image: file });
    };
    reader.readAsDataURL(file);
  };

  const saveCellDetails = () => {
    const updatedCell = {
      ...cell,
      aliasId: cellName || cell.aliasId, // Override with 'cellName' if available, otherwise use existing 'aliasId'
      colSpan: colSpan !== undefined ? colSpan : cell.colSpan, // Override with 'colSpan' if provided
      rowSpan: rowSpan !== undefined ? rowSpan : cell.rowSpan, // Override with 'rowSpan'
      fieldType: selectedFieldType || cell.fieldType, // Override 'fieldType' if selected
      editable: editable !== undefined ? editable : cell.editable, // Override 'editable'
      requiredField: required !== undefined ? required : cell.requiredField, // Override 'requiredField'
      cellCSS: cellCSS || cell.cellCSS, // Override 'cellCSS'
      url: formValues.url,
      numMaxVal: formValues.maxVal,
      numMinVal: formValues.minVal,
      datePattern: formValues.datepattern,
      buttonKeyValue: formValues.buttonKey,
      apiBody: formValues.apiBody,
      apiMethod: formValues.apiMethod,
      apiUrl: formValues.apiUrl,
    };

    // Update the clicked cell with the new values
    setClickedCell(updatedCell);
    setClickedCell(updatedCell);
    setVisible(false);
  };

  const renderDynamicField = () => {
    switch (selectedFieldType) {
      case "Text":
        return (
          <>
            {/* <InputText
            value={formValues.text}
            onChange={(e) =>
              setFormValues({ ...formValues, text: e.target.value })
            }
          /> */}
          </>
        );
      case "CommentBox":
        return (
          <></>
          // <InputTextarea
          //   value={formValues.comment}
          //   onChange={(e) =>
          //     setFormValues({ ...formValues, comment: e.target.value })
          //   }
          // />
        ); // Corrected

      case "Number":
        return (
          <>
            <InputNumber
              value={formValues.minVal}
              onValueChange={(e) =>
                setFormValues({ ...formValues, minVal: e.value })
              }
              placeholder="Min Value"
              // mode="decimal"
              showButtons
              min={-999}
              max={998}
            />
            <InputNumber
              value={formValues.maxVal}
              onValueChange={(e) =>
                setFormValues({ ...formValues, maxVal: e.value })
              }
              placeholder="Max Value"
              showButtons
              min={-998}
              max={999}
            />
          </>
        );
      case "Dropdown":
        return <InputText placeholder="Add Dropdown Items" />;
      case "Boolean":
        return (
          <></>
          // <ToggleButton
          //   checked={formValues.booleanValue}
          //   onChange={(e) =>
          //     setFormValues({ ...formValues, booleanValue: e.value })
          //   }
          // />
        );
      case "Date":
        return (
          <InputText
            value={formValues.datepattern}
            onChange={(e) =>
              setFormValues({ ...formValues, datepattern: e.target.value })
            }
            placeholder="default : dd/MM/yyyy"
          />
        );
      case "DateTime":
        return (
          <InputText
            value={formValues.datepattern}
            onChange={(e) =>
              setFormValues({ ...formValues, datepattern: e.target.value })
            }
            placeholder="default : dd/MM/yyyy hh:mm"
          />
        );
      case "Time":
        return (
          <></>
          // <Calendar
          //   value={formValues.date}
          //   onChange={(e) => setFormValues({ ...formValues, date: e.value })}
          //   showTime={selectedFieldType === "DateTime"}
          // />
        );
      case "Image":
        return (
          <>
            <FileUpload
              mode="basic"
              accept="image/*"
              maxFileSize={1000000}
              customUpload
              uploadHandler={handleImageUpload}
            />
            <InputNumber
              value={formValues.imgHeight}
              onValueChange={(e) =>
                setFormValues({ ...formValues, imgHeight: e.value })
              }
              placeholder="Image Height"
            />
            <InputNumber
              value={formValues.imgWidth}
              onValueChange={(e) =>
                setFormValues({ ...formValues, imgWidth: e.value })
              }
              placeholder="Image Width"
            />
            {imagePreview && (
              <div>
                <h5>Image Preview:</h5>
                <img
                  src={imagePreview}
                  alt="Uploaded"
                  style={{
                    width: formValues.imgWidth
                      ? `${formValues.imgWidth}px`
                      : "auto",
                    height: formValues.imgHeight
                      ? `${formValues.imgHeight}px`
                      : "auto",
                  }}
                />
              </div>
            )}
          </>
        );
      case "File":
        return (
          <FileUpload
            mode="basic"
            onUpload={(e) => setFormValues({ ...formValues, file: e.files[0] })}
          />
        );
      case "API":
        return (
          <>
            <Dropdown
              options={[
                { label: "GET", value: "GET" },
                { label: "POST", value: "POST" },
                { label: "PUT", value: "PUT" },
                { label: "DELETE", value: "DELETE" },
              ]}
              value={formValues.apiMethod}
              onChange={(e) =>
                setFormValues({ ...formValues, apiMethod: e.value })
              }
              showClear
              placeholder="select Request Type"
            />
            <InputTextarea
              value={formValues.apiUrl}
              onChange={(e) =>
                setFormValues({ ...formValues, apiUrl: e.target.value })
              }
              placeholder="API URL"
            />
            <InputTextarea
              value={formValues.apiBody}
              onChange={(e) =>
                setFormValues({ ...formValues, apiBody: e.target.value })
              }
              placeholder="API Body"
            />
            <Button
              icon="pi pi-check"
              label="Check JSON"
              onClick={validateJson}
              className="p-button-success"
            />{" "}
            {/* Corrected */}
          </>
        );
      case "Button":
        return (
          <>
            <Dropdown
              value={formValues.selectedIcon}
              options={[
                { label: "Icon1", value: "Icon1" },
                { label: "Icon2", value: "Icon2" },
              ]}
              onChange={(e) =>
                setFormValues({ ...formValues, selectedIcon: e.value })
              }
              disabled={true}
            />
            <InputText
              value={formValues.buttonKey}
              onChange={(e) =>
                setFormValues({ ...formValues, buttonKey: e.target.value })
              }
              placeholder="Button Key"
            />
          </>
        );
      case "URL":
        return (
          <InputText
            value={formValues.url}
            onChange={(e) =>
              setFormValues({ ...formValues, url: e.target.value })
            }
            placeholder="Enter URL"
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="p-fluid">
      {/* Basic Section */}
      <Divider>
        <Chip label="Basic" size="medium" />
      </Divider>
      <div className="p-field">
        <label htmlFor="cellName">Cell Name</label>
        <InputText
          id="cellName"
          value={cellName}
          onChange={handleCellNameChange}
        />
      </div>
      <div className="p-field">
        <label htmlFor="fieldType">Field Type</label>
        <Dropdown
          value={selectedFieldType}
          options={fieldTypes}
          onChange={handleFieldChange}
          placeholder="Select Field Type"
        />
      </div>
      <div className="form-field">{renderDynamicField()}</div>
      <div className="p-field">
        <label htmlFor="editable">Editable</label>
        <ToggleButton
          id="editable"
          checked={editable}
          onChange={handleEditableChange}
          onLabel="Yes"
          offLabel="No"
        />
      </div>
      <div className="p-field">
        <label htmlFor="required">Required Field?</label>
        <ToggleButton
          id="required"
          checked={required}
          onChange={handleRequiredChange}
          onLabel="Yes"
          offLabel="No"
        />
      </div>

      {/* Advanced Section */}
      <Divider>
        <Chip label="Advanced" size="medium" />
      </Divider>
      <div className="p-field">
        <label htmlFor="colSpan">ColSpan</label>
        <InputNumber
          id="colSpan"
          value={colSpan}
          onValueChange={handleColSpanChange}
          min={1}
          mode="decimal"
          showButtons
          max={100}
        />
      </div>
      <div className="p-field">
        <label htmlFor="rowSpan">RowSpan</label>
        <InputNumber
          id="rowSpan"
          value={rowSpan}
          onValueChange={handleRowSpanChange}
          min={1}
          mode="decimal"
          showButtons
          max={100}
        />
      </div>

      {/* Value Expression Section */}
      <h4>Configure Value Expression</h4>
      <div className="p-field">
        <InputText
          value={valueExpression}
          onChange={handleValueExpressionChange}
          placeholder="Please don't use newline in the query."
        />
      </div>

      <h4>Configure All Cell Update SQL</h4>
      <div className="p-field">
        <InputText
          value={cellUpdateSQL}
          onChange={handleCellUpdateSQLChange}
          placeholder="Please don't use newline in the query."
        />
      </div>

      <div className="p-field">
        <label htmlFor="autoRefresh">Auto Refresh Field?</label>
        <ToggleButton
          id="autoRefresh"
          checked={autoRefresh}
          onChange={handleAutoRefreshChange}
          onLabel="Yes"
          offLabel="No"
        />
      </div>

      {/* Cell CSS Section */}
      <h4>Cell CSS</h4>
      <div className="p-field">
        <InputText
          value={cellCSS}
          onChange={handleCellCSSChange}
          placeholder="text-align:center;"
        />
      </div>

      <div className="p-field">
        <Button label="Submit" onClick={saveCellDetails} />
      </div>
    </div>
  );
};

export default FormDesign;
