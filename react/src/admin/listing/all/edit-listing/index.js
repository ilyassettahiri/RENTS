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




import Billiards from 'admin/listing/all/create-listing/components/ListingDetail/Billiards';
import Boxings from 'admin/listing/all/create-listing/components/ListingDetail/Boxings';
import Divings from 'admin/listing/all/create-listing/components/ListingDetail/Divings';
import Footballs from 'admin/listing/all/create-listing/components/ListingDetail/Footballs';
import Golfs from 'admin/listing/all/create-listing/components/ListingDetail/Golfs';
import Huntings from 'admin/listing/all/create-listing/components/ListingDetail/Huntings';
import Musculations from 'admin/listing/all/create-listing/components/ListingDetail/Musculations';
import Surfs from 'admin/listing/all/create-listing/components/ListingDetail/Surfs';
import Tennis from 'admin/listing/all/create-listing/components/ListingDetail/Tennis';

import Audios from 'admin/listing/all/create-listing/components/ListingDetail/Audios';
import Cameras from 'admin/listing/all/create-listing/components/ListingDetail/Cameras';
import Chargers from 'admin/listing/all/create-listing/components/ListingDetail/Chargers';
import Drones from 'admin/listing/all/create-listing/components/ListingDetail/Drones';
import Gamings from 'admin/listing/all/create-listing/components/ListingDetail/Gamings';
import Laptops from 'admin/listing/all/create-listing/components/ListingDetail/Laptops';
import Lightings from 'admin/listing/all/create-listing/components/ListingDetail/Lightings';
import Printers from 'admin/listing/all/create-listing/components/ListingDetail/Printers';
import Routers from 'admin/listing/all/create-listing/components/ListingDetail/Routers';
import Tablettes from 'admin/listing/all/create-listing/components/ListingDetail/Tablettes';
import HighLight from "admin/listing/all/create-listing/components/HighLight";

import Eclairages from 'admin/listing/all/create-listing/components/ListingDetail/Eclairages';
import Mobiliers from 'admin/listing/all/create-listing/components/ListingDetail/Mobiliers';
import Tours from 'admin/listing/all/create-listing/components/ListingDetail/Tours';
import Sonorisations from 'admin/listing/all/create-listing/components/ListingDetail/Sonorisations';
import Tentes from 'admin/listing/all/create-listing/components/ListingDetail/Tentes';

import Clothes from 'admin/listing/all/create-listing/components/ListingDetail/Clothes';
import Jewelrys from 'admin/listing/all/create-listing/components/ListingDetail/Jewelrys';

import Apartments from 'admin/listing/all/create-listing/components/ListingDetail/Apartments';
import Bureauxs from 'admin/listing/all/create-listing/components/ListingDetail/Bureauxs';
import Magasins from 'admin/listing/all/create-listing/components/ListingDetail/Magasins';
import Maisons from 'admin/listing/all/create-listing/components/ListingDetail/Maisons';
import Riads from 'admin/listing/all/create-listing/components/ListingDetail/Riads';
import Terrains from 'admin/listing/all/create-listing/components/ListingDetail/Terrains';
import Villas from 'admin/listing/all/create-listing/components/ListingDetail/Villas';

import Activities from 'admin/listing/all/create-listing/components/ListingDetail/Activities';
import Livres from 'admin/listing/all/create-listing/components/ListingDetail/Livres';
import Musicals from 'admin/listing/all/create-listing/components/ListingDetail/Musicals';

import Furnitures from 'admin/listing/all/create-listing/components/ListingDetail/Furnitures';
import Houseappliances from 'admin/listing/all/create-listing/components/ListingDetail/Houseappliances';

import Electricaltools from 'admin/listing/all/create-listing/components/ListingDetail/Electricaltools';
import Excursions from 'admin/listing/all/create-listing/components/ListingDetail/Excursions';
import Mechanicaltools from 'admin/listing/all/create-listing/components/ListingDetail/Mechanicaltools';
import Powertools from 'admin/listing/all/create-listing/components/ListingDetail/Powertools';
import Pressurewashers from 'admin/listing/all/create-listing/components/ListingDetail/Pressurewashers';

import Services from 'admin/listing/all/create-listing/components/ListingDetail/Services';
import Jobs from 'admin/listing/all/create-listing/components/ListingDetail/Jobs';

import Boats from 'admin/listing/all/create-listing/components/ListingDetail/Boats';
import Camions from 'admin/listing/all/create-listing/components/ListingDetail/Camions';
import Caravans from 'admin/listing/all/create-listing/components/ListingDetail/Caravans';
import Cars from 'admin/listing/all/create-listing/components/ListingDetail/Cars';
import Engins from 'admin/listing/all/create-listing/components/ListingDetail/Engins';
import Motos from 'admin/listing/all/create-listing/components/ListingDetail/Motos';
import Scooters from 'admin/listing/all/create-listing/components/ListingDetail/Scooters';
import Taxiaeroports from 'admin/listing/all/create-listing/components/ListingDetail/Taxiaeroports';
import Transportations from 'admin/listing/all/create-listing/components/ListingDetail/Transportations';
import Velos from 'admin/listing/all/create-listing/components/ListingDetail/Velos';


const imagePath = process.env.REACT_APP_IMAGE_PATH || '';

// Define the dynamic paths for each image
const BilliardsIcon = `${imagePath}/categories/Billiards.svg`;
const BoxingsIcon = `${imagePath}/categories/Boxings.svg`;
const DivingsIcon = `${imagePath}/categories/Divings.svg`;
const FootballsIcon = `${imagePath}/categories/Footballs.svg`;
const GolfsIcon = `${imagePath}/categories/Golfs.svg`;
const HuntingsIcon = `${imagePath}/categories/Huntings.svg`;
const MusculationsIcon = `${imagePath}/categories/Musculations.svg`;
const SurfsIcon = `${imagePath}/categories/Surfs.svg`;
const TennisIcon = `${imagePath}/categories/Tennis.svg`;
const AudiosIcon = `${imagePath}/categories/Audios.svg`;
const CamerasIcon = `${imagePath}/categories/Cameras.svg`;
const ChargersIcon = `${imagePath}/categories/Chargers.svg`;
const DronesIcon = `${imagePath}/categories/Drones.svg`;
const GamingsIcon = `${imagePath}/categories/Gamings.svg`;
const LaptopsIcon = `${imagePath}/categories/Laptops.svg`;
const LightingsIcon = `${imagePath}/categories/Lightings.svg`;
const PrintersIcon = `${imagePath}/categories/Printers.svg`;
const RoutersIcon = `${imagePath}/categories/Routers.svg`;
const TablettesIcon = `${imagePath}/categories/Tablettes.svg`;
const EclairagesIcon = `${imagePath}/categories/Eclairages.svg`;
const MobiliersIcon = `${imagePath}/categories/Mobiliers.svg`;
const ToursIcon = `${imagePath}/categories/Tours.svg`;
const SonorisationsIcon = `${imagePath}/categories/Sonorisations.svg`;
const TentesIcon = `${imagePath}/categories/Tentes.svg`;
const ClothesIcon = `${imagePath}/categories/Clothes.svg`;
const JewelrysIcon = `${imagePath}/categories/Jewelrys.svg`;
const ApartmentsIcon = `${imagePath}/categories/Apartments.svg`;
const BureauxsIcon = `${imagePath}/categories/Bureauxs.svg`;
const MagasinsIcon = `${imagePath}/categories/Magasins.svg`;
const MaisonsIcon = `${imagePath}/categories/Maisons.svg`;
const RiadsIcon = `${imagePath}/categories/Riads.svg`;
const TerrainsIcon = `${imagePath}/categories/Terrains.svg`;
const VillasIcon = `${imagePath}/categories/Villas.svg`;
const ActivitiesIcon = `${imagePath}/categories/Activities.svg`;
const LivresIcon = `${imagePath}/categories/Livres.svg`;
const MusicalsIcon = `${imagePath}/categories/Musicals.svg`;
const FurnituresIcon = `${imagePath}/categories/Furnitures.svg`;
const HouseappliancesIcon = `${imagePath}/categories/Houseappliances.svg`;
const ElectricaltoolsIcon = `${imagePath}/categories/Electricaltools.svg`;
const ExcursionsIcon = `${imagePath}/categories/Excursions.svg`;
const MechanicaltoolsIcon = `${imagePath}/categories/Mechanicaltools.svg`;
const PowertoolsIcon = `${imagePath}/categories/Powertools.svg`;
const PressurewashersIcon = `${imagePath}/categories/Pressurewashers.svg`;
const ServicesIcon = `${imagePath}/categories/Services.svg`;
const JobsIcon = `${imagePath}/categories/Jobs.svg`;

