/* eslint-disable react/prop-types */

import { useState, useEffect, useMemo, useRef } from "react";
import { toast } from "components/snackbar";
import { useNavigate, useParams } from "react-router-dom";

// @mui material components
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";
import TeamProfileCard from "examples/Cards/TeamCards/TeamProfileCard";
import Divider from "@mui/material/Divider";
import { ListingDetailsToolbar } from "admin/components/ListingDetailsToolbar/ListingDetailsToolbar";

import imageCompression from 'browser-image-compression';

import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import { useTranslation } from 'react-i18next';
import SoftButton from "components/SoftButton";
import SoftEditor from "components/MDEditor";
import SoftSelect from "components/SoftSelect";
import SoftTypography from "components/SoftTypography";
// import DateRange from "components/DateRange";
import dayjs from "dayjs";

// NewProduct page components
import FormField from "admin/components/FormField";

// Soft UI Dashboard PRO React example components
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";

// Custom components
import Pricing from "admin/listing/all/create-listing/components/Pricing";
import Address from "components/Address"; // Correct import statement
import CustomFileInput from "admin/listing/all/create-listing/components/CustomFileInput";


import QA from "admin/listing/all/create-listing/components/QA";
import { titleExample, SEO_EXAMPLE } from "admin/listing/all/create-listing/components/titleExample";

import Itinerary from "admin/listing/all/create-listing/components/Itinerary";


import Policy from "admin/listing/all/create-listing/components/Policy";


import CrudService from "services/cruds-service";




import Surfs from 'admin/listing/all/create-listing/components/ListingDetail/Surfs';


import HighLight from "admin/listing/all/create-listing/components/HighLight";

import Tours from 'admin/listing/all/create-listing/components/ListingDetail/Tours';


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

// Category key -> the label used in the category list below
const CATEGORY_LABELS = {
  motorcycles: "Motorcycles",
  cars: "Cars",
  scooters: "Scooters",
  "airport-taxis": "Airport Taxis",
  transportation: "Transportation",
  bicycles: "Bicycles",
  apartments: "Apartments",
  riads: "Riads",
  villas: "Villas",
  services: "Services",
  surf: "Surf",
  activities: "Activities",
  tours: "Tours",
  boats: "Boats",
  caravans: "Caravans",
};


const imagePath = process.env.REACT_APP_IMAGE_PATH || '';

// Define the dynamic paths for each image

const SurfsIcon = `${imagePath}/categories/Surfs.svg`;

