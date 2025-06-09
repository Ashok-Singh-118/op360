import { Route, Routes } from "react-router-dom";
import "./App.css";
import NotFound from "./NotFound.component";
// import Login from "./test/Login";
import Login from "./Login/Login";

import "primeicons/primeicons.css";
import "primereact/resources/themes/lara-light-cyan/theme.css";
import "react-toastify/dist/ReactToastify.css";
import "reactflow/dist/style.css";

// import WrappedRoutes from "./WrappedRoutes";
import { LoadingOutlined } from '@ant-design/icons';
import { Spin } from "antd";
import AdminRoutes from "./AdminRoutes";
import AssetCreation from "./Asset/AssetCreation";
import EmailJobAssign from "./Email Template/EmailActivityReview";
import Restricted from "./Restricted/Restricted";
import PlantPage from "./Tenant/PlantPage";
import Tenant from "./Tenant/Tenant";
// import UserProfile from "./UserProfile/UserProfile";

import { lazy, Suspense } from "react";
import ChatUI from "./Logbook/ChatNotNew/ChatUI.jsx";


const WrappedRoutesLazy = lazy(() => import('./WrappedRoutes.js'));
 const Loader= () => {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
      <Spin indicator={<LoadingOutlined spin />}  style={{paddingLeft:'1rem'}}/>
      </div>
    );
  }

function App() {
  return (
   
      <Suspense fallback={<Loader/>}>
        <Routes>
          <Route path="/workflow/*" element={<WrappedRoutesLazy />} />
          <Route path="/admin/*" element={<AdminRoutes />} />
          <Route path="/" element={<Login />} />
          <Route path="*" element={<NotFound />} />
          <Route path="Asset" element={<AssetCreation />} />
          <Route path="restricted" element={<Restricted />} />
          <Route path="/tenant" element={<Tenant />} />
          <Route path="/plant" element={<PlantPage />} />
          <Route path="/emailTemp" element={<EmailJobAssign />} />
          {/* <Route path="/adhocJob" element={<AdhocJob />} /> */}
          {/* <Route path="/userProfile" element={<UserProfile />} /> */}
          {/* <Route path="usersoverview" element={<UserOverview />} /> */}
          <Route path="/chatpro" element={<ChatUI />} />
        </Routes>
      </Suspense>
   
  );
}

export default App;
