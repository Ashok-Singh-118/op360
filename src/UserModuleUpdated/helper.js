import { decryptTokenId } from "../helper/AuthService";

export function createUser({
    userID,
    userName,
    password,
    phone,
    g360HomePage,
    workFlowHomePage,
    g360Admin,
    active,
    createdOn,
    modifiedOn,
    createdBy,
    modifiedBy,
    department,
    firstLoginRequired,
    passwordExpiryDuration,
    passwordExpiryDate,
    lastLogIn,
    tenantId,
    group,
    allotedPages,
    g360AllottedPageList,
    workflowAllottedPageList,
    allG360PageList,
    allWorkflowPageList,
  }) {
    return {
      userID: userID || "",
      userName: userName || "",
      password: password || "user_123",
      phone: phone || "",
      g360HomePage: g360HomePage || "",
      workFlowHomePage: workFlowHomePage || "",
      g360Admin: g360Admin || false,
      active: active || true,
      createdOn: createdOn,
      modifiedOn: modifiedOn,
      createdBy: createdBy || "",
      modifiedBy: modifiedBy || "",
      department: department || createDepartment("","",""),
      firstLoginRequired: firstLoginRequired || true,
      passwordExpiryDuration: passwordExpiryDuration,
      passwordExpiryDate: passwordExpiryDate,
      lastLogIn: lastLogIn || null,
      tenantId: tenantId || "",
      group: group || [],
      allotedPages: allotedPages || [],
      g360AllottedPageList: g360AllottedPageList || [],
      workflowAllottedPageList: workflowAllottedPageList || [],
      allG360PageList: allG360PageList || new Set(),
      allWorkflowPageList: allWorkflowPageList || new Set(),
    };
  }

  export function createGroup(
    groupID,
    groupName,
    phone,
    homePage,
    active,
    tenantId
  ) {
    return {
      groupID: groupID || "",
      groupName: groupName || "",
      phone: phone || "",
      homePage: homePage || "",
      active: active || false, // Set a default boolean value for 'active'
      tenantId: tenantId || "",
    };
  }

  export function createDepartment(deptID, deptName, tenantId) {
    return {
      deptID: deptID || "",
      deptName: deptName || "",
      tenantId: tenantId || "",
    };
  }

  export const getCurrentUser = () => {
    const env_userId = process.env.REACT_APP_USERID;

    const user = sessionStorage.getItem(env_userId);
    const current_Admin = decryptTokenId(user);
    return current_Admin;
  };
