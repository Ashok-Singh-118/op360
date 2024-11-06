import { Grid, Typography } from "@mui/material";
import { Tag } from "primereact/tag";
import LogButtonDashboard from "../components/shared/tag/LogButtonDashboard";
import dayjs from "dayjs";
import { formatDatetime } from "../JobAssign/helper";

/**
 * RowExpansionTemplate is a functional component that renders a comparison
 * between old and new user details. It displays various user attributes
 * such as User ID, User Name, Phone, Group, Department, and more in a
 * structured format using Material-UI Grid and Typography components.
 *
 * The component receives a `data` object as a prop, containing `userDetails`
 * and `newUserDetails`, which represent old and new user data respectively.
 *
 * Each user detail is displayed in two sections: "OLD DATA" and "NEW DATA",
 * with a side-by-side comparison of attributes. The component also uses
 * `LogButtonDashboard` and `Tag` components for displaying certain fields
 * like group names, admin status, and more.
 *
 * @param {object} props - The component props.
 * @returns {JSX.Element} The rendered component.
 */
const RowExpansionTemplate = ({ data }) => {
  // console.log("Current Transaction Data:", data);
  const oldData = data.userDetails;
  // console.log("Old Transaction : ", oldData);
  const newData = data.newUserDetails;

  return (
    <Grid container spacing={2}>
      <Grid item xs={12} sm={12} md={6} lg={6} xl={6}>
        <Grid sx={{ border: "1px solid #f5f5f5", boxShadow: 1 }} container>
          <Grid
            container
            sx={{
              justifyContent: "center",
              padding: "0.7rem 1rem",
              borderBottom: "1px solid #eeeeee",
              background: "#e0e0e0",
            }}
            item
            xs={12}
          >
            <Typography sx={{ fontWeight: "700" }}>OLD DATA</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>User ID</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>{oldData.userID}</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>User Name</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>{oldData.userName}</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>Phone</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography> {oldData.phone}</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>Group</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <>
              {" "}
              {oldData.group
                ? oldData.group.map((gr) => (
                    <Tag
                      style={{ marginRight: "0.5rem", marginBottom: "0.5rem" }}
                      rounded
                      value={gr.groupName}
                    ></Tag>
                  ))
                : ""}
            </>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>Department</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            {oldData?.department?.deptName}
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>OP360 Home Page</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            {oldData.workFlowHomePage}
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>G360 Admin</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <LogButtonDashboard
              text={oldData.g360Admin === true ? "Yes" : "No"}
              adminStatus={oldData.g360Admin}
            ></LogButtonDashboard>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>Active</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <LogButtonDashboard
              text={oldData.active === true ? "Yes" : "No"}
              adminStatus={oldData.active}
            ></LogButtonDashboard>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>Modified On</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            {dayjs(oldData?.modifiedOn).isValid()
              ? formatDatetime(dayjs(oldData.modifiedOn))
              : ""}
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>Modified By</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            {oldData.modifiedBy}
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>Password Required For First Login</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <LogButtonDashboard
              text={oldData.firstLoginRequired === true ? "Yes" : "No"}
              adminStatus={oldData.firstLoginRequired}
            ></LogButtonDashboard>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>Password Duration</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            {oldData.passwordExpiryDuration}
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>Alloted pages</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            {oldData.allotedPages
              ? oldData.allotedPages.map((page) => (
                  <Tag
                    rounded
                    severity="success"
                    style={{ marginRight: "0.5rem", marginBottom: "0.5rem" }}
                    value={page.aliasName}
                  ></Tag>
                ))
              : ""}
          </Grid>
        </Grid>
      </Grid>
      <Grid item  xs={12} sm={12} md={6} lg={6} xl={6}>
        <Grid sx={{ border: "1px solid #f5f5f5", boxShadow: 1 }} container>
          <Grid
            item
            xs={12}
            container
            sx={{
              justifyContent: "center",
              padding: "0.7rem 1rem",
              borderBottom: "1px solid #eeeeee",
              background: "#e0e0e0",
            }}
          >
            <Typography sx={{ fontWeight: "bold" }}>NEW DATA</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>User ID</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>{newData.userID}</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>User Name</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>{newData.userName}</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>Phone</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography> {newData.phone}</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>Group</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <>
              {" "}
              {newData.group
                ? newData.group.map((gr) => (
                    <Tag
                      style={{ marginRight: "0.5rem", marginBottom: "0.5rem" }}
                      rounded
                      value={gr.groupName}
                    ></Tag>
                  ))
                : ""}
            </>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>Department</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            {newData?.department?.deptName}
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>OP360 Home Page</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            {newData.workFlowHomePage}
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>G360 Admin</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <LogButtonDashboard
              text={newData.g360Admin === true ? "Yes" : "No"}
              adminStatus={newData.g360Admin}
            ></LogButtonDashboard>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>Active</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <LogButtonDashboard
              text={newData.active === true ? "Yes" : "No"}
              adminStatus={newData.active}
            ></LogButtonDashboard>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>Modified On</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            {dayjs(newData?.modifiedOn).isValid()
              ? formatDatetime(dayjs(newData.modifiedOn))
              : ""}
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>Modified By</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            {newData.modifiedBy}
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>Password Required For First Login</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <LogButtonDashboard
              text={newData.firstLoginRequired === true ? "Yes" : "No"}
              adminStatus={newData.firstLoginRequired}
            ></LogButtonDashboard>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>Password Duration</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            {newData.passwordExpiryDuration}
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            <Typography>Alloted pages</Typography>
          </Grid>
          <Grid
            sx={{ padding: "0.7rem 1rem", border: "1px solid #f5f5f5" }}
            item
            xs={6}
          >
            {newData.allotedPages
              ? newData.allotedPages.map((page) => (
                  <Tag
                    rounded
                    severity="success"
                    style={{ marginRight: "0.5rem", marginBottom: "0.5rem" }}
                    value={page.aliasName}
                  ></Tag>
                ))
              : ""}
          </Grid>
        </Grid>
      </Grid>
    </Grid>
  );
};

export default RowExpansionTemplate;
