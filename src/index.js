import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import reportWebVitals from "./reportWebVitals";


const logsVisible=process.env.REACT_APP_LOGS_ENV;
// console.log('Current ENV : ',logsVisible);
// console.log('Current PROD ENV : ',process.env.REACT_APP_PROD);
// console.log('Current PROD DEV : ',process.env.REACT_APP_DEV);
// //Disable all consoles
if(logsVisible==='production')
{
console.log = () => {};
console.warn = () => {};
console.error = () => {};
}


const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  // <React.StrictMode>
  <App />
  //  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
