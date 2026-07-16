/* eslint-disable react/prop-types */

import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";

// @mui material components
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import { useTranslation } from 'react-i18next';
import SoftButton from "components/SoftButton";
import Pricing from "admin/listing/all/create-listing/components/Pricing";
import HighLight from "admin/listing/all/create-listing/components/HighLight";

import QA from "admin/listing/all/create-listing/components/QA";

import imageCompression from 'browser-image-compression';

import Itinerary from "admin/listing/all/create-listing/components/Itinerary";


import Policy from "admin/listing/all/create-listing/components/Policy";


import Address from "components/Address";
import CustomFileInput from "admin/listing/all/create-listing/components/CustomFileInput";
import SoftEditor from "components/MDEditor";
import SoftSelect from "components/SoftSelect";
import SoftTypography from "components/SoftTypography";
import DateRange from "components/DateRange";
import dayjs from 'dayjs';

import CrudService from "services/cruds-service";

// NewProduct page components
import FormField from "admin/components/FormField";


import Surfs from 'admin/listing/all/create-listing/components/ListingDetail/Surfs';



import Tours from 'admin/listing/all/create-listing/components/ListingDetail/Tours';
import Excursions from 'admin/listing/all/create-listing/components/ListingDetail/Excursions';



import Apartments from 'admin/listing/all/create-listing/components/ListingDetail/Apartments';

import Riads from 'admin/listing/all/create-listing/components/ListingDetail/Riads';
import Villas from 'admin/listing/all/create-listing/components/ListingDetail/Villas';

import Activities from 'admin/listing/all/create-listing/components/ListingDetail/Activities';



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


const ToursIcon = `${imagePath}/categories/Tours.svg`;
const ExcursionsIcon = `${imagePath}/categories/Excursions.svg`;

const ApartmentsIcon = `${imagePath}/categories/Apartments.svg`;


const RiadsIcon = `${imagePath}/categories/Riads.svg`;

const VillasIcon = `${imagePath}/categories/Villas.svg`;
const ActivitiesIcon = `${imagePath}/categories/Activities.svg`;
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
  
  
  
  ToursIcon,
  ExcursionsIcon,
  ApartmentsIcon,
  
  
  RiadsIcon,
 
  VillasIcon,
  ActivitiesIcon,

 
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










