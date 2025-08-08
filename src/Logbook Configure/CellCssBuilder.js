import React, { useState } from "react";
import { Dropdown } from "primereact/dropdown";
import { InputNumber } from "primereact/inputnumber";
import { InputText } from "primereact/inputtext";
import { SketchPicker } from "react-color";

// Helper: Parse CSS string to JS object
function parseCssString(cssString) {
  const style = {};
  cssString?.split(";").forEach((rule) => {
    const [prop, val] = rule.split(":").map((s) => s && s.trim());
    if (prop && val) {
      // Convert CSS property to camelCase for React
      const camelProp = prop.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
      style[camelProp] = val;
    }
  });
  return style;
}

const textAlignOptions = [
  { label: "Left", value: "left" },
  { label: "Center", value: "center" },
  { label: "Right", value: "right" },
];

const fontWeightOptions = [
  { label: "Normal", value: "normal" },
  { label: "Bold", value: "bold" },
];

const borderStyleOptions = [
  { label: "None", value: "none" },
  { label: "Solid", value: "solid" },
  { label: "Dashed", value: "dashed" },
  { label: "Dotted", value: "dotted" },
];

const defaultCss = {
  textAlign: "left",
  fontSize: "14px",
  fontWeight: "normal",
  color: "#000000",
  backgroundColor: "#ffffff",
  borderWidth: "1px",
  borderStyle: "solid",
  borderColor: "#cccccc",
  padding: "4px",
};

export default function CellCssBuilder({ value, onChange }) {
  // Only initialize from value prop on mount
  const [css, setCss] = useState(() => {
    if (value) {
      const parsed = parseCssString(value);
      return { ...defaultCss, ...parsed };
    }
    return defaultCss;
  });

  // Build CSS string for saving
  const cssString = `
    text-align: ${css.textAlign};
    font-size: ${css.fontSize};
    font-weight: ${css.fontWeight};
    color: ${css.color};
    background-color: ${css.backgroundColor};
    border: ${css.borderWidth} ${css.borderStyle} ${css.borderColor};
    padding: ${css.padding};
  `.replace(/\s+/g, " ").trim();

  // Notify parent on every change
  React.useEffect(() => {
    onChange(cssString);
    // eslint-disable-next-line
  }, [css]);

  // Build style object for preview
  const previewStyle = {
    textAlign: css.textAlign,
    fontSize: css.fontSize,
    fontWeight: css.fontWeight,
    color: css.color,
    backgroundColor: css.backgroundColor,
    border: `${css.borderWidth} ${css.borderStyle} ${css.borderColor}`,
    padding: css.padding,
    minHeight: 40,
    minWidth: 120,
    marginTop: 8,
  };

  return (
    <div>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <div>
          <label>Text Align</label>
          <Dropdown
            value={css.textAlign}
            options={textAlignOptions}
            onChange={(e) => setCss((c) => ({ ...c, textAlign: e.value }))}
          />
        </div>
        <div>
          <label>Font Size</label>
          <InputNumber
            value={parseInt(css.fontSize)}
            min={8}
            max={48}
            onValueChange={(e) =>
              setCss((c) => ({ ...c, fontSize: (e.value || 14) + "px" }))
            }
          />
        </div>
        <div>
          <label>Font Weight</label>
          <Dropdown
            value={css.fontWeight}
            options={fontWeightOptions}
            onChange={(e) => setCss((c) => ({ ...c, fontWeight: e.value }))}
          />
        </div>
        <div>
          <label>Text Color</label>
          <SketchPicker
            color={css.color}
            onChangeComplete={(color) =>
              setCss((c) => ({ ...c, color: color.hex }))
            }
          />
        </div>
        <div>
          <label>Background</label>
          <SketchPicker
            color={css.backgroundColor}
            onChangeComplete={(color) =>
              setCss((c) => ({ ...c, backgroundColor: color.hex }))
            }
          />
        </div>
        <div>
          <label>Border</label>
          <InputNumber
            value={parseInt(css.borderWidth)}
            min={0}
            max={10}
            onValueChange={(e) =>
              setCss((c) => ({ ...c, borderWidth: (e.value || 1) + "px" }))
            }
            placeholder="Width"
          />
          <Dropdown
            value={css.borderStyle}
            options={borderStyleOptions}
            onChange={(e) => setCss((c) => ({ ...c, borderStyle: e.value }))}
          />
          <SketchPicker
            color={css.borderColor}
            onChangeComplete={(color) =>
              setCss((c) => ({ ...c, borderColor: color.hex }))
            }
          />
        </div>
        <div>
          <label>Padding</label>
          <InputNumber
            value={parseInt(css.padding)}
            min={0}
            max={32}
            onValueChange={(e) =>
              setCss((c) => ({ ...c, padding: (e.value || 4) + "px" }))
            }
          />
        </div>
      </div>
      <div style={{ marginTop: 16 }}>
        <strong>Live Preview:</strong>
        <div style={previewStyle}>
          Sample Cell
        </div>
      </div>
      <div style={{ marginTop: 8 }}>
        <strong>CSS String:</strong>
        <InputText value={cssString} readOnly style={{ width: "100%" }} />
      </div>
    </div>
  );
}