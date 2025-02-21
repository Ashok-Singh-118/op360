import { useEffect, useState, useCallback, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";

const NavigationGuard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [visible, setVisible] = useState(false);

  // Handle back button press
  const handleBackEvent = useCallback(() => {
    console.log("User clicked the back button");
    setVisible(true);
  }, []);

  // Handle page refresh or close
  const handleBeforeUnload = useCallback((event) => {
    event.preventDefault();
    event.returnValue = "Are you sure you want to leave this page?";
  }, []);

  useEffect(() => {
    console.log("Current location:", location.pathname);
    console.log("Navigation UseEffect called");
    
    // Prevent immediate back navigation
    window.history.pushState(window.history.state, "", location.pathname);

    window.addEventListener("popstate", handleBackEvent);
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("popstate", handleBackEvent);
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [handleBackEvent, handleBeforeUnload, location.pathname]);

  // Confirm Leave - Navigate back
  const handleConfirmLeave = useCallback(() => {
    console.log("Leave called");
    setVisible(false);
    navigate(-1); // Allow back navigation
    console.log("History Length", window.history.length);
    
    // Prevent multiple popups
    window.history.replaceState(null, "", location.pathname);
  }, [navigate, location.pathname]);

  // Cancel Navigation
  const handleCancel = useCallback(() => {
    setVisible(false);
    console.log("window.history on cancel", window.history);

    // Re-push state to prevent unintended navigation
    window.history.pushState(window.history.state, "", location.pathname);
  }, [location.pathname]);

  // Memoized Dialog Footer
  const dialogFooter = (
    <div className="flex justify-end gap-2">
      <Button 
        label="Cancel" 
        icon="pi pi-times" 
        iconPos="left"
        className="p-button-outlined p-button-sm py-1 px-3 text-xs" 
        onClick={handleCancel} 
      />
      <Button 
        label="Leave" 
        icon="pi pi-sign-out" 
        iconPos="left"
        className="p-button-danger p-button-sm py-1 px-3 text-xs" 
        onClick={handleConfirmLeave} 
      />
    </div>
  );

  return (
    <Dialog 
      visible={visible} 
      onHide={handleCancel} 
      header="Confirm Navigation"
      modal
      className="p-3 rounded-md shadow-md"
      footer={dialogFooter}
    >
      <p className="text-gray-600 text-sm">Are you sure you want to leave this page?</p>
    </Dialog>
  );
}
export default NavigationGuard;
