import React, { Suspense } from "react";
import ReactDOM from "react-dom/client";
import "./index.css";

import reportWebVitals from "./reportWebVitals";
import {  RotatingTriangles, ThreeDots } from "react-loader-spinner";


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
const Loading = () => (
  <div
    style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: '100vh',
      backgroundColor: '#f0f0f0', // Optional: Add a background color
    }}
  >
    <ThreeDots
      visible={true}
      height="80"
      width="80"
      color="#4fa94d"
      ariaLabel="rotating-triangles-loading"
    />
  </div>
);


const App = React.lazy(() => import('./App')); // Lazy load your main App component
const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  // <React.StrictMode>
  <Suspense fallback={<Loading />}>
      <App />
    </Suspense>
  //  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
