import {
  MenuItem,
  Paper,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  styled,
  tableCellClasses,
} from "@mui/material";
import React from "react";

const StyledTableCell = styled(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.head}`]: {
    backgroundColor: theme.palette.common.black,
    color: theme.palette.common.white,
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: 14,
  },
}));

const StyledTableRow = styled(TableRow)(({ theme }) => ({
  "&:nth-of-type(odd)": {
    backgroundColor: theme.palette.action.hover,
  },
  // hide last border
  "&:last-child td, &:last-child th": {
    border: 0,
  },
}));

const ActivityDetails = () => {
  return (
    <>
      <TableContainer component={Paper} sx={{ mt: 2 }}>
        <Table sx={{ minWidth: 700 }} aria-label="customized table">
          <TableHead>
            <TableRow>
              <StyledTableCell>Sequence</StyledTableCell>
              <StyledTableCell align="right">Name</StyledTableCell>
              <StyledTableCell align="right">Perfomer</StyledTableCell>
              <StyledTableCell align="right">Apporover</StyledTableCell>
              <StyledTableCell align="right">User Group</StyledTableCell>
              <StyledTableCell align="right">Asset</StyledTableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {/* {cellChanges.map((row) => ( */}
            <StyledTableRow
              key="1"
              //   {row.cellId}
            >
              <StyledTableCell component="th" scope="row">
                {/* {row.cellId} */}1
              </StyledTableCell>
              <StyledTableCell align="right">
                {/* {row.oldValue} */}1
              </StyledTableCell>
              <StyledTableCell align="right">
                <Select
                  //   value={selectedFormName}
                  //   onChange={handleFormNameChange}
                  displayEmpty
                  autoWidth
                >
                  <MenuItem value="" disabled>
                    Select Form Name
                  </MenuItem>
                  {/* {[...formMap.keys()].map((formName) => (
                    <MenuItem key={formName} value={formName}>
                      {formName}
                    </MenuItem>
                  ))} */}
                </Select>
              </StyledTableCell>
              <StyledTableCell align="right">
                {/* {row.newValue} */}1
              </StyledTableCell>
              <StyledTableCell align="right">
                {/* {row.newValue} */}1
              </StyledTableCell>
              <StyledTableCell align="right">
                <TextField
                  label="Enter Remarks" //{elem.aliasId}
                  // value={elem.value ? elem.value : ""}
                  defaultValue="fdfds"
                  // {row.remarks ? row.remarks : ""}
                  multiline
                  rows={1}
                  variant="outlined"
                  // onChange={(e) => onRemarksChange(e, row, setCellChanges)}
                  // onBlur={() => onCellValueChange(col)}
                  type="text"
                  //   disabled={elem.disabled}
                  //   required={elem.requiredfield}
                />
              </StyledTableCell>
            </StyledTableRow>
            {/* ))} */}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  );
};

export default ActivityDetails;
