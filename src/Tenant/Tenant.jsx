import React, { useEffect, useState } from "react";
import {
  Autocomplete,
  Box,
  Button,
  Container,
  FormControl,
  FormHelperText,
  Grid,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  OutlinedInput,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { fetchPlantDataApi, userSignUpApi } from "./TenantApi";
import { Card } from "primereact/card";

const Tenant = () => {
  const [formData, setFormData] = useState({
    tenantId: "",
    adminName: "",
    designation: "",
    email: "",
    password: "",
    confirmPassword: "",
    phoneNumber: "",
    accountOwnerCustomer: "",
    accountOwnerGW: "",
    homepage: "",
    plantName: "",
    plantID: "",
    address: "",
    division: "",
    packageName: "",
    customerName: "",
  });
  const [formErrors, setFormErrors] = useState({});
  const [pass, setPass] = useState("");
  const [cnfpass, setCnfpass] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [plantList, setPlantList] = useState([]);

  const UserGroup = "localhost:8086";

  const capitalizeWords = (str) =>
    str.replace(/\b\w/g, (char) => char.toUpperCase());
  const removeAllSpecialChar = (str) => str.replace(/[^a-zA-Z ]/g, "");
  const removeNumberAndSpecialChar = (str) => str.replace(/[^a-zA-Z@.]/g, "");
  const removeSpaceAndLowerCase = (str) =>
    str.toLowerCase().replace(/\s+/g, "");
  const removeAllExceptNumber = (str) => str.replace(/[^0-9]/g, "");
  const removeAllExceptNumberAndString = (str) =>
    str.replace(/[^0-9a-zA-Z]/g, "");
  const isValidEmail = (email) => /\S+@\S+\.\S+/.test(email);
  const validatePassword = (password) =>
    /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*\W).{6,}$/.test(password);

  const homePageNames = ["/workflow/admin"];
  const allCustomerAccountEmailList = [
    "customer1@example.com",
    "customer2@example.com",
  ];
  const allGWAccountEmailList = ["gw1@example.com", "gw2@example.com"];
  // const plantList = [
  //   { plantName: "Plant1", plantID: "1" },
  //   { plantName: "Plant2", plantID: "2" },
  // ];
  const packageNameList = ["Silver", "Bronze", "Gold"];

  useEffect(() => {
    fetchPlantData();
  }, []);

  const fetchPlantData = async () => {
    try {
      const data = await fetchPlantDataApi();
      console.log("plantDetails : ", data);
      const filteredPlantList = data.filter(
        (plant) => plant.plantName !== "NA"
      );
      console.log("filteredPlantList : ", filteredPlantList);
      setPlantList(filteredPlantList);
    } catch (error) {
      console.log(error);
    }
  };

  // const handleAutocompleteChange = (e) => {
  //   setFormData({
  //     ...formData,
  //     plantName: e.value,
  //     plantID:
  //       plantList.find((plant) => plant.plantName === e.value)?.plantID || "",
  //   });
  // };

  const handleAutocompleteChange = (e, newValue) => {
    if (newValue) {
      const selectedPlant = plantList.find(
        (plant) => plant.plantName === newValue
      );
      console.log("selectedPlant : ", selectedPlant);
      setFormData({
        ...formData,
        tenantId: selectedPlant ? selectedPlant.plantID : "",
        plantID: selectedPlant ? selectedPlant.plantID : "",
        plantName: newValue,
        address: selectedPlant ? selectedPlant.address : "",
        customerName: selectedPlant ? selectedPlant.customerName : "",
        division: selectedPlant ? selectedPlant.division : "",
      });
    } else {
      setFormData({
        ...formData,
        tenantId: "",
        plantID: "",
        plantName: "",
        address: "",
        customerName: "",
        division: "",
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (
      !formData.tenantId ||
      !formData.adminName ||
      !formData.email ||
      !formData.password
    ) {
      setFormErrors({
        ...formErrors,
        submitError: "Please fill all required fields.",
      });
      return;
    }
    try {
      const response = await userSignUpApi(formData);
      if (!response.ok) {
        throw new Error("Failed to submit the form");
      }
      const result = await response.json();
      console.log("Form submitted successfully:", result);
    } catch (error) {
      console.error("Error submitting the form:", error);
    }
  };

  return (
    <Container
      maxWidth="lg"
      sx={{ padding: "0 !important", marginTop: "1rem" }}
    >
      <Card
        className="primeCardStyle"
        title=<Typography sx={{ fontWeight: 600, marginBottom: "1rem" }}>
          Tenant Creation Page
        </Typography>
      >
        {/* <Typography component="h1" variant="h5">
          Tenant Creation Page
        </Typography> */}
        <form onSubmit={handleSubmit}>
          <Box noValidate>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Autocomplete
                  value={formData.plantName}
                  disablePortal
                  fullWidth
                  id="plantName"
                  options={plantList.map((p) => p.plantName)}
                  getOptionLabel={(option) => option}
                  onChange={handleAutocompleteChange}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Plant Name"
                      error={formErrors.plantName}
                      helperText={
                        formErrors.plantName && "Plant Name must be filled"
                      }
                    />
                  )}
                />
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth error={formErrors.plantID}>
                  <InputLabel htmlFor="PlantID">PlantID</InputLabel>
                  <OutlinedInput
                    inputProps={{
                      readOnly: true,
                    }}
                    label="PlantID"
                    autoComplete="PlantID"
                    name="PlantID"
                    required
                    fullWidth
                    id="PlantID"
                    value={formData.plantID}
                  />
                  {formErrors.plantID && (
                    <FormHelperText>Plant ID must be filled</FormHelperText>
                  )}
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <TextField
                  inputProps={{
                    readOnly: true,
                  }}
                  required
                  fullWidth
                  name="address"
                  label="Address"
                  id="address"
                  autoComplete="address"
                  value={formData.address}
                  error={formErrors.address}
                  helperText={formErrors.address && "Address must be filled"}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  inputProps={{
                    readOnly: true,
                  }}
                  required
                  fullWidth
                  name="division"
                  label="Division"
                  id="division"
                  autoComplete="division"
                  value={formData.division}
                  error={formErrors.division}
                  helperText={formErrors.division && "Division must be filled"}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  inputProps={{
                    readOnly: true,
                  }}
                  required
                  fullWidth
                  name="customer"
                  label="Customer"
                  id="customer"
                  autoComplete="customer"
                  value={formData.customerName}
                  error={formErrors.customerName}
                  helperText={
                    formErrors.customerName && "Customer Name must be filled"
                  }
                />
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth error={formErrors.packageName}>
                  <InputLabel id="packageName-label">packageName</InputLabel>
                  <Select
                    labelId="packageName-label"
                    label="Package Name"
                    id="packageName"
                    value={formData.packageName}
                    onChange={(e) => {
                      const selectedpackageName = e.target.value;
                      setFormData({
                        ...formData,
                        packageName: selectedpackageName,
                      });
                      if (selectedpackageName !== "") {
                        setFormErrors({
                          ...formErrors,
                          packageName: false,
                        });
                      } else {
                        setFormErrors({
                          ...formErrors,
                          packageName: true,
                        });
                      }
                    }}
                  >
                    <MenuItem value="">
                      <h5>Select packageName</h5>
                    </MenuItem>
                    {packageNameList.map((pkg) => (
                      <MenuItem key={pkg} value={pkg}>
                        {pkg}
                      </MenuItem>
                    ))}
                  </Select>
                  {formErrors.packageName && (
                    <FormHelperText>
                      packageName must be selected
                    </FormHelperText>
                  )}
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <TextField
                  name="tenantId"
                  required
                  fullWidth
                  id="tenantId"
                  label="Tenant ID"
                  autoFocus
                  value={formData.plantID}
                  inputProps={{
                    readOnly: true,
                  }}
                  // onBlur={(e) => {
                  //   setFormData({
                  //     ...formData,
                  //     tenantId: e.target.value.trim(),
                  //   });
                  // }}
                  // onChange={(e) => {
                  //   setFormData({
                  //     ...formData,
                  //     tenantId: removeAllExceptNumberAndString(e.target.value),
                  //   });
                  //   setFormErrors({
                  //     ...formErrors,
                  //     tenantId: e.target.value.trim() === "",
                  //   });
                  // }}
                  error={formErrors.tenantId}
                  helperText={formErrors.tenantId && "Tenant ID must be filled"}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  name="adminName"
                  required
                  fullWidth
                  id="adminName"
                  label="Admin Name"
                  value={formData.adminName}
                  onBlur={(e) => {
                    setFormData({
                      ...formData,
                      adminName: capitalizeWords(e.target.value.trim()),
                    });
                  }}
                  onChange={(e) => {
                    setFormData({
                      ...formData,
                      adminName: removeAllSpecialChar(e.target.value),
                    });
                    setFormErrors({
                      ...formErrors,
                      adminName: e.target.value.trim() === "",
                    });
                  }}
                  error={formErrors.adminName}
                  helperText={
                    formErrors.adminName && "Admin Name must be filled"
                  }
                />
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth error={formErrors.designation}>
                  <InputLabel id="designation-label">Salutation</InputLabel>
                  <Select
                    labelId="designation-label"
                    label="Salutation"
                    id="designation"
                    value={formData.designation}
                    onChange={(e) => {
                      const selectedDesignation = e.target.value;
                      setFormData({
                        ...formData,
                        designation: selectedDesignation,
                      });
                      if (selectedDesignation !== "") {
                        setFormErrors({
                          ...formErrors,
                          designation: false,
                        });
                      } else {
                        setFormErrors({
                          ...formErrors,
                          designation: true,
                        });
                      }
                    }}
                  >
                    <MenuItem value="Mr.">Mr.</MenuItem>
                    <MenuItem value="Mrs.">Mrs.</MenuItem>
                    <MenuItem value="Ms.">Ms.</MenuItem>
                    <MenuItem value="Dr.">Dr.</MenuItem>
                  </Select>
                  {formErrors.designation && (
                    <FormHelperText>Designation must be filled</FormHelperText>
                  )}
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <TextField
                  required
                  fullWidth
                  id="email"
                  type="email"
                  label="Email Address"
                  name="email"
                  // autoComplete="email"
                  value={formData.email}
                  onBlur={(e) => {
                    setFormData({
                      ...formData,
                      email: removeNumberAndSpecialChar(
                        removeSpaceAndLowerCase(e.target.value.trim())
                      ),
                    });
                  }}
                  onChange={(e) => {
                    setFormData({
                      ...formData,
                      email: removeNumberAndSpecialChar(
                        removeSpaceAndLowerCase(e.target.value.trim())
                      ),
                    });
                    setFormErrors({
                      ...formErrors,
                      email: e.target.value.trim() === "",
                    });
                    setFormErrors({
                      ...formErrors,
                      invalidEmailForEmailField: !isValidEmail(e.target.value),
                    });
                    console.log(
                      "isValidEmail : ",
                      isValidEmail(e.target.value)
                    );
                  }}
                  error={
                    formErrors.email || formErrors.invalidEmailForEmailField
                  }
                  helperText={
                    (formErrors.email && "Email must be filled") ||
                    (formErrors.invalidEmailForEmailField &&
                      "Email is not valid")
                  }
                />
              </Grid>
              <Grid item xs={6}>
                <FormControl
                  fullWidth
                  error={
                    formErrors.password ||
                    formErrors.passwordNotMatch ||
                    formErrors.weakPassword
                  }
                >
                  <InputLabel htmlFor="password">Password</InputLabel>
                  <OutlinedInput
                    label="Password"
                    // autoComplete="password"
                    name="password"
                    required
                    fullWidth
                    id="password"
                    value={pass}
                    onChange={(e) => {
                      const password = e.target.value;
                      setPass(password);
                      const isPasswordValid = validatePassword(password);
                      setFormData({
                        ...formData,
                        password: password,
                      });
                      setFormErrors({
                        ...formErrors,
                        password: password.trim() === "",
                        passwordNotMatch: password !== cnfpass,
                        weakPassword: !isPasswordValid,
                      });
                      console.log(
                        "password !== cnfpass : ",
                        password !== cnfpass
                      );
                    }}
                    type={showPassword ? "text" : "password"}
                    endAdornment={
                      <InputAdornment position="end">
                        <IconButton
                          aria-label="toggle password visibility"
                          onClick={() => setShowPassword(!showPassword)}
                          edge="end"
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    }
                  />
                  {formErrors.password && (
                    <FormHelperText>Password must be filled</FormHelperText>
                  )}
                  {formErrors.weakPassword && (
                    <FormHelperText>
                      Password must contain at least 6 characters, including
                      uppercase, lowercase, numeric, and special characters
                    </FormHelperText>
                  )}
                  {formErrors.passwordNotMatch && (
                    <FormHelperText>Password does not match !</FormHelperText>
                  )}
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <TextField
                  required
                  fullWidth
                  name="confirmPassword"
                  label="Confirm Password"
                  type="password"
                  id="confirmPassword"
                  value={cnfpass}
                  onChange={(e) => {
                    const confirmPass = e.target.value;
                    setCnfpass(confirmPass);
                    setFormErrors({
                      ...formErrors,
                      confirmPassword: e.target.value.trim() === "",
                      passwordNotMatch: pass !== confirmPass,
                    });
                  }}
                  error={
                    formErrors.confirmPassword || formErrors.passwordNotMatch
                  }
                  helperText={
                    (formErrors.confirmPassword &&
                      "Confirm Password must be filled") ||
                    (formErrors.passwordNotMatch && "Password does not match !")
                  }
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  required
                  fullWidth
                  name="phoneNumber"
                  label="Phone Number"
                  id="phoneNumber"
                  // autoComplete="phoneNumber"
                  value={formData.phoneNumber}
                  onBlur={(e) => {
                    setFormData({
                      ...formData,
                      phoneNumber: e.target.value.trim(),
                    });
                  }}
                  onChange={(e) => {
                    const isValidPhoneNumber =
                      !isNaN(e.target.value) && e.target.value.length <= 10;
                    const isPhoneNumberFilled = e.target.value.trim() === "";
                    const isPhoneNumberLengthValid = e.target.value.length <= 9;
                    setFormData({
                      ...formData,
                      phoneNumber: isValidPhoneNumber
                        ? removeAllExceptNumber(e.target.value)
                        : formData.phoneNumber,
                    });
                    setFormErrors({
                      ...formErrors,
                      phoneNumber: isPhoneNumberFilled,
                      phoneNumberLength: isPhoneNumberLengthValid,
                    });
                  }}
                  error={formErrors.phoneNumber || formErrors.phoneNumberLength}
                  helperText={
                    (formErrors.phoneNumber && "Phone Number must be filled") ||
                    (formErrors.phoneNumberLength &&
                      "Phone Number must be 10 digits")
                  }
                />
              </Grid>
              <Grid item xs={6}>
                <FormControl
                  fullWidth
                  error={
                    formErrors.accountOwnerCustomer ||
                    formErrors.invalidEmailForAccountOwnerCustomer
                  }
                >
                  <Autocomplete
                    id="accountOwnerCustomer"
                    options={allCustomerAccountEmailList}
                    value={formData.accountOwnerCustomer}
                    onChange={(event, newValue) => {
                      setFormData({
                        ...formData,
                        accountOwnerCustomer: newValue,
                      });
                      if (
                        newValue !== null &&
                        newValue !== "" &&
                        isValidEmail(newValue)
                      ) {
                        setFormErrors({
                          ...formErrors,
                          accountOwnerCustomer: false,
                          invalidEmailForAccountOwnerCustomer: false,
                        });
                      } else {
                        setFormErrors({
                          ...formErrors,
                          accountOwnerCustomer: true,
                        });
                      }
                    }}
                    onInputChange={(event, newInputValue) => {
                      setFormData({
                        ...formData,
                        accountOwnerCustomer: newInputValue,
                      });
                      setFormErrors({
                        ...formErrors,
                        accountOwnerCustomer: false,
                      });
                      setFormErrors({
                        ...formErrors,
                        invalidEmailForAccountOwnerCustomer:
                          !isValidEmail(newInputValue),
                      });
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Account Owner Customer"
                        error={
                          formErrors.accountOwnerCustomer ||
                          formErrors.invalidEmailForAccountOwnerCustomer
                        }
                        helperText={
                          (formErrors.accountOwnerCustomer &&
                            "Account Owner Customer must be filled") ||
                          (formErrors.invalidEmailForAccountOwnerCustomer &&
                            "Account Owner Customer Email is not valid")
                        }
                      />
                    )}
                  />
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <FormControl
                  fullWidth
                  error={
                    formErrors.accountOwnerGW ||
                    formErrors.invalidEmailForAccountOwnerGW
                  }
                >
                  <Autocomplete
                    id="accountOwnerGW"
                    options={allGWAccountEmailList}
                    value={formData.accountOwnerGW}
                    onChange={(event, newValue) => {
                      setFormData({
                        ...formData,
                        accountOwnerGW: newValue,
                      });
                      if (
                        newValue !== null &&
                        newValue !== "" &&
                        isValidEmail(newValue)
                      ) {
                        setFormErrors({
                          ...formErrors,
                          accountOwnerGW: false,
                          invalidEmailForAccountOwnerGW: false,
                        });
                      } else {
                        setFormErrors({
                          ...formErrors,
                          accountOwnerGW: true,
                        });
                      }
                    }}
                    onInputChange={(event, newInputValue) => {
                      setFormData({
                        ...formData,
                        accountOwnerGW: newInputValue,
                      });
                      setFormErrors({
                        ...formErrors,
                        accountOwnerGW: false,
                      });
                      setFormErrors({
                        ...formErrors,
                        invalidEmailForAccountOwnerGW:
                          !isValidEmail(newInputValue),
                      });
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Account Owner GW"
                        error={
                          formErrors.accountOwnerGW ||
                          formErrors.invalidEmailForAccountOwnerGW
                        }
                        helperText={
                          (formErrors.accountOwnerGW &&
                            "Account Owner GW must be filled") ||
                          (formErrors.invalidEmailForAccountOwnerGW &&
                            "Account Owner GW Email is not valid")
                        }
                      />
                    )}
                  />
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth error={formErrors.homepage}>
                  <InputLabel id="homepage-label">Homepage</InputLabel>
                  <Select
                    labelId="homepage-label"
                    label="Homepage"
                    id="homepage"
                    value={formData.homepage}
                    onChange={(e) => {
                      const selectedHomepage = e.target.value;
                      setFormData({
                        ...formData,
                        homepage: selectedHomepage,
                      });
                      if (selectedHomepage !== "") {
                        setFormErrors({
                          ...formErrors,
                          homepage: false,
                        });
                      } else {
                        setFormErrors({
                          ...formErrors,
                          homepage: true,
                        });
                      }
                    }}
                  >
                    <MenuItem value="">
                      <h5>Select Homepage</h5>
                    </MenuItem>
                    {homePageNames.map((page) => (
                      <MenuItem key={page} value={page}>
                        {page}
                      </MenuItem>
                    ))}
                  </Select>
                  {formErrors.homepage && (
                    <FormHelperText>Homepage must be filled</FormHelperText>
                  )}
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <TextField
                  required
                  fullWidth
                  name="databaseName"
                  label="Database Name"
                  id="databaseName"
                  value={formData.databaseName}
                  onBlur={(e) => {
                    setFormData({
                      ...formData,
                      databaseName: e.target.value.trim(),
                    });
                  }}
                  onChange={(e) => {
                    setFormData({
                      ...formData,
                      databaseName: e.target.value.trim(),
                    });
                    setFormErrors({
                      ...formErrors,
                      databaseName: e.target.value.trim() === "",
                    });
                  }}
                  error={formErrors.databaseName}
                  helperText={
                    formErrors.databaseName && "Database Name must be filled"
                  }
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  required
                  fullWidth
                  name="databaseIP"
                  label="Database IP"
                  id="databaseIP"
                  value={formData.databaseIP}
                  onBlur={(e) => {
                    setFormData({
                      ...formData,
                      databaseIP: e.target.value.trim(),
                    });
                  }}
                  onChange={(e) => {
                    setFormData({
                      ...formData,
                      databaseIP: e.target.value.trim(),
                    });
                    setFormErrors({
                      ...formErrors,
                      databaseIP: e.target.value.trim() === "",
                    });
                  }}
                  error={formErrors.databaseIP}
                  helperText={
                    formErrors.databaseIP && "Database IP must be filled"
                  }
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  required
                  fullWidth
                  name="databaseUsername"
                  label="Database Username"
                  id="databaseUsername"
                  value={formData.databaseUsername}
                  onBlur={(e) => {
                    setFormData({
                      ...formData,
                      databaseUsername: e.target.value.trim(),
                    });
                  }}
                  onChange={(e) => {
                    setFormData({
                      ...formData,
                      databaseUsername: e.target.value.trim(),
                    });
                    setFormErrors({
                      ...formErrors,
                      databaseUsername: e.target.value.trim() === "",
                    });
                  }}
                  error={formErrors.databaseUsername}
                  helperText={
                    formErrors.databaseUsername &&
                    "Database Username must be filled"
                  }
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  required
                  fullWidth
                  name="databasePassword"
                  label="Database Password"
                  id="databasePassword"
                  type="password"
                  value={formData.databasePassword}
                  onBlur={(e) => {
                    setFormData({
                      ...formData,
                      databasePassword: e.target.value.trim(),
                    });
                  }}
                  onChange={(e) => {
                    setFormData({
                      ...formData,
                      databasePassword: e.target.value.trim(),
                    });
                    setFormErrors({
                      ...formErrors,
                      databasePassword: e.target.value.trim() === "",
                    });
                  }}
                  error={formErrors.databasePassword}
                  helperText={
                    formErrors.databasePassword &&
                    "Database Password must be filled"
                  }
                />
              </Grid>
            </Grid>
            <Box sx={{ mt: 2, display: "flex", justifyContent: "center" }}>
              <Button type="submit" variant="contained" color="success">
                Submit
              </Button>
            </Box>
          </Box>
        </form>
      </Card>
    </Container>
  );
};

export default Tenant;
