import { useState } from "react";
import "../Admin/css/CurrentUserStatus.css";
import { Avatar, Chip, Typography } from "@mui/material";
import Badge from "@mui/material/Badge";
import { styled } from "@mui/material/styles";

export default function CurrentUserStatus(props) {
  let [usersCount, setUsersCount] = useState(0);

  const StyledBadge = styled(Badge)(({ theme }) => ({
    "& .MuiBadge-badge": {
      backgroundColor: "#44b700",
      color: "#44b700",
      boxShadow: `0 0 0 2px ${theme.palette.background.paper}`,
      "&::after": {
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        borderRadius: "50%",
        animation: "ripple 1.2s infinite ease-in-out",
        border: "1px solid currentColor",
        content: '""',
      },
    },
    "@keyframes ripple": {
      "0%": {
        transform: "scale(.8)",
        opacity: 1,
      },
      "100%": {
        transform: "scale(2)",
        opacity: 0,
      },
    },
  }));

  usersCount = props.usersCount;

  return (
    <div>
      <div className="currentUserBox">
        {/* <Chip variant="outlined" color="primary" label="Current Active Users">
          {/* <div>{usersCount}</div> */}
        {/* <StyledBadge
          overlap="circular"
          anchorOrigin={{ vertical: "top", horizontal: "right" }}
          variant="dot"
        > */}
        {/* <Avatar
            sizes=""
            color="error"
            sx={{
              marginLeft: "auto",
              width: 25,
              height: 25,
              bgcolor: "#007fff",
            }}
          >
            <Typography>{usersCount}</Typography>
          </Avatar> */}
        {/* </Chip> */}

        <Chip
          po
          variant="outlined"
          color="success"
          label="Current Active Users"
          avatar={
            <Avatar
              sizes=""
              color="success"
              sx={{
                marginLeft: "auto",
                width: 25,
                height: 25,
                bgcolor: "#2e7d32",
                color: "#ffffff !important",
              }}
            >
              <Typography>{usersCount}</Typography>
            </Avatar>
          }
        />
        {/* </StyledBadge> */}
      </div>
    </div>
  );
}
