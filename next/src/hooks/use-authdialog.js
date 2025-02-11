'use client';


import { useContext, useState, useCallback } from 'react';
import { AuthContext } from 'src/context/AuthContextProvider';

function useAuthDialog() {
  const { isAuthenticated } = useContext(AuthContext);
  const [loginDialogOpen, setLoginDialogOpen] = useState(false);

  const requireAuth = useCallback((action) => {
    if (!isAuthenticated) {
      setLoginDialogOpen(true);
    } else {
      action(); // Execute the passed action if authenticated
    }
  }, [isAuthenticated]);

  const handleLoginDialogClose = () => {
    setLoginDialogOpen(false);
  };

  return { requireAuth, loginDialogOpen, handleLoginDialogClose };
}

export default useAuthDialog;
