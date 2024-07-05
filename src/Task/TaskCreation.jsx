import { Divider, IconButton, Typography } from "@mui/material";
import { Card, Container, Toast } from "react-bootstrap";
import { Navigate } from "react-router-dom";
import HomeIcon from "@mui/icons-material/Home";
export default function TaskCreation() {
  return (
    <>
      {/* <Dialog visible={props.visible} onHide={props.onHide} style={{position : 'absolute',height : '100rem',width : '60rem',textAlign : 'center'}} > */}
      <Container maxWidth="lg" sx={{ padding: "0 !important" }}>
        <div
          //className="card flex justify-content-center"
          style={{ background: "white" }}
        >
          {/* <Toast ref={toast} /> */}
          <Card>
            <div>
              <div
                style={{
                  padding: "0.3rem 0.7rem",
                  display: "flex",
                  alignItems: "center",
                  columnGap: "0.3rem",
                }}
              >
                <IconButton
                  color="info"
                  onClick={() => {
                    Navigate("/workflow/taskmaster");
                  }}
                  aria-label="home"
                >
                  <HomeIcon />
                </IconButton>

                <Typography sx={{ fontWeight: 600, fontSize: "0.8rem" }}>
                  Create Task
                </Typography>
              </div>
              <Divider />
              <div></div>
            </div>
          </Card>
        </div>
      </Container>
    </>
  );
}
