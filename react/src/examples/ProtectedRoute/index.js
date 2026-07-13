/* eslint-disable react/prop-types */
import { useContext } from "react";
import PropTypes from 'prop-types';
import { Navigate } from "react-router-dom";
import { AuthContext } from "context";

const ProtectedRoute = ({ redirectPath = "/auth/login", children }) => {
  // Read both authorization status and initialization state from your global context
  const { isAuthenticated, initialized } = useContext(AuthContext);

  // SUCCESS: If context has not verified cookies yet, return null to avoid flashing login layout
  if (!initialized) {
    return null; // Alternatively, return a loading indicator here like <CircularProgress />
  }

  if (!isAuthenticated) {
    return <Navigate to={redirectPath} replace />;
  }

  return children;
};

ProtectedRoute.propTypes = {
  redirectPath: PropTypes.string,
  children: PropTypes.element.isRequired,
};

export default ProtectedRoute;