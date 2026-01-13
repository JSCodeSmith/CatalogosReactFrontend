const getAuthToken = () => {
  const activeUser = sessionStorage.getItem("activeUser");
  if (activeUser) {
    return sessionStorage.getItem(`token_${activeUser}`);
  }
  return localStorage.getItem("token");
};

export { getAuthToken };
