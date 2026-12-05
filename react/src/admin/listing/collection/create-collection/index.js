import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Icon from "@mui/material/Icon";
import SoftSelect from "components/SoftSelect";
import HttpService from "services/http.service";
import { toast } from "components/snackbar";
import { useNavigate } from "react-router-dom";

// @mui material components
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import IconButton from "@mui/material/IconButton";
import EditIcon from "@mui/icons-material/Edit";

// Material Dashboard 2 PRO React components
import SoftBox from "components/SoftBox";
import { useTranslation } from 'react-i18next';
import SoftButton from "components/SoftButton";
import SoftTypography from "components/SoftTypography";
import SoftEditor from "components/MDEditor";

// Material Dashboard 2 PRO React examples
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";

import FormField from "admin/components/FormField";

import CrudService from "services/cruds-service";


const imagePath = process.env.REACT_APP_IMAGE_PATH || '';

// Define the dynamic path for the image
const curved9 = `${imagePath}/curved-images/curved9.jpg`;

export {
  curved9
};



const CreateCollection = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  // Which listings are in the collection (nothing could set this before: collections stayed empty)
  const { data: listingsData } = useQuery({ queryKey: ["listings"], queryFn: () => CrudService.getListings() });
  const listingOptions = (listingsData?.data || []).map((l) => ({ value: String(l.id), label: l.attributes?.title || `#${l.id}` }));
  const [chosenListings, setChosenListings] = useState([]);


  
  const [name, setName] = useState({
    text: "",
    error: false,
    textError: "",
  });


  const [description, setDescription] = useState({
    value: "",
    error: false,
    textError: "",
  });


  const [picture, setPicture] = useState(null);

  const [fileError, setFileError] = useState("");



  const changeNameHandler = (e) => {
    const newValue = e.target.value;
    setName({
      ...name,
      text: newValue,
      error: newValue.trim().length < 1 || newValue.length > 255 || /https?:\/\/[^\s]+/.test(newValue),
      textError:
        newValue.trim().length < 1
          ? "The collection name is required."
          : newValue.length > 255
          ? "The Name cannot exceed 255 characters"
          : /https?:\/\/[^\s]+/.test(newValue)
          ? "The collection name cannot contain a link."
          : "",
    });
  };



  const changeDescriptionHandler = (newText) => {
    
  
    // Regular expressions for URLs and image tags
    const urlPattern = /(https?:\/\/[^\s]+)/;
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
  


  const acceptedTypes = ["image/jpeg", "image/png", "image/tiff", "image/jpg", "image/webp", "image/gif"];
  const maxFileSize = 500485760; // 6 MB


  const changePictureHandler = (e) => {
    const file = e.target.files[0];
  
    // Check if a file is selected
    if (!file) {
      setFileError("Please select an image.");
      setPicture(null); // Ensure no picture is set if no file is selected
      return;
    }
  
    // Check the file type
    if (!acceptedTypes.includes(file.type)) {
      setFileError("Only image files (JPEG, PNG, GIF, WEBP, TIFF) are allowed.");
      setPicture(null); // Do not set the file if it is not a valid image
      return;
    }
  
    // Check the file size
    if (file.size > maxFileSize) {
      setFileError("Image must be less than 6MB.");
      setPicture(null); // Do not set the file if it exceeds the size limit
      return;
    }
  
    // Clear any previous errors and set the picture
    setFileError("");
    setPicture(file);
  };


  const [isSubmitting, setIsSubmitting] = useState(false);


  const submitHandler = async (e) => {
    e.preventDefault();

    setIsSubmitting(true);
    const descNoTags = description.value.replace(/(<([^>]+)>)/gi, "").trim();
    const urlPattern = /(https?:\/\/[^\s]+)/;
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
            ? "The collection name is required."
            : name.text.length > 255
            ? "The Name cannot exceed 255 characters."
            : "The collection name cannot contain a URL.",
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
    

    if (!picture) {

      setIsSubmitting(false);
      setFileError("Please select a valid image.");
      return;
    }

    const formData = new FormData();
    formData.append("data[attributes][name]", name.text);
    formData.append("data[attributes][description]", description.value);
    if (picture) {
      formData.append("data[attributes][picture]", picture);
    }

    


    try {
      const created = await CrudService.createCollection(formData);
      const newId = created?.data?.id;
      if (newId && chosenListings.length) {
        try {
          await HttpService.put(`seller-collections/${newId}/listings`, { listing_ids: chosenListings.map((o) => Number(o.value)) });
        } catch (e) {
          toast.error(t("The collection was created, but its listings could not be saved. Add them from the collection page."));
        }
      }
      navigate("/listing/collection", {
        state: { value: true, text: "The Collection was successfully created" },
      });
    } catch (err) {
      setIsSubmitting(false);

      if (err?.errors?.[0]?.detail) {
        setName({ ...name, error: true, textError: err.errors[0].detail });
      }
      toast.error(err?.errors?.[0]?.detail || err?.message || t("The collection could not be saved."));
      console.error(err);
    }

    setIsSubmitting(false);

  };

  return (
    <>
      <SoftBox mt={3} mb={9}>
        <SoftBox mb={2}>
          <SoftTypography variant="h4" fontWeight="bold" lineHeight={1.2}>
            {t("New collection")}
          </SoftTypography>
          <SoftTypography variant="button" color="text" fontWeight="regular">
            {t("Group listings, e.g. \"Scooters with surf rack\". You can use a collection for a discount code.")}
          </SoftTypography>
        </SoftBox>



        <Grid container spacing={3}>
          <Grid item xs={12} lg={8} component="form" method="POST" onSubmit={submitHandler} encType="multipart/form-data">
            <Card>
              <SoftBox >
                <SoftBox display="flex" flexDirection="column" p={3}>
                  
                  <SoftBox>
                    <FormField
                      type="text"
                      label={t("Name")}
                      placeholder={t("e.g. Scooters with surf rack")}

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
                  <SoftBox mt={2}>
                    <SoftBox mb={1} ml={0.5} lineHeight={0} display="inline-block">
                      <SoftTypography component="label" variant="caption" fontWeight="bold" textTransform="capitalize">
                        Description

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

                  <SoftBox mt={3}>
                    <SoftBox mb={1} ml={0.5} lineHeight={0} display="inline-block">
                      <SoftTypography component="label" variant="caption" fontWeight="bold">
                        {t("Listings in this collection")} ({t("optional")})
                      </SoftTypography>
                    </SoftBox>
                    <SoftSelect
                      isMulti
                      options={listingOptions}
                      value={chosenListings}
                      onChange={(opts) => setChosenListings(opts || [])}
                      placeholder={t("Choose listings...")}
                    />
                    <SoftTypography variant="caption" color="text" display="block" mt={0.5}>
                      {t("A listing can be in one collection at a time. You can change this later.")}
                    </SoftTypography>
                  </SoftBox>

                </SoftBox>
              </SoftBox>
            </Card>

                  <SoftBox ml="auto" mt={4} mb={2} display="flex" justifyContent="flex-end">
                    <SoftBox mx={2}>
                      <SoftButton
                        variant="gradient"
                        color="dark"
                        size="small"
                        px={2}
                        mx={2}
                        onClick={() =>
                          navigate("/listing/collection", {
                            state: { value: false, text: "" },
                          })
                        }
                      >
                        {t("Back")}
                      </SoftButton>
                    </SoftBox>
                    <SoftButton variant="gradient" color="info" size="small" type="submit"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? t("Saving...") : t("Create collection")}
                    </SoftButton>
                  </SoftBox>

          </Grid>

          <Grid item xs={12} lg={4}>
            <Grid item xs={12}>
              <SoftBox mb={3}>
                <Card sx={{ overflow: "visible" }}>
                  <SoftBox p={1}>
                  <SoftTypography component="label" variant="caption" fontWeight="bold" textTransform="capitalize">
                    Image
                    <span style={{ color: "red" }}> * </span>
                       (JPEG, PNG, GIF, WEBP, TIFF. Max: 6MB)
                      
                  </SoftTypography>

                    <SoftBox
                      sx={{
                        position: "relative",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        border: "2px dashed #e7e7e7",
                        borderRadius: "8px",
                        padding: "16px",
                        textAlign: "center",
                        cursor: "pointer",
                      }}
                    >
                      <input
                        type="file"
                        accept="image/*"
                        onChange={changePictureHandler}
                        style={{
                          position: "absolute",
                          width: "100%",
                          height: "100%",
                          opacity: 0,
                          cursor: "pointer",
                        }}
                      />
                      {picture ? (
                        <SoftBox
                          component="img"
                          src={URL.createObjectURL(picture)}
                          alt="Product Image"
                          borderRadius="lg"
                          shadow="lg"
                          width="100%"
                        />
                      ) : (
                        // No stock picture (it looked like an image was already chosen)
                        <SoftBox py={5} display="flex" flexDirection="column" alignItems="center" gap={1} color="text">
                          <Icon sx={{ fontSize: "40px !important", color: "#8392ab" }}>add_photo_alternate</Icon>
                          <SoftTypography variant="button" fontWeight="medium">
                            {t("Click to add a cover image")}
                          </SoftTypography>
                        </SoftBox>
                      )}
                      <IconButton
                        color="primary"
                        component="span"
                        sx={{
                          position: "absolute",
                          top: 8,
                          right: 8,
                        }}
                      >
                        <EditIcon />
                      </IconButton>

                      {fileError && (
                        <SoftTypography variant="caption" color="error" fontWeight="light">
                          {t(fileError)}
                        </SoftTypography>
                      )}
                      
                    </SoftBox>
                  </SoftBox>
                </Card>
              </SoftBox>
            </Grid>
          </Grid>
        </Grid>
      </SoftBox>
    </>
  );
};

export default CreateCollection;
