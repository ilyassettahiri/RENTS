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

import Eclairages from 'admin/listing/all/create-listing/components/ListingDetail/Eclairages';
import Mobiliers from 'admin/listing/all/create-listing/components/ListingDetail/Mobiliers';
import Tours from 'admin/listing/all/create-listing/components/ListingDetail/Tours';
import Excursions from 'admin/listing/all/create-listing/components/ListingDetail/Excursions';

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
const ExcursionsIcon = `${imagePath}/categories/Excursions.svg`;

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
  ExcursionsIcon,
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










function CreateListing() {
  const { t } = useTranslation();

  const navigate = useNavigate();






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


    const [lightingsData, setLightingsData] = useState({
      brandName: '',
      connectivity: [],
      includedAccessories: [],
      condition: '',
      colorTemperature: [],
      compatibility: [],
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



    const [scootersData, setScootersData] = useState({


      model: '',
      power: '',
      speed: '',


      condition: '',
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


    const [velosData, setVelosData] = useState({
      bikeType: '',
      seatpost: '',
      condition: '',
      storage: [],
      fork: '',
      gear: '',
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
    
    
   
    



    







  const [title, setTitle] = useState({
    text: "",
    error: false,
    textError: "",
  });



  const [address, setAddress] = useState({
    address: { value: "", error: false, textError: "" },
    city: { value: "Casablanca", error: false, textError: "" },
    country: { value: "Morocco", error: false, textError: "" },
    zip: { value: "", error: false, textError: "" },
  });


  const [pricing, setPricing] = useState({
    price: { value: "", error: false, textError: "" },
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
  

  const handleFilesChange = (files) => {
    const acceptedTypes = ["image/jpeg", "image/png", "image/tiff", "image/jpg", "image/webp", "image/gif"];
    const maxFileSize = 6 * 1024 * 1024; // 6 MB
  
    // Check if files are empty
    if (files.length === 0) {
      setFileError("Please select at least one file.");
      setSelectedFiles([]);
      return;
    }
  
    // Validate each file
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
  
      // Check file type
      if (!acceptedTypes.includes(file.type)) {
        setFileError(`Unsupported file type. Only the following types are allowed: jpg, png, gif, tiff, webp.`);
        setSelectedFiles([]);
        return;
      }
  
      // Check file size
      if (file.size > maxFileSize) {
        setFileError(`File size must be less than 6MB. "${file.name}" is too large.`);
        setSelectedFiles([]);
        return;
      }
    }
  
    // If all validations pass, set the selected files and clear any errors
    setFileError("");
    setSelectedFiles(files);
  };
  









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

   const updateExcursionsData = (field, value) => {
    setExcursionsData(prevData => ({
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
            return <Billiards onDataChange={updateBilliardsData} initialState={billiardsData} isOpen={false}/>;
          case 'boxing':
            return <Boxings onDataChange={updateBoxingsData} initialState={boxingsData} isOpen={false}/>;
          case 'diving':
            return <Divings onDataChange={updateDivingsData} initialState={divingsData} isOpen={false}/>;
          case 'football':
            return <Footballs onDataChange={updateFootballsData} initialState={footballsData} isOpen={false}/>;
          case 'golf':
            return <Golfs onDataChange={updateGolfsData} initialState={golfsData} isOpen={false}/>;
          case 'hunting':
            return <Huntings onDataChange={updateHuntingsData} initialState={huntingsData} isOpen={false}/>;
          case 'gym':
            return <Musculations onDataChange={updateMusculationsData} initialState={musculationsData} isOpen={false}/>;
          case 'surf':
            return <Surfs onDataChange={updateSurfsData} initialState={surfsData} isOpen={false}/>;
          case 'tennis':
            return <Tennis onDataChange={updateTennisData} initialState={tennisData} isOpen={false}/>;
          case 'audio':
            return <Audios onDataChange={updateAudiosData} initialState={audiosData} isOpen={false}/>;
          case 'cameras':
            return <Cameras onDataChange={updateCamerasData} initialState={camerasData} isOpen={false}/>;
          case 'chargers':
            return <Chargers onDataChange={updateChargersData} initialState={chargersData} isOpen={false}/>;
          case 'drones':
            return <Drones onDataChange={updateDronesData} initialState={dronesData} isOpen={false}/>;
          case 'gaming':
            return <Gamings onDataChange={updateGamingsData} initialState={gamingsData} isOpen={false}/>;
          case 'laptops':
            return <Laptops onDataChange={updateLaptopsData} initialState={laptopsData} isOpen={false}/>;
          case 'lighting':
            return <Lightings onDataChange={updateLightingsData} initialState={lightingsData} isOpen={false}/>;
          case 'printers':
            return <Printers onDataChange={updatePrintersData} initialState={printersData} isOpen={false}/>;
          case 'routers':
            return <Routers onDataChange={updateRoutersData} initialState={routersData} isOpen={false}/>;
          case 'tablets':
            return <Tablettes onDataChange={updateTablettesData} initialState={tablettesData} isOpen={false}/>;
          case 'eclairage':
            return <Eclairages onDataChange={updateEclairagesData} initialState={eclairagesData} isOpen={false}/>;
          case 'restaurants':
            return <Mobiliers onDataChange={updateMobiliersData} initialState={mobiliersData} isOpen={false}/>;
          case 'tours':
            return <Tours onDataChange={updateToursData} initialState={toursData} isOpen={false}/>;
          case 'sound-systems':
            return <Sonorisations onDataChange={updateSonorisationsData} initialState={sonorisationsData} isOpen={false}/>;
          case 'tents':
            return <Tentes onDataChange={updateTentesData} initialState={tentesData} isOpen={false} />;
          case 'clothes':
            return <Clothes onDataChange={updateClothesData} initialState={clothesData} isOpen={false}/>;
          case 'jewelry':
            return <Jewelrys onDataChange={updateJewelrysData} initialState={jewelrysData} isOpen={false}/>;
          case 'apartments':
            return <Apartments onDataChange={updateApartmentsData} initialState={apartmentsData} isOpen={false}/>;
          case 'offices':
            return <Bureauxs onDataChange={updateBureauxsData} initialState={bureauxsData} isOpen={false}/>;
          case 'shops':
            return <Magasins onDataChange={updateMagasinsData} initialState={magasinsData} isOpen={false}/>;
          case 'houses':
            return <Maisons onDataChange={updateMaisonsData} initialState={maisonsData} isOpen={false}/>;
          case 'riads':
            return <Riads onDataChange={updateRiadsData} initialState={riadsData} isOpen={false}/>;
          case 'lands':
            return <Terrains onDataChange={updateTerrainsData} initialState={terrainsData} isOpen={false}/>;
          case 'villas':
            return <Villas onDataChange={updateVillasData} initialState={villasData} isOpen={false}/>;
          case 'activities':
            return <Activities onDataChange={updateActivitiesData} initialState={activitiesData} isOpen={false}/>;
          case 'books':
            return <Livres onDataChange={updateLivresData} initialState={livresData} isOpen={false}/>;
          case 'musical':
            return <Musicals onDataChange={updateMusicalsData} initialState={musicalsData} isOpen={false}/>;
          case 'furniture':
            return <Furnitures onDataChange={updateFurnituresData} initialState={furnituresData} isOpen={false}/>;
          case 'home-appliances':
            return <Houseappliances onDataChange={updateHouseappliancesData} initialState={houseappliancesData} isOpen={false}/>;
          case 'electrical-tools':
            return <Electricaltools onDataChange={updateElectricaltoolsData} initialState={electricaltoolsData} isOpen={false}/>;
          case 'excursions':
            return <Excursions onDataChange={updateExcursionsData} initialState={excursionsData} isOpen={false}/>;
          case 'mechanical-tools':
            return <Mechanicaltools onDataChange={updateMechanicaltoolsData} initialState={mechanicaltoolsData} isOpen={false}/>;
          case 'power-tools':
            return <Powertools onDataChange={updatePowertoolsData} initialState={powertoolsData} isOpen={false}/>;
          case 'pressure-washers':
            return <Pressurewashers onDataChange={updatePressurewashersData} initialState={pressurewashersData} isOpen={false}/>;
          case 'services':
            return <Services onDataChange={updateServicesData} initialState={servicesData} isOpen={false}/>;
    
          case 'jobs':
              return <Jobs onDataChange={updateJobsData} initialState={jobsData} isOpen={false}/>;
        
          case 'boats':
    
          
            return <Boats onDataChange={updateBoatsData} initialState={boatsData} isOpen={false}/>;
          case 'trucks':
            return <Camions onDataChange={updateCamionsData} initialState={camionsData} isOpen={false}/>;
          case 'caravans':
            return <Caravans onDataChange={updateCaravansData} initialState={caravansData} isOpen={false}/>;
          case 'cars':
            return <Cars onDataChange={updateCarsData} initialState={carsData} isOpen={false}/>;
          case 'engins':
            return <Engins onDataChange={updateEnginsData} initialState={enginsData} isOpen={false}/>;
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
      case 'billiard':
        Object.keys(billiardsData).forEach(key => {
          formData.append(`data[attributes][billiards][${key}]`, billiardsData[key]);
        });
        break;
      case 'boxing':
        Object.keys(boxingsData).forEach(key => {
          formData.append(`data[attributes][boxings][${key}]`, boxingsData[key]);
        });
        break;
      // Add cases for other categories with their respective data objects
      case 'diving':
        Object.keys(divingsData).forEach(key => {
          formData.append(`data[attributes][divings][${key}]`, divingsData[key]);
        });
        break;
      case 'football':
        Object.keys(footballsData).forEach(key => {
          formData.append(`data[attributes][footballs][${key}]`, footballsData[key]);
        });
        break;
      case 'golf':
        Object.keys(golfsData).forEach(key => {
          formData.append(`data[attributes][golfs][${key}]`, golfsData[key]);
        });
        break;
      case 'hunting':
        Object.keys(huntingsData).forEach(key => {
          formData.append(`data[attributes][huntings][${key}]`, huntingsData[key]);
        });
        break;
      case 'gym':
        Object.keys(musculationsData).forEach(key => {
          formData.append(`data[attributes][musculations][${key}]`, musculationsData[key]);
        });
        break;
      case 'surf':
        Object.keys(surfsData).forEach(key => {
          formData.append(`data[attributes][surfs][${key}]`, surfsData[key]);
        });
        break;
      case 'tennis':
        Object.keys(tennisData).forEach(key => {
          formData.append(`data[attributes][tennis][${key}]`, tennisData[key]);
        });
        break;
      case 'audio':
        Object.keys(audiosData).forEach(key => {
          formData.append(`data[attributes][audios][${key}]`, audiosData[key]);
        });
        break;
      case 'cameras':
        Object.keys(camerasData).forEach(key => {
          formData.append(`data[attributes][cameras][${key}]`, camerasData[key]);
        });
        break;
      case 'chargers':
        Object.keys(chargersData).forEach(key => {
          formData.append(`data[attributes][chargers][${key}]`, chargersData[key]);
        });
        break;
      case 'drones':
        Object.keys(dronesData).forEach(key => {
          formData.append(`data[attributes][drones][${key}]`, dronesData[key]);
        });
        break;
      case 'gaming':
        Object.keys(gamingsData).forEach(key => {
          formData.append(`data[attributes][gamings][${key}]`, gamingsData[key]);
        });
        break;
      case 'laptops':
        Object.keys(laptopsData).forEach(key => {
          formData.append(`data[attributes][laptops][${key}]`, laptopsData[key]);
        });
        break;
      case 'lighting':
        Object.keys(lightingsData).forEach(key => {
          formData.append(`data[attributes][lightings][${key}]`, lightingsData[key]);
        });
        break;
      case 'printers':
        Object.keys(printersData).forEach(key => {
          formData.append(`data[attributes][printers][${key}]`, printersData[key]);
        });
        break;
      case 'routers':
        Object.keys(routersData).forEach(key => {
          formData.append(`data[attributes][routers][${key}]`, routersData[key]);
        });
        break;
      case 'tablets':
        Object.keys(tablettesData).forEach(key => {
          formData.append(`data[attributes][tablettes][${key}]`, tablettesData[key]);
        });
        break;
      case 'eclairage':
        Object.keys(eclairagesData).forEach(key => {
          formData.append(`data[attributes][eclairages][${key}]`, eclairagesData[key]);
        });
        break;
      case 'restaurants':
        Object.keys(mobiliersData).forEach(key => {
          formData.append(`data[attributes][mobiliers][${key}]`, mobiliersData[key]);
        });
        break;
      case 'tours':
        Object.keys(toursData).forEach(key => {
          formData.append(`data[attributes][tours][${key}]`, toursData[key]);
        });
        break;
      case 'sound-systems':
        Object.keys(sonorisationsData).forEach(key => {
          formData.append(`data[attributes][sonorisations][${key}]`, sonorisationsData[key]);
        });
        break;
      case 'tents':
        Object.keys(tentesData).forEach(key => {
          formData.append(`data[attributes][tentes][${key}]`, tentesData[key]);
        });
        break;
      case 'clothes':
        Object.keys(clothesData).forEach(key => {
          formData.append(`data[attributes][clothes][${key}]`, clothesData[key]);
        });
        break;
      case 'jewelry':
        Object.keys(jewelrysData).forEach(key => {
          formData.append(`data[attributes][jewelrys][${key}]`, jewelrysData[key]);
        });
        break;
      case 'apartments':
        Object.keys(apartmentsData).forEach(key => {
          formData.append(`data[attributes][apartments][${key}]`, apartmentsData[key]);
        });
        break;
      case 'offices':
        Object.keys(bureauxsData).forEach(key => {
          formData.append(`data[attributes][bureauxs][${key}]`, bureauxsData[key]);
        });
        break;
      case 'shops':
        Object.keys(magasinsData).forEach(key => {
          formData.append(`data[attributes][magasins][${key}]`, magasinsData[key]);
        });
        break;
      case 'houses':
        Object.keys(maisonsData).forEach(key => {
          formData.append(`data[attributes][maisons][${key}]`, maisonsData[key]);
        });
        break;
      case 'riads':
        Object.keys(riadsData).forEach(key => {
          formData.append(`data[attributes][riads][${key}]`, riadsData[key]);
        });
        break;
      case 'lands':
        Object.keys(terrainsData).forEach(key => {
          formData.append(`data[attributes][terrains][${key}]`, terrainsData[key]);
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
      case 'books':
        Object.keys(livresData).forEach(key => {
          formData.append(`data[attributes][livres][${key}]`, livresData[key]);
        });
        break;
      case 'musical':
        Object.keys(musicalsData).forEach(key => {
          formData.append(`data[attributes][musicals][${key}]`, musicalsData[key]);
        });
        break;
      case 'furniture':
        Object.keys(furnituresData).forEach(key => {
          formData.append(`data[attributes][furnitures][${key}]`, furnituresData[key]);
        });
        break;
      case 'home-appliances':
        Object.keys(houseappliancesData).forEach(key => {
          formData.append(`data[attributes][houseappliances][${key}]`, houseappliancesData[key]);
        });
        break;
      case 'electrical-tools':
        Object.keys(electricaltoolsData).forEach(key => {
          formData.append(`data[attributes][electricaltools][${key}]`, electricaltoolsData[key]);
        });
        break;
      case 'excursions':
        Object.keys(excursionsData).forEach(key => {
          formData.append(`data[attributes][excursions][${key}]`, excursionsData[key]);
        });
        break;
      case 'mechanical-tools':
        Object.keys(mechanicaltoolsData).forEach(key => {
          formData.append(`data[attributes][mechanicaltools][${key}]`, mechanicaltoolsData[key]);
        });
        break;
      case 'power-tools':
        Object.keys(powertoolsData).forEach(key => {
          formData.append(`data[attributes][powertools][${key}]`, powertoolsData[key]);
        });
        break;
      case 'pressure-washers':
        Object.keys(pressurewashersData).forEach(key => {
          formData.append(`data[attributes][pressurewashers][${key}]`, pressurewashersData[key]);
        });
        break;
      case 'services':
        Object.keys(servicesData).forEach(key => {
          formData.append(`data[attributes][services][${key}]`, servicesData[key]);
        });
        break;

      case 'jobs':
          Object.keys(jobsData).forEach(key => {
            formData.append(`data[attributes][jobs][${key}]`, jobsData[key]);
          });
          break;
      case 'boats':
        Object.keys(boatsData).forEach(key => {
          formData.append(`data[attributes][boats][${key}]`, boatsData[key]);
        });
        break;
      case 'trucks':
        Object.keys(camionsData).forEach(key => {
          formData.append(`data[attributes][camions][${key}]`, camionsData[key]);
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
      case 'engins':
        Object.keys(enginsData).forEach(key => {
          formData.append(`data[attributes][engins][${key}]`, enginsData[key]);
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
