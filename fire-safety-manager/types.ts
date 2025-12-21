export interface Extinguisher {
  id: number;
  code: string;
  location: string;
  type: string;
  capacity: string;
  lastRechargeDate: string;
  nextRechargeDate: string;
  needsHydroTest: boolean;
  lastHydroTestDate: string;
  nextHydroTestDate: string;
  status: 'active' | 'needs_recharge' | 'expired' | 'out_of_order' | string;
  notes: string;
}

export interface ImportPreviewItem {
  rowIndex: number;
  location: string;
  type: string;
  capacity: string;
  lastRechargeDate: string;
  needsHydroTest: boolean;
  lastHydroTestDate: string;
  notes: string;
  errors: string[];
  isValid: boolean;
}

export interface RiskForms {
  nfpa: {
    buildingArea: string;
    occupancyType: string;
    fireLoadDensity: string;
    travelDistance: string;
    sprinklerSystem: boolean;
    alarmSystem: boolean;
    emergencyLighting: boolean;
    exitSigns: boolean;
  };
  iso: {
    fireClass: string;
    buildingHeight: string;
    combustibleMaterials: string;
    electricalEquipment: string;
    chemicalStorage: boolean;
    ignitionSources: string;
    employeeTraining: string;
  };
  gretener: {
    fireLoad: string;
    combustibility: string;
    smokeProduction: string;
    toxicity: string;
    buildingHeight: string;
    fireCompartmentArea: string;
    evacuationRoutes: string;
    fireResistance: string;
  };
  dow: {
    materialFactor: string;
    generalProcessHazards: string;
    specialProcessHazards: string;
    fireProtection: string;
    materialIsolation: boolean;
    emergencyResponse: string;
  };
}

export interface BuildingData {
  buildingArea: string;
  buildingType: string;
  floors: string;
  occupants: string;
  hasHazardousMaterials: boolean;
  hasKitchen: boolean;
  electricalLoad: string;
  industryType: string;
  locations: any[];
}
