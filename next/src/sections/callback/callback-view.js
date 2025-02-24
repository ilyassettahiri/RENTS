'use client';


import { useState, useEffect, useCallback, useMemo  } from "react";
import CrudService from "src/services/cruds-service";

import { useQuery } from '@tanstack/react-query';
import PropTypes from 'prop-types';

import axios from "axios";

import Divider from '@mui/material/Divider';



export default function ContactView({listingsData}) {


    console.log("Listings:", listingsData); // This will log your listings to the console






  return (
    <>

      <Divider sx={{ mb: { xs: 6, md: 20 } }} />
    </>
  );
}

ContactView.propTypes = {

  listingsData: PropTypes.object, // Expect article data or null
};
