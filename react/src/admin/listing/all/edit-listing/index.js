/* eslint-disable react/prop-types */

import { useState, useEffect, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";

// @mui material components
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";
import TeamProfileCard from "examples/Cards/TeamCards/TeamProfileCard";
import Divider from "@mui/material/Divider";
import { ListingDetailsToolbar } from "admin/components/ListingDetailsToolbar/ListingDetailsToolbar";


import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import { useTranslation } from 'react-i18next';
import SoftButton from "components/SoftButton";
import SoftEditor from "components/MDEditor";
import SoftSelect from "components/SoftSelect";
import SoftTypography from "components/SoftTypography";
import DateRange from "components/DateRange";
import dayjs from "dayjs";

// NewProduct page components
import FormField from "admin/components/FormField";

// Soft UI Dashboard PRO React example components
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";

// Custom components
import Pricing from "admin/listing/all/create-listing/components/Pricing";
import Address from "components/Address"; // Correct import statement
import CustomFileInput from "admin/listing/all/create-listing/components/EditFileInput";


import QA from "admin/listing/all/create-listing/components/QA";

import Itinerary from "admin/listing/all/create-listing/components/Itinerary";


import Policy from "admin/listing/all/create-listing/components/Policy";


import CrudService from "services/cruds-service";




import Surfs from 'admin/listing/all/create-listing/components/ListingDetail/Surfs';


import Cameras from 'admin/listing/all/create-listing/components/ListingDetail/Cameras';
import HighLight from "admin/listing/all/create-listing/components/HighLight";

import Tours from 'admin/listing/all/create-listing/components/ListingDetail/Tours';


import Apartments from 'admin/listing/all/create-listing/components/ListingDetail/Apartments';

import Riads from 'admin/listing/all/create-listing/components/ListingDetail/Riads';

import Villas from 'admin/listing/all/create-listing/components/ListingDetail/Villas';

import Activities from 'admin/listing/all/create-listing/components/ListingDetail/Activities';


import Electricaltools from 'admin/listing/all/create-listing/components/ListingDetail/Electricaltools';
import Excursions from 'admin/listing/all/create-listing/components/ListingDetail/Excursions';
import Mechanicaltools from 'admin/listing/all/create-listing/components/ListingDetail/Mechanicaltools';

import Services from 'admin/listing/all/create-listing/components/ListingDetail/Services';

import Boats from 'admin/listing/all/create-listing/components/ListingDetail/Boats';
import Caravans from 'admin/listing/all/create-listing/components/ListingDetail/Caravans';
import Cars from 'admin/listing/all/create-listing/components/ListingDetail/Cars';
import Motos from 'admin/listing/all/create-listing/components/ListingDetail/Motos';
import Scooters from 'admin/listing/all/create-listing/components/ListingDetail/Scooters';
import Taxiaeroports from 'admin/listing/all/create-listing/components/ListingDetail/Taxiaeroports';
import Transportations from 'admin/listing/all/create-listing/components/ListingDetail/Transportations';
import Velos from 'admin/listing/all/create-listing/components/ListingDetail/Velos';


const imagePath = process.env.REACT_APP_IMAGE_PATH || '';

// Define the dynamic paths for each image

const SurfsIcon = `${imagePath}/categories/Surfs.svg`;

const CamerasIcon = `${imagePath}/categories/Cameras.svg`;
const ToursIcon = `${imagePath}/categories/Tours.svg`;
const ApartmentsIcon = `${imagePath}/categories/Apartments.svg`;


const RiadsIcon = `${imagePath}/categories/Riads.svg`;

const VillasIcon = `${imagePath}/categories/Villas.svg`;
const ActivitiesIcon = `${imagePath}/categories/Activities.svg`;
const ElectricaltoolsIcon = `${imagePath}/categories/Electricaltools.svg`;
const ExcursionsIcon = `${imagePath}/categories/Excursions.svg`;
const MechanicaltoolsIcon = `${imagePath}/categories/Mechanicaltools.svg`;
const ServicesIcon = `${imagePath}/categories/Services.svg`;

const BoatsIcon = `${imagePath}/categories/Boats.svg`;
const CaravansIcon = `${imagePath}/categories/Caravans.svg`;
const CarsIcon = `${imagePath}/categories/Cars.svg`;
const MotosIcon = `${imagePath}/categories/Motos.svg`;
const ScootersIcon = `${imagePath}/categories/Scooters.svg`;
const TaxiaeroportsIcon = `${imagePath}/categories/Taxiaeroports.svg`;
const TransportationsIcon = `${imagePath}/categories/Transportations.svg`;
const VelosIcon = `${imagePath}/categories/Velos.svg`;

export {
 
  
  SurfsIcon,
  
  CamerasIcon,
  
  ToursIcon,
  ApartmentsIcon,
  
 
  
  RiadsIcon,
  
  VillasIcon,
  ActivitiesIcon,
 
  
  ElectricaltoolsIcon,
  ExcursionsIcon,
  MechanicaltoolsIcon,
  
 
  ServicesIcon,

  BoatsIcon,
  
  CaravansIcon,
  CarsIcon,
  
  MotosIcon,
  ScootersIcon,
  TaxiaeroportsIcon,
  TransportationsIcon,
  VelosIcon
};












function EditListing() {
  const { t } = useTranslation();



  const navigate = useNavigate();
  const { id } = useParams();


  const clickDeleteHandler = async () => {
    const isConfirmed = window.confirm("Are you sure you want to delete this listing?");
  
    if (!isConfirmed) {
      // If the user cancels, stop the function execution
      return;
    }
  
    try {
      // Send delete request
      await CrudService.deleteListing(id);
      
      // Navigate after successful deletion
      navigate("/listing/create-listing");
    } catch (error) {
      console.error('Failed to delete listing:', error);
      // You can show an error message here if needed
    }
  };
  
  
  const [data, setData] = useState(null);

  const category= data?.category;
  const url= data?.url;
  
  const city= data?.city;





  const clickOpenHandler = (category, url, city) => {
    
   
    // Build the full URL based on category
    const baseUrl = category === 'services'
      ? `en/${city}/${url}`
      : category === 'jobs'
      ? `en/${city}/${url}`
      : `en/${city}/${category}/${url}`; // Default URL for other categories
    
      window.open(`https://rents.ma/${baseUrl}`, '_blank'); 
  };
  
  



 

  const [activitiesData, setActivitiesData] = useState({
    type: '',
    equipment: [],
    ageRequirement: '',
    duration: '',
    language: [],
    cancellation: '',
    safetyEquipment: [],
    monitor: '',
    moreDetails: [],

  });
  
    const [apartmentsData, setApartmentsData] = useState({

      surface: '', 

      
      
      kitchen: [],
      securitySystem: [],
      livingRooms: '',
      bathrooms: '',
      rooms: '',
      bedrooms: '',
     

      facilities: [],
      amenities: [],
      services: [],
      moreDetails: [],

    });
    
    
 
  

  const [boatsData, setBoatsData] = useState({
    boatsType: '',
    cruiseCapacity: '',
    numberOfCabins: '',
    berthsInCabin: '',
    dailyCruisingTime: '',
    length: '',
    security: [],
    navigation: [],
    kitchenEquipment: [],
    moreDetails: [],

  });
  


  const [camerasData, setCamerasData] = useState({
    photoSize: '',
    sensorSize: '',
    imageStabilization: '',
    shutterSpeed: '',
    exposureControl: '',
    imageResolution: '',
    condition: '',
    connectivity: [],
    memory: '',
    lens: '',
    moreDetails: [],

  });
  
 
  
  const [caravansData, setCaravansData] = useState({
    gearbox: '',

    model: '',
    sleepingSpaces: '',
    pets: '',
    insurance: '',

    fuelType: '',
    kitchenEquipment: [],
    toilet: '',
    furniture: [],
    accessories: [],
    moreDetails: [],

  });
  

  const [carsData, setCarsData] = useState({

    model: '',
    transmission: '',
    fuelType: '',
    numberOfDoors: '',
    condition: '',
    seats: '',
    insurance: '',
    moreDetails: [],


  });
  
 
  


  

  
  
  const [electricaltoolsData, setElectricaltoolsData] = useState({
    toolType: '',
    condition: '',
    voltage: '',
    amperage: [],
    cordLength: [],
    batteryLife: [],
    display: '',
    frequency: '',
    temperature: [],
    voltageSensingRanges: '',
    detector: '',
    operatingAltitude: '',
    compatible: '',
    bindingAngle: [],
    accessories: '',
    style: '',
    moreDetails: [],

  });

  


  
  
  



 

  
      

    const [excursionsData, setExcursionsData] = useState({
      excursionType: '',
      duration: '',
      meetingPoint: '',
      includes: [],
      notIncluded: [],
      groupSize: '',
      languages: [],
      accessibility: '',
      
      moreDetails: [],

    });

 
  




  
  

  const [mechanicaltoolsData, setMechanicaltoolsData] = useState({
    toolType: '',
    condition: '',
    powerSource: '',
    voltage: '',
    batteryLife: '',
    bladeDiameter: '',
    material: '',
    style: '',
    cuttingWidth: '',
    carburetorType: '',
    moreDetails: [],

  });

  
 
  

  const [motosData, setMotosData] = useState({
    motoTypes: '',
    brand: '',

    condition: '',
    gearbox: '',
    
    insurance: '',
    power: '',
    speed: '',
    toolkit: [],
    intercom: '',
    moreDetails: [],

  });
  
  

  
  const [toursData, setToursData] = useState({
      
      

      type: '',
      duration: '',
      
      includes: '',
      language: [],
      bring: [],
      departure: '',
      
      cancellation: '',
      
      
      moreDetails: [],

  });

  
  

 
  

   

    
    


    const [riadsData, setRiadsData] = useState({

      surface: '',
      kitchen: [],

      securitySystem: [],
      rooms: '',
      livingRooms: '',
      bedrooms: '',
      bathrooms: '',
      view: '',
      facilities: [],
      amenities: [],
      services: [],
      moreDetails: [],

    });

  

  const [scootersData, setScootersData] = useState({



    model: '',
    power: '',
    speed: '',


    condition: '',
    moreDetails: [],

  });

  
    
  const [servicesData, setServicesData] = useState({
    languages: [],
    experience: '',
    type: '',
    
    education: '',
    
    deliveryTime: '',
    moreDetails: [],

  });



  const [surfsData, setSurfsData] = useState({
    surfCategory: '',
    surfTypes: '',
    surfingSize: '',
    surfWetsuits: [],
    surfOther: [],
    moreDetails: [],

  });



  const [taxiaeroportsData, setTaxiaeroportsData] = useState({

    model: '',
    driverName: '',
    vehicleNumber: '', 
    driverContact: '',
    taxiType: '',  

    passengers: '',
    luggage: '',
    storage: '',
    moreDetails: [],

  });
  
 

 



  const [transportationsData, setTransportationsData] = useState({

    model: '',
    driverName: '',
    vehicleNumber: '',
    type: '',
    
    condition: '',
    gearbox: '',
    passengers: '',
    luggage: '',
    
    duration: [],
    
    moreDetails: [],

  });
  
  const [velosData, setVelosData] = useState({
    bikeType: '',
    seatpost: '',
    condition: '',
    storage: [],
    fork: '',
    gear: '',
    moreDetails: [],

  });

  
  const [villasData, setVillasData] = useState({

    surface: '',

    rooms: '',
    livingRooms: '',
    bedrooms: '',
    bathrooms: '',
    view: '',
    securitySystem: [],
    facilities: [],
    amenities: [],
    services: [],
    moreDetails: [],

  });
  
  
 
  const [ids, setIds] = useState({
    listingid: "",
    
    
  });

  const [title, setTitle] = useState({
    text: "",
    error: false,
    textError: "",
  });



    const [seo, setSeo] = useState({
      text: "",
      error: false,
      textError: "",
    });

  const [address, setAddress] = useState({
    address: { value: "", error: false, textError: "" },
    city: { value: "", error: false, textError: "" },
    country: { value: "Morocco", error: false, textError: "" },
    zip: { value: "", error: false, textError: "" },
  });


  const [pricing, setPricing] = useState({
    price: { value: "", error: false, textError: "" },
    currency: { value: "MAD", error: false, textError: "" },
    per: { value: "Day", error: false, textError: "" },

    phone: { value: "", error: false, textError: "" },
  });
  


  const [highlight, setHighlight] = useState({
    detaila: { value: "", error: false, textError: "" },
    answerdetaila: { value: "", error: false, textError: "" },

    detailb: { value: "", error: false, textError: "" },
    answerdetailb: { value: "", error: false, textError: "" },

    detailc: { value: "", error: false, textError: "" },
    answerdetailc: { value: "", error: false, textError: "" },

    
  });

  const [qa, setQa] = useState({
    questiona: { value: "", error: false, textError: "" },
    answera: { value: "", error: false, textError: "" },

    questionb: { value: "", error: false, textError: "" },
    answerb: { value: "", error: false, textError: "" },

    questionc: { value: "", error: false, textError: "" },
    answerc: { value: "", error: false, textError: "" },
  });

  const [policy, setPolicy] = useState({
    policiea: { value: "", error: false, textError: "" },
    policieb: { value: "", error: false, textError: "" },
    policiec: { value: "", error: false, textError: "" },
    policied: { value: "", error: false, textError: "" },
  });


  const [itinerary, setItinerary] = useState({
    day1title: { value: "", error: false, textError: "" },
    day1desc: { value: "", error: false, textError: "" },

    day2title: { value: "", error: false, textError: "" },
    day2desc: { value: "", error: false, textError: "" },

    day3title: { value: "", error: false, textError: "" },
    day3desc: { value: "", error: false, textError: "" },

    day4title: { value: "", error: false, textError: "" },
    day4desc: { value: "", error: false, textError: "" },

    day5title: { value: "", error: false, textError: "" },
    day5desc: { value: "", error: false, textError: "" },

    day6title: { value: "", error: false, textError: "" },
    day6desc: { value: "", error: false, textError: "" },

    day7title: { value: "", error: false, textError: "" },
    day7desc: { value: "", error: false, textError: "" },
  });




  const [selectedCategory, setSelectedCategory] = useState({
    value: "",
    error: false,
    textError: "",
  });
  


  const [selectedFiles, setSelectedFiles] = useState([]);
  const [fileError, setFileError] = useState("");



  const [oldFiles, setOldFiles] = useState([]);


  const [description, setDescription] = useState({
    value: "",
    error: false,
    textError: "",
  });

  const urlPattern = /(https?:\/\/[^\s]+)/;


  const [dateRange, setDateRange] = useState([dayjs(), dayjs().add(1, 'year')]);

  


  const handlePricingChange = (e, nameOverride, valueOverride) => {
    // Determine name and value based on event or provided overrides (for select inputs)
    const name = nameOverride || e.target.name;
    const value = valueOverride || e.target.value;
  
    
  
    setPricing((prevPricing) => ({
      ...prevPricing,
      [name]: {
        ...prevPricing[name],
        value: value,
        error:
          value.trim().length === 0 ||
          (name === "price" && (isNaN(value) || Number(value) <= 0)) || // Price must be a positive number
          (name === "phone" && (!/^\d+$/.test(value) || value.length < 10 || value.length > 15)), // Phone validation
        textError:
          value.trim().length === 0
            ? `${name.charAt(0).toUpperCase() + name.slice(1)} is required.`
            : name === "price" && (isNaN(value) || Number(value) <= 0)
            ? "Price must be a positive number."
            : name === "phone" && (!/^\d+$/.test(value) || value.length < 10 || value.length > 15)
            ? "Phone must be a number between 10 and 15 digits."
            : "",
      },
    }));
  };



  const handleHighlightChange = (e, nameOverride, valueOverride) => {
    const name = nameOverride || e.target.name;
    const value = valueOverride || e.target.value;

    // Validation rules
    let error = false;
    let textError = "";

    if (value.trim().length > 0) {
      if (value.length > 255) {
        error = true;
        textError = `${name.charAt(0).toUpperCase() + name.slice(1)} cannot exceed 255 characters.`;
      } else if (urlPattern.test(value)) {
        error = true;
        textError = `${name.charAt(0).toUpperCase() + name.slice(1)} cannot contain a URL.`;
      }
    }

    setHighlight((prevHighlight) => ({
      ...prevHighlight,
      [name]: {
        ...prevHighlight[name],
        value,
        error,
        textError,
      },
    }));
  };


  const handleQaChange = (e, nameOverride, valueOverride) => {
    const name = nameOverride || e.target.name;
    const value = valueOverride || e.target.value;


    let error = false;
    let textError = "";

    if (value.trim().length > 0) {
      if (value.length > 255) {
        error = true;
        textError = `${name.charAt(0).toUpperCase() + name.slice(1)} cannot exceed 255 characters.`;
      } else if (urlPattern.test(value)) {
        error = true;
        textError = `${name.charAt(0).toUpperCase() + name.slice(1)} cannot contain a URL.`;
      }
    }

    setQa((prevQa) => ({
      ...prevQa,
      [name]: {
        ...prevQa[name],
        value,
        error,
        textError,
      },
    }));
  };






    const imgPattern = /<img\b[^>]*>/i;

  const handleItineraryChange = (e, nameOverride, valueOverride) => {
      const name = nameOverride || e.target.name;
      const value = valueOverride || e.target.value;

      let error = false;
      let textError = "";

      // Title validation (shorter, plain text, no URL)
      if (name.endsWith("title")) {
        if (value.trim().length > 0) {
          if (value.length > 255) {
            error = true;
            textError = `${name} cannot exceed 255 characters.`;
          } else if (urlPattern.test(value)) {
            error = true;
            textError = `${name} cannot contain URLs.`;
          }
        }
      }

      // Description validation (longer, allow empty, no URL or images)
      if (name.endsWith("desc")) {
        if (value.trim().length > 0) {
          if (value.length > 2055) {
            error = true;
            textError = `${name} cannot exceed 2055 characters.`;
          } else if (urlPattern.test(value)) {
            error = true;
            textError = `${name} cannot contain URLs.`;
          } else if (imgPattern.test(value)) {
            error = true;
            textError = `${name} cannot contain images.`;
          }
        }
      }

      setItinerary((prev) => ({
        ...prev,
        [name]: {
          ...prev[name],
          value,
          error,
          textError,
        },
      }));
  };




  const handlePolicyChange = (e, nameOverride, valueOverride) => {
    const name = nameOverride || e.target.name;
    const value = valueOverride || e.target.value;

    let error = false;
    let textError = "";

    if (value.trim().length > 0) {
      if (value.length > 255) {
        error = true;
        textError = `${name.charAt(0).toUpperCase() + name.slice(1)} cannot exceed 255 characters.`;
      } else if (urlPattern.test(value)) {
        error = true;
        textError = `${name.charAt(0).toUpperCase() + name.slice(1)} cannot contain a URL.`;
      }
    }

    setPolicy((prevPolicy) => ({
      ...prevPolicy,
      [name]: {
        ...prevPolicy[name],
        value,
        error,
        textError,
      },
    }));
  };




  const changeTitleHandler = (e) => {
    const newText = e.target.value;
  
    setTitle((prevTitle) => ({
      ...prevTitle,
      text: newText,
      error: newText.trim().length === 0 || newText.length > 255 || urlPattern.test(newText),
      textError: newText.trim().length === 0
        ? "The Title name is required."
        : newText.length > 255
        ? "The Title cannot exceed 255 characters."
        : urlPattern.test(newText)
        ? "The Title cannot contain a URL."
        : "",
    }));
  };
  
  


  const changeSeoHandler = (e) => {
    const newText = e.target.value;
  
    setSeo((prevSeo) => ({
      ...prevSeo,
      text: newText,
      error: newText.trim().length === 0 || newText.length > 255 || urlPattern.test(newText),
      textError: newText.trim().length === 0
        ? "The Seo is required."
        : newText.length > 255
        ? "The Seo cannot exceed 255 characters."
        : urlPattern.test(newText)
        ? "The Seo cannot contain a URL."
        : "",
    }));
  };
  
  



  const changeDescriptionHandler = (newText) => {
    
  
    // Regular expressions for URLs and image tags
    const urlPattern = /(https?:\/\/[^\s]+)/g;
    const imgPattern = /<img\b[^>]*>/i;
  
    // Check for errors
    const isEmpty = newText.trim().length === 0;
    const isTooLong = newText.length > 2055;
    const containsUrl = urlPattern.test(newText);
    const containsImg = imgPattern.test(newText);
  
    setDescription((prevDescription) => ({
      ...prevDescription,
      value: newText,
      error: isEmpty || isTooLong || containsUrl || containsImg,
      textError: isEmpty
        ? "The Description is required"
        : isTooLong
        ? "The Description cannot exceed 2055 characters"
        : containsUrl
        ? "The Description cannot contain URLs"
        : containsImg
        ? "The Description cannot contain images"
        : "",
    }));
  };
  


  
  const handleAddressChange = (e, nameOverride, valueOverride) => {
    const name = nameOverride || e.target.name;
    const value = valueOverride || e.target.value;
  
   
  
    setAddress((prevAddress) => ({
      ...prevAddress,
      [name]: {
        ...prevAddress[name],
        value: value,
        error: value.trim().length === 0 || value.length > 255 || urlPattern.test(value),
        textError:
          value.trim().length === 0
          ? `${name.charAt(0).toUpperCase() + name.slice(1)} is required.`
          : value.length > 255
          ? `${name.charAt(0).toUpperCase() + name.slice(1)} cannot exceed 255 characters.`
          : urlPattern.test(value)
          ? `${name.charAt(0).toUpperCase() + name.slice(1)} cannot contain a URL.`
          : "",
      },
    }));

    
  };
  

  
 
  const handleCategoryChange = (selectedOption) => {
    setSelectedCategory({
      value: selectedOption.value,
      error: selectedOption.value.trim().length === 0, // Set error if value is empty
      textError: selectedOption.value.trim().length === 0 ? "A category must be selected" : "",
    });
  };

  const handleFilesChange = (files) => {
    const acceptedTypes = ["image/jpeg", "image/png", "image/tiff", "image/jpg", "image/webp", "image/gif"];
  
    // Extract old (existingFiles as strings) and new files (updatedSelectedFiles as File objects)
    const { existingFiles, updatedSelectedFiles } = files; 
  
   
    
    // Set the old files (which are paths/URLs)
    setOldFiles(existingFiles); 
  
    // Check if both existingFiles and updatedSelectedFiles are empty
    if ((!existingFiles || existingFiles.length === 0) && (!updatedSelectedFiles || updatedSelectedFiles.length === 0)) {
      setFileError("Please select at least one image.");
      setSelectedFiles([]); // Clear new selected files
      return;
    }
  
    // Check if there are any new files (updatedSelectedFiles)
    if (updatedSelectedFiles && updatedSelectedFiles.length > 0) {
      // Validate new files (File objects)
      for (let i = 0; i < updatedSelectedFiles.length; i++) {
        const file = updatedSelectedFiles[i];

        // Check if file type is acceptable
        if (!acceptedTypes.includes(file.type)) {
          setFileError("Only image files (jpg, png, gif, tiff, webp) are allowed.");
          setSelectedFiles([]); // Clear new selected files if validation fails
          return;
        }
      }
    }
  
    // Clear any existing file errors and update new selected files
    setFileError("");
    setSelectedFiles(updatedSelectedFiles); // Update new selected files (File objects)
  };
  
  

  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        const res = await CrudService.getListing(id);
        
        const fetchedData = res.data.attributes;
        

        setData(fetchedData);

        // Common fields
        const {
          title,
          seo,
          description,
          startdate,
          enddate,
          address,
          listingid,
          city,
          country,
          zip,
          status,
          category,
          price,
          currency  ,
          per  ,

           // QA fields
          questiona,
          answera,
          questionb,
          answerb,
          questionc,
          answerc,

          // Policy fields
          policiea,
          policieb,
          policiec,
          policied,

          // Highlight fields
          detaila,
          answerdetaila,
          detailb,
          answerdetailb,
          detailc,
          answerdetailc,


          // Itinerary fields
          day1title,
          day1desc,
          day2title,
          day2desc,
          day3title,
          day3desc,
          day4title,
          day4desc,
          day5title,
          day5desc,
          day6title,
          day6desc,
          day7title,
          day7desc,



          phone  ,
          
          images = [],
        } = fetchedData;
  
        
  
        // Set common data
        setTitle({ text: title, error: false, textError: "" });
        setSeo({ text: seo, error: false, textError: "" });

        

        setDescription({
          value: description,
          error: false,
          textError: ""
        });

        setSelectedCategory({
          value: category,
          error: false,
          textError: ""
        });
        

        setAddress({
          address: { value: address, error: false, textError: "" },
          city: { value: city, error: false, textError: "" },
          country: { value: country, error: false, textError: "" },
          zip: { value: zip, error: false, textError: "" },
        });
        
        setPricing({
          price: { value: price, error: false, textError: "" },
          per: { value: per, error: false, textError: "" },
          currency: { value: currency, error: false, textError: "" },

          phone: { value: phone, error: false, textError: "" },
        });

        

        setQa({
          questiona: { value: questiona, error: false, textError: "" },
          answera:   { value: answera,   error: false, textError: "" },

          questionb: { value: questionb, error: false, textError: "" },
          answerb:   { value: answerb,   error: false, textError: "" },

          questionc: { value: questionc, error: false, textError: "" },
          answerc:   { value: answerc,   error: false, textError: "" },
        });

        setPolicy({
          policiea: { value: policiea, error: false, textError: "" },
          policieb: { value: policieb, error: false, textError: "" },
          policiec: { value: policiec, error: false, textError: "" },
          policied: { value: policied, error: false, textError: "" },
        });

       
        
        setIds({ listingid });
        setDateRange([dayjs(startdate), dayjs(enddate)]);
        
        
        setSelectedStatus(status);
        setInitialStatus(status);

        setOldFiles(images);
        
  
        // Switch statement to handle category-specific data
        switch (category) {
          
         
          
         
         
          
          case 'surf': {
            

            setSurfsData({
              surfCategory: fetchedData.surfs.surfCategory || '',
              surfTypes: fetchedData.surfs.surfTypes || '',
              surfingSize: fetchedData.surfs.surfingSize || '',
              surfWetsuits: fetchedData.surfs.surfWetsuits || [],
              surfOther: fetchedData.surfs.surfOther || [],
              moreDetails: fetchedData.surfs.moreDetails || [],
            });

            break;
          }
          
          
          case 'cameras': {
            

            setCamerasData({
              photoSize: fetchedData.cameras.photoSize || '',
              sensorSize: fetchedData.cameras.sensorSize || '',
              imageStabilization: fetchedData.cameras.imageStabilization || '',
              shutterSpeed: fetchedData.cameras.shutterSpeed || '',
              exposureControl: fetchedData.cameras.exposureControl || '',
              imageResolution: fetchedData.cameras.imageResolution || '',
              condition: fetchedData.cameras.condition || '',
              connectivity: fetchedData.cameras.connectivity || [],
              memory: fetchedData.cameras.memory || '',
              lens: fetchedData.cameras.lens || '',
              moreDetails: fetchedData.cameras.moreDetails || [],
            });


            break;
          }
          
         
          
          
       
       
          
         
          case 'tours': {
            

            setToursData({
              type: fetchedData.tours.type || '',
              duration: fetchedData.tours.duration || '',
              includes: fetchedData.tours.includes || '',
              language: fetchedData.tours.language || [],
              bring: fetchedData.tours.bring || [],
              
              departure: fetchedData.tours.departure || '',

              cancellation: fetchedData.tours.cancellation || '',
              
              moreDetails: fetchedData.tours.moreDetails || [],
            });

             setItinerary({
              day1title: { value: fetchedData.tours.day1title, error: false, textError: "" },
              day1desc:  { value: fetchedData.tours.day1desc,  error: false, textError: "" },

              day2title: { value: fetchedData.tours.day2title, error: false, textError: "" },
              day2desc:  { value: fetchedData.tours.day2desc,  error: false, textError: "" },

              day3title: { value: fetchedData.tours.day3title, error: false, textError: "" },
              day3desc:  { value: fetchedData.tours.day3desc,  error: false, textError: "" },

              day4title: { value: fetchedData.tours.day4title, error: false, textError: "" },
              day4desc:  { value: fetchedData.tours.day4desc,  error: false, textError: "" },

              day5title: { value: fetchedData.tours.day5title, error: false, textError: "" },
              day5desc:  { value: fetchedData.tours.day5desc,  error: false, textError: "" },

              day6title: { value: fetchedData.tours.day6title, error: false, textError: "" },
              day6desc:  { value: fetchedData.tours.day6desc,  error: false, textError: "" },

              day7title: { value: fetchedData.tours.day7title, error: false, textError: "" },
              day7desc:  { value: fetchedData.tours.day7desc,  error: false, textError: "" },
            });


            break;
          }
          
          
          case 'apartments': {
            

            setApartmentsData({

              
              surface: fetchedData.apartments.surface || '',

              facilities: fetchedData.apartments.facilities || [],
              amenities: fetchedData.apartments.amenities || [],

              services: fetchedData.apartments.services || [],
              kitchen: fetchedData.apartments.kitchen || [],
              securitySystem: fetchedData.apartments.securitySystem || [],
              livingRooms: fetchedData.apartments.livingRooms || '',
              bathrooms: fetchedData.apartments.bathrooms || '',
              rooms: fetchedData.apartments.rooms || '',
              bedrooms: fetchedData.apartments.bedrooms || '',
              moreDetails: fetchedData.apartments.moreDetails || [],
            });

            break;
          }
          
          
          case 'riads': {
            

            setRiadsData({
              securitySystem: fetchedData.riads.securitySystem || [],
              rooms: fetchedData.riads.rooms || '',
              livingRooms: fetchedData.riads.livingRooms || '',
              bedrooms: fetchedData.riads.bedrooms || '',
              bathrooms: fetchedData.riads.bathrooms || '',
              view: fetchedData.riads.view || '',

              surface: fetchedData.riads.surface || '',
              kitchen: fetchedData.riads.kitchen || [],

              facilities: fetchedData.riads.facilities || [],
              amenities: fetchedData.riads.amenities || [],
              services: fetchedData.riads.services || [],
              moreDetails: fetchedData.riads.moreDetails || [],
            });

            break;
          }
         
          case 'villas': {
            

            setVillasData({
              rooms: fetchedData.villas.rooms || '',
              livingRooms: fetchedData.villas.livingRooms || '',
              bedrooms: fetchedData.villas.bedrooms || '',
              bathrooms: fetchedData.villas.bathrooms || '',
              view: fetchedData.villas.view || '',
              securitySystem: fetchedData.villas.securitySystem || [],
              facilities: fetchedData.villas.facilities || [],

              surface: fetchedData.villas.surface || '',

              amenities: fetchedData.villas.amenities || [],
              services: fetchedData.villas.services || [],
              moreDetails: fetchedData.villas.moreDetails || [],
            });

            break;
          }
          case 'activities': {
           

            setActivitiesData({
              type: fetchedData.activities.type || '',
              equipment: fetchedData.activities.equipment || [],
              ageRequirement: fetchedData.activities.ageRequirement || '',
              duration: fetchedData.activities.duration || '',
              language: fetchedData.activities.language || [],
              cancellation: fetchedData.activities.cancellation || '',
              safetyEquipment: fetchedData.activities.safetyEquipment || [],
              monitor: fetchedData.activities.monitor || '',
              moreDetails: fetchedData.activities.moreDetails || [],
            });

            setHighlight({
              detaila:   { value: fetchedData.activities.detaila,   error: false, textError: "" },
              answerdetaila:  { value: fetchedData.activities.answerdetaila,  error: false, textError: "" },

              detailb:   { value: fetchedData.activities.detailb,   error: false, textError: "" },
              answerdetailb:  { value: fetchedData.activities.answerdetailb,  error: false, textError: "" },

              detailc:   { value: fetchedData.activities.detailc,   error: false, textError: "" },
              answerdetailc:  { value: fetchedData.activities.answerdetailc,  error: false, textError: "" },

            
            });


            break;
          }
          
          
          case 'electrical-tools': {
            

            setElectricaltoolsData({
              toolType: fetchedData.electricaltools.toolType || '',
              condition: fetchedData.electricaltools.condition || '',
              voltage: fetchedData.electricaltools.voltage || '',
              amperage: fetchedData.electricaltools.amperage || [],
              cordLength: fetchedData.electricaltools.cordLength || [],
              batteryLife: fetchedData.electricaltools.batteryLife || [],
              display: fetchedData.electricaltools.display || '',
              frequency: fetchedData.electricaltools.frequency || '',
              temperature: fetchedData.electricaltools.temperature || [],
              voltageSensingRanges: fetchedData.electricaltools.voltageSensingRanges || '',
              detector: fetchedData.electricaltools.detector || '',
              operatingAltitude: fetchedData.electricaltools.operatingAltitude || '',
              compatible: fetchedData.electricaltools.compatible || '',
              bindingAngle: fetchedData.electricaltools.bindingAngle || [],
              accessories: fetchedData.electricaltools.accessories || '',
              style: fetchedData.electricaltools.style || '',
              moreDetails: fetchedData.electricaltools.moreDetails || [],
            });

            break;
          }
          case 'excursions': {
            

            setExcursionsData({
              excursionType: fetchedData.excursions.excursionType || '',
              duration: fetchedData.excursions.duration || '',
              meetingPoint: fetchedData.excursions.meetingPoint || '',
              includes: fetchedData.excursions.includes || [],
              notIncluded: fetchedData.excursions.notIncluded || [],
              groupSize: fetchedData.excursions.groupSize || '',
              languages: fetchedData.excursions.languages || [],
              accessibility: fetchedData.excursions.accessibility || '',
              
              moreDetails: fetchedData.excursions.moreDetails || [],
            });


             setHighlight({
              detaila:   { value: fetchedData.excursions.detaila,   error: false, textError: "" },
              answerdetaila:  { value: fetchedData.excursions.answerdetaila,  error: false, textError: "" },

              detailb:   { value: fetchedData.excursions.detailb,   error: false, textError: "" },
              answerdetailb:  { value: fetchedData.excursions.answerdetailb,  error: false, textError: "" },

              detailc:   { value: fetchedData.excursions.detailc,   error: false, textError: "" },
              answerdetailc:  { value: fetchedData.excursions.answerdetailc,  error: false, textError: "" },

            
            });

            break;
          }
          case 'mechanical-tools': {
            

            setMechanicaltoolsData({
              toolType: fetchedData.mechanicaltools.toolType || '',
              condition: fetchedData.mechanicaltools.condition || '',
              powerSource: fetchedData.mechanicaltools.powerSource || '',
              voltage: fetchedData.mechanicaltools.voltage || '',
              batteryLife: fetchedData.mechanicaltools.batteryLife || '',
              bladeDiameter: fetchedData.mechanicaltools.bladeDiameter || '',
              material: fetchedData.mechanicaltools.material || '',
              style: fetchedData.mechanicaltools.style || '',
              cuttingWidth: fetchedData.mechanicaltools.cuttingWidth || '',
              carburetorType: fetchedData.mechanicaltools.carburetorType || '',
              moreDetails: fetchedData.mechanicaltools.moreDetails || [],
            });

            break;
          }
         
         
          case 'services': {
            

            setServicesData({
              languages: fetchedData.services.languages || [],
              experience: fetchedData.services.experience || '',
              type: fetchedData.services.type || '',
              education: fetchedData.services.education || '',
              deliveryTime: fetchedData.services.deliveryTime || '',
              moreDetails: fetchedData.services.moreDetails || [],
            });

            break;
          }

          

          case 'boats': {
            
            

              setBoatsData({
                boatsType: fetchedData.boats.boatType || '',
                cruiseCapacity: fetchedData.boats.cruiseCapacity || '',
                numberOfCabins: fetchedData.boats.numberOfCabins || '',
                berthsInCabin: fetchedData.boats.berthsInCabin || '',
                dailyCruisingTime: fetchedData.boats.dailyCruisingTime || '',
                length: fetchedData.boats.length || '',
                security: fetchedData.boats.security || [],
                navigation: fetchedData.boats.navigation || [],
                kitchenEquipment: fetchedData.boats.kitchenEquipment || [],
                moreDetails: fetchedData.boats.moreDetails || [],
              });

              
              

            break;
          }
          
          case 'caravans': {
            
            setCaravansData({

              model: fetchedData.caravans.model || '',
              sleepingSpaces: fetchedData.caravans.sleepingSpaces || '',
              pets: fetchedData.caravans.pets || '',
              insurance: fetchedData.caravans.insurance || '',


              gearbox: fetchedData.caravans.gearbox || '',
              fuelType: fetchedData.caravans.fuelType || '',
              kitchenEquipment: fetchedData.caravans.kitchenEquipment || [],
              toilet: fetchedData.caravans.toilet || '',
              furniture: fetchedData.caravans.furniture || [],
              accessories: fetchedData.caravans.accessories || [],
              moreDetails: fetchedData.caravans.moreDetails || [],
            });

            break;
          }
          case 'cars': {
            

            setCarsData({
              transmission: fetchedData.cars.transmission || '',
              model: fetchedData.cars.model || '',
              insurance: fetchedData.cars.insurance || '',
              fuelType: fetchedData.cars.fuelType || '',
              numberOfDoors: fetchedData.cars.numberOfDoors || '',
              condition: fetchedData.cars.condition || '',
              seats: fetchedData.cars.seats || '',
              moreDetails: fetchedData.cars.moreDetails || [],
            });

            break;
          }
          
          case 'motorcycles': {
            
            setMotosData({
              condition: fetchedData.motos.condition || '',
              motoTypes: fetchedData.motos.motoTypes || '',
              brand: fetchedData.motos.brand || '',
              gearbox: fetchedData.motos.gearbox || '',
              insurance: fetchedData.motos.insurance || '',
              power: fetchedData.motos.power || '',
              speed: fetchedData.motos.speed || '',
              toolkit: fetchedData.motos.toolkit || '',
              intercom: fetchedData.motos.intercom || '',
              moreDetails: fetchedData.motos.moreDetails || [],
            });

            break;
          }
          case 'scooters': {
            

            setScootersData({

              model: fetchedData.scooters.model || '',
              power: fetchedData.scooters.power || '',
              speed: fetchedData.scooters.speed || '',


              condition: fetchedData.scooters.condition || '',
              moreDetails: fetchedData.scooters.moreDetails || [],
            });
            break;
          }
          case 'airport-taxis': {
            
            setTaxiaeroportsData({


              model: fetchedData.taxiaeroports.model || '',
              driverName: fetchedData.taxiaeroports.driverName || '',
              vehicleNumber: fetchedData.taxiaeroports.vehicleNumber || '',
              driverContact: fetchedData.taxiaeroports.driverContact || '',
              taxiType: fetchedData.taxiaeroports.taxiType || '',

              passengers: fetchedData.taxiaeroports.passengers || '',
              luggage: fetchedData.taxiaeroports.luggage || '',
              storage: fetchedData.taxiaeroports.storage || '',
              moreDetails: fetchedData.taxiaeroports.moreDetails || [],
            });

            
            break;
          }
          case 'transportation': {
            
            setTransportationsData({

              model: fetchedData.transportations.model || '',
              driverName: fetchedData.transportations.driverName || '',
              vehicleNumber: fetchedData.transportations.vehicleNumber || '',
              type: fetchedData.transportations.type || '',


              passengers: fetchedData.transportations.passengers || '',
              luggage: fetchedData.transportations.luggage || '',
              condition: fetchedData.transportations.condition || '',
              duration: fetchedData.transportations.duration || [],
              gearbox: fetchedData.transportations.gearbox || '',
              moreDetails: fetchedData.transportations.moreDetails || [],
            });
            
            break;
          }
          case 'bicycles': {
            
            setVelosData({
              bikeType: fetchedData.velos.bikeType || '',
              seatpost: fetchedData.velos.seatpost || '',
              condition: fetchedData.velos.condition || '',
              storage: fetchedData.velos.storage || [],
              fork: fetchedData.velos.fork || '',
              gear: fetchedData.velos.gear || '',
              moreDetails: fetchedData.velos.moreDetails || [],
            });
            
            break;
          }
          default:
            // Handle the case where no matching category is found
            break;
        }
        
  
      } catch (err) {
        console.error(err);
      }
    })();
  }, [id]);
  

  
 
 
 
  
  
 
  
  const updateSurfsData = (field, value) => {
    setSurfsData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
 
  
  
  const updateCamerasData = (field, value) => {
    setCamerasData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
  
  
  
 
  
  
  
  
  
  
  const updateToursData = (field, value) => {
    setToursData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
 
  
  
 
  
  
  const updateApartmentsData = (field, value) => {
    setApartmentsData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
  
 
  
  
  
  const updateRiadsData = (field, value) => {
    setRiadsData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
 
  
  const updateVillasData = (field, value) => {
    setVillasData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
  const updateActivitiesData = (field, value) => {
    setActivitiesData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  

 
 
  
  
  const updateElectricaltoolsData = (field, value) => {
    setElectricaltoolsData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
  const updateExcursionsData = (field, value) => {
    setExcursionsData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
  const updateMechanicaltoolsData = (field, value) => {
    setMechanicaltoolsData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
  
  
  
  const updateServicesData = (field, value) => {
    setServicesData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };

 
  
  const updateBoatsData = (field, value) => {
    setBoatsData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
  
  
  const updateCaravansData = (field, value) => {
    setCaravansData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
  const updateCarsData = (field, value) => {
    setCarsData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
  
  
  const updateMotosData = (field, value) => {
    setMotosData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
  const updateScootersData = (field, value) => {
    setScootersData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
  const updateTaxiaeroportsData = (field, value) => {
    setTaxiaeroportsData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
  const updateTransportationsData = (field, value) => {
    setTransportationsData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
  const updateVelosData = (field, value) => {
    setVelosData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  



  const renderedComponent = useMemo(() => {

  
    switch (selectedCategory.value) {
      case 'surf':
        return <Surfs onDataChange={updateSurfsData} initialState={surfsData} isOpen={true}/>;
      case 'cameras':
        return <Cameras onDataChange={updateCamerasData} initialState={camerasData} isOpen={true}/>;
      case 'tours':
        return <Tours onDataChange={updateToursData} initialState={toursData} isOpen={true}/>;
      case 'apartments':
        return <Apartments onDataChange={updateApartmentsData} initialState={apartmentsData} isOpen={true}/>;
      case 'riads':
        return <Riads onDataChange={updateRiadsData} initialState={riadsData} isOpen={true}/>;
      case 'villas':
        return <Villas onDataChange={updateVillasData} initialState={villasData} isOpen={true}/>;
      case 'activities':
        return <Activities onDataChange={updateActivitiesData} initialState={activitiesData} isOpen={true}/>;
      case 'electrical-tools':
        return <Electricaltools onDataChange={updateElectricaltoolsData} initialState={electricaltoolsData} isOpen={true}/>;
      case 'excursions':
        return <Excursions onDataChange={updateExcursionsData} initialState={excursionsData} isOpen={true}/>;
      case 'mechanical-tools':
        return <Mechanicaltools onDataChange={updateMechanicaltoolsData} initialState={mechanicaltoolsData} isOpen={true}/>;
      case 'services':
        return <Services onDataChange={updateServicesData} initialState={servicesData} isOpen={true}/>;

     
      case 'boats':

      
        return <Boats onDataChange={updateBoatsData} initialState={boatsData} isOpen={true}/>;
      case 'caravans':
        return <Caravans onDataChange={updateCaravansData} initialState={caravansData} isOpen={true}/>;
      case 'cars':
        return <Cars onDataChange={updateCarsData} initialState={carsData} isOpen={true}/>;
      case 'motorcycles':
        return <Motos onDataChange={updateMotosData} initialState={motosData} isOpen={true}/>;
      case 'scooters':
        return <Scooters onDataChange={updateScootersData} initialState={scootersData} isOpen={true}/>;
      case 'airport-taxis':
        return <Taxiaeroports onDataChange={updateTaxiaeroportsData} initialState={taxiaeroportsData} isOpen={true}/>;
      case 'transportation':
        return <Transportations onDataChange={updateTransportationsData} initialState={transportationsData} isOpen={true}/>;
      case 'bicycles':
        return <Velos onDataChange={updateVelosData} initialState={velosData} isOpen={true}/>;
      default:
        return null;
    }
    
  }, [selectedCategory.value]);

  // This returns the trimmed string if it exists, otherwise an empty string
  const safeTrim = (str) => (str && typeof str === 'string' ? str.trim() : "");

  const [isSubmitting, setIsSubmitting] = useState(false);



  const submitHandler = async (e) => {
    e.preventDefault();

    setIsSubmitting(true);


    if (safeTrim(selectedCategory?.value).length < 1) {

      setIsSubmitting(false);

      setSelectedCategory((prevCategory) => ({
        ...prevCategory,
        error: true,
        textError: "A category must be selected",
      }));
      return;
    }
    
  
    

  


    const descNoTags = description.value.replace(/(<([^>]+)>)/gi, "").trim();
    const urlPattern = /(https?:\/\/[^\s]+)/g;
    const imgPattern = /<img\b[^>]*>/i;

    if (
      safeTrim(title?.text).length < 1 ||
      title.text.length > 255 ||
      urlPattern.test(title.text)
    ) {
      setIsSubmitting(false);
      setTitle({
        ...title,
        error: true,
        textError:
          safeTrim(title?.text).length < 1
            ? "The Title name is required."
            : title.text.length > 255
            ? "The Title cannot exceed 255 characters."
            : "The Title cannot contain a URL.",
      });
      return;
    }
    



    if (
      safeTrim(seo?.text).length < 1 ||
      seo.text.length > 255 ||
      urlPattern.test(seo.text)
    ) {
      setIsSubmitting(false);
      setSeo({
        ...seo,
        error: true,
        textError:
          safeTrim(seo?.text).length < 1
            ? "The Seo name is required."
            : seo.text.length > 255
            ? "The Seo cannot exceed 255 characters."
            : "The Seo cannot contain a URL.",
      });
      return;
    }
    

    


    if (
      descNoTags.length < 1 ||
      urlPattern.test(description.value) ||
      imgPattern.test(description.value)
    ) {
      setIsSubmitting(false);
      setDescription((prevDescription) => ({
        ...prevDescription,
        error: true,
        textError:
          descNoTags.length < 1
            ? "The Description must contain text content."
            : urlPattern.test(description.value)
            ? "The Description cannot contain URLs."
            : "The Description cannot contain images.",
      }));
      return;
    }
    

    // Validate files
    if ((!selectedFiles || selectedFiles.length === 0) && (!oldFiles || oldFiles.length === 0)) {

      setIsSubmitting(false);
      setFileError("Please select at least one image file.");
      return;
    }

  



    

      // Check for Address
      if (
        safeTrim(address.address.value).length < 1 ||
        address.address.value.length > 255 ||
        urlPattern.test(address.address.value)
      ) {
        setIsSubmitting(false);
        setAddress((prevAddress) => ({
          ...prevAddress,
          address: {
            ...prevAddress.address,
            error: true,
            textError:
              safeTrim(address.address.value).length < 1
                ? "Address is required."
                : address.address.value.length > 255
                ? "Address cannot exceed 255 characters."
                : "Address cannot contain URLs.",
          },
        }));
        return;
      }

      

      // Check for ZIP code
      if (
        safeTrim(address.zip.value).length < 1 ||
        address.zip.value.length > 255 ||
        urlPattern.test(address.zip.value)
      ) {
        setIsSubmitting(false);
        setAddress((prevAddress) => ({
          ...prevAddress,
          zip: {
            ...prevAddress.zip,
            error: true,
            textError:
              safeTrim(address.zip.value).length < 1
                ? "ZIP code is required."
                : address.zip.value.length > 255
                ? "ZIP code cannot exceed 255 characters."
                : "ZIP code cannot contain URLs.",
          },
        }));
        return;
      }



      for (const key in highlight) {
        const field = highlight[key];

        // allow empty values
        if (safeTrim(field.value).length === 0) {
          continue;
        }

        if (field.value.length > 255 || urlPattern.test(field.value)) {
          setIsSubmitting(false);
          setHighlight((prevHighlight) => ({
            ...prevHighlight,
            [key]: {
              ...prevHighlight[key],
              error: true,
              textError:
                field.value.length > 255
                  ? `${key.charAt(0).toUpperCase() + key.slice(1)} cannot exceed 255 characters.`
                  : `${key.charAt(0).toUpperCase() + key.slice(1)} cannot contain URLs.`,
            },
          }));
          return; // stop submission if any field is invalid
        }
      }


     for (const key in qa) {
        const field = qa[key];


        // allow empty values
        if (safeTrim(field.value).length === 0) {
          continue;
        }

        if (field.value.length > 255 || urlPattern.test(field.value)) {
          setIsSubmitting(false);
          setQa((prevQa) => ({
            ...prevQa,
            [key]: {
              ...prevQa[key],
              error: true,
              textError:
                field.value.length > 255
                  ? `${key.charAt(0).toUpperCase() + key.slice(1)} cannot exceed 255 characters.`
                  : `${key.charAt(0).toUpperCase() + key.slice(1)} cannot contain URLs.`,
            },
          }));
          return; // stop submission if any field is invalid
        }
      }



      for (const key in policy) {
        const field = policy[key];

        // allow empty values
        if (safeTrim(field.value).length === 0) {
          continue;
        }

        if (field.value.length > 255 || urlPattern.test(field.value)) {
          setIsSubmitting(false);
          setPolicy((prevPolicy) => ({
            ...prevPolicy,
            [key]: {
              ...prevPolicy[key],
              error: true,
              textError:
                field.value.length > 255
                  ? `${key.charAt(0).toUpperCase() + key.slice(1)} cannot exceed 255 characters.`
                  : `${key.charAt(0).toUpperCase() + key.slice(1)} cannot contain URLs.`,
            },
          }));
          return; // stop submission if any field is invalid
        }
      }




    for (const key in itinerary) {
      const field = itinerary[key];
      const value = safeTrim(field.value);

      // skip empty values (optional fields)
      if (value.length === 0) {
        continue;
      }

      let error = false;
      let textError = "";

      if (key.endsWith("title")) {
        if (value.length > 255) {
          error = true;
          textError = `${key.charAt(0).toUpperCase() + key.slice(1)} cannot exceed 255 characters.`;
        } else if (urlPattern.test(value)) {
          error = true;
          textError = `${key.charAt(0).toUpperCase() + key.slice(1)} cannot contain URLs.`;
        }
      }

      if (key.endsWith("desc")) {
        if (value.length > 2055) {
          error = true;
          textError = `${key.charAt(0).toUpperCase() + key.slice(1)} cannot exceed 2055 characters.`;
        } else if (urlPattern.test(value)) {
          error = true;
          textError = `${key.charAt(0).toUpperCase() + key.slice(1)} cannot contain URLs.`;
        } else if (imgPattern.test(value)) {
          error = true;
          textError = `${key.charAt(0).toUpperCase() + key.slice(1)} cannot contain images.`;
        }
      }

      if (error) {
        setIsSubmitting(false);
        setItinerary((prevItinerary) => ({
          ...prevItinerary,
          [key]: {
            ...prevItinerary[key],
            error: true,
            textError,
          },
        }));
        return; // stop submission if any field is invalid
      }
    }




    
    if (safeTrim(pricing.price.value).length < 1 || isNaN(pricing.price.value) || Number(pricing.price.value) <= 0) {
      setIsSubmitting(false);
    
      setPricing((prevPricing) => ({
        ...prevPricing,
        price: {
          ...prevPricing.price,
          error: true,
          textError: safeTrim(pricing.price.value).length < 1
            ? "Price is required."
            : isNaN(pricing.price.value) || Number(pricing.price.value) <= 0
            ? "Price must be a positive number."
            : "",
        },
      }));
      return;
    }
    
    if (
      safeTrim(pricing.phone.value).length < 1 ||
      !/^\d+$/.test(pricing.phone.value) ||
      pricing.phone.value.length < 10 ||
      pricing.phone.value.length > 15
    ) {
      setIsSubmitting(false);
    
      setPricing((prevPricing) => ({
        ...prevPricing,
        phone: {
          ...prevPricing.phone,
          error: true,
          textError: safeTrim(pricing.phone.value).length < 1
            ? "Phone number is required."
            : !/^\d+$/.test(pricing.phone.value)
            ? "Phone number must contain only digits."
            : pricing.phone.value.length < 10 || pricing.phone.value.length > 15
            ? "Phone number must be between 10 and 15 digits."
            : "",
        },
      }));
      return;
    }
    



    const formattedStartDate = dateRange[0].format('YYYY-MM-DD HH:mm:ss');
    const formattedEndDate = dateRange[1].format('YYYY-MM-DD HH:mm:ss');
    





 







    try {

          let response = null; 

        
          if (selectedFiles && selectedFiles.some(file => file instanceof File)) {
            const formData = new FormData();
        
            // Append only valid files (instances of File)
            selectedFiles.forEach((file, index) => {
                if (file instanceof File) {
                    formData.append(`attachment[${index}]`, file);
                    console.log('Appending file:', file.name);
                }
            });
        
            formData.append('selectedCategory', selectedCategory.value);
            
            formData.append('city', address.city.value);
        
            // Send the file upload request only if there are valid files
             response = await CrudService.imageUploadListing(formData);
            
            
          } 
        
      
      
    



        const updatedListing = {
          type: 'listings',
          attributes: {
              category: selectedCategory.value,
              title: title.text,
              seo: seo.text,
              description: description.value,
              startdate: formattedStartDate,
              enddate: formattedEndDate,
              address: address.address.value,
              city: address.city.value,
              country: address.country.value,
              zip: address.zip.value,
              price: pricing.price.value,
              per: pricing.per.value,

              currency: pricing.currency.value,
              phone: pricing.phone.value,



              // Highlight
              detaila: highlight.detaila.value,
              answerdetaila: highlight.answerdetaila.value,
              detailb: highlight.detailb.value,
              answerdetailb: highlight.answerdetailb.value,
              detailc: highlight.detailc.value,
              answerdetailc: highlight.answerdetailc.value,
              

              // QA
              questiona: qa.questiona.value,
              answera: qa.answera.value,
              questionb: qa.questionb.value,
              answerb: qa.answerb.value,
              questionc: qa.questionc.value,
              answerc: qa.answerc.value,

              // Policy
              policiea: policy.policiea.value,
              policieb: policy.policieb.value,
              policiec: policy.policiec.value,
              policied: policy.policied.value,

              // Itinerary
              day1title: itinerary.day1title.value,
              day1desc: itinerary.day1desc.value,
              day2title: itinerary.day2title.value,
              day2desc: itinerary.day2desc.value,
              day3title: itinerary.day3title.value,
              day3desc: itinerary.day3desc.value,
              day4title: itinerary.day4title.value,
              day4desc: itinerary.day4desc.value,
              day5title: itinerary.day5title.value,
              day5desc: itinerary.day5desc.value,
              day6title: itinerary.day6title.value,
              day6desc: itinerary.day6desc.value,
              day7title: itinerary.day7title.value,
              day7desc: itinerary.day7desc.value,

              imagePathslarge: null,
              imagePathssmall: null,
              imagePathsxlarge: null,
              thumb: null,
              
              
              oldimagePathslarge: oldFiles, 
              
         
            ...(selectedCategory.value === 'surf' && { surfs: surfsData }),
            
            ...(selectedCategory.value === 'cameras' && { cameras: camerasData }),
            
            ...(selectedCategory.value === 'tours' && { tours: toursData }),
            ...(selectedCategory.value === 'apartments' && { apartments: apartmentsData }),
            
           
            ...(selectedCategory.value === 'riads' && { riads: riadsData }),
            
            ...(selectedCategory.value === 'villas' && { villas: villasData }),
            ...(selectedCategory.value === 'activities' && { activities: activitiesData }),
            ...(selectedCategory.value === 'electrical-tools' && { electricaltools: electricaltoolsData }),
            ...(selectedCategory.value === 'excursions' && { excursions: excursionsData }),
            ...(selectedCategory.value === 'mechanical-tools' && { mechanicaltools: mechanicaltoolsData }),
            ...(selectedCategory.value === 'services' && { services: servicesData }),
           

            ...(selectedCategory.value === 'boats' && { boats: boatsData }),
            
            ...(selectedCategory.value === 'caravans' && { caravans: caravansData }),
            ...(selectedCategory.value === 'cars' && { cars: carsData }),
            ...(selectedCategory.value === 'motorcycles' && { motos: motosData }),
            ...(selectedCategory.value === 'scooters' && { scooters: scootersData }),
            ...(selectedCategory.value === 'airport-taxis' && { taxiaeroports: taxiaeroportsData }),
            ...(selectedCategory.value === 'transportation' && { transportations: transportationsData }),
            ...(selectedCategory.value === 'bicycles' && { velos: velosData }),  
          }
        };
        
        

        if (response) {
          
        
          
            updatedListing.attributes.imagePathslarge = response.imagePathslarge.slice(); // Use slice() to copy the array
          
          
            updatedListing.attributes.imagePathssmall = response.imagePathssmall.slice(); // Use slice() to copy the array
          
          
            updatedListing.attributes.imagePathsxlarge = response.imagePathsxlarge.slice(); // Use slice() to copy the array
          
          
            updatedListing.attributes.thumb = response.thumb; // Assign the thumb value
          
        }
        
        




      await CrudService.updateListing(updatedListing, id);
      navigate("/listing/all", {
        state: { value: true, text: "The Listing was successfully updated" },
      });
    } catch (err) {

      setIsSubmitting(false);

      console.error(err);
      // Handle error
    }

    setIsSubmitting(false);

  };








  const [selectedStatus, setSelectedStatus] = useState(data?.attributes?.status || "");
  const [initialStatus, setInitialStatus] = useState(data?.attributes?.status || "");
  
  // Update the selected status and track changes
  const handleStatusChange = (newStatus) => {
    setSelectedStatus(newStatus.value);
  };
  
  // Handle the status update when the save button is clicked
  const handleSave = async () => {
    try {
      const payload = { status: selectedStatus };
      const response = await CrudService.updateListingStatus(payload, id);
      if (response.data) {
        setData((prevData) => ({
          ...prevData,
          attributes: {
            ...prevData.attributes,
            status: selectedStatus,
          },
        }));
        // Reset the initial status to the newly saved status
        setInitialStatus(selectedStatus);
      }
    } catch (error) {
      console.error(`Error updating reservation status to ${selectedStatus}:`, error);
    }
  };






  return (
    <>
      <SoftBox my={3} mb={10} c>




        {data && (<ListingDetailsToolbar
            backLink="/reservation/list"
            listingNumber={data?.id}
            createdAt={data?.created_at}
            status={data?.status}
            title="Delete"
            clickAddHandler={clickDeleteHandler}
            
            clickOpenHandler={() => clickOpenHandler(category, url, city)}

            statusOptions={[
              { value: 'pending', label: 'Pending' },
              { value: 'active', label: 'Active' },
              { value: 'completed', label: 'Completed' },
              { value: 'cancelled', label: 'Cancelled' }
            ]}
          />
        )}



          

          <SoftBox  >


            <Grid container spacing={3}>

                  
                  
                  
                  <Grid item xs={12} lg={8} component="form" method="POST" onSubmit={submitHandler}>



                        <Card sx={{ overflow: "visible", mt: 2, mb: 5 }}>
                          <SoftBox p={2}>
                            <SoftBox>
                              <Grid container spacing={3}>
                                <Grid item xs={12} sm={6} mt={1}>
                                  <SoftBox mb={3}>
                                    <SoftBox mb={1} ml={0.5} lineHeight={0} display="inline-block">
                                      <SoftTypography component="label" variant="caption" fontWeight="bold" textTransform="capitalize">
                                      {t("Category")}

                                        <span style={{ color: "red",}}> * </span>

                                      </SoftTypography>
                                    </SoftBox>
                                    <SoftSelect

                                      value={{ value: selectedCategory.value, label: t(selectedCategory.value) }}
                                      options={[
                            
                                        
                                        { value: "boats", label: t("Boats"), icon: BoatsIcon },
                                        { value: "caravans", label: t("Caravans"), icon: CaravansIcon },
                                        { value: "cars", label: t("Cars"), icon: CarsIcon },
                                        { value: "motorcycles", label: t("Motorcycles"), icon: MotosIcon },
                                        { value: "scooters", label: t("Scooters"), icon: ScootersIcon },
                                        { value: "airport-taxis", label: t("Airport Taxis"), icon: TaxiaeroportsIcon },
                                        { value: "transportation", label: t("Transportation"), icon: TransportationsIcon },
                                        { value: "bicycles", label: t("Bicycles"), icon: VelosIcon },
                                        { value: "apartments", label: t("Apartments"), icon: ApartmentsIcon },
                                      
                                       
                                        { value: "riads", label: t("Riads"), icon: RiadsIcon },
                                        
                                        { value: "villas", label: t("Villas"), icon: VillasIcon },
                                        { value: "services", label: t("Services"), icon: ServicesIcon },
                                        
                                        { value: "cameras", label: t("Cameras"), icon: CamerasIcon },
                                        { value: "electrical-tools", label: t("Electrical Tools"), icon: ElectricaltoolsIcon },
                                        { value: "excursions", label: t("Excursions"), icon: ExcursionsIcon },
                                        { value: "mechanical-tools", label: t("Mechanical Tools"), icon: MechanicaltoolsIcon },
                                        { value: "surf", label: t("Surf"), icon: SurfsIcon },
                                        { value: "activities", label: t("Activities"), icon: ActivitiesIcon },
                                        { value: "tours", label: t("Tours"), icon: ToursIcon },


                                      ]}




                                      onChange={handleCategoryChange}

                                      error={selectedCategory.error}

                                    />

                                      {selectedCategory.error && (
                                        <SoftTypography variant="caption" color="error" fontWeight="light">
                                          {selectedCategory.textError}
                                        </SoftTypography>
                                      )}

                                  </SoftBox>
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                  <SoftBox p={1}>
                                    <FormField
                                      type="text"
                                      placeholder="apartment for rent..."
                                      label={t("Title")}
                                      name="title"
                                      value={title.text}
                                      onChange={changeTitleHandler}
                                      error={title.error}
                                    />
                                    {title.error && (
                                      <SoftTypography variant="caption" color="error" fontWeight="light">
                                        {title.textError}
                                      </SoftTypography>
                                    )}
                                  </SoftBox>
                                </Grid>
                              </Grid>
                            </SoftBox>
                            <SoftBox mt={3}>
                              <SoftBox mt={2}>
                                <SoftBox mb={1} ml={0.5} lineHeight={0} display="inline-block">
                                  <SoftTypography component="label" variant="caption" fontWeight="bold" textTransform="capitalize">
                                  {t("Description")} 

                                    <span style={{ color: "red",}}> * </span>

                                  </SoftTypography>
                                </SoftBox>
                                    <SoftEditor 

                                        value={description.value}
                                        onChange={changeDescriptionHandler}
                                        


                                    />
                                    {description.error && (
                                      <SoftTypography variant="caption" color="error" fontWeight="light">
                                        {description.textError}
                                      </SoftTypography>
                                    )}
                              </SoftBox>
                            </SoftBox>
                            <SoftBox mt={8}>
                              
                                
                                    <SoftBox mb={1} ml={0.5} lineHeight={0} display="inline-block">
                                      <SoftTypography component="label" variant="caption" fontWeight="bold" textTransform="capitalize">
                                      {t("Availability")}

                                          <span style={{ color: "red",}}> * </span>

                                      </SoftTypography>
                                    </SoftBox>
                                    <SoftBox mt={2}>
                                      <DateRange value={dateRange} onChange={setDateRange} />
                                    </SoftBox>
                              
                            </SoftBox>
                          </SoftBox>
                        </Card>




                        <Card sx={{ overflow: "visible", mt: 2, mb: 5 }}>


                          <SoftBox p={2}>



                            {renderedComponent || <SoftTypography component="label" variant="caption" fontWeight="bold" textTransform="capitalize">
                              Please select a category to view details.</SoftTypography>}






                          </SoftBox>
                        </Card>





                        <Card sx={{ overflow: "visible", mt: 2, mb: 5 }}>
                          <SoftBox p={2}>


                            <SoftBox >

                              <SoftTypography component="label" variant="caption" fontWeight="bold" textTransform="capitalize">
                                {t("Images")} 
                                <span style={{ color: "red" }}> * </span>
                                  (JPG, JPEG, PNG, GIF, WEBP, TIFF. Max size: 6MB)
                                  
                              </SoftTypography>
                              
                              <CustomFileInput onFilesChange={handleFilesChange} oldFiles={oldFiles}/>


                              {fileError && (
                                <SoftTypography variant="caption" color="error" fontWeight="light">
                                  {fileError}
                                </SoftTypography>
                              )}



                            </SoftBox>
                          </SoftBox>
                        </Card>







                        {["excursions", "activities"].includes(selectedCategory?.value) && (
                          <Card sx={{ overflow: "visible", mt: 2, mb: 5 }}>
                            <SoftBox p={3}>
                              <HighLight 
                                highlight={highlight} 
                                onHighlightChange={handleHighlightChange}  
                              />
                            </SoftBox>
                          </Card>
                        )}


                        {["tours"].includes(selectedCategory?.value) && (
                          <Card sx={{ overflow: "visible", mt: 2, mb: 5 }}>
                            <SoftBox p={3}>
                              <Itinerary 
                                itinerary={itinerary} 
                                onItineraryChange={handleItineraryChange}  
                              />
                            </SoftBox>
                          </Card>
                        )}


            
                        <Card sx={{ overflow: "visible", mt: 2, mb: 5 }}>
                          <SoftBox p={3}>
                            <QA 
                              qa={qa} 
                              onQaChange={handleQaChange}  
                            />
                          </SoftBox>
                        </Card>



                        <Card sx={{ overflow: "visible", mt: 2, mb: 5 }}>
                                        <SoftBox p={3}>
                                          <Policy 
                                            policy={policy} 
                                            onPolicyChange={handlePolicyChange}  
                                          />
                                        </SoftBox>
                        </Card>
                                  
                        
          


                        <Card sx={{ overflow: "visible", mt: 2, mb: 5 }}>
                          <SoftBox p={2}>


                            <Address address={address} onAddressChange={handleAddressChange} 
                                           
                            
                            />
                          </SoftBox>
                        </Card>
                        <Card sx={{ overflow: "visible", mt: 2, mb: 5 }}>
                          <SoftBox p={2}>
                            <Pricing pricing={pricing} onPricingChange={handlePricingChange} 
                            />
                          </SoftBox>
                        </Card>


                        <Card sx={{ overflow: "visible", mt: 2, mb: 5 }}>
                          <SoftBox p={3}>

                                

                                <FormField
                                      type="text"
                                      placeholder="Eg: apartment for rent..."
                                      label={t("Meta Description")}
                                      name="seo"
                                      value={seo.text}
                                      onChange={changeSeoHandler}
                                      error={seo.error}
                                    />
                                    {seo.error && (
                                      <SoftTypography variant="caption" color="error" fontWeight="light">
                                        {seo.textError}
                                      </SoftTypography>
                                    )}


                          </SoftBox>
                        </Card>





                        <SoftBox  mt={4} mb={2} display="flex" justifyContent="center">
                          <SoftButton sx={{ py: 1.5, px: 10 }}  variant="gradient" color="info" size="small" type="submit">
                            Save
                          </SoftButton>
                        </SoftBox>
                  </Grid>


                  <Grid item xs={12} lg={4}>


                            <Grid item xs={12}>
                              <SoftBox mb={3}>



                                  <Card sx={{ overflow: "visible", mt: 2 }}>
                                    <SoftBox mb={3} sx={{ p: 2 }} >
                                      <SoftBox mb={1} ml={0.5} lineHeight={0} display="inline-block">
                                        <SoftTypography
                                          component="label"
                                          variant="caption"
                                          fontWeight="bold"
                                          textTransform="capitalize"
                                        >
                                          Status
                                        </SoftTypography>
                                      </SoftBox>
                                      <SoftSelect
                                        
                                        value={{ value: selectedStatus, label: selectedStatus || "Select Status" }}

                                        options={[
                                        
                                          { value: "active", label: "Active" },
                                          { value: "draft", label: "Draft" },
                                          { value: "pending", label: "Pending" },

                                        ]}
                                        onChange={handleStatusChange}
                                      />
                                    </SoftBox>

                                      {/* Only show the save button if the status has changed */}
                                      {selectedStatus !== initialStatus && (
                                        <SoftBox mb={2} display="flex" justifyContent="center">
                                          <SoftButton sx={{ py: 1.5}} onClick={handleSave} variant="gradient" color="info" size="small"
                                          
                                          disabled={isSubmitting} // Disable the button when submitting


                                          >
                                                              {isSubmitting ? t("Saving...") : t("Save")}

                                          </SoftButton>
                                        </SoftBox>
                                      )}


                                  </Card>





                              </SoftBox>
                            </Grid>


                            
                            
                  </Grid>

                  
            </Grid>

          </SoftBox>


      </SoftBox>
    </>
  );
}

export default EditListing;
