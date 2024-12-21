const getTokenExpirationTime = (token) => {
  if (!token) return null;
  const payload = JSON.parse(atob(token.split(".")[1])); // Decode JWT payload
  return payload.exp * 1000; // Expiration time in milliseconds
};

const hastokenExpired = () => {
  const token = localStorage.getItem("token"); // Or from any other storage you're using for the token
  const expirationTime = getTokenExpirationTime(token);

  if (expirationTime) {
    const currentTime = Date.now();
    const timeRemaining = expirationTime - currentTime;
    const hoursRemaining = Math.floor(timeRemaining / 3600000); // Divide by 3600000 to get hours
    const minutesRemaining = Math.floor((timeRemaining % 3600000) / 60000); // Remainder divided by 60000 to get minutes

    // Optionally, format it nicely
    const formattedTimeRemaining = `${hoursRemaining} hours ${minutesRemaining} minutes`;

    console.log(`Time remaining: ${formattedTimeRemaining}`);
    if(timeRemaining <= 120000)
        return true;

    return false;
  }
};

export { getTokenExpirationTime, hastokenExpired };