const BoatsIcon = `${imagePath}/categories/Boats.svg`;
const CamionsIcon = `${imagePath}/categories/Camions.svg`;
const CaravansIcon = `${imagePath}/categories/Caravans.svg`;
const CarsIcon = `${imagePath}/categories/Cars.svg`;
const EnginsIcon = `${imagePath}/categories/Engins.svg`;
const MotosIcon = `${imagePath}/categories/Motos.svg`;
const ScootersIcon = `${imagePath}/categories/Scooters.svg`;
const TaxiaeroportsIcon = `${imagePath}/categories/Taxiaeroports.svg`;
const TransportationsIcon = `${imagePath}/categories/Transportations.svg`;
const VelosIcon = `${imagePath}/categories/Velos.svg`;

export {
  BilliardsIcon,
  BoxingsIcon,
  DivingsIcon,
  FootballsIcon,
  GolfsIcon,
  HuntingsIcon,
  MusculationsIcon,
  SurfsIcon,
  TennisIcon,
  AudiosIcon,
  CamerasIcon,
  ChargersIcon,
  DronesIcon,
  GamingsIcon,
  LaptopsIcon,
  LightingsIcon,
  PrintersIcon,
  RoutersIcon,
  TablettesIcon,
  EclairagesIcon,
  MobiliersIcon,
  ToursIcon,
  SonorisationsIcon,
  TentesIcon,
  ClothesIcon,
  JewelrysIcon,
  ApartmentsIcon,
  BureauxsIcon,
  MagasinsIcon,
  MaisonsIcon,
  RiadsIcon,
  TerrainsIcon,
  VillasIcon,
  ActivitiesIcon,
  LivresIcon,
  MusicalsIcon,
  FurnituresIcon,
  HouseappliancesIcon,
  ElectricaltoolsIcon,
  ExcursionsIcon,
  MechanicaltoolsIcon,
  PowertoolsIcon,
  PressurewashersIcon,
  ServicesIcon,
  JobsIcon,

  BoatsIcon,
  CamionsIcon,
  CaravansIcon,
  CarsIcon,
  EnginsIcon,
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
  const jobtype= data?.jobtype;
  const city= data?.city;





  const clickOpenHandler = (category, url, jobtype, city) => {
    const formatJobType = (jobtype) => {
      if (!jobtype) return ""; // Return an empty string if jobtype is null or undefined
      return jobtype
      .toLowerCase()
      .replace(/[^a-z0-9\u00C0-\u017F\s-]/g, "-") // Replace special characters with hyphens
      .trim()
      .replace(/\s+/g, "-") // Replace spaces with hyphens
      .replace(/-+/g, "-"); 
    };
  
    // Determine the type based on category
    const type = (category === 'services' || category === 'jobs')
      ? formatJobType(jobtype)
      : `${category}-for-rent`;
  
   
    // Build the full URL based on category
    const baseUrl = category === 'services'
      ? `en/${city}/${type}/${url}`
      : category === 'jobs'
      ? `en/${city}/${type}/${url}`
      : `en/${city}/${category}/${type}/${url}`; // Default URL for other categories
    
      window.open(`https://rents.ma/${baseUrl}`, '_blank'); 
  };
  
  


  const [billiardsData, setBilliardsData] = useState({
    tableDetails: '',
    condition: '',
    ballsDesign: [],
    bridgeAndStick: [],
    chalk: [],
    otherInformation: [],
    moreDetails: [],

  });


  const [boxingsData, setBoxingsData] = useState({
    ringDimensions: '',
    padding: '',
    clothing: [],
    brand: '',
    otherEquipment: [],
    moreDetails: [],

  });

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

    facilities: [],
    service: [],
    kitchen: [],
    securitySystem: [],
    livingRooms: '',
    bathrooms: '',
    rooms: '',
    bedrooms: '',
    moreDetails: [],

  });
  
  const [audiosData, setAudiosData] = useState({
    audioType: '',
    soundQuality: '',
    connectivity: [],
    maxWirelessRange: '',
    batteryLife: '',
    chargingTime: '',
    condition: '',
    compatibility: [],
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
  
  const [bureauxsData, setBureauxsData] = useState({

    surface: '',

    propertyType: '',
    security: [],
    soilType: [],
    parking: '',
    bathrooms: '',
    conferenceRoom: '',
    buildingSize: '',
    lighting: '',
    capacity: '',
    bailType: '',
    securityDeposit: '',
    officeTaxes: '',
    facilities: [],
    amenities: [],
    services: [],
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
  
  const [camionsData, setCamionsData] = useState({
    type: '',
    model: '',

    fuelType: '',
    condition: '',
    transmission: '',
    insurance: '',
    navigation: '',
    moreDetails: []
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
  
  const [chargersData, setChargersData] = useState({
    compatibility: [],
    numberOfPorts: '',
    length: '',
    inputVoltage: '',
    wattage: '',
    condition: '',
    connectorType: '',
    amperage: '',
    moreDetails: [],

  });
  
  const [clothesData, setClothesData] = useState({
    numberOfPieces: '',
    closureType: '',
    strapType: [],
    numberOfPockets: '',
    heelHeight: '',
    condition: '',
    color: '',
    moreDetails: [],

  });
  

  const [divingsData, setDivingsData] = useState({
    brandName: '',
    material: '',
    otherEquipment: [],
    moreDetails: [],

  });
  
  const [dronesData, setDronesData] = useState({
    flightTime: '',
    batteryLife: '',
    condition: '',
    videoResolution: '',
    connectivity: [],
    batteryCapacity: '',
    memory: '',
    imageResolution: '',
    includedComponents: [],
    remoteControl: '',
    maxDistance: '',
    moreDetails: [],

  });

  const [eclairagesData, setEclairagesData] = useState({
    brandName: '',
    size: '',
    voltage: '',
    chandeliers: [],
    lamps: [],
    light: [],
    projectors: [],
    led: [],
    power: '',
    lightSourceType: '',
    lightColor: [],
    lightingMethod: [],
    controller: '',
    other: [],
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

  


  const [enginsData, setEnginsData] = useState({

    model: '',

    
    type: '',
    mechanicalCondition: '',
    transmissionType: '',
    cabType: '',
    cabCondition: '',
    couplerType: '',
    hydraulicsType: '',
    seats: '',
    moreDetails: [],

  });
  
  const [footballsData, setFootballsData] = useState({
    type: '',
    equipment: [],
    moreDetails: [],

  });
  
  const [furnituresData, setFurnituresData] = useState({
    type: '',
    material: '',
    shape: '',
    cushionThickness: '',
    capacity: '',
    fillMaterial: '',
    condition: '',
    color: [],
    moreDetails: [],

  });
  
  const [gamingsData, setGamingsData] = useState({
    storage: '',
    connectivity: [],
    ports: [],
    onlineServices: '',
    condition: '',
    games: [],
    controller: [],
    moreDetails: [],

  });
  

  const [golfsData, setGolfsData] = useState({
    clothing: [],
    cars: '',
    otherEquipment: [],
    moreDetails: [],

  });

  const [houseappliancesData, setHouseappliancesData] = useState({
    accessLocation: '',
    finishType: '',
    cycleOptions: '',
    inletWater: [],
    installationMethod: '',
    components: [],
    controlType: '',
    certification: '',
    moreDetails: [],

  });

  const [huntingsData, setHuntingsData] = useState({
    bowArrow: '',
    crossbow: '',
    decoy: [],
    gameCall: [],
    binoculars: [],
    clothing: [],
    equipment: [],
    moreDetails: [],

  });

  
  const [jewelrysData, setJewelrysData] = useState({
    type: '',
    material: '',
    occasion: '',
    chainType: '',
    gemType: '',
    color: '',
    closureType: [],
    condition: '',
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

  const [laptopsData, setLaptopsData] = useState({
    ram: '',
    graphicsCard: '',
    operatingSystem: '',
    numberPorts: [],
    batteryLife: '',
    storage: '',
    resolution: '',
    weight: '',
    screenSize: '',
    cpu: '',
    condition: '',
    moreDetails: [],

  });
  
  const [lightingsData, setLightingsData] = useState({
    brandName: '',
    connectivity: [],
    includedAccessories: [],
    condition: '',
    colorTemperature: [],
    compatibility: [],
    moreDetails: [],

  });


  const [livresData, setLivresData] = useState({
    genre: '',
    type: '',
    language: [],
    format: '',
    duration: [],
    moreDetails: [],

  });


  const [magasinsData, setMagasinsData] = useState({
    propertyType: '',
    surfaceArea: '',
    capacity: '',
    officeNumber: '',
    individualOffices: '',
    numberOfFloors: '',
    garage: '',
    approvedUses: [],
    totalFacilitySize: [],
    operatingDays: [],
    lighting: '',
    transports: [],
    facilities: [],
    amenities: [],
    moreDetails: [],

  });

  
  const [maisonsData, setMaisonsData] = useState({

    surface: '',

    securitySystem: [],
    rooms: '',
    livingRooms: '',
    bedrooms: '',
    bathrooms: '',
    floors: '',
    amenities: [],
    facilities: [],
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

  
  const [mobiliersData, setMobiliersData] = useState({
    material: [],
    theme: '',
    plantDecorations: [],
    lightDecorations: [],
    festiveDecorations: '',
    otherEquipment: [],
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
  
  
  const [musculationsData, setMusculationsData] = useState({
    brand: [],
    arms: [],
    back: [],
    shoulders: [],
    glutes: [],
    legs: [],
    chest: [],
    abs: [],
    cardio: [],
    other: [],
    moreDetails: [],

  });
  

  const [musicalsData, setMusicalsData] = useState({
    musicType: '',
    material: '',
    style: '',
    finishType: '',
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

  
  const [powertoolsData, setPowertoolsData] = useState({
    toolType: '',
    condition: '',
    powerSource: '',
    voltage: '',
    batteryLife: '',
    material: '',
    noiseLevel: '',
    gritNumber: '',
    rotationalSpeed: '',
    bladeMaterial: '',
    surface: '',
    style: '',
    amperage: '',
    moreDetails: [],

  });


  const [pressurewashersData, setPressurewashersData] = useState({
    toolType: '',
    condition: '',
    powerSource: '',
    powerOutput: '',
    enginePower: '',
    hoseLength: '',
    cordLength: '',
    weight: '',
    maximumFlowRate: [],
    specificationMet: [],
    inletConnectionType: [],
    outletConnectionSize: '',
    maxWorkingTemperature: '',
    connectionType: '',
    moreDetails: [],

  });

  
  const [printersData, setPrintersData] = useState({
    printSpeed: '',
    printResolution: [],
    connectivity: [],
    paperSize: [],
    compatibleInk: [],
    condition: '',
    inputSheets: '',
    printMedia: [],
    moreDetails: [],

  });
  


  const [riadsData, setRiadsData] = useState({

    surface: '',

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

  
  const [routersData, setRoutersData] = useState({
    gbpsSpeed: '',
    wireless: '',
    frequency: '',
    connectivity: [],
    antennas: '',
    condition: '',
    compatible: [],
    signalCoverage: '',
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


  const [jobsData, setJobsData] = useState({
    languages: [],
    experience: '',
    employmentType: '',
    salary: '',
    skills: [],
    
    responsibilities: '',

    
    benefits: [],

    
    requirements: [],
    
    moreDetails: [],

  });


  const [sonorisationsData, setSonorisationsData] = useState({
    brand: '',
    size: '',
    connectivityTechnology: '',
    fastenerType: '',
    powerSource: '',
    outputPower: '',
    numberOfChannels: '',
    deviceCompatibility: '',
    powerInWatts: '',
    powerType: [],
    battery: [],
    weight: '',
    microphone: [],
    mixageTable: '',
    amplifier: '',
    cablesAndConnectors: [],
    speaker: [],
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

  const [tablettesData, setTablettesData] = useState({
    operatingSystem: '',
    ram: '',
    storage: '',
    displaySize: '',
    displayResolution: '',
    connectivity: [],
    condition: '',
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
  
  const [tennisData, setTennisData] = useState({
    tennisTerrain: '',
    brandName: '',
    clothing: [],
    moreDetails: [],

  });

  
  const [tentesData, setTentesData] = useState({
    material: '',
    style: '',
    fabric: '',
    otherEquipment: [],
    moreDetails: [],

  });
      

  const [terrainsData, setTerrainsData] = useState({
    propertyType: '',
    propertySubtype: '',
    totalLotSize: '',
    landValuation: '',
    
    roadAccess: '',
    slopeDescription: '',
    propertyUsage: '',
    annualTaxes: '',
    deededAcres: '',
    leasedAcres: '',
    elevation: '',
    vegetation: '',
    nearbyUsage: [],
    topography: [],
    zoning: '',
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

        setHighlight({
          detaila:   { value: detaila,   error: false, textError: "" },
          answerdetaila:  { value: answerdetaila,  error: false, textError: "" },

          detailb:   { value: detailb,   error: false, textError: "" },
          answerdetailb:  { value: answerdetailb,  error: false, textError: "" },

          detailc:   { value: detailc,   error: false, textError: "" },
          answerdetailc:  { value: answerdetailc,  error: false, textError: "" },

         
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

        setItinerary({
          day1title: { value: day1title, error: false, textError: "" },
          day1desc:  { value: day1desc,  error: false, textError: "" },

          day2title: { value: day2title, error: false, textError: "" },
          day2desc:  { value: day2desc,  error: false, textError: "" },

          day3title: { value: day3title, error: false, textError: "" },
          day3desc:  { value: day3desc,  error: false, textError: "" },

          day4title: { value: day4title, error: false, textError: "" },
          day4desc:  { value: day4desc,  error: false, textError: "" },

          day5title: { value: day5title, error: false, textError: "" },
          day5desc:  { value: day5desc,  error: false, textError: "" },

          day6title: { value: day6title, error: false, textError: "" },
          day6desc:  { value: day6desc,  error: false, textError: "" },

          day7title: { value: day7title, error: false, textError: "" },
          day7desc:  { value: day7desc,  error: false, textError: "" },
        });

        
        setIds({ listingid });
        setDateRange([dayjs(startdate), dayjs(enddate)]);
        
        
        setSelectedStatus(status);
        setInitialStatus(status);

        setOldFiles(images);
        
  
        // Switch statement to handle category-specific data
        switch (category) {
          case 'billiard': {
            
            setBilliardsData({
              tableDetails: fetchedData.billiards.tableDetails || '',
              condition: fetchedData.billiards.condition || '',
              ballsDesign: fetchedData.billiards.ballsDesign || [],
              bridgeAndStick: fetchedData.billiards.bridgeAndStick || [],
              chalk: fetchedData.billiards.chalk || [],
              otherInformation: fetchedData.billiards.otherInformation || [],
              moreDetails: fetchedData.billiards.moreDetails || [],
            });

            break;
          }
          case 'boxing': {


            setBoxingsData({
              ringDimensions: fetchedData.boxings.ringDimensions || '',
              padding: fetchedData.boxings.padding || '',
              clothing: fetchedData.boxings.clothing || [],
              brand: fetchedData.boxings.brand || '',
              otherEquipment: fetchedData.boxings.otherEquipment || [],
              moreDetails: fetchedData.boxings.moreDetails || [],
            });


            break;
          }
          case 'diving': {


            setDivingsData({
              brandName: fetchedData.divings.brandName || '',
              material: fetchedData.divings.material || '',
              otherEquipment: fetchedData.divings.otherEquipment || [],
              moreDetails: fetchedData.divings.moreDetails || [],
            });


            break;
          }
          case 'football': {
            

            setFootballsData({
              type: fetchedData.footballs.type || '',
              equipment: fetchedData.footballs.equipment || [],
              moreDetails: fetchedData.footballs.moreDetails || [],
            });

            break;
          }
          case 'golf': {
            
            setGolfsData({
              clothing: fetchedData.golfs.clothing || [],
              cars: fetchedData.golfs.cars || '',
              otherEquipment: fetchedData.golfs.otherEquipment || [],
              moreDetails: fetchedData.golfs.moreDetails || [],
            });

            break;
          }
          case 'hunting': {
            


            setHuntingsData({
              bowArrow: fetchedData.huntings.bowArrow || '',
              crossbow: fetchedData.huntings.crossbow || '',
              decoy: fetchedData.huntings.decoy || [],
              gameCall: fetchedData.huntings.gameCall || [],
              binoculars: fetchedData.huntings.binoculars || [],
              clothing: fetchedData.huntings.clothing || [],
              equipment: fetchedData.huntings.equipment || [],
              moreDetails: fetchedData.huntings.moreDetails || [],
            });


            break;
          }
          case 'gym': {
              setMusculationsData({
              brand: fetchedData.musculations.brand || [],
              arms: fetchedData.musculations.arms || [],
              back: fetchedData.musculations.back || [],
              shoulders: fetchedData.musculations.shoulders || [],
              glutes: fetchedData.musculations.glutes || [],
              legs: fetchedData.musculations.legs || [],
              chest: fetchedData.musculations.chest || [],
              abs: fetchedData.musculations.abs || [],
              cardio: fetchedData.musculations.cardio || [],
              other: fetchedData.musculations.other || [],
              moreDetails: fetchedData.musculations.moreDetails || [],
            });
            break;
          }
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
          case 'tennis': {
            

            setTennisData({
              tennisTerrain: fetchedData.tennis.tennisTerrain || '',
              brandName: fetchedData.tennis.brandName || '',
              clothing: fetchedData.tennis.clothing || [],
              moreDetails: fetchedData.tennis.moreDetails || [],
            });

            break;
          }
          case 'audio': {
            

            setAudiosData({
              audioType: fetchedData.audios.audioType || '',
              soundQuality: fetchedData.audios.soundQuality || '',
              connectivity: fetchedData.audios.connectivity || [],
              maxWirelessRange: fetchedData.audios.maxWirelessRange || '',
              batteryLife: fetchedData.audios.batteryLife || '',
              chargingTime: fetchedData.audios.chargingTime || '',
              condition: fetchedData.audios.condition || '',
              compatibility: fetchedData.audios.compatibility || [],
              moreDetails: fetchedData.audios.moreDetails || [],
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
          case 'chargers': {
            

            setChargersData({
              compatibility: fetchedData.chargers.compatibility || [],
              numberOfPorts: fetchedData.chargers.numberOfPorts || '',
              length: fetchedData.chargers.length || '',
              inputVoltage: fetchedData.chargers.inputVoltage || '',
              wattage: fetchedData.chargers.wattage || '',
              condition: fetchedData.chargers.condition || '',
              connectorType: fetchedData.chargers.connectorType || '',
              amperage: fetchedData.chargers.amperage || '',
              moreDetails: fetchedData.chargers.moreDetails || [],
            });

            break;
          }
          case 'drones': {
            

            setDronesData({
              flightTime: fetchedData.drones.flightTime || '',
              batteryLife: fetchedData.drones.batteryLife || '',
              condition: fetchedData.drones.condition || '',
              videoResolution: fetchedData.drones.videoResolution || '',
              connectivity: fetchedData.drones.connectivity || [],
              batteryCapacity: fetchedData.drones.batteryCapacity || '',
              memory: fetchedData.drones.memory || '',
              imageResolution: fetchedData.drones.imageResolution || '',
              includedComponents: fetchedData.drones.includedComponents || [],
              remoteControl: fetchedData.drones.remoteControl || '',
              maxDistance: fetchedData.drones.maxDistance || '',
              moreDetails: fetchedData.drones.moreDetails || [],
            });

            break;
          }
          case 'gaming': {
            
            setGamingsData({
              storage: fetchedData.gamings.storage || '',
              connectivity: fetchedData.gamings.connectivity || [],
              ports: fetchedData.gamings.ports || [],
              onlineServices: fetchedData.gamings.onlineServices || '',
              condition: fetchedData.gamings.condition || '',
              games: fetchedData.gamings.games || [],
              controller: fetchedData.gamings.controller || [],
              moreDetails: fetchedData.gamings.moreDetails || [],
            });

            break;
          }
          case 'laptops': {
            

            setLaptopsData({
              ram: fetchedData.laptops.ram || '',
              graphicsCard: fetchedData.laptops.graphicsCard || '',
              operatingSystem: fetchedData.laptops.operatingSystem || '',
              numberPorts: fetchedData.laptops.numberPorts || [],
              batteryLife: fetchedData.laptops.batteryLife || '',
              storage: fetchedData.laptops.storage || '',
              resolution: fetchedData.laptops.resolution || '',
              weight: fetchedData.laptops.weight || '',
              screenSize: fetchedData.laptops.screenSize || '',
              cpu: fetchedData.laptops.cpu || '',
              condition: fetchedData.laptops.condition || '',
              moreDetails: fetchedData.laptops.moreDetails || [],
            });

            break;
          }
          case 'lighting': {
            

            setLightingsData({

              brandName: fetchedData.lightings.brandName || '',
              connectivity: fetchedData.lightings.connectivity || [],
              includedAccessories: fetchedData.lightings.includedAccessories || [],
              condition: fetchedData.lightings.condition || '',
              colorTemperature: fetchedData.lightings.colorTemperature || [],
              compatibility: fetchedData.lightings.compatibility || [],
              moreDetails: fetchedData.lightings.moreDetails || [],
            });

            break;
          }
          case 'printers': {
            

            setPrintersData({
              printSpeed: fetchedData.printers.printSpeed || '',
              printResolution: fetchedData.printers.printResolution || [],
              connectivity: fetchedData.printers.connectivity || [],
              paperSize: fetchedData.printers.paperSize || [],
              compatibleInk: fetchedData.printers.compatibleInk || [],
              condition: fetchedData.printers.condition || '',
              inputSheets: fetchedData.printers.inputSheets || '',
              printMedia: fetchedData.printers.printMedia || [],
              moreDetails: fetchedData.printers.moreDetails || [],
            });

            break;
          }
          case 'routers': {
            

            setRoutersData({
              gbpsSpeed: fetchedData.routers.gbpsSpeed || '',
              wireless: fetchedData.routers.wireless || '',
              frequency: fetchedData.routers.frequency || '',
              connectivity: fetchedData.routers.connectivity || [],
              antennas: fetchedData.routers.antennas || '',
              condition: fetchedData.routers.condition || '',
              compatible: fetchedData.routers.compatible || [],
              signalCoverage: fetchedData.routers.signalCoverage || '',
              moreDetails: fetchedData.routers.moreDetails || [],
            });

            break;
          }
          case 'tablets': {
            
            setTablettesData({
              operatingSystem: fetchedData.tablettes.operatingSystem || '',
              ram: fetchedData.tablettes.ram || '',
              storage: fetchedData.tablettes.storage || '',
              displaySize: fetchedData.tablettes.displaySize || '',
              displayResolution: fetchedData.tablettes.displayResolution || '',
              connectivity: fetchedData.tablettes.connectivity || [],
              condition: fetchedData.tablettes.condition || '',
              moreDetails: fetchedData.tablettes.moreDetails || [],
            });

            break;
          }
          case 'eclairage': {
            

            setEclairagesData({
              brandName: fetchedData.eclairages.brandName || '',
              size: fetchedData.eclairages.size || '',
              voltage: fetchedData.eclairages.voltage || '',
              chandeliers: fetchedData.eclairages.chandeliers || [],
              lamps: fetchedData.eclairages.lamps || [],
              light: fetchedData.eclairages.light || [],
              projectors: fetchedData.eclairages.projectors || [],
              led: fetchedData.eclairages.led || [],
              power: fetchedData.eclairages.power || '',
              lightSourceType: fetchedData.eclairages.lightSourceType || '',
              lightColor: fetchedData.eclairages.lightColor || [],
              lightingMethod: fetchedData.eclairages.lightingMethod || [],
              controller: fetchedData.eclairages.controller || '',
              other: fetchedData.eclairages.other || [],
              moreDetails: fetchedData.eclairages.moreDetails || [],
            });

            break;
          }
          case 'restaurants': {
            

            setMobiliersData({
              material: fetchedData.mobiliers.material || [],
              theme: fetchedData.mobiliers.theme || '',
              plantDecorations: fetchedData.mobiliers.plantDecorations || [],
              lightDecorations: fetchedData.mobiliers.lightDecorations || [],
              festiveDecorations: fetchedData.mobiliers.festiveDecorations || '',
              otherEquipment: fetchedData.mobiliers.otherEquipment || [],
              moreDetails: fetchedData.mobiliers.moreDetails || [],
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

            break;
          }
          case 'sound-systems': {
            

            setSonorisationsData({
              brand: fetchedData.sonorisations.brand || '',
              size: fetchedData.sonorisations.size || '',
              connectivityTechnology: fetchedData.sonorisations.connectivityTechnology || '',
              fastenerType: fetchedData.sonorisations.fastenerType || '',
              powerSource: fetchedData.sonorisations.powerSource || '',
              outputPower: fetchedData.sonorisations.outputPower || '',
              numberOfChannels: fetchedData.sonorisations.numberOfChannels || '',
              deviceCompatibility: fetchedData.sonorisations.deviceCompatibility || '',
              powerInWatts: fetchedData.sonorisations.powerInWatts || '',
              powerType: fetchedData.sonorisations.powerType || [],
              battery: fetchedData.sonorisations.battery || [],
              weight: fetchedData.sonorisations.weight || '',
              microphone: fetchedData.sonorisations.microphone || [],
              mixageTable: fetchedData.sonorisations.mixageTable || '',
              amplifier: fetchedData.sonorisations.amplifier || '',
              cablesAndConnectors: fetchedData.sonorisations.cablesAndConnectors || [],
              speaker: fetchedData.sonorisations.speaker || [],
              moreDetails: fetchedData.sonorisations.moreDetails || [],
            });

            break;
          }
          case 'tents': {
            

            setTentesData({
              material: fetchedData.tentes.material || '',
              style: fetchedData.tentes.style || '',
              fabric: fetchedData.tentes.fabric || '',
              otherEquipment: fetchedData.tentes.otherEquipment || [],
              moreDetails: fetchedData.tentes.moreDetails || [],
            });

            break;
          }
          case 'clothes': {
            

            setClothesData({
              numberOfPieces: fetchedData.clothes.numberOfPieces || '',
              closureType: fetchedData.clothes.closureType || '',
              strapType: fetchedData.clothes.strapType || [],
              numberOfPockets: fetchedData.clothes.numberOfPockets || '',
              heelHeight: fetchedData.clothes.heelHeight || '',
              condition: fetchedData.clothes.condition || '',
              color: fetchedData.clothes.color || '',
              moreDetails: fetchedData.clothes.moreDetails || [],
            });


            break;
          }
          case 'jewelry': {
            

            setJewelrysData({
              type: fetchedData.jewelrys.type || '',
              material: fetchedData.jewelrys.material || '',
              occasion: fetchedData.jewelrys.occasion || '',
              chainType: fetchedData.jewelrys.chainType || '',
              gemType: fetchedData.jewelrys.gemType || '',
              color: fetchedData.jewelrys.color || '',
              closureType: fetchedData.jewelrys.closureType || [],
              condition: fetchedData.jewelrys.condition || '',
              moreDetails: fetchedData.jewelrys.moreDetails || [],
            });

            break;
          }
          case 'apartments': {
            

            setApartmentsData({

              
              surface: fetchedData.apartments.surface || '',

              facilities: fetchedData.apartments.facilities || [],
              service: fetchedData.apartments.service || [],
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
          case 'offices': {
            

            setBureauxsData({
              propertyType: fetchedData.bureauxs.propertyType || '',
              security: fetchedData.bureauxs.security || [],
              soilType: fetchedData.bureauxs.soilType || [],
              parking: fetchedData.bureauxs.parking || '',
              bathrooms: fetchedData.bureauxs.bathrooms || '',
              conferenceRoom: fetchedData.bureauxs.conferenceRoom || '',
              buildingSize: fetchedData.bureauxs.buildingSize || '',
              lighting: fetchedData.bureauxs.lighting || '',
              capacity: fetchedData.bureauxs.capacity || '',
              bailType: fetchedData.bureauxs.bailType || '',
              securityDeposit: fetchedData.bureauxs.securityDeposit || '',
              officeTaxes: fetchedData.bureauxs.officeTaxes || '',
              facilities: fetchedData.bureauxs.facilities || [],

              surface: fetchedData.bureauxs.surface || '',

              amenities: fetchedData.bureauxs.amenities || [],
              services: fetchedData.bureauxs.services || [],
              moreDetails: fetchedData.bureauxs.moreDetails || [],
            });

            break;
          }
          case 'shops': {
            

            setMagasinsData({
              propertyType: fetchedData.magasins.propertyType || '',
              surfaceArea: fetchedData.magasins.surfaceArea || '',
              capacity: fetchedData.magasins.capacity || '',
              officeNumber: fetchedData.magasins.officeNumber || '',
              individualOffices: fetchedData.magasins.individualOffices || '',
              numberOfFloors: fetchedData.magasins.numberOfFloors || '',
              garage: fetchedData.magasins.garage || '',
              approvedUses: fetchedData.magasins.approvedUses || [],
              totalFacilitySize: fetchedData.magasins.totalFacilitySize || [],
              operatingDays: fetchedData.magasins.operatingDays || [],
              lighting: fetchedData.magasins.lighting || '',
              transports: fetchedData.magasins.transports || [],
              facilities: fetchedData.magasins.facilities || [],
              amenities: fetchedData.magasins.amenities || [],
              moreDetails: fetchedData.magasins.moreDetails || [],
            });

            break;
          }
          case 'houses': {
            

            setMaisonsData({
              securitySystem: fetchedData.maisons.securitySystem || [],
              rooms: fetchedData.maisons.rooms || '',
              livingRooms: fetchedData.maisons.livingRooms || '',
              bedrooms: fetchedData.maisons.bedrooms || '',
              bathrooms: fetchedData.maisons.bathrooms || '',

              surface: fetchedData.maisons.surface || '',

              floors: fetchedData.maisons.floors || '',
              amenities: fetchedData.maisons.amenities || [],
              facilities: fetchedData.maisons.facilities || [],
              moreDetails: fetchedData.maisons.moreDetails || [],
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

              facilities: fetchedData.riads.facilities || [],
              amenities: fetchedData.riads.amenities || [],
              services: fetchedData.riads.services || [],
              moreDetails: fetchedData.riads.moreDetails || [],
            });

            break;
          }
          case 'lands': {
            

            setTerrainsData({
              propertyType: fetchedData.terrains.propertyType || '',
              propertySubtype: fetchedData.terrains.propertySubtype || '',
              totalLotSize: fetchedData.terrains.totalLotSize || '',
              landValuation: fetchedData.terrains.landValuation || '',
             
              roadAccess: fetchedData.terrains.roadAccess || '',
              slopeDescription: fetchedData.terrains.slopeDescription || '',
              propertyUsage: fetchedData.terrains.propertyUsage || '',
              annualTaxes: fetchedData.terrains.annualTaxes || '',
              deededAcres: fetchedData.terrains.deededAcres || '',
              leasedAcres: fetchedData.terrains.leasedAcres || '',
              elevation: fetchedData.terrains.elevation || '',
              vegetation: fetchedData.terrains.vegetation || '',
              nearbyUsage: fetchedData.terrains.nearbyUsage || [],
              topography: fetchedData.terrains.topography || [],
              zoning: fetchedData.terrains.zoning || '',
              moreDetails: fetchedData.terrains.moreDetails || [],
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


            break;
          }
          case 'books': {
            

            setLivresData({
              genre: fetchedData.livres.genre || '',
              type: fetchedData.livres.type || '',
              language: fetchedData.livres.language || [],
              format: fetchedData.livres.format || '',
              duration: fetchedData.livres.duration || [],
              moreDetails: fetchedData.livres.moreDetails || [],
            });

            break;
          }
          case 'musical': {
            

            setMusicalsData({
              musicType: fetchedData.musicals.musicType || '',
              material: fetchedData.musicals.material || '',
              style: fetchedData.musicals.style || '',
              finishType: fetchedData.musicals.finishType || '',
              moreDetails: fetchedData.musicals.moreDetails || [],
            });

            break;
          }
          case 'furniture': {
            

            setFurnituresData({
              type: fetchedData.furnitures.type || '',
              material: fetchedData.furnitures.material || '',
              shape: fetchedData.furnitures.shape || '',
              cushionThickness: fetchedData.furnitures.cushionThickness || '',
              capacity: fetchedData.furnitures.capacity || '',
              fillMaterial: fetchedData.furnitures.fillMaterial || '',
              condition: fetchedData.furnitures.condition || '',
              color: fetchedData.furnitures.color || [],
              moreDetails: fetchedData.furnitures.moreDetails || [],
            });

            break;
          }
          case 'home-appliances': {
            

            setHouseappliancesData({
              accessLocation: fetchedData.houseappliances.accessLocation || '',
              finishType: fetchedData.houseappliances.finishType || '',
              cycleOptions: fetchedData.houseappliances.cycleOptions || '',
              inletWater: fetchedData.houseappliances.inletWater || [],
              installationMethod: fetchedData.houseappliances.installationMethod || '',
              components: fetchedData.houseappliances.components || [],
              controlType: fetchedData.houseappliances.controlType || '',
              certification: fetchedData.houseappliances.certification || '',
              moreDetails: fetchedData.houseappliances.moreDetails || [],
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
          case 'power-tools': {
            

            setPowertoolsData({
              toolType: fetchedData.powertools.toolType || '',
              condition: fetchedData.powertools.condition || '',
              powerSource: fetchedData.powertools.powerSource || '',
              voltage: fetchedData.powertools.voltage || '',
              batteryLife: fetchedData.powertools.batteryLife || '',
              material: fetchedData.powertools.material || '',
              noiseLevel: fetchedData.powertools.noiseLevel || '',
              gritNumber: fetchedData.powertools.gritNumber || '',
              rotationalSpeed: fetchedData.powertools.rotationalSpeed || '',
              bladeMaterial: fetchedData.powertools.bladeMaterial || '',
              surface: fetchedData.powertools.surface || '',
              style: fetchedData.powertools.style || '',
              amperage: fetchedData.powertools.amperage || '',
              moreDetails: fetchedData.powertools.moreDetails || [],
            });

            break;
          }
          case 'pressure-washers': {
            

            setPressurewashersData({
              toolType: fetchedData.pressurewashers.toolType || '',
              condition: fetchedData.pressurewashers.condition || '',
              powerSource: fetchedData.pressurewashers.powerSource || '',
              powerOutput: fetchedData.pressurewashers.powerOutput || '',
              enginePower: fetchedData.pressurewashers.enginePower || '',
              hoseLength: fetchedData.pressurewashers.hoseLength || '',
              cordLength: fetchedData.pressurewashers.cordLength || '',
              weight: fetchedData.pressurewashers.weight || '',
              maximumFlowRate: fetchedData.pressurewashers.maximumFlowRate || [],
              specificationMet: fetchedData.pressurewashers.specificationMet || [],
              inletConnectionType: fetchedData.pressurewashers.inletConnectionType || [],
              outletConnectionSize: fetchedData.pressurewashers.outletConnectionSize || '',
              maxWorkingTemperature: fetchedData.pressurewashers.maxWorkingTemperature || '',
              connectionType: fetchedData.pressurewashers.connectionType || '',
              moreDetails: fetchedData.pressurewashers.moreDetails || [],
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

          case 'jobs': {
            

            setJobsData({
              languages: fetchedData.jobs.languages || [],
              experience: fetchedData.jobs.experience || '',
              employmentType: fetchedData.jobs.employmentType || '',
              salary: fetchedData.jobs.salary || '',
              skills: fetchedData.jobs.skills || [],
              responsibilities: fetchedData.jobs.responsibilities || '',
              benefits: fetchedData.jobs.benefits || [],
              requirements: fetchedData.jobs.requirements || [],
              moreDetails: fetchedData.jobs.moreDetails || [],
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
          case 'trucks': {
            
            setCamionsData({
              type: fetchedData.camions.type || '',
              model: fetchedData.camions.model || '',
              fuelType: fetchedData.camions.fuelType || '',
              condition: fetchedData.camions.condition || '',
              transmission: fetchedData.camions.transmission || '',
              insurance: fetchedData.camions.insurance || '',
              navigation: fetchedData.camions.navigation || '',
              moreDetails: fetchedData.camions.moreDetails || [],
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
          case 'engins': {
            
            setEnginsData({
              type: fetchedData.engins.type || '',
              model: fetchedData.engins.model || '',
              mechanicalCondition: fetchedData.engins.mechanicalCondition || '',
              transmissionType: fetchedData.engins.transmissionType || '',
              cabType: fetchedData.engins.cabType || '',
              cabCondition: fetchedData.engins.cabCondition || '',
              couplerType: fetchedData.engins.couplerType || '',
              hydraulicsType: fetchedData.engins.hydraulicsType || '',
              seats: fetchedData.engins.seats || '',
              moreDetails: fetchedData.engins.moreDetails || [],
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
  
  //console.log("Initial billiardsData:", billiardsData);  // This should log your initial state

  
 

  const updateBilliardsData = (field, value) => {
    setBilliardsData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
  const updateBoxingsData = (field, value) => {
    setBoxingsData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
  // Add update functions for other categories
  const updateDivingsData = (field, value) => {
    setDivingsData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
  const updateFootballsData = (field, value) => {
    setFootballsData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
  const updateGolfsData = (field, value) => {
    setGolfsData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
  const updateHuntingsData = (field, value) => {
    setHuntingsData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
  const updateMusculationsData = (field, value) => {
    setMusculationsData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
  const updateSurfsData = (field, value) => {
    setSurfsData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
  const updateTennisData = (field, value) => {
    setTennisData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
  const updateAudiosData = (field, value) => {
    setAudiosData(prevData => ({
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
  
  const updateChargersData = (field, value) => {
    setChargersData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
  const updateDronesData = (field, value) => {
    setDronesData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
  const updateGamingsData = (field, value) => {
    setGamingsData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
  const updateLaptopsData = (field, value) => {
    setLaptopsData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
  const updateLightingsData = (field, value) => {
    setLightingsData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
  const updatePrintersData = (field, value) => {
    setPrintersData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
  const updateRoutersData = (field, value) => {
    setRoutersData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
  const updateTablettesData = (field, value) => {
    setTablettesData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
  const updateEclairagesData = (field, value) => {
    setEclairagesData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
  const updateMobiliersData = (field, value) => {
    setMobiliersData(prevData => ({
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
  
  const updateSonorisationsData = (field, value) => {
    setSonorisationsData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
  const updateTentesData = (field, value) => {
    setTentesData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
  const updateClothesData = (field, value) => {
    setClothesData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
  const updateJewelrysData = (field, value) => {
    setJewelrysData(prevData => ({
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
  
  const updateBureauxsData = (field, value) => {
    setBureauxsData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
  const updateMagasinsData = (field, value) => {
    setMagasinsData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
  const updateMaisonsData = (field, value) => {
    setMaisonsData(prevData => ({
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
  
  const updateTerrainsData = (field, value) => {
    setTerrainsData(prevData => ({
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
  
  const updateLivresData = (field, value) => {
    setLivresData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
  const updateMusicalsData = (field, value) => {
    setMusicalsData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
  const updateFurnituresData = (field, value) => {
    setFurnituresData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
  const updateHouseappliancesData = (field, value) => {
    setHouseappliancesData(prevData => ({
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
  
  const updatePowertoolsData = (field, value) => {
    setPowertoolsData(prevData => ({
      ...prevData,
      [field]: value
    }));
  };
  
  const updatePressurewashersData = (field, value) => {
    setPressurewashersData(prevData => ({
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

  const updateJobsData = (field, value) => {
    setJobsData(prevData => ({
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
  
  const updateCamionsData = (field, value) => {
    setCamionsData(prevData => ({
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
  
  const updateEnginsData = (field, value) => {
    setEnginsData(prevData => ({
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
      case 'billiard':
        return <Billiards onDataChange={updateBilliardsData} initialState={billiardsData} isOpen={true}/>;
      case 'boxing':
        return <Boxings onDataChange={updateBoxingsData} initialState={boxingsData} isOpen={true}/>;
      case 'diving':
        return <Divings onDataChange={updateDivingsData} initialState={divingsData} isOpen={true}/>;
      case 'football':
        return <Footballs onDataChange={updateFootballsData} initialState={footballsData} isOpen={true}/>;
      case 'golf':
        return <Golfs onDataChange={updateGolfsData} initialState={golfsData} isOpen={true}/>;
      case 'hunting':
        return <Huntings onDataChange={updateHuntingsData} initialState={huntingsData} isOpen={true}/>;
      case 'gym':
        return <Musculations onDataChange={updateMusculationsData} initialState={musculationsData} isOpen={true}/>;
      case 'surf':
        return <Surfs onDataChange={updateSurfsData} initialState={surfsData} isOpen={true}/>;
      case 'tennis':
        return <Tennis onDataChange={updateTennisData} initialState={tennisData} isOpen={true}/>;
      case 'audio':
        return <Audios onDataChange={updateAudiosData} initialState={audiosData} isOpen={true}/>;
      case 'cameras':
        return <Cameras onDataChange={updateCamerasData} initialState={camerasData} isOpen={true}/>;
      case 'chargers':
        return <Chargers onDataChange={updateChargersData} initialState={chargersData} isOpen={true}/>;
      case 'drones':
        return <Drones onDataChange={updateDronesData} initialState={dronesData} isOpen={true}/>;
      case 'gaming':
        return <Gamings onDataChange={updateGamingsData} initialState={gamingsData} isOpen={true}/>;
      case 'laptops':
        return <Laptops onDataChange={updateLaptopsData} initialState={laptopsData} isOpen={true}/>;
      case 'lighting':
        return <Lightings onDataChange={updateLightingsData} initialState={lightingsData} isOpen={true}/>;
      case 'printers':
        return <Printers onDataChange={updatePrintersData} initialState={printersData} isOpen={true}/>;
      case 'routers':
        return <Routers onDataChange={updateRoutersData} initialState={routersData} isOpen={true}/>;
      case 'tablets':
        return <Tablettes onDataChange={updateTablettesData} initialState={tablettesData} isOpen={true}/>;
      case 'eclairage':
        return <Eclairages onDataChange={updateEclairagesData} initialState={eclairagesData} isOpen={true}/>;
      case 'restaurants':
        return <Mobiliers onDataChange={updateMobiliersData} initialState={mobiliersData} isOpen={true}/>;
      case 'tours':
        return <Tours onDataChange={updateToursData} initialState={toursData} isOpen={true}/>;
      case 'sound-systems':
        return <Sonorisations onDataChange={updateSonorisationsData} initialState={sonorisationsData} isOpen={true}/>;
      case 'tents':
        return <Tentes onDataChange={updateTentesData} initialState={tentesData} isOpen={true} />;
      case 'clothes':
        return <Clothes onDataChange={updateClothesData} initialState={clothesData} isOpen={true}/>;
      case 'jewelry':
        return <Jewelrys onDataChange={updateJewelrysData} initialState={jewelrysData} isOpen={true}/>;
      case 'apartments':
        return <Apartments onDataChange={updateApartmentsData} initialState={apartmentsData} isOpen={true}/>;
      case 'offices':
        return <Bureauxs onDataChange={updateBureauxsData} initialState={bureauxsData} isOpen={true}/>;
      case 'shops':
        return <Magasins onDataChange={updateMagasinsData} initialState={magasinsData} isOpen={true}/>;
      case 'houses':
        return <Maisons onDataChange={updateMaisonsData} initialState={maisonsData} isOpen={true}/>;
      case 'riads':
        return <Riads onDataChange={updateRiadsData} initialState={riadsData} isOpen={true}/>;
      case 'lands':
        return <Terrains onDataChange={updateTerrainsData} initialState={terrainsData} isOpen={true}/>;
      case 'villas':
        return <Villas onDataChange={updateVillasData} initialState={villasData} isOpen={true}/>;
      case 'activities':
        return <Activities onDataChange={updateActivitiesData} initialState={activitiesData} isOpen={true}/>;
      case 'books':
        return <Livres onDataChange={updateLivresData} initialState={livresData} isOpen={true}/>;
      case 'musical':
        return <Musicals onDataChange={updateMusicalsData} initialState={musicalsData} isOpen={true}/>;
      case 'furniture':
        return <Furnitures onDataChange={updateFurnituresData} initialState={furnituresData} isOpen={true}/>;
      case 'home-appliances':
        return <Houseappliances onDataChange={updateHouseappliancesData} initialState={houseappliancesData} isOpen={true}/>;
      case 'electrical-tools':
        return <Electricaltools onDataChange={updateElectricaltoolsData} initialState={electricaltoolsData} isOpen={true}/>;
      case 'excursions':
        return <Excursions onDataChange={updateExcursionsData} initialState={excursionsData} isOpen={true}/>;
      case 'mechanical-tools':
        return <Mechanicaltools onDataChange={updateMechanicaltoolsData} initialState={mechanicaltoolsData} isOpen={true}/>;
      case 'power-tools':
        return <Powertools onDataChange={updatePowertoolsData} initialState={powertoolsData} isOpen={true}/>;
      case 'pressure-washers':
        return <Pressurewashers onDataChange={updatePressurewashersData} initialState={pressurewashersData} isOpen={true}/>;
      case 'services':
        return <Services onDataChange={updateServicesData} initialState={servicesData} isOpen={true}/>;

      case 'jobs':
          return <Jobs onDataChange={updateJobsData} initialState={jobsData} isOpen={true}/>;
    
      case 'boats':

      
        return <Boats onDataChange={updateBoatsData} initialState={boatsData} isOpen={true}/>;
      case 'trucks':
        return <Camions onDataChange={updateCamionsData} initialState={camionsData} isOpen={true}/>;
      case 'caravans':
        return <Caravans onDataChange={updateCaravansData} initialState={caravansData} isOpen={true}/>;
      case 'cars':
        return <Cars onDataChange={updateCarsData} initialState={carsData} isOpen={true}/>;
      case 'engins':
        return <Engins onDataChange={updateEnginsData} initialState={enginsData} isOpen={true}/>;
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



  const [isSubmitting, setIsSubmitting] = useState(false);



  const submitHandler = async (e) => {
    e.preventDefault();

    setIsSubmitting(true);


    if (selectedCategory.value.trim().length < 1) {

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
        
            // Send the file upload request only if there are valid files
             response = await CrudService.imageUploadListing(formData);
            
            
          } 
        
      
      
    



        const updatedListing = {
          type: 'listings',
          attributes: {
              category: selectedCategory.value,
              title: title.text,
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
              
            ...(selectedCategory.value === 'billiard' && { billiards: billiardsData }),
            ...(selectedCategory.value === 'boxing' && { boxings: boxingsData }),
            ...(selectedCategory.value === 'diving' && { divings: divingsData }),
            ...(selectedCategory.value === 'football' && { footballs: footballsData }),
            ...(selectedCategory.value === 'golf' && { golfs: golfsData }),
            ...(selectedCategory.value === 'hunting' && { huntings: huntingsData }),
            ...(selectedCategory.value === 'gym' && { musculations: musculationsData }),
            ...(selectedCategory.value === 'surf' && { surfs: surfsData }),
            ...(selectedCategory.value === 'tennis' && { tennis: tennisData }),
            ...(selectedCategory.value === 'audio' && { audios: audiosData }),
            ...(selectedCategory.value === 'cameras' && { cameras: camerasData }),
            ...(selectedCategory.value === 'chargers' && { chargers: chargersData }),
            ...(selectedCategory.value === 'drones' && { drones: dronesData }),
            ...(selectedCategory.value === 'gaming' && { gamings: gamingsData }),
            ...(selectedCategory.value === 'laptops' && { laptops: laptopsData }),
            ...(selectedCategory.value === 'lighting' && { lightings: lightingsData }),
            ...(selectedCategory.value === 'printers' && { printers: printersData }),
            ...(selectedCategory.value === 'routers' && { routers: routersData }),
            ...(selectedCategory.value === 'tablets' && { tablettes: tablettesData }),
            ...(selectedCategory.value === 'eclairage' && { eclairages: eclairagesData }),
            ...(selectedCategory.value === 'restaurants' && { mobiliers: mobiliersData }),
            ...(selectedCategory.value === 'tours' && { tours: toursData }),
            ...(selectedCategory.value === 'sound-systems' && { sonorisations: sonorisationsData }),
            ...(selectedCategory.value === 'tents' && { tentes: tentesData }),
            ...(selectedCategory.value === 'clothes' && { clothes: clothesData }),
            ...(selectedCategory.value === 'jewelry' && { jewelrys: jewelrysData }),
            ...(selectedCategory.value === 'apartments' && { apartments: apartmentsData }),
            ...(selectedCategory.value === 'offices' && { bureauxs: bureauxsData }),
            ...(selectedCategory.value === 'shops' && { magasins: magasinsData }),
            ...(selectedCategory.value === 'houses' && { maisons: maisonsData }),
            ...(selectedCategory.value === 'riads' && { riads: riadsData }),
            ...(selectedCategory.value === 'lands' && { terrains: terrainsData }),
            ...(selectedCategory.value === 'villas' && { villas: villasData }),
            ...(selectedCategory.value === 'activities' && { activities: activitiesData }),
            ...(selectedCategory.value === 'books' && { livres: livresData }),
            ...(selectedCategory.value === 'musical' && { musicals: musicalsData }),
            ...(selectedCategory.value === 'furniture' && { furnitures: furnituresData }),
            ...(selectedCategory.value === 'home-appliances' && { houseappliances: houseappliancesData }),
            ...(selectedCategory.value === 'electrical-tools' && { electricaltools: electricaltoolsData }),
            ...(selectedCategory.value === 'excursions' && { excursions: excursionsData }),
            ...(selectedCategory.value === 'mechanical-tools' && { mechanicaltools: mechanicaltoolsData }),
            ...(selectedCategory.value === 'power-tools' && { powertools: powertoolsData }),
            ...(selectedCategory.value === 'pressure-washers' && { pressurewashers: pressurewashersData }),
            ...(selectedCategory.value === 'services' && { services: servicesData }),
            ...(selectedCategory.value === 'jobs' && { jobs: jobsData }),

            ...(selectedCategory.value === 'boats' && { boats: boatsData }),
            ...(selectedCategory.value === 'trucks' && { camions: camionsData }),
            ...(selectedCategory.value === 'caravans' && { caravans: caravansData }),
            ...(selectedCategory.value === 'cars' && { cars: carsData }),
            ...(selectedCategory.value === 'engins' && { engins: enginsData }),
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
            
            clickOpenHandler={() => clickOpenHandler(category, url, jobtype, city)}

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
                                        { value: "trucks", label: t("Trucks"), icon: CamionsIcon },
                                        { value: "caravans", label: t("Caravans"), icon: CaravansIcon },
                                        { value: "cars", label: t("Cars"), icon: CarsIcon },
                                        { value: "engins", label: t("Engins"), icon: EnginsIcon },
                                        { value: "motorcycles", label: t("Motorcycles"), icon: MotosIcon },
                                        { value: "scooters", label: t("Scooters"), icon: ScootersIcon },
                                        { value: "airport-taxis", label: t("Airport Taxis"), icon: TaxiaeroportsIcon },
                                        { value: "transportation", label: t("Transportation"), icon: TransportationsIcon },
                                        { value: "bicycles", label: t("Bicycles"), icon: VelosIcon },
                                        { value: "apartments", label: t("Apartments"), icon: ApartmentsIcon },
                                        { value: "offices", label: t("Offices"), icon: BureauxsIcon },
                                        { value: "shops", label: t("Shops"), icon: MagasinsIcon },
                                        { value: "houses", label: t("Houses"), icon: MaisonsIcon },
                                        { value: "riads", label: t("Riads"), icon: RiadsIcon },
                                        { value: "lands", label: t("Lands"), icon: TerrainsIcon },
                                        { value: "villas", label: t("Villas"), icon: VillasIcon },
                                        { value: "services", label: t("Services"), icon: ServicesIcon },
                                        { value: "jobs", label: t("Jobs"), icon: JobsIcon },
                                        { value: "audio", label: t("Audio"), icon: AudiosIcon },
                                        { value: "cameras", label: t("Cameras"), icon: CamerasIcon },
                                        { value: "chargers", label: t("Chargers"), icon: ChargersIcon },
                                        { value: "drones", label: t("Drones"), icon: DronesIcon },
                                        { value: "gaming", label: t("Gaming"), icon: GamingsIcon },
                                        { value: "laptops", label: t("Laptops"), icon: LaptopsIcon },
                                        { value: "lighting", label: t("Lighting"), icon: LightingsIcon },
                                        { value: "printers", label: t("Printers"), icon: PrintersIcon },
                                        { value: "routers", label: t("Routers"), icon: RoutersIcon },
                                        { value: "tablets", label: t("Tablets"), icon: TablettesIcon },
                                        { value: "electrical-tools", label: t("Electrical Tools"), icon: ElectricaltoolsIcon },
                                        { value: "excursions", label: t("Excursions"), icon: ExcursionsIcon },
                                        { value: "mechanical-tools", label: t("Mechanical Tools"), icon: MechanicaltoolsIcon },
                                        { value: "power-tools", label: t("Power Tools"), icon: PowertoolsIcon },
                                        { value: "pressure-washers", label: t("Pressure Washers"), icon: PressurewashersIcon },
                                        { value: "billiard", label: t("Billiard"), icon: BilliardsIcon },
                                        { value: "boxing", label: t("Boxing"), icon: BoxingsIcon },
                                        { value: "diving", label: t("Diving"), icon: DivingsIcon },
                                        { value: "football", label: t("Football"), icon: FootballsIcon },
                                        { value: "golf", label: t("Golf"), icon: GolfsIcon },
                                        { value: "hunting", label: t("Hunting"), icon: HuntingsIcon },
                                        { value: "gym", label: t("Gym"), icon: MusculationsIcon },
                                        { value: "surf", label: t("Surf"), icon: SurfsIcon },
                                        { value: "tennis", label: t("Tennis"), icon: TennisIcon },
                                        { value: "clothes", label: t("Clothes"), icon: ClothesIcon },
                                        { value: "jewelry", label: t("Jewelry"), icon: JewelrysIcon },
                                        { value: "activities", label: t("Activities"), icon: ActivitiesIcon },
                                        { value: "books", label: t("Books"), icon: LivresIcon },
                                        { value: "musical", label: t("Musical"), icon: MusicalsIcon },
                                        { value: "furniture", label: t("Furniture"), icon: FurnituresIcon },
                                        { value: "home-appliances", label: t("Home Appliances"), icon: HouseappliancesIcon },
                                        //{ value: "eclairage", label: t("Eclairage"), icon: EclairagesIcon },
                                        { value: "restaurants", label: t("Restaurants"), icon: MobiliersIcon },
                                        { value: "tours", label: t("Tours"), icon: ToursIcon },
                                        { value: "sound-systems", label: t("Sound Systems"), icon: SonorisationsIcon },
                                        { value: "tents", label: t("Tents"), icon: TentesIcon }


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
