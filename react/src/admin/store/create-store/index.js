import { useState, useEffect, useRef, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from 'react-i18next';

// @mui material components
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import SoftButton from "components/SoftButton";
import SoftEditor from "components/MDEditor";
import SoftTypography from "components/SoftTypography";
import SoftSelect from "components/SoftSelect";

// Custom components
import Header from "admin/store/create-store/components/Header";
import FormField from "admin/components/FormField";
import Address from "components/Address";

// Services
import CrudService from "services/cruds-service";
import showFirstError from "utils/show-first-error";
import { toast } from "components/snackbar";
import { AuthContext } from "context";

const imagePath = process.env.REACT_APP_IMAGE_PATH || '';

// Category SVG Assets Export
export const SurfsIcon = `${imagePath}/categories/Surfs.svg`;
export const ToursIcon = `${imagePath}/categories/Tours.svg`;
export const ApartmentsIcon = `${imagePath}/categories/Apartments.svg`;
export const RiadsIcon = `${imagePath}/categories/Riads.svg`;
export const VillasIcon = `${imagePath}/categories/Villas.svg`;
export const ActivitiesIcon = `${imagePath}/categories/Activities.svg`;
export const ServicesIcon = `${imagePath}/categories/Services.svg`;
export const BoatsIcon = `${imagePath}/categories/Boats.svg`;
export const CaravansIcon = `${imagePath}/categories/Caravans.svg`;
export const CarsIcon = `${imagePath}/categories/Cars.svg`;
export const MotosIcon = `${imagePath}/categories/Motos.svg`;
export const ScootersIcon = `${imagePath}/categories/Scooters.svg`;
export const TaxiaeroportsIcon = `${imagePath}/categories/Taxiaeroports.svg`;
export const TransportationsIcon = `${imagePath}/categories/Transportations.svg`;
export const VelosIcon = `${imagePath}/categories/Velos.svg`;

const URL_PATTERN = /(https?:\/\/[^\s]+)/i;
const IMG_PATTERN = /<img\b[^>]*>/i;

// Short summary for Google from the description, when the company leaves the field empty
const summaryFrom = (html) =>
  String(html || "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim().slice(0, 155);

function CreateStore() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isMounted = useRef(true);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const [backgroundImage, setBackgroundImage] = useState(null);

  // Single Consolidated State for all form attributes
  const [formValues, setFormValues] = useState({
    name: "",
    seo: "",
    phone: "", // filled from the account below (it was pre-filled with rents.ma's own number)
    email: "",
    category: "",
    description: "",
    patente_number: "",
    cin_passport: "",
    legal_document: "",
  });

  // The phone starts with the account's own number, when it has one.
  const authUser = useContext(AuthContext)?.user?.attributes;
  useEffect(() => {
    const own = String(authUser?.phone_number || authUser?.phone || "").trim();
    if (own) setFormValues((prev) => (prev.phone ? prev : { ...prev, phone: own }));
  }, [authUser?.phone_number, authUser?.phone]);

  const [address, setAddress] = useState({
    address: { value: "", error: false, textError: "" },
    city: { value: "", error: false, textError: "" },
    country: { value: "Morocco", error: false, textError: "" },
    zip: { value: "", error: false, textError: "" },
  });

  const [errors, setErrors] = useState({
    name: "",
    seo: "",
    phone: "",
    email: "",
    category: "",
    description: "",
    patente_number: "",
    cin_passport: "",
    legal_document: "", 
  });

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  // Standard Field Validation Helper
  const validateField = (fieldName, value) => {
    const textValue = String(value || "").trim();

    if (textValue.length === 0) {
      return t(`The ${fieldName} is required.`);
    }

    if (URL_PATTERN.test(textValue)) {
      return t(`The ${fieldName} cannot contain a URL.`);
    }

    if (fieldName === "Store Name" && textValue.length > 255) {
      return t("The Name cannot exceed 255 characters.");
    }

    if (fieldName === "Seo" && textValue.length > 255) {
      return t("The Seo cannot exceed 255 characters.");
    }

    // International Phone Validation (allows country code +, spaces, hyphens, and 8-15 digits)
    if (fieldName === "Phone") {
      const phoneRegex = /^\+?[0-9\s\-().]+$/;
      const digitsOnly = textValue.replace(/\D/g, "");

      if (!phoneRegex.test(textValue)) {
        return t("Invalid phone number. Include country code (e.g. +212 6 12 34 56 78).");
      }
      if (digitsOnly.length < 8 || digitsOnly.length > 15) {
        return t("The Phone must be between 8 and 15 digits.");
      }
    }

    if (fieldName === "Email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(textValue)) {
      return t("The Email format is invalid.");
    }

    if (["Patente Number", "CIN/Passport", "ICE / Legal Document"].includes(fieldName) && textValue.length > 255) {
      return t(`The ${fieldName} cannot exceed 255 characters.`);
    }

    return "";
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));

    const readableLabels = {
      name: "Store Name",
      seo: "Seo",
      phone: "Phone",
      email: "Email",
      patente_number: "Patente Number",
      cin_passport: "CIN/Passport",
      legal_document: "ICE / Legal Document",
    };

    const label = readableLabels[name] || name;
    setErrors((prev) => ({ ...prev, [name]: validateField(label, value) }));
  };

  const handleCategoryChange = (selectedOption) => {
    const val = selectedOption ? selectedOption.value : "";
    setFormValues((prev) => ({ ...prev, category: val }));
    setErrors((prev) => ({
      ...prev,
      category: val ? "" : t("A category must be selected."),
    }));
  };

  const handleDescriptionChange = (newText) => {
    setFormValues((prev) => ({ ...prev, description: newText }));

    let errText = "";
    const cleanText = newText.replace(/(<([^>]+)>)/gi, "").trim();

    if (cleanText.length === 0) {
      errText = t("The Description must contain text content.");
    } else if (newText.length > 2055) {
      errText = t("The Description cannot exceed 2055 characters.");
    } else if (URL_PATTERN.test(newText)) {
      errText = t("The Description cannot contain URLs.");
    } else if (IMG_PATTERN.test(newText)) {
      errText = t("The Description cannot contain images.");
    }

    setErrors((prev) => ({ ...prev, description: errText }));
  };

  const handleAddressChange = (e, nameOverride, valueOverride) => {
    const fieldName = nameOverride || e.target.name;
    const fieldValue = valueOverride || e.target.value;

    const isEmpty = fieldValue.trim().length === 0;
    const isTooLong = fieldValue.length > 255;
    const containsUrl = URL_PATTERN.test(fieldValue);

    setAddress((prevAddress) => ({
      ...prevAddress,
      [fieldName]: {
        value: fieldValue,
        error: isEmpty || isTooLong || containsUrl,
        textError: isEmpty
          ? t(`${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} is required.`)
          : isTooLong
          ? t(`${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} cannot exceed 255 characters.`)
          : containsUrl
          ? t(`${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} cannot contain a URL.`)
          : "",
      },
    }));
  };

  const handleProfileImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setProfileImage(e.target.files[0]);
    }
  };

  const handleBackgroundImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setBackgroundImage(e.target.files[0]);
    }
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    setIsSubmitting(true);

    const formErrors = {
      name: validateField("Store Name", formValues.name),
      // optional ("Meta Description" was required, a word most companies do not know)
      seo: String(formValues.seo || "").trim() ? validateField("Seo", formValues.seo) : "",
      category: formValues.category ? "" : t("A category must be selected."),
      phone: validateField("Phone", formValues.phone),
      email: validateField("Email", formValues.email),
      patente_number: validateField("Patente Number", formValues.patente_number),
      cin_passport: validateField("CIN/Passport", formValues.cin_passport),
      legal_document: validateField("ICE / Legal Document", formValues.legal_document),
      description: "",
    };

    // Description validation
    const descNoTags = formValues.description.replace(/(<([^>]+)>)/gi, "").trim();
    if (descNoTags.length < 1) {
      formErrors.description = t("The Description must contain text content.");
    } else if (URL_PATTERN.test(formValues.description)) {
      formErrors.description = t("The Description cannot contain URLs.");
    } else if (IMG_PATTERN.test(formValues.description)) {
      formErrors.description = t("The Description cannot contain images.");
    }

    setErrors(formErrors);

    // Validate addresses state inputs
    const addressFields = ["address"]; // zip is optional (the form says so; it used to be pre-filled)
    let isAddressInvalid = false;
    const updatedAddress = { ...address };

    addressFields.forEach((field) => {
      const fieldVal = address[field].value.trim();
      const isEmpty = fieldVal.length < 1;
      const isTooLong = fieldVal.length > 255;
      const containsUrl = URL_PATTERN.test(fieldVal);

      if (isEmpty || isTooLong || containsUrl) {
        isAddressInvalid = true;
        updatedAddress[field] = {
          ...address[field],
          error: true,
          textError: isEmpty
            ? t(`${field.charAt(0).toUpperCase() + field.slice(1)} is required.`)
            : isTooLong
            ? t(`${field.charAt(0).toUpperCase() + field.slice(1)} cannot exceed 255 characters.`)
            : t(`${field.charAt(0).toUpperCase() + field.slice(1)} cannot contain URLs.`),
        };
      }
    });

    if (!address.city.value) {
      isAddressInvalid = true;
      updatedAddress.city = { ...address.city, error: true, textError: t("Please choose a city.") };
    }

    if (isAddressInvalid) {
      setAddress(updatedAddress);
      setIsSubmitting(false);
      showFirstError(form);
      return;
    }

    const hasFormErrors = Object.values(formErrors).some((err) => err !== "");
    if (hasFormErrors) {
      setIsSubmitting(false);
      showFirstError(form);
      return;
    }

    // Strip spaces/dashes, keep leading '+' and digits
    const cleanPhone = formValues.phone.replace(/[^\+0-9]/g, "");

    const formData = new FormData();
    formData.append("data[attributes][name]", formValues.name);
    formData.append("data[attributes][category]", formValues.category);
    formData.append("data[attributes][seo]", String(formValues.seo || "").trim() || summaryFrom(formValues.description));
    formData.append("data[attributes][phone]", cleanPhone);
    formData.append("data[attributes][email]", formValues.email);
    formData.append("data[attributes][description]", formValues.description);
    formData.append("data[attributes][address]", address.address.value);
    formData.append("data[attributes][city]", address.city.value);
    formData.append("data[attributes][country]", address.country.value);
    formData.append("data[attributes][zip]", address.zip.value);

    // Moroccan Legal Fields
    formData.append("data[attributes][patente_number]", formValues.patente_number);
    formData.append("data[attributes][cin_passport]", formValues.cin_passport);
    formData.append("data[attributes][legal_document]", formValues.legal_document);

    if (profileImage) {
      formData.append("data[attributes][profil_picture]", profileImage);
    }
    if (backgroundImage) {
      formData.append("data[attributes][picture]", backgroundImage);
    }

    try {
      await CrudService.createOnlinestore(formData);
      if (isMounted.current) {
        navigate("/listing/all", {
          state: { value: true, text: t("The Store was successfully created") },
        });
      }
    } catch (err) {
      if (isMounted.current) {
        setIsSubmitting(false);
        const errcode = err.errors?.[0]?.status;
        const errorMessage = err.errors?.[0]?.detail;

        if (errcode === "409") {
          setErrors((prev) => ({ ...prev, name: errorMessage || t("Store name already exists.") }));
          showFirstError(form);
        } else {
          // Was only written to the console: the button came back and nothing else happened.
          console.error("Store creation failed:", err);
          toast.error(errorMessage ? t(errorMessage) : err?.message ? t(err.message) : t("Your store could not be saved. Please try again."));
        }
      }
    }
  };

  const selectOptions = [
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
  ];

  return (
    <SoftBox mt={1} mb={8} component="form" method="POST" onSubmit={submitHandler}>
      <Grid container justifyContent="center">
        <Grid item xs={12} lg={12}>
          <Header 
            profileImage={profileImage} 
            backgroundImage={backgroundImage}
            onProfileImageChange={handleProfileImageChange}
            onBackgroundImageChange={handleBackgroundImageChange}
          />
          <Card sx={{ overflow: "visible", mt: 2, mb: 5 }}>
            <SoftBox p={3}>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <SoftBox p={1}>
                    <FormField
                      type="text"
                      label={t("Store Name")}
                      placeholder={t("Eg: Brand name")}
                      name="name"
                      value={formValues.name}
                      onChange={handleInputChange}
                      error={!!errors.name}
                    />
                    {errors.name && (
                      <SoftTypography variant="caption" color="error" fontWeight="light" sx={{ mt: 0.5, display: "block" }}>
                        {errors.name}
                      </SoftTypography>
                    )}
                  </SoftBox>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <SoftBox p={1}>
                    <SoftBox mb={1} ml={0.5} lineHeight={0} display="inline-block">
                      <SoftTypography component="label" variant="caption" fontWeight="bold" textTransform="capitalize">
                        {t("Category")} <span style={{ color: "red" }}> * </span>
                      </SoftTypography>
                    </SoftBox>
                    <SoftSelect
                      placeholder={t("Select Category")}
                      options={selectOptions}
                      onChange={handleCategoryChange}
                      error={!!errors.category}
                    />
                    {errors.category && (
                      <SoftTypography variant="caption" color="error" fontWeight="light" sx={{ mt: 0.5, display: "block" }}>
                        {errors.category}
                      </SoftTypography>
                    )}
                  </SoftBox>
                </Grid>
              </Grid>

              <SoftBox mt={3}>
                <Grid container spacing={3}>
                  <Grid item xs={12} sm={6}>
                    <SoftBox p={1}>
                      <FormField
                        type="tel"
                        label={t("Phone")}
                        placeholder={t("Eg: +212673044836")}
                        name="phone"
                        value={formValues.phone}
                        onChange={handleInputChange}
                        error={!!errors.phone}
                      />
                      {errors.phone && (
                        <SoftTypography variant="caption" color="error" fontWeight="light" sx={{ mt: 0.5, display: "block" }}>
                          {errors.phone}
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
                        placeholder={t("Eg: example@gmail.com")}
                        value={formValues.email}
                        onChange={handleInputChange}
                        error={!!errors.email}
                      />
                      {errors.email ? (
                        <SoftTypography variant="caption" color="error" fontWeight="light" sx={{ mt: 0.5, display: "block" }}>
                          {errors.email}
                        </SoftTypography>
                      ) : (
                        <SoftTypography variant="caption" color="text" sx={{ mt: 0.5, display: "block", lineHeight: 1.4 }}>
                          {t("Travellers' replies to their booking emails come to this address.")}
                        </SoftTypography>
                      )}
                    </SoftBox>
                  </Grid>
                </Grid>
              </SoftBox>

              {/* Legal & Verification Details Section */}
              <SoftBox mt={3}>
                <Grid container spacing={3}>
                  <Grid item xs={12} sm={4}>
                    <SoftBox p={1}>
                      <FormField
                        type="text"
                        label={t("ICE (Legal Document)")}
                        placeholder={t("Eg: 003730262000063")}
                        name="legal_document"
                        value={formValues.legal_document}
                        onChange={handleInputChange}
                        error={!!errors.legal_document}
                      />
                      {errors.legal_document && (
                        <SoftTypography variant="caption" color="error" fontWeight="light" sx={{ mt: 0.5, display: "block" }}>
                          {errors.legal_document}
                        </SoftTypography>
                      )}
                    </SoftBox>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <SoftBox p={1}>
                      <FormField
                        type="text"
                        label={t("Patente Number")}
                        placeholder={t("Eg: 12345678")}
                        name="patente_number"
                        value={formValues.patente_number}
                        onChange={handleInputChange}
                        error={!!errors.patente_number}
                      />
                      {errors.patente_number && (
                        <SoftTypography variant="caption" color="error" fontWeight="light" sx={{ mt: 0.5, display: "block" }}>
                          {errors.patente_number}
                        </SoftTypography>
                      )}
                    </SoftBox>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <SoftBox p={1}>
                      <FormField
                        type="text"
                        label={t("CIN / Passport Number")}
                        placeholder={t("Eg: AB123456")}
                        name="cin_passport"
                        value={formValues.cin_passport}
                        onChange={handleInputChange}
                        error={!!errors.cin_passport}
                      />
                      {errors.cin_passport && (
                        <SoftTypography variant="caption" color="error" fontWeight="light" sx={{ mt: 0.5, display: "block" }}>
                          {errors.cin_passport}
                        </SoftTypography>
                      )}
                    </SoftBox>
                  </Grid>
                </Grid>
              </SoftBox>

              <SoftBox mt={2}>
                <SoftBox mb={1} ml={0.5} lineHeight={0} display="inline-block">
                  <SoftTypography component="label" variant="caption" fontWeight="bold" textTransform="capitalize">
                    {t("Description")} <span style={{ color: "red" }}> * </span>
                  </SoftTypography>
                </SoftBox>
                <SoftEditor value={formValues.description} onChange={handleDescriptionChange} />
                {errors.description && (
                  <SoftTypography variant="caption" color="error" fontWeight="light" sx={{ mt: 0.5, display: "block" }}>
                    {errors.description}
                  </SoftTypography>
                )}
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
                value={formValues.seo}
                onChange={handleInputChange}
                error={!!errors.seo}
              />
              {errors.seo && (
                <SoftTypography variant="caption" color="error" fontWeight="light" sx={{ mt: 0.5, display: "block" }}>
                  {errors.seo}
                </SoftTypography>
              )}
            </SoftBox>

          </Card>
        </Grid>
      </Grid>

      <Grid container justifyContent="center">
        <Grid item xs={12} lg={12}>
          <SoftBox display="flex" justifyContent="center" mb={5}>
            <SoftButton 
              sx={{ py: 1.5, px: 10 }} 
              variant="gradient" 
              color="info" 
              size="small" 
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? t("Saving...") : t("Save")}
            </SoftButton>
          </SoftBox>
        </Grid>
      </Grid>
    </SoftBox>
  );
}

export default CreateStore;