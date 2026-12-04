import { useState, useEffect, useMemo } from "react";
import showFirstError from "utils/show-first-error";
import { useNavigate } from "react-router-dom";

// @mui material components
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import SoftSelect from "components/SoftSelect";

import { useQuery, useQueryClient } from '@tanstack/react-query';

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import { useTranslation } from 'react-i18next';
import SoftButton from "components/SoftButton";
import SoftEditor from "components/MDEditor";
import SoftTypography from "components/SoftTypography";

// Custom components
import Header from "admin/store/create-store/components/Header";

import Headerskeleton from "admin/store/create-store/components/Header/headerskeleton";

import FormField from "admin/components/FormField";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import Address from "components/Address";

// Services
import { useConfirmDelete } from "hooks/use-confirm-delete";
import CrudService from "services/cruds-service";
import { toast } from "components/snackbar";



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


// Short summary for Google from the description, when the company leaves the field empty
const summaryFrom = (html) =>
  String(html || "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim().slice(0, 155);

function DetailStore() {


  const { t, i18n } = useTranslation();

  const navigate = useNavigate();
  const queryClient = useQueryClient();

  
   const [data, setData] = useState([]);


   const [storeId, setStoreId] = useState(null);

   const [address, setAddress] = useState({
    address: { value: "", error: false, textError: "" },
    city: { value: "", error: false, textError: "" },
    country: { value: "Morocco", error: false, textError: "" },
    zip: { value: "", error: false, textError: "" },
  });
 
 
 
   const [name, setName] = useState({
     text: "",
     error: false,
     textError: "",
   });

     
       const [seo, setSeo] = useState({
         text: "",
         error: false,
         textError: "",
       });
     
 
 
   const [phone, setPhone] = useState({
     text: "",
     error: false,
     textError: "",
   });
 
 
   const [email, setEmail] = useState({
     text: "",
     error: false,
     textError: "",
   });
 
   const [selectedCategory, setSelectedCategory] = useState({
    value: "",
    error: false,
    textError: "",
  });

   const [description, setDescription] = useState({
    value: "",
    error: false,
    textError: "",
  });


  const [patenteNumber, setPatenteNumber] = useState({
    text: "",
    error: false,
    textError: "",
  });

  const [cinPassport, setCinPassport] = useState({
    text: "",
    error: false,
    textError: "",
  });

  const [legalDocument, setLegalDocument] = useState({
    text: "",
    error: false,
    textError: "",
  });
 
   const [profileImage, setProfileImage] = useState(null);
   const [backgroundImage, setBackgroundImage] = useState(null);
   const urlPattern = /(https?:\/\/[^\s]+)/g;
   const imgPattern = /<img\b[^>]*>/i;
 
  

  // Fetch store data using React Query
  const { data: storeData, isLoading, error } = useQuery({
    queryKey: ['storeDetail'],
    queryFn: CrudService.getDetailOnlinestore,
  });

  // Use useEffect to set store details when storeData is fetched
  useEffect(() => {
    // No store yet (a new company): this page edits one, so create it first. It crashed with
    // "This page could not be loaded".
    if (storeData && !storeData.data?.[0]) {
      navigate("/store/create-store", { replace: true });
      return;
    }
    if (storeData) {
      const storeAttributes = storeData.data[0].attributes;
      const storeId = storeData.data[0].id;
      setName({ text: storeAttributes.name, error: false, textError: "" });
      setSeo({ text: storeAttributes.seo, error: false, textError: "" });

      setPhone({ text: storeAttributes.phone, error: false, textError: "" });
      setEmail({ text: storeAttributes.email, error: false, textError: "" });
      
    
      setPatenteNumber({ text: storeAttributes.patente_number || "", error: false, textError: "" });
      setCinPassport({ text: storeAttributes.cin_passport || "", error: false, textError: "" });
      setLegalDocument({ text: storeAttributes.legal_document || "", error: false, textError: "" });

      setSelectedCategory({ value: storeAttributes.category, error: false, textError: "" });

      setDescription({
        value: storeAttributes.description,
        error: false,
        textError: ""
      });

      setAddress({
        address: {
          value: storeAttributes.address || "",
          error: false,
          textError: "",
        },
        city: {
          value: storeAttributes.city || "",
          error: false,
          textError: "",
        },
        country: {
          value: storeAttributes.country || "",
          error: false,
          textError: "",
        },
        zip: {
          value: storeAttributes.zip || "",
          error: false,
          textError: "",
        },
      });

      
      setProfileImage(storeAttributes.profile_picture || null);
      setBackgroundImage(storeAttributes.picture || null);

      setStoreId(storeId);
    }
  }, [storeData, navigate]);

  // Memoize the fetched data to prevent unnecessary re-renders
  const memoizedStoreData = useMemo(() => storeData, [storeData]);


 
  const changeNameHandler = (e) => {
    const newValue = e.target.value;
    setName({
      ...name,
      text: newValue,
      error: newValue.trim().length < 1 || newValue.length > 255 || /https?:\/\/[^\s]+/.test(newValue),
      textError:
        newValue.trim().length < 1
          ? "The Store Name is Required"
          : newValue.length > 255
          ? "The Name cannot exceed 255 characters"
          : /https?:\/\/[^\s]+/.test(newValue)
          ? "The Store Name cannot contain a URL"
          : "",
    });
  };



  const changeSeoHandler = (e) => {
    const newText = e.target.value;
  
    setSeo((prevSeo) => ({
      ...prevSeo,
      text: newText,
      error: newText.length > 255 || urlPattern.test(newText),
      textError: newText.length > 255
        ? "The Seo cannot exceed 255 characters."
        : urlPattern.test(newText)
        ? "The Seo cannot contain a URL."
        : "",
    }));
  };
  


  const changePhoneHandler = (e) => {
    const newValue = e.target.value;
    
    // Allows optional leading '+', digits, spaces, and hyphens
    const phoneRegex = /^\+?[0-9\s\-().]+$/;
    const digitsOnly = newValue.replace(/\D/g, "");

    const isEmpty = newValue.trim().length < 1;
    const isFormatInvalid = !phoneRegex.test(newValue);
    const isLengthInvalid = digitsOnly.length < 8 || digitsOnly.length > 15;

    setPhone({
      ...phone,
      text: newValue,
      error: isEmpty || isFormatInvalid || isLengthInvalid,
      textError: isEmpty
        ? "The Phone is required"
        : isFormatInvalid
        ? "Invalid phone number. Include country code (e.g. +212 6 12 34 56 78)"
        : isLengthInvalid
        ? "The Phone must be between 8 and 15 digits"
        : "",
    });
  };

  const changePatenteNumberHandler = (e) => {
    const newValue = e.target.value;
    setPatenteNumber({
      ...patenteNumber,
      text: newValue,
      error: newValue.length > 255,
      textError: newValue.length > 255 ? "Use 255 characters or fewer." : "",
    });
  };

  const changeCinPassportHandler = (e) => {
    const newValue = e.target.value;
    setCinPassport({
      ...cinPassport,
      text: newValue,
      error: newValue.length > 255,
      textError: newValue.length > 255 ? "Use 255 characters or fewer." : "",
    });
  };

  const changeLegalDocumentHandler = (e) => {
    const newValue = e.target.value;
    setLegalDocument({
      ...legalDocument,
      text: newValue,
      error: newValue.length > 255,
      textError: newValue.length > 255 ? "Use 255 characters or fewer." : "",
    });
  };
    
  const changeEmailHandler = (e) => {
    const newValue = e.target.value;
    setEmail({
      ...email,
      text: newValue,
      error: newValue.trim().length < 1 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newValue),
      textError:
        newValue.trim().length < 1
          ? "The Email is required"
          : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newValue)
          ? "The Email format is invalid"
          : "",
    });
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
  

  

  const handleProfileImageChange = (event) => {
    const file = event.target.files[0];
    setProfileImage(file);
  };

  const handleCategoryChange = (selectedOption) => {
    setSelectedCategory({
      value: selectedOption.value,
      error: selectedOption.value.trim().length === 0, // Set error if value is empty
      textError: selectedOption.value.trim().length === 0 ? "A category must be selected" : "",
    });
  };
 
   const handleBackgroundImageChange = (event) => {
     const file = event.target.files[0];
     setBackgroundImage(file);
   };


   const [isSubmitting, setIsSubmitting] = useState(false);

 
   const submitHandler = async (e) => {
     e.preventDefault();
    // Bring the first error into view (Save is far below the fields on a phone).
    const form = e.currentTarget;
 
     setIsSubmitting(true);

 

     const descNoTags = description.value.replace(/(<([^>]+)>)/gi, "").trim();
     const urlPattern = /(https?:\/\/[^\s]+)/g;
     const imgPattern = /<img\b[^>]*>/i;



     if (
      name.text.trim().length < 1 ||
      name.text.length > 255 ||
      urlPattern.test(name.text)
    ) {
      setIsSubmitting(false);
      setName({
        ...name,
        error: true,
        textError:
          name.text.trim().length < 1
            ? "The Store Name is Required."
            : name.text.length > 255
            ? "The Name cannot exceed 255 characters."
            : "The Store Name cannot contain a URL.",
      });
      showFirstError(form);
      return;
    }
    


               
      if (
        seo.text.length > 255 ||
        urlPattern.test(seo.text)
      ) {
        setIsSubmitting(false);
        setSeo({
          ...seo,
          error: true,
          textError:
            seo.text.length > 255
              ? "The Seo cannot exceed 255 characters."
              : "The Seo cannot contain a URL.",
        });
        showFirstError(form);
        return;
      }





            

 
     if (selectedCategory.value.trim().length < 1) {
 
       setIsSubmitting(false);
 
       setSelectedCategory((prevCategory) => ({
         ...prevCategory,
         error: true,
         textError: "A category must be selected",
       }));
       showFirstError(form);
       return;
     }
     
 
 
     
 

      const phoneDigitsOnly = phone.text.replace(/\D/g, "");
      const isPhoneEmpty = phone.text.trim().length < 1;
      const isPhoneFormatInvalid = !/^\+?[0-9\s\-().]+$/.test(phone.text);
      const isPhoneLengthInvalid = phoneDigitsOnly.length < 8 || phoneDigitsOnly.length > 15;

      if (isPhoneEmpty || isPhoneFormatInvalid || isPhoneLengthInvalid) {
        setIsSubmitting(false);
        setPhone({
          ...phone,
          error: true,
          textError: isPhoneEmpty
            ? "The Phone is required."
            : isPhoneFormatInvalid
            ? "Invalid phone number. Include country code (e.g. +212 6 12 34 56 78)."
            : "The Phone must be between 8 and 15 digits.",
        });
        showFirstError(form);
        return;
      }


    


    if (
      email.text.trim().length < 1 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.text) ||
      urlPattern.test(email.text)
    ) {
      setIsSubmitting(false);
      setEmail({
        ...email,
        error: true,
        textError:
          email.text.trim().length < 1
            ? "The Email is required."
            : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.text)
            ? "The Email format is invalid."
            : "The Email cannot contain URLs.",
      });
      showFirstError(form);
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
      showFirstError(form);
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
        showFirstError(form);
        return;
      }

      
      // Check for ZIP code
      if (
        address.zip.value.length > 10 ||
        urlPattern.test(address.zip.value)
      ) {
        setIsSubmitting(false);
        setAddress((prevAddress) => ({
          ...prevAddress,
          zip: {
            ...prevAddress.zip,
            error: true,
            textError:
              address.zip.value.length > 10
                ? "ZIP code cannot exceed 10 characters."
                : "ZIP code cannot contain URLs.",
          },
        }));
        showFirstError(form);
        return;
      }

     
 
     try {


      let pictureUrl = backgroundImage;

      let profileUrl = profileImage;

  
      
        // Create a new FormData object if either image has changed.
        const formData = new FormData();

        // Check if `backgroundImage` is a file object (indicating it has been changed) and append it if so.
        if (backgroundImage && typeof backgroundImage === 'object') {
          formData.append('attachmentpicture', backgroundImage);
        }

        // Check if `profileImage` is a file object (indicating it has been changed) and append it if so.
        if (profileImage && typeof profileImage === 'object') {
          formData.append('attachmentprofile', profileImage);
        }

        // If at least one image has changed, upload the images.
        if (formData.has('attachmentpicture') || formData.has('attachmentprofile')) {
          const uploadResponse = await CrudService.imageUploadStore(formData);

          // Update the URLs only if new images were uploaded
          if (formData.has('attachmentpicture') && uploadResponse.picturerelativePath) {
            pictureUrl = uploadResponse.picturerelativePath;
          }
          if (formData.has('attachmentprofile') && uploadResponse.profil_picturerelativePath) {
            profileUrl = uploadResponse.profil_picturerelativePath;
          }
        }


        const updatedStore = {
          type: 'stores',
          attributes: {
            name: name.text,
            seo: String(seo.text || "").trim() || summaryFrom(description.text),
            category: selectedCategory.value,
            phone: phone.text,
            email: email.text,
            patente_number: patenteNumber.text,
            cin_passport: cinPassport.text,
            legal_document: legalDocument.text,

            description: description.value,
            address: address.address.value,
            city: address.city.value,
            country: address.country.value,
            zip: address.zip.value,
            profil_picture: profileUrl, // Use the uploaded profile picture URL
            picture: pictureUrl, // Use the uploaded background picture URL
          },
        };


       
        

       await CrudService.updateOnlinestore(updatedStore, storeId);
       // Stay on the page (it used to jump to the listings with "The Store was successfully created")
       toast.success(t("Store details saved."));
       // the dashboard's "Getting started" and other cards read the store from this cache
       queryClient.invalidateQueries({ queryKey: ['onlinestores'] });
       queryClient.invalidateQueries({ queryKey: ['storeDetail'] });
     } catch (err) {

      setIsSubmitting(false);

       
      const errcode = err.errors?.[0]?.status;
      const ErrorMessage = err.errors?.[0]?.detail ;

      

      if (errcode === "409") {
        
          

        setName({
          ...name,
          error: true,
          textError: ErrorMessage,
        });
      } else {
        toast.error(err?.message ? t(err.message) : t("Your store could not be saved. Please try again."));
      }

     }


     setIsSubmitting(false);

   };



  // Delete the whole store, after a clear warning (the browser prompt used to say
  // "Are you sure you want to delete this listing?").
  const removeStore = useConfirmDelete({
    run: (id) => CrudService.deleteOnlinestore(id),
    queryKey: ['onlinestores'],
    title: 'Delete your store?',
    content: 'Your store page will disappear from rents.ma. Your listings are kept but no longer linked to a store. This cannot be undone.',
    confirmLabel: 'Delete store',
    successText: 'Store deleted',
    errorText: 'Could not delete the store',
    cancelLabel: 'Keep my store',
    onDone: () => navigate("/listing/create-listing"),
  });
  const clickDeleteHandler = () => removeStore.ask(storeId);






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
      const response = await CrudService.updateStoreStatus(payload, id);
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
      <SoftBox mt={1} mb={8} component="form" method="POST" onSubmit={submitHandler}>


          {/* Title (Delete used to be the main button here: blue, with a "+", like an "Add" button.
              It is now in a "Danger zone" at the bottom.) */}
          <SoftBox mt={2} mb={2}>
            <SoftTypography variant="h4" fontWeight="bold" lineHeight={1.2}>
              {t("My store")}
            </SoftTypography>
            <SoftTypography variant="button" color="text" fontWeight="regular">
              {t("Your store page on rents.ma, and the details used on your rental slips and WhatsApp messages.")}
            </SoftTypography>
          </SoftBox>
          {removeStore.dialog}

          <Grid container spacing={3}>



              <Grid item xs={12} lg={12}>

                  <Grid container justifyContent="center">
                    <Grid item xs={12} lg={12}>





                          {isLoading ? (
                            <Headerskeleton rows={5} columns={5} />  
                          ) : (
                                <Header 
                                profileImage={profileImage} 
                                backgroundImage={backgroundImage}
                                name={storeData?.data?.[0]?.attributes?.name || ""}
                                publicUrl={storeData?.data?.[0]?.attributes?.url ? `https://rents.ma/${i18n.language === "fr" ? "fr" : "en"}/store/${storeData.data[0].attributes.url}` : ""}
                                viewLabel={t("View on rents.ma")}
                                onProfileImageChange={handleProfileImageChange}
                                onBackgroundImageChange={handleBackgroundImageChange}
                              />
                          )}


                      <Card sx={{ overflow: "visible", mt: 2, mb: 5 }}>
                        <SoftBox p={3}>
                          <SoftBox >
                            <Grid container spacing={3}>
                              <Grid item xs={12} sm={6}>
                                <SoftBox p={1}>
                                  <FormField
                                    type="text"
                                    label={t("Store Name")}
                                    placeholder={t("Enter store name")}
                                    name="name"
                                    value={name.text}
                                    onChange={changeNameHandler}
                                    error={name.error}
                                  />
                                  {name.error && (
                                    <SoftTypography variant="caption" color="error" fontWeight="light">
                                      {t(name.textError)}
                                    </SoftTypography>
                                  )}
                                </SoftBox>
                              </Grid>
                              <Grid item xs={12} sm={6}>
                                <SoftBox p={1}>


                                  <SoftBox mb={1} ml={0.5} lineHeight={0} display="inline-block">
                                    <SoftTypography component="label" variant="caption" fontWeight="bold" textTransform="capitalize">
                                    {t("Category")}  <span style={{ color: "red",}}> * </span>
                                    </SoftTypography>
                                  </SoftBox>
                                  
                                    <SoftSelect

                                      value={{ value: selectedCategory.value, label: t(selectedCategory.value)  }}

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
                            </Grid>
                          </SoftBox>






                          <SoftBox mt={3}>
                            <Grid container spacing={3}>
                              <Grid item xs={12} sm={6}>
                                <SoftBox p={1}>
                                  {/* Was the English word "phone" as the example; tel opens the number keypad */}
                                  <FormField
                                    type="tel"
                                    label={t("Phone")}
                                    placeholder="+212 6 12 34 56 78"
                                    name="phone"
                                    value={phone.text}
                                    onChange={changePhoneHandler}
                                    error={phone.error}
                                  />
                                  {phone.error && (
                                    <SoftTypography variant="caption" color="error" fontWeight="light">
                                      {t(phone.textError)}
                                    </SoftTypography>
                                  )}
                                </SoftBox>
                              </Grid>
                              <Grid item xs={12} sm={6}>
                                <SoftBox p={1}>
                                  <FormField
                                    type="text"
                                    label={t("Email")}
                                    name="email"
                                    placeholder="example@gmail.com"

                                    value={email.text}
                                    onChange={changeEmailHandler}
                                    error={email.error}
                                  />
                                  {email.error ? (
                                    <SoftTypography variant="caption" color="error" fontWeight="light">
                                      {t(email.textError)}
                                    </SoftTypography>
                                  ) : (
                                    // Booking confirmations and pickup reminders set this address as their
                                    // reply-to (2026-12-02): say so, so companies use an inbox they read
                                    <SoftTypography variant="caption" color="text" display="block" mt={0.5} lineHeight={1.4}>
                                      {t("Travellers' replies to their booking emails come to this address.")}
                                    </SoftTypography>
                                  )}
                                </SoftBox>
                              </Grid>
                            </Grid>
                          </SoftBox>











                            {/* Legal & Verification Details Section (optional: the server and database
                                accept them empty; they were required here, so a seller without an
                                ICE could not even save their phone number) */}
                            <SoftBox mt={3}>
                              <SoftTypography variant="caption" color="text" display="block" ml={1}>
                                {t("Legal details are optional. Add them when you have them: they help rents.ma verify your store.")}
                              </SoftTypography>
                              
                              <Grid container spacing={3}>
                                <Grid item xs={12} sm={4}>
                                  <SoftBox p={1}>
                                    <FormField
                                      type="text"
                                      label={`${t("ICE (Legal Document)")} (${t("optional")})`}
                                      required={false}
                                      placeholder={t("Eg: 003730262000063")}
                                      name="legal_document"
                                      value={legalDocument.text}
                                      onChange={changeLegalDocumentHandler}
                                      error={legalDocument.error}
                                    />
                                    {legalDocument.error && (
                                      <SoftTypography variant="caption" color="error" fontWeight="light" sx={{ mt: 0.5, display: "block" }}>
                                        {t(legalDocument.textError)}
                                      </SoftTypography>
                                    )}
                                  </SoftBox>
                                </Grid>
                                <Grid item xs={12} sm={4}>
                                  <SoftBox p={1}>
                                    <FormField
                                      type="text"
                                      label={`${t("Patente Number")} (${t("optional")})`}
                                      required={false}
                                      placeholder={t("Eg: 12345678")}
                                      name="patente_number"
                                      value={patenteNumber.text}
                                      onChange={changePatenteNumberHandler}
                                      error={patenteNumber.error}
                                    />
                                    {patenteNumber.error && (
                                      <SoftTypography variant="caption" color="error" fontWeight="light" sx={{ mt: 0.5, display: "block" }}>
                                        {t(patenteNumber.textError)}
                                      </SoftTypography>
                                    )}
                                  </SoftBox>
                                </Grid>
                                <Grid item xs={12} sm={4}>
                                  <SoftBox p={1}>
                                    <FormField
                                      type="text"
                                      label={`${t("CIN / Passport Number")} (${t("optional")})`}
                                      required={false}
                                      placeholder={t("Eg: AB123456")}
                                      name="cin_passport"
                                      value={cinPassport.text}
                                      onChange={changeCinPassportHandler}
                                      error={cinPassport.error}
                                    />
                                    {cinPassport.error && (
                                      <SoftTypography variant="caption" color="error" fontWeight="light" sx={{ mt: 0.5, display: "block" }}>
                                        {t(cinPassport.textError)}
                                      </SoftTypography>
                                    )}
                                  </SoftBox>
                                </Grid>
                              </Grid>
                            </SoftBox>











                          <SoftBox mt={2}>
                            <SoftBox mt={2}>
                              <SoftBox mb={1} ml={0.5} lineHeight={0} display="inline-block">
                                <SoftTypography component="label" variant="caption" fontWeight="bold" textTransform="capitalize">

                                {t("Description")} <span style={{ color: "red",}}> * </span>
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
                          <SoftBox mt={2}>
                            <Address address={address} onAddressChange={handleAddressChange} />
                          </SoftBox>
                        </SoftBox>


                        <SoftBox p={3}>

                              

                              <FormField
                                    type="text"
                                    placeholder={t("Eg: Scooter and surf car rental in Tamraght, with surf racks and delivery.")}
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
                    </Grid>
                    
                  </Grid>



                 





                



                  <Grid container justifyContent="center">

                      <Grid item xs={12} lg={10}>
                          <SoftBox display="flex" justifyContent="center" mb={5}>

                            <SoftButton sx={{ py: 1.5, px: 10 }} variant="gradient" color="info" size="small" type="submit"
                            
                            disabled={isSubmitting}
                            
                            >
                              {isSubmitting ? t("Saving...") : t("Save")}
                            </SoftButton>
                          </SoftBox>

                          {/* Danger zone: deleting the store, away from everyday actions */}
                          <Card sx={{ p: 2.5, mb: 5, border: "1px solid #fecaca", boxShadow: "none" }}>
                            <SoftBox display="flex" flexWrap="wrap" alignItems="center" justifyContent="space-between" gap={2}>
                              <SoftBox minWidth={0}>
                                <SoftTypography variant="h6" fontWeight="bold" sx={{ color: "#b91c1c" }}>
                                  {t("Danger zone")}
                                </SoftTypography>
                                <SoftTypography variant="caption" color="text">
                                  {t("Deleting your store removes your store page from rents.ma. This cannot be undone.")}
                                </SoftTypography>
                              </SoftBox>
                              <SoftButton variant="outlined" color="error" size="small" onClick={clickDeleteHandler}>
                                {t("Delete store")}
                              </SoftButton>
                            </SoftBox>
                          </Card>

                      </Grid>

                  </Grid>









              </Grid>





             




          </Grid>




      </SoftBox>
    </>
  );
}

export default DetailStore;