const ToursIcon = `${imagePath}/categories/Tours.svg`;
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
          
                  
                  
              
              
            

      
          includes_top_box: false,
          has_surf_rack: false, 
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
    weeklyPrice: { value: "", error: false, textError: "" },
    monthlyPrice: { value: "", error: false, textError: "" },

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
  


  // All photos in display order (2026-12-02): file names of saved photos and File objects of new
  // ones. The first is the cover. oldFiles / selectedFiles are derived from it.
  const [photos, setPhotos] = useState([]);
  const oldFiles = photos.filter((p) => typeof p === "string");
  const selectedFiles = photos.filter((p) => p instanceof File);
  const [fileError, setFileError] = useState("");






  const [description, setDescription] = useState({
    value: "",
    error: false,
    textError: "",
  });

  const urlPattern = /(https?:\/\/[^\s]+)/;


  const [dateRange, setDateRange] = useState([dayjs(), dayjs().add(1, 'year')]);

  


  const handlePricingChange = (e, nameOverride, valueOverride) => {
    const name = nameOverride || e.target.name;
    const value = valueOverride || e.target.value;

    // Weekly / monthly prices (2026-12-03): optional, a lower price per day from 7 / 30 days
    if (name === "weeklyPrice" || name === "monthlyPrice") {
      const v = String(value ?? "").trim().replace(",", ".");
      setPricing((prev) => {
        const base = Number(String(prev.price.value).replace(",", "."));
        const bad = v !== "" && (isNaN(v) || Number(v) <= 0 || (base > 0 && Number(v) > base));
        return {
          ...prev,
          [name]: { value: v, error: bad, textError: bad ? "Enter a price per day lower than the normal price, or leave it empty." : "" },
        };
      });
      return;
    }

    // Phone validation helpers: allows leading '+', spaces, dashes
    const phoneRegex = /^\+?[0-9\s\-]+$/;
    const digitsOnly = value.replace(/\D/g, ""); // Strip non-digits to count length
    const isPhoneValid = phoneRegex.test(value) && digitsOnly.length >= 8 && digitsOnly.length <= 15;

    setPricing((prevPricing) => ({
      ...prevPricing,
      [name]: {
        ...prevPricing[name],
        value: value,
        error:
          value.trim().length === 0 ||
          (name === "price" && (isNaN(value) || Number(value) <= 0)) ||
          (name === "phone" && !isPhoneValid),
        textError:
          value.trim().length === 0
            ? `${name.charAt(0).toUpperCase() + name.slice(1)} is required.`
            : name === "price" && (isNaN(value) || Number(value) <= 0)
            ? "Price must be a positive number."
            : name === "phone" && !isPhoneValid
            ? "Invalid phone number. Include country code (e.g. +212 6 12 34 56 78)."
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
      // Optional: an empty summary is fine (the public page writes one from the price and city)
      error: newText.length > 255 || urlPattern.test(newText),
      textError: newText.length > 255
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
        error: (value.trim().length === 0 && name !== "zip") || value.length > 255 || urlPattern.test(value),
        textError:
          value.trim().length === 0 && name !== "zip"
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

  const MAX_PHOTOS = 10;

  // New photos picked in the photo grid: checked, compressed, then added after the others
  const handleAddPhotos = async (newFiles) => {
    // Only what the server accepts (jpg, png, webp)
    const acceptedTypes = ["image/jpeg", "image/png", "image/jpg", "image/webp"];
    const maxFileSize = 25 * 1024 * 1024; // raw input, before compression

    if (photos.length + newFiles.length > MAX_PHOTOS) {
      setFileError(t("You can upload a maximum of {{max}} images.", { max: MAX_PHOTOS }));
      return;
    }
    for (const file of newFiles) {
      if (!acceptedTypes.includes(file.type)) {
        setFileError(t("Unsupported file type. Only JPG, PNG and WEBP photos are allowed."));
        return;
      }
      if (file.size > maxFileSize) {
        setFileError(`File size must be less than 25MB. "${file.name}" is too large.`);
        return;
      }
    }
    setFileError("");

    const compressionOptions = { maxSizeMB: 1.5, maxWidthOrHeight: 2048, useWebWorker: true };
    try {
      const processed = await Promise.all(
        newFiles.map(async (file) => {
          if (file.size > 1.5 * 1024 * 1024) {
            const blob = await imageCompression(file, compressionOptions);
            return new File([blob], file.name, { type: file.type, lastModified: Date.now() });
          }
          return file;
        })
      );
      setPhotos((prev) => [...prev, ...processed]);
    } catch (error) {
      console.error("Compression failed in edit view:", error);
      setFileError("Something went wrong while processing your new images. Please try again.");
    }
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
          weekly_price: weeklyPrice,
          monthly_price: monthlyPrice,
          
          images = [],
        } = fetchedData;
  
        
  
        // Set common data
        setTitle({ text: title, error: false, textError: "" });
        setSeo({ text: seo || "", error: false, textError: "" }); // empty when the seller skipped it

        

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
          weeklyPrice: { value: weeklyPrice != null ? String(Number(weeklyPrice)) : "", error: false, textError: "" },
          monthlyPrice: { value: monthlyPrice != null ? String(Number(monthlyPrice)) : "", error: false, textError: "" },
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

        setPhotos(Array.isArray(images) ? images : []);
        
  
        // Switch statement to handle category-specific data
        switch (category) {
          
         
          
         
         
          
          case 'surf': {
            

            setSurfsData({
              brand: fetchedData.surfs.brand || '',
              type: fetchedData.surfs.type || '',
              board_type: fetchedData.surfs.board_type || '',
              board_size: fetchedData.surfs.board_size || '',
              volume: fetchedData.surfs.volume || '',
              fin_system: fetchedData.surfs.fin_system || '',

              wetsuit: fetchedData.surfs.wetsuit || '',
              accessories: fetchedData.surfs.accessories || '',
              condition: fetchedData.surfs.condition || '',
              includes: fetchedData.surfs.includes || '',
              
              more_details: fetchedData.surfs.more_details || '',

            });

            break;
          }
          
          
         
         
          
          
       
       
          
         
          case 'tours': {
            

            setToursData({
              type: fetchedData.tours.type || '',
              duration: fetchedData.tours.duration || '',
              pickup: fetchedData.tours.pickup || '',
              max_persons: fetchedData.tours.max_persons || '',
              includes: fetchedData.tours.includes || '',
              
              not_included: fetchedData.tours.not_included || '',

              bring: fetchedData.tours.bring || '',

              accessibility: fetchedData.tours.accessibility || '',
              language: fetchedData.tours.language || '',
              cancellation: fetchedData.tours.cancellation || '',
              insurance: fetchedData.tours.insurance || '',
              
              more_details: fetchedData.tours.more_details || '',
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

              
              rooms: fetchedData.apartments.rooms || '',

              living_rooms: fetchedData.apartments.living_rooms || '',
              surface: fetchedData.apartments.surface || '',

              floors: fetchedData.apartments.floors || '',
              bedrooms: fetchedData.apartments.bedrooms || '',
              bathrooms: fetchedData.apartments.bathrooms || '',
              security_system: fetchedData.apartments.security_system || '',
              equipped_kitchen: fetchedData.apartments.equipped_kitchen || '',
              view: fetchedData.apartments.view || '',
              amenities: fetchedData.apartments.amenities || '',
              services: fetchedData.apartments.services || '',
              facilities: fetchedData.apartments.facilities || '',
              more_details: fetchedData.apartments.more_details || '',
              
            });

            break;
          }
          
          
          case 'riads': {
            

            setRiadsData({
              rooms: fetchedData.riads.rooms || '',
              living_rooms: fetchedData.riads.living_rooms || '',
              surface: fetchedData.riads.surface || '',
              floors: fetchedData.riads.floors || '',
              bedrooms: fetchedData.riads.bedrooms || '',
              bathrooms: fetchedData.riads.bathrooms || '',

              security_system: fetchedData.riads.security_system || '',
              equipped_kitchen: fetchedData.riads.equipped_kitchen || '',

              view: fetchedData.riads.view || '',
              services: fetchedData.riads.services || '',
              amenities: fetchedData.riads.amenities || '',
              facilities: fetchedData.riads.facilities || '',
              more_details: fetchedData.riads.more_details || '',
            });

            break;
          }
         
          case 'villas': {
            

            setVillasData({
              rooms: fetchedData.villas.rooms || '',
              living_rooms: fetchedData.villas.living_rooms || '',
              surface: fetchedData.villas.surface || '',
              floors: fetchedData.villas.floors || '',
              bedrooms: fetchedData.villas.bedrooms || '',
              bathrooms: fetchedData.villas.bathrooms || '',
              security_system: fetchedData.villas.security_system || '',

              equipped_kitchen: fetchedData.villas.equipped_kitchen || '',

              view: fetchedData.villas.view || '',
              amenities: fetchedData.villas.amenities || '',
              facilities: fetchedData.villas.facilities || '',
              services: fetchedData.villas.services || '',
              more_details: fetchedData.villas.more_details || '',
            });

            break;
          }
          case 'activities': {
           

            setActivitiesData({
              type: fetchedData.activities.type || '',
              duration: fetchedData.activities.duration || '',
              includes: fetchedData.activities.includes || '',
              not_included: fetchedData.activities.not_included || '',
              accessibility: fetchedData.activities.accessibility || '',
              age_requirement: fetchedData.activities.age_requirement || '',
              language: fetchedData.activities.language || '',
              cancellation: fetchedData.activities.cancellation || '',
              equipment: fetchedData.activities.equipment || '',
              monitor: fetchedData.activities.monitor || '',
              insurance: fetchedData.activities.insurance || '',
              
              more_details: fetchedData.activities.more_details || '',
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
          
          
      
         
         
          case 'services': {
            

            setServicesData({
              type: fetchedData.services.type || '',
              experience: fetchedData.services.experience || '',
              education: fetchedData.services.education || '',
              package: fetchedData.services.package || '',
              delivery_time: fetchedData.services.delivery_time || '',
              certification: fetchedData.services.certification || '',
              language: fetchedData.services.language || '',
              availability: fetchedData.services.availability || '',
              
              more_details: fetchedData.services.more_details || '',
            });

            break;
          }

          

          case 'boats': {
            
            

              setBoatsData({
                brand: fetchedData.boats.brand || '',
                type: fetchedData.boats.type || '',
                capacity: fetchedData.boats.capacity || '',
                cabins: fetchedData.boats.cabins || '',
                bathrooms: fetchedData.boats.bathrooms || '',
                length: fetchedData.boats.length || '',
                cruising_time: fetchedData.boats.cruising_time || '',
                security: fetchedData.boats.security || '',
                kitchen_equipment: fetchedData.boats.kitchen_equipment || '',
                more_details: fetchedData.boats.more_details || '',
              });

              
              

            break;
          }
          
          case 'caravans': {
            
            setCaravansData({

              brand: fetchedData.caravans.brand || '',
              model: fetchedData.caravans.model || '',
              transmission: fetchedData.caravans.transmission || '',
              fuel: fetchedData.caravans.fuel || '',


              kitchen_equipment: fetchedData.caravans.kitchen_equipment || '',
              seats: fetchedData.caravans.seats || '',
              beds: fetchedData.caravans.beds || '',
              minimum_age: fetchedData.caravans.minimum_age || '',
              accessories: fetchedData.caravans.accessories || '',
              furniture: fetchedData.caravans.furniture || '',
              more_details: fetchedData.caravans.more_details || '',
            });

            break;
          }
          case 'cars': {
            

            setCarsData({

              brand: fetchedData.cars.brand || '',

              model: fetchedData.cars.model || '',

              year: fetchedData.cars.year || '',

              transmission: fetchedData.cars.transmission || '',

              fuel: fetchedData.cars.fuel || '',
              
              seats: fetchedData.cars.seats || '',
              
              insurance: fetchedData.cars.insurance || '',

              amenities: fetchedData.cars.amenities || '',

              more_details: fetchedData.cars.more_details || '',

            });

            break;
          }
          
          case 'motorcycles': {
            
            setMotosData({
              
              brand: fetchedData.motos.brand || '',
              model: fetchedData.motos.model || '',
              year: fetchedData.motos.year || '',
              type: fetchedData.motos.type || '',
              transmission: fetchedData.motos.transmission || '',
              autonomy: fetchedData.motos.autonomy || '',
              fuel: fetchedData.motos.fuel || '',
              speed: fetchedData.motos.speed || '',
              clothing: fetchedData.motos.clothing || '',
              engine: fetchedData.motos.engine || '',
              insurance: fetchedData.motos.insurance || '',
              
              // Fallback directly to false for boolean checkboxes
              includes_top_box: fetchedData.motos.includes_top_box ?? false,
              has_surf_rack: fetchedData.motos.has_surf_rack ?? false,
              requires_motorcycle_license: fetchedData.motos.requires_motorcycle_license ?? false,
              
              more_details: fetchedData.motos.more_details || '',

            });

            break;
          }
          case 'scooters': {
            

            setScootersData({


              brand: fetchedData.scooters.brand || '',

              model: fetchedData.scooters.model || '',


              year: fetchedData.scooters.year || '',

              speed: fetchedData.scooters.speed || '',

              fuel: fetchedData.scooters.fuel || '',

              charging_time: fetchedData.scooters.charging_time || '',

              autonomy: fetchedData.scooters.autonomy || '',
              
              foldable: fetchedData.scooters.foldable || '',

              transmission: fetchedData.scooters.transmission || '',


              more_details: fetchedData.scooters.more_details || '',


            });
            break;
          }
          case 'airport-taxis': {
            
            setTaxiaeroportsData({



              brand: fetchedData.taxiaeroports.brand || '',

              model: fetchedData.taxiaeroports.model || '',

              type: fetchedData.taxiaeroports.type || '',

              driver_name: fetchedData.taxiaeroports.driver_name || '',


              driver_contact: fetchedData.taxiaeroports.driver_contact || '',


              passengers: fetchedData.taxiaeroports.passengers || '',

              luggage: fetchedData.taxiaeroports.luggage || '',

              storage: fetchedData.taxiaeroports.storage || '',

              language: fetchedData.taxiaeroports.language || '',

              more_details: fetchedData.taxiaeroports.more_details || '',
            });

            
            break;
          }
          case 'transportation': {
            
            setTransportationsData({

              brand: fetchedData.transportations.brand || '',
              model: fetchedData.transportations.model || '',
              year: fetchedData.transportations.year || '',
              type: fetchedData.transportations.type || '',


              passengers: fetchedData.transportations.passengers || '',
              luggage: fetchedData.transportations.luggage || '',
              duration: fetchedData.transportations.duration || '',
              driver_name: fetchedData.transportations.driver_name || '',
              driver_contact: fetchedData.transportations.driver_contact || '',


              language: fetchedData.transportations.language || '',
              amenities: fetchedData.transportations.amenities || '',


              more_details: fetchedData.transportations.more_details || '',
            });
            
            break;
          }
          case 'bicycles': {
            
            setVelosData({
              brand: fetchedData.velos.brand || '',
              type: fetchedData.velos.type || '',
              propulsion: fetchedData.velos.propulsion || '',
              autonomy: fetchedData.velos.autonomy || '',
              battery_capacity: fetchedData.velos.battery_capacity || '',
              seatpost: fetchedData.velos.seatpost || '',
              storage: fetchedData.velos.storage || '',
              fork: fetchedData.velos.fork || '',
              gear: fetchedData.velos.gear || '',
              more_details: fetchedData.velos.more_details || '',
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
      // optional ("Meta Description" was required, a word most companies do not know)
      String(seo?.text || "").length > 255 ||
      urlPattern.test(String(seo?.text || ""))
    ) {
      setIsSubmitting(false);
      setSeo({
        ...seo,
        error: true,
        textError:
          String(seo?.text || "").length > 255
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
        // optional (the column is nullable), at most 10 characters
        (address.zip.value || "").length > 10 ||
        urlPattern.test(address.zip.value)
      ) {
        setIsSubmitting(false);
        setAddress((prevAddress) => ({
          ...prevAddress,
          zip: {
            ...prevAddress.zip,
            error: true,
            textError:
              (address.zip.value || "").length > 10
                ? "ZIP code cannot exceed 10 characters."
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




    
    // Weekly / monthly prices: optional, but lower than the normal price per day when set
    const longStayBad = ["weeklyPrice", "monthlyPrice"].filter((k) => {
      const v = String(pricing[k]?.value ?? "").trim();
      const base = Number(String(pricing.price.value).replace(",", "."));
      return v !== "" && (isNaN(v) || Number(v) <= 0 || (base > 0 && Number(v) > base));
    });
    if (longStayBad.length) {
      setIsSubmitting(false);
      setPricing((prev) => {
        const next = { ...prev };
        longStayBad.forEach((k) => {
          next[k] = { ...prev[k], error: true, textError: "Enter a price per day lower than the normal price, or leave it empty." };
        });
        return next;
      });
      return;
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
    
   
    const phoneDigitsOnly = pricing.phone.value.replace(/\D/g, "");
    const isPhoneValidOnSubmit =
      /^\+?[0-9\s\-]+$/.test(pricing.phone.value) &&
      phoneDigitsOnly.length >= 8 &&
      phoneDigitsOnly.length <= 15;
      
    

    if (pricing.phone.value.trim().length < 1 || !isPhoneValidOnSubmit) {
      setIsSubmitting(false);

      setPricing((prevPricing) => ({
        ...prevPricing,
        phone: {
          ...prevPricing.phone,
          error: true,
          textError:
            pricing.phone.value.trim().length < 1
              ? "Phone number is required."
              : "Invalid phone number. Include country code (e.g. +212673044836).",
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
              weekly_price: pricing.weeklyPrice.value,
              monthly_price: pricing.monthlyPrice.value,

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
            
            
            ...(selectedCategory.value === 'tours' && { tours: toursData }),
            ...(selectedCategory.value === 'apartments' && { apartments: apartmentsData }),
            
           
            ...(selectedCategory.value === 'riads' && { riads: riadsData }),
            
            ...(selectedCategory.value === 'villas' && { villas: villasData }),
            ...(selectedCategory.value === 'activities' && { activities: activitiesData }),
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

        // Order chosen in the photo grid: saved photos by name, new ones by the name the upload
        // returned (same order as sent). The server stores the photos in this order; first = cover.
        let newPhotoIndex = 0;
        updatedListing.attributes.imageOrder = photos
          .map((p) => (typeof p === "string" ? p : response?.imagePathslarge?.[newPhotoIndex++]))
          .filter(Boolean);
        
        




      await CrudService.updateListing(updatedListing, id);
      navigate("/listing/all", {
        state: { value: true, text: "The Listing was successfully updated" },
      });
    } catch (err) {

      setIsSubmitting(false);

      console.error(err);
      // The seller pressed Save and nothing happened: show why
      toast.error(err?.message ? t(err.message) : t("The listing could not be saved. Please try again."));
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

  // Unsaved changes: any edit inside the form marks it; the sticky save bar shows it and the
  // browser asks before closing / reloading the page.
  const [dirty, setDirty] = useState(false);
  const formRef = useRef(null);
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  // Save, and when a field is refused, bring it into view (the Save button is at the bottom of a
  // very long form, so the error message appeared off-screen and nothing seemed to happen).
  const submitAndShowErrors = async (e) => {
    const form = e.currentTarget;
    await submitHandler(e);
    setTimeout(() => {
      if (!form.isConnected) return; // saved: we left the page
      const errorColor = "rgb(234, 6, 6)"; // theme error colour (#ea0606) used by the field error messages
      const firstError = [...form.querySelectorAll("span, p")].find(
        (el) => el.childElementCount === 0 && el.textContent.trim() && getComputedStyle(el).color === errorColor
      );
      if (firstError) {
        firstError.scrollIntoView({ behavior: "smooth", block: "center" });
        toast.error(t("Please fix the highlighted field."));
      }
    }, 60);
  };




  return (
    <>
      <SoftBox my={3} mb={10} c>




        {data && (

                <ListingDetailsToolbar
                  backLink="/listing/all"
                  listingNumber={id}
                  createdAt={data?.created_at}
                  status={data?.status || "pending"}
                  title={data?.title || t("Untitled Listing")}
                  picture={data?.picture || data?.image}
                  clickOpenHandler={() => clickOpenHandler(data?.category, data?.url, data?.city)}
                />
        )}



          

          <SoftBox  >


            <Grid container spacing={3}>

                  
                  
                  
                  <Grid
                    item
                    xs={12}
                    lg={8}
                    component="form"
                    method="POST"
                    ref={formRef}
                    onSubmit={submitAndShowErrors}
                    onInput={() => setDirty(true)}
                    onChange={() => setDirty(true)}
                  >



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

                                      // The label was t("activities"), the raw category key, so the field showed
                                      // "activities" instead of "Activités"
                                      value={{ value: selectedCategory.value, label: t(CATEGORY_LABELS[selectedCategory.value] || selectedCategory.value) }}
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
                                          {t(selectedCategory.textError)}
                                        </SoftTypography>
                                      )}

                                  </SoftBox>
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                  <SoftBox p={1}>
                                    <FormField
                                      type="text"
                                      placeholder={t(titleExample(selectedCategory.value))}
                                      label={t("Title")}
                                      name="title"
                                      value={title.text}
                                      onChange={changeTitleHandler}
                                      error={title.error}
                                    />
                                    {title.error && (
                                      <SoftTypography variant="caption" color="error" fontWeight="light">
                                        {t(title.textError)}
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
                                        {t(description.textError)}
                                      </SoftTypography>
                                    )}
                              </SoftBox>
                            </SoftBox>
                            {/* <SoftBox mt={8}>
                              
                                
                                    <SoftBox mb={1} ml={0.5} lineHeight={0} display="inline-block">
                                      <SoftTypography component="label" variant="caption" fontWeight="bold" textTransform="capitalize">
                                      {t("Availability")}

                                          <span style={{ color: "red",}}> * </span>

                                      </SoftTypography>
                                    </SoftBox>
                                    <SoftBox mt={2}>
                                      <DateRange value={dateRange} onChange={setDateRange} />
                                    </SoftBox>
                              
                            </SoftBox> */}
                          </SoftBox>
                        </Card>




                        <Card sx={{ overflow: "visible", mt: 2, mb: 5 }}>


                          <SoftBox p={2}>



                            {renderedComponent || <SoftTypography component="label" variant="caption" fontWeight="bold" textTransform="capitalize">
                              {t("Please select a category to view details.")}</SoftTypography>}






                          </SoftBox>
                        </Card>





                        <Card sx={{ overflow: "visible", mt: 2, mb: 5 }}>
                          <SoftBox p={2}>


                            <SoftBox >

                              <SoftTypography component="label" variant="caption" fontWeight="bold" textTransform="capitalize">
                                {t("Images")} 
                                <span style={{ color: "red" }}> * </span>
                                  (JPG, PNG, WEBP)
                                  
                              </SoftTypography>
                              
                              {/* Same photo grid as "Create listing": saved and new photos together,
                                  reorder by drag / arrows / star, first = cover photo */}
                              <CustomFileInput
                                files={photos}
                                onAdd={(files) => {
                                  setDirty(true);
                                  handleAddPhotos(files);
                                }}
                                onChange={(list) => {
                                  setDirty(true);
                                  setPhotos(list);
                                  setFileError(list.length ? "" : t("Please select at least one image file."));
                                }}
                                max={MAX_PHOTOS}
                              />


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
                              category={selectedCategory.value}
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
                                      placeholder={t(SEO_EXAMPLE)}
                                      label={t("Short summary for Google (optional)")}
                          required={false}
                                      name="seo"
                                      value={seo.text}
                                      onChange={changeSeoHandler}
                                      error={seo.error}
                                    />
                                    {seo.error && (
                                      <SoftTypography variant="caption" color="error" fontWeight="light">
                                        {t(seo.textError)}
                                      </SoftTypography>
                                    )}


                          </SoftBox>
                        </Card>





                        {/* Always reachable: sticks to the bottom of the screen while scrolling the form */}
                        <SoftBox
                          mt={4}
                          mb={2}
                          px={2}
                          py={1.5}
                          display="flex"
                          alignItems="center"
                          justifyContent="space-between"
                          gap={2}
                          borderRadius="xl"
                          sx={{
                            position: "sticky",
                            bottom: 16,
                            zIndex: 5,
                            bgcolor: "rgba(255,255,255,0.96)",
                            backdropFilter: "blur(6px)",
                            border: "1px solid #e9ecef",
                            boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
                          }}
                        >
                          <SoftTypography variant="button" fontWeight="medium" sx={{ color: dirty ? "#c2410c" : "#8392ab" }}>
                            {dirty ? `● ${t("Unsaved changes")}` : t("No changes yet")}
                          </SoftTypography>
                          <SoftButton sx={{ py: 1.25, px: { xs: 3, sm: 6 } }} variant="gradient" color="info" size="small" type="submit" disabled={isSubmitting}>
                            {isSubmitting ? t("Saving...") : t("Save changes")}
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
                                          {t("Status")}
                                        </SoftTypography>
                                      </SoftBox>
                                      <SoftSelect
                                        
                                        value={{ value: selectedStatus, label: selectedStatus || "Select Status" }}

                                        options={[
                                        
                                          // Only "Active" is shown on rents.ma and bookable; the others hide it.
                                          { value: "active", label: t("Active (visible, bookable)") },
                                          { value: "inactive", label: t("Paused (hidden from rents.ma)") },
                                          { value: "maintenance", label: t("Maintenance (hidden)") },
                                          { value: "draft", label: t("Draft (hidden)") },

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