function CreateListing() {
  const { t } = useTranslation();

  const navigate = useNavigate();






        const [motosData, setMotosData] = useState({
      
          brand: '',
          model: '',
          
          year: '',

          type: '',

          transmission: '',
          autonomy: '',
          
          fuel: '',
          speed: '',


          clothing: '',


          engine: '', 

          insurance: '',
          
                  
                  
              
              
            

      
          includes_top_box: true,
          has_surf_rack: true, 
          requires_motorcycle_license: false,


          more_details: '',

        });





        const [carsData, setCarsData] = useState({

          brand: '',

          model: '',

          year: '',

          transmission: '',

          fuel: '',
         
          seats: '',
          
          insurance: '',

          amenities: '',

          more_details: '',


        });



        const [scootersData, setScootersData] = useState({


          
          brand: '',
          model: '',
          
          year: '',

          

          transmission: '',
          autonomy: '',
          
          fuel: '',
          speed: '',
          charging_time: '',
                  
              
          foldable: false,

          more_details: '',

        });




        const [taxiaeroportsData, setTaxiaeroportsData] = useState({

          brand: '',
         
          model: '',

          type: '',

          driver_name: '',
          driver_contact: '', 
          passengers: '',
          luggage: '',  

          storage: '',
          language: '',
          
          more_details: '',

        });





        const [transportationsData, setTransportationsData] = useState({

          
          brand: '',
         
          model: '',

          type: '',

          year: '',

          passengers: '',
          luggage: '',
          
          
          duration: '',
          driver_name: '',
          driver_contact: '',
          language: '',
          
          amenities: '',
          
          more_details: '',

        });




        const [velosData, setVelosData] = useState({
          brand: '',
          type: '',
          propulsion: '',
          autonomy: '',
          battery_capacity: '',
          seatpost: '',
          storage: '',
          fork: '',
          gear: '',
          more_details: '',


        });
        
    
        
        
            
        const [apartmentsData, setApartmentsData] = useState({

          rooms: '', 

          
          
          living_rooms: '',
          surface: '',
          floors: '',
          bedrooms: '',
          bathrooms: '',
          security_system: '',
          equipped_kitchen: '',
        

          view: '',
          amenities: '',
          services: '',
          facilities: '',
          more_details: '',
          

        });







        const [riadsData, setRiadsData] = useState({

          rooms: '',
          living_rooms: '',

          surface: '',
          floors: '',
          bedrooms: '',
          bathrooms: '',
          security_system: '',
          equipped_kitchen: '',
          view: '',
          services: '',
          amenities: '',
          facilities: '',
          more_details: '',

        });

   
    
    

            
        const [villasData, setVillasData] = useState({

          rooms: '',
          living_rooms: '',
          surface: '',
          floors: '',
          bedrooms: '',
          bathrooms: '',
          security_system: '',
          equipped_kitchen: '',
          view: '',
          amenities: '',
          facilities: '',
          services: '',
          more_details: '',

        });
        
    
   


    
        const [servicesData, setServicesData] = useState({


          type: '',
          experience: '',
          education: '',
          
          package: '',
          
          delivery_time: '',
          certification: '',
          language: '',
          availability: '',
          more_details: '',

        });





        const [surfsData, setSurfsData] = useState({
          brand: '',
          type: '',
          board_type: '',
          board_size: '',
          volume: '',
          fin_system: '',

          
          wetsuit: '',
          
          accessories: '',
          
          condition: '',
          includes: '',
          more_details: '',
          

        });

        




        const [excursionsData, setExcursionsData] = useState({
          type: '',
          duration: '',
          pickup: '',
          equipment: '',
          insurance: '',
          age_requirement: '',
          accessibility: '',
          language: '',
          cancellation: '',
          max_persons: '',
          includes: '',
          not_included: '',
          
          more_details: '',

        });
  
    
    



        const [activitiesData, setActivitiesData] = useState({
          type: '',
          duration: '',
          includes: '',
          not_included: '',

          

          accessibility: '',
          age_requirement: '',
          language: '',
          cancellation: '',

          equipment: '',
          monitor: '',
          insurance: '',
         

          more_details: '',

        });

   



        
        const [toursData, setToursData] = useState({
          
          
          type: '',
          
          duration: '',
          pickup: '',
          max_persons: '',
          includes: '',
          
          not_included: '',
          bring: '',
          accessibility: '',
          
          language: '',
          cancellation: '',
          insurance: '',
                    
          
          more_details: '',

        });


    
    

        const [boatsData, setBoatsData] = useState({
          brand: '',
          type: '',
          capacity: '',
          cabins: '',
          bathrooms: '',
          length: '',
          cruising_time: '',
          security: '',
          kitchen_equipment: '',
          more_details: '',

        });
        
      

    
        const [caravansData, setCaravansData] = useState({
          brand: '',

          model: '',
          transmission: '',
          fuel: '',
          kitchen_equipment: '',

          seats: '',
          beds: '',
          minimum_age: '',
          accessories: '',
          furniture: '',
          more_details: '',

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
    address: { value: "Agadir, Tamraght 80023", error: false, textError: "" },
    city: { value: "Tamraght", error: false, textError: "" },
    country: { value: "Morocco", error: false, textError: "" },
    zip: { value: "80023", error: false, textError: "" },
  });


  const [pricing, setPricing] = useState({
    price: { value: "100", error: false, textError: "" },
    currency: { value: "MAD", error: false, textError: "" },
    per: { value: "Day", error: false, textError: "" },

    phone: { value: "0631724613", error: false, textError: "" },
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
  


  
 
  const handleCategoryChange = (selectedOption) => {
    setSelectedCategory({
      value: selectedOption.value,
      error: selectedOption.value.trim().length === 0, // Set error if value is empty
      textError: selectedOption.value.trim().length === 0 ? "A category must be selected" : "",
    });
  };
  


  const handleFilesChange = async (files) => {
    const acceptedTypes = ["image/jpeg", "image/png", "image/tiff", "image/jpg", "image/webp", "image/gif"];
    const maxFileSize = 25 * 1024 * 1024; // Limit raw input to 25MB per file (before compression)
  
    // 1. Check if files are empty
    if (files.length === 0) {
      setFileError("Please select at least one file.");
      setSelectedFiles([]);
      return;
    }
  
    // 2. Validate types and initial sizes first
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
  
      // Check file type
      if (!acceptedTypes.includes(file.type)) {
        setFileError(`Unsupported file type. Only the following types are allowed: jpg, png, gif, tiff, webp.`);
        setSelectedFiles([]);
        return;
      }
  
      // Check file size (prevent ridiculous files before processing)
      if (file.size > maxFileSize) {
        setFileError(`File size must be less than 25MB. "${file.name}" is too large.`);
        setSelectedFiles([]);
        return;
      }
    }
  
    // 3. Clear errors and start compression
    setFileError("");
    
    const processedFiles = [];
    const compressionOptions = {
      maxSizeMB: 1.5,          // Targets ~1.5MB max per image
      maxWidthOrHeight: 2048,  // Caps resolution at 2K (perfect for rents.ma listings)
      useWebWorker: true,      // Compresses in background thread so the UI doesn't lag
    };

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        // Compress files that are larger than 1.5MB
        if (file.size > 1.5 * 1024 * 1024) {
          const compressedBlob = await imageCompression(file, compressionOptions);
          
          // Re-create the File object so it retains its original filename
          const compressedFile = new File([compressedBlob], file.name, {
            type: file.type,
            lastModified: Date.now()
          });
          processedFiles.push(compressedFile);
        } else {
          processedFiles.push(file); // Leave small files untouched
        }
      }

      // Save the compressed, optimized files to your state
      setSelectedFiles(processedFiles);
    } catch (error) {
      console.error("Compression failed:", error);
      setFileError("Something went wrong while processing your images. Please try again.");
      setSelectedFiles([]);
    } 
  };







 
 
 
  
  
  const updateSurfsData = (field, value) => {
    setSurfsData(prevData => ({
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

   const updateExcursionsData = (field, value) => {
    setExcursionsData(prevData => ({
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
            return <Surfs onDataChange={updateSurfsData} initialState={surfsData} isOpen={false}/>;
          case 'tours':
            return <Tours onDataChange={updateToursData} initialState={toursData} isOpen={false}/>;
          case 'apartments':
            return <Apartments onDataChange={updateApartmentsData} initialState={apartmentsData} isOpen={false}/>;
          case 'riads':
            return <Riads onDataChange={updateRiadsData} initialState={riadsData} isOpen={false}/>;
          case 'villas':
            return <Villas onDataChange={updateVillasData} initialState={villasData} isOpen={false}/>;
          case 'activities':
            return <Activities onDataChange={updateActivitiesData} initialState={activitiesData} isOpen={false}/>;
          case 'excursions':
            return <Excursions onDataChange={updateExcursionsData} initialState={excursionsData} isOpen={false}/>;
          case 'services':
            return <Services onDataChange={updateServicesData} initialState={servicesData} isOpen={false}/>;
    
         
          case 'boats':
    
          
            return <Boats onDataChange={updateBoatsData} initialState={boatsData} isOpen={false}/>;
          case 'caravans':
            return <Caravans onDataChange={updateCaravansData} initialState={caravansData} isOpen={false}/>;
          case 'cars':
            return <Cars onDataChange={updateCarsData} initialState={carsData} isOpen={false}/>;
          case 'motorcycles':
            return <Motos onDataChange={updateMotosData} initialState={motosData} isOpen={false}/>;
          case 'scooters':
            return <Scooters onDataChange={updateScootersData} initialState={scootersData} isOpen={false}/>;
          case 'airport-taxis':
            return <Taxiaeroports onDataChange={updateTaxiaeroportsData} initialState={taxiaeroportsData} isOpen={false}/>;
          case 'transportation':
            return <Transportations onDataChange={updateTransportationsData} initialState={transportationsData} isOpen={false}/>;
          case 'bicycles':
            return <Velos onDataChange={updateVelosData} initialState={velosData} isOpen={false}/>;
          default:
            return null;
        }
    
  }, [selectedCategory.value]);




  const [isSubmitting, setIsSubmitting] = useState(false);












  const submitHandler = async (e) => {
    e.preventDefault();

      // Disable the save button during submission
      setIsSubmitting(true);

      const descNoTags = description.value.replace(/(<([^>]+)>)/gi, "").trim();
      const urlPattern = /(https?:\/\/[^\s]+)/g;
      const imgPattern = /<img\b[^>]*>/i;

      if (selectedCategory.value.trim().length < 1) {

        setIsSubmitting(false);

        setSelectedCategory((prevCategory) => ({
          ...prevCategory,
          error: true,
          textError: "A category must be selected",
        }));
        return;
      }
      
  
      if (
        title.text.trim().length < 1 ||
        title.text.length > 255 ||
        urlPattern.test(title.text)
      ) {
        setIsSubmitting(false);
        setTitle({
          ...title,
          error: true,
          textError:
            title.text.trim().length < 1
              ? "The Title name is required."
              : title.text.length > 255
              ? "The Title cannot exceed 255 characters."
              : "The Title cannot contain a URL.",
        });
        return;
      }
      

        
      if (
        seo.text.trim().length < 1 ||
        seo.text.length > 255 ||
        urlPattern.test(seo.text)
      ) {
        setIsSubmitting(false);
        setSeo({
          ...seo,
          error: true,
          textError:
            seo.text.trim().length < 1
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
    if (selectedFiles.length === 0) {

      setIsSubmitting(false);

      setFileError("Please select at least one image file.");
     
      return;
    }



    

      // Check for Address
      if (
        address.address.value.trim().length < 1 ||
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
              address.address.value.trim().length < 1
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
        address.zip.value.trim().length < 1 ||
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
              address.zip.value.trim().length < 1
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
        if (field.value.trim().length === 0) {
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
        if (field.value.trim().length === 0) {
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
        if (field.value.trim().length === 0) {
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
      const value = field.value.trim();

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




    if (pricing.price.value.trim().length < 1 || isNaN(pricing.price.value) || Number(pricing.price.value) <= 0) {
      setIsSubmitting(false);
    
      setPricing((prevPricing) => ({
        ...prevPricing,
        price: {
          ...prevPricing.price,
          error: true,
          textError: pricing.price.value.trim().length < 1
            ? "Price is required."
            : isNaN(pricing.price.value) || Number(pricing.price.value) <= 0
            ? "Price must be a positive number."
            : "",
        },
      }));
      return;
    }
    
    if (
      pricing.phone.value.trim().length < 1 ||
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
          textError: pricing.phone.value.trim().length < 1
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

    const formData = new FormData();
    formData.append('data[type]', 'listings');
    formData.append('data[attributes][category]', selectedCategory.value);
    formData.append('data[attributes][title]', title.text);
    formData.append('data[attributes][seo]', seo.text);

    formData.append('data[attributes][description]', description.value);
    formData.append('data[attributes][startdate]', formattedStartDate);
    formData.append('data[attributes][enddate]', formattedEndDate);
    formData.append('data[attributes][address]', address.address.value);
    formData.append('data[attributes][city]', address.city.value);
    formData.append('data[attributes][country]', address.country.value);
    formData.append('data[attributes][zip]', address.zip.value);
    
   
    formData.append('data[attributes][price]', pricing.price.value);
    formData.append('data[attributes][currency]', pricing.currency.value);
    formData.append('data[attributes][per]', pricing.per.value);

    formData.append('data[attributes][phone]', pricing.phone.value);

    // Highlight fields
    formData.append('data[attributes][detaila]', highlight.detaila.value);
    formData.append('data[attributes][answerdetaila]', highlight.answerdetaila.value);

    formData.append('data[attributes][detailb]', highlight.detailb.value);
    formData.append('data[attributes][answerdetailb]', highlight.answerdetailb.value);

    formData.append('data[attributes][detailc]', highlight.detailc.value);
    formData.append('data[attributes][answerdetailc]', highlight.answerdetailc.value);

    

    // QA fields
    formData.append('data[attributes][questiona]', qa.questiona.value);
    formData.append('data[attributes][answera]', qa.answera.value);

    formData.append('data[attributes][questionb]', qa.questionb.value);
    formData.append('data[attributes][answerb]', qa.answerb.value);

    formData.append('data[attributes][questionc]', qa.questionc.value);
    formData.append('data[attributes][answerc]', qa.answerc.value);


    // Policy fields
    formData.append('data[attributes][policiea]', policy.policiea.value);
    formData.append('data[attributes][policieb]', policy.policieb.value);
    formData.append('data[attributes][policiec]', policy.policiec.value);
    formData.append('data[attributes][policied]', policy.policied.value);

    

    // Itinerary fields
    formData.append('data[attributes][day1title]', itinerary.day1title.value);
    formData.append('data[attributes][day1desc]', itinerary.day1desc.value);

    formData.append('data[attributes][day2title]', itinerary.day2title.value);
    formData.append('data[attributes][day2desc]', itinerary.day2desc.value);

    formData.append('data[attributes][day3title]', itinerary.day3title.value);
    formData.append('data[attributes][day3desc]', itinerary.day3desc.value);

    formData.append('data[attributes][day4title]', itinerary.day4title.value);
    formData.append('data[attributes][day4desc]', itinerary.day4desc.value);

    formData.append('data[attributes][day5title]', itinerary.day5title.value);
    formData.append('data[attributes][day5desc]', itinerary.day5desc.value);

    formData.append('data[attributes][day6title]', itinerary.day6title.value);
    formData.append('data[attributes][day6desc]', itinerary.day6desc.value);

    formData.append('data[attributes][day7title]', itinerary.day7title.value);
    formData.append('data[attributes][day7desc]', itinerary.day7desc.value);


    selectedFiles.forEach((file, index) => {
      formData.append(`data[attributes][images][${index}]`, file);
    });





    switch (selectedCategory.value) {
      
      
      
      
      case 'surf':
        Object.keys(surfsData).forEach(key => {
          formData.append(`data[attributes][surfs][${key}]`, surfsData[key]);
        });
        break;
      
     
      
      
      
      
      
    
      
      case 'tours':
        Object.keys(toursData).forEach(key => {
          formData.append(`data[attributes][tours][${key}]`, toursData[key]);
        });
        break;
      
     
      
      
      case 'apartments':
        Object.keys(apartmentsData).forEach(key => {
          formData.append(`data[attributes][apartments][${key}]`, apartmentsData[key]);
        });
        break;
      
      
      
      case 'riads':
        Object.keys(riadsData).forEach(key => {
          formData.append(`data[attributes][riads][${key}]`, riadsData[key]);
        });
        break;
      
      case 'villas':
        Object.keys(villasData).forEach(key => {
          formData.append(`data[attributes][villas][${key}]`, villasData[key]);
        });
        break;
      case 'activities':
        Object.keys(activitiesData).forEach(key => {
          formData.append(`data[attributes][activities][${key}]`, activitiesData[key]);
        });
        break;
      
      
      
      
      case 'excursions':
        Object.keys(excursionsData).forEach(key => {
          formData.append(`data[attributes][excursions][${key}]`, excursionsData[key]);
        });
        break;
      
      
     
      case 'services':
        Object.keys(servicesData).forEach(key => {
          formData.append(`data[attributes][services][${key}]`, servicesData[key]);
        });
        break;

      
      case 'boats':
        Object.keys(boatsData).forEach(key => {
          formData.append(`data[attributes][boats][${key}]`, boatsData[key]);
        });
        break;
      
      case 'caravans':
        Object.keys(caravansData).forEach(key => {
          formData.append(`data[attributes][caravans][${key}]`, caravansData[key]);
        });
        break;
      case 'cars':
        Object.keys(carsData).forEach(key => {
          formData.append(`data[attributes][cars][${key}]`, carsData[key]);
        });
        break;
      
      case 'motorcycles':
        Object.keys(motosData).forEach(key => {
          formData.append(`data[attributes][motos][${key}]`, motosData[key]);
        });
        break;
      case 'scooters':
        Object.keys(scootersData).forEach(key => {
          formData.append(`data[attributes][scooters][${key}]`, scootersData[key]);
        });
        break;
      case 'airport-taxis':
        Object.keys(taxiaeroportsData).forEach(key => {
          formData.append(`data[attributes][taxiaeroports][${key}]`, taxiaeroportsData[key]);
        });
        break;
      case 'transportation':
        Object.keys(transportationsData).forEach(key => {
          formData.append(`data[attributes][transportations][${key}]`, transportationsData[key]);
        });
        break;
      case 'bicycles':
        Object.keys(velosData).forEach(key => {
          formData.append(`data[attributes][velos][${key}]`, velosData[key]);
        });
        break;
      default:
        break;
    }
















    try {
      
      await CrudService.createListing(formData);
      navigate("/listing/all", {
        state: { value: true, text: "The Listing was successfully created" },
      });
    } catch (err) {

      setIsSubmitting(false);

      console.error(err);
      // Handle error
    }

          // Enable the save button after submission
      setIsSubmitting(false);

  };

  return (
    <>
      <SoftBox mt={1} mb={10} component="form" method="POST" onSubmit={submitHandler}>
        <Grid container justifyContent="center">
          <Grid item xs={12} lg={20}>
            <Card sx={{ overflow: "visible", mt: 2, mb: 5 }}>
              <SoftBox p={3}>
                
                <SoftBox >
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

                          placeholder={t("Select Category")}
                          options={[
                            
                            { value: "motorcycles", label: t("Motorcycles"), icon: MotosIcon },

                            { value: "cars", label: t("Cars"), icon: CarsIcon },

                            { value: "scooters", label: t("Scooters"), icon: ScootersIcon },

                            { value: "airport-taxis", label: t("Airport Taxis"), icon: TaxiaeroportsIcon },

                            { value: "transportation", label: t("Transportation"), icon: TransportationsIcon },

                            { value: "bicycles", label: t("Bicycles"), icon: VelosIcon },

                            { value: "apartments", label: t("Apartments"), icon: ApartmentsIcon },
                            
                            
                            { value: "riads", label: t("Riads"), icon: RiadsIcon },
                            
                            { value: "villas", label: t("Villas"), icon: VillasIcon },

                            { value: "services", label: t("Services"), icon: ServicesIcon },
                            
                            { value: "excursions", label: t("Excursions"), icon: ExcursionsIcon },
                            
                            { value: "surf", label: t("Surf"), icon: SurfsIcon },

                            { value: "activities", label: t("Activities"), icon: ActivitiesIcon },
                            
                            { value: "tours", label: t("Tours"), icon: ToursIcon },

                            { value: "boats", label: t("Boats"), icon: BoatsIcon },

                            { value: "caravans", label: t("Caravans"), icon: CaravansIcon },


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
                          placeholder="Eg: apartment for rent..."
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


              <SoftBox p={3}>

                  


                {renderedComponent || <SoftTypography component="label" variant="caption" fontWeight="bold" textTransform="capitalize">
                  Please select a category to view details.</SoftTypography>}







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
              <SoftBox p={3}>

                

                <SoftBox >

                  <SoftTypography component="label" variant="caption" fontWeight="bold" textTransform="capitalize">
                  {t("Images")} 
                    <span style={{ color: "red" }}> * </span>
                       (JPG, JPEG, PNG, GIF, WEBP, TIFF. Max size: 6MB)
                      
                  </SoftTypography>

                  
                  <CustomFileInput onFilesChange={handleFilesChange} />


                  {fileError && (
                    <SoftTypography variant="caption" color="error" fontWeight="light">
                      {fileError}
                    </SoftTypography>
                  )}


                </SoftBox>
              </SoftBox>
            </Card>


            <Card sx={{ overflow: "visible", mt: 2, mb: 5 }}>
              <SoftBox p={3}>

               

              <Address address={address} onAddressChange={handleAddressChange} />

              </SoftBox>
            </Card>
            <Card sx={{ overflow: "visible", mt: 2, mb: 5 }}>
              <SoftBox p={3}>

                <Pricing pricing={pricing} onPricingChange={handlePricingChange}  />
                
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


          </Grid>





          <SoftBox   display="flex" justifyContent="center" alignItems="center">
            <SoftButton sx={{ py: 1.5, px: 10 }}  variant="gradient" color="info" size="small" type="submit"
            
            disabled={isSubmitting} // Disable the button when submitting

            
            >
                  {isSubmitting ? t("Saving...") : t("Save")}

            </SoftButton>
          </SoftBox>
        </Grid>
      </SoftBox>
    </>
  );
}

export default CreateListing;
