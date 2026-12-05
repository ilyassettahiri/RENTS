import { useState, useEffect } from "react";
import showFirstError from "utils/show-first-error";
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import SoftSelect from "components/SoftSelect";
import SoftBox from "components/SoftBox";
import { useTranslation } from 'react-i18next';
import SoftButton from "components/SoftButton";
import SoftTypography from "components/SoftTypography";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import FormField from "admin/components/FormField";
import { useNavigate } from "react-router-dom";
import CrudService from "services/cruds-service";
import { toast } from "components/snackbar";

const CreateDiscount = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [collectionsData, setCollectionsData] = useState([]);
  const [listingsData, setListingsData] = useState([]);



 

  const [purchaseAmount, setPurchaseAmount] = useState({
    value: "",
    error: false,
    textError: "",
  });




  


  const [code, setCode] = useState({
    text: "",
    error: false,
    textError: "",
  });

  const [discountValue, setDiscountValue] = useState({
    text: "",
    error: false,
    textError: "",
  });

 

  const [appliesTo, setAppliesTo] = useState({
    value: "",
    error: false,
    textError: "",
  });


  const [purchaseRequirement, setPurchaseRequirement] = useState({
    value: "nominimum", // most codes have no minimum: pre-selected
    error: false,
    textError: "",
  });


  const [selectedCollections, setSelectedCollections] = useState({
    value: [], 
    error: false,
    textError: "",
  });


  const [selectedListings, setSelectedListings] = useState({
    value: [], 
    error: false,
    textError: "",
  });



  const collectionOptions = collectionsData.map((collection) => ({
    value: collection.id,
    label: collection.attributes.name,
    icon: collection.attributes.picture ? `${process.env.REACT_APP_IMAGE_BASE_URL}${collection.attributes.picture}` : null,
  }));
  
  const listingOptions = listingsData.map((listing) => ({
    value: listing.id,
    label: listing.attributes.title,
    icon: listing.attributes.picture ? `${process.env.REACT_APP_IMAGE_BASE_URL}${listing.attributes.picture}` : null,
  }));
  


  useEffect(() => {
    (async () => {
      try {
        const response = await CrudService.getDiscountData();
        setCollectionsData(response.data.collections);
        setListingsData(response.data.listings);
      } catch (error) {
        console.error("Error fetching discount data:", error);
      }
    })();
  }, []);




  const changeSelectedCollectionsHandler = (selectedOptions) => {

    

    if (selectedOptions.length === 0) {
      setSelectedCollections({
        value: [],
        error: true,
        textError: "A Collection must be selected",
      });
    } else {
      setSelectedCollections({
        value: selectedOptions.map(option => option.value),
        error: false,
        textError: "",
      });
    }
  };
  
  const changeSelectedListingsHandler = (selectedOptions) => {

    

    if (selectedOptions.length === 0) {
      setSelectedListings({
        value: [],
        error: true,
        textError: "A Listing must be selected",
      });
    } else {
      setSelectedListings({
        value: selectedOptions.map(option => option.value),
        error: false,
        textError: "",
      });
    }
  };
  

  

  const changeCodeHandler = (e) => {
    // Codes are typed in capitals without spaces (what customers will type at checkout)
    const newValue = e.target.value.toUpperCase().replace(/\s+/g, "");
    setCode({
      ...code,
      text: newValue,
      error: newValue.trim().length < 1 || newValue.length > 255 || /https?:\/\/[^\s]+/.test(newValue),
      textError:
        newValue.trim().length < 1
          ? "The Code is required."
          : newValue.length > 255
          ? "The Code cannot exceed 255 characters"
          : /https?:\/\/[^\s]+/.test(newValue)
          ? "The Code cannot contain a URL"
          : "",
    });
  };


  const changeDiscountValueHandler = (e) => {
    const newValue = e.target.value;
    const isValidPercentage = /^[1-9][0-9]?$|^100$/.test(newValue); // Matches 1-99 only
  
    setDiscountValue({
      ...discountValue,
      text: newValue,
      error: newValue.trim().length < 1 || !isValidPercentage,
      textError:
        newValue.trim().length < 1
          ? "The Discount Value is required."
          : !isValidPercentage
          ? "The Discount Value must be a percentage between 1 and 99."
          : "",
    });
  };
  



  const changeAppliesToHandler = (selectedOption) => {
    setAppliesTo({
      value: selectedOption.value,
      error: selectedOption.value.trim().length === 0, // Set error if value is empty
      textError: selectedOption.value.trim().length === 0 ? "Applies to must be selected" : "",
    });
  };




  const changePurchaseRequirementHandler = (selectedOption) => {
    setPurchaseRequirement({
      value: selectedOption.value,
      error: selectedOption.value.trim().length === 0, // Set error if value is empty
      textError: selectedOption.value.trim().length === 0 ? "Minimum purchase requirements must be selected" : "",
    });
  };


  const changePurchaseAmountHandler = (e) => {
    const newValue = e.target.value;

    setPurchaseAmount({
      value: newValue,
      error: newValue.trim().length < 1 || isNaN(newValue) || newValue.length > 255,
      textError:
        newValue.trim().length < 1
          ? "The Purchase Amount is required."
          : isNaN(newValue)
          ? "The Purchase Amount must be a number."
          : newValue.length > 255
          ? "The Purchase Amount cannot exceed 255 characters."
          : "",
    });
  };
  


  const [isSubmitting, setIsSubmitting] = useState(false);


  const submitHandler = async (e) => {
    e.preventDefault();
    // Bring the first error into view (Save is far below the fields on a phone).
    const form = e.currentTarget;

    setIsSubmitting(true);


    if (appliesTo.value.trim().length < 1) {

          setIsSubmitting(false);


          setAppliesTo((prevCategory) => ({
              ...prevCategory,
              error: true,
              textError: "Applies to must be selected",
            }));
            showFirstError(form);
            return;
    }

    if (purchaseRequirement.value.trim().length < 1) {

          setIsSubmitting(false);

          setPurchaseRequirement((prevCategory) => ({
              ...prevCategory,
              error: true,
              textError: "Minimum purchase requirements must be selected",
            }));
            showFirstError(form);
            return;
    }


    // Validate code
    if (code.text.trim().length < 1) {
      setIsSubmitting(false);
      setCode({
        ...code,
        error: true,
        textError: "The Code is required.",
      });
      showFirstError(form);
      return;
    } else if (code.text.length > 255) {
      setIsSubmitting(false);
      setCode({
        ...code,
        error: true,
        textError: "The Code cannot exceed 255 characters.",
      });
      showFirstError(form);
      return;
    } else if (/https?:\/\/[^\s]+/.test(code.text)) {
      setIsSubmitting(false);
      setCode({
        ...code,
        error: true,
        textError: "The Code cannot contain a URL.",
      });
      showFirstError(form);
      return;
    } else {
      setCode({ ...code, error: false, textError: "" });
    }

    // Validate discountValue
    const isValidPercentage = /^[1-9][0-9]?$|^100$/.test(discountValue.text);
    if (discountValue.text.trim().length < 1) {
      setIsSubmitting(false);
      setDiscountValue({
        ...discountValue,
        error: true,
        textError: "The Discount Value is required.",
      });
      showFirstError(form);
      return;
    } else if (!isValidPercentage) {
      setIsSubmitting(false);
      setDiscountValue({
        ...discountValue,
        error: true,
        textError: "The Discount Value must be a percentage between 1 and 99.",
      });
      showFirstError(form);
      return;
    } else {
      setDiscountValue({ ...discountValue, error: false, textError: "" });
    }



    if (appliesTo.value === "collection") {
        if (selectedCollections.value.length < 1) {
          setIsSubmitting(false);
          setSelectedCollections((prevCategory) => ({
            ...prevCategory,
            error: true,
            textError: "A Collection must be selected",
          }));
          showFirstError(form);
          return;
        }

    } else {

          if (selectedListings.value.length < 1) {
            setIsSubmitting(false);
            setSelectedListings((prevCategory) => ({
              ...prevCategory,
              error: true,
              textError: "A Listing must be selected",
            }));
            showFirstError(form);
            return;
          }

    }


    if (purchaseRequirement.value === "purchaseamount") {
              // Validate purchaseAmount
          if (purchaseAmount.value.trim().length < 1) {
            setIsSubmitting(false);
            setPurchaseAmount({
              ...purchaseAmount,
              error: true,
              textError: "The Purchase Amount is required.",
            });
            showFirstError(form);
            return;
          } else if (isNaN(purchaseAmount.value)) {
            setIsSubmitting(false);
            setPurchaseAmount({
              ...purchaseAmount,
              error: true,
              textError: "The Purchase Amount must be a number.",
            });
            showFirstError(form);
            return;
          } else if (purchaseAmount.value.length > 255) {
            setIsSubmitting(false);
            setPurchaseAmount({
              ...purchaseAmount,
              error: true,
              textError: "The Purchase Amount cannot exceed 255 characters.",
            });
            showFirstError(form);
            return;
          } else {
            setPurchaseAmount({ ...purchaseAmount, error: false, textError: "" });
          }

    }



    const discountPayload = {
      data: {
        type: "discounts",
        attributes: {
          code: code.text,
          discountvalue: discountValue.text,
          applies_to: appliesTo.value,
          requirements: purchaseRequirement.value,


          collections_id: appliesTo.value === "collection" ? selectedCollections.value : [],
          listings_id: appliesTo.value === "product" ? selectedListings.value : [],
    

          purchaseamount: purchaseRequirement.value === "purchaseamount" ? purchaseAmount.value : null,
        },
      },
    };




    try {
      await CrudService.createDiscount(discountPayload);
      navigate("/listing/discount", {
        state: { value: true, text: "The Discount was successfully created" },
      });
    } catch (err) {

      setIsSubmitting(false);

      // The HTTP helper throws the response body ({ message, errors }): errors were never shown
      const detail = err?.errors?.[0]?.detail || (err?.errors?.code ? [].concat(err.errors.code)[0] : "") || err?.message;
      if (detail) setCode({ ...code, error: true, textError: detail });
      toast.error(detail ? t(detail) : t("The discount code could not be saved."));
      console.error(err);
    }


    setIsSubmitting(false);

  };


  

  return (
    <>
      <SoftBox mt={3} mb={10} component="form" method="POST" onSubmit={submitHandler}>
        {/* Title (the form had none) */}
        <SoftBox mb={1}>
          <SoftTypography variant="h4" fontWeight="bold" lineHeight={1.2}>
            {t("New discount code")}
          </SoftTypography>
          <SoftTypography variant="button" color="text" fontWeight="regular">
            {t("Customers type the code when booking on rents.ma and get the discount on the listings you choose.")}
          </SoftTypography>
        </SoftBox>
        <Grid container justifyContent="center">
          <Grid item xs={12} lg={12}>
            <Card sx={{ overflow: "visible", mt: 2, mb: 5 }}>
              <SoftBox p={3}>
                
                <SoftBox >
                  <Grid container spacing={3}>
                    <Grid item xs={12} sm={6}>
                      <SoftBox>
                        <FormField placeholder ={t("SUMMER10")}
                          type="text"
                          label={t("Code")}
                          name="code"
                          value={code.text}
                          onChange={changeCodeHandler}
                          error={code.error}
                        />
                        <SoftTypography variant="caption" color={code.error ? "error" : "text"} display="block" mt={0.5}>
                          {code.error ? t(code.textError) : t("Letters and numbers, e.g. SUMMER10 or WELCOME15.")}
                        </SoftTypography>
                      </SoftBox>
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <SoftBox>
                        <FormField placeholder ="10"
                          type="text"
                          inputMode="numeric"
                          label={t("Discount (%)")}
                          name="discountvalue"
                          value={discountValue.text}
                          onChange={changeDiscountValueHandler}
                          error={discountValue.error}
                        />
                        <SoftTypography variant="caption" color={discountValue.error ? "error" : "text"} display="block" mt={0.5}>
                          {discountValue.error ? t(discountValue.textError) : t("A percentage from 1 to 99. 10 = 10% off.")}
                        </SoftTypography>
                      </SoftBox>
                    </Grid>
                  </Grid>
                </SoftBox>

                <SoftBox mt={4}>
                  <Grid container spacing={3}>
                    <Grid item xs={12}>
                      <SoftBox mb={3}>
                        <SoftBox mb={1} ml={0.5} lineHeight={0} display="inline-block">
                          <SoftTypography
                            component="label"
                            variant="caption"
                            fontWeight="bold"
                            textTransform="capitalize"
                          >
                            {t("Works on")} <span style={{ color: "red",}}> * </span>

                          </SoftTypography>
                        </SoftBox>
                        <SoftSelect
                          options={[
                            { value: "product", label: t("Specific listings") },
                            { value: "collection", label: t("All listings in a collection") },
                          ]}
                          

                          onChange={changeAppliesToHandler}

                          error={appliesTo.error}
                        />


                          {appliesTo.error && (
                            <SoftTypography variant="caption" color="error" fontWeight="light">
                              {t(appliesTo.textError)}
                            </SoftTypography>
                          )}


                      </SoftBox>
                    </Grid>
                  </Grid>
                </SoftBox>

                {appliesTo.value === "collection" && (
                  <SoftBox mt={4}>
                    <Grid container spacing={3}>
                      <Grid item xs={12}>
                        <SoftBox mb={1} ml={0.5} lineHeight={0} display="inline-block">
                          <SoftTypography component="label" variant="caption" fontWeight="bold">
                            {t("Choose the collections")} 
                            <span style={{ color: "red",}}> * </span>

                          </SoftTypography>
                        </SoftBox>
                        <SoftSelect
                          options={collectionOptions}
                          isMulti

                          onChange={changeSelectedCollectionsHandler}

                          

                          error={selectedCollections.error}

                        />

                          {selectedCollections.error && (
                            <SoftTypography variant="caption" color="error" fontWeight="light">
                              {t(selectedCollections.textError)}
                            </SoftTypography>
                          )}

                      </Grid>
                    </Grid>
                  </SoftBox>
                )}

                {appliesTo.value === "product" && (
                  <SoftBox mt={4}>
                    <Grid container spacing={3}>
                      <Grid item xs={12}>
                        <SoftBox mb={1} ml={0.5} lineHeight={0} display="inline-block">
                          <SoftTypography component="label" variant="caption" fontWeight="bold">
                            {t("Choose the listings")}
                            <span style={{ color: "red",}}> * </span>

                          </SoftTypography>
                        </SoftBox>
                        <SoftSelect
                          options={listingOptions}
                          isMulti

                          onChange={changeSelectedListingsHandler}

                          error={selectedListings.error}

                        />

                          {selectedListings.error && (
                            <SoftTypography variant="caption" color="error" fontWeight="light">
                              {t(selectedListings.textError)}
                            </SoftTypography>
                          )}


                      </Grid>
                    </Grid>
                  </SoftBox>
                )}
              </SoftBox>
            </Card>

            <Card sx={{ overflow: "visible", mt: 2, mb: 5 }}>
              <SoftBox p={3}>
                <SoftBox mb={1} ml={0.5} lineHeight={0} display="inline-block">
                  <SoftTypography
                    component="label"
                    variant="caption"
                    fontWeight="bold"
                    textTransform="capitalize"
                  >
                    {t("Minimum booking amount")}

                  </SoftTypography>
                </SoftBox>
                <SoftSelect
                  options={[
                    { value: "nominimum", label: t("No minimum") },
                    { value: "purchaseamount", label: t("Only from a minimum amount") },
                  ]}
                  value={
                    purchaseRequirement.value === "purchaseamount"
                      ? { value: "purchaseamount", label: t("Only from a minimum amount") }
                      : { value: "nominimum", label: t("No minimum") }
                  }
                  onChange={changePurchaseRequirementHandler}

                  

                  error={purchaseRequirement.error}

                />


                          {purchaseRequirement.error && (
                            <SoftTypography variant="caption" color="error" fontWeight="light">
                              {t(purchaseRequirement.textError)}
                            </SoftTypography>
                          )}
              </SoftBox>

              {purchaseRequirement.value === "purchaseamount" && (
                <SoftBox p={3}>
                  <FormField
                    type="text"
                    placeholder="500"
                    label={t("Minimum booking amount (MAD)")}
                    name="purchaseamount"
                    value={purchaseAmount.value}
                    onChange={changePurchaseAmountHandler}
                    error={purchaseAmount.error}
                  />

                        {purchaseAmount.error && (
                          <SoftTypography variant="caption" color="error" fontWeight="light">
                            {t(purchaseAmount.textError)}
                          </SoftTypography>
                        )}
                </SoftBox>
              )}
            </Card>

            {/* What the code will do, in one sentence */}
            {code.text && /^[1-9][0-9]?$/.test(discountValue.text) && (
              <SoftBox p={1.5} mb={1} borderRadius="md" sx={{ bgcolor: "#f0f9ff", border: "1px solid #bae6fd" }}>
                <SoftTypography variant="button" fontWeight="medium" sx={{ color: "#075985" }}>
                  {t("Customers who enter {{code}} get {{pct}}% off", { code: code.text, pct: discountValue.text })}
                  {appliesTo.value === "product" && selectedListings.value.length > 0
                    ? ` ${t("on {{count}} listing(s)", { count: selectedListings.value.length })}`
                    : appliesTo.value === "collection" && selectedCollections.value.length > 0
                    ? ` ${t("on the listings of {{count}} collection(s)", { count: selectedCollections.value.length })}`
                    : ""}
                  {purchaseRequirement.value === "purchaseamount" && Number(purchaseAmount.value) > 0
                    ? ` ${t("for bookings of {{amount}} MAD or more", { amount: purchaseAmount.value })}`
                    : ""}
                  .
                </SoftTypography>
              </SoftBox>
            )}

            <SoftBox ml="auto" mt={4} mb={2} display="flex" justifyContent="flex-end">
              <SoftBox mx={2}>
                <SoftButton
                  variant="gradient"
                  color="dark"
                  size="small"
                  px={2}
                  mx={2}
                  onClick={() =>
                    navigate("/listing/discount", {
                      state: { value: false, text: "" },
                    })
                  }
                >
                  {t("Back")}
                </SoftButton>
              </SoftBox>
              <SoftButton variant="gradient" color="info" size="small" type="submit" onClick={submitHandler}
              disabled={isSubmitting}
              
              >
                {isSubmitting ? t("Saving...") : t("Save")}
              </SoftButton>
            </SoftBox>
          </Grid>
        </Grid>
      </SoftBox>
    </>
  );
};

export default CreateDiscount;
