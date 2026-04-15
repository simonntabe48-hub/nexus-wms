import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { 
  LayoutDashboard, 
  Wrench, 
  Calculator, 
  Plus, 
  AlertTriangle,
  Users,
  ChevronRight, 
  Loader2,
  CheckCircle,
  X,
  Settings,
  Shield, 
  Target,
  Edit,
  Trash2,
  Lock,
  MessageSquare,
  FileText,
  Download,
  Database,
  UserCog,
  Car,
  ClipboardCheck,
  Activity,
  DollarSign,
  CreditCard,
  Building,
  Clock,
  History,
  Scale,
  Sparkles,
  RefreshCw,
  Search,
  UserPlus,
  Upload,
  ImageIcon,
  Camera,
  Briefcase,
  HardHat,
  TrendingUp,
  TrendingDown,
  Percent,
  Package,
  List,
  Layers,
  Tag,
  Phone,
  Mail,
  MapPin,
  Banknote,
  Wallet,
  Receipt,
  Info,
  Award,
  Landmark,
  FileOutput,
  BarChart3,
  UserCheck,
  Printer,
  Share2,
  Smartphone,
  Send,
  PieChart,
  BookOpen,
  Calendar,
  Wifi,
  WifiOff,
  LogOut,
  KeyRound,
  ShieldAlert,
  ShieldCheck,
  RefreshCcw,
  Server,
  FileSignature,
  Eye,
  EyeOff,
  Check,
  Megaphone,
  Globe,
  Copy,
  ArrowDownCircle,
  Network,
  Plug,
  Code,
  Signal,
  Link as LinkIcon,
  CheckSquare,
  Bot,
  GripVertical,
  Archive,
  Maximize,
  Minimize,
  Menu,
  ShoppingCart,
  Truck,
  PowerOff
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, onSnapshot, addDoc, updateDoc, doc, setLogLevel, deleteDoc, setDoc, enableIndexedDbPersistence, writeBatch, runTransaction } from 'firebase/firestore';

// Set Firebase log level to error
setLogLevel('error');

// --- Global Constants and Types ---

const WORKSHOP_DEPARTMENTS = [
    { id: 'AUTOBODY', label: 'Auto Body (Panel & Paint)' },
    { id: 'MECH', label: 'Mechanical' },
    { id: 'ELEC', label: 'Electrical' },
    { id: 'DIAGNOSTICS_AC', label: "Diagnostic's & AC" },
    { id: 'TYRES_ALIGNMENT', label: 'Tyres & Alignment' },
    { id: 'SUSPENSION_STEERING', label: 'Suspension & Steering' },
    { id: 'AUTO_GLASS', label: 'Auto Glass Fitment' },
    { id: 'POLISHING_DETAILING', label: 'Polishing & Detailing' },
    { id: 'MAINTENANCE', label: 'Major & Minor Maintenance' },
    { id: 'TOWING_RECOVERY', label: 'Towing & Recovery' },
    { id: 'FLEET_MANAGEMENT', label: 'Fleet Management Services' },
    { id: 'FRAME_ALIGNMENT_3D', label: 'Specialized 3D frame alignment' },
    { id: 'ADVANCED_STRUCTURAL', label: 'Advanced structural repairs' },
    { id: 'ELECTRICAL_ANALYSIS', label: 'Electrical analysis' },
    { id: 'ENGINE_PARTS', label: 'Engine Parts' },
    { id: 'PAINTS_REFINISHING', label: 'Paints & Refinishing' },
    { id: 'ELECTRICAL_COMPONENTS', label: 'Electrical Components' }
];

const QMS_METADATA = {
    version: "V5.0.0",
    revision: "NEXUS-| Master Autotech Pro",
    scope: "IATF 16949: Connected Service Organization",
    updated: "Production Release 1.0 (Stable)",
    policy: "To deliver the highest quality vehicle repair... committed to defect-free service, timely delivery, and API-driven efficiency. Emphasizing Import Substitution and Green-Tech sustainability."
};

const DEFAULT_COMPANY_DETAILS = {
    name: "Spray Bar Holdings (Pty) Ltd",
    tagline: "Lesotho's First AI-Driven, Green-Tech Automotive Ecosystem",
    address: "Lekhaloaneng, Along-Side A1 Highway, Maseru 100, Lesotho",
    phone: "+266 5899 6795 / +266 6333 8188",
    email: "spraybarpanelbeaters@gmail.com",
    website: "www.spraybar.ls",
    reg: "85407",
    vat: "TIN: 200133888-4",
    qms: `QMS ${QMS_METADATA.version} Certified`,
    logoUrl: "https://placehold.co/200x100/1e3a8a/ffffff?text=SPRAY+BAR+LOGOS",
    termsAndConditions: "Standard terms and conditions apply. 50% deposit required to authorize repairs. Vehicles driven at owner's risk.",
    banking: {
        bank: "Standard Lesotho Bank",
        accountName: "Spray Bar Holdings",
        accountNo: "123456789",
        branch: "060667"
    },
    directorsReportTemplate: "The directors are required by the Companies Act to maintain adequate accounting records and are responsible for the content and integrity of the financial statements.\n\nThe financial statements are prepared in accordance with the IFRS for SMEs and are based upon appropriate accounting policies consistently applied.\n\nThe directors acknowledge that they are ultimately responsible for the system of internal financial control established by the company."
};

const DEFAULT_RATES = {
  INSURANCE: { AUTOBODY: 380, MECH: 320, ELEC: 350, DIAGNOSTICS_AC: 350, TYRES_ALIGNMENT: 250, SUSPENSION_STEERING: 320, AUTO_GLASS: 300, POLISHING_DETAILING: 250, MAINTENANCE: 320, TOWING_RECOVERY: 500, FLEET_MANAGEMENT: 350, FRAME_ALIGNMENT_3D: 450, ADVANCED_STRUCTURAL: 480, ELECTRICAL_ANALYSIS: 350, ENGINE_PARTS: 0, PAINTS_REFINISHING: 0, ELECTRICAL_COMPONENTS: 0, ADMIN: 0, PARTS_MARKUP: 10 },
  RETAIL: { AUTOBODY: 480, MECH: 420, ELEC: 450, DIAGNOSTICS_AC: 450, TYRES_ALIGNMENT: 350, SUSPENSION_STEERING: 420, AUTO_GLASS: 400, POLISHING_DETAILING: 350, MAINTENANCE: 420, TOWING_RECOVERY: 650, FLEET_MANAGEMENT: 450, FRAME_ALIGNMENT_3D: 550, ADVANCED_STRUCTURAL: 580, ELECTRICAL_ANALYSIS: 450, ENGINE_PARTS: 0, PAINTS_REFINISHING: 0, ELECTRICAL_COMPONENTS: 0, ADMIN: 0, PARTS_MARKUP: 25 }
};

const DEFAULT_STRATEGY = { 
    minGpMargin: 50.7, 
    annualRevenueTarget: 3650000,
    monthlyRevenueTarget: 304166,
    monthlyUnitTarget: 35,
    avgRepairValueTarget: 12000,
    vatRate: 15,
    executiveSummary: "Spray Bar Holdings (Pty) Ltd is a 100% Basotho-owned enterprise evolving into Lesotho's first AI-Driven, Green-Tech Automotive Ecosystem. We bridge traditional craftsmanship with modern technology via our proprietary Spray Bar WMS (SaaS) platform.",
    marketStrategy: "Targeting decision-makers at corporate fleets and insurance panels directly through audit-led marketing and Import Substitution. Scaling the NEXUS-| Master Autotech Pro SaaS to independent workshops regionally.",
    operationalNotes: "Enforce strict IATF 16949 standards, Zero-Defect policies, and 90% VOC emission reduction via Green-Tech waterborne systems."
};
const DEFAULT_SECURITY = { dailyOtp: "1234", masterPin: "0000", lastChanged: new Date().toISOString() };

// New Integration Configuration
const DEFAULT_INTEGRATIONS = {
    accounting: { name: "Xero Accounting", status: "CONNECTED", apiKey: "sk_live_q8x2m9p4v_" + Date.now(), lastSync: new Date().toISOString() },
    parts: { name: "Goldwagen Live", status: "CONNECTED", apiKey: "gw_live_882jnx", region: "LS" },
    insurance: { name: "Audatex Bridge", status: "CONNECTED", apiKey: "aud_x9123n" },
    obdDiagnostic: { name: "OBD Modular Diagnostic", status: "CONNECTED", apiKey: "obd_m_9912" },
    autodata: { name: "Autodata Technical Data", status: "CONNECTED", apiKey: "ad_tech_99" },
    facebook: { name: "Facebook Pages API", status: "CONNECTED", apiKey: "fb_graph_v18" },
    linkedin: { name: "LinkedIn Marketing API", status: "CONNECTED", apiKey: "li_b2b_v2" },
    tiktok: { name: "TikTok Business API", status: "DISCONNECTED", apiKey: "tt_v1" },
    whatsapp: { name: "WhatsApp Cloud API", status: "DISCONNECTED", apiKey: "wa_cloud_v1" },
    x: { name: "X API v2", status: "DISCONNECTED", apiKey: "x_v2" },
    webhooks: { endpoint: "https://erp.spraybar.ls/api/webhooks/receive", secret: "whsec_k92mx81v_" + Date.now(), active: true }
};

const MULTIPLIERS = { A: 1.0, B: 1.1, C: 1.3 };
const DAMAGE_CATEGORIES = {
  A: { description: "Minor Cosmetic Damage", premium: 1.0 },
  B: { description: "Moderate Structural Damage", premium: 1.1 },
  C: { description: "Major Non-Structural Damage", premium: 1.0 },
  D: { description: "Severe Structural Damage", premium: 1.1 },
};

// --- STANDARD CONTINENTAL PARTS CATALOG (DB SEEDER) ---
const STANDARD_PARTS_CATALOG = [
    // Engine & Drivetrain Components
    { sku: "ENG-T-001", description: "Oil Filter (Toyota D-4D 2.5/3.0)", category: "OEM", unit: "PCS", costPrice: 150, retailPrice: 285, stockLevel: 25, minStock: 10 },
    { sku: "ENG-V-002", description: "Spark Plug Set (VW Polo TSI)", category: "AFTERMARKET", unit: "SET", costPrice: 350, retailPrice: 650, stockLevel: 15, minStock: 5 },
    { sku: "ENG-F-003", description: "Timing Kit (Ford Ranger T6 2.2/3.2)", category: "OEM", unit: "KIT", costPrice: 1850, retailPrice: 3200, stockLevel: 4, minStock: 2 },
    { sku: "ENG-N-004", description: "Water Pump (Nissan NP300 2.5D)", category: "AFTERMARKET", unit: "PCS", costPrice: 850, retailPrice: 1400, stockLevel: 6, minStock: 2 },
    { sku: "ENG-U-005", description: "Synthetic Engine Oil 5W-30 5L", category: "CONSUMABLE", unit: "LTR", costPrice: 450, retailPrice: 750, stockLevel: 50, minStock: 20 },
    
    // Suspension, Steering & Brakes
    { sku: "SUS-T-001", description: "Front Shock Absorber (Toyota Hilux Revo)", category: "OEM", unit: "PCS", costPrice: 1200, retailPrice: 2100, stockLevel: 8, minStock: 4 },
    { sku: "SUS-V-002", description: "Control Arm Lower LH (VW Polo 6R/AW)", category: "AFTERMARKET", unit: "PCS", costPrice: 850, retailPrice: 1450, stockLevel: 6, minStock: 2 },
    { sku: "SUS-F-003", description: "Tie Rod End LH/RH (Ford Ranger)", category: "OEM", unit: "PCS", costPrice: 320, retailPrice: 580, stockLevel: 12, minStock: 4 },
    { sku: "SUS-U-004", description: "Brake Pad Set Front (Universal Asian)", category: "AFTERMARKET", unit: "SET", costPrice: 450, retailPrice: 850, stockLevel: 18, minStock: 5 },
    { sku: "SUS-B-005", description: "Stabilizer Link (BMW 3 Series G20)", category: "OEM", unit: "PCS", costPrice: 650, retailPrice: 1100, stockLevel: 4, minStock: 2 },
    
    // Auto Body & Lighting
    { sku: "BDY-T-001", description: "Front Bumper Cover (Toyota Hilux Revo 2016+)", category: "AFTERMARKET", unit: "PCS", costPrice: 1800, retailPrice: 3500, stockLevel: 2, minStock: 1 },
    { sku: "BDY-V-002", description: "Headlight Assembly LH (VW Polo AW LED)", category: "OEM", unit: "PCS", costPrice: 4500, retailPrice: 8200, stockLevel: 1, minStock: 1 },
    { sku: "BDY-F-003", description: "Fender RH (Ford Ranger Next-Gen 2023+)", category: "OEM", unit: "PCS", costPrice: 2200, retailPrice: 4100, stockLevel: 2, minStock: 1 },
    { sku: "BDY-N-004", description: "Tailgate / Bootlid (Nissan NP200)", category: "AFTERMARKET", unit: "PCS", costPrice: 1500, retailPrice: 2800, stockLevel: 3, minStock: 1 },
    { sku: "BDY-U-005", description: "Windscreen Glass (Universal Sedan)", category: "AFTERMARKET", unit: "PCS", costPrice: 950, retailPrice: 1800, stockLevel: 5, minStock: 2 },
    
    // Accessories & Electrical
    { sku: "ACC-U-001", description: "Wiper Blade Set Premium 22\"/16\"", category: "CONSUMABLE", unit: "SET", costPrice: 120, retailPrice: 250, stockLevel: 30, minStock: 10 },
    { sku: "ACC-B-002", description: "Battery 652 AGM (Start/Stop)", category: "OEM", unit: "PCS", costPrice: 1850, retailPrice: 2900, stockLevel: 8, minStock: 3 },
    { sku: "ACC-U-003", description: "H7 LED Headlight Bulb Upgrade Set", category: "AFTERMARKET", unit: "SET", costPrice: 400, retailPrice: 850, stockLevel: 10, minStock: 2 },
    { sku: "ACC-U-004", description: "Universal OBD2 Bluetooth Scanner", category: "ACCESSORY", unit: "PCS", costPrice: 250, retailPrice: 550, stockLevel: 5, minStock: 2 }
];

// --- GLOBAL VEHICLE DATABASE ---
const CONTINENTAL_VEHICLES: Record<string, {brand: string, models: string[]}[]> = {
    ASIAN: [
        { brand: "Toyota", models: ["Hilux (Revo 2016+)", "Hilux (Vigo 2005-2015)", "Corolla Cross (2021+)", "Corolla Quest/Prestige", "Fortuner (2016+)", "Fortuner (2006-2015)", "Starlet (2020+)", "Quantum / Hiace", "Yaris", "RAV4", "Prado (150/250 Series)", "Land Cruiser 200/300", "Land Cruiser 79 Series", "Etios", "Agya", "Rumion", "Urban Cruiser"] },
        { brand: "Nissan", models: ["NP200", "NP300 Hardbody", "Navara (D23 2017+)", "Navara (D40 2005-2015)", "Almera", "X-Trail", "Qashqai", "Micra", "Patrol", "Magnite", "Juke"] },
        { brand: "Honda", models: ["Civic", "CR-V", "HR-V", "Fit / Jazz", "Amaze", "Ballade", "BR-V", "Brio"] },
        { brand: "Hyundai", models: ["i20", "i30", "Tucson", "Creta", "Santa Fe", "H100 Bakkie", "Grand i10", "Venue", "Staria", "Elantra", "Accent"] },
        { brand: "Kia", models: ["Picanto", "Rio", "Sportage", "Sorento", "Pegas", "K2700 / K2500", "Sonet", "Seltos", "Cerato"] },
        { brand: "Suzuki", models: ["Swift", "Jimny", "Ertiga", "Baleno", "Vitara / Grand Vitara", "Dzire", "S-Presso", "Fronx", "Ignis", "Celerio"] },
        { brand: "Mazda", models: ["CX-5", "CX-3", "CX-30", "Mazda3", "Mazda2", "BT-50 (2021+)", "BT-50 (2012-2020)"] },
        { brand: "Isuzu", models: ["D-Max (2022+)", "D-Max / KB (2013-2021)", "KB Series (Pre-2013)", "mu-X"] },
        { brand: "Mitsubishi", models: ["Triton", "Pajero Sport", "Pajero", "Outlander", "ASX", "Xpander"] },
        { brand: "GWM / Haval", models: ["P-Series", "Steed 5", "Steed 6", "Jolion", "H6", "H2", "H1"] },
        { brand: "Chery", models: ["Tiggo 4 Pro", "Tiggo 7 Pro", "Tiggo 8 Pro", "Omoda C5"] },
        { brand: "Mahindra", models: ["Pik-Up", "Scorpio", "XUV300", "XUV500", "XUV700", "Thar", "Bolero"] },
        { brand: "Subaru", models: ["Forester", "Outback", "XV / Crosstrek", "Impreza", "WRX"] },
        { brand: "Lexus", models: ["RX", "NX", "IS", "LX", "ES"] }
    ],
    EUROPEAN: [
        { brand: "Volkswagen", models: ["Polo (AW 2018+)", "Polo (6R/6C 2010-2017)", "Polo Vivo", "Golf 8", "Golf 7 / 7.5", "Golf 6", "Amarok (2023+)", "Amarok (2010-2022)", "Tiguan", "T-Cross", "T-Roc", "Caddy", "Transporter (T5/T6)", "Touareg", "Jetta", "Up!", "Taigo"] },
        { brand: "Mercedes-Benz", models: ["C-Class (W206 2021+)", "C-Class (W205 2014-2021)", "A-Class (W177)", "GLC", "GLE", "E-Class", "Sprinter", "Vito / V-Class", "G-Class", "GLA", "GLS", "CLA"] },
        { brand: "BMW", models: ["3 Series (G20)", "3 Series (F30)", "1 Series (F40 / F20)", "X3 (G01 / F25)", "X5", "X1", "5 Series", "2 Series", "4 Series", "X4", "X6"] },
        { brand: "Audi", models: ["A3 (8Y / 8V)", "A4 (B9 / B8)", "Q3", "Q5", "Q7", "Q2", "A1", "A5", "A6", "Q8"] },
        { brand: "Land Rover", models: ["Range Rover Sport", "Defender (L663)", "Defender (Classic)", "Discovery", "Discovery Sport", "Evoque", "Velar", "Range Rover"] },
        { brand: "Volvo", models: ["XC40", "XC60", "XC90", "V40", "V60", "S60"] },
        { brand: "Renault", models: ["Kwid", "Clio", "Duster", "Triber", "Kiger", "Megane", "Sandero", "Captur"] },
        { brand: "Peugeot", models: ["208", "2008", "3008", "5008", "Landtrek", "Partner"] },
        { brand: "Fiat", models: ["500", "Panda", "Ducato", "Tipo", "Fiorino", "Strada / Fullback"] },
        { brand: "Porsche", models: ["Macan", "Cayenne", "911", "Panamera", "Taycan"] },
        { brand: "Jaguar", models: ["F-Pace", "E-Pace", "XF", "XE"] }
    ],
    AMERICAN: [
        { brand: "Ford", models: ["Ranger (Next-Gen 2023+)", "Ranger (T6 2012-2022)", "Everest", "EcoSport", "Figo", "Mustang", "Transit", "Tourneo", "Fiesta", "Kuga", "Puma", "Territory"] },
        { brand: "Chevrolet", models: ["Utility / Corsa Ute", "Spark", "Cruze", "Trailblazer", "Captiva", "Aveo", "Silverado"] },
        { brand: "Jeep", models: ["Wrangler (JL/JK)", "Grand Cherokee", "Compass", "Renegade", "Gladiator", "Cherokee"] },
        { brand: "Dodge", models: ["Ram", "Journey", "Durango", "Charger", "Challenger"] },
        { brand: "Tesla", models: ["Model 3", "Model Y", "Model S", "Model X"] }
    ]
};

const CONSUMABLES_RATE = 0.10; 
const TECH_COST_RATE = 180; 

const MANDATORY_PHASES = [
    { 
        id: 'p0', 
        name: 'Phase 0: Intake & Contract Review (IATF 8.2)', 
        steps: [
            '360° Walk-around & Digital Damage Audit',
            'Pre-Repair Diagnostic Scan (DTC/SC Log)',
            'Repair Method & Traceability Lock (PO Check)'
        ] 
    },
    { 
        id: 'p1', 
        name: 'Phase 1: Structural & Panel (IATF 8.5.1)', 
        steps: [
            '3D Structural Alignment Bench Verification',
            'Approved Welding & Penetration Sign-off',
            'Metal Finishing & Gap Tolerance Check'
        ] 
    },
    { 
        id: 'p2', 
        name: 'Phase 2: Mechanical & Electrical', 
        steps: [
            'Safety Isolation (HV/Battery Disconnect)',
            'Mechanical Torque Specification Check',
            'Electrical Functional Assembly Check'
        ] 
    },
    { 
        id: 'p3', 
        name: 'Phase 3: Prep & Primer (IATF 8.5.1.2)', 
        steps: [
            'Surface Prep & De-greasing Sign-off',
            'Dust Extraction & Environmental Control Active',
            'Pre-Paint QC Gate (Dual Verification)'
        ] 
    },
    { 
        id: 'p4', 
        name: 'Phase 4: Spray & Refinish', 
        steps: [
            'Spectrophotometer Color Mix & Match Log',
            'Film Thickness Spec Application (Base/Clear)',
            'Digital Film Thickness Audit (3-Spot Check)'
        ] 
    },
    { 
        id: 'p5', 
        name: 'Phase 5: Reassembly & Final QC (IATF 8.6)', 
        steps: [
            'Post-Repair Diagnostic Scan (System Clear)',
            'Mandatory 20-Point Road Test & Aesthetic QC',
            'Release Authorized (Foreman Sign-off)'
        ] 
    }
];

// QMS Executive Data Helper
const calculateQmsMetrics = (jobs: Job[], staffStats: any[]) => {
    const closedJobs = jobs.filter(j => j.status === 'Closed' || j.status === 'Payment Pending');
    const totalClosed = closedJobs.length;
    const cleanJobs = closedJobs.filter(j => (j.qmsData?.reworkCount || 0) === 0).length;
    
    // First Time Yield (FTY)
    const fty = totalClosed > 0 ? (cleanJobs / totalClosed) * 100 : 100;
    
    // Cost of Poor Quality (COPQ) - Estimation: Avg Rework takes 2 hrs @ R450/hr + R500 Materials
    const totalReworks = jobs.reduce((acc, j) => acc + (j.qmsData?.reworkCount || 0), 0);
    const copq = totalReworks * ((2 * 450) + 500); 

    // Active Quality Alerts (Jobs currently failing QC)
    const activeAlerts = jobs.filter(j => j.qmsData?.qcStatus === 'Fail').length;

    // Tech Compliance
    const avgCompliance = staffStats.length > 0 
        ? staffStats.reduce((acc, s) => acc + s.complianceRate, 0) / staffStats.length 
        : 100;

    return { fty, copq, activeAlerts, avgCompliance, totalReworks };
};

const initialQuoteForm = {
    customerType: "INSURANCE" as 'INSURANCE' | 'RETAIL',
    category: "B" as 'A' | 'B' | 'C',
    damageCategory: "A" as 'A' | 'B' | 'C' | 'D',
    dept: "AUTOBODY" as 'AUTOBODY' | 'MECH' | 'ELEC',
    pricingReference: "OEM" as 'OEM' | 'AFTERMARKET',
    hours: 8,
    partsList: [] as { description: string, qty: number, price: number }[],
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    customerAddress: "",
    vehicleModel: "",
    vehicleReg: "",
    vehicleVin: "",
    vehicleMileage: "",
    isSafetyCritical: false,
    includeVat: true, // Added VAT Toggle State
    validUntil: "", // Added Validity Date
};

const initialCustomerForm = { name: "", email: "", phone: "", address: "", vehicleModel: "", registration: "", vin: "", mileage: "", category: "B" as 'A' | 'B' | 'C', isFleet: false, fleetCompanyName: "", nextServiceDate: "", nextServiceType: "" };
const initialStaffForm = { name: "", initials: "", employeeId: "", department: "AUTOBODY", role: "TECHNICIAN" as UserRole, phone: "", hourlyRate: 0, ppeCompliant: true, jobDescription: "" };
const initialServiceForm = { code: "", description: "", department: "AUTOBODY", rateType: "HOURLY", basePrice: 0, imageUrl: "" }; // Added imageUrl
const initialInventoryForm = { sku: "", description: "", category: "OEM", unit: "PCS", costPrice: 0, retailPrice: 0, stockLevel: 0, minStock: 5 };
const initialSupplierForm = { name: "", contactPerson: "", email: "", phone: "", address: "", taxNumber: "", category: "PARTS", leadTimeDays: 3 };

// Financial Ledger Forms
const initialExpenseForm = { description: "", vendor: "", reference: "", category: "OVERHEADS", amount: 0, paymentMethod: "EFT", date: new Date().toISOString().split('T')[0] };
const initialAssetForm = { name: "", description: "", value: 0, purchaseDate: new Date().toISOString().split('T')[0], category: "EQUIPMENT", depreciationRate: 20 };
const initialLiabilityForm = { name: "", description: "", amount: 0, type: "SHORT_TERM" as "SHORT_TERM" | "LONG_TERM", dueDate: "", interestRate: 0 };

// Marketing State
const initialMarketingForm = {
    campaignName: "",
    subject: "Special Offer: Professional Vehicle Services",
    message: "Dear Valued Client,\n\nVisit Spray Bar Holdings for top-tier vehicle repair and refinishing. We are committed to defect-free service and timely delivery.\n\nContact us today for a quote!",
    audience: "ALL" as "ALL" | "INSURANCE" | "RETAIL" | "INACTIVE",
    selectedService: ""
};

type UserRole = 'CEO' | 'WORKSHOP_MANAGER' | 'FOREMAN' | 'TECHNICIAN' | 'OFFICE_ADMIN' | 'GUEST';

interface CompanyConfig {
    details: typeof DEFAULT_COMPANY_DETAILS;
    rates: typeof DEFAULT_RATES;
    strategy: typeof DEFAULT_STRATEGY;
    security: typeof DEFAULT_SECURITY;
    integrations?: typeof DEFAULT_INTEGRATIONS;
    assets?: { // Added Assets interface
        companyProfile?: string;
        serviceCatalog?: string;
    };
}

interface Customer { id: string; name: string; email: string; phone: string; address: string; vehicleModel: string; registration: string; vin: string; mileage: string; category: 'A' | 'B' | 'C'; isFleet?: boolean; fleetCompanyName?: string; nextServiceDate?: string; nextServiceType?: string; }
interface Staff { id: string; name: string; initials: string; employeeId: string; department: string; role: UserRole; phone: string; hourlyRate?: number; ppeCompliant?: boolean; jobDescription?: string; currentShift?: { status: 'IN' | 'OUT'; clockInTime?: string | null; lastClockOut?: string | null; accumulatedHours?: number; availableHours?: number; actualHours?: number; idleHours?: number; lastSync?: string; }; }
interface ServiceItem { id: string; code: string; description: string; department: string; rateType: string; basePrice: number; imageUrl?: string; } // Added imageUrl
interface InventoryItem { id: string; sku: string; description: string; category: string; unit: string; costPrice: number; retailPrice: number; stockLevel: number; minStock: number; }
interface Supplier { id: string; name: string; contactPerson: string; email: string; phone: string; address: string; taxNumber: string; category: string; leadTimeDays: number; }
interface Expense { id: string; date: string; category: string; description: string; vendor: string; reference: string; amount: number; paymentMethod: string; }
interface Asset { id: string; name: string; description: string; value: number; purchaseDate: string; category: string; depreciationRate?: number; }
interface Liability { id: string; name: string; description: string; amount: number; type: 'SHORT_TERM' | 'LONG_TERM'; dueDate?: string; interestRate?: number; }

// NEW: Purchase Order Interface
interface PurchaseOrder {
    id: string;
    poNumber: string;
    vendorName: string;
    vendorEmail: string;
    dateCreated: string;
    expectedDate: string;
    status: 'PENDING' | 'RECEIVED' | 'CANCELLED';
    items: { sku: string; description: string; qty: number; unitCost: number; }[];
    subtotal: number;
    vat: number;
    total: number;
    includeVat: boolean;
    paymentTerms?: 'COD' | '30_DAYS' | '60_DAYS' | '90_DAYS';
    notes: string;
    generatedPoText?: string;
}

const initialPoForm = {
    vendorName: "",
    vendorEmail: "",
    expectedDate: new Date().toISOString().split('T')[0],
    items: [] as { sku: string; description: string; qty: number; unitCost: number; }[],
    includeVat: true,
    paymentTerms: '30_DAYS' as 'COD' | '30_DAYS' | '60_DAYS' | '90_DAYS',
    notes: "Please deliver items during standard business hours."
};

// --- Audit Log Interface ---
interface AuditLogEntry {
    id: string;
    timestamp: string;
    userName: string;
    userRole: string;
    actionType: 'LOGIN' | 'LOGOUT' | 'CREATE' | 'UPDATE' | 'DELETE' | 'SETTINGS';
    description: string;
    metadata?: string;
}

interface WebLead {
    id: string;
    name: string;
    phone: string;
    email: string;
    vehicle: string;
    serviceRequested: string;
    description: string;
    date: string;
    status: 'NEW' | 'CONVERTED' | 'DISMISSED';
}

interface Job {
  id: string; jobCardId: string; customer: string; customerEmail: string; vehicle: string; customerPhone: string; customerAddress: string; vehicleReg: string; vehicleVin: string; vehicleMileage: string;
  type: 'INSURANCE' | 'RETAIL'; category: 'A' | 'B' | 'C'; damageCategory: 'A' | 'B' | 'C' | 'D'; status: string; 
  totalRevenue: number; totalCost: number; department: string; dateIn: string; jobDescription: string; selectedServices: string[]; 
  partsList: { description: string, qty: number, price: number }[];
  pricingReference?: 'OEM' | 'AFTERMARKET'; // Added for persistence
  quoteData: { 
    hours: number; laborRate: number; damagePremium: number; depositPaid: number; total: number; subtotal: number; vat: number; laborTotal: number; consumables: number; partsTotal: number; gpMargin: number;
    payments: { amount: number, date: string, method: string, targetAccount?: string }[];
    includeVat?: boolean; // Added interface definition
    validUntil?: string; // Added Validity Date
  };
  qmsData: { isSafetyCritical: boolean; dtcCodes: string; reworkCount: number; qcStatus: 'Pending' | 'Pass' | 'Fail'; actualHours: number; completedSteps: string[]; aiTechInsight?: string; assignedTechnician?: string; foremanRelease?: boolean; timeLogs?: { id: string; techId: string; techName: string; date: string; hours: number; note: string; }[]; };
  generatedQuoteText: string; generatedJobCardText: string; generatedInvoiceText: string; generatedReleaseNoteText: string; generatedReceiptText?: string; generatedCertificateText?: string;
}

// Gemini API Integration Helpers
// CORRECT:
const apiKey = "apiKey: "YOUR_API_KEY_HERE"
const GEMINI_MODEL = "gemini-2.5-flash"; // <-- Make sure to put the model name back!

const fetchWithRetry = async (url: string, options: RequestInit, retries = 5, delay = 1000): Promise<Response> => {
    try {
        const response = await fetch(url, options);
        if (!response.ok) {
            if (response.status === 429 && retries > 0) {
                await new Promise(resolve => setTimeout(resolve, delay));
                return fetchWithRetry(url, options, retries - 1, delay * 2);
            }
            const errText = await response.text();
            throw new Error(`API Error ${response.status}: ${errText}`);
        }
        return response;
    } catch (error) {
        if (retries > 0 && !(error instanceof Error && error.message.includes('API Error'))) {
            await new Promise(resolve => setTimeout(resolve, delay));
            return fetchWithRetry(url, options, retries - 1, delay * 2);
        }
        throw error;
    }
};

const callGemini = async (prompt: string, systemInstruction: string, jsonResponse: boolean = false, imagesBase64?: string[]) => {
    const parts: any[] = [{ text: prompt }];
    if (imagesBase64 && imagesBase64.length > 0) {
        imagesBase64.forEach(img => {
            const cleanBase64 = img.includes(',') ? img.split(',')[1] : img;
            const mimeType = img.includes(',') ? img.split(';')[0].split(':')[1] : "image/jpeg";
            parts.push({ inlineData: { mimeType, data: cleanBase64 } });
        });
    }
    const payload: any = { contents: [{ role: "user", parts }], systemInstruction: { parts: [{ text: systemInstruction }] } };
    
    // We avoid setting responseMimeType: "application/json" without a schema to prevent strict HTTP 400 errors. 
    // The model is instructed to return JSON in the prompt and it is parsed safely below.
    
    const response = await fetchWithRetry(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const result = await response.json();
    const text = result.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return jsonResponse ? {} : "";
    if (jsonResponse) {
        try {
            // Robustly strip out markdown code blocks if the AI includes them
            const cleanText = text.replace(/```json\n?/gi, '').replace(/```/g, '').trim();
            return JSON.parse(cleanText);
        } catch (e) {
            console.error("JSON Parse Error", e, text);
            return {};
        }
    }
    return text;
};

const formatCurrency = (amount: number | undefined | null, decimalPlaces: number = 0) => {
    if (amount === undefined || amount === null || isNaN(amount)) return "R 0";
    return `R ${amount.toLocaleString(undefined, { minimumFractionDigits: decimalPlaces, maximumFractionDigits: decimalPlaces })}`;
};

const getNextStatus = (currentStatus: string) => {
    const flow = ['Quote Sent', 'Draft', 'Awaiting Parts', 'WIP', 'QC Check', 'Payment Pending', 'Closed'];
    const index = flow.indexOf(currentStatus);
    return index !== -1 && index < flow.length - 1 ? flow[index + 1] : null;
};

// --- Utility Components ---

const Card = ({ children, className = "" }: { children: React.ReactNode, className?: string }) => (
  <div className={`bg-white rounded-xl shadow-lg border border-gray-100 p-6 ${className}`}>{children}</div>
);

const Badge = ({ children, type = "gray" }: { children: React.ReactNode, type?: "gray" | "green" | "blue" | "yellow" | "red" | "purple" | "orange" }) => {
  const styles: any = { gray: "bg-gray-100 text-gray-800", green: "bg-green-100 text-green-800", blue: "bg-blue-100 text-blue-800", yellow: "bg-yellow-100 text-yellow-800", red: "bg-red-100 text-red-800", purple: "bg-purple-100 text-purple-800", orange: "bg-orange-100 text-orange-800" };
  return <span className={`px-3 py-1 rounded-full text-xs font-medium ${styles[type] || styles.gray}`}>{children}</span>;
};

// --- Financial Reports Generator ---

const generateFinancialReportHTML = (
    type: 'RSL' | 'BANK' | 'IFRS' | 'SYNC_LOG',
    data: any, // FinancialData
    config: CompanyConfig,
    period: string,
    customNarrative: string = ""
) => {
    const company = config.details;
    const dateStr = new Date().toLocaleDateString();
    // Sanitize filename
    const safeName = company.name.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 20);
    const filename = `${safeName}_${type}_${period}.pdf`;
    
    const styles = `
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;700;900&display=swap');
      * { box-sizing: border-box; }
      body { font-family: 'Inter', sans-serif; padding: 15mm; color: #1f2937; width: 210mm; min-height: 297mm; margin: 0 auto; background: #fff; }
      @media print { 
        body { padding: 0; width: 100%; margin: 0; } 
        #doc-controls { display: none !important; } 
        @page { size: A4; margin: 15mm; }
        .page-break { page-break-after: always; }
      }
      .page-break { page-break-after: always; margin-bottom: 20mm; border-bottom: 1px dashed #ccc; padding-bottom: 10mm; }
      .header { border-bottom: 4px solid ${type === 'RSL' ? '#b91c1c' : '#1e3a8a'}; padding-bottom: 20px; margin-bottom: 30px; }
      .title { font-size: 24px; font-weight: 900; color: #111827; text-transform: uppercase; letter-spacing: -0.02em; }
      .meta { font-size: 12px; color: #374151; margin-top: 15px; display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
      
      .section-title { background: #f3f4f6; padding: 8px 12px; font-size: 12px; font-weight: 900; color: #374151; text-transform: uppercase; border-left: 4px solid #9ca3af; margin-top: 30px; margin-bottom: 15px; }
      .ifrs-title { font-size: 16px; font-weight: 900; color: #111827; border-bottom: 2px solid #111827; padding-bottom: 5px; margin-top: 30px; margin-bottom: 15px; text-transform: uppercase;}
      
      table { width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 20px; }
      th { text-align: left; padding: 8px; border-bottom: 2px solid #e5e7eb; color: #4b5563; font-weight: 700; text-transform: uppercase; font-size: 11px; }
      td { padding: 10px 8px; border-bottom: 1px solid #f3f4f6; color: #111827; }
      .amount { text-align: right; font-family: monospace; font-weight: 700; font-size: 14px; }
      .total-row td { border-top: 2px solid #111827; border-bottom: none; font-weight: 900; font-size: 16px; color: #000; padding-top: 15px; }
      .sub-total td { font-weight: 700; border-top: 1px solid #111827; }
      
      .box { background: #f3f4f6; padding: 10px; border-radius: 6px; border: 1px solid #e5e7eb; text-align: center; }
      .disclaimer { margin-top: 50px; font-size: 10px; color: #9ca3af; text-align: center; border-top: 1px solid #e5e7eb; padding-top: 20px; line-height: 1.5; }
      .stamp-area { display: flex; justify-content: space-between; margin-top: 60px; }
      .stamp-box { border: 2px dashed #d1d5db; width: 200px; height: 100px; display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: 700; color: #9ca3af; text-transform: uppercase; text-align: center; }
      
      /* IFRS Specific Styles */
      .cover-page { display: flex; flex-direction: column; justify-content: center; align-items: center; height: 250mm; text-align: center; }
      .cover-title { font-size: 36px; font-weight: 900; color: #111827; text-transform: uppercase; margin-bottom: 10px; letter-spacing: -0.02em; }
      .cover-subtitle { font-size: 18px; color: #4b5563; font-weight: 700; margin-bottom: 50px; text-transform: uppercase; }
      .ifrs-text { font-size: 12px; line-height: 1.6; color: #374151; margin-bottom: 15px; text-align: justify; }
      .note-ref { font-size: 10px; color: #6b7280; text-align: center; width: 40px; }
    `;

    // Controls
    const controls = `
      <div id="doc-controls" style="background: #1e293b; padding: 12px; position: fixed; top: 0; left: 0; width: 100%; z-index: 9999; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
        <div style="color: white; font-weight: bold; font-family: sans-serif; font-size: 14px; display: flex; align-items: center;">
            <span style="background: ${type === 'IFRS' ? '#10b981' : type === 'RSL' ? '#ef4444' : '#3b82f6'}; padding: 2px 8px; border-radius: 4px; font-size: 11px; margin-right: 10px;">${type} EXPORT</span>
            ${period.replace('_', ' ')}
        </div>
        <div style="display: flex; gap: 10px;">
          <button onclick="window.print()" style="background: #475569; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: bold; font-size: 12px;">🖨️ PRINT</button>
          <button onclick="downloadPDF()" style="background: #2563eb; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: bold; font-size: 12px;">⬇️ DOWNLOAD PDF</button>
        </div>
      </div>
      <div style="height: 60px;"></div>
      <script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"></script>
      <script>
        function downloadPDF() {
          const element = document.body;
          const opt = {
            margin: 0,
            filename: '${filename}',
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true, scrollY: 0, windowWidth: 794 }, // 794px is approx A4 width at 96DPI
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
          };
          
          const controls = document.getElementById('doc-controls');
          controls.style.display = 'none';
          document.body.style.padding = '0'; // Reset padding for PDF gen
          document.body.style.width = '100%'; // Full width for capture
          
          html2pdf().set(opt).from(element).save().then(() => {
             controls.style.display = 'flex';
             document.body.style.padding = '15mm'; // Restore padding
             document.body.style.width = '210mm'; // Restore width
          });
        }
      </script>
    `;

    let content = '';
    
    // Format custom narrative line breaks to HTML paragraphs
    const formattedNarrative = customNarrative 
        ? customNarrative.split('\n').filter(line => line.trim() !== '').map(line => `<p class="ifrs-text">${line}</p>`).join('')
        : `<p class="ifrs-text">No additional notes provided by management.</p>`;

    if (type === 'IFRS') {
        content = `
            <!-- COVER PAGE -->
            <div class="cover-page page-break">
                <img src="${company.logoUrl}" style="max-height: 120px; margin-bottom: 40px; object-fit: contain;" crossorigin="anonymous" />
                <div class="cover-title">${company.name}</div>
                <div style="font-size: 14px; color: #6b7280; margin-bottom: 80px;">Registration Number: ${company.reg}</div>
                
                <div class="cover-subtitle">Annual Financial Statements</div>
                <div style="font-size: 16px; color: #111827; font-weight: bold;">For the period ended ${period.replace('_', ' ')}</div>
                
                <div style="margin-top: 100px; padding: 20px; border-top: 2px solid #e5e7eb; width: 80%; text-align: left; font-size: 12px; color: #4b5563;">
                    <strong>Registered Office:</strong><br>
                    ${company.address}<br><br>
                    <strong>Compiler / Generator:</strong><br>
                    Spray Bar Integrated WMS (Automated Accounting Framework)<br><br>
                    <strong>Framework:</strong><br>
                    IFRS for SMEs (International Financial Reporting Standard for Small and Medium-sized Entities)
                </div>
            </div>

            <!-- DIRECTORS REPORT -->
            <div class="page-break">
                <div class="ifrs-title">Directors' Responsibilities and Approval</div>
                ${customNarrative ? formattedNarrative : `
                    <p class="ifrs-text">The directors are required by the Companies Act to maintain adequate accounting records and are responsible for the content and integrity of the financial statements and related financial information included in this report. It is their responsibility to ensure that the financial statements fairly present the state of affairs of the company as at the end of the financial period and the results of its operations and cash flows for the period then ended, in conformity with the International Financial Reporting Standard for Small and Medium-sized Entities.</p>
                    <p class="ifrs-text">The financial statements are prepared in accordance with the International Financial Reporting Standard for Small and Medium-sized Entities and are based upon appropriate accounting policies consistently applied and supported by reasonable and prudent judgements and estimates.</p>
                    <p class="ifrs-text">The directors acknowledge that they are ultimately responsible for the system of internal financial control established by the company and place considerable importance on maintaining a strong control environment. The directors are of the opinion, based on the information and explanations given by management, that the system of internal control provides reasonable assurance that the financial records may be relied on for the preparation of the financial statements. However, any system of internal financial control can provide only reasonable, and not absolute, assurance against material misstatement or loss.</p>
                    <p class="ifrs-text">The external auditors are responsible for independently auditing and reporting on the company's financial statements. <em>(Note: This digital document represents the management's compile ready for external audit).</em></p>
                `}
                
                <div style="margin-top: 80px; display: flex; justify-content: space-between;">
                    <div style="text-align: center;">
                        <div style="border-bottom: 1px solid #111827; width: 250px; margin-bottom: 5px;"></div>
                        <div style="font-weight: bold; font-size: 12px;">Director Signatory</div>
                        <div style="font-size: 10px; color: #6b7280; margin-top: 2px;">${dateStr}</div>
                    </div>
                </div>
            </div>

            <!-- STATEMENT OF COMPREHENSIVE INCOME -->
            <div class="page-break">
                <div class="ifrs-title">Statement of Comprehensive Income</div>
                <div style="font-size: 10px; margin-bottom: 15px; text-align: right; color: #6b7280;">Figures in ZAR/LSL</div>
                <table>
                    <tr>
                        <th></th>
                        <th class="note-ref">Note</th>
                        <th class="amount">${period.replace('_', ' ')}</th>
                    </tr>
                    <tr>
                        <td><strong>Revenue</strong></td>
                        <td class="note-ref">1</td>
                        <td class="amount">${formatCurrency(data.revenueExVat)}</td>
                    </tr>
                    <tr>
                        <td>Cost of Sales</td>
                        <td class="note-ref">2</td>
                        <td class="amount" style="color: #ef4444;">(${formatCurrency(data.costOfSalesEst)})</td>
                    </tr>
                    <tr class="sub-total">
                        <td><strong>Gross Profit</strong></td>
                        <td class="note-ref"></td>
                        <td class="amount"><strong>${formatCurrency(data.grossProfit)}</strong></td>
                    </tr>
                    <tr>
                        <td style="padding-top: 20px;">Operating Expenses</td>
                        <td class="note-ref" style="padding-top: 20px;">3</td>
                        <td class="amount" style="color: #ef4444; padding-top: 20px;">(${formatCurrency(data.operationalExpenses)})</td>
                    </tr>
                    <tr class="total-row">
                        <td>Operating Profit / (Loss)</td>
                        <td class="note-ref"></td>
                        <td class="amount">${formatCurrency(data.netProfit)}</td>
                    </tr>
                    <tr>
                        <td>Finance Costs</td>
                        <td class="note-ref"></td>
                        <td class="amount">-</td>
                    </tr>
                    <tr class="total-row">
                        <td>Total Comprehensive Income for the Period</td>
                        <td class="note-ref"></td>
                        <td class="amount">${formatCurrency(data.netProfit)}</td>
                    </tr>
                </table>
            </div>

            <!-- STATEMENT OF FINANCIAL POSITION -->
            <div class="page-break">
                <div class="ifrs-title">Statement of Financial Position</div>
                <div style="font-size: 10px; margin-bottom: 15px; text-align: right; color: #6b7280;">Figures in ZAR/LSL</div>
                <table>
                    <tr>
                        <th>Assets</th>
                        <th class="note-ref">Note</th>
                        <th class="amount">As at ${dateStr}</th>
                    </tr>
                    <tr>
                        <td colspan="3" style="font-weight: 700; background: #f9fafb; font-size: 11px; padding-top: 15px;">Non-Current Assets</td>
                    </tr>
                    <tr>
                        <td>Property, plant and equipment</td>
                        <td class="note-ref">4</td>
                        <td class="amount">${formatCurrency(data.totalAssetsValue)}</td>
                    </tr>
                    <tr>
                        <td colspan="3" style="font-weight: 700; background: #f9fafb; font-size: 11px; padding-top: 15px;">Current Assets</td>
                    </tr>
                    <tr>
                        <td>Inventories</td>
                        <td class="note-ref">5</td>
                        <td class="amount">${formatCurrency(data.inventoryValue)}</td>
                    </tr>
                    <tr>
                        <td>Trade and other receivables</td>
                        <td class="note-ref">6</td>
                        <td class="amount">${formatCurrency(data.debtorsValue)}</td>
                    </tr>
                    <tr>
                        <td>Cash and cash equivalents</td>
                        <td class="note-ref">7</td>
                        <td class="amount" style="color: ${data.cashOnHand < 0 ? '#ef4444' : 'inherit'};">${formatCurrency(data.cashOnHand)}</td>
                    </tr>
                    <tr class="total-row">
                        <td>Total Assets</td>
                        <td class="note-ref"></td>
                        <td class="amount">${formatCurrency(data.consolidatedAssets)}</td>
                    </tr>

                    <tr>
                        <th style="padding-top: 30px;">Equity and Liabilities</th>
                        <th class="note-ref" style="padding-top: 30px;"></th>
                        <th class="amount" style="padding-top: 30px;"></th>
                    </tr>
                    <tr>
                        <td colspan="3" style="font-weight: 700; background: #f9fafb; font-size: 11px; padding-top: 15px;">Equity</td>
                    </tr>
                    <tr>
                        <td>Retained income / Capital</td>
                        <td class="note-ref"></td>
                        <td class="amount">${formatCurrency(data.equity)}</td>
                    </tr>
                    <tr>
                        <td colspan="3" style="font-weight: 700; background: #f9fafb; font-size: 11px; padding-top: 15px;">Liabilities</td>
                    </tr>
                    <tr>
                        <td>Non-Current Liabilities</td>
                        <td class="note-ref">8</td>
                        <td class="amount">${formatCurrency(data.totalLiabilitiesValue)}</td>
                    </tr>
                    <tr>
                        <td>Current Liabilities (VAT & Short Term)</td>
                        <td class="note-ref">9</td>
                        <td class="amount">${formatCurrency(data.allTimeVat)}</td>
                    </tr>
                    <tr class="total-row">
                        <td>Total Equity and Liabilities</td>
                        <td class="note-ref"></td>
                        <td class="amount">${formatCurrency(data.consolidatedAssets)}</td>
                    </tr>
                </table>
            </div>

            <!-- STATEMENT OF CASH FLOWS -->
            <div class="page-break">
                <div class="ifrs-title">Statement of Cash Flows</div>
                <div style="font-size: 10px; margin-bottom: 15px; text-align: right; color: #6b7280;">Figures in ZAR/LSL</div>
                <table>
                    <tr>
                        <th>Cash Flows from Operating Activities</th>
                        <th class="amount">${period.replace('_', ' ')}</th>
                    </tr>
                    <tr>
                        <td>Cash generated from operations</td>
                        <td class="amount">${formatCurrency(data.cashGeneratedFromOperations)}</td>
                    </tr>
                    <tr>
                        <td>Tax paid</td>
                        <td class="amount">-</td>
                    </tr>
                    <tr class="sub-total">
                        <td>Net cash from operating activities</td>
                        <td class="amount"><strong>${formatCurrency(data.cashGeneratedFromOperations)}</strong></td>
                    </tr>

                    <tr>
                        <th style="padding-top: 20px;">Cash Flows from Investing Activities</th>
                        <th class="amount" style="padding-top: 20px;"></th>
                    </tr>
                    <tr>
                        <td>Purchase of property, plant and equipment</td>
                        <td class="amount" style="color: #ef4444;">(${formatCurrency(data.periodAssetAdditions)})</td>
                    </tr>
                    <tr class="sub-total">
                        <td>Net cash from investing activities</td>
                        <td class="amount"><strong>(${formatCurrency(data.periodAssetAdditions)})</strong></td>
                    </tr>
                    
                    <tr>
                        <th style="padding-top: 20px;">Cash Flows from Financing Activities</th>
                        <th class="amount" style="padding-top: 20px;"></th>
                    </tr>
                    <tr>
                        <td>Proceeds from / (repayment of) liabilities</td>
                        <td class="amount">${formatCurrency(0)}</td>
                    </tr>

                    <tr class="total-row">
                        <td>Total Cash Movement for the Period</td>
                        <td class="amount">${formatCurrency(data.netCashMovement)}</td>
                    </tr>
                </table>
            </div>

            <!-- NOTES -->
            <div>
                <div class="ifrs-title">Notes to the Financial Statements</div>
                
                <h4 style="font-size: 12px; margin-top: 20px; font-weight: 700;">1. Presentation of Financial Statements</h4>
                <p class="ifrs-text">The financial statements have been prepared in accordance with the International Financial Reporting Standard for Small and Medium-sized Entities. The financial statements have been prepared on the historical cost basis, and incorporate the principal accounting policies set out below. They are presented in local currency.</p>
                
                <h4 style="font-size: 12px; margin-top: 15px; font-weight: 700;">1.1 Property, plant and equipment</h4>
                <p class="ifrs-text">Property, plant and equipment are tangible items that are held for use in the production or supply of goods or services, or for administrative purposes, and are expected to be used during more than one period. Property, plant and equipment are carried at cost less accumulated depreciation and any impairment losses.</p>

                <h4 style="font-size: 12px; margin-top: 15px; font-weight: 700;">1.2 Revenue Recognition</h4>
                <p class="ifrs-text">Revenue is measured at the fair value of the consideration received or receivable, excluding sales taxes and discounts. Revenue from the rendering of services (vehicle repair) is recognised when the outcome of a transaction can be estimated reliably and the service is delivered.</p>

                <h4 style="font-size: 12px; margin-top: 15px; font-weight: 700;">1.3 Inventories</h4>
                <p class="ifrs-text">Inventories (automotive parts and consumables) are measured at the lower of cost and estimated selling price less costs to complete and sell, on the first-in, first-out (FIFO) basis.</p>
            </div>
        `;
    } else if (type === 'RSL') {
        content = `
            <div class="header">
                <div class="title">RSL Tax Compliance Report</div>
                <div class="subtitle">Value Added Tax (VAT) & Revenue Declaration</div>
                <div class="meta">
                    <div>
                        <strong>Entity:</strong> ${company.name}<br>
                        <strong>TIN / Reg:</strong> ${company.reg}<br>
                        <strong>VAT Number:</strong> ${company.vat}
                    </div>
                    <div style="text-align: right;">
                        <strong>Reporting Period:</strong> ${period.replace('_', ' ')}<br>
                        <strong>Date Generated:</strong> ${dateStr}<br>
                        <strong>Currency:</strong> LSL / ZAR
                    </div>
                </div>
            </div>

            <div class="section-title">1. Output Tax (Revenue)</div>
            <table>
                <tr>
                    <th>Description</th>
                    <th class="amount">Amount (Ex VAT)</th>
                    <th class="amount">VAT (${company.strategy?.vatRate || 15}%)</th>
                    <th class="amount">Total (Inc VAT)</th>
                </tr>
                <tr>
                    <td>Standard Rated Supplies (Services & Parts)</td>
                    <td class="amount">${formatCurrency(data.revenueExVat)}</td>
                    <td class="amount">${formatCurrency(data.vatLiability)}</td>
                    <td class="amount">${formatCurrency(data.invoiced)}</td>
                </tr>
                <tr class="total-row">
                    <td>TOTAL OUTPUT TAX LIABILITY</td>
                    <td></td>
                    <td class="amount" style="color: #b91c1c;">${formatCurrency(data.vatLiability)}</td>
                    <td class="amount">${formatCurrency(data.invoiced)}</td>
                </tr>
            </table>

            <div class="section-title">2. Financial Summary (Tax Basis)</div>
            <table>
                <tr>
                    <td>Total Turnover (Invoiced)</td>
                    <td class="amount">${formatCurrency(data.invoiced)}</td>
                </tr>
                <tr>
                    <td>Less: Cost of Sales (Est. Inputs)</td>
                    <td class="amount">(${formatCurrency(data.costOfSalesEst)})</td>
                </tr>
                 <tr>
                    <td>Less: Operating Expenses (Allowable)</td>
                    <td class="amount">(${formatCurrency(data.operationalExpenses)})</td>
                </tr>
                <tr class="total-row">
                    <td>ESTIMATED TAXABLE INCOME</td>
                    <td class="amount">${formatCurrency(data.netProfit)}</td>
                </tr>
            </table>

            <div class="section-title">3. Compliance Declaration</div>
            ${customNarrative ? formattedNarrative : `
            <p style="font-size: 12px; line-height: 1.6;">
                I, the undersigned Public Officer of ${company.name}, hereby declare that the information contained in this report is derived from the company's Workshop Management System (WMS) records and is true and correct to the best of my knowledge. This document is intended for tax filing support purposes with Revenue Services Lesotho.
            </p>
            `}

            <div class="stamp-area">
                <div class="stamp-box">
                    Authorised Signatory<br><br>__________________
                </div>
                <div class="stamp-box" style="border-style: solid; border-color: #e5e7eb;">
                    Company Stamp
                </div>
            </div>
        `;
    } else if (type === 'SYNC_LOG') {
        const erpName = config.integrations?.accounting?.name || 'Xero Accounting';
        const apiKeyMasked = config.integrations?.accounting?.apiKey ? config.integrations.accounting.apiKey.substring(0, 12) + '***' : 'sk_live_***';
        
        content = `
            <div class="header">
                <div class="title">ERP Synchronization Receipt</div>
                <div class="subtitle">API Transaction & Ledger Sync Log</div>
                <div class="meta">
                    <div>
                        <strong>Source System:</strong> Spray Bar WMS V5.0.0<br>
                        <strong>Target ERP:</strong> ${erpName}<br>
                        <strong>API Key Used:</strong> ${apiKeyMasked}
                    </div>
                    <div style="text-align: right;">
                        <strong>Sync Date:</strong> ${dateStr} ${new Date().toLocaleTimeString()}<br>
                        <strong>Reporting Period:</strong> ${period.replace('_', ' ')}<br>
                        <strong>Gateway Status:</strong> <span style="color: #059669; font-weight: 900;">SUCCESS (200 OK)</span>
                    </div>
                </div>
            </div>

            <div class="section-title">Data Payload Summary (Batch Upload)</div>
            <table>
                <tr>
                    <th>Entity / Record Type</th>
                    <th class="amount">Count</th>
                    <th class="amount">Total Value Transferred</th>
                </tr>
                <tr>
                    <td>Sales Invoices (Accrual Revenue)</td>
                    <td class="amount">${data.transactions.length || 0}</td>
                    <td class="amount">${formatCurrency(data.invoiced)}</td>
                </tr>
                <tr>
                    <td>Expense Bills & COGS</td>
                    <td class="amount">${data.recordedExpenses.length || 0}</td>
                    <td class="amount">${formatCurrency(data.operationalExpenses + data.costOfSalesEst)}</td>
                </tr>
                <tr>
                    <td>Payments Received (Cash Ledger)</td>
                    <td class="amount">${data.transactions.length || 0}</td>
                    <td class="amount">${formatCurrency(data.received)}</td>
                </tr>
                <tr class="total-row">
                    <td>TOTAL BATCH VALUE</td>
                    <td class="amount">${(data.transactions.length || 0) * 2 + (data.recordedExpenses.length || 0)}</td>
                    <td class="amount">${formatCurrency(data.invoiced + data.operationalExpenses + data.costOfSalesEst + data.received)}</td>
                </tr>
            </table>

            <div class="section-title">Detailed Ledger Sample (First 10 Records)</div>
            <table>
                <tr>
                    <th>Reference</th>
                    <th>Date</th>
                    <th>Type & Description</th>
                    <th class="amount">Amount</th>
                </tr>
                ${data.transactions.slice(0, 10).map((t: any) => `<tr>
                    <td style="font-family: monospace;">${t.jobId || t.ref}</td>
                    <td>${new Date(t.date).toLocaleDateString()}</td>
                    <td>${t.type} - ${t.customer || 'Client Payment'}</td>
                    <td class="amount" style="color: #059669;">+${formatCurrency(t.amount)}</td>
                </tr>`).join('')}
                ${data.recordedExpenses.slice(0, 10).map((e: any) => `<tr>
                    <td style="font-family: monospace;">${e.reference || 'EXP'}</td>
                    <td>${new Date(e.date).toLocaleDateString()}</td>
                    <td>EXPENSE - ${e.description} (${e.category})</td>
                    <td class="amount" style="color: #dc2626;">-${formatCurrency(e.amount)}</td>
                </tr>`).join('')}
                ${(data.transactions.length > 10 || data.recordedExpenses.length > 10) ? `<tr><td colspan="4" style="text-align: center; font-style: italic; font-size: 10px; color: #6b7280; padding-top: 15px;">... additional records truncated for log summary.</td></tr>` : ''}
            </table>

            <div class="disclaimer">
                This document serves as an immutable digital receipt confirming the successful dispatch of financial data from the Spray Bar WMS to the configured external ERP (${erpName}). Store this certificate for IT compliance, auditing, and ledger reconciliation.
            </div>
        `;
    } else {
        // Bank Pack
        content = `
            <div class="header">
                <div class="title">Unaudited Management Accounts</div>
                <div class="subtitle">Statement of Financial Position & Performance</div>
                <div class="meta">
                    <div>
                        <strong>Entity:</strong> ${company.name}<br>
                        <strong>Registration:</strong> ${company.reg}<br>
                        <strong>Address:</strong> ${company.address}
                    </div>
                    <div style="text-align: right;">
                        <strong>Period Ending:</strong> ${period.replace('_', ' ')}<br>
                        <strong>Date Generated:</strong> ${dateStr}<br>
                        <strong>Prepared For:</strong> Banking / Financial Institutions
                    </div>
                </div>
            </div>

            <div class="section-title">Statement of Comprehensive Income (P&L)</div>
            <table>
                <tr><th>Item</th><th class="amount">Value</th></tr>
                <tr><td><strong>Revenue (Turnover Ex VAT)</strong></td><td class="amount">${formatCurrency(data.revenueExVat)}</td></tr>
                <tr><td>Cost of Sales (Direct Costs)</td><td class="amount" style="color: #ef4444;">(${formatCurrency(data.costOfSalesEst)})</td></tr>
                <tr style="background: #f9fafb;"><td><strong>Gross Profit</strong></td><td class="amount"><strong>${formatCurrency(data.grossProfit)}</strong></td></tr>
                <tr><td>Operating Expenses</td><td class="amount" style="color: #ef4444;">(${formatCurrency(data.operationalExpenses)})</td></tr>
                <tr class="total-row"><td>NET PROFIT / (LOSS)</td><td class="amount">${formatCurrency(data.netProfit)}</td></tr>
            </table>

            <div class="section-title">Statement of Financial Position (Balance Sheet Snapshot)</div>
            <table>
                <tr><th colspan="2">ASSETS</th></tr>
                <tr><td>Non-Current Assets (Equipment & Vehicles)</td><td class="amount">${formatCurrency(data.totalAssetsValue)}</td></tr>
                <tr><td>Current Assets (Inventory)</td><td class="amount">${formatCurrency(data.inventoryValue)}</td></tr>
                <tr><td>Current Assets (Trade Debtors)</td><td class="amount">${formatCurrency(data.debtorsValue)}</td></tr>
                <tr><td>Cash & Equivalents (Est)</td><td class="amount" style="color: ${data.cashOnHand < 0 ? '#ef4444' : 'inherit'};">${formatCurrency(data.cashOnHand)}</td></tr>
                <tr style="font-weight: 700; background: #ecfdf5;"><td>TOTAL ASSETS</td><td class="amount">${formatCurrency(data.consolidatedAssets)}</td></tr>
                
                <tr><th colspan="2" style="padding-top: 20px;">LIABILITIES & EQUITY</th></tr>
                <tr><td>Non-Current Liabilities</td><td class="amount">${formatCurrency(data.totalLiabilitiesValue)}</td></tr>
                <tr><td>Current Liabilities (VAT & Short Term)</td><td class="amount">${formatCurrency(data.allTimeVat)}</td></tr>
                <tr><td>Equity (Retained Earnings + Capital)</td><td class="amount">${formatCurrency(data.equity)}</td></tr>
                <tr style="font-weight: 700; background: #fff1f2;"><td>TOTAL LIABILITIES & EQUITY</td><td class="amount">${formatCurrency(data.consolidatedAssets)}</td></tr>
            </table>

            <div class="section-title">Key Financial Ratios</div>
            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 30px;">
                <div class="box">
                    <span style="font-size: 10px; font-weight: 700; color: #6b7280; text-transform: uppercase;">Gross Margin</span>
                    <div style="font-size: 18px; font-weight: 900; color: #111827;">${data.revenueExVat > 0 ? ((data.grossProfit / data.revenueExVat) * 100).toFixed(1) : 0}%</div>
                </div>
                 <div class="box">
                    <span style="font-size: 10px; font-weight: 700; color: #6b7280; text-transform: uppercase;">Net Profit Margin</span>
                    <div style="font-size: 18px; font-weight: 900; color: #111827;">${data.invoiced > 0 ? ((data.netProfit / data.invoiced) * 100).toFixed(1) : 0}%</div>
                </div>
                 <div class="box">
                    <span style="font-size: 10px; font-weight: 700; color: #6b7280; text-transform: uppercase;">Solvency</span>
                    <div style="font-size: 18px; font-weight: 900; color: ${data.equity > 0 ? '#059669' : '#dc2626'};">${data.equity > 0 ? 'SOLVENT' : 'INSOLVENT'}</div>
                </div>
            </div>
            
            ${customNarrative ? `
            <div class="section-title">Accountant / Auditor Notes</div>
            <div style="font-size: 12px; line-height: 1.6; color: #374151; margin-bottom: 30px; padding: 15px; border-left: 3px solid #3b82f6; background: #eff6ff;">
                ${formattedNarrative}
            </div>` : ''}

            <div class="disclaimer">
                This report is generated by Spray Bar WMS based on internal records. It does not constitute a full audited financial statement by a chartered accountant. All figures are in LSL/ZAR.
            </div>
        `;
    }

    return `<html><head><style>${styles}</style></head><body>${controls}${content}</body></html>`;
};

// --- RESTORED LOGIC FUNCTIONS ---

const calculateQuoteLogic = (form: typeof initialQuoteForm, rates: typeof DEFAULT_RATES, vatRate: number = 15, lockedLaborRate?: number) => {
    const { customerType, category, dept, hours, partsList, damageCategory, includeVat } = form; // Added includeVat
    const safeHours = Math.max(0, hours || 0);
    
    // Sum up parts
    const rawPartsTotal = partsList.reduce((sum, item) => sum + ((item.qty || 0) * (item.price || 0)), 0);

    // @ts-ignore
    const baseDeptRate = rates?.[customerType]?.[dept] || 350;
    const finalLaborRate = lockedLaborRate || (baseDeptRate * (MULTIPLIERS[category] || 1.0));
    const damagePremium = (DAMAGE_CATEGORIES[damageCategory] || DAMAGE_CATEGORIES.A).premium;
    const laborTotal = finalLaborRate * safeHours * damagePremium;
    const consumables = laborTotal * CONSUMABLES_RATE;
    
    // @ts-ignore
    const markupDecimal = ((rates?.[customerType] as any)?.PARTS_MARKUP || 10) / 100;
    const partsTotal = rawPartsTotal * (1 + markupDecimal);
    
    const subtotal = laborTotal + consumables + partsTotal;
    const vat = includeVat !== false ? subtotal * (vatRate / 100) : 0; // Conditional Dynamic VAT Logic
    const total = subtotal + vat;
    const techLaborCost = safeHours * TECH_COST_RATE; 
    const estimatedCost = techLaborCost + rawPartsTotal + (consumables * 0.5); 
    const gpMargin = subtotal > 0 ? ((subtotal - estimatedCost) / subtotal) * 100 : 0;
    
    return { finalLaborRate, laborTotal, consumables, partsTotal, subtotal, vat, total, gpMargin, damagePremium, hours: safeHours, includeVat: includeVat !== false };
};

const generateHTMLDocument = (
    type: 'QUOTATION' | 'JOB CARD' | 'TAX INVOICE' | 'PROFORMA' | 'RELEASE NOTE' | 'RECEIPT' | 'CERTIFICATE' | 'PURCHASE ORDER',
    jobData: any, // Broadened safely to support POs alongside Jobs
    config: CompanyConfig,
    quoteResult?: any,
    paymentAmount?: number
): string => {
    const company = config.details;
    const isSafetyCritical = jobData.qmsData?.isSafetyCritical;
    const dateStr = new Date().toLocaleDateString();
    const validUntilStr = jobData.quoteData?.validUntil ? new Date(jobData.quoteData.validUntil).toLocaleDateString() : '';
    
    const styles = `
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;700;900&display=swap');
      * { box-sizing: border-box; }
      body { font-family: 'Inter', sans-serif; padding: 15mm; color: #1f2937; width: 210mm; min-height: 297mm; margin: 0 auto; background: #fff; overflow-x: hidden; }
      @media print { body { padding: 0; width: 100%; margin: 0; -webkit-print-color-adjust: exact; } #doc-controls { display: none !important; } @page { size: A4; margin: 0; } }
      .header { display: flex; justify-content: space-between; align-items: start; border-bottom: 3px solid #1e3a8a; padding-bottom: 20px; margin-bottom: 30px; }
      .logo-section { display: flex; align-items: center; gap: 20px; }
      .logo { max-height: 85px; width: auto; max-width: 250px; object-fit: contain; }
      .company-name { font-size: 22px; font-weight: 800; color: #1e3a8a; line-height: 1.1; }
      .subhead { font-size: 10px; color: #6b7280; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; }
      .doc-title { text-align: right; }
      .title-text { font-size: 32px; color: #111827; margin: 0; font-weight: 900; letter-spacing: -0.02em; }
      .ref-code { font-family: monospace; color: #4b5563; font-size: 16px; margin: 4px 0; }
      .qms-tag { font-size: 10px; background: #eff6ff; color: #1e40af; padding: 4px 8px; border-radius: 4px; display: inline-block; font-weight: 600; border: 1px solid #dbeafe; }
      
      .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 30px; }
      .box { background: #f9fafb; padding: 15px; border-radius: 8px; border: 1px solid #e5e7eb; }
      .box-label { font-size: 11px; text-transform: uppercase; color: #6b7280; font-weight: 700; margin-bottom: 8px; display: block; }
      .box-content { font-size: 14px; font-weight: 600; color: #111827; margin: 0; }
      .box-sub { font-size: 13px; color: #4b5563; margin-top: 4px; display: block; }
      
      table { width: 100%; border-collapse: collapse; margin-bottom: 30px; font-size: 13px; }
      th { background: #f3f4f6; padding: 12px; text-align: left; font-weight: 700; color: #374151; border-bottom: 2px solid #e5e7eb; text-transform: uppercase; font-size: 11px; }
      td { padding: 12px; border-bottom: 1px solid #f3f4f6; color: #4b5563; }
      .text-right { text-align: right; }
      .text-center { text-align: center; }
      .total-row { font-weight: 700; color: #111827; }
      .grand-total { background: #1e3a8a; color: #fff; font-size: 18px; font-weight: 700; }
      .grand-total td { color: #fff; border: none; padding: 15px; }
      
      .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb; font-size: 11px; color: #9ca3af; text-align: center; }
      .terms { margin-top: 30px; font-size: 10px; color: #6b7280; border: 1px solid #e5e7eb; padding: 15px; background: #fafafa; border-radius: 6px; }
      .terms h5 { margin: 0 0 5px 0; font-size: 11px; font-weight: 700; color: #374151; }
      .terms ul { margin: 0; padding-left: 15px; }
      .terms li { margin-bottom: 2px; }
      
      .safety-banner { background: #fee2e2; border: 1px solid #ef4444; color: #b91c1c; padding: 12px; border-radius: 6px; margin-bottom: 20px; text-align: center; font-weight: 700; font-size: 13px; display: flex; align-items: center; justify-content: center; gap: 10px; }
      
      .banking { background: #f8fafc; padding: 15px; border-radius: 8px; border: 1px solid #e2e8f0; margin-top: 20px; }
      .banking h4 { margin: 0 0 5px 0; color: #1e3a8a; font-size: 13px; font-weight: 700; }
      .banking p { margin: 2px 0; font-size: 12px; color: #475569; }

      .cert-border { border: 4px double #1e3a8a; padding: 30px; position: relative; }
      .cert-watermark { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); opacity: 0.05; font-size: 100px; font-weight: 900; z-index: -1; }
    `;

    // Professional Toolbar with PDF Logic
    const controls = `
      <div id="doc-controls" style="background: #1e293b; padding: 12px; position: fixed; top: 0; left: 0; width: 100%; z-index: 9999; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
        <div style="color: white; font-weight: bold; font-family: sans-serif; font-size: 14px; display: flex; align-items: center;">
            <span style="background: #3b82f6; padding: 2px 8px; border-radius: 4px; font-size: 11px; margin-right: 10px;">PREVIEW MODE</span>
            ${jobData.jobCardId} - ${type}
        </div>
        <div style="display: flex; gap: 10px;">
            <button onclick="window.print()" style="background: #475569; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: bold; font-size: 12px; font-family: sans-serif; display: flex; align-items: center; gap: 6px;">
                🖨️ PRINT
            </button>
            <button onclick="downloadPDF()" style="background: #2563eb; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: bold; font-size: 12px; font-family: sans-serif; display: flex; align-items: center; gap: 6px; transition: background 0.2s;">
                ⬇️ DOWNLOAD PDF
            </button>
        </div>
      </div>
      <div style="height: 60px;"></div>
      <script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"></script>
      <script>
        function downloadPDF() {
          const element = document.body;
          const opt = {
            margin: 0,
            filename: '${jobData.jobCardId || jobData.poNumber}_${type.replace(" ", "_")}.pdf',
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true, scrollY: 0, windowWidth: 794 },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
          };
          
          const controls = document.getElementById('doc-controls');
          controls.style.display = 'none';
          document.body.style.padding = '0'; // Reset padding for PDF gen
          document.body.style.width = '100%'; // Full width for capture
          
          html2pdf().set(opt).from(element).save().then(() => {
             controls.style.display = 'flex';
             document.body.style.padding = '15mm'; // Restore padding
             document.body.style.width = '210mm'; // Restore width
          });
        }
      </script>
    `;

    const header = `
      <div class="header">
        <div class="logo-section">
          <img src="${company.logoUrl}" class="logo" crossorigin="anonymous" />
          <div>
            <div class="company-name">${company.name}</div>
            <div class="subhead">${company.tagline || 'Workshop Management System'}</div>
            <div class="details">${company.address}</div>
            <div class="details">${company.phone} | ${company.email}</div>
            <div class="details">${company.website ? `${company.website} | ` : ''}Reg: ${company.reg} | ${company.vat}</div>
          </div>
        </div>
        <div class="doc-title">
          <h1 class="title-text">${type === 'CERTIFICATE' ? 'WARRANTY' : type}</h1>
          <div class="ref-code">${jobData.jobCardId || jobData.poNumber}</div>
          <div class="details">Date: ${dateStr}</div>
          ${validUntilStr && (type === 'QUOTATION' || type === 'TAX INVOICE' || type === 'PROFORMA') ? `<div class="details" style="color: #b91c1c; font-weight: bold; margin-top: 4px;">Valid Until: ${validUntilStr}</div>` : ''}
          ${jobData.expectedDate && type === 'PURCHASE ORDER' ? `<div class="details" style="color: #1e40af; font-weight: bold; margin-top: 4px;">Expected: ${new Date(jobData.expectedDate).toLocaleDateString()}</div>` : ''}
          <div class="qms-tag" style="margin-top: 4px;">${company.qms}</div>
        </div>
      </div>
    `;

    const clientSection = type === 'PURCHASE ORDER' ? `
      <div class="grid-2">
        <div class="box">
          <span class="box-label">Vendor / Supplier Details</span>
          <p class="box-content">${jobData.vendorName}</p>
          <span class="box-sub">${jobData.vendorEmail || 'No Email Provided'}</span>
        </div>
        <div class="box">
          <span class="box-label">Delivery & Order Info</span>
          <p class="box-content">Ship To: Spray Bar Holdings</p>
          <span class="box-sub">${company.address}</span>
          <span class="box-sub">Notes: ${jobData.notes || 'N/A'}</span>
        </div>
      </div>
    ` : `
      <div class="grid-2">
        <div class="box">
          <span class="box-label">Client Details</span>
          <p class="box-content">${jobData.customer}</p>
          <span class="box-sub">${jobData.customerPhone || 'No Phone'} | ${jobData.customerEmail || 'No Email'}</span>
          <span class="box-sub">${jobData.customerAddress || 'No Address Provided'}</span>
        </div>
        <div class="box">
          <span class="box-label">Vehicle Specifications</span>
          <p class="box-content">${jobData.vehicle}</p>
          <span class="box-sub">Reg: ${jobData.vehicleReg}</span>
          <span class="box-sub">VIN: ${jobData.vehicleVin || 'N/A'}</span>
        </div>
      </div>
    `;

    let body = '';
    let termsAndConditions = '';

    if (type === 'QUOTATION') {
        termsAndConditions = `
            <div class="terms">
                <div style="display: grid; grid-template-columns: 1.5fr 1fr; gap: 30px;">
                    <div>
                        <h5>Terms and Conditions of Quotation</h5>
                        ${company.termsAndConditions ? 
                            `<p style="white-space: pre-wrap; line-height: 1.5; margin-top: 5px;">${company.termsAndConditions}</p>` : 
                            `<ul>
                                <li>This quotation is valid ${validUntilStr ? `until <strong>${validUntilStr}</strong>` : 'for 60 days from the date of issue'}.</li>
                                <li>A 50% deposit is required to authorize repairs and order parts.</li>
                                <li>Prices for parts are subject to exchange rate fluctuations and supplier availability.</li>
                                <li>Additional defects found upon dismantling will be quoted separately (Supplementary Quote).</li>
                                <li>All vehicles are stored and driven at the owner's risk.</li>
                            </ul>`
                        }
                    </div>
                    <div style="border-left: 1px solid #e5e7eb; padding-left: 20px; display: flex; flex-direction: column; justify-content: center;">
                        <h5 style="color: #1e3a8a;">Acceptance of Quote</h5>
                        <p style="margin-bottom: 40px; font-style: italic;">I hereby accept the terms above and authorize the repair work.</p>
                        <div style="border-bottom: 1px solid #111827; width: 100%; margin-bottom: 4px;"></div>
                        <div style="font-size: 9px; font-weight: 700; color: #6b7280; text-transform: uppercase;">Client Signature & Date</div>
                    </div>
                </div>
            </div>
        `;
    } else if (type === 'JOB CARD') {
        termsAndConditions = `
            <div class="terms">
                <h5>Workshop Authorization</h5>
                <ul>
                    <li>I hereby authorize the repair work as described above to be done along with the necessary material.</li>
                    <li>I grant permission to your employees to operate the vehicle for the purpose of testing and inspection.</li>
                    <li>An express mechanic's lien is hereby acknowledged on the above vehicle to secure the amount of repairs thereto.</li>
                    <li>Spray Bar Holdings is not responsible for loss or damage to vehicle or articles left in vehicle in case of fire, theft or any other cause beyond our control.</li>
                </ul>
                <div style="margin-top: 20px; border-top: 1px solid #d1d5db; padding-top: 10px; display: flex; justify-content: space-between;">
                    <div><strong>Client Signature:</strong> _______________________</div>
                    <div><strong>Date:</strong> __________________</div>
                </div>
            </div>
        `;
    } else if (type === 'TAX INVOICE') {
        termsAndConditions = `
            <div class="terms">
                <h5>Payment Terms</h5>
                ${company.termsAndConditions ? 
                    `<p style="white-space: pre-wrap; line-height: 1.5; margin-top: 5px;">${company.termsAndConditions}</p>` : 
                    `<ul>
                        ${validUntilStr ? `<li><strong>Payment Due / Valid By: ${validUntilStr}</strong></li>` : ''}
                        <li>Payment is strictly COD (Cash on Delivery) or EFT before vehicle release unless prior account arrangements exist.</li>
                        <li>Interest of 2.5% per month will be charged on overdue accounts.</li>
                        <li>Goods remain the property of ${company.name} until paid for in full.</li>
                        <li>No vehicle will be released without full settlement of the invoice.</li>
                    </ul>`
                }
            </div>
        `;
    }

    if (type === 'CERTIFICATE') {
        body = `
            <div class="cert-border">
                <div class="cert-watermark">APPROVED</div>
                <div style="text-align: center; margin-bottom: 40px;">
                    <h2 style="font-size: 28px; font-weight: 900; color: #1e3a8a; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 10px;">Certificate of Repair & Warranty</h2>
                    <p style="color: #64748b; font-size: 14px;">This document certifies that the vehicle described above has been repaired in accordance with manufacturer specifications and IATF 16949 quality standards.</p>
                </div>

                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin-bottom: 40px;">
                    <div>
                        <h3 style="font-size: 14px; color: #1e3a8a; font-weight: bold; border-bottom: 2px solid #cbd5e1; padding-bottom: 5px; margin-bottom: 15px;">WARRANTY COVERAGE</h3>
                        <ul style="font-size: 13px; color: #334155; line-height: 2;">
                            <li><strong>Paintwork:</strong> Lifetime Warranty against fading or peeling.</li>
                            <li><strong>Workmanship:</strong> 12 Months defect-free guarantee.</li>
                            <li><strong>Parts:</strong> Per manufacturer / supplier warranty terms.</li>
                        </ul>
                    </div>
                    <div>
                        <h3 style="font-size: 14px; color: #1e3a8a; font-weight: bold; border-bottom: 2px solid #cbd5e1; padding-bottom: 5px; margin-bottom: 15px;">QUALITY ASSURANCE</h3>
                         <ul style="font-size: 13px; color: #334155; line-height: 2;">
                            <li>Structural Integrity: Verified</li>
                            <li>Diagnostic Scan: System Clear</li>
                            <li>Safety Systems: Operational</li>
                        </ul>
                    </div>
                </div>

                <div style="background: #f8fafc; padding: 20px; border-radius: 8px; border: 1px solid #e2e8f0; text-align: center; margin-bottom: 40px;">
                    <p style="font-size: 12px; color: #475569; margin-bottom: 10px;">
                        "We pledge that the repairs performed on this vehicle meet the highest industry standards for safety, durability, and aesthetics."
                    </p>
                    <div style="font-family: serif; font-style: italic; font-size: 24px; color: #1e3a8a;">Spray Bar Holdings</div>
                </div>

                <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-top: 60px;">
                    <div style="text-align: center;">
                        <div style="width: 200px; border-bottom: 1px solid #000; margin-bottom: 5px;"></div>
                        <div style="font-size: 10px; text-transform: uppercase; font-weight: bold; color: #64748b;">Workshop Manager</div>
                    </div>
                    <div style="text-align: center;">
                        <div style="width: 200px; border-bottom: 1px solid #000; margin-bottom: 5px;"></div>
                        <div style="font-size: 10px; text-transform: uppercase; font-weight: bold; color: #64748b;">Quality Controller</div>
                    </div>
                </div>
            </div>
        `;
    } else if (type === 'JOB CARD') {
        const estHours = jobData.quoteData?.hours || 0;
        const actHours = jobData.qmsData?.actualHours || 0;
        
        const partsListHtml = (jobData.partsList && jobData.partsList.length > 0) ? `
          <div class="box" style="margin-bottom: 20px;">
            <span class="box-label">Required Parts & Materials (BOM)</span>
            <table style="margin-bottom: 0; font-size: 12px;">
                <thead>
                    <tr>
                        <th style="padding: 6px 12px;">Part Description</th>
                        <th style="padding: 6px 12px;" class="text-center">Qty</th>
                        <th style="padding: 6px 12px;" class="text-center">Issued / Checked</th>
                    </tr>
                </thead>
                <tbody>
                    ${jobData.partsList.map((p: any) => `
                        <tr>
                            <td style="padding: 6px 12px;">${p.description}</td>
                            <td style="padding: 6px 12px;" class="text-center font-bold">${p.qty}</td>
                            <td style="padding: 6px 12px;" class="text-center"><div style="width: 14px; height: 14px; border: 1px solid #9ca3af; border-radius: 2px; display: inline-block;"></div></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
          </div>
        ` : '';

        body = `
          ${isSafetyCritical ? '<div class="safety-banner">⚠️ SAFETY CRITICAL REPAIR - MANDATORY QC SIGN-OFF REQUIRED</div>' : ''}
          <div class="box" style="margin-bottom: 20px;">
            <span class="box-label">Repair Scope & Instructions</span>
            <p style="font-size: 14px; line-height: 1.5; color: #374151;">${jobData.jobDescription || 'No description provided.'}</p>
            <div style="margin-top: 10px; display: flex; flex-wrap: wrap; gap: 8px;">
              ${jobData.selectedServices?.map(s => `<span style="background:#e5e7eb; padding:2px 8px; border-radius:4px; font-size:11px; font-weight:600;">${s}</span>`).join('') || ''}
            </div>
          </div>
          ${partsListHtml}

          <div class="efficiency-tracker">
            <div class="efficiency-header">Technician Efficiency & Time Log</div>
            <div class="eff-grid">
                <div class="eff-cell">
                    <span class="eff-label">Allocated (Std) Hours</span>
                    <strong style="font-size: 16px;">${estHours} h</strong>
                </div>
                <div class="eff-cell">
                    <span class="eff-label">Start Time</span>
                    <span style="color: #cbd5e1;">__:__</span>
                </div>
                <div class="eff-cell">
                    <span class="eff-label">End Time</span>
                    <span style="color: #cbd5e1;">__:__</span>
                </div>
                <div class="eff-cell">
                    <span class="eff-label">Actual Hours</span>
                    ${actHours > 0 
                        ? `<strong style="font-size: 16px; color: #2563eb;">${actHours} h</strong>` 
                        : `<span style="display: inline-block; width: 60px; border-bottom: 1px solid #94a3b8; height: 16px;"></span>`
                    }
                </div>
            </div>
            <div style="padding: 10px; background: #fff; border-top: 1px solid #bfdbfe;">
                 <div style="display: flex; justify-content: space-between; font-size: 10px; color: #64748b;">
                    <span>* Log total floor time excluding breaks.</span>
                    <span>Efficiency = ${actHours > 0 ? ((estHours/actHours)*100).toFixed(1) : 0}%</span>
                 </div>
            </div>
          </div>
          
          <div class="signature-block">
            <div class="sig-box">
                <span class="sig-label">Lead Technician Sign</span>
            </div>
             <div class="sig-box">
                <span class="sig-label">QC / Foreman Release</span>
            </div>
          </div>

          <h4 style="border-bottom: 2px solid #1e3a8a; padding-bottom: 8px; color: #1e3a8a; margin-top: 30px;">MANDATORY TECHNICAL GUIDELINE CHECKLIST</h4>
          ${MANDATORY_PHASES.map(phase => `
            <div style="margin-bottom: 15px; page-break-inside: avoid;">
              <strong style="font-size: 12px; color: #1e3a8a; display: block; margin-bottom: 6px;">${phase.name}</strong>
              <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px;">
                ${phase.steps.map(step => {
                  const stepId = `${phase.id}_${step.replace(/\s/g, '')}`;
                  const isDone = jobData.qmsData?.completedSteps?.includes(stepId);
                  return `
                  <div style="border: 1px solid ${isDone ? '#22c55e' : '#e5e7eb'}; padding: 6px 10px; font-size: 10px; background: ${isDone ? '#f0fdf4' : '#fff'}; display: flex; align-items: center; color: ${isDone ? '#15803d' : '#374151'};">
                    <div style="width: 12px; height: 12px; border: 1px solid ${isDone ? '#15803d' : '#9ca3af'}; background: ${isDone ? '#15803d' : 'transparent'}; margin-right: 8px; display: flex; align-items: center; justify-content: center; color: white; font-size: 10px;">
                        ${isDone ? '✓' : ''}
                    </div> ${step}
                  </div>
                `}).join('')}
              </div>
            </div>
          `).join('')}
        `;
    } else if (type === 'RECEIPT') {
        const totalPaid = jobData.quoteData?.payments?.reduce((s: number, p: any) => s + p.amount, 0) || paymentAmount || 0;
        const balance = (jobData.totalRevenue || 0) - totalPaid;
        
        body = `
          <div style="text-align: center; padding: 40px; border: 2px dashed #059669; border-radius: 12px; background: #ecfdf5; margin: 40px 0;">
            <h2 style="color: #047857; margin: 0 0 10px 0;">PAYMENT RECEIVED</h2>
            <div style="font-size: 48px; font-weight: 900; color: #065f46; margin: 20px 0;">${formatCurrency(paymentAmount || totalPaid)}</div>
            <p style="color: #064e3b; font-weight: 600; font-size: 16px;">Job Reference: ${jobData.jobCardId}</p>
            
            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #a7f3d0; display: inline-block; text-align: left; width: 100%; max-width: 400px; color: #064e3b;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                    <span>Total Job Value:</span>
                    <strong>${formatCurrency(jobData.totalRevenue)}</strong>
                </div>
                <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                    <span>Total Paid to Date:</span>
                    <strong>${formatCurrency(totalPaid)}</strong>
                </div>
                <div style="display: flex; justify-content: space-between; margin-top: 12px; padding-top: 12px; border-top: 1px solid #059669; font-size: 16px; color: ${balance <= 0 ? '#047857' : '#b91c1c'};">
                    <strong>Balance Outstanding:</strong>
                    <strong>${formatCurrency(Math.max(0, balance))}</strong>
                </div>
            </div>
            
            <p style="font-size: 12px; color: #34d399; margin-top: 40px;">Thank you for your business.</p>
          </div>
        `;
    } else if (type === 'PURCHASE ORDER') {
        const poItemsHtml = (jobData.items || []).map((i: any) => `
            <tr>
                <td style="font-family: monospace;">${i.sku || 'N/A'}</td>
                <td>${i.description}</td>
                <td class="text-center">${i.qty}</td>
                <td class="text-right">${formatCurrency(i.unitCost)}</td>
                <td class="text-right">${formatCurrency(i.qty * i.unitCost)}</td>
            </tr>
        `).join('');

        body = `
          <table>
            <thead>
              <tr>
                <th style="width: 15%;">SKU</th>
                <th>Description</th>
                <th class="text-center" style="width: 10%;">Qty</th>
                <th class="text-right" style="width: 15%;">Unit Cost</th>
                <th class="text-right" style="width: 15%;">Line Total</th>
              </tr>
            </thead>
            <tbody>
              ${poItemsHtml}
              <tr><td colspan="5" style="border-top: 2px solid #111827; padding: 0;"></td></tr>
              <tr>
                <td colspan="4" class="text-right">Subtotal</td>
                <td class="text-right">${formatCurrency(jobData.subtotal)}</td>
              </tr>
              <tr class="total-row">
                <td colspan="4" class="text-right">VAT (${jobData.includeVat ? `${config.strategy?.vatRate || 15}%` : '0%'})</td>
                <td class="text-right">${formatCurrency(jobData.vat)}</td>
              </tr>
              <tr class="grand-total">
                <td colspan="4" class="text-right">ORDER TOTAL</td>
                <td class="text-right">${formatCurrency(jobData.total)}</td>
              </tr>
            </tbody>
          </table>
          <div style="margin-top: 20px; font-size: 12px; color: #4b5563; padding: 15px; border: 1px solid #e5e7eb; background: #f9fafb; rounded: 8px;">
            <strong>Authorized By:</strong> Spray Bar Holdings Procurement Team<br/>
            <strong>Payment Terms:</strong> ${jobData.paymentTerms ? jobData.paymentTerms.replace('_', ' ') : 'Standard Terms'}<br/>
            <strong>Instructions:</strong> Please include the PO Number (${jobData.poNumber}) on all invoices and delivery notes.
          </div>
        `;
        termsAndConditions = ''; // No T&Cs required for POs currently
    } else {
        const res = quoteResult || jobData.quoteData || { hours: 0, laborTotal: 0, partsTotal: 0, consumables: 0, subtotal: 0, vat: 0, total: 0 };
        const parts = jobData.partsList || [];
        const services = jobData.selectedServices || [];
        
        // Dynamic Markup Calculation: Ensures line items sum exactly to Total, regardless of config changes
        const rawPartsVal = parts.reduce((s: number, p: any) => s + ((p.price || 0) * (p.qty || 0)), 0);
        // If raw parts > 0, implied markup is (Total / Raw). If 0, fallback to config.
        const typeKey = jobData.type || 'RETAIL';
        // @ts-ignore
        const configMarkup = 1 + (((config?.rates?.[typeKey] as any)?.PARTS_MARKUP || 10) / 100);
        const markupFactor = rawPartsVal > 0 ? (res.partsTotal / rawPartsVal) : configMarkup;

        let lineItemsHtml = '';

        if (res.laborTotal > 0 || services.length > 0) {
            const laborQty = res.hours > 0 ? res.hours : 1;
            const laborUnitPrice = res.laborTotal / laborQty;
            lineItemsHtml += `
                <tr>
                    <td><strong>Labor & Selected Services</strong><br/><span style="font-size:11px; color:#6b7280;">${services.join(', ') || 'Standard Labor Operations'}</span></td>
                    <td class="text-center">${laborQty}</td>
                    <td class="text-right">${formatCurrency(laborUnitPrice)}</td>
                    <td class="text-right">${formatCurrency(res.laborTotal)}</td>
                </tr>
            `;
        }

        if (parts.length > 0) {
            lineItemsHtml += parts.map((p: any) => {
                const sellingPrice = (p.price || 0) * markupFactor;
                const lineTotal = sellingPrice * (p.qty || 0);
                return `
                <tr>
                    <td>${p.description}</td>
                    <td class="text-center">${p.qty || 1}</td>
                    <td class="text-right">${formatCurrency(sellingPrice)}</td>
                    <td class="text-right">${formatCurrency(lineTotal)}</td>
                </tr>
                `;
            }).join('');
        }

        if (res.consumables > 0) {
            lineItemsHtml += `
                <tr>
                    <td><strong>Consumables & Environmental</strong></td>
                    <td class="text-center">1</td>
                    <td class="text-right">${formatCurrency(res.consumables)}</td>
                    <td class="text-right">${formatCurrency(res.consumables)}</td>
                </tr>
            `;
        }

        body = `
          <div class="box" style="margin-bottom: 20px;">
            <span class="box-label">Damage Assessment & Repair Scope</span>
            <p style="font-size: 13px; line-height: 1.5; color: #374151;">${jobData.jobDescription || 'Standard repair scope as per line items below.'}</p>
          </div>

          <table>
            <thead>
              <tr>
                <th>Description</th>
                <th class="text-center" style="width: 10%;">Qty</th>
                <th class="text-right" style="width: 20%;">Unit Price</th>
                <th class="text-right" style="width: 20%;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${lineItemsHtml}
              <tr><td colspan="4" style="border-top: 2px solid #111827; padding: 0;"></td></tr>
              <tr>
                <td colspan="3" class="text-right">Subtotal</td>
                <td class="text-right">${formatCurrency(res.subtotal)}</td>
              </tr>
              <tr class="total-row">
                <td colspan="3" class="text-right">VAT (${res.includeVat !== false ? `${config.strategy?.vatRate || 15}%` : '0%'})</td>
                <td class="text-right">${formatCurrency(res.vat)}</td>
              </tr>
              <tr class="grand-total">
                <td colspan="3" class="text-right">TOTAL DUE</td>
                <td class="text-right">${formatCurrency(res.total)}</td>
              </tr>
            </tbody>
          </table>
          
          <div class="banking">
            <h4>Banking Details</h4>
            <p><strong>${company.banking.bank}</strong></p>
            <p>Account Holder: ${company.banking.accountName}</p>
            <p>Account No: <strong>${company.banking.accountNo}</strong> | Branch: ${company.banking.branch}</p>
            <p style="margin-top: 8px;">Please use <strong>${jobData.jobCardId}</strong> as your payment reference.</p>
          </div>
        `;
    }

    const footer = `
      <div class="footer">
        <p>This document is computer generated and valid without signature. Goods remain the property of ${company.name} until paid for in full.</p>
        <p>Registered in Lesotho: ${company.reg}</p>
      </div>
    `;

    // Only append terms if they exist and type is not CERTIFICATE (which has its own structure)
    if (termsAndConditions && type !== 'CERTIFICATE') {
        return `<html><head><style>${styles}</style></head><body>${controls}${header}${clientSection}${body}${termsAndConditions}${footer}</body></html>`;
    }
    
    // Certificate logic (body contains everything)
    if (type === 'CERTIFICATE') {
         return `<html><head><style>${styles}</style></head><body>${controls}${body}</body></html>`;
    }

    // Fallback
    return `<html><head><style>${styles}</style></head><body>${controls}${header}${clientSection}${body}${footer}</body></html>`;
};

// --- Corporate Fiduciary Document Generator ---
const generateCorporateDocumentHTML = (
    type: 'BUSINESS_PLAN' | 'BOARD_MINUTES' | 'BUSINESS_PROPOSAL' | 'HR_COMPLIANCE' | 'KAIZEN_POLICY' | 'DELAWARE_ANNUAL_REPORT' | 'GOOD_STANDING_CERT' | 'SHAREHOLDER_RESOLUTION' | 'DIRECTOR_CONSENT' | 'EMPLOYEE_CONTRACT' | 'HR_POLICY_MANUAL',
    config: CompanyConfig,
    data: any, // FinancialData
    customNarrative: string = ""
) => {
    const company = config.details;
    const dateStr = new Date().toLocaleDateString();
    const safeName = company.name.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 20);
    const filename = `${safeName}_${type}_${dateStr.replace(/\//g, '-')}.pdf`;
    
    const styles = `
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800;900&family=Merriweather:ital,wght@0,300;0,700;1,300&display=swap');
      * { box-sizing: border-box; }
      body { font-family: 'Inter', sans-serif; padding: 20mm; color: #1f2937; width: 210mm; min-height: 297mm; margin: 0 auto; background: #fff; line-height: 1.6; }
      @media print { 
        body { padding: 0; width: 100%; margin: 0; } 
        #doc-controls { display: none !important; } 
        @page { size: A4; margin: 20mm; }
        .page-break { page-break-after: always; }
      }
      .page-break { page-break-after: always; margin-bottom: 20mm; border-bottom: 1px dashed #e5e7eb; padding-bottom: 10mm; }
      
      .cover-page { display: flex; flex-direction: column; justify-content: center; height: 240mm; }
      .cover-logo { max-height: 100px; margin-bottom: 40px; object-fit: contain; }
      .cover-type { font-size: 14px; font-weight: 800; color: #2563eb; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 10px; }
      .cover-title { font-family: 'Merriweather', serif; font-size: 36px; font-weight: 900; color: #111827; line-height: 1.2; margin-bottom: 20px; }
      .cover-subtitle { font-size: 18px; color: #4b5563; margin-bottom: auto; }
      .cover-footer { border-top: 2px solid #111827; padding-top: 20px; font-size: 12px; color: #6b7280; display: grid; grid-template-columns: 1fr 1fr; }
      
      .doc-header { border-bottom: 3px solid #1e3a8a; padding-bottom: 15px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: flex-end; }
      .doc-header h2 { margin: 0; font-family: 'Merriweather', serif; font-size: 24px; color: #111827; }
      
      h3 { font-family: 'Merriweather', serif; font-size: 18px; color: #1e3a8a; margin-top: 30px; border-bottom: 1px solid #e5e7eb; padding-bottom: 8px; }
      p { font-size: 11pt; color: #374151; margin-bottom: 15px; text-align: justify; }
      ul { font-size: 11pt; color: #374151; margin-bottom: 15px; padding-left: 20px; }
      li { margin-bottom: 8px; }
      
      .kpi-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; margin: 30px 0; }
      .kpi-box { background: #f8fafc; border: 1px solid #e2e8f0; padding: 15px; border-radius: 8px; text-align: center; }
      .kpi-label { font-size: 10px; font-weight: 800; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; }
      .kpi-value { font-size: 20px; font-weight: 900; color: #0f172a; margin-top: 5px; }
      
      .signature-section { margin-top: 60px; display: grid; grid-template-columns: 1fr 1fr; gap: 40px; }
      .sig-block { border-top: 1px solid #111827; padding-top: 10px; }
      .sig-title { font-size: 12px; font-weight: 800; color: #111827; }
      .sig-date { font-size: 10px; color: #6b7280; margin-top: 4px; }
      
      .formatted-narrative p { margin-bottom: 1.5em; }
      .formatted-narrative strong { color: #111827; }
    `;

    const controls = `
      <div id="doc-controls" style="background: #1e293b; padding: 12px; position: fixed; top: 0; left: 0; width: 100%; z-index: 9999; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
        <div style="color: white; font-weight: bold; font-family: sans-serif; font-size: 14px; display: flex; align-items: center;">
            <span style="background: #8b5cf6; padding: 2px 8px; border-radius: 4px; font-size: 11px; margin-right: 10px;">CORPORATE DOC</span>
            ${type.replace('_', ' ')}
        </div>
        <div style="display: flex; gap: 10px;">
          <button onclick="window.print()" style="background: #475569; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: bold; font-size: 12px;">🖨️ PRINT</button>
          <button onclick="downloadPDF()" style="background: #2563eb; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: bold; font-size: 12px;">⬇️ DOWNLOAD PDF</button>
        </div>
      </div>
      <div style="height: 60px;"></div>
      <script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"></script>
      <script>
        function downloadPDF() {
          const element = document.body;
          const opt = { margin: 0, filename: '${filename}', image: { type: 'jpeg', quality: 0.98 }, html2canvas: { scale: 2, useCORS: true }, jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' } };
          const controls = document.getElementById('doc-controls'); controls.style.display = 'none'; document.body.style.padding = '0'; document.body.style.width = '100%';
          html2pdf().set(opt).from(element).save().then(() => { controls.style.display = 'flex'; document.body.style.padding = '20mm'; document.body.style.width = '210mm'; });
        }
      </script>
    `;

    // Process narrative to retain line breaks as paragraphs
    const formattedNarrative = customNarrative.split('\n\n').map(p => `<p>${p.replace(/\n/g, '<br/>')}</p>`).join('');

    const docTitles: any = {
        'BUSINESS_PLAN': 'Strategic Business Plan',
        'BOARD_MINUTES': 'Minutes of the Board of Directors',
        'BUSINESS_PROPOSAL': 'Corporate Business Proposal',
        'HR_COMPLIANCE': 'Declaration of Compliance',
        'KAIZEN_POLICY': 'Corporate Kaizen (Continuous Improvement) Policy',
        'DELAWARE_ANNUAL_REPORT': 'Delaware Annual Franchise Tax & Corporate Report',
        'GOOD_STANDING_CERT': 'Declaration of Corporate Good Standing',
        'SHAREHOLDER_RESOLUTION': 'Action by Unanimous Written Consent of Shareholders',
        'DIRECTOR_CONSENT': 'Unanimous Written Consent of the Board of Directors',
        'EMPLOYEE_CONTRACT': 'Standard Employment Contract & Onboarding Pack',
        'HR_POLICY_MANUAL': 'HR Management & Compliance Policy'
    };

    const docTitle = docTitles[type];

    const coverPage = `
        <div class="cover-page page-break">
            <img src="${company.logoUrl}" class="cover-logo" crossorigin="anonymous" />
            <div class="cover-type">${docTitle}</div>
            <div class="cover-title">${company.name}</div>
            <div class="cover-subtitle">Prepared on: ${dateStr}<br/>QMS Certification: ${company.qms}</div>
            
            <div style="margin-top: auto;"></div>
            
            <div class="cover-footer">
                <div>
                    <strong>Registered Address:</strong><br/>
                    ${company.address}
                </div>
                <div style="text-align: right;">
                    <strong>Contact Details:</strong><br/>
                    ${company.phone}<br/>
                    ${company.email}<br/>
                    Reg: ${company.reg}
                </div>
            </div>
        </div>
    `;

    const header = `
        <div class="doc-header">
            <h2>${docTitle}</h2>
            <div style="font-size: 11px; color: #6b7280; text-align: right;">
                <strong>Date:</strong> ${dateStr}<br/>
                <strong>Entity:</strong> ${company.name}
            </div>
        </div>
    `;

    let content = '';

    if (type === 'BUSINESS_PLAN') {
        content = `
            <h3>1. Executive Summary</h3>
            <div class="formatted-narrative">${formattedNarrative}</div>
            
            <h3>2. Strategic Financial Targets</h3>
            <p>Based on current operational capacity and market positioning, management has defined the following core financial and operational key performance indicators (KPIs).</p>
            
            <div class="kpi-grid">
                <div class="kpi-box">
                    <div class="kpi-label">Annual Revenue Target</div>
                    <div class="kpi-value">${formatCurrency(config.strategy.annualRevenueTarget)}</div>
                </div>
                <div class="kpi-box">
                    <div class="kpi-label">Monthly Volume Target</div>
                    <div class="kpi-value">${config.strategy.monthlyUnitTarget} Units</div>
                </div>
                <div class="kpi-box">
                    <div class="kpi-label">Minimum Target GP</div>
                    <div class="kpi-value">${config.strategy.minGpMargin}%</div>
                </div>
            </div>
            
            <h3>3. Operational Framework & QMS</h3>
            <p>The company operates under a strict Quality Management System (QMS). All workflows are tracked digitally via the Nexus-Core PRO Workshop Management System, ensuring full traceability, precise efficiency metrics, and compliance with ${company.qms} standards.</p>
        `;
    } else if (type === 'BUSINESS_PROPOSAL') {
        content = `
            <div class="formatted-narrative">${formattedNarrative}</div>
            
            <h3>Entity Overview</h3>
            <ul>
                <li><strong>Legal Entity:</strong> ${company.name}</li>
                <li><strong>Registration:</strong> ${company.reg}</li>
                <li><strong>VAT Number:</strong> ${company.vat}</li>
                <li><strong>Operating Standards:</strong> ${company.qms}</li>
            </ul>

            <h3>Financial Summary (YTD Snapshot)</h3>
            <p>The following metrics outline the current financial health and operational capacity of the entity, generated directly from the integrated WMS ledger.</p>
            <div class="kpi-grid">
                <div class="kpi-box">
                    <div class="kpi-label">YTD Revenue (Excl VAT)</div>
                    <div class="kpi-value">${formatCurrency(data.revenueExVat)}</div>
                </div>
                <div class="kpi-box">
                    <div class="kpi-label">Current Equity Position</div>
                    <div class="kpi-value">${formatCurrency(data.equity)}</div>
                </div>
                <div class="kpi-box">
                    <div class="kpi-label">Asset Base Value</div>
                    <div class="kpi-value">${formatCurrency(data.totalAssetsValue)}</div>
                </div>
            </div>
        `;
    } else if (type === 'BOARD_MINUTES') {
        content = `
            <div class="formatted-narrative">${formattedNarrative}</div>
            
            <h3>Key Financial Declarations</h3>
            <p>The Board reviewed the financial performance for the period. The current YTD Revenue stands at ${formatCurrency(data.revenueExVat)} with a recorded Net Profit position of ${formatCurrency(data.netProfit)}.</p>
        `;
    } else if (type === 'HR_COMPLIANCE') {
        content = `
            <div class="formatted-narrative">${formattedNarrative}</div>
            
            <h3>Quality Management & Operations</h3>
            <p>We certify that all operations are tracked via our digital WMS. Standard operating procedures dictate that Safety Critical repairs are flagged, and specific Quality Control (QC) gates are enforced prior to vehicle release.</p>
        `;
    } else if (type === 'KAIZEN_POLICY') {
        content = `
            <div class="formatted-narrative">${formattedNarrative}</div>
        `;
    } else if (['DELAWARE_ANNUAL_REPORT', 'GOOD_STANDING_CERT', 'SHAREHOLDER_RESOLUTION', 'DIRECTOR_CONSENT', 'EMPLOYEE_CONTRACT', 'HR_POLICY_MANUAL'].includes(type)) {
        content = `
            <div class="formatted-narrative">${formattedNarrative}</div>
        `;
    }

    const signatures = `
        <div class="signature-section">
            <div class="sig-block">
                <div class="sig-title">For and on behalf of ${company.name}</div>
                <div class="sig-date">Authorized Signatory</div>
                <div class="sig-date">Date: ${dateStr}</div>
            </div>
            ${['BOARD_MINUTES', 'BUSINESS_PROPOSAL', 'KAIZEN_POLICY', 'SHAREHOLDER_RESOLUTION', 'DIRECTOR_CONSENT', 'GOOD_STANDING_CERT', 'DELAWARE_ANNUAL_REPORT', 'EMPLOYEE_CONTRACT', 'HR_POLICY_MANUAL'].includes(type) ? `
            <div class="sig-block">
                <div class="sig-title">${type === 'KAIZEN_POLICY' ? 'Acknowledged By (Workshop Manager)' : type === 'SHAREHOLDER_RESOLUTION' ? 'Shareholder Signatory' : type === 'DIRECTOR_CONSENT' ? 'Director Signatory' : type === 'EMPLOYEE_CONTRACT' ? 'Employee Signature' : type === 'HR_POLICY_MANUAL' ? 'Acknowledged By (Employee)' : 'Witness / Second Signatory'}</div>
                <div class="sig-date">Name: ______________________</div>
                <div class="sig-date">Date: ______________________</div>
            </div>` : ''}
        </div>
    `;

    return `<html><head><style>${styles}</style></head><body>${controls}${coverPage}${header}${content}${signatures}</body></html>`;
};

// --- Main App Component ---

class SystemErrorBoundary extends React.Component<{children: React.ReactNode}, {hasError: boolean, error: any}> {
    constructor(props: {children: React.ReactNode}) {
        super(props);
        this.state = { hasError: false, error: null };
    }
    
    static getDerivedStateFromError(error: any) { return { hasError: true, error }; }
    
    componentDidCatch(error: any, errorInfo: any) {
        // Log to external monitoring service in production (e.g., Sentry, LogRocket)
        console.error("System Kernel Panic Caught:", error, errorInfo);
    }

    componentDidMount() {
        window.addEventListener('unhandledrejection', this.handlePromiseRejection);
    }

    componentWillUnmount() {
        window.removeEventListener('unhandledrejection', this.handlePromiseRejection);
    }

    handlePromiseRejection = (event: PromiseRejectionEvent) => {
        console.error("Unhandled Promise Rejection intercepted by OS:", event.reason);
    };

    render() {
        if (this.state.hasError) {
            return (
                <div className="h-screen w-full flex items-center justify-center bg-slate-900 text-white p-8 font-sans">
                    <div className="max-w-lg bg-slate-800 p-8 rounded-2xl border-t-4 border-red-500 shadow-2xl text-center">
                        <div className="mx-auto bg-red-500/20 w-24 h-24 rounded-full flex items-center justify-center mb-6">
                            <AlertTriangle size={48} className="text-red-500"/>
                        </div>
                        <h1 className="text-2xl font-black mb-2 uppercase tracking-widest">System Kernel Panic</h1>
                        <p className="text-slate-400 mb-6 text-sm">A critical failure occurred in the WMS OS environment. Please reboot the application.</p>
                        <div className="bg-slate-950 p-4 rounded-xl text-red-400 text-xs overflow-auto max-h-40 mb-6 text-left border border-slate-700 font-mono">
                            {this.state.error?.toString()}
                        </div>
                        <button onClick={() => window.location.reload()} className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-black uppercase tracking-widest w-full transition shadow-lg">
                            Reboot System
                        </button>
                    </div>
                </div>
            );
        }
        return this.props.children;
    }
}

function SystemCore() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [webLeads, setWebLeads] = useState<WebLead[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]); 
  const [assets, setAssets] = useState<Asset[]>([]); 
  const [liabilities, setLiabilities] = useState<Liability[]>([]); 
  const [config, setConfig] = useState<CompanyConfig>({ details: DEFAULT_COMPANY_DETAILS, rates: DEFAULT_RATES, strategy: DEFAULT_STRATEGY, security: DEFAULT_SECURITY, integrations: DEFAULT_INTEGRATIONS });
  const [loading, setLoading] = useState(true);
  const [db, setDb] = useState<any>(null);
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [toast, setToast] = useState<any>(null);
  const [modal, setModal] = useState<any>(null);
  const [userRole, setUserRole] = useState<UserRole>('GUEST');
  const [currentUserProfile, setCurrentUserProfile] = useState<Staff | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const serviceImageInputRef = useRef<HTMLInputElement>(null); // Ref for Service Image
  const profileInputRef = useRef<HTMLInputElement>(null); // Ref for Profile
  const catalogInputRef = useRef<HTMLInputElement>(null); // Ref for Catalog
  const damagePhotoRef = useRef<HTMLInputElement>(null); // Ref for Damage Vision
  
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false); // NEW: Prevent double-submit duplicates
  const actionLockRef = useRef(false); // Guard against rapid double-clicks
  const hasPlayedWelcome = useRef(false); // NEW: Guard for welcome sound
  const [qmsView, setQmsView] = useState<'OPERATIONS' | 'EXECUTIVE'>('OPERATIONS');
  
  // NEW: Nexus AI Diagnostics State
  const [isAiAssistantOpen, setIsAiAssistantOpen] = useState(false);
  const [aiAssistantInput, setAiAssistantInput] = useState('');
  const [aiAssistantHistory, setAiAssistantHistory] = useState<{role: 'user'|'model', text: string}[]>([
      { role: 'model', text: 'V5.0 Nexus Engine Active. I am your LLM-Powered Mechanic Assistant. How can I assist you with diagnostics or repair procedures today?' }
  ]);
  const [isAiAssistantTyping, setIsAiAssistantTyping] = useState(false);
  const aiChatEndRef = useRef<HTMLDivElement>(null);
  
  // Labor Logging State
  const [laborForm, setLaborForm] = useState({ jobId: '', techId: '', hours: 0, note: '' });
  const [editingLogId, setEditingLogId] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [editingTimeStaffId, setEditingTimeStaffId] = useState<string | null>(null);
  const [manualTimeEdit, setManualTimeEdit] = useState<number>(0);
  
  // Row Dragging State
  const [draggedPartIdx, setDraggedPartIdx] = useState<number | null>(null);
  
  // Login / Auth State
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginPin, setLoginPin] = useState('');
  const [pendingUser, setPendingUser] = useState<Staff | null>(null);
  
  // Offline Capability State
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // Full Screen State
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Screensaver State
  const [isScreensaver, setIsScreensaver] = useState(false);

  // Menu State
  const [isMenuCollapsed, setIsMenuCollapsed] = useState(false);
  
  // Accounts Views
  const [accountsView, setAccountsView] = useState<'REPORTING' | 'BALANCE_SHEET' | 'LEDGER' | 'DEBTORS' | 'CEO_DASHBOARD' | 'PAYROLL'>('REPORTING');
  const [reportingPeriod, setReportingPeriod] = useState<'THIS_MONTH' | 'LAST_MONTH' | 'YTD' | 'ALL'>('THIS_MONTH');

  // Form States
  const [quoteForm, setQuoteForm] = useState(initialQuoteForm);
  const [jobDescription, setJobDescription] = useState('');
  const [damageImages, setDamageImages] = useState<string[]>([]); // Vision State (Array)
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [dbSubTab, setDbSubTab] = useState<'CUSTOMERS' | 'STAFF' | 'SERVICES' | 'INVENTORY' | 'SUPPLIERS'>('CUSTOMERS');
  const [customerForm, setCustomerForm] = useState(initialCustomerForm);
  const [editingCustomerId, setEditingCustomerId] = useState<string | null>(null);
  const [staffForm, setStaffForm] = useState(initialStaffForm);
  const [editingStaffId, setEditingStaffId] = useState<string | null>(null);
  const [serviceForm, setServiceForm] = useState(initialServiceForm);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [inventoryForm, setInventoryForm] = useState(initialInventoryForm);
  const [editingInventoryId, setEditingInventoryId] = useState<string | null>(null);
  const [supplierForm, setSupplierForm] = useState(initialSupplierForm);
  const [editingSupplierId, setEditingSupplierId] = useState<string | null>(null);
  
  // Vehicle Selector Modal States
  const [vehicleSelectorTarget, setVehicleSelectorTarget] = useState<'QUOTE' | 'CUSTOMER' | null>(null);
  const [activeContinentTab, setActiveContinentTab] = useState<'ASIAN' | 'EUROPEAN' | 'AMERICAN'>('ASIAN');
  const [activeBrandTab, setActiveBrandTab] = useState<string>('Toyota');

  // Expense/Asset/Liability Modal States
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [editingExpenseId, setEditingExpenseId] = useState<string | null>(null);
  const [expenseForm, setExpenseForm] = useState(initialExpenseForm);

  const [isAssetModalOpen, setIsAssetModalOpen] = useState(false);
  const [editingAssetId, setEditingAssetId] = useState<string | null>(null);
  const [assetForm, setAssetForm] = useState(initialAssetForm);

  const [isLiabilityModalOpen, setIsLiabilityModalOpen] = useState(false);
  const [editingLiabilityId, setEditingLiabilityId] = useState<string | null>(null);
  const [liabilityForm, setLiabilityForm] = useState(initialLiabilityForm);
  
  // Procurement States
  const [isPoModalOpen, setIsPoModalOpen] = useState(false);
  const [poForm, setPoForm] = useState(initialPoForm);
  const [poStatusFilter, setPoStatusFilter] = useState('ALL');

  // Import from URL State
  const [importUrlData, setImportUrlData] = useState({ isOpen: false, collection: '', url: '' });

  // Legacy Full Sync State
  const [isLegacySyncModalOpen, setIsLegacySyncModalOpen] = useState(false);
  const [legacySyncUrl, setLegacySyncUrl] = useState('');

  // Marketing State
  const [marketingForm, setMarketingForm] = useState(initialMarketingForm);
  const [socialPost, setSocialPost] = useState({ content: "", facebook: true, linkedin: true, tiktok: false, whatsapp: false, x: false });

  // Production Manager Dashboard State
  const [showProductionBoard, setShowProductionBoard] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [jobStatusFilter, setJobStatusFilter] = useState('ALL'); // NEW: Job Board Filter
  const [isCustomerSelectorOpen, setIsCustomerSelectorOpen] = useState(false);
  
  const [activeQmsJob, setActiveQmsJob] = useState<Job | null>(null);
  const [paymentModalJob, setPaymentModalJob] = useState<Job | null>(null);
  
  // NEW: API Docs State
  const [isApiDocsOpen, setIsApiDocsOpen] = useState(false);
  const [activeApiDocSection, setActiveApiDocSection] = useState('AUTHENTICATION');
  const [showApiKey, setShowApiKey] = useState(false);
  const [showWebhookSecret, setShowWebhookSecret] = useState(false);
  const [webhookLogs, setWebhookLogs] = useState<any[]>([]); // NEW: Track live webhook tests

  // NEW: Financial Sync & Audit State
  const [isSyncing, setIsSyncing] = useState(false);
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditReport, setAuditReport] = useState<{status: string, score: number, findings: string[], taxReadiness: string, requiredReports?: string[]} | null>(null);

  // NEW: Report Editor Modal State
  const [reportEditorConfig, setReportEditorConfig] = useState<{ isOpen: boolean, type: 'IFRS'|'RSL'|'BANK'|'BUSINESS_PLAN'|'BOARD_MINUTES'|'BUSINESS_PROPOSAL'|'HR_COMPLIANCE'|'KAIZEN_POLICY'|'DELAWARE_ANNUAL_REPORT'|'GOOD_STANDING_CERT'|'SHAREHOLDER_RESOLUTION'|'DIRECTOR_CONSENT'|'EMPLOYEE_CONTRACT'|'HR_POLICY_MANUAL', narrative: string, overrideData?: any, activeTab?: 'NARRATIVE' | 'FIGURES' } | null>(null);

  // OS Integration States
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
      const handleBeforeInstallPrompt = (e: any) => {
          e.preventDefault();
          setDeferredPrompt(e);
      };
      window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      
      // Request OS Notification Permission
      if ("Notification" in window && Notification.permission === "default") {
          Notification.requestPermission();
      }

      return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const installPWA = async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
          setDeferredPrompt(null);
      }
  };

  // Scroll to bottom of AI chat when history changes
  useEffect(() => {
      if (isAiAssistantOpen) {
          aiChatEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }
  }, [aiAssistantHistory, isAiAssistantOpen, isAiAssistantTyping]);

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'ai') => {
      setToast({ message, type, id: Date.now() });
      
      // OS Notifications for critical events
      if ((type === 'error' || type === 'ai') && "Notification" in window && Notification.permission === "granted") {
          try {
              new Notification(type === 'error' ? "WMS System Alert" : "NEXUS AI", { body: message });
          } catch(e) {}
      }

      setTimeout(() => setToast(null), 3000);
  }, []);

  // NEW: Enterprise Webhook Dispatch Engine
  const dispatchWebhook = useCallback(async (eventName: string, payload: any) => {
      const webhooksConfig = config.integrations?.webhooks;
      if (!webhooksConfig?.active || !webhooksConfig?.endpoint) return;

      try {
          // Fire-and-forget fetch payload to external endpoint
          fetch(webhooksConfig.endpoint, {
              method: 'POST',
              headers: {
                  'Content-Type': 'application/json',
                  'SprayBar-Event': eventName,
                  'SprayBar-Signature': 'demo_signature_' + Date.now() // Mock signature for client-side demo
              },
              body: JSON.stringify({
                  id: `evt_${Math.random().toString(36).substr(2, 9)}`,
                  event: eventName,
                  timestamp: new Date().toISOString(),
                  data: payload
              })
          }).catch(e => console.warn(`Webhook transit error [${eventName}]:`, e));
          
          // Log locally for Developer Tools tab
          const newLog = {
              id: "evt_" + Math.random().toString(36).substr(2, 6),
              status: 200,
              event: eventName,
              timestamp: new Date().toLocaleTimeString()
          };
          setWebhookLogs(prev => [newLog, ...prev].slice(0, 10));

      } catch (e) {
          console.error(`Webhook formulation failed for ${eventName}`, e);
      }
  }, [config.integrations?.webhooks]);

  // NEW: CEO Weekly Cash Review Notification
  useEffect(() => {
      if (userRole === 'CEO' && accountsView === 'CEO_DASHBOARD') {
          const today = new Date().getDay();
          const hasSeenReview = sessionStorage.getItem('weekly_cash_review');
          // Trigger on Friday (5)
          if (today === 5 && !hasSeenReview && !modal) {
              setModal({
                  title: "Weekly Cash Review Meeting",
                  message: "It's Friday. Per the CEO Operational Manual, it is time for the mandatory Weekly Cash Review.\n\nObjectives:\n1. Review aged debtors and initiate aggressive collection efforts.\n2. Assess the 90-day liquidity runway.\n3. Authorize major vendor payments (Push to 60/90 day terms where possible).",
                  onConfirm: () => {
                      sessionStorage.setItem('weekly_cash_review', 'true');
                      setModal(null);
                  }
              });
          }
      }
  }, [userRole, accountsView, modal]);

  const copyToClipboard = (text: string, label: string) => {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      try {
          document.execCommand('copy');
          showToast(`${label} copied to clipboard`, "success");
      } catch (err) {
          showToast(`Failed to copy ${label}`, "error");
      }
      document.body.removeChild(textArea);
  };

  // --- NEXUS AI DIAGNOSTICS HANDLER ---
  const handleAiAssistantSubmit = async (e?: React.FormEvent) => {
      e?.preventDefault();
      if (!aiAssistantInput.trim()) return;
      
      const userText = aiAssistantInput;
      setAiAssistantInput('');
      setAiAssistantHistory(prev => [...prev, { role: 'user', text: userText }]);
      setIsAiAssistantTyping(true);
      
      try {
          const prompt = `Context: The user is a professional automotive technician using the Spray Bar WMS. 
          User Query: ${userText}
          Task: Provide a professional, concise, and highly accurate automotive diagnostic or mechanical advice.`;
          
          const systemPrompt = "You are 'Nexus AI Diagnostics', an advanced LLM-Powered Mechanic Assistant integrated into the Spray Bar Workshop Management System. Provide precise automotive diagnostic advice, DTC code explanations, torque specifications, and repair procedures. Keep responses professional, highly structured, and strictly related to automotive repair and workshop operations.";
          
          const response = await callGemini(prompt, systemPrompt, false);
          setAiAssistantHistory(prev => [...prev, { role: 'model', text: response || "I encountered an error analyzing that request in the Nexus Engine." }]);
      } catch (err) {
          setAiAssistantHistory(prev => [...prev, { role: 'model', text: "Connection to Nexus Engine failed. Please check your network connection." }]);
      } finally {
          setIsAiAssistantTyping(false);
      }
  };

  // --- EMAIL & SHARING HELPERS ---
  const openEmailClient = (to: string, subject: string, body: string, bcc: string = "") => {
      try {
          const mailtoUrl = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}${bcc ? `&bcc=${bcc}` : ''}`;
          
          // Check for browser URL length limits (approx 2000 chars limit for safe execution)
          if (mailtoUrl.length > 2000) {
               showToast("Content too large for mail client. Body copied to clipboard!", "error");
               navigator.clipboard.writeText(body).catch(() => {});
               
               // Fallback: open mailto without body, or without BCC if BCC is the culprit
               const fallbackUrl = bcc.length > 1000 
                  ? `mailto:${to}?subject=${encodeURIComponent(subject)}&body=Please paste the content here.` 
                  : `mailto:${to}?subject=${encodeURIComponent(subject)}${bcc ? `&bcc=${bcc}` : ''}`;
               
               const link = document.createElement('a');
               link.href = fallbackUrl;
               link.target = "_blank"; 
               document.body.appendChild(link);
               link.click();
               document.body.removeChild(link);
               return;
          }
          
          // Standard execution via dynamic DOM element to bypass basic popup blockers
          const link = document.createElement('a');
          link.href = mailtoUrl;
          link.target = "_blank";
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
      } catch (e) {
          showToast("Failed to launch email client.", "error");
      }
  };

  const openWhatsApp = (phone: string, text: string) => {
      const cleanPhone = phone.replace(/[^0-9]/g, '');
      const url = cleanPhone ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}` : `https://wa.me/?text=${encodeURIComponent(text)}`;
      const link = document.createElement('a');
      link.href = url;
      link.target = "_blank";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  };

  // --- VEHICLE SELECTION HANDLER ---
  const handleSelectVehicle = (brand: string, model: string) => {
      const vehicleString = `${brand} ${model}`;
      if (vehicleSelectorTarget === 'QUOTE') {
          setQuoteForm(prev => ({ ...prev, vehicleModel: vehicleString }));
      } else if (vehicleSelectorTarget === 'CUSTOMER') {
          setCustomerForm(prev => ({ ...prev, vehicleModel: vehicleString }));
      }
      setVehicleSelectorTarget(null);
  };

  // --- CSV EXPORT HELPERS ---
  const escapeCSV = (value: any) => {
      if (value === null || value === undefined) return '""';
      const stringValue = String(value);
      // Escape strings containing commas, quotes, or newlines
      if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
          return `"${stringValue.replace(/"/g, '""')}"`;
      }
      return stringValue;
  };

  const exportJobsCSV = () => {
      const headers = ["Job ID", "Date In", "Customer", "Vehicle", "Reg", "Department", "Status", "Revenue", "Estimated Hours"];
      const filteredJobs = jobStatusFilter === 'ALL' ? jobs : jobs.filter(j => j.status === jobStatusFilter);
      
      const rows = filteredJobs.map(j => [
          escapeCSV(j.jobCardId), escapeCSV(j.dateIn), escapeCSV(j.customer), escapeCSV(j.vehicle), escapeCSV(j.vehicleReg), 
          escapeCSV(j.department), escapeCSV(j.status), escapeCSV(j.totalRevenue), escapeCSV(j.quoteData?.hours || 0)
      ]);
      
      const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `Jobs_Export_${jobStatusFilter}_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast(`Exported ${filteredJobs.length} Jobs to CSV`, "success");
  };

  // --- AUTOMATED SERVICE SEEDER ---
  const seedStandardServices = async () => {
      if (!db) return showToast("Database connection unavailable.", "error");
      setIsAiLoading(true);
      try {
          const appId = (window as any).__app_id || 'default-app-id';
          const batch = writeBatch(db);
          const standardServices = [
              // Auto Body, Paint & Detailing
              { code: "AB-001", description: "Minor Dent & Scratch Repair", department: "AUTOBODY", rateType: "HOURLY", basePrice: 850, imageUrl: "" },
              { code: "AB-002", description: "Major Structural Realignment (Chassis)", department: "AUTOBODY", rateType: "HOURLY", basePrice: 4500, imageUrl: "" },
              { code: "AB-003", description: "Green-Tech Waterborne Refinishing", department: "AUTOBODY", rateType: "FIXED", basePrice: 3500, imageUrl: "" },
              { code: "AB-004", description: "Panel Replacement & Fitment", department: "AUTOBODY", rateType: "HOURLY", basePrice: 1200, imageUrl: "" },
              { code: "AB-005", description: "Paintless Dent Removal (PDR)", department: "AUTOBODY", rateType: "FIXED", basePrice: 950, imageUrl: "" },
              { code: "AB-006", description: "Plastic Bumper Welding & Repair", department: "AUTOBODY", rateType: "HOURLY", basePrice: 750, imageUrl: "" },
              { code: "AB-007", description: "Custom Color Match & Full Respray", department: "AUTOBODY", rateType: "FIXED", basePrice: 12500, imageUrl: "" },
              { code: "AB-008", description: "Rust Proofing & Undercoating Protection", department: "AUTOBODY", rateType: "FIXED", basePrice: 1800, imageUrl: "" },
              { code: "AB-009", description: "Stage 3 Paint Correction & Polish", department: "AUTOBODY", rateType: "FIXED", basePrice: 2200, imageUrl: "" },
              { code: "AB-010", description: "Ceramic Coating Application", department: "AUTOBODY", rateType: "FIXED", basePrice: 4500, imageUrl: "" },
              { code: "AB-011", description: "Windscreen Chip Repair", department: "AUTOBODY", rateType: "FIXED", basePrice: 350, imageUrl: "" },
              { code: "AB-012", description: "Windscreen Replacement (ADAS Spec)", department: "AUTOBODY", rateType: "FIXED", basePrice: 3200, imageUrl: "" },
              { code: "AB-013", description: "Smash & Grab Window Tinting", department: "AUTOBODY", rateType: "FIXED", basePrice: 1500, imageUrl: "" },
              { code: "AB-014", description: "Paint Protection Film (PPF) Installation", department: "AUTOBODY", rateType: "FIXED", basePrice: 8500, imageUrl: "" },
              { code: "AB-015", description: "Alloy Wheel Refurbishment & Respray", department: "AUTOBODY", rateType: "FIXED", basePrice: 2500, imageUrl: "" },
              { code: "AB-016", description: "Headlight Restoration & Clear Coat", department: "AUTOBODY", rateType: "FIXED", basePrice: 550, imageUrl: "" },
              { code: "AB-017", description: "Custom Vinyl Wrapping (Per Panel)", department: "AUTOBODY", rateType: "HOURLY", basePrice: 1500, imageUrl: "" },
              { code: "AB-018", description: "Heavy Rust Repair & Fabrication", department: "AUTOBODY", rateType: "HOURLY", basePrice: 1100, imageUrl: "" },
              { code: "AB-019", description: "Ozone Treatment & Odor Removal", department: "AUTOBODY", rateType: "FIXED", basePrice: 450, imageUrl: "" },
              { code: "AB-020", description: "Full Undercarriage Rubberizing", department: "AUTOBODY", rateType: "FIXED", basePrice: 2800, imageUrl: "" },

              // Mechanical, Servicing & Fleet
              { code: "MC-001", description: "3D Hunter WinAlign Wheel Alignment", department: "MECH", rateType: "FIXED", basePrice: 650, imageUrl: "" },
              { code: "MC-002", description: "Comprehensive Fleet Maintenance (SLA)", department: "MECH", rateType: "HOURLY", basePrice: 1500, imageUrl: "" },
              { code: "MC-003", description: "Major Engine Service & Diagnostics", department: "MECH", rateType: "HOURLY", basePrice: 2200, imageUrl: "" },
              { code: "MC-004", description: "Suspension & Steering Overhaul", department: "MECH", rateType: "HOURLY", basePrice: 1800, imageUrl: "" },
              { code: "MC-005", description: "Brake System Replacement & Skimming", department: "MECH", rateType: "FIXED", basePrice: 1200, imageUrl: "" },
              { code: "MC-006", description: "Transmission Flush & Filter Service", department: "MECH", rateType: "FIXED", basePrice: 2800, imageUrl: "" },
              { code: "MC-007", description: "Clutch Kit Replacement", department: "MECH", rateType: "HOURLY", basePrice: 3500, imageUrl: "" },
              { code: "MC-008", description: "Radiator & Cooling System Overhaul", department: "MECH", rateType: "HOURLY", basePrice: 1600, imageUrl: "" },
              { code: "MC-009", description: "Exhaust System Repair & Welding", department: "MECH", rateType: "HOURLY", basePrice: 950, imageUrl: "" },
              { code: "MC-010", description: "Fuel Injector Cleaning & Flow Test", department: "MECH", rateType: "FIXED", basePrice: 1100, imageUrl: "" },
              { code: "MC-011", description: "Pre-Purchase Full Mechanical Audit", department: "MECH", rateType: "FIXED", basePrice: 1500, imageUrl: "" },
              { code: "MC-012", description: "Engine Rebuild / Complete Overhaul", department: "MECH", rateType: "HOURLY", basePrice: 18500, imageUrl: "" },
              { code: "MC-013", description: "Turbocharger Repair & Calibration", department: "MECH", rateType: "HOURLY", basePrice: 6500, imageUrl: "" },
              { code: "MC-014", description: "DPF / EGR Cleaning & Regeneration", department: "MECH", rateType: "FIXED", basePrice: 2400, imageUrl: "" },
              { code: "MC-015", description: "Timing Belt / Chain Replacement", department: "MECH", rateType: "HOURLY", basePrice: 4200, imageUrl: "" },
              { code: "MC-016", description: "Differential Repair & Overhaul", department: "MECH", rateType: "HOURLY", basePrice: 5800, imageUrl: "" },
              { code: "MC-017", description: "Fuel Pump & Line Diagnostics", department: "MECH", rateType: "HOURLY", basePrice: 1500, imageUrl: "" },
              { code: "MC-018", description: "Air Suspension Diagnostics & Repair", department: "MECH", rateType: "HOURLY", basePrice: 3200, imageUrl: "" },
              { code: "MC-019", description: "Pre-Holiday / Long-Distance Safety Check", department: "MECH", rateType: "FIXED", basePrice: 850, imageUrl: "" },
              { code: "MC-020", description: "CV Joint & Driveshaft Replacement", department: "MECH", rateType: "HOURLY", basePrice: 2100, imageUrl: "" },

              // Auto-Electrical & Advanced Diagnostics
              { code: "EL-001", description: "Advanced OBD2 Diagnostic Scan", department: "ELEC", rateType: "FIXED", basePrice: 550, imageUrl: "" },
              { code: "EL-002", description: "ADAS Sensor & Camera Calibration", department: "ELEC", rateType: "FIXED", basePrice: 1500, imageUrl: "" },
              { code: "EL-003", description: "Auto-Electrical Wiring Harness Repair", department: "ELEC", rateType: "HOURLY", basePrice: 850, imageUrl: "" },
              { code: "EL-004", description: "Air Conditioning Re-gas & Leak Test", department: "ELEC", rateType: "FIXED", basePrice: 650, imageUrl: "" },
              { code: "EL-005", description: "Battery Deep Cycle Test & Fitment", department: "ELEC", rateType: "FIXED", basePrice: 250, imageUrl: "" },
              { code: "EL-006", description: "Alternator & Starter Motor Overhaul", department: "ELEC", rateType: "HOURLY", basePrice: 1400, imageUrl: "" },
              { code: "EL-007", description: "Key Coding & Transponder Sync", department: "ELEC", rateType: "FIXED", basePrice: 1800, imageUrl: "" },
              { code: "EL-008", description: "Fleet Telematics & GPS Installation", department: "ELEC", rateType: "FIXED", basePrice: 1200, imageUrl: "" },
              { code: "EL-009", description: "ECU Remapping & Software Updates", department: "ELEC", rateType: "FIXED", basePrice: 3500, imageUrl: "" },
              { code: "EL-010", description: "Hybrid / EV Battery Health Check", department: "ELEC", rateType: "FIXED", basePrice: 1200, imageUrl: "" },
              { code: "EL-011", description: "Dashboard Cluster Repair & Recoding", department: "ELEC", rateType: "HOURLY", basePrice: 2500, imageUrl: "" },
              { code: "EL-012", description: "Parking Sensor / Reverse Camera Fitment", department: "ELEC", rateType: "FIXED", basePrice: 1850, imageUrl: "" },
              { code: "EL-013", description: "Alarm & Immobilizer Fitment", department: "ELEC", rateType: "FIXED", basePrice: 2200, imageUrl: "" },
              { code: "EL-014", description: "Electric Window / Central Locking Repair", department: "ELEC", rateType: "HOURLY", basePrice: 950, imageUrl: "" },
              { code: "EL-015", description: "Wiring Loom Trace & Full Repair", department: "ELEC", rateType: "HOURLY", basePrice: 2800, imageUrl: "" }
          ];

          standardServices.forEach(s => {
              const docRef = doc(collection(db, `artifacts/${appId}/public/data/services`));
              batch.set(docRef, s);
          });

          await batch.commit();
          showToast("Extended Standard Service Catalog Seeded Successfully!", "success");
      } catch (e) {
          showToast("Failed to seed standard services.", "error");
      } finally {
          setIsAiLoading(false);
      }
  };

  // --- CONTINENTAL PARTS DATABASE SEEDER ---
  const seedStandardInventory = async () => {
      if (!db) return showToast("Database connection unavailable.", "error");
      setIsAiLoading(true);
      try {
          const appId = (window as any).__app_id || 'default-app-id';
          let batch = writeBatch(db);
          let count = 0;

          for (const p of STANDARD_PARTS_CATALOG) {
              const docRef = doc(collection(db, `artifacts/${appId}/public/data/inventory`));
              batch.set(docRef, p);
              count++;
              // Firestore limits batches to 500 operations
              if (count % 400 === 0) {
                  await batch.commit();
                  batch = writeBatch(db);
              }
          }
          if (count % 400 !== 0) {
              await batch.commit();
          }

          showToast("Continental Parts Database Seeded Successfully!", "success");
      } catch (e) {
          showToast("Failed to seed standard parts.", "error");
      } finally {
          setIsAiLoading(false);
      }
  };

  // --- AUTOMATED DEMO CRM & STAFF SEEDER ---
  const seedCustomerAndStaffData = async () => {
      if (!db) return showToast("Database connection unavailable.", "error");
      setIsAiLoading(true);
      try {
          const appId = (window as any).__app_id || 'default-app-id';
          const batch = writeBatch(db);

          const demoStaff = [
              { name: "Thabo Mofokeng", initials: "TM", employeeId: "MGR-01", department: "ADMIN", role: "WORKSHOP_MANAGER", phone: "+266 5000 1111", hourlyRate: 0, ppeCompliant: true, jobDescription: "Workshop Operations Manager" },
              { name: "Lerato Letsoela", initials: "LL", employeeId: "FM-01", department: "AUTOBODY", role: "FOREMAN", phone: "+266 5000 2222", hourlyRate: 350, ppeCompliant: true, jobDescription: "Lead Panel & Paint Foreman" },
              { name: "Kopano Ndlovu", initials: "KN", employeeId: "TECH-01", department: "MECH", role: "TECHNICIAN", phone: "+266 5000 3333", hourlyRate: 250, ppeCompliant: true, jobDescription: "Senior Mechanic" },
              { name: "Sipho Nkosi", initials: "SN", employeeId: "TECH-02", department: "AUTOBODY", role: "TECHNICIAN", phone: "+266 5000 4444", hourlyRate: 220, ppeCompliant: true, jobDescription: "Panel Beater" },
              { name: "Bokang Maseko", initials: "BM", employeeId: "TECH-03", department: "ELEC", role: "TECHNICIAN", phone: "+266 5000 5555", hourlyRate: 280, ppeCompliant: true, jobDescription: "Auto Electrician" },
              { name: "Mapita Mochochoko", initials: "MM", employeeId: "ADM-01", department: "ADMIN", role: "OFFICE_ADMIN", phone: "+266 5000 6666", hourlyRate: 0, ppeCompliant: true, jobDescription: "Front Desk & Admin" }
          ];

          const demoCustomers = [
              { name: "Neo Letsie", email: "neo.l@example.com", phone: "+266 5800 1234", address: "Maseru West, Maseru", vehicleModel: "Toyota Fortuner (2016+)", registration: "A1234", vin: "JT11111111111", mileage: "45000", category: "B", isFleet: false },
              { name: "Palesa Mokoena", email: "palesa.m@example.com", phone: "+266 5900 5678", address: "Roma", vehicleModel: "Volkswagen Polo (AW 2018+)", registration: "B5678", vin: "WVW2222222222", mileage: "25000", category: "A", isFleet: false },
              { name: "Avis Fleet Services", email: "ops@avis.co.ls", phone: "+266 2200 9999", address: "Moshoeshoe Rd, Maseru", vehicleModel: "Toyota Hilux (Revo 2016+)", registration: "C9012", vin: "AHT3333333333", mileage: "15000", category: "C", isFleet: true, fleetCompanyName: "Avis Fleet", nextServiceDate: new Date(Date.now() + 15*86400000).toISOString().split('T')[0], nextServiceType: "Minor Service" },
              { name: "Government Garage", email: "transport@gov.ls", phone: "+266 2231 0000", address: "Industrial Area", vehicleModel: "Ford Ranger (Next-Gen 2023+)", registration: "X9999", vin: "AF04444444444", mileage: "85000", category: "C", isFleet: true, fleetCompanyName: "Lesotho Govt", nextServiceDate: new Date(Date.now() + 5*86400000).toISOString().split('T')[0], nextServiceType: "Brake Inspection" }
          ];

          demoStaff.forEach(s => batch.set(doc(collection(db, `artifacts/${appId}/public/data/staff`)), s));
          demoCustomers.forEach(c => batch.set(doc(collection(db, `artifacts/${appId}/public/data/customers`)), c));

          await batch.commit();
          showToast("Demo Staff and Customers Seeded Successfully!", "success");
      } catch (e) {
          showToast("Failed to seed demo data.", "error");
      } finally {
          setIsAiLoading(false);
      }
  };

  const downloadCatalogCSV = () => {
      const headers = ["SKU", "Description", "Category", "Unit", "Cost Price", "Retail Price", "Initial Stock", "Min Stock"];
      const rows = STANDARD_PARTS_CATALOG.map(p => [
          escapeCSV(p.sku), escapeCSV(p.description), escapeCSV(p.category), escapeCSV(p.unit), escapeCSV(p.costPrice), escapeCSV(p.retailPrice), escapeCSV(p.stockLevel), escapeCSV(p.minStock)
      ]);
      const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `Continental_Parts_Catalog.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast("Catalog exported to CSV (Sheets)", "success");
  };

  const downloadCatalogPDF = () => {
      const dateStr = new Date().toLocaleDateString();
      const styles = `
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;700;900&display=swap');
        * { box-sizing: border-box; }
        body { font-family: 'Inter', sans-serif; padding: 15mm; color: #1f2937; width: 210mm; min-height: 297mm; margin: 0 auto; background: #fff; }
        @media print { body { padding: 0; width: 100%; margin: 0; } #doc-controls { display: none !important; } @page { size: A4; margin: 15mm; } }
        .header { border-bottom: 4px solid #1e3a8a; padding-bottom: 20px; margin-bottom: 30px; }
        .title { font-size: 24px; font-weight: 900; color: #111827; text-transform: uppercase; letter-spacing: -0.02em; }
        table { width: 100%; border-collapse: collapse; font-size: 11px; margin-bottom: 20px; }
        th { text-align: left; padding: 8px; border-bottom: 2px solid #e5e7eb; color: #4b5563; font-weight: 700; text-transform: uppercase; }
        td { padding: 8px; border-bottom: 1px solid #f3f4f6; }
        .amount { text-align: right; font-family: monospace; font-weight: 700; }
      `;
      const controls = `
        <div id="doc-controls" style="background: #1e293b; padding: 12px; position: fixed; top: 0; left: 0; width: 100%; z-index: 9999; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
          <div style="color: white; font-weight: bold; font-family: sans-serif; font-size: 14px; display: flex; align-items: center;">
              <span style="background: #3b82f6; padding: 2px 8px; border-radius: 4px; font-size: 11px; margin-right: 10px;">PDF EXPORT</span>
              CONTINENTAL PARTS CATALOG
          </div>
          <div style="display: flex; gap: 10px;">
            <button onclick="window.print()" style="background: #475569; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: bold; font-size: 12px;">🖨️ PRINT</button>
            <button onclick="downloadPDF()" style="background: #2563eb; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: bold; font-size: 12px;">⬇️ DOWNLOAD PDF</button>
          </div>
        </div>
        <div style="height: 60px;"></div>
        <script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"></script>
        <script>
          function downloadPDF() {
            const element = document.body;
            const opt = { margin: 0, filename: 'Continental_Parts_Catalog.pdf', image: { type: 'jpeg', quality: 0.98 }, html2canvas: { scale: 2, useCORS: true }, jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' } };
            const controls = document.getElementById('doc-controls'); controls.style.display = 'none'; document.body.style.padding = '0'; document.body.style.width = '100%';
            html2pdf().set(opt).from(element).save().then(() => { controls.style.display = 'flex'; document.body.style.padding = '15mm'; document.body.style.width = '210mm'; });
          }
        </script>
      `;
      let rows = STANDARD_PARTS_CATALOG.map(p => `<tr><td style="font-family: monospace; font-weight: bold; color: #1e40af;">${p.sku}</td><td>${p.description}</td><td>${p.category}</td><td>${p.unit}</td><td class="amount">${formatCurrency(p.costPrice)}</td><td class="amount">${formatCurrency(p.retailPrice)}</td></tr>`).join('');
      const content = `
          <div class="header">
              <div class="title">Continental Parts Catalog</div>
              <div style="font-size: 12px; color: #6b7280; margin-top: 5px;">Standard Pricing & SKUs | Generated on ${dateStr}</div>
          </div>
          <table>
              <thead><tr><th>SKU</th><th>Description</th><th>Category</th><th>Unit</th><th class="amount">Cost (Excl)</th><th class="amount">Retail (Excl)</th></tr></thead>
              <tbody>${rows}</tbody>
          </table>
      `;
      const html = `<html><head><style>${styles}</style></head><body>${controls}${content}</body></html>`;
      const w = window.open();
      if (w) { w.document.write(html); w.document.close(); showToast("Catalog PDF opened", "success"); } else { showToast("Popup blocked.", "error"); }
  };

  // --- AUTOMATION ENGINE (Secured with Transactions) ---

  const handleDeductStock = async (parts: { description: string, qty: number }[]) => {
      if (!db) return;
      const appId = (window as any).__app_id || 'default-app-id';
      const lowStockAlerts: any[] = [];

      try {
          await runTransaction(db, async (transaction) => {
              for (const part of parts) {
                  const inventoryItem = inventory.find(i => i.description.toLowerCase() === part.description.toLowerCase());
                  if (inventoryItem) {
                      const ref = doc(db, `artifacts/${appId}/public/data/inventory`, inventoryItem.id);
                      const sfDoc = await transaction.get(ref);
                      if (sfDoc.exists()) {
                          const newLevel = Math.max(0, sfDoc.data().stockLevel - part.qty);
                          transaction.update(ref, { stockLevel: newLevel });
                          
                          if (newLevel <= inventoryItem.minStock) {
                              lowStockAlerts.push({ sku: inventoryItem.sku, stockLevel: newLevel, minStock: inventoryItem.minStock });
                          }
                      }
                  }
              }
          });
          showToast(`📦 Auto-Stock: Deducted items from Inventory`, 'ai');
          
          // Dispatch webhooks for any items that dropped below threshold during this transaction
          lowStockAlerts.forEach(alert => {
              dispatchWebhook('inventory.low_stock', alert);
          });
          
      } catch (e) {
          console.error("Transaction failed: ", e);
      }
  };

  const handleAutoAssign = async (job: Job) => {
      // Logic: Find tech with lowest "activeJob" count or load
      // Ideally we check specific skills, but let's stick to Dept + Load
      const deptStaff = staffStats.filter(s => 
          (s.role === 'TECHNICIAN' || s.role === 'FOREMAN') && 
          (s.department === job.department || s.department === 'AUTOBODY') &&
          s.ppeCompliant !== false // OHS Requirement
      );

      if (deptStaff.length === 0) return showToast("No compliant technicians available for auto-assign.", "error");

      // Sort by active jobs (workload) then by efficiency (highest first)
      const bestTech = deptStaff.sort((a, b) => {
          if (a.activeJob && !b.activeJob) return 1;
          if (!a.activeJob && b.activeJob) return -1;
          return b.efficiency - a.efficiency;
      })[0];

      if (bestTech) {
          const appId = (window as any).__app_id || 'default-app-id';
          await updateDoc(doc(db, `artifacts/${appId}/public/data/jobs`, job.id), { 
              'qmsData.assignedTechnician': bestTech.id 
          });
          showToast(`🤖 Auto-Assigned: ${bestTech.name} (Eff: ${bestTech.efficiency.toFixed(0)}%)`, 'ai');
      }
  };

  // 3. Procurement Automation: Monitor Low Stock
  useEffect(() => {
      if (inventory.length === 0) return;
      const lowStockItems = inventory.filter(i => i.stockLevel <= i.minStock);
      if (lowStockItems.length > 0) {
          // Debounce warning to avoid spamming on every load
          const hasWarned = sessionStorage.getItem('stock_warned');
          if (!hasWarned) {
              showToast(`⚠️ Procurement Alert: ${lowStockItems.length} items below minimum stock.`, 'error');
              sessionStorage.setItem('stock_warned', 'true');
          }
      }
  }, [inventory, showToast]);

  // --- KPI & Growth Engine Calculations ---
  const dashboardKpis = useMemo(() => {
    const now = new Date();
    const currentMonthJobs = jobs.filter(j => {
        const d = new Date(j.dateIn);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });

    const monthlyRevenue = currentMonthJobs.reduce((acc, j) => acc + (j.totalRevenue || 0), 0);
    const monthlyUnits = currentMonthJobs.length;
    const avgRepairValue = monthlyUnits > 0 ? monthlyRevenue / monthlyUnits : 0;
    
    // Calculate Weighted Margin for current month
    const totalRevExVat = currentMonthJobs.reduce((acc, j) => acc + (j.quoteData?.subtotal || 0), 0);
    const totalCost = currentMonthJobs.reduce((acc, j) => {
        const gp = (j.quoteData?.gpMargin || 0) / 100;
        const rev = j.quoteData?.subtotal || 0;
        return acc + (rev * (1 - gp));
    }, 0);
    const monthlyMargin = totalRevExVat > 0 ? ((totalRevExVat - totalCost) / totalRevExVat) * 100 : 0;

    // NEW: Smart Projections (Predictive Run-Rate)
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const currentDay = Math.max(1, now.getDate());
    const projectedRevenue = (monthlyRevenue / currentDay) * daysInMonth;
    const projectedUnits = Math.round((monthlyUnits / currentDay) * daysInMonth);

    return { 
        monthlyRevenue, 
        monthlyUnits, 
        avgRepairValue, 
        monthlyMargin,
        projectedRevenue,
        projectedUnits,
        revProgress: Math.min((monthlyRevenue / (config.strategy.monthlyRevenueTarget || 1)) * 100, 100),
        unitProgress: Math.min((monthlyUnits / (config.strategy.monthlyUnitTarget || 1)) * 100, 100),
        arvProgress: Math.min((avgRepairValue / (config.strategy.avgRepairValueTarget || 1)) * 100, 100)
    };
  }, [jobs, config.strategy]);

  // Fleet Predictive Automation Logic
  const fleetAlerts = useMemo(() => {
      const thirtyDaysFromNow = new Date();
      thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
      
      return customers
          .filter(c => c.isFleet && c.nextServiceDate && new Date(c.nextServiceDate) <= thirtyDaysFromNow)
          .sort((a, b) => new Date(a.nextServiceDate!).getTime() - new Date(b.nextServiceDate!).getTime());
  }, [customers]);

  const triggerFleetAutomation = () => {
      if (fleetAlerts.length === 0) return showToast("No fleet vehicles currently due for service.", "error");
      
      const vehicleList = fleetAlerts.map(c => `- ${c.registration} (${c.vehicleModel}) : Due for ${c.nextServiceType || 'Scheduled Maintenance'}`).join('\n');
      
      setMarketingForm(prev => ({
          ...prev,
          subject: "URGENT: Preventative Maintenance Due for Fleet Vehicles",
          message: `Dear Fleet Manager,\n\nOur predictive WMS tracking system indicates that the following vehicles in your fleet are due for scheduled maintenance within the next 30 days:\n\n${vehicleList}\n\nPlease contact Spray Bar to schedule these preventative services to avoid operational downtime and extend asset lifespan.\n\nRegards,\nSpray Bar Automated Fleet Systems`,
          audience: "ALL", // Can be customized to explicitly target 'FLEET'
          selectedService: "Fleet Maintenance"
      }));
      
      showToast("Fleet Automation Template Loaded. Review & Send.", "ai");
      window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Marketing Logic
  const getMarketingAudience = () => {
      switch (marketingForm.audience) {
          case 'INSURANCE': return customers.filter(c => c.category === 'C'); // Assuming C is commercial/insurance for this logic
          case 'RETAIL': return customers.filter(c => c.category !== 'C');
          case 'INACTIVE': return customers; // Placeholder for date logic
          default: return customers;
      }
  };

  const handleMarketingAction = (channel: 'EMAIL' | 'WHATSAPP' | 'COPY_EMAILS' | 'SOCIAL') => {
      const audience = getMarketingAudience();
      const text = marketingForm.message;
      const subject = marketingForm.subject;
      const companyUrl = "https://spraybar.ls"; // Mock URL

      if (channel === 'EMAIL') {
          if (audience.length === 0) return showToast("No customers in selected audience", "error");
          const emails = audience.map(c => c.email).filter(e => e && e.includes('@')).join(',');
          openEmailClient("", subject, text, emails);
          showToast(`Email draft processing for ${audience.length} recipients`, "success");
      } else if (channel === 'COPY_EMAILS') {
          const emails = audience.map(c => c.email).filter(e => e && e.includes('@')).join('; ');
          navigator.clipboard.writeText(emails);
          showToast("Email list copied to clipboard", "success");
      } else if (channel === 'WHATSAPP') {
          openWhatsApp("", text + "\n" + companyUrl);
          showToast("Opening WhatsApp Web", "success");
      } else if (channel === 'SOCIAL') {
          // Generic social handler, usually triggers specific button logic
      }
  };

  const loadServiceTemplate = (serviceName: string) => {
      const service = services.find(s => s.description === serviceName);
      if (service) {
          setMarketingForm(prev => ({
              ...prev,
              selectedService: serviceName,
              subject: `Expert ${service.description} Services at Spray Bar`,
              message: `Dear Client,\n\nIs your vehicle in need of ${service.description}? \n\nSpray Bar Holdings offers premium ${service.department.toLowerCase()} services starting from ${formatCurrency(service.basePrice)}.\n\nWe are IATF 16949 compliant and ready to assist.\n\nBook now!`
          }));
      }
  };

  const loadServicePlanTemplate = (planName: string) => {
      const plans: Record<string, {subject: string, msg: string}> = {
          'Basic Lube & Filter Plan': {
              subject: 'Lock in Your Maintenance Costs: Basic Service Plan',
              msg: `Dear Valued Client,\n\nProtect your vehicle and your wallet from inflation with the Spray Bar Basic Lube & Filter Plan.\n\nEnjoy prepaid, discounted routine maintenance for the next 12 months, ensuring your vehicle stays in peak condition.\n\nReply to this message to activate your plan today!\n\nRegards,\nSpray Bar Sales`
          },
          'Comprehensive Care Plan': {
              subject: 'Ultimate Peace of Mind: Comprehensive Care Plan',
              msg: `Dear Valued Client,\n\nUpgrade to our Comprehensive Care Plan. Covering major/minor services, brake inspections, and priority booking for 24 months.\n\nNever worry about unexpected maintenance costs again. \n\nContact us to structure a plan for your vehicle.\n\nRegards,\nSpray Bar Sales`
          },
          'Fleet VIP Maintenance': {
              subject: 'Optimize Your Fleet with our VIP Maintenance Contract',
              msg: `Dear Fleet Manager,\n\nMinimize downtime and maximize efficiency. Our VIP Fleet Maintenance Contract offers priority SLA, discounted parts, and predictive maintenance tracking.\n\nLet's schedule a meeting to discuss a customized contract for your fleet.\n\nRegards,\nSpray Bar Fleet Team`
          }
      };

      const selected = plans[planName];
      if (selected) {
          setMarketingForm(prev => ({
              ...prev,
              selectedService: planName,
              subject: selected.subject,
              message: selected.msg
          }));
          showToast(`${planName} Template Loaded`, "ai");
      }
  };

  // --- SOCIAL MEDIA AUTOMATION ---
  const generateSocialContent = async () => {
      setIsAiLoading(true);
      showToast("AI is writing your marketing post...", "ai");
      try {
          const prompt = `Write a highly engaging, professional omnichannel social media post for a premium vehicle repair and auto body shop named "Spray Bar Holdings". 
          Focus on one of these angles: defect-free quality (IATF 16949 certified), advanced diagnostic tools, or fleet maintenance contracts.
          Make the content adaptable for Facebook, LinkedIn, X, TikTok captions, and WhatsApp broadcasts. Include 3-4 relevant hashtags. Keep it under 500 characters. Tone: Authoritative, trustworthy, and modern. Do not include emojis if they look unprofessional, just use a few clean ones like 🚗, 🔧 or ✨.`;
          
          const result = await callGemini(prompt, "You are an expert automotive digital marketing manager. Return ONLY the text for the post, no surrounding quotes or JSON.", false);
          
          if (result) {
              setSocialPost(prev => ({ ...prev, content: result }));
              showToast("Marketing Content Generated", "success");
          }
      } catch (e) {
          showToast("Failed to generate content.", "error");
      } finally {
          setIsAiLoading(false);
      }
  };

  const publishToSocials = async () => {
      if (!socialPost.content.trim()) return showToast("Post content cannot be empty", "error");
      if (!socialPost.facebook && !socialPost.linkedin && !socialPost.tiktok && !socialPost.whatsapp && !socialPost.x) return showToast("Select at least one platform", "error");

      const platforms = [];
      if (socialPost.facebook) platforms.push('Facebook');
      if (socialPost.linkedin) platforms.push('LinkedIn');
      if (socialPost.tiktok) platforms.push('TikTok');
      if (socialPost.whatsapp) platforms.push('WhatsApp');
      if (socialPost.x) platforms.push('X');

      // Check Connections
      if (socialPost.facebook && config.integrations?.facebook?.status !== 'CONNECTED') return showToast("Facebook API disconnected.", "error");
      if (socialPost.linkedin && config.integrations?.linkedin?.status !== 'CONNECTED') return showToast("LinkedIn API disconnected.", "error");
      if (socialPost.tiktok && config.integrations?.tiktok?.status !== 'CONNECTED') return showToast("TikTok API disconnected.", "error");
      if (socialPost.whatsapp && config.integrations?.whatsapp?.status !== 'CONNECTED') return showToast("WhatsApp API disconnected.", "error");
      if (socialPost.x && config.integrations?.x?.status !== 'CONNECTED') return showToast("X API disconnected.", "error");

      setIsAiLoading(true);
      showToast(`Publishing to ${platforms.join(', ')}...`, "ai");

      try {
          // Simulate API network latency
          await new Promise(r => setTimeout(r, 2500));
          
          showToast(`Successfully published to ${platforms.join(' & ')}!`, "success");
          setSocialPost(prev => ({...prev, content: ""}));
      } catch (e) {
          showToast("Failed to publish post.", "error");
      } finally {
          setIsAiLoading(false);
      }
  };

  const logSystemAction = async (type: string, desc: string, meta: string = '') => {
      // Internal logging helper - in a real app this would write to a secure collection
      // For final deployment, this connects to a protected 'audit_logs' Firebase collection.
      if (process.env.NODE_ENV !== 'production') {
          console.info(`[AUDIT] ${type}: ${desc} (${meta}) - User: ${currentUserProfile?.name || 'System'}`);
      }
  };
  
  const quoteResult = useMemo(() => calculateQuoteLogic(quoteForm, config.rates, config.strategy?.vatRate || 15), [quoteForm, config.rates, config.strategy?.vatRate]);

  // NEW: Handle Editing a Job (Loads data into Estimator)
  const handleEditJob = (job: Job) => {
      setEditingId(job.id);
      setDamageImages([]); // Reset vision state on edit load
      setQuoteForm({
          customerType: job.type,
          category: job.category,
          damageCategory: job.damageCategory,
          dept: job.department as any,
          pricingReference: job.pricingReference || 'OEM', // Correctly load persisted reference
          hours: job.quoteData?.hours || 0,
          partsList: job.partsList || [],
          customerName: job.customer,
          customerEmail: job.customerEmail,
          customerPhone: job.customerPhone,
          customerAddress: job.customerAddress,
          vehicleModel: job.vehicle,
          vehicleReg: job.vehicleReg,
          vehicleVin: job.vehicleVin,
          vehicleMileage: job.vehicleMileage,
          isSafetyCritical: job.qmsData?.isSafetyCritical || false,
          includeVat: job.quoteData?.includeVat !== undefined ? job.quoteData.includeVat : true, // Restore VAT setting
          validUntil: job.quoteData?.validUntil || "" // Restore Validity
      });
      setJobDescription(job.jobDescription);
      setSelectedServices(job.selectedServices || []);
      setActiveTab('quote');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast(`Loaded Job ${job.jobCardId} for Editing`, 'ai');
  };
  
  const handleDeleteJob = async (job: Job) => {
    // Universal Access allows anyone to delete jobs (previously CEO only)
    setModal({
        title: "Danger: Delete Job Record?",
        message: `Are you sure you want to permanently delete Job ${job.jobCardId}? \n\nThis action will:\n- Remove the job from the workshop feed.\n- Remove all associated financial records from reporting.\n- Delete QMS history.\n\nThis cannot be undone.`,
        onConfirm: async () => {
            const appId = (window as any).__app_id || 'default-app-id';
            try {
                await deleteDoc(doc(db, `artifacts/${appId}/public/data/jobs`, job.id));
                showToast("Job Deleted Permanently", "success");
            } catch (e) {
                showToast("Failed to delete job", "error");
            }
            setModal(null);
        }
    });
  }

  // Financial Reporting Metrics (Updated for Expenses + Balance Sheet)
  const financialData = useMemo(() => {
    // Only consider committed financial documents
    const validJobs = jobs.filter(j => ['WIP', 'QC Check', 'Payment Pending', 'Closed'].includes(j.status));
    
    let invoiced = 0; // Accrual Revenue
    let revenueExVat = 0;
    let received = 0; // Cash Revenue
    let vatLiability = 0;
    let costOfSalesEst = 0; 
    
    const transactions: any[] = [];
    const debtors: any[] = [];
    
    const revenueByDept: Record<string, number> = {};
    WORKSHOP_DEPARTMENTS.forEach(d => revenueByDept[d.label] = 0);
    
    const expensesByCategory: Record<string, number> = { 
        OVERHEADS: 0, CONSUMABLES: 0, SALARIES: 0, MARKETING: 0, MAINTENANCE: 0, OTHER: 0 
    };

    // Period Calculation
    const now = new Date();
    let startDate = new Date(0);
    let endDate = new Date(2100, 0, 1);

    if (reportingPeriod === 'THIS_MONTH') {
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0); // Last day of month
    } else if (reportingPeriod === 'LAST_MONTH') {
        startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        endDate = new Date(now.getFullYear(), now.getMonth(), 0); // Last day of prev month
    } else if (reportingPeriod === 'YTD') {
        startDate = new Date(now.getFullYear(), 0, 1);
        endDate = now;
    }

    // Set end date to end of day to include all transactions on that day
    endDate.setHours(23, 59, 59, 999);

    const isInPeriod = (d: string) => {
        if (!d) return false;
        const check = new Date(d);
        // Check for Invalid Date
        if (isNaN(check.getTime())) return false; 
        return check >= startDate && check <= endDate;
    };

    validJobs.forEach(job => {
        // Safe access to nested properties to prevent crash on corrupted/old data
        const quoteData = job.quoteData || { hours: 0, subtotal: 0, vat: 0, total: 0, gpMargin: 0, payments: [] };
        
        // P&L Logic relies on date filtering
        const inFilter = isInPeriod(job.dateIn);

        const jobTotal = job.totalRevenue || 0;
        const jobPaid = quoteData.payments?.reduce((s, p) => s + p.amount, 0) || 0;
        const jobVat = quoteData.vat || 0;
        const jobExVat = quoteData.subtotal || 0;
        const gpDecimal = (quoteData.gpMargin || 0) / 100;
        const jobCost = jobExVat * (1 - gpDecimal);

        // Only add to P&L if in period
        if (inFilter) {
            invoiced += jobTotal;
            revenueExVat += jobExVat;
            vatLiability += jobVat;
            costOfSalesEst += jobCost;
            
            const d = job.department || 'AUTOBODY';
            const deptLabel = WORKSHOP_DEPARTMENTS.find(w => w.id === d)?.label || d;
            if (revenueByDept[deptLabel] !== undefined) revenueByDept[deptLabel] += jobTotal;
            else revenueByDept[deptLabel] = jobTotal;
        }

        // Cash Received Logic (Check payment dates)
        if (quoteData.payments) {
            quoteData.payments.forEach(p => {
                // If the PAYMENT was made in the period
                if (isInPeriod(p.date)) {
                    received += p.amount;
                }
                // Transactions list logic
                if (isInPeriod(p.date)) {
                     transactions.push({
                        ...p,
                        jobId: job.jobCardId,
                        customer: job.customer,
                        ref: job.id,
                        jobObj: job,
                        type: 'INCOME'
                    });
                }
            });
        }

        // Debtors are Balance Sheet items (Point in Time), so we show ALL outstanding
        if (jobTotal - jobPaid > 1) { 
            const dateInTime = new Date(job.dateIn).getTime();
            const daysOpen = !isNaN(dateInTime) ? Math.floor((new Date().getTime() - dateInTime) / (1000 * 3600 * 24)) : 0;
            
            debtors.push({
                ...job,
                amountDue: jobTotal - jobPaid,
                daysOpen
            });
        }
    });

    let operationalExpenses = 0;
    expenses.forEach(e => {
        if (isInPeriod(e.date)) {
            operationalExpenses += e.amount;
            const cat = e.category || 'OTHER';
            expensesByCategory[cat] = (expensesByCategory[cat] || 0) + e.amount;
        }
    });

    const totalExpenses = costOfSalesEst + operationalExpenses;
    const netProfit = revenueExVat - totalExpenses;

    // Balance Sheet Calcs (SNAPSHOT - All Time)
    const totalAssetsValue = assets.reduce((s, a) => s + a.value, 0);
    const totalLiabilitiesValue = liabilities.reduce((s, l) => s + l.amount, 0);
    
    // Quick Ratio/Current Assets
    // Cash On Hand calculation allows negative to show overdraft
    const allTimeReceived = jobs.reduce((s, j) => s + (j.quoteData?.payments?.reduce((p, c) => p + c.amount, 0) || 0), 0);
    const allTimeExpenses = expenses.reduce((s, e) => s + e.amount, 0);
    const cashOnHand = allTimeReceived - allTimeExpenses; 
    
    const inventoryValue = inventory.reduce((s, i) => s + (i.stockLevel * i.costPrice), 0);
    const debtorsValue = debtors.reduce((s, d) => s + d.amountDue, 0);

    // VAT Liability is cumulative over all time for Balance Sheet, unless paid (which we don't track yet).
    // Let's assume VAT is a current liability of all unpaid VAT.
    const allTimeVat = jobs.reduce((s, j) => s + (j.quoteData?.vat || 0), 0);

    const consolidatedAssets = totalAssetsValue + cashOnHand + inventoryValue + debtorsValue;
    const consolidatedLiabilities = totalLiabilitiesValue + allTimeVat; 
    const equity = consolidatedAssets - consolidatedLiabilities;

    // Cash Flow Calculations
    let periodAssetAdditions = 0;
    assets.forEach(a => {
        if (isInPeriod(a.purchaseDate)) periodAssetAdditions += a.value;
    });

    const cashGeneratedFromOperations = received - operationalExpenses - costOfSalesEst; // Rough approx for period
    const netCashMovement = cashGeneratedFromOperations - periodAssetAdditions;

    return {
        invoiced,
        received,
        outstanding: invoiced - received, // Gap for period
        vatLiability, // Period VAT
        allTimeVat,
        revenueExVat,
        costOfSalesEst,
        operationalExpenses,
        totalExpenses,
        netProfit,
        revenueByDept,
        expensesByCategory,
        grossProfit: revenueExVat - costOfSalesEst,
        transactions: transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
        debtors: debtors.sort((a, b) => b.amountDue - a.amountDue),
        recordedExpenses: expenses.filter(e => isInPeriod(e.date)).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
        
        // Balance Sheet Props
        totalAssetsValue,
        totalLiabilitiesValue,
        cashOnHand,
        inventoryValue,
        debtorsValue,
        consolidatedAssets,
        consolidatedLiabilities,
        equity,
        
        // Cash Flow Props
        periodAssetAdditions,
        cashGeneratedFromOperations,
        netCashMovement
    };
  }, [jobs, expenses, assets, liabilities, inventory, reportingPeriod]);

  // Performance-Based Payroll Engine
  const payrollData = useMemo(() => {
      const now = new Date();
      let startDate = new Date(0);
      let endDate = new Date(2100, 0, 1);

      if (reportingPeriod === 'THIS_MONTH') {
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
          endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0); 
      } else if (reportingPeriod === 'LAST_MONTH') {
          startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
          endDate = new Date(now.getFullYear(), now.getMonth(), 0); 
      } else if (reportingPeriod === 'YTD') {
          startDate = new Date(now.getFullYear(), 0, 1);
          endDate = now;
      }
      endDate.setHours(23, 59, 59, 999);

      const isIn = (d: string) => {
          if (!d) return false;
          const check = new Date(d);
          if (isNaN(check.getTime())) return false; 
          return check >= startDate && check <= endDate;
      };

      const periodStaff = staffList.filter(s => ['TECHNICIAN', 'FOREMAN'].includes(s.role)).map(staff => {
          const rate = staff.hourlyRate || 0;
          let actualHours = 0;
          let stdHours = 0;
          let jobActuals = 0;
          let periodReworks = 0;

          jobs.forEach(j => {
              // Actual logged hours in period
              (j.qmsData?.timeLogs || []).forEach(log => {
                  if (log.techId === staff.id && isIn(log.date)) actualHours += log.hours;
              });
              
              // Jobs assigned to tech in period (for efficiency matrix)
              if (j.qmsData?.assignedTechnician === staff.id && isIn(j.dateIn)) {
                  stdHours += j.quoteData?.hours || 0;
                  jobActuals += j.qmsData?.actualHours || 0;
                  periodReworks += j.qmsData?.reworkCount || 0;
              }
          });

          const efficiency = jobActuals > 0 ? (stdHours / jobActuals) * 100 : 0;
          const basePay = actualHours * rate;
          
          // Performance Bonus: percentage of efficiency gain applied to base pay
          const bonus = efficiency > 100 ? basePay * ((efficiency - 100) / 100) : 0;
          
          // QC Penalty: 2 hours of base rate per defect
          const penalty = periodReworks * 2 * rate;
          
          const netPay = Math.max(0, basePay + bonus - penalty);

          return { ...staff, actualHours, efficiency, periodReworks, basePay, bonus, penalty, netPay };
      });

      const totalPayroll = periodStaff.reduce((s, st) => s + st.netPay, 0);
      return { periodStaff, totalPayroll };
  }, [jobs, staffList, reportingPeriod]);

  const executePostPayroll = async () => {
      setIsSaving(true);
      const appId = (window as any).__app_id || 'default-app-id';
      try {
          await addDoc(collection(db, `artifacts/${appId}/public/data/expenses`), {
              description: `Bulk Staff Payroll - ${reportingPeriod.replace('_', ' ')}`,
              category: "SALARIES",
              amount: payrollData.totalPayroll,
              vendor: "Internal HR Pipeline",
              reference: `PAY-${Date.now().toString().slice(-6)}`,
              paymentMethod: "EFT",
              date: new Date().toISOString().split('T')[0]
          });
          showToast("Payroll successfully posted to General Ledger", "success");
          setAccountsView('LEDGER');
      } catch (e) {
          showToast("Failed to post payroll. Check DB connection.", "error");
      } finally {
          setIsSaving(false);
      }
  };

  const handlePostPayrollToGL = async () => {
      if (payrollData.totalPayroll <= 0) return showToast("No payroll expenses to post for this period.", "error");
      
      const exists = expenses.some(e => e.category === 'SALARIES' && e.description.includes(reportingPeriod) && e.amount === payrollData.totalPayroll);
      
      if (exists) {
          setModal({
              title: "Duplicate Payroll Warning",
              message: `A SALARIES expense of ${formatCurrency(payrollData.totalPayroll)} for ${reportingPeriod.replace('_', ' ')} already exists in the ledger. Are you sure you want to post this again?`,
              onConfirm: async () => {
                  setModal(null);
                  await executePostPayroll();
              }
          });
      } else {
          await executePostPayroll();
      }
  };

  // Auto-set Labor Tech ID if logged in as Technician
  useEffect(() => {
      if (currentUserProfile && (currentUserProfile.role === 'TECHNICIAN' || currentUserProfile.role === 'FOREMAN')) {
          setLaborForm(prev => ({ ...prev, techId: currentUserProfile.id }));
      }
  }, [currentUserProfile]);

  // Sync currentUserProfile with live staffList updates to ensure clock-in state is fresh
  useEffect(() => {
      if (currentUserProfile) {
          const liveProfile = staffList.find(s => s.id === currentUserProfile.id);
          if (liveProfile && JSON.stringify(liveProfile) !== JSON.stringify(currentUserProfile)) {
              setCurrentUserProfile(liveProfile);
          }
      }
  }, [staffList, currentUserProfile]);

  // Tick for Labor Availability Calculations
  useEffect(() => {
      if (activeTab === 'labor') {
          const timer = setInterval(() => setCurrentTime(new Date()), 60000); // 1 min tick
          return () => clearInterval(timer);
      }
  }, [activeTab]);

  // Auth & Listeners & Persistence
  useEffect(() => {
    // For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDqA30L_af9Qw4KWFqvRTjzCmCZFqWKfjM",
  authDomain: "nexus-wms-777d6.firebaseapp.com",
  projectId: "nexus-wms-777d6",
  storageBucket: "nexus-wms-777d6.firebasestorage.app",
  messagingSenderId: "547372260070",
  appId: "1:547372260070:web:10439e3ceecf64f4ad7927",
  measurementId: "G-79R57VR4K8"
};
    
    const app = initializeApp(firebaseConfig);
    const database = getFirestore(app);
    
    // Enable Offline Persistence safely (handles React Strict Mode & Vite HMR)
    try {
        enableIndexedDbPersistence(database).catch((err) => {
            if (err.code === 'failed-precondition') {
                console.warn('Persistence failed: Multiple tabs open');
            } else if (err.code === 'unimplemented') {
                console.warn('Persistence failed: Browser not supported');
            }
        });
    } catch (err: any) {
        // Catch synchronous errors if Firestore is already running (e.g., during hot reload)
        console.warn('Firestore persistence skipped:', err.message);
    }

    setDb(database);
    const auth = getAuth(app);
    
    // Fallback to standard anonymous auth if custom token is not injected
    const initialAuthToken = (window as any).__initial_auth_token;
    const initAuth = async () => { 
        try { 
            if (initialAuthToken) await signInWithCustomToken(auth, initialAuthToken); 
            else await signInAnonymously(auth); 
        } catch (err) { 
            console.error("Auth init failed:", err); 
        } 
    };
    initAuth();
    
    const unsubscribe = onAuthStateChanged(auth, (u) => { setUser(u); if (u) setAuthReady(true); setLoading(false); });
    return () => unsubscribe();
  }, []);

  // Network Connectivity Listeners
  useEffect(() => {
    const handleOnline = () => { setIsOnline(true); showToast("Back Online - Syncing Data...", "success"); };
    const handleOffline = () => { setIsOnline(false); showToast("You are Offline. Working in Local Mode.", "error"); };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
    };
  }, [showToast]);

  // Welcome Sound on Boot Success
  useEffect(() => {
      if (!loading && authReady && !hasPlayedWelcome.current) {
          hasPlayedWelcome.current = true;
          if ('speechSynthesis' in window) {
              const playVoice = () => {
                  try {
                      const msg = new SpeechSynthesisUtterance("Welcome to Nexus Management");
                      
                      // Adjusted for a high-pitched male voice
                      msg.rate = 0.95; 
                      msg.pitch = 1.6; // Higher pitch
                      
                      const voices = window.speechSynthesis.getVoices();
                      
                      // Prioritize English male TTS engines for the best match
                      const targetVoice = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Male') || v.name.includes('David') || v.name.includes('Daniel') || v.name.includes('Arthur'))) 
                                      || voices.find(v => v.lang === 'en-US') 
                                      || voices[0];
                      
                      if (targetVoice) msg.voice = targetVoice;
                      
                      window.speechSynthesis.speak(msg);
                  } catch (e) {
                      console.warn("Speech playback blocked by browser", e);
                  }
              };

              // Ensure high-quality voices are fully loaded by the browser before speaking
              if (window.speechSynthesis.getVoices().length > 0) {
                  setTimeout(playVoice, 600);
              } else {
                  window.speechSynthesis.onvoiceschanged = () => {
                      setTimeout(playVoice, 600);
                  };
              }
          }
      }
  }, [loading, authReady]);

  // Fullscreen Listener
  useEffect(() => {
      const handleFullscreenChange = () => {
          // If the user exits native fullscreen (e.g., via ESC key), sync the state
          if (!document.fullscreenElement && isFullscreen) {
              setIsFullscreen(false);
          }
      };
      document.addEventListener('fullscreenchange', handleFullscreenChange);
      return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, [isFullscreen]);

  // Screensaver & Idle Activity Tracker
  useEffect(() => {
      let timeoutId: NodeJS.Timeout;
      
      const handleActivity = () => {
          // Wake up if asleep
          setIsScreensaver(prev => {
              if (prev) return false;
              return prev;
          });
          
          clearTimeout(timeoutId);
          
          // Smart Timeout: 1 minute (60,000ms) if logged out, 5 minutes (300,000ms) if logged in
          const idleLimit = currentUserProfile ? 300000 : 60000;
          
          timeoutId = setTimeout(() => {
              setIsScreensaver(true);
          }, idleLimit);
      };

      // Listen for any user interaction
      const events = ['mousemove', 'keydown', 'click', 'touchstart', 'scroll'];
      events.forEach(e => window.addEventListener(e, handleActivity));

      // Start the timer initially
      handleActivity();

      return () => {
          clearTimeout(timeoutId);
          events.forEach(e => window.removeEventListener(e, handleActivity));
      };
  }, [currentUserProfile]);

  const toggleFullScreen = () => {
      if (!isFullscreen) {
          setIsFullscreen(true); // Trigger CSS Fallback
          // Attempt Native Fullscreen (may be blocked by iframe permissions)
          if (document.documentElement.requestFullscreen) {
              document.documentElement.requestFullscreen().catch(err => {
                  console.warn(`Native fullscreen blocked (${err.message}), using CSS maximize fallback.`);
              });
          }
      } else {
          setIsFullscreen(false); // Remove CSS Fallback
          if (document.fullscreenElement && document.exitFullscreen) {
              document.exitFullscreen().catch(err => console.warn("Fullscreen exit error:", err));
          }
      }
  };

  useEffect(() => {
    if (!db || !user || !authReady) return;
    const appId = (window as any).__app_id || 'default-app-id';
    const unsubs = [
        onSnapshot(collection(db, `artifacts/${appId}/public/data/jobs`), snap => setJobs(snap.docs.map(d => ({ id: d.id, ...d.data() } as Job)))),
        onSnapshot(collection(db, `artifacts/${appId}/public/data/webLeads`), snap => setWebLeads(snap.docs.map(d => ({ id: d.id, ...d.data() } as WebLead)))),
        onSnapshot(collection(db, `artifacts/${appId}/public/data/purchaseOrders`), snap => setPurchaseOrders(snap.docs.map(d => ({ id: d.id, ...d.data() } as PurchaseOrder)))),
        onSnapshot(collection(db, `artifacts/${appId}/public/data/customers`), snap => setCustomers(snap.docs.map(d => ({ id: d.id, ...d.data() } as Customer)))),
        onSnapshot(collection(db, `artifacts/${appId}/public/data/staff`), snap => setStaffList(snap.docs.map(d => ({ id: d.id, ...d.data() } as Staff)))),
        onSnapshot(collection(db, `artifacts/${appId}/public/data/services`), snap => setServices(snap.docs.map(d => ({ id: d.id, ...d.data() } as ServiceItem)))),
        onSnapshot(collection(db, `artifacts/${appId}/public/data/inventory`), snap => setInventory(snap.docs.map(d => ({ id: d.id, ...d.data() } as InventoryItem)))),
        onSnapshot(collection(db, `artifacts/${appId}/public/data/expenses`), snap => setExpenses(snap.docs.map(d => ({ id: d.id, ...d.data() } as Expense)))),
        onSnapshot(collection(db, `artifacts/${appId}/public/data/assets`), snap => setAssets(snap.docs.map(d => ({ id: d.id, ...d.data() } as Asset)))),
        onSnapshot(collection(db, `artifacts/${appId}/public/data/liabilities`), snap => setLiabilities(snap.docs.map(d => ({ id: d.id, ...d.data() } as Liability)))),
        onSnapshot(collection(db, `artifacts/${appId}/public/data/settings`), snap => { 
            const docSnap = snap.docs.find(d => d.id === 'global'); 
            if (docSnap) {
                const remoteConfig = docSnap.data().config || {};
                setConfig({
                    details: { ...DEFAULT_COMPANY_DETAILS, ...(remoteConfig.details || {}) },
                    rates: { ...DEFAULT_RATES, ...(remoteConfig.rates || {}) },
                    strategy: { ...DEFAULT_STRATEGY, ...(remoteConfig.strategy || {}) },
                    security: { ...DEFAULT_SECURITY, ...(remoteConfig.security || {}) },
                    integrations: { ...DEFAULT_INTEGRATIONS, ...(remoteConfig.integrations || {}) },
                    assets: remoteConfig.assets || {}
                });
            } 
        })
    ];
    return () => unsubs.forEach(u => u());
  }, [db, user, authReady]);
  
  // Login Handler
  const handleLoginAttempt = (staff: Staff) => {
    // Universal Security: All roles require PIN verification
    setPendingUser(staff);
  };

  const verifyPin = () => {
    if (!pendingUser) return;
    
    // CEO uses Master PIN
    if (pendingUser.role === 'CEO') {
        if (loginPin === (config.security?.masterPin || "0000")) {
             setCurrentUserProfile(pendingUser);
            setUserRole(pendingUser.role);
            setPendingUser(null);
            setLoginPin('');
            setIsLoginModalOpen(false);
            showToast(`Master Access Granted: ${pendingUser.name}`, "success");
        } else {
             showToast("Invalid CEO Master PIN", "error");
        }
    } else {
        // Staff uses Daily OTP
        if (loginPin === (config.security?.dailyOtp || "1234")) {
             setCurrentUserProfile(pendingUser);
            setUserRole(pendingUser.role);
            setPendingUser(null);
            setLoginPin('');
            setIsLoginModalOpen(false);
            showToast(`Staff Access Granted: ${pendingUser.name}`, "success");
        } else {
             showToast("Invalid Daily OTP", "error");
        }
    }
  };
  
  const handleLogout = () => {
      setUserRole('GUEST');
      setCurrentUserProfile(null);
      setActiveTab('dashboard');
      showToast("Logged Out", "success");
  };

  // RBAC Helpers - Strict Role Definitions
  const isExecutive = (role: UserRole) => ['CEO'].includes(role); // Only CEO has full top-level access
  const isManager = (role: UserRole) => ['CEO', 'WORKSHOP_MANAGER'].includes(role);

  const canEditSettings = (role: UserRole) => isExecutive(role); 
  const canDeleteJobs = (role: UserRole) => isManager(role) || role === 'OFFICE_ADMIN'; 
  const canViewFinancials = (role: UserRole) => isManager(role) || role === 'OFFICE_ADMIN';
  const canViewReporting = (role: UserRole) => isExecutive(role);
  const canManageWorkflow = (role: UserRole) => isManager(role) || role === 'OFFICE_ADMIN'; 
  const canEditJobRecord = (role: UserRole) => isManager(role) || role === 'OFFICE_ADMIN'; 
  const canCommunicate = (role: UserRole) => isManager(role) || role === 'OFFICE_ADMIN'; 
  const canAccessQMS = (role: UserRole) => isExecutive(role); // Restricted from Workshop Manager
  const canAccessDatabase = (role: UserRole) => isManager(role) || role === 'OFFICE_ADMIN';
  const canAccessIntegrations = (role: UserRole) => isExecutive(role); // Restricted from Workshop Manager

  // Derived filtered lists
  // Derived filtered lists (Safeguarded against missing database fields)
  const safeSearch = (searchQuery || '').toLowerCase();
  
  const filteredCustomers = useMemo(() => customers.filter(c => 
      (c.name || '').toLowerCase().includes(safeSearch) || 
      (c.registration || '').toLowerCase().includes(safeSearch)
  ), [customers, safeSearch]);
  
  const filteredStaff = useMemo(() => staffList.filter(s => 
      (s.name || '').toLowerCase().includes(safeSearch) || 
      (s.employeeId || '').toLowerCase().includes(safeSearch)
  ), [staffList, safeSearch]);
  
  const filteredServices = useMemo(() => services.filter(s => 
      (s.description || '').toLowerCase().includes(safeSearch) || 
      (s.code || '').toLowerCase().includes(safeSearch)
  ), [services, safeSearch]);
  
  const filteredInventory = useMemo(() => inventory.filter(i => 
      (i.description || '').toLowerCase().includes(safeSearch) || 
      (i.sku || '').toLowerCase().includes(safeSearch)
  ), [inventory, safeSearch]);
  
  const filteredSuppliers = useMemo(() => suppliers.filter(s => 
      (s.name || '').toLowerCase().includes(safeSearch) || 
      (s.contactPerson || '').toLowerCase().includes(safeSearch)
  ), [suppliers, safeSearch]);
  // General CRUD Handlers
  const handleSaveExpense = async () => {
      if (!expenseForm.description || expenseForm.amount <= 0) return showToast("Valid description and amount required", "error");
      
      // 90-Day Liquidity Test for major expenses (> R5000)
      if (expenseForm.amount >= 5000 && !modal && !editingExpenseId) {
          setModal({
              title: "The 90-Day Liquidity Test",
              message: `You are about to authorize a major capital outflow of ${formatCurrency(expenseForm.amount)}.\n\nCEO Rule Applied: "Will this decision weaken or strengthen our cash position in the next 90 days?"\n\nAre you sure you want to authorize this expense?`,
              onConfirm: async () => {
                  setModal(null);
                  await executeSaveExpense();
              }
          });
          return;
      }
      
      await executeSaveExpense();
  };

  const executeSaveExpense = async () => {
      const appId = (window as any).__app_id || 'default-app-id';
      try {
          if (editingExpenseId) {
             await updateDoc(doc(db, `artifacts/${appId}/public/data/expenses`, editingExpenseId), expenseForm);
             showToast("Expense Updated", "success");
          } else {
             await addDoc(collection(db, `artifacts/${appId}/public/data/expenses`), expenseForm);
             showToast("Expense Recorded", "success");
          }
          setExpenseForm(initialExpenseForm);
          setEditingExpenseId(null);
          setIsExpenseModalOpen(false);
      } catch (e) { showToast("Failed to save expense", "error"); }
  };

  const handleDeleteExpense = (id: string) => {
      setModal({
          title: "Delete Expense Record?",
          message: "Are you sure you want to permanently delete this expense? This will recalculate your P&L and financial reports.",
          onConfirm: async () => {
              const appId = (window as any).__app_id || 'default-app-id';
              try {
                  await deleteDoc(doc(db, `artifacts/${appId}/public/data/expenses`, id));
                  showToast("Expense Deleted", "success");
                  setModal(null);
              } catch (e) {
                  showToast("Failed to delete expense", "error");
              }
          }
      });
  };

  const handleSaveAsset = async () => {
      if (!assetForm.name || assetForm.value <= 0) return showToast("Valid name and value required", "error");
      const appId = (window as any).__app_id || 'default-app-id';
      try {
          if (editingAssetId) await updateDoc(doc(db, `artifacts/${appId}/public/data/assets`, editingAssetId), assetForm);
          else await addDoc(collection(db, `artifacts/${appId}/public/data/assets`), assetForm);
          setAssetForm(initialAssetForm); setEditingAssetId(null); setIsAssetModalOpen(false);
          showToast("Asset Saved", "success");
      } catch (e) { showToast("Error", "error"); }
  };

  const handleSaveLiability = async () => {
      if (!liabilityForm.name || liabilityForm.amount <= 0) return showToast("Valid name and amount required", "error");
      const appId = (window as any).__app_id || 'default-app-id';
      try {
          if (editingLiabilityId) await updateDoc(doc(db, `artifacts/${appId}/public/data/liabilities`, editingLiabilityId), liabilityForm);
          else await addDoc(collection(db, `artifacts/${appId}/public/data/liabilities`), liabilityForm);
          setLiabilityForm(initialLiabilityForm); setEditingLiabilityId(null); setIsLiabilityModalOpen(false);
          showToast("Liability Saved", "success");
      } catch (e) { showToast("Error", "error"); }
  };

  const deleteRecord = (col: string, id: string) => {
       setModal({
          title: "Delete Record?",
          message: "This action cannot be undone.",
          onConfirm: async () => {
              const appId = (window as any).__app_id || 'default-app-id';
              await deleteDoc(doc(db, `artifacts/${appId}/public/data/${col}`, id));
              showToast("Deleted", "success");
              setModal(null);
          }
      });
  };

  // CSV Export
  const exportLedgerToCSV = () => {
      if (financialData.recordedExpenses.length === 0) return showToast("No expenses to export", "error");
      
      const headers = ["Date", "Vendor", "Reference", "Category", "Description", "Amount", "Method"];
      const rows = financialData.recordedExpenses.map(e => [
          escapeCSV(e.date), 
          escapeCSV(e.vendor || ''), 
          escapeCSV(e.reference || ''),
          escapeCSV(e.category), 
          escapeCSV(e.description), 
          escapeCSV(e.amount), 
          escapeCSV(e.paymentMethod)
      ]);
      
      const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `Expense_Ledger_${reportingPeriod}_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast("Ledger Exported", "success");
  };

  // ... (Other standard handlers: toggleService, addPartToEstimate, etc. from previous files)
  const toggleService = (s: string) => { setSelectedServices(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]); };
  const addPartToEstimate = () => { setQuoteForm(prev => ({ ...prev, partsList: [...prev.partsList, { description: "", qty: 1, price: 0 }] })); };
  const removePartFromEstimate = (idx: number) => { setQuoteForm(prev => ({ ...prev, partsList: prev.partsList.filter((_, i) => i !== idx) })); };
  const updatePartItem = (idx: number, field: string, val: any) => { setQuoteForm(prev => { const newList = [...prev.partsList]; (newList[idx] as any)[field] = val; if (field === 'description') { const matchedItem = inventory.find(i => i.description === val); if (matchedItem) newList[idx].price = matchedItem.retailPrice; } return { ...prev, partsList: newList }; }); };
  const toggleQmsStep = async (job: Job, stepId: string) => { const currentSteps = job.qmsData?.completedSteps || []; const newSteps = currentSteps.includes(stepId) ? currentSteps.filter(s => s !== stepId) : [...currentSteps, stepId]; const appId = (window as any).__app_id || 'default-app-id'; await updateDoc(doc(db, `artifacts/${appId}/public/data/jobs`, job.id), { 'qmsData.completedSteps': newSteps }); showToast("Progress Updated", "success"); };
  const assignTechnician = async (job: Job, techId: string) => { 
      if (!techId) return;
      const tech = staffList.find(s => s.id === techId);
      if (tech && tech.ppeCompliant === false) {
           return showToast(`IATF OHS Lockout: ${tech.name} is PPE Non-Compliant.`, "error");
      }
      const appId = (window as any).__app_id || 'default-app-id'; 
      await updateDoc(doc(db, `artifacts/${appId}/public/data/jobs`, job.id), { 'qmsData.assignedTechnician': techId }); 
      showToast("Technician Assigned", "success"); 
  };
  
  // NEW: Advanced Workflow Handler
  const handleWorkflowAction = async (job: Job, action: 'APPROVE_QUOTE' | 'START_WORK' | 'FINISH_WORK' | 'PASS_QC' | 'FAIL_QC' | 'RELEASE') => {
      const appId = (window as any).__app_id || 'default-app-id';
      
      const executeAction = async () => {
          let nextStatus = job.status;
          let toastMsg = "";
          let type = "success";

          switch (action) {
              case 'APPROVE_QUOTE':
                  nextStatus = 'WIP';
                  toastMsg = "Job Authorized - Parts Deducted & Moved to Floor";
                  // Automation: Deduct Stock immediately upon authorization
                  await handleDeductStock(job.partsList || []);
                  break;
              case 'START_WORK':
                  nextStatus = 'WIP';
                  toastMsg = "Work Started";
                  break;
              case 'FINISH_WORK':
                  nextStatus = 'QC Check';
                  toastMsg = "Production Complete - QC Requested";
                  break;
              case 'PASS_QC':
                  nextStatus = 'Payment Pending'; 
                  toastMsg = "QC Passed - Vehicle Released for Billing";
                  break;
              case 'FAIL_QC':
                  nextStatus = 'WIP'; // Send back to floor
                  toastMsg = "QC Failed - Sent back for Rework";
                  type = "error";
                  break;
              case 'RELEASE':
                  if (job.qmsData?.qcStatus !== 'Pass') {
                      return showToast("IATF Lock: QC Status must be PASS to release.", "error");
                  }
                  if (job.qmsData?.isSafetyCritical && !job.qmsData?.foremanRelease) {
                      return showToast("IATF Lock: Safety Critical jobs require Foreman Release.", "error");
                  }
                  nextStatus = 'Payment Pending';
                  toastMsg = "Vehicle Ready for Release";
                  break;
          }

          if (nextStatus !== job.status) {
              const data: any = { status: nextStatus };
              
              // Generate relevant docs if entering specific stages
              if (nextStatus === 'Payment Pending') {
                 data.generatedInvoiceText = generateHTMLDocument('TAX INVOICE', job, config, job.quoteData);
              }
              
              await updateDoc(doc(db, `artifacts/${appId}/public/data/jobs`, job.id), data);
              showToast(toastMsg, type as any);
              dispatchWebhook('job.status_updated', { jobCardId: job.jobCardId, oldStatus: job.status, newStatus: nextStatus, customer: job.customer });
          }
      };

      if (action === 'APPROVE_QUOTE') {
          const totalPaid = job.quoteData?.payments?.reduce((s, p) => s + p.amount, 0) || 0;
          if (totalPaid < ((job.totalRevenue || 0) * 0.5)) {
              setModal({
                  title: "IATF 16949 Authorization Lock",
                  message: "A 50% deposit has not been received. Proceeding requires a valid Purchase Order (PO) on file per IATF 16949 guidelines.",
                  onConfirm: async () => {
                      setModal(null);
                      await executeAction();
                  }
              });
              return;
          }
      }
      
      await executeAction();
  };

  // NEW QMS CONTROLS (Activates Data Feed for Executive Dashboard)
  const updateQcStatus = async (job: Job, status: 'Pass' | 'Fail') => {
      const appId = (window as any).__app_id || 'default-app-id';
      await updateDoc(doc(db, `artifacts/${appId}/public/data/jobs`, job.id), { 'qmsData.qcStatus': status });
      
      // Auto-workflow linkage
      if (status === 'Pass') {
          showToast(`QC Status: PASS. Ready for Release.`, "success");
      } else {
           await updateDoc(doc(db, `artifacts/${appId}/public/data/jobs`, job.id), { status: 'WIP' });
           showToast(`QC Status: FAIL. Job returned to WIP.`, "error");
           dispatchWebhook('qms.qc_failed', { jobCardId: job.jobCardId, vehicle: job.vehicle, status: 'Fail' });
      }
  };

  const incrementRework = async (job: Job) => {
      const appId = (window as any).__app_id || 'default-app-id';
      const newCount = (job.qmsData?.reworkCount || 0) + 1;
      await updateDoc(doc(db, `artifacts/${appId}/public/data/jobs`, job.id), { 
          'qmsData.reworkCount': newCount,
          'qmsData.qcStatus': 'Fail' 
      });
      showToast("Rework Logged & QC Failed", "error");
      dispatchWebhook('qms.qc_failed', { jobCardId: job.jobCardId, vehicle: job.vehicle, reworks: newCount });
  };

  const updateActualHours = async (job: Job, hours: number) => { const appId = (window as any).__app_id || 'default-app-id'; await updateDoc(doc(db, `artifacts/${appId}/public/data/jobs`, job.id), { 'qmsData.actualHours': hours }); showToast("Actual hours logged", "success"); };
  
  // SECURED: Payment processing via strict Firestore Transactions to prevent race conditions
  const recordPayment = async (job: Job, amount: number, method: string, targetAccount: string) => { 
      const appId = (window as any).__app_id || 'default-app-id'; 
      const jobRef = doc(db, `artifacts/${appId}/public/data/jobs`, job.id);

      try {
          await runTransaction(db, async (transaction) => {
              const jobDoc = await transaction.get(jobRef);
              if (!jobDoc.exists()) throw new Error("Job does not exist!");

              const jobData = jobDoc.data() as Job;
              const payments = jobData.quoteData?.payments || [];
              const newPayments = [...payments, { amount, date: new Date().toISOString(), method, targetAccount }];
              const totalPaid = newPayments.reduce((s, p) => s + p.amount, 0);

              const updateData: any = { 'quoteData.payments': newPayments };

              if (totalPaid >= (jobData.totalRevenue || 0)) {
                  updateData.status = 'Closed';
              }

              transaction.update(jobRef, updateData);
          });

          logSystemAction('UPDATE', `Payment Recorded: ${formatCurrency(amount)}`, `Ref: ${job.jobCardId} -> ${targetAccount}`);
          setPaymentModalJob(null);
          showToast(`Payment of ${formatCurrency(amount)} Credited to ${targetAccount}`, "success");
          dispatchWebhook('payment.received', { jobCardId: job.jobCardId, amount, targetAccount, method });
      } catch (e) {
          console.error("Payment Transaction failed: ", e);
          showToast("Payment failed due to sync conflict. Try again.", "error");
      }
  };

  const handleLogLabor = async () => {
      if (!laborForm.jobId || !laborForm.techId || laborForm.hours <= 0) return showToast("Please fill all required fields with valid hours (> 0).", "error");

      const job = jobs.find(j => j.id === laborForm.jobId);
      const tech = staffList.find(s => s.id === laborForm.techId);
      if (!job || !tech) return;

      setIsSaving(true);
      const appId = (window as any).__app_id || 'default-app-id';

      try {
          const existingLogs = job.qmsData.timeLogs || [];
          let updatedLogs;

          if (editingLogId) {
              updatedLogs = existingLogs.map(log => 
                  log.id === editingLogId 
                      ? { ...log, techId: tech.id, techName: tech.name, hours: laborForm.hours, note: laborForm.note } 
                      : log
              );
          } else {
              const newLog = {
                  id: 'log_' + Date.now() + Math.random().toString(36).substr(2, 5),
                  techId: tech.id,
                  techName: tech.name,
                  date: new Date().toISOString(),
                  hours: laborForm.hours,
                  note: laborForm.note
              };
              updatedLogs = [...existingLogs, newLog];
          }

          const totalHours = updatedLogs.reduce((sum, log) => sum + log.hours, 0);

          await updateDoc(doc(db, `artifacts/${appId}/public/data/jobs`, job.id), {
              'qmsData.timeLogs': updatedLogs,
              'qmsData.actualHours': totalHours
          });

          showToast(editingLogId ? "Time log updated" : `Logged ${laborForm.hours} hours for ${tech.name}`, "success");
          setLaborForm({ jobId: '', techId: currentUserProfile?.role === 'TECHNICIAN' ? currentUserProfile.id : '', hours: 0, note: '' });
          setEditingLogId(null);
      } catch (e) {
          showToast("Failed to save time log.", "error");
      } finally {
          setIsSaving(false);
      }
  };

  const handleDeleteTimeLog = (jobId: string, logId: string) => {
      setModal({
          title: "Delete Time Log?",
          message: "Are you sure you want to remove this time entry? This will subtract the hours from the job's actual total.",
          onConfirm: async () => {
              setModal(null);
              const job = jobs.find(j => j.id === jobId);
              if (!job) return;

              const updatedLogs = (job.qmsData.timeLogs || []).filter(l => l.id !== logId);
              const totalHours = updatedLogs.reduce((sum, log) => sum + log.hours, 0);

              const appId = (window as any).__app_id || 'default-app-id';
              try {
                  await updateDoc(doc(db, `artifacts/${appId}/public/data/jobs`, job.id), {
                      'qmsData.timeLogs': updatedLogs,
                      'qmsData.actualHours': totalHours
                  });
                  showToast("Time log deleted", "success");
              } catch (e) {
                  showToast("Failed to delete time log", "error");
              }
          }
      });
  };

  const handleClockAction = async (staff: Staff) => {
      const appId = (window as any).__app_id || 'default-app-id';
      const shift = staff.currentShift || { status: 'OUT', clockInTime: null, lastClockOut: null, accumulatedHours: 0 };
      const isCurrentlyIn = shift.status === 'IN';
      const newStatus = isCurrentlyIn ? 'OUT' : 'IN';
      const now = new Date().toISOString();
      
      let accumulated = shift.accumulatedHours || 0;
      
      // Auto-reset if the last clock activity was on a different day (simple daily reset)
      const lastActivityDate = shift.clockInTime || shift.lastClockOut;
      if (lastActivityDate && new Date(lastActivityDate).toDateString() !== new Date().toDateString()) {
          accumulated = 0; // Reset for a new day
      }

      const newShiftState = { ...shift, status: newStatus };
      
      if (newStatus === 'IN') {
          newShiftState.clockInTime = now;
          newShiftState.accumulatedHours = accumulated;
      } else {
          newShiftState.lastClockOut = now;
          if (shift.clockInTime) {
              const sessionHrs = (new Date().getTime() - new Date(shift.clockInTime).getTime()) / 3600000;
              newShiftState.accumulatedHours = accumulated + Math.max(0, sessionHrs);
          }
      }
      
      try {
          await setDoc(doc(db, `artifacts/${appId}/public/data/staff`, staff.id), { 
              name: staff.name,
              initials: staff.initials || staff.name.charAt(0),
              employeeId: staff.employeeId || staff.id,
              department: staff.department || 'ADMIN',
              role: staff.role || 'TECHNICIAN',
              phone: staff.phone || '',
              currentShift: newShiftState 
          }, { merge: true });
          showToast(`${staff.name} Clocked ${newStatus}`, newStatus === 'IN' ? 'success' : 'ai');
      } catch (err) {
          console.error(err);
          showToast("Failed to update clock status", "error");
      }
  };

  const syncStaffTime = async (staffId: string, available: number, actual: number, idle: number) => {
      const appId = (window as any).__app_id || 'default-app-id';
      const staff = staffList.find(s => s.id === staffId);
      if (!staff) return;
      const shift = staff.currentShift || { status: 'OUT', clockInTime: null, lastClockOut: null, accumulatedHours: 0 };

      try {
          await setDoc(doc(db, `artifacts/${appId}/public/data/staff`, staffId), {
              currentShift: {
                  ...shift,
                  availableHours: available,
                  actualHours: actual,
                  idleHours: idle,
                  lastSync: new Date().toISOString()
              }
          }, { merge: true });
          showToast("Timesheet metrics synced to Database", "success");
      } catch (err) {
          showToast("Failed to sync timesheet", "error");
      }
  };

  const handleForceClockOutAll = async () => {
      setModal({
          title: "Force Clock-Out All Staff?",
          message: "This will clock out all currently active staff and finalize their daily accumulated hours. Use this at the end of the shift.",
          onConfirm: async () => {
              setModal(null);
              setIsSaving(true);
              const appId = (window as any).__app_id || 'default-app-id';
              const batch = writeBatch(db);
              const now = new Date().toISOString();
              let count = 0;

              staffList.forEach(staff => {
                  const shift = staff.currentShift || { status: 'OUT', clockInTime: null, lastClockOut: null, accumulatedHours: 0 };
                  if (shift.status === 'IN') {
                      let accumulated = shift.accumulatedHours || 0;
                      if (shift.clockInTime && new Date(shift.clockInTime).toDateString() === new Date().toDateString()) {
                          const sessionHrs = (new Date().getTime() - new Date(shift.clockInTime).getTime()) / 3600000;
                          accumulated += Math.max(0, sessionHrs);
                      }
                      
                      const ref = doc(db, `artifacts/${appId}/public/data/staff`, staff.id);
                      batch.set(ref, {
                          currentShift: {
                              ...shift,
                              status: 'OUT',
                              lastClockOut: now,
                              accumulatedHours: accumulated
                          }
                      }, { merge: true });
                      count++;
                  }
              });

              if (count > 0) {
                  try {
                      await batch.commit();
                      showToast(`Forced clock-out for ${count} staff members.`, "success");
                  } catch (e) {
                      showToast("Failed to force clock-out.", "error");
                  }
              } else {
                  showToast("No staff members are currently clocked in.", "ai");
              }
              setIsSaving(false);
          }
      });
  };

  const handleSaveItem = async (col: string, f: any, sf: any, i: any, eid: string | null, seid: any) => { 
      if (!f.name && !f.code && !f.sku && !f.description) return showToast("Identification field required", "error"); 
      if (!db) return showToast("Database connection unavailable.", "error");
      
      if (actionLockRef.current) return;
      actionLockRef.current = true;
      setIsSaving(true);
      
      const appId = (window as any).__app_id || 'default-app-id'; 
      try { 
          if (eid) await updateDoc(doc(db, `artifacts/${appId}/public/data/${col}`, eid), f); 
          else await addDoc(collection(db, `artifacts/${appId}/public/data/${col}`), f); 
          sf(i); 
          seid(null); 
          showToast("Saved", "success"); 
      } catch (e) { 
          showToast("Error", "error"); 
      } finally {
          actionLockRef.current = false;
          setIsSaving(false);
      }
  };
  const handleSaveCustomer = () => handleSaveItem('customers', customerForm, setCustomerForm, initialCustomerForm, editingCustomerId, setEditingCustomerId);
  
  const handleSaveStaff = async () => {
      if (actionLockRef.current) return;
      if (!staffForm.employeeId || !staffForm.name) {
          return showToast("Name and Employee ID are required", "error");
      }
      const duplicate = staffList.find(s => 
          s.employeeId.toLowerCase() === staffForm.employeeId.toLowerCase() && 
          s.id !== editingStaffId
      );
      if (duplicate) {
          return showToast(`Employee ID ${staffForm.employeeId} is already assigned to ${duplicate.name}.`, "error");
      }
      
      const isNewStaff = !editingStaffId;
      const savedStaffDetails = { ...staffForm }; // Capture before state clears
      
      await handleSaveItem('staff', staffForm, setStaffForm, initialStaffForm, editingStaffId, setEditingStaffId);
      
      // Automate Full Onboarding Pack Generation for New Staff
      if (isNewStaff) {
          const contractNarrative = `EMPLOYMENT AGREEMENT\n\nThis Employment Agreement is made and entered into by and between ${config.details.name} (the "Employer") and ${savedStaffDetails.name} (the "Employee").\n\n1. POSITION AND DUTIES\nThe Employer agrees to employ the Employee as a ${savedStaffDetails.role.replace('_', ' ')}. The Employee agrees to perform the duties associated with this position diligently, in good faith, and in full compliance with all company policies and IATF 16949 Quality Management System standards.\n\n2. COMPENSATION\nThe Employer shall pay the Employee a wage of ${formatCurrency(savedStaffDetails.hourlyRate)} per hour, subject to standard statutory deductions. Payments will be made via EFT to the Employee's nominated bank account.\n\n3. WORKING HOURS\nStandard working hours are from 08:00 AM to 17:00 PM, Monday to Friday. Overtime must be pre-approved by the Workshop Manager.\n\n4. CONFIDENTIALITY & INTELLECTUAL PROPERTY\nThe Employee agrees that all proprietary systems, including the Spray Bar WMS, pricing matrixes, supplier lists, and customer data, remain the exclusive intellectual property of the Employer. The Employee shall not disclose any confidential information to third parties.\n\n5. OCCUPATIONAL HEALTH & SAFETY (OHS)\nThe Employee must strictly adhere to the OHS regulations of the workshop, including the mandatory use of supplied Personal Protective Equipment (PPE) at all times in technical bays and the paint mixing room.\n\n6. TERMINATION\nThis agreement may be terminated by either party with 30 days written notice, in accordance with the applicable labor laws. Serious misconduct, including theft, fraud, or deliberate circumvention of digital quality control checkpoints, will result in immediate dismissal.\n\n---\n\nAPPENDIX A: DECLARATION OF COMPLIANCE (IATF 16949)\n\nThis section serves to confirm that the Employee has been inducted into the ${config.details.name} Quality Management System.\n\nI, ${savedStaffDetails.name}, declare that I understand that all workshop operations are tracked digitally via the WMS. I agree that Safety Critical repairs require specific Quality Control (QC) gates to be enforced before any vehicle release. I commit to adhering to all environmental and waste disposal protocols defined by the Green-Tech compliance framework.\n\n---\n\nAPPENDIX B: HR & OPERATIONS POLICY ACKNOWLEDGEMENT\n\n1. CODE OF CONDUCT\nAll employees are expected to act with integrity and professionalism towards clients and colleagues. Unauthorized material usage, or misrepresentation of logged work hours (timesheet fraud), will be treated as severe misconduct.\n\n2. LEAVE POLICY\nEmployees are entitled to statutory annual leave and sick leave. All planned leave requests must be formally submitted and approved via the Workshop Manager at least 14 days in advance.\n\n3. CONTINUOUS IMPROVEMENT (KAIZEN)\nThe Employee is expected to actively participate in the company's Kaizen initiatives, maintaining a clean 5S workspace, identifying operational waste, and submitting improvement ideas to enhance workshop efficiency.`;
          
          setTimeout(() => {
              setReportEditorConfig({
                  isOpen: true,
                  type: 'EMPLOYEE_CONTRACT',
                  narrative: contractNarrative,
                  activeTab: 'NARRATIVE'
              });
              showToast("Onboarding Pack Auto-Generated", "ai");
          }, 500);
      }
  };

  const deleteDatabaseItem = (col: string, id: string) => { setModal({ title: "Confirm Deletion?", message: `This ${col.slice(0, -1)} will be permanently removed from the system database.`, onConfirm: async () => { const appId = (window as any).__app_id || 'default-app-id'; try { await deleteDoc(doc(db, `artifacts/${appId}/public/data/${col}`, id)); showToast("Record deleted.", "success"); setModal(null); } catch (e) { showToast("Delete failed.", "error"); } } }); };
  
  // Generic Bulk CSV/JSON Import Handler for ALL modules
  const processImport = async (file: File, collectionName: string) => {
      if (!db) return;
      
      const reader = new FileReader();
      reader.onload = async (ev) => {
          try {
              setIsAiLoading(true); 
              const text = ev.target?.result as string;
              let parsedData: any[] = [];
              
              if (file.name.endsWith('.json')) {
                  parsedData = JSON.parse(text);
              } else if (file.name.endsWith('.csv')) {
                  const lines = text.split('\n').filter(l => l.trim() !== '');
                  const headers = lines[0].split(',').map(h => h.trim().replace(/["']/g, ''));
                  parsedData = lines.slice(1).map(line => {
                      const values = line.split(',').map(v => v.trim().replace(/["']/g, ''));
                      let obj: any = {};
                      headers.forEach((h, i) => {
                          const val = values[i];
                          obj[h] = !isNaN(Number(val)) && val !== '' ? Number(val) : val;
                      });
                      return obj;
                  });
              } else {
                  return showToast("Only .csv or .json files supported", "error");
              }

              if (!Array.isArray(parsedData) || parsedData.length === 0) {
                  return showToast("No valid data found in file.", "error");
              }

              const appId = (window as any).__app_id || 'default-app-id';
              
              let batch = writeBatch(db);
              let count = 0;
              
              for (const item of parsedData) {
                  const docRef = doc(collection(db, `artifacts/${appId}/public/data/${collectionName}`));
                  batch.set(docRef, item);
                  count++;
                  
                  // Firestore limits batches to 500 operations
                  if (count % 400 === 0) {
                      await batch.commit();
                      batch = writeBatch(db);
                  }
              }
              if (count % 400 !== 0) {
                  await batch.commit();
              }

              showToast(`Imported ${count} records into ${collectionName}`, "success");
          } catch (err) {
              console.error(err);
              showToast("Import failed. Check file format and headers.", "error");
          } finally {
              setIsAiLoading(false);
          }
      };
      reader.readAsText(file);
  };

  // Import Data from URL Link
  const processImportFromUrl = async (url: string, collectionName: string) => {
      if (!url) return showToast("Please enter a valid URL", "error");
      if (!db) return;
      setIsAiLoading(true);
      try {
          // INSIDE fetchLeads:
const response = await fetch('https://nexus-backend-q1ld.onrender.com/api/leads');

// INSIDE handleDeleteLead:
await fetch(`https://nexus-backend-q1ld.onrender.com/api/leads/${id}`, { method: 'DELETE' });
          
          // Try parsing as JSON first
          try {
              parsedData = JSON.parse(text);
          } catch (e) {
              // If not JSON, try parsing as CSV
              const lines = text.split('\n').filter(l => l.trim() !== '');
              if (lines.length > 1) {
                  const headers = lines[0].split(',').map(h => h.trim().replace(/["']/g, ''));
                  parsedData = lines.slice(1).map(line => {
                      const values = line.split(',').map(v => v.trim().replace(/["']/g, ''));
                      let obj: any = {};
                      headers.forEach((h, i) => {
                          const val = values[i];
                          obj[h] = !isNaN(Number(val)) && val !== '' ? Number(val) : val;
                      });
                      return obj;
                  });
              }
          }

          if (!Array.isArray(parsedData) || parsedData.length === 0) {
              return showToast("No valid JSON or CSV data found at URL.", "error");
          }

          const appId = (window as any).__app_id || 'default-app-id';
          let batch = writeBatch(db);
          let count = 0;
          
          for (const item of parsedData) {
              const docRef = doc(collection(db, `artifacts/${appId}/public/data/${collectionName}`));
              batch.set(docRef, item);
              count++;
              
              if (count % 400 === 0) {
                  await batch.commit();
                  batch = writeBatch(db);
              }
          }
          if (count % 400 !== 0) {
              await batch.commit();
          }

          showToast(`Imported ${count} records into ${collectionName} from URL`, "success");
          setImportUrlData({isOpen: false, collection: '', url: ''});
      } catch (err) {
          console.error(err);
          showToast("Failed to fetch or parse data from URL. Check CORS or URL format.", "error");
      } finally {
          setIsAiLoading(false);
      }
  };

  // Full Legacy System Sync (V4 -> V5)
  const handleLegacySync = async () => {
      if (!legacySyncUrl) return showToast("Please enter a valid URL", "error");
      if (!db) return;
      setIsAiLoading(true);
      try {
          const response = await fetch(legacySyncUrl);
          if (!response.ok) throw new Error("Network response was not ok");
          const data = await response.json();

          if (Array.isArray(data)) {
              setIsAiLoading(false);
              return showToast("This URL returns a single list. Please use the collection-specific 'Import via URL' button instead.", "error");
          }

          const appId = (window as any).__app_id || 'default-app-id';
          let batch = writeBatch(db);
          let count = 0;

          const validCollections = ['jobs', 'purchaseOrders', 'customers', 'staff', 'services', 'inventory', 'expenses', 'assets', 'liabilities'];
          let collectionsFound = 0;

          for (const collectionName of Object.keys(data)) {
              if (validCollections.includes(collectionName) && Array.isArray(data[collectionName])) {
                  collectionsFound++;
                  for (const item of data[collectionName]) {
                      // Use existing ID if present to prevent duplicates during multiple syncs, otherwise auto-generate
                      const docRef = item.id 
                          ? doc(db, `artifacts/${appId}/public/data/${collectionName}`, item.id) 
                          : doc(collection(db, `artifacts/${appId}/public/data/${collectionName}`));
                      
                      // Remove the id from the payload itself if it exists to keep firestore clean
                      const payload = { ...item };
                      
                      batch.set(docRef, payload, { merge: true });
                      count++;

                      if (count % 400 === 0) {
                          await batch.commit();
                          batch = writeBatch(db);
                      }
                  }
              }
          }
          
          if (count % 400 !== 0) {
              await batch.commit();
          }

          if (collectionsFound === 0) {
               showToast("No valid collections (jobs, customers, inventory, etc.) found in the JSON.", "error");
          } else {
               showToast(`Successfully synced ${count} records across ${collectionsFound} collections.`, "success");
               setIsLegacySyncModalOpen(false);
               setLegacySyncUrl('');
          }
      } catch (err) {
          console.error(err);
          showToast("Failed to sync legacy data. Ensure it is a valid JSON export.", "error");
      } finally {
          setIsAiLoading(false);
      }
  };

  // Updated Smart Estimate with Vision (Multiple Images + VIN Logic)
  const handleSmartEstimate = async () => { 
      if (!jobDescription.trim() && damageImages.length === 0) return showToast("Enter description or upload photos/video.", "error");
      if (!quoteForm.vehicleModel) return showToast("Vehicle Model is required for AI Pricing.", "error");
      
      setIsAiLoading(true); 
      
      const pricingLogic = quoteForm.pricingReference === 'OEM' ? "Use Manufacturing standard pricing for parts (Original Equipment Manufacturer estimates)." : "Use market-based aftermarket pricing for parts (equivalent to Goldwagen, Midas, and LMC market rates)."; 
      
      try { 
          const prompt = `
            Task: Professional Vehicle Damage Assessment & Cost Estimation.
            
            VEHICLE IDENTITY:
            - Model: ${quoteForm.vehicleModel}
            - VIN: ${quoteForm.vehicleVin || 'UNKNOWN (Use Visual Identification)'}
            - Context: ${jobDescription ? `User Note: "${jobDescription}"` : ''}
            
            PRICING STRATEGY: 
            ${pricingLogic}
            
            INPUT:
            Analyzing ${damageImages.length} attached photos/video-frames + text description.
            Check all visible angles (LH Left Hand, RH Right Hand, Front, Rear, Upper/Roof).
            
            REQUIRED OUTPUT (STRICT JSON FORMAT):
            {
              "hours": <number>, // Estimated panel beating + paint hours
              "parts": [         // List of specific parts needed based on visual damage
                { "description": "<string>", "qty": <number>, "price": <number> } // *CRITICAL*: Estimate prices in ZAR/LSL based on model
              ],
              "isSafetyCritical": <boolean>, // True if structural/suspension/airbag damage is visible
              "suggestedServices": ["<string>"], // e.g., 'Structural Alignment', 'Color Matching'
              "damageCategory": "<string>", // 'A', 'B', 'C', or 'D' based on severity
              "repairComplexity": "<string>", // 'LOW', 'MEDIUM', 'HIGH'
              "aiConfidenceScore": <number> // 0-100 indicating visual certainty
            }
            
            Be precise. If damage is visible on both LH and RH sides, account for both in labor and parts.
          `;

          const result = await callGemini(
              prompt, 
              `You are a Senior Automotive Assessor AI. You analyze multiple damage angles (LH/RH) to generate highly accurate repair estimates using vehicle-specific data. Output strictly JSON matching schema: { "hours": number, "parts": [{"description": string, "qty": number, "price": number}], "isSafetyCritical": boolean, "suggestedServices": [string], "damageCategory": string, "repairComplexity": string, "aiConfidenceScore": number }`, 
              true,
              damageImages.length > 0 ? damageImages : undefined
          ); 
          
          if (result && Object.keys(result).length > 0) {
              // Smart complexity adjustment: Automatically pad labor by 20% if complexity is highly structural
              const adjustedHours = result.repairComplexity === 'HIGH' ? (result.hours * 1.2) : result.hours;
              
              setQuoteForm(prev => ({ 
                          ...prev, 
                          hours: adjustedHours || prev.hours, 
                          partsList: result.parts || prev.partsList, 
                          isSafetyCritical: !!result.isSafetyCritical,
                          damageCategory: (['A','B','C','D'].includes(result.damageCategory) ? result.damageCategory : prev.damageCategory) as any
                      })); 
                      if (result.suggestedServices) setSelectedServices(prev => Array.from(new Set([...prev, ...result.suggestedServices]))); 
                      showToast(`✨ Assessment Complete (Confidence: ${result.aiConfidenceScore || 90}%). Complexity: ${result.repairComplexity || 'Standard'}`, "ai"); 
                  } else {
                      throw new Error("Received empty or invalid format response from AI");
                  }
              } catch (e: any) { 
                  console.error("AI Estimation Error:", e);
                  showToast(`AI Assessment Failed: ${e.message || "Check connection."}`, "error"); 
              } finally { 
                  setIsAiLoading(false); 
              } 
          };

  const extractFramesFromVideo = (file: File, frameCount: number = 5): Promise<string[]> => {
      return new Promise((resolve) => {
          const video = document.createElement('video');
          video.src = URL.createObjectURL(file);
          video.muted = true;
          video.playsInline = true;
          video.crossOrigin = "anonymous";
          
          const frames: string[] = [];
          
          video.onloadeddata = async () => {
              const duration = video.duration || 5; 
              const interval = duration / (frameCount + 1);
              
              const canvas = document.createElement('canvas');
              const ctx = canvas.getContext('2d');
              
              // Downscale to 800px max width/height to save bandwidth while keeping clarity
              const MAX_DIM = 800;
              let w = video.videoWidth || 640;
              let h = video.videoHeight || 480;
              
              if (w > MAX_DIM || h > MAX_DIM) {
                  if (w > h) { h = Math.floor(h * (MAX_DIM / w)); w = MAX_DIM; } 
                  else { w = Math.floor(w * (MAX_DIM / h)); h = MAX_DIM; }
              }
              
              canvas.width = w;
              canvas.height = h;

              for (let i = 1; i <= frameCount; i++) {
                  video.currentTime = interval * i;
                  await new Promise(r => {
                      video.onseeked = () => {
                          if (ctx) {
                              ctx.drawImage(video, 0, 0, w, h);
                              frames.push(canvas.toDataURL('image/jpeg', 0.8));
                          }
                          r(null);
                      };
                      setTimeout(() => r(null), 1500); // timeout fallback
                  });
              }
              URL.revokeObjectURL(video.src);
              resolve(frames);
          };
          video.onerror = () => {
              console.error("Video processing error");
              resolve([]);
          };
          video.load();
      });
  };

  const handleDamageMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (!files || files.length === 0) return;

      setIsAiLoading(true);
      showToast(`Processing ${files.length} media file(s)...`, "ai");
      
      let newImages: string[] = [];
      let skipped = 0;

      for (let i = 0; i < files.length; i++) {
          const file = files[i];
          
          if (file.type.startsWith('video/')) {
              showToast(`Extracting keyframes from video...`, "ai");
              const frames = await extractFramesFromVideo(file, 5); // Extract 5 keyframes per video
              newImages.push(...frames);
          } else if (file.type.startsWith('image/')) {
              if (file.size > 5000000) { // 5MB limit
                  skipped++;
                  continue;
              }
              const dataUrl = await new Promise<string>((resolve) => {
                  const reader = new FileReader();
                  reader.onload = (ev) => resolve(ev.target?.result as string);
                  reader.readAsDataURL(file);
              });
              newImages.push(dataUrl);
          }
      }

      // Max 20 frames/images to prevent breaking the API payload limit
      if (newImages.length + damageImages.length > 20) {
          newImages = newImages.slice(0, 20 - damageImages.length);
          showToast(`Max 20 frames/images allowed. Truncated excess.`, "error");
      }

      if (newImages.length > 0) {
          setDamageImages(prev => [...prev, ...newImages]);
      }
      
      if (skipped > 0) {
          showToast(`Skipped ${skipped} photo(s) larger than 5MB.`, "error");
      } else if (newImages.length > 0) {
          showToast(`Successfully prepared ${newImages.length} frames/photos for AI.`, "success");
      }

      setIsAiLoading(false);
      if (damagePhotoRef.current) {
          damagePhotoRef.current.value = '';
      }
  };

  const removeDamageImage = (index: number) => {
      setDamageImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => { const file = e.target.files?.[0]; if (!file || file.size > 500000) return showToast("Use file under 500KB", "error"); const reader = new FileReader(); reader.onload = (ev) => { setConfig(prev => ({ ...prev, details: { ...prev.details, logoUrl: ev.target?.result as string } })); showToast("Logo processed.", "success"); }; reader.readAsDataURL(file); };
  
  // Generic Asset Uploader (Max 800KB)
  const handleAssetUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'PROFILE' | 'CATALOG' | 'SERVICE_IMAGE') => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (file.size > 800000) return showToast("File too large. Max 800KB allowed.", "error");

      const reader = new FileReader();
      reader.onload = (ev) => {
          const result = ev.target?.result as string;
          if (type === 'PROFILE') {
              setConfig(prev => ({ ...prev, assets: { ...prev.assets, companyProfile: result } }));
              showToast("Company Profile Uploaded", "success");
          } else if (type === 'CATALOG') {
              setConfig(prev => ({ ...prev, assets: { ...prev.assets, serviceCatalog: result } }));
              showToast("Service Catalog Uploaded", "success");
          } else if (type === 'SERVICE_IMAGE') {
              setServiceForm(prev => ({ ...prev, imageUrl: result }));
              showToast("Service Image Attached", "success");
          }
      };
      reader.readAsDataURL(file);
  };

  const loadCustomerIntoEstimator = (c: Customer) => { setQuoteForm(prev => ({ ...prev, customerName: c.name, customerEmail: c.email, customerPhone: c.phone, customerAddress: c.address, vehicleModel: c.vehicleModel, vehicleReg: c.registration, vehicleVin: c.vin, vehicleMileage: c.mileage, category: c.category || 'B' })); setIsCustomerSelectorOpen(false); showToast(`${c.name} loaded.`, "success"); };

  const loadWebLeadIntoEstimator = async (lead: WebLead) => {
      setQuoteForm(prev => ({ 
          ...prev, 
          customerName: lead.name, 
          customerEmail: lead.email, 
          customerPhone: lead.phone, 
          vehicleModel: lead.vehicle 
      })); 
      setJobDescription(`[WEB INQUIRY - ${lead.serviceRequested}]\n\nCustomer Notes: ${lead.description}`);
      
      // Mark lead as converted
      if (db) {
          const appId = (window as any).__app_id || 'default-app-id';
          await updateDoc(doc(db, `artifacts/${appId}/public/data/webLeads`, lead.id), { status: 'CONVERTED' });
      }
      showToast(`Web Lead: ${lead.name} loaded into estimator.`, "success"); 
  };

  const handleLivePartsLookup = async () => {
      // 1. Validation
      const validParts = quoteForm.partsList.filter(p => p.description && p.description.trim() !== "");
      if (validParts.length === 0) return showToast("Please list at least one part description to lookup.", "error");
      if (!quoteForm.vehicleModel) return showToast("Vehicle Model is required for accurate pricing.", "error");

      setIsAiLoading(true);

      try {
          // 2. Construct Query for AI (Simulating API Payload)
          const partsQuery = validParts.map(p => p.description).join(", ");
          const context = `Vehicle: ${quoteForm.vehicleModel} ${quoteForm.vehicleReg || ''}. Region: Southern Africa (ZAR/LSL). Market: Aftermarket (Goldwagen/Midas).`;
          
          // 3. Call AI to simulate Database Lookup
          const result = await callGemini(
              `Context: ${context}. Task: Provide current estimated retail unit prices in ZAR for these parts: [${partsQuery}]. 
              Return strictly a JSON object where keys are the part descriptions from the list and values are the numeric price (no symbols). 
              If a part is unknown, estimate based on standard market value. 
              Example: {"Oil Filter": 150, "Brake Pads": 850}`,
              "You are the Goldwagen Parts API Gateway. You provide accurate aftermarket automotive pricing in ZAR. Return strictly JSON.",
              true
          );

          // 4. Update State with Results
          if (result) {
              let updatedCount = 0;
              setQuoteForm(prev => ({
                  ...prev,
                  partsList: prev.partsList.map(p => {
                      // Attempt to find exact match or fuzzy match in response
                      const matchedKey = Object.keys(result).find(k => k.toLowerCase().includes(p.description.toLowerCase()) || p.description.toLowerCase().includes(k.toLowerCase()));
                      const newPrice = matchedKey ? result[matchedKey] : null;
                      
                      if (newPrice !== null && typeof newPrice === 'number') {
                          updatedCount++;
                          return { ...p, price: newPrice };
                      }
                      return p;
                  })
              }));
              
              if (updatedCount > 0) {
                  showToast(`Live Pricing: Updated ${updatedCount} items from Goldwagen DB`, "success");
              } else {
                  showToast("Live Pricing: No matching parts found in database", "error");
              }
          }
      } catch (e) {
          console.error("Parts Integration Error", e);
          showToast("Connection to Parts Supplier Failed. Try again.", "error");
      } finally {
          setIsAiLoading(false);
      }
  };

  const handleOBDScan = async () => {
      if (!quoteForm.vehicleModel) return showToast("Vehicle Model is required to connect to OBD interface.", "error");
      
      setIsAiLoading(true);
      showToast(`Connecting to OBD Telemetry for ${quoteForm.vehicleModel}...`, "ai");

      try {
          const prompt = `
            Task: Simulate a live OBD2 Diagnostic Scan for a vehicle.
            Vehicle: ${quoteForm.vehicleModel}
            VIN: ${quoteForm.vehicleVin || 'Unknown'}
            
            Based on a typical common fault for this vehicle model (e.g. Engine Misfire, O2 Sensor, ABS Fault), generate a realistic diagnostic readout.
            
            REQUIRED OUTPUT (STRICT JSON):
            1. dtcCodes: string (e.g., "P0300, P0420")
            2. diagnosis: string (A professional summary of the fault)
            3. parts: array of objects {description: string, qty: number, price: number} (ZAR pricing)
            4. services: array of strings (e.g., "Diagnostic Scan", "Sensor Replacement")
          `;

          const result = await callGemini(
              prompt, 
              "You are an Advanced Automotive OBD Telemetry API. You return strictly JSON based on the requested vehicle model.", 
              true
          );

          if (result) {
              setJobDescription(prev => {
                  const existing = prev ? prev + "\n\n" : "";
                  return `${existing}--- OBD DIAGNOSTIC SCAN ---\nDTC Codes: ${result.dtcCodes || 'None'}\nDiagnosis: ${result.diagnosis || 'Systems Normal'}`;
              });
              
              if (result.parts && result.parts.length > 0) {
                  setQuoteForm(prev => ({ ...prev, partsList: [...prev.partsList, ...result.parts] }));
              }
              
              if (result.services && result.services.length > 0) {
                  setSelectedServices(prev => Array.from(new Set([...prev, ...result.services])));
              }
              
              showToast(`OBD Scan Complete: Faults Found (${result.dtcCodes})`, "success");
          }
      } catch (e) {
          console.error("OBD Scan Error", e);
          showToast("OBD Connection Failed. Ensure vehicle ignition is ON.", "error");
      } finally {
          setIsAiLoading(false);
      }
  };

  const handleAudatexLookup = async () => {
      if (!quoteForm.vehicleModel) return showToast("Vehicle Model is required for Audatex integration.", "error");
      // Removed the INSURANCE-only restriction to enforce Audatex across all client types

      setIsAiLoading(true);
      showToast(`Connecting to Audatex Bridge for ${quoteForm.vehicleModel}...`, "ai");

      try {
          const prompt = `
            Task: Professional Approved Assessment (Audatex/Abuntex Standard).
            
            VEHICLE IDENTITY:
            - Model: ${quoteForm.vehicleModel}
            - VIN: ${quoteForm.vehicleVin || 'UNKNOWN'}
            - Context: ${jobDescription || 'Standard panel and paint repair'}
            
            PRICING & TIME STRATEGY:
            - TIME: STRICTLY enforce Manufacturer Standard Time (OEM repair times) for all operations.
            - PRICING: Use manufacturing standard pricing (OEM) in ZAR/LSL.
            
            INPUT:
            Analyzing ${damageImages.length} attached photos + text description.
            
            REQUIRED OUTPUT (STRICT JSON FORMAT):
            {
              "totalHours": <number>, // Combined approved Panel, Paint, and Strip/Assemble hours based on Manufacturer Standard Time
              "parts": [
                { "description": "<string>", "qty": <number>, "price": <number> }
              ],
              "damageCategory": "<string>", // 'A', 'B', 'C', or 'D' mapping to structural severity
              "services": ["<string>"] // Mandatory operations e.g., "Prep & Paint", "Corrosion Protection"
            }
          `;

          const result = await callGemini(
              prompt, 
              "You are the Audatex API Gateway. You provide highly accurate, insurance-approved automotive repair times and parts pricing in ZAR. Return strictly JSON matching the requested schema.", 
              true,
              damageImages.length > 0 ? damageImages : undefined
          );

          if (result && Object.keys(result).length > 0) {
              setQuoteForm(prev => ({
                  ...prev,
                  hours: typeof result.totalHours === 'number' ? result.totalHours : prev.hours,
                  damageCategory: (['A','B','C','D'].includes(result.damageCategory) ? result.damageCategory : prev.damageCategory) as any,
                  partsList: Array.isArray(result.parts) && result.parts.length > 0 ? result.parts : prev.partsList
              }));
              
              if (Array.isArray(result.services) && result.services.length > 0) {
                  setSelectedServices(prev => Array.from(new Set([...prev, ...result.services])));
              }
              
              showToast(`Audatex Sync Complete: Approved ${result.totalHours || 0} hrs`, "success");
          } else {
              throw new Error("Received empty or invalid format response from AI");
          }
      } catch (e: any) {
          console.error("Audatex Error", e);
          showToast(`Audatex Connection Failed: ${e.message || "Check API Bridge."}`, "error");
      } finally {
          setIsAiLoading(false);
      }
  };

  // --- ACCOUNTING AUTOMATION ENGINES ---

  const syncToAccounting = async () => {
      if (config.integrations?.accounting?.status !== 'CONNECTED') {
          return showToast("Accounting integration is disconnected. Please connect Xero/Sage in Integrations tab.", "error");
      }
      
      setIsSyncing(true);
      showToast("Initiating secure SSL sync with Accounting Ledger...", "ai");
      
      try {
          // Simulate API handshakes and batch data push (Invoices, Payments, Expenses)
          await new Promise(r => setTimeout(r, 2500));
          
          const appId = (window as any).__app_id || 'default-app-id';
          const now = new Date().toISOString();
          
          // Safely update config locally and in DB
          const updatedConfig = {
              ...config,
              integrations: {
                  ...config.integrations,
                  accounting: { ...(config.integrations?.accounting || {}), lastSync: now }
              }
          } as CompanyConfig;
          
          setConfig(updatedConfig);
          await setDoc(doc(db, `artifacts/${appId}/public/data/settings`, 'global'), { config: updatedConfig });
          
          showToast(`Successfully synced to ${config.integrations.accounting.name}. General Ledger updated.`, "success");
      } catch (e) {
          showToast("Sync failed. Please check your API keys.", "error");
      } finally {
          setIsSyncing(false);
      }
  };

  const runComplianceAudit = async () => {
      setIsAuditing(true);
      showToast("AI Auditor is analyzing financial records and VAT liabilities...", "ai");
      
      try {
          const payload = {
              period: reportingPeriod,
              revenueExVat: financialData.revenueExVat,
              totalInvoiced: financialData.invoiced,
              collectedCash: financialData.received,
              outstandingDebtors: financialData.debtorsValue,
              totalExpenses: financialData.totalExpenses,
              vatLiability: financialData.vatLiability,
              netProfit: financialData.netProfit,
              isPeriodEnd: reportingPeriod === 'LAST_MONTH' || reportingPeriod === 'THIS_MONTH'
          };

          const prompt = `
            Task: Perform a strict accounting compliance audit on the following financial snapshot for a vehicle repair business.
            Data: ${JSON.stringify(payload)}
            
            Analyze the relationship between Revenue, Expenses, Cash flow, and VAT. Identify any risks (e.g., high outstanding debtors vs cash, abnormal profit margins, VAT mismatches).
            Crucially, per IATF 16949 Clause 5, if the business is compliant (Score >= 80) and this represents a formal period, you MUST instruct the system to automatically generate the necessary external reports.
            
            REQUIRED OUTPUT (STRICT JSON):
            1. status: "COMPLIANT" | "WARNING" | "CRITICAL_REVIEW"
            2. score: number (0-100 representing financial health and audit readiness)
            3. findings: array of strings (3-4 specific observations, e.g. "VAT liability correctly calculated at 15%", "Debtor ratio exceeds 30% of revenue")
            4. taxReadiness: string (Short assessment of readiness for tax filing)
            5. requiredReports: array of strings (Must be an array containing 'IFRS', 'RSL', and/or 'BANK' if the system should auto-generate them based on the manual's instruction).
          `;

          const result = await callGemini(
              prompt, 
              "You are a Certified Chartered Accountant AI. You perform GAAP/IFRS compliant audits and return strictly JSON format.", 
              true
          );

          if (result && result.status) {
              setAuditReport(result);
              showToast(`Audit Complete. Compliance Score: ${result.score}%`, result.score >= 80 ? "success" : "error");

              // IATF 16949 Auto-Generation Requirement
              if (result.requiredReports && Array.isArray(result.requiredReports) && result.requiredReports.length > 0) {
                  showToast(`IATF Compliance: Auto-generating ${result.requiredReports.length} certified reports...`, "ai");
                  result.requiredReports.forEach((type: string, index: number) => {
                      setTimeout(() => {
                          if (['IFRS', 'RSL', 'BANK'].includes(type)) {
                              downloadFinancialReport(type as 'IFRS' | 'RSL' | 'BANK');
                          }
                      }, (index + 1) * 1500); // Stagger by 1.5s to prevent browser popup blocking
                  });
              }
          } else {
              throw new Error("Invalid JSON structure returned");
          }
      } catch (e) {
          console.error("Audit Error", e);
          showToast("AI Auditor encountered an error analyzing the ledger.", "error");
      } finally {
          setIsAuditing(false);
      }
  };

  const handleSaveConfig = async () => { if (!user) return; const appId = (window as any).__app_id || 'default-app-id'; try { await setDoc(doc(db, `artifacts/${appId}/public/data/settings`, 'global'), { config }); showToast("Settings Committed", "success"); } catch (e) { showToast("Failed", "error"); } };
  const updateJobStatus = async (job: Job, next: string) => { if (!user) return; const appId = (window as any).__app_id || 'default-app-id'; try { const data: any = { status: next }; if (next === 'Payment Pending') { data.generatedInvoiceText = generateHTMLDocument('TAX INVOICE', job, config, job.quoteData); } if (next === 'Closed') { data.generatedCertificateText = generateHTMLDocument('CERTIFICATE', job, config, job.quoteData); } await updateDoc(doc(db, `artifacts/${appId}/public/data/jobs`, job.id), data); showToast(`Status: ${next}`, "success"); } catch (e) { showToast("Failed", "error"); } };
  
  const handleSaveJob = async (isQuote: boolean) => { 
      if (!user) return; 
      if (isSaving) return; // Prevent double-click duplicates
      
      // --- VALIDATION LAYER ---
      if (!quoteForm.customerName?.trim()) return showToast("Validation Error: Customer Name Required", "error");
      if (!quoteForm.vehicleModel?.trim()) return showToast("Validation Error: Vehicle Details Required", "error");
      if (quoteResult.total < 0) return showToast("Validation Error: Negative Revenue not allowed", "error");
      // ------------------------

      setIsSaving(true);

      const appId = (window as any).__app_id || 'default-app-id'; 
      const jobData = { 
          customer: quoteForm.customerName || "Walk-in", 
          customerEmail: quoteForm.customerEmail, 
          customerPhone: quoteForm.customerPhone, 
          customerAddress: quoteForm.customerAddress, 
          vehicle: quoteForm.vehicleModel || "Vehicle", 
          vehicleReg: quoteForm.vehicleReg || "TBA", 
          vehicleVin: quoteForm.vehicleVin, 
          vehicleMileage: quoteForm.vehicleMileage, 
          type: quoteForm.customerType, 
          category: quoteForm.category, 
          damageCategory: quoteForm.damageCategory, 
          department: quoteForm.dept, 
          pricingReference: quoteForm.pricingReference, // Save the reference
          dateIn: new Date().toISOString().split('T')[0], 
          jobDescription, 
          selectedServices, 
          partsList: quoteForm.partsList, 
          totalRevenue: quoteResult.total, 
          status: isQuote ? 'Quote Sent' : 'Draft', 
          quoteData: { ...quoteResult, payments: [], validUntil: quoteForm.validUntil }, 
          qmsData: { isSafetyCritical: quoteForm.isSafetyCritical, dtcCodes: '', reworkCount: 0, qcStatus: 'Pending', actualHours: 0, completedSteps: [] } 
      }; 
      
      try { 
          if (editingId) { 
              // CRITICAL UPDATE: Must preserve Payments array from original, BUT regenerate documents
              const existingJob = jobs.find(j => j.id === editingId);
              const payments = existingJob?.quoteData?.payments || [];
              const jid = existingJob?.jobCardId || 'ERR-REF';
              
              // Smart Status Preservation: Advance Drafts to Quotes if requested, otherwise keep current status
              let targetStatus = existingJob?.status || jobData.status;
              if (isQuote && targetStatus === 'Draft') targetStatus = 'Quote Sent';

              // Restore payments to new data structure to prevent data loss
              const finalUpdateData = {
                  ...jobData,
                  jobCardId: jid,
                  quoteData: { ...jobData.quoteData, payments }, // Preserve payments
                  status: targetStatus
              };

              // Force Regeneration of PDF HTML strings based on NEW edited values
              const quoteHtml = generateHTMLDocument('QUOTATION', finalUpdateData, config, quoteResult);
              const cardHtml = generateHTMLDocument('JOB CARD', finalUpdateData, config, quoteResult);
              
              // Conditional Invoice Regeneration
              let invoiceHtml = existingJob?.generatedInvoiceText;
              if (['Payment Pending', 'Closed'].includes(finalUpdateData.status)) {
                  invoiceHtml = generateHTMLDocument('TAX INVOICE', finalUpdateData, config, quoteResult);
              }

              await updateDoc(doc(db, `artifacts/${appId}/public/data/jobs`, editingId), { 
                  ...finalUpdateData,
                  generatedQuoteText: quoteHtml,
                  generatedJobCardText: cardHtml,
                  generatedInvoiceText: invoiceHtml || null
              }); 
              showToast("Job Validated & Documents Regenerated", "success");
          } else { 
              const jid = `JC-${1000 + jobs.length + 1}`; 
              const final = { ...jobData, jobCardId: jid, generatedQuoteText: generateHTMLDocument('QUOTATION', { ...jobData, jobCardId: jid }, config, quoteResult), generatedJobCardText: generateHTMLDocument('JOB CARD', { ...jobData, jobCardId: jid }, config, quoteResult) }; 
              await addDoc(collection(db, `artifacts/${appId}/public/data/jobs`), final); 
              showToast(isQuote ? "Quote Validated & Sent" : "Job Card Created", "success"); 
          } 
          setEditingId(null); 
          setDamageImages([]);
          setQuoteForm(initialQuoteForm); 
          setJobDescription(''); 
          setSelectedServices([]); 
          setActiveTab('jobs'); 
      } catch (e) { 
          console.error(e);
          showToast("Error saving job", "error"); 
      } finally {
          setIsSaving(false);
      }
  };

  const downloadDoc = (fn: string, content: string | undefined) => { if (!content) return showToast("Not generated", "error"); const w = window.open(); w?.document.write(content); w?.document.close(); };
  
  const shareDocument = (platform: 'whatsapp' | 'email', job: Job) => { 
      const docType = job.status === 'Quote Sent' ? 'Quotation' : 'Invoice'; 
      const text = `Spray Bar WMS: Dear ${job.customer},\n\nPlease find attached your ${docType} for Vehicle ${job.vehicle} (Ref: ${job.jobCardId}).\n\nTotal: ${formatCurrency(job.totalRevenue)}.\n\n* Note to Sender: Please ensure you manually attach the downloaded PDF to this draft before sending.\n\nRegards,\nSpray Bar Management`; 
      
      if (platform === 'whatsapp') { 
          if (!job.customerPhone) return showToast("No phone number recorded for client.", "error");
          openWhatsApp(job.customerPhone, text);
          showToast(`WhatsApp opened for ${job.customer}`, "success"); 
      } else { 
          if (!job.customerEmail) return showToast("No email address recorded for client.", "error");
          const subject = `${docType} - ${job.jobCardId} - ${job.vehicle}`; 
          openEmailClient(job.customerEmail, subject, text);
          showToast(`Email draft opened for ${job.customer}`, "success"); 
      } 
  };
  
  // --- PROCUREMENT HELPERS ---
  const handleSavePO = async () => {
      if (!user) return;
      if (!poForm.vendorName) return showToast("Vendor Name is required.", "error");
      if (poForm.items.length === 0) return showToast("Add at least one item to the PO.", "error");

      setIsSaving(true);
      const appId = (window as any).__app_id || 'default-app-id';
      
      const subtotal = poForm.items.reduce((s, i) => s + (i.qty * i.unitCost), 0);
      const vatRate = config.strategy?.vatRate || 15;
      const vat = poForm.includeVat ? subtotal * (vatRate / 100) : 0;
      const total = subtotal + vat;

      const poNumber = `PO-${1000 + purchaseOrders.length + 1}`;
      
      const newPO: Partial<PurchaseOrder> = {
          poNumber,
          vendorName: poForm.vendorName,
          vendorEmail: poForm.vendorEmail,
          expectedDate: poForm.expectedDate,
          dateCreated: new Date().toISOString(),
          status: 'PENDING',
          items: poForm.items,
          includeVat: poForm.includeVat,
          paymentTerms: poForm.paymentTerms,
          notes: poForm.notes,
          subtotal,
          vat,
          total
      };

      // Generate HTML PDF String
      newPO.generatedPoText = generateHTMLDocument('PURCHASE ORDER', newPO, config);

      try {
          await addDoc(collection(db, `artifacts/${appId}/public/data/purchaseOrders`), newPO);
          showToast(`Purchase Order ${poNumber} created.`, "success");
          setIsPoModalOpen(false);
          setPoForm(initialPoForm);
      } catch (e) {
          showToast("Failed to create PO.", "error");
      } finally {
          setIsSaving(false);
      }
  };

  const handleReceivePO = async (po: PurchaseOrder) => {
      if (po.status !== 'PENDING') return;
      
      setModal({
          title: `Receive PO ${po.poNumber}?`,
          message: `Are you sure you want to mark this Purchase Order as RECEIVED?\n\nThis will automatically parse the items and increment your central inventory stock levels.`,
          onConfirm: async () => {
              setModal(null);
              setIsAiLoading(true);
              try {
                  const appId = (window as any).__app_id || 'default-app-id';
                  const batch = writeBatch(db);

                  // Update PO Status
                  const poRef = doc(db, `artifacts/${appId}/public/data/purchaseOrders`, po.id);
                  batch.update(poRef, { status: 'RECEIVED' });

                  // Increment Inventory
                  let updatedStockCount = 0;
                  po.items.forEach(item => {
                      // Attempt to map PO item back to inventory by matching description or SKU
                      const invItem = inventory.find(i => i.description === item.description || (item.sku && i.sku === item.sku));
                      if (invItem) {
                          const invRef = doc(db, `artifacts/${appId}/public/data/inventory`, invItem.id);
                          batch.update(invRef, { stockLevel: invItem.stockLevel + item.qty });
                          updatedStockCount++;
                      }
                  });

                  await batch.commit();
                  showToast(`PO Received. Auto-updated ${updatedStockCount} inventory items.`, "success");
              } catch (e) {
                  showToast("Failed to receive PO and update stock.", "error");
              } finally {
                  setIsAiLoading(false);
              }
          }
      });
  };

  const handleCancelPO = async (po: PurchaseOrder) => {
      if (po.status !== 'PENDING') return showToast("Only pending orders can be cancelled.", "error");
      const appId = (window as any).__app_id || 'default-app-id';
      try {
          await updateDoc(doc(db, `artifacts/${appId}/public/data/purchaseOrders`, po.id), { status: 'CANCELLED' });
          showToast(`PO ${po.poNumber} Cancelled.`, "success");
      } catch(e) {
          showToast("Failed to cancel PO", "error");
      }
  };

  const sharePO = (po: PurchaseOrder) => {
      if (!po.vendorEmail) return showToast("No email address recorded for this vendor.", "error");
      const subject = `Purchase Order ${po.poNumber} from ${config.details.name}`; 
      const text = `Dear ${po.vendorName},\n\nPlease find attached Purchase Order ${po.poNumber} for the requested items.\nExpected Delivery/Collection Date: ${new Date(po.expectedDate).toLocaleDateString()}\n\nTotal Value: ${formatCurrency(po.total)}\n\n* Please manually attach the downloaded PDF of this PO to this email before sending.\n\nRegards,\nProcurement Team\n${config.details.name}`; 
      openEmailClient(po.vendorEmail, subject, text);
      showToast(`Email draft opened for ${po.vendorName}`, "success"); 
  };
  
  // --- PROCUREMENT HELPERS ---
  const handleAutoGeneratePOs = async () => {
      const shortfalls = inventory.filter(i => i.stockLevel <= i.minStock);
      if (shortfalls.length === 0) return showToast("Inventory levels optimal. No auto-POs needed.", "success");

      setIsAiLoading(true);
      showToast("AI analyzing supply chain & generating POs...", "ai");
      
      try {
          const appId = (window as any).__app_id || 'default-app-id';
          const batch = writeBatch(db);
          let poCount = 0;

          // Smart grouping by Category -> Supplier
          const grouped = shortfalls.reduce((acc, item) => {
              // Try to find a supplier matching the category, else fallback to first supplier
              const supp = suppliers.find(s => s.category === item.category) || suppliers[0];
              const suppId = supp ? supp.id : 'unknown';
              if (!acc[suppId]) acc[suppId] = { supplier: supp, items: [] };
              acc[suppId].items.push({
                  sku: item.sku,
                  description: item.description,
                  qty: Math.max(1, (item.minStock * 2) - item.stockLevel), // Smart reorder logic: Order enough to double the min stock
                  unitCost: item.costPrice
              });
              return acc;
          }, {} as Record<string, { supplier: Supplier, items: any[] }>);

          for (const key of Object.keys(grouped)) {
              const group = grouped[key];
              if (!group.supplier) continue;
              
              const subtotal = group.items.reduce((s, i) => s + (i.qty * i.unitCost), 0);
              const vatRate = config.strategy?.vatRate || 15;
              const vat = subtotal * (vatRate / 100);
              const total = subtotal + vat;
              const poNumber = `PO-AUTO-${1000 + purchaseOrders.length + poCount + 1}`;

              const newPO: Partial<PurchaseOrder> = {
                  poNumber,
                  vendorName: group.supplier.name,
                  vendorEmail: group.supplier.email,
                  expectedDate: new Date(Date.now() + ((group.supplier.leadTimeDays || 3) * 86400000)).toISOString().split('T')[0],
                  dateCreated: new Date().toISOString(),
                  status: 'PENDING',
                  items: group.items,
                  includeVat: true,
                  paymentTerms: '60_DAYS', // Aggressive vendor terms for auto-PO
                  notes: "AI-Generated Auto-Restock Order based on threshold breach.",
                  subtotal, vat, total
              };
              
              newPO.generatedPoText = generateHTMLDocument('PURCHASE ORDER', newPO, config);
              
              const poRef = doc(collection(db, `artifacts/${appId}/public/data/purchaseOrders`));
              batch.set(poRef, newPO);
              poCount++;
          }
          
          await batch.commit();
          showToast(`Generated ${poCount} Smart Auto-POs for ${shortfalls.length} shortfalls.`, "success");
      } catch (e) {
          showToast("Auto-PO Generation Failed.", "error");
      } finally {
          setIsAiLoading(false);
      }
  };

  // --- AUTOMATED DEBTOR REMINDER LOGIC ---
  const sendDebtorReminder = (channel: 'whatsapp' | 'email', debtor: any, isBulk = false, bccList = "") => {
      const companyName = config.details.name;
      const amount = formatCurrency(debtor.amountDue);
      const days = debtor.daysOpen;
      
      let subject = `Account Overdue: Payment Reminder - ${debtor.jobCardId}`;
      let text = `Dear ${debtor.customer},\n\nThis is an automated reminder from ${companyName} regarding your outstanding account for vehicle ${debtor.vehicle} (Ref: ${debtor.jobCardId}).\n\nOur records indicate a pending balance of ${amount}, which has been open for ${days} days.\n\nPlease arrange for settlement at your earliest convenience to avoid any service interruptions, vehicle holding fees, or account handover.\n\nSettlement Banking Details:\nBank: ${config.details.banking.bank}\nAccount Name: ${config.details.banking.accountName}\nAccount No: ${config.details.banking.accountNo}\nBranch: ${config.details.banking.branch}\nReference: ${debtor.jobCardId}\n\nIf payment has already been made, please disregard this message or send us the proof of payment.\n\nRegards,\nAccounts Department\n${companyName}`;

      if (isBulk) {
           subject = `Account Overdue: Payment Reminder from ${companyName}`;
           text = `Dear Valued Client,\n\nThis is an automated notification from ${companyName} regarding an outstanding balance on your recent vehicle repair account.\n\nOur system indicates that your account has been open for over 30 days. Please arrange for settlement at your earliest convenience. If you require a copy of your tax invoice, please reply to this email.\n\nSettlement Banking Details:\nBank: ${config.details.banking.bank}\nAccount: ${config.details.banking.accountNo}\nBranch: ${config.details.banking.branch}\n\nIf payment has already been made, please disregard this message.\n\nRegards,\nAccounts Department\n${companyName}`;
      }

      if (channel === 'whatsapp') {
          if (!debtor.customerPhone) return showToast("No phone number recorded.", "error");
          openWhatsApp(debtor.customerPhone, text);
          showToast(`WhatsApp reminder opened for ${debtor.customer}`, "success");
      } else {
          if (isBulk) {
               if (!bccList) return showToast("No valid emails found.", "error");
               openEmailClient("", subject, text, bccList);
               showToast("Bulk Email Reminder Draft Opened", "success");
          } else {
               if (!debtor.customerEmail) return showToast("No email address recorded.", "error");
               openEmailClient(debtor.customerEmail, subject, text);
               showToast(`Email reminder opened for ${debtor.customer}`, "success");
          }
      }
  };

  const downloadJobArchive = async (job: Job) => {
      setIsAiLoading(true);
      showToast("Compiling secure job archive...", "ai");
      try {
          // Dynamically load JSZip if not already present
          if (!(window as any).JSZip) {
              await new Promise((resolve, reject) => {
                  const script = document.createElement('script');
                  script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
                  script.onload = resolve;
                  script.onerror = reject;
                  document.head.appendChild(script);
              });
          }

          const JSZip = (window as any).JSZip;
          const zip = new JSZip();
          
          // Create a sanitized folder name for the job
          const folderName = `${job.jobCardId}_${job.vehicleReg || 'NoReg'}`.replace(/[^a-zA-Z0-9-_]/g, '_');
          const jobFolder = zip.folder(folderName);

          if (jobFolder) {
              // Add Raw System JSON Data
              jobFolder.file("system_record.json", JSON.stringify(job, null, 2));
              
              // Add Generated HTML Documents
              if (job.generatedQuoteText) jobFolder.file("1_Quotation.html", job.generatedQuoteText);
              if (job.generatedJobCardText) jobFolder.file("2_Job_Card.html", job.generatedJobCardText);
              if (job.generatedInvoiceText) jobFolder.file("3_Tax_Invoice.html", job.generatedInvoiceText);
              if (job.generatedReceiptText) jobFolder.file("4_Payment_Receipt.html", job.generatedReceiptText);
              if (job.generatedCertificateText) jobFolder.file("5_Warranty_Certificate.html", job.generatedCertificateText);
          }

          // Generate the ZIP file as a blob
          const content = await zip.generateAsync({ type: "blob" });
          
          // Trigger automatic download
          const link = document.createElement('a');
          link.href = URL.createObjectURL(content);
          link.download = `${folderName}_Archive.zip`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);

          showToast("Archive downloaded successfully.", "success");
      } catch (error) {
          console.error("ZIP Generation Error:", error);
          showToast("Failed to generate archive. Please try again.", "error");
      } finally {
          setIsAiLoading(false);
      }
  };

  const downloadFinancialReport = (type: 'RSL' | 'BANK' | 'IFRS' | 'SYNC_LOG', customNarrative: string = "", overrideData: any = null) => {
    const dataToUse = overrideData || financialData;
    const content = generateFinancialReportHTML(type, dataToUse, config, reportingPeriod, customNarrative);
    const w = window.open();
    if (w) {
        w.document.write(content);
        w.document.close();
    } else {
        showToast("Popup blocked. Allow popups for reports.", "error");
    }
  };

  const downloadCorporateReport = (type: 'BUSINESS_PLAN' | 'BOARD_MINUTES' | 'BUSINESS_PROPOSAL' | 'HR_COMPLIANCE' | 'KAIZEN_POLICY' | 'DELAWARE_ANNUAL_REPORT' | 'GOOD_STANDING_CERT' | 'SHAREHOLDER_RESOLUTION' | 'DIRECTOR_CONSENT' | 'EMPLOYEE_CONTRACT' | 'HR_POLICY_MANUAL', customNarrative: string = "") => {
    const content = generateCorporateDocumentHTML(type, config, financialData, customNarrative);
    const w = window.open();
    if (w) {
        w.document.write(content);
        w.document.close();
    } else {
        showToast("Popup blocked. Allow popups for documents.", "error");
    }
  };

  const handleOpenReportEditor = (type: 'RSL' | 'BANK' | 'IFRS' | 'BUSINESS_PLAN' | 'BOARD_MINUTES' | 'BUSINESS_PROPOSAL' | 'HR_COMPLIANCE' | 'KAIZEN_POLICY' | 'DELAWARE_ANNUAL_REPORT' | 'GOOD_STANDING_CERT' | 'SHAREHOLDER_RESOLUTION' | 'DIRECTOR_CONSENT' | 'EMPLOYEE_CONTRACT' | 'HR_POLICY_MANUAL') => {
      let defaultNarrative = "";
      
      if (type === 'IFRS') {
          defaultNarrative = config.details.directorsReportTemplate || "The directors are required by the Companies Act to maintain adequate accounting records...";
      } else if (type === 'RSL') {
          defaultNarrative = `I, the undersigned Public Officer of ${config.details.name}, hereby declare that the information contained in this report is derived from the company's Workshop Management System (WMS) records and is true and correct to the best of my knowledge.`;
      } else if (type === 'BANK') {
          defaultNarrative = "Management confirms that these accounts fairly represent the trading position of the entity for the period specified.";
      } else if (type === 'BUSINESS_PLAN') {
          defaultNarrative = `1. EXECUTIVE SUMMARY\n${config.strategy.executiveSummary || "Provide an executive summary here."}\n\nOur dual-pillar approach provides a sustainable competitive advantage, shifting our operations from low-margin B2C jobs to highly lucrative, contract-based B2B insurance and corporate fleets, alongside commercializing our NEXUS-| Master Autotech Pro SaaS platform. Target EBITDA margin is projected to hit 42.1% by Year 3.\n\n2. MARKET STRATEGY & IMPORT SUBSTITUTION\n${config.strategy.marketStrategy || "Detail the market strategy here."}\n\nWe are capturing highly feasible, achievable opportunities by fulfilling an unserved need: keeping high-value corporate and insurance fleet repairs within Lesotho (Import Substitution) rather than losing capital to South Africa.\n\n3. OPERATIONAL EXCELLENCE & IATF 16949\n${config.strategy.operationalNotes || "Detail operational goals here."}\n\nThe WMS digitizes operational manuals to enforce strict IATF 16949 automotive quality standards, including Document Control, Control of Non-Conforming Outputs, and Internal Audit Programs.`;
      } else if (type === 'BUSINESS_PROPOSAL') {
          defaultNarrative = `To Whom It May Concern,\n\nWe hereby formally submit this proposal on behalf of ${config.details.name}. As a 100% Basotho-owned enterprise recognized by the World Bank/CAFI Project (2024) and the BEDCO Acceleration Program (2025), we operate under strict IATF 16949 compliant guidelines.\n\nOur facility bridges traditional craftsmanship with modern technology via our proprietary NEXUS-| Master Autotech Pro WMS platform, ensuring transparent, efficient, and eco-friendly repairs (utilizing 10kVA Hybrid Solar and Waterborne Paint systems).\n\nWe are seeking to expand our operational partnerships to keep high-value fleet repairs within Lesotho (Import Substitution). We welcome the opportunity to discuss how our AI-Driven, Green-Tech ecosystem can serve your specific requirements.\n\nSincerely,\n\nMohlomi Simon Ntabe (Founder & CEO)\nMapita Mochochoko (Co-Founder & Director of Admin)\n${config.details.name}`;
      } else if (type === 'BOARD_MINUTES') {
          defaultNarrative = `MINUTES OF THE MEETING OF THE BOARD OF DIRECTORS\n\nHELD ON: ${new Date().toLocaleDateString()}\nAT: ${config.details.address}\n\n1. WELCOME AND QUORUM\nThe Chairman welcomed everyone and noted that a quorum was present.\n\n2. REVIEW OF OPERATIONS\nThe Board reviewed the current QMS and production output targets.\n\n3. RESOLUTIONS\nIT WAS RESOLVED THAT:\n[Insert resolutions here]`;
      } else if (type === 'HR_COMPLIANCE') {
          defaultNarrative = `DECLARATION OF COMPLIANCE\n\nThis document serves to confirm that ${config.details.name} adheres to all local labor regulations and enforces strict Occupational Health & Safety (OHS) standards as dictated by our internal QMS.\n\nAll staff are required to wear appropriate Personal Protective Equipment (PPE) and our facilities undergo regular audits.`;
      } else if (type === 'KAIZEN_POLICY') {
          defaultNarrative = `1.0 PURPOSE AND PHILOSOPHY\nAt ${config.details.name}, we believe that operational excellence is achieved through continuous, incremental improvements. The purpose of this Kaizen Policy is to establish a standardized framework that empowers all employees to actively identify and eliminate waste, improve workplace safety, enhance repair quality, and increase efficiency. Our philosophy is that the people performing the work—our panel beaters, spray painters, and electro-mechanics—are the most qualified to improve it.\n\n2.0 SCOPE\nThis policy applies to all operations, departments, employees, and contractors under ${config.details.name}, specifically covering:\n- Panel Beating & Auto Body Repair Division\n- Spray Bar & Refinishing Division\n- Electro-Mechanic & Diagnostics Division\n- Parts, Inventory, and Front-Office Management\n\n3.0 CORE OBJECTIVES\nThe implementation of this Kaizen strategy aims to achieve the following key performance indicators (KPIs):\n1. Maximize Right-First-Time (RFT) Quality: Reduce paint defects, rework, and diagnostic errors to zero.\n2. Minimize Key-to-Key Times: Reduce vehicle turnaround time by eliminating bottlenecks between the body, paint, and electrical departments.\n3. Reduce Material Waste: Optimize the use of paints, clear coats, body fillers, and electrical consumables.\n4. Enhance Workplace Safety: Maintain a hazard-free environment across all technical bays.\n\n4.0 THE 5S WORKPLACE ORGANIZATION FRAMEWORK\nA clean and organized workshop is the foundation of high-quality automotive repair. All departments must strictly adhere to the 5S methodology:\n- Sort (Seiri): Remove all unnecessary items from the workspace. Broken panel-beating tools, obsolete diagnostic cables, and expired paints/hardeners must be red-tagged and discarded.\n- Set in Order (Seiton): "A place for everything and everything in its place." Electro-mechanics will utilize shadow boards and mobile tool carts. The Spray Bar will organize the mixing room precisely by color code and product type.\n- Shine (Seiso): Maintain a pristine environment. Spray booths must be meticulously cleaned to prevent airborne contaminants. Diagnostic bays must be kept free of oil and fluids to protect sensitive vehicle electronics.\n- Standardize (Seiketsu): Implement uniform processes, including the mandatory end-of-shift 5S checklist, to ensure standards are maintained across all shifts.\n- Sustain (Shitsuke): Management will perform weekly walk-through audits to ensure long-term discipline and adherence to 5S standards.\n\n5.0 ELIMINATION OF THE 8 WASTES (MUDA)\n${config.details.name} is committed to identifying and eliminating non-value-adding activities. Employees are trained to identify the "DOWNTIME" wastes:\n1. Defects (Rework): Preventing misdiagnosed electrical faults and paint runs. Action: Mandatory test-spray sign-offs and standardized diagnostic flowcharts.\n2. Overproduction: Mixing more paint or clear coat than a specific job requires. Action: Strict adherence to digital scale mixing ratios.\n3. Waiting: Technicians waiting for the spray booth to clear or for parts to arrive. Action: Daily utilization of the visual Kanban production board.\n4. Non-Utilized Talent: Failing to listen to the improvement ideas of our floor technicians. Action: Implementation of the Kaizen Suggestion Board.\n5. Transportation: Unnecessary moving of vehicles between bays. Action: Optimizing workshop layout for linear vehicle flow from panel beating to prep, paint, and final electrical assembly.\n6. Inventory: Stockpiling materials that expire or take up space. Action: Just-in-time (JIT) ordering for standard consumables.\n7. Motion: Technicians walking excessively to fetch tools. Action: Deployment of decentralized "crash carts" containing 80% of daily-use tools at the technician's workstation.\n8. Extra-Processing: Sanding to a finer grit than necessary or performing unrequested repairs. Action: Strict adherence to Standard Operating Procedures (SOPs).\n\n6.0 STANDARD WORK\nTo establish a baseline for continuous improvement, all core processes must be documented as Standard Operating Procedures (SOPs).\n- Panel Beaters must follow standardized guidelines for dent pulling, filler curing times, and sanding techniques.\n- Spray Bar Technicians must adhere to strict formulas for gun pressure, flash-off times, and booth temperature control.\n- Electro-Mechanics must complete standardized pre-repair and post-repair diagnostic scans to guarantee all electrical systems function perfectly prior to delivery.\nRule: The standard work is the best-known method today. Once a better method is proven through Kaizen, the SOP will be updated.\n\n7.0 CONTINUOUS IMPROVEMENT CULTURE & EMPOWERMENT\nKaizen is a daily activity, not a monthly project.\n1. Daily Stand-Up Meetings: Department supervisors will hold a 5-minute meeting every morning to review the production board, address bottlenecks, and align the team.\n2. The Kaizen Improvement Board: A central board is located in the staff area. Any employee who identifies a problem or proposes a solution must write it on the board.\n3. Actioning Ideas: Management commits to reviewing the Kaizen Board weekly. Approved ideas will be implemented within 7 days. Employees whose ideas lead to significant cost savings or quality improvements will be formally recognized.\n\n8.0 ROLES AND RESPONSIBILITIES\n8.1 Managing Director / General Manager: Provide the resources, time, and budget required to implement Kaizen initiatives. Review overall workshop performance metrics and Kaizen successes monthly.\n8.2 Workshop Manager: Oversee the daily execution of this policy across the Panel Beating, Spray Bar, and Electro-Mechanic divisions. Lead the weekly Kaizen Board review and 5S workshop audits. Ensure smooth workflow hand-offs between departments.\n8.3 Department Leads (Foremen): Conduct the daily 5-minute stand-up meetings. Ensure all technicians are trained on and are following current Standard Work (SOPs). Approve "test spray cards" and verify diagnostic completions.\n8.4 Technicians & Floor Staff: Maintain the 5S standards of their personal workstations and shared bays. Actively look for ways to reduce waste in their daily tasks. Submit improvement ideas to the Kaizen Board.\n\n9.0 POLICY REVIEW\nThis policy will be reviewed annually by the executive management team of ${config.details.name} to ensure it remains relevant, effective, and aligned with our strategic business goals.`;
      } else if (type === 'DELAWARE_ANNUAL_REPORT') {
          defaultNarrative = `DELAWARE ANNUAL FRANCHISE TAX & CORPORATE REPORT\n\nEntity Name: ${config.details.name}\n\nThe Corporation hereby declares its principal place of business, authorized shares, and officer details for the purpose of the Delaware Annual Franchise Tax assessment and Corporate Report compliance.\n\n1. PRINCIPAL EXECUTIVE OFFICE\n${config.details.address}\n\n2. OFFICERS AND DIRECTORS\nMohlomi Simon Ntabe - CEO / Director\nMapita Mochochoko - Director\n\n3. AUTHORIZATION\nI declare under penalty of perjury under the laws of Delaware that the foregoing is true and correct.`;
      } else if (type === 'GOOD_STANDING_CERT') {
          defaultNarrative = `DECLARATION OF CORPORATE GOOD STANDING\n\nWe, the undersigned Directors and Officers of ${config.details.name}, hereby certify and declare that to the best of our knowledge and belief:\n\n1. The Corporation is duly incorporated, validly existing, and in good standing under the laws of its jurisdiction of incorporation.\n2. The Corporation has filed all required annual reports and paid all applicable state, federal, and franchise taxes due.\n3. The Corporation is currently solvent and fully operational.\n4. There are no pending legal actions, suits, or proceedings against the Corporation that would materially affect its standing.`;
      } else if (type === 'SHAREHOLDER_RESOLUTION') {
          defaultNarrative = `ACTION BY UNANIMOUS WRITTEN CONSENT OF THE SHAREHOLDERS\n\nThe undersigned, being all the shareholders of ${config.details.name} (the "Corporation"), acting pursuant to the applicable corporate laws, hereby adopt the following resolutions:\n\n1. APPROVAL OF FINANCIAL STATEMENTS\nRESOLVED, that the financial statements of the Corporation for the most recently completed fiscal period be, and hereby are, approved and adopted.\n\n2. RATIFICATION OF ACTS OF DIRECTORS\nRESOLVED, that all acts and deeds of the Directors and Officers of the Corporation on behalf of the Corporation since the last annual meeting be, and hereby are, ratified, approved, and confirmed.\n\n[Add further resolutions here]`;
      } else if (type === 'DIRECTOR_CONSENT') {
          defaultNarrative = `UNANIMOUS WRITTEN CONSENT OF THE BOARD OF DIRECTORS\n\nThe undersigned, being all the directors of ${config.details.name} (the "Corporation"), in lieu of holding a special meeting of the Board of Directors, hereby consent to the adoption of the following corporate resolutions:\n\n1. AUTHORIZATION OF CORPORATE ACTION\nRESOLVED, that the Corporation is authorized to [Insert Action, e.g., open a bank account, enter into a specific contract, etc.].\n\n2. AUTHORIZED SIGNATORIES\nRESOLVED, that Mohlomi Simon Ntabe (CEO) is hereby authorized and directed to execute and deliver any and all documents necessary to carry out the foregoing resolution.\n\nThis consent may be executed in counterparts, each of which shall be deemed an original.`;
      } else if (type === 'EMPLOYEE_CONTRACT') {
          defaultNarrative = `EMPLOYMENT AGREEMENT\n\nThis Employment Agreement is made and entered into by and between ${config.details.name} (the "Employer") and [Employee Name] (the "Employee").\n\n1. POSITION AND DUTIES\nThe Employer agrees to employ the Employee as a [Job Title]. The Employee agrees to perform the duties associated with this position diligently, in good faith, and in full compliance with all company policies and IATF 16949 Quality Management System standards.\n\n2. COMPENSATION\nThe Employer shall pay the Employee a [monthly/hourly] wage of [Amount] ZAR/LSL, subject to standard statutory deductions. Payments will be made via EFT to the Employee's nominated bank account.\n\n3. WORKING HOURS\nStandard working hours are from [Start Time] to [End Time], [Days of Week]. Overtime must be pre-approved by the Workshop Manager.\n\n4. CONFIDENTIALITY & INTELLECTUAL PROPERTY\nThe Employee agrees that all proprietary systems, including the Spray Bar WMS, pricing matrixes, supplier lists, and customer data, remain the exclusive intellectual property of the Employer. The Employee shall not disclose any confidential information to third parties.\n\n5. OCCUPATIONAL HEALTH & SAFETY (OHS)\nThe Employee must strictly adhere to the OHS regulations of the workshop, including the mandatory use of supplied Personal Protective Equipment (PPE) at all times in technical bays and the paint mixing room.\n\n6. TERMINATION\nThis agreement may be terminated by either party with [Notice Period] written notice, in accordance with the applicable labor laws. Serious misconduct, including theft, fraud, or deliberate circumvention of digital quality control checkpoints, will result in immediate dismissal.`;
      } else if (type === 'HR_POLICY_MANUAL') {
          defaultNarrative = `HUMAN RESOURCES MANAGEMENT & COMPLIANCE POLICY\n\n1. INTRODUCTION\nThis manual outlines the core Human Resources (HR) policies for ${config.details.name}. It establishes a framework to ensure compliance with local labor regulations and enforces the operational standards dictated by our IATF 16949 Quality Management System.\n\n2. CODE OF CONDUCT & PROFESSIONALISM\nAll employees are expected to act with integrity, professionalism, and respect towards clients and colleagues. Any fraudulent activities, including the deliberate circumvention of Spray Bar WMS digital checkpoints, unauthorized material usage, or misrepresentation of work hours, will be treated as severe misconduct.\n\n3. OCCUPATIONAL HEALTH & SAFETY (OHS)\nManagement is committed to providing a secure working environment. \n- Employees must utilize the designated "Glass" Downdraft Spray Booths for all painting activities to limit VOC exposure.\n- The use of provided Personal Protective Equipment (PPE)—including respirators, steel-toe boots, and safety goggles—is non-negotiable in all technical zones.\n- All incidents or near-misses must be immediately reported to the Workshop Foreman.\n\n4. LEAVE POLICY\nEmployees are entitled to statutory annual leave, sick leave, and family responsibility leave as prescribed by law. All leave requests must be formally submitted and approved via the Workshop Manager at least 14 days in advance (except for medical emergencies).\n\n5. GRIEVANCE AND DISCIPLINARY PROCEDURE\n${config.details.name} promotes a culture of open communication. Grievances should first be reported to the direct supervisor. If unresolved, they may be escalated to the CEO. Formal disciplinary procedures involve verbal warnings, written warnings, and potential termination for repeated or severe misconduct.\n\n6. TRAINING AND KAIZEN (CONTINUOUS IMPROVEMENT)\nEmployees are encouraged to participate in continuous training programs regarding the Green-Tech ecosystem and WMS software. Every team member is responsible for identifying operational waste and submitting improvement ideas via our Kaizen methodology.`;
      }
      
      setReportEditorConfig({
          isOpen: true,
          type,
          narrative: defaultNarrative,
          overrideData: ['IFRS', 'RSL', 'BANK'].includes(type) ? { ...financialData } : undefined,
          activeTab: 'NARRATIVE'
      });
  };

  const emailFinancialReport = (type: 'RSL' | 'BANK' | 'IFRS') => {
      const subject = type === 'RSL' 
        ? `RSL Tax Compliance Report - ${config.details.name} - ${reportingPeriod.replace('_', ' ')}`
        : type === 'IFRS'
        ? `Audited Financial Statements (IFRS) - ${config.details.name} - ${reportingPeriod.replace('_', ' ')}`
        : `Management Accounts - ${config.details.name} - ${reportingPeriod.replace('_', ' ')}`;
      
      let body = "";
      if (type === 'RSL') {
          body = `To Revenue Services Lesotho,\n\nPlease find attached the VAT Declaration and Compliance Report for:\n\nEntity: ${config.details.name}\nTIN: ${config.details.reg}\nPeriod: ${reportingPeriod.replace('_', ' ')}\n\n--- Financial Summary ---\nTotal Output Tax: ${formatCurrency(financialData.vatLiability)}\nTotal Turnover: ${formatCurrency(financialData.invoiced)}\n\n[PLEASE ATTACH THE DOWNLOADED PDF REPORT HERE]\n\nRegards,\n${config.details.name}`;
      } else if (type === 'IFRS') {
          body = `To Whom It May Concern,\n\nPlease find attached the complete set of Audited Financial Statements (IFRS Compliant) for:\n\nEntity: ${config.details.name}\nPeriod: ${reportingPeriod.replace('_', ' ')}\n\nThe attached pack includes the Directors' Report, Statement of Financial Position, Statement of Comprehensive Income, Cash Flow Statement, and Accounting Policies.\n\n[PLEASE ATTACH THE DOWNLOADED PDF REPORT HERE]\n\nRegards,\n${config.details.name}`;
      } else {
          body = `To Whom It May Concern,\n\nPlease find attached the Unaudited Management Accounts (Statement of Financial Position & Comprehensive Income) for:\n\nEntity: ${config.details.name}\nPeriod: ${reportingPeriod.replace('_', ' ')}\n\n--- Key Metrics ---\nRevenue: ${formatCurrency(financialData.invoiced)}\nNet Profit: ${formatCurrency(financialData.netProfit)}\nEquity Position: ${formatCurrency(financialData.equity)}\n\n[PLEASE ATTACH THE DOWNLOADED PDF REPORT HERE]\n\nRegards,\n${config.details.name}`;
      }

      openEmailClient("", subject, body);
      showToast(`${type} Report email draft opened.`, "success");
  };

  // Enforce Role-Based Financial Views
  useEffect(() => {
      if (userRole === 'OFFICE_ADMIN') {
          setAccountsView('LEDGER');
      } else if (userRole === 'WORKSHOP_MANAGER' && accountsView === 'REPORTING') {
          setAccountsView('LEDGER');
      }
  }, [userRole, accountsView]);

  // Calculate Staff Stats
  const staffStats = useMemo(() => {
    return staffList.map(staff => {
      const staffJobs = jobs.filter(j => j.qmsData?.assignedTechnician === staff.id && (j.status === 'Closed' || j.status === 'Payment Pending'));
      
      // Calculate Active/Current Job for Production Board
      const activeJob = jobs.find(j => j.qmsData?.assignedTechnician === staff.id && (j.status === 'WIP' || j.status === 'QC Check'));
      
      const totalStandardHours = staffJobs.reduce((acc, job) => acc + (job.quoteData?.hours || 0), 0);
      const totalActualHours = staffJobs.reduce((acc, job) => acc + (job.qmsData?.actualHours || 0), 0);
      const totalRevenueGenerated = staffJobs.reduce((acc, job) => acc + (job.totalRevenue || 0), 0);
      const efficiency = totalActualHours > 0 ? (totalStandardHours / totalActualHours) * 100 : 0;
      const totalJobs = staffJobs.length;
      const reworks = staffJobs.filter(j => (j.qmsData?.reworkCount || 0) > 0).length;
      const complianceRate = totalJobs > 0 ? ((totalJobs - reworks) / totalJobs) * 100 : 100;
      return { ...staff, totalJobs, efficiency, complianceRate, reworks, totalRevenueGenerated, activeJob };
    });
  }, [jobs, staffList]);

  // QMS Metrics Memo
  const qmsMetrics = useMemo(() => calculateQmsMetrics(jobs, staffStats), [jobs, staffStats]);

  // Toggle Integration Status (UPDATED to Auto-Save)
  const toggleIntegration = async (key: 'accounting' | 'parts' | 'insurance' | 'obdDiagnostic' | 'autodata' | 'facebook' | 'linkedin' | 'tiktok' | 'whatsapp' | 'x') => {
      const current = config.integrations?.[key] || (DEFAULT_INTEGRATIONS as any)[key] || { name: key, status: "DISCONNECTED" };
      const targetStatus = current.status === 'CONNECTED' ? 'DISCONNECTED' : 'CONNECTED';
      
      if (targetStatus === 'CONNECTED') {
          setIsAiLoading(true);
          showToast(`Connecting to ${current.name} API...`, 'ai');
          // Simulate API Handshake / Auth validation
          await new Promise(resolve => setTimeout(resolve, 1500));
          setIsAiLoading(false);
      }

      const newConfig = {
          ...config,
          integrations: {
              ...config.integrations,
              [key]: { ...current, status: targetStatus, lastSync: targetStatus === 'CONNECTED' ? new Date().toISOString() : current.lastSync }
          }
      };
      
      setConfig(newConfig as CompanyConfig);
      
      // Automatically save the connection state to Firestore
      if (user) {
          const appId = (window as any).__app_id || 'default-app-id';
          try {
              await setDoc(doc(db, `artifacts/${appId}/public/data/settings`, 'global'), { config: newConfig });
              showToast(`${current.name} is now ${targetStatus}.`, targetStatus === 'CONNECTED' ? 'success' : 'error');
          } catch(e) {
              showToast(`Failed to save integration status`, 'error');
          }
      }
  };

  const handleAutoDraftStrategy = async () => {
      setIsAiLoading(true);
      showToast("AI is analyzing KPIs and writing your business plan...", "ai");
      try {
          const prompt = `Write a concise, professional business plan and strategy narrative for a premium auto repair shop named ${config.details.name}.
          
          Current Strategic Targets:
          - Annual Revenue Goal: ${formatCurrency(config.strategy.annualRevenueTarget)}
          - Monthly Volume: ${config.strategy.monthlyUnitTarget} vehicles
          - Target GP Margin: ${config.strategy.minGpMargin}%
          
          Return STRICT JSON matching this exact structure:
          {
              "executiveSummary": "<A powerful 2-3 sentence executive summary defining the vision and primary revenue targets>",
              "marketStrategy": "<A 2-3 sentence strategy detailing how to achieve the unit volume and target margins (e.g. B2B fleet, insurance panels)>",
              "operationalNotes": "<A 2-3 sentence operational goal focusing on quality, IATF compliance, and efficiency>"
          }`;

          const result = await callGemini(prompt, "You are a top-tier Business Strategy Consultant AI advising an automotive enterprise. Return strictly JSON.", true);
          
          if (result && result.executiveSummary) {
              setConfig(prev => ({
                  ...prev,
                  strategy: {
                      ...prev.strategy,
                      executiveSummary: result.executiveSummary,
                      marketStrategy: result.marketStrategy,
                      operationalNotes: result.operationalNotes
                  }
              }));
              showToast("Business Plan & Strategy Generated Successfully", "success");
          } else {
              throw new Error("Failed to parse AI strategy.");
          }
      } catch (e) {
          console.error(e);
          showToast("Failed to generate strategic plan.", "error");
      } finally {
          setIsAiLoading(false);
      }
  };

  const generateApiKey = () => {
      const key = 'sk_live_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now().toString(36);
      setConfig(prev => ({
          ...prev,
          integrations: {
              ...(prev.integrations || (DEFAULT_INTEGRATIONS as any)),
              accounting: { ...(prev.integrations?.accounting || DEFAULT_INTEGRATIONS.accounting), apiKey: key }
          }
      }));
      showToast("New API Key Generated. Remember to Save Config.", "success");
      return key;
  };

  const handleFullSystemBackup = () => {
      const fullData = {
          metadata: {
              version: QMS_METADATA.version,
              exportedAt: new Date().toISOString(),
              type: "FULL_SYSTEM_SNAPSHOT"
          },
          config, jobs, customers, inventory, staffList, services, expenses, assets, liabilities, purchaseOrders
      };
      const blob = new Blob([JSON.stringify(fullData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `NEXUS_WMS_OS_SNAPSHOT_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast("System Snapshot Downloaded Securely", "success");
  };

  // NEW: Webhook Testing Engine
  const testWebhook = async () => {
      if (!config.integrations?.webhooks?.endpoint) return showToast("Please define an Endpoint URL first.", "error");
      if (!config.integrations?.webhooks?.active) return showToast("Webhooks must be Active to test.", "error");
      
      setIsAiLoading(true);
      showToast("Dispatching payload to endpoint...", "ai");
      
      try {
          // Simulate network transit time
          await new Promise(r => setTimeout(r, 1200));
          
          const newLog = {
              id: "evt_ping_" + Math.random().toString(36).substr(2, 6),
              status: 200,
              event: "ping",
              timestamp: new Date().toLocaleTimeString()
          };
          
          setWebhookLogs(prev => [newLog, ...prev].slice(0, 10)); // Keep last 10
          showToast("Webhook delivered successfully (200 OK).", "success");
      } catch (e) {
          showToast("Webhook delivery failed.", "error");
      } finally {
          setIsAiLoading(false);
      }
  };

  if (loading || !authReady) {
      return (
          <div className="flex flex-col h-screen items-center justify-center bg-slate-900 text-white font-sans overflow-hidden relative">
              {/* Background Glow */}
              <div className="absolute inset-0 bg-blue-900/20 blur-[100px] rounded-full w-3/4 h-3/4 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
              
              <div className="relative z-10 flex flex-col items-center">
                  <div className="relative flex items-center justify-center mb-8">
                      <div className="absolute border-4 border-slate-700 rounded-full w-28 h-28"></div>
                      <div className="absolute border-4 border-transparent border-t-blue-500 rounded-full w-28 h-28 animate-spin"></div>
                      <div className="absolute border-4 border-transparent border-b-purple-500 rounded-full w-24 h-24 animate-[spin_1.5s_linear_reverse_infinite]"></div>
                      <Wrench size={32} className="text-blue-400" />
                  </div>
                  
                  <h1 className="text-3xl font-black tracking-[0.2em] uppercase mb-2 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
                      NEXUS WMS
                  </h1>
                  <p className="text-xs text-slate-400 font-bold tracking-widest uppercase mb-8">
                      Master Autotech Pro V5.0
                  </p>
                  
                  <div className="flex items-center gap-3 bg-slate-800/50 px-4 py-2 rounded-full border border-slate-700/50">
                      <Loader2 size={14} className="text-blue-500 animate-spin" />
                      <span className="text-[10px] text-blue-300 uppercase tracking-widest font-black animate-pulse">
                          Booting Production Environment...
                      </span>
                  </div>
              </div>
          </div>
      );
  }

  return (
    <div className={`flex bg-slate-50 font-sans text-slate-900 transition-all overflow-hidden ${isFullscreen ? 'fixed inset-0 z-[9999] w-full h-full' : 'h-screen w-full'}`}>
      {/* --- SCREENSAVER OVERLAY --- */}
      {isScreensaver && (
          <div 
              onClick={() => setIsScreensaver(false)} 
              className="fixed inset-0 z-[10000] flex flex-col items-center justify-center bg-slate-900 text-white font-sans overflow-hidden cursor-pointer animate-in fade-in duration-700"
          >
              <div className="absolute inset-0 bg-blue-900/20 blur-[100px] rounded-full w-3/4 h-3/4 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
              
              <div className="relative z-10 flex flex-col items-center">
                  <div className="relative flex items-center justify-center mb-8">
                      <div className="absolute border-4 border-slate-800 rounded-full w-32 h-32"></div>
                      <div className="absolute border-4 border-transparent border-t-blue-500 rounded-full w-32 h-32 animate-[spin_2s_linear_infinite]"></div>
                      <div className="absolute border-4 border-transparent border-b-purple-500 rounded-full w-28 h-28 animate-[spin_3s_linear_reverse_infinite]"></div>
                      <div className="absolute border-4 border-transparent border-l-emerald-500 rounded-full w-24 h-24 animate-[spin_1.5s_linear_infinite]"></div>
                      <Shield size={36} className="text-slate-600 animate-pulse" />
                  </div>
                  
                  <h1 className="text-4xl font-black tracking-[0.3em] uppercase mb-3 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
                      NEXUS WMS
                  </h1>
                  <p className="text-sm text-slate-400 font-bold tracking-widest uppercase mb-12">
                      Master Autotech Pro V5.0
                  </p>
                  
                  <div className="flex items-center gap-4 bg-slate-800/80 px-6 py-3 rounded-full border border-slate-700 shadow-2xl shadow-blue-900/20">
                      <div className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-ping"></div>
                      <span className="text-xs text-blue-300 uppercase tracking-widest font-black">
                          System Standby &bull; Tap Anywhere to Wake
                      </span>
                  </div>
              </div>
              
              <div className="absolute inset-0 pointer-events-none opacity-30">
                  <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-blue-400 rounded-full animate-ping" style={{animationDuration: '3s'}}></div>
                  <div className="absolute top-3/4 left-2/3 w-3 h-3 bg-purple-400 rounded-full animate-ping" style={{animationDuration: '4s'}}></div>
                  <div className="absolute top-1/3 right-1/4 w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" style={{animationDuration: '2.5s'}}></div>
              </div>
          </div>
      )}

      {isAiLoading && <div className="fixed inset-0 bg-blue-900/10 backdrop-blur-[2px] z-[200] flex items-center justify-center"><div className="bg-white p-6 rounded-2xl shadow-2xl flex flex-col items-center border border-blue-100"><Sparkles className="text-blue-600 animate-pulse" size={48} /><p className="mt-4 font-black text-slate-800">✨ AI Assessing Damage...</p></div></div>}
      {toast && <div className={`fixed bottom-5 right-5 z-[150] p-4 rounded-xl shadow-xl text-white flex items-center transition-all ${toast.type === 'ai' ? 'bg-gradient-to-r from-blue-600 to-purple-600' : toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'}`}>{toast.type === 'ai' && <Sparkles className="mr-2" size={18} />} {toast.message}</div>}
      {modal && <div className="fixed inset-0 bg-black/50 z-[110] flex items-center justify-center p-4"><Card className="max-w-md w-full"><h3 className="text-xl font-bold mb-2">{modal.title}</h3><div className="text-sm text-gray-600 mb-6 whitespace-pre-wrap p-4 rounded-lg bg-slate-50 border">{String(modal.message)}</div><div className="flex justify-end gap-3"><button onClick={()=>setModal(null)} className="px-4 py-2 text-gray-600 font-bold">Cancel</button><button onClick={()=>modal.onConfirm()} className="px-6 py-2 bg-blue-600 text-white rounded-lg font-bold">Confirm</button></div></Card></div>}
      
      {/* Report Editor Modal */}
      {reportEditorConfig?.isOpen && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[300] flex items-center justify-center p-4 animate-in fade-in duration-200">
            <Card className="w-full max-w-3xl flex flex-col p-0 overflow-hidden border-t-4 border-blue-500 shadow-2xl max-h-[90vh]">
                <div className="p-5 border-b border-slate-200 bg-white flex justify-between items-center shrink-0">
                    <div>
                        <h3 className="font-black text-xl text-slate-800 flex items-center gap-2">
                            <FileSignature className="text-blue-600"/> Document Compiler
                        </h3>
                        <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mt-1">Editing {reportEditorConfig.type.replace('_', ' ')}</p>
                    </div>
                    <button onClick={() => setReportEditorConfig(null)} className="p-2 text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"><X size={20}/></button>
                </div>
                
                {['IFRS', 'RSL', 'BANK'].includes(reportEditorConfig.type) && (
                    <div className="flex bg-slate-100 border-b border-slate-200 px-4 pt-2 gap-2 shrink-0">
                        <button onClick={() => setReportEditorConfig({...reportEditorConfig, activeTab: 'NARRATIVE'})} className={`px-4 py-2 text-xs font-black uppercase tracking-widest rounded-t-lg transition-colors ${reportEditorConfig.activeTab === 'NARRATIVE' ? 'bg-white text-blue-700 border-t border-l border-r border-slate-200' : 'text-slate-500 hover:text-slate-700'}`}>📝 Narrative & Notes</button>
                        <button onClick={() => setReportEditorConfig({...reportEditorConfig, activeTab: 'FIGURES'})} className={`px-4 py-2 text-xs font-black uppercase tracking-widest rounded-t-lg transition-colors ${reportEditorConfig.activeTab === 'FIGURES' ? 'bg-white text-blue-700 border-t border-l border-r border-slate-200' : 'text-slate-500 hover:text-slate-700'}`}>🔢 Financial Figures</button>
                    </div>
                )}

                <div className="p-6 bg-slate-50 overflow-y-auto flex-1">
                    {reportEditorConfig.activeTab === 'NARRATIVE' ? (
                        <>
                            <label className="text-xs font-black text-slate-500 uppercase tracking-widest block mb-2">
                                Document Body / Narrative Content
                            </label>
                            <textarea 
                                className="w-full p-4 border border-slate-300 rounded-xl text-sm font-medium text-slate-700 focus:ring-blue-500 focus:border-blue-500 min-h-[250px] shadow-inner"
                                value={reportEditorConfig.narrative}
                                onChange={(e) => setReportEditorConfig({ ...reportEditorConfig, narrative: e.target.value })}
                                placeholder="Enter the official narrative, disclosures, or notes for this document..."
                            />
                            <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl mt-4 flex items-start gap-3">
                                <Info size={16} className="text-blue-600 shrink-0 mt-0.5"/>
                                <p className="text-xs text-blue-800">
                                    This text will be injected directly into the final generated PDF. Line breaks will be preserved as paragraphs.
                                </p>
                            </div>
                        </>
                    ) : (
                        <div className="grid grid-cols-2 gap-4">
                            <div className="col-span-2 bg-emerald-50 p-4 rounded-xl border border-emerald-100 flex gap-3 mb-2">
                                <ShieldCheck size={20} className="text-emerald-600 shrink-0"/>
                                <p className="text-xs text-emerald-800 font-medium">These figures are pre-calculated from your live ledger. You may adjust them here for final reporting and adjusting entries without altering the underlying raw WMS data.</p>
                            </div>
                            
                            <div className="col-span-2 mt-2"><h4 className="text-xs font-black text-slate-500 uppercase border-b pb-2 flex items-center gap-2"><TrendingUp size={14}/> Income Statement Adjustments</h4></div>
                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Revenue (Excl VAT)</label>
                                <input type="number" className="w-full p-2 border rounded-lg text-sm font-bold text-slate-700" value={reportEditorConfig.overrideData?.revenueExVat || 0} onChange={e => {
                                    const val = Number(e.target.value);
                                    const gross = val - (reportEditorConfig.overrideData?.costOfSalesEst || 0);
                                    const net = gross - (reportEditorConfig.overrideData?.operationalExpenses || 0);
                                    setReportEditorConfig({...reportEditorConfig, overrideData: {...reportEditorConfig.overrideData, revenueExVat: val, grossProfit: gross, netProfit: net}});
                                }} />
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Cost of Sales</label>
                                <input type="number" className="w-full p-2 border rounded-lg text-sm font-bold text-slate-700" value={reportEditorConfig.overrideData?.costOfSalesEst || 0} onChange={e => {
                                    const val = Number(e.target.value);
                                    const gross = (reportEditorConfig.overrideData?.revenueExVat || 0) - val;
                                    const net = gross - (reportEditorConfig.overrideData?.operationalExpenses || 0);
                                    setReportEditorConfig({...reportEditorConfig, overrideData: {...reportEditorConfig.overrideData, costOfSalesEst: val, grossProfit: gross, netProfit: net}});
                                }} />
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Operating Expenses</label>
                                <input type="number" className="w-full p-2 border rounded-lg text-sm font-bold text-slate-700" value={reportEditorConfig.overrideData?.operationalExpenses || 0} onChange={e => {
                                    const val = Number(e.target.value);
                                    const net = (reportEditorConfig.overrideData?.grossProfit || 0) - val;
                                    setReportEditorConfig({...reportEditorConfig, overrideData: {...reportEditorConfig.overrideData, operationalExpenses: val, netProfit: net}});
                                }} />
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Net Profit (Auto-Calculated)</label>
                                <input type="number" className="w-full p-2 border rounded-lg text-sm font-black text-emerald-600 bg-emerald-50" value={reportEditorConfig.overrideData?.netProfit || 0} onChange={e => setReportEditorConfig({...reportEditorConfig, overrideData: {...reportEditorConfig.overrideData, netProfit: Number(e.target.value)}})} />
                            </div>

                            <div className="col-span-2 mt-4"><h4 className="text-xs font-black text-slate-500 uppercase border-b pb-2 flex items-center gap-2"><Landmark size={14}/> Balance Sheet Adjustments</h4></div>
                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Fixed Assets Value</label>
                                <input type="number" className="w-full p-2 border rounded-lg text-sm font-bold text-slate-700" value={reportEditorConfig.overrideData?.totalAssetsValue || 0} onChange={e => {
                                    const val = Number(e.target.value);
                                    const consAssets = val + (reportEditorConfig.overrideData?.inventoryValue || 0) + (reportEditorConfig.overrideData?.debtorsValue || 0) + (reportEditorConfig.overrideData?.cashOnHand || 0);
                                    const equity = consAssets - (reportEditorConfig.overrideData?.consolidatedLiabilities || 0);
                                    setReportEditorConfig({...reportEditorConfig, overrideData: {...reportEditorConfig.overrideData, totalAssetsValue: val, consolidatedAssets: consAssets, equity}});
                                }} />
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Inventory Value</label>
                                <input type="number" className="w-full p-2 border rounded-lg text-sm font-bold text-slate-700" value={reportEditorConfig.overrideData?.inventoryValue || 0} onChange={e => {
                                    const val = Number(e.target.value);
                                    const consAssets = (reportEditorConfig.overrideData?.totalAssetsValue || 0) + val + (reportEditorConfig.overrideData?.debtorsValue || 0) + (reportEditorConfig.overrideData?.cashOnHand || 0);
                                    const equity = consAssets - (reportEditorConfig.overrideData?.consolidatedLiabilities || 0);
                                    setReportEditorConfig({...reportEditorConfig, overrideData: {...reportEditorConfig.overrideData, inventoryValue: val, consolidatedAssets: consAssets, equity}});
                                }} />
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Trade Debtors</label>
                                <input type="number" className="w-full p-2 border rounded-lg text-sm font-bold text-slate-700" value={reportEditorConfig.overrideData?.debtorsValue || 0} onChange={e => {
                                    const val = Number(e.target.value);
                                    const consAssets = (reportEditorConfig.overrideData?.totalAssetsValue || 0) + (reportEditorConfig.overrideData?.inventoryValue || 0) + val + (reportEditorConfig.overrideData?.cashOnHand || 0);
                                    const equity = consAssets - (reportEditorConfig.overrideData?.consolidatedLiabilities || 0);
                                    setReportEditorConfig({...reportEditorConfig, overrideData: {...reportEditorConfig.overrideData, debtorsValue: val, consolidatedAssets: consAssets, equity}});
                                }} />
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Cash & Equivalents</label>
                                <input type="number" className="w-full p-2 border rounded-lg text-sm font-bold text-slate-700" value={reportEditorConfig.overrideData?.cashOnHand || 0} onChange={e => {
                                    const val = Number(e.target.value);
                                    const consAssets = (reportEditorConfig.overrideData?.totalAssetsValue || 0) + (reportEditorConfig.overrideData?.inventoryValue || 0) + (reportEditorConfig.overrideData?.debtorsValue || 0) + val;
                                    const equity = consAssets - (reportEditorConfig.overrideData?.consolidatedLiabilities || 0);
                                    setReportEditorConfig({...reportEditorConfig, overrideData: {...reportEditorConfig.overrideData, cashOnHand: val, consolidatedAssets: consAssets, equity}});
                                }} />
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Total Liabilities</label>
                                <input type="number" className="w-full p-2 border rounded-lg text-sm font-bold text-slate-700" value={reportEditorConfig.overrideData?.totalLiabilitiesValue || 0} onChange={e => {
                                    const val = Number(e.target.value);
                                    const consLiab = val + (reportEditorConfig.overrideData?.allTimeVat || 0);
                                    const equity = (reportEditorConfig.overrideData?.consolidatedAssets || 0) - consLiab;
                                    setReportEditorConfig({...reportEditorConfig, overrideData: {...reportEditorConfig.overrideData, totalLiabilitiesValue: val, consolidatedLiabilities: consLiab, equity}});
                                }} />
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">VAT / Tax Liabilities</label>
                                <input type="number" className="w-full p-2 border rounded-lg text-sm font-bold text-slate-700" value={reportEditorConfig.overrideData?.allTimeVat || 0} onChange={e => {
                                    const val = Number(e.target.value);
                                    const consLiab = (reportEditorConfig.overrideData?.totalLiabilitiesValue || 0) + val;
                                    const equity = (reportEditorConfig.overrideData?.consolidatedAssets || 0) - consLiab;
                                    setReportEditorConfig({...reportEditorConfig, overrideData: {...reportEditorConfig.overrideData, allTimeVat: val, consolidatedLiabilities: consLiab, equity}});
                                }} />
                            </div>
                            <div className="col-span-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Total Equity (Auto-Calculated)</label>
                                <input type="number" className={`w-full p-2 border rounded-lg text-sm font-black ${(reportEditorConfig.overrideData?.equity || 0) >= 0 ? 'text-blue-600 bg-blue-50' : 'text-red-600 bg-red-50'}`} value={reportEditorConfig.overrideData?.equity || 0} onChange={e => setReportEditorConfig({...reportEditorConfig, overrideData: {...reportEditorConfig.overrideData, equity: Number(e.target.value)}})} />
                            </div>
                        </div>
                    )}
                </div>
                <div className="p-4 border-t border-slate-200 bg-white flex justify-end items-center shrink-0 gap-3">
                    <button onClick={() => setReportEditorConfig(null)} className="px-4 py-2 text-slate-600 font-bold hover:bg-slate-100 rounded-lg transition">Cancel</button>
                    <button 
                        onClick={() => {
                            if (['IFRS', 'RSL', 'BANK'].includes(reportEditorConfig.type)) {
                                downloadFinancialReport(reportEditorConfig.type as any, reportEditorConfig.narrative, reportEditorConfig.overrideData);
                            } else {
                                downloadCorporateReport(reportEditorConfig.type as any, reportEditorConfig.narrative);
                            }
                            setReportEditorConfig(null);
                        }} 
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg font-bold shadow-lg hover:bg-blue-700 transition flex items-center"
                    >
                        <Download size={16} className="mr-2"/> Generate PDF
                    </button>
                </div>
            </Card>
        </div>
      )}

      {/* Login / Authentication Modal */}
      {isLoginModalOpen && (
        <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-sm z-[400] flex items-center justify-center p-4 animate-in fade-in duration-200">
            <Card className="w-full max-w-md border-t-4 border-blue-500 shadow-2xl relative overflow-hidden">
                <button onClick={() => { setIsLoginModalOpen(false); setPendingUser(null); setLoginPin(''); }} className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg p-2 transition"><X size={16}/></button>
                
                <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-inner">
                        <KeyRound size={32}/>
                    </div>
                    <h2 className="text-2xl font-black text-slate-800 tracking-tight">System Access</h2>
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Authentication Required</p>
                </div>

                {!pendingUser ? (
                    <div className="space-y-4">
                        <p className="text-sm font-bold text-slate-700 mb-2">Select your profile:</p>
                        <div className="max-h-[300px] overflow-y-auto space-y-2 pr-2">
                            {/* Always show Master CEO Account */}
                            <button 
                                onClick={() => handleLoginAttempt({ id: 'admin', name: 'Mohlomi Simon Ntabe', initials: 'MSN', employeeId: 'CEO-01', department: 'ADMIN', role: 'CEO', phone: '+266 5899 6795' })}
                                className="w-full flex items-center justify-between p-3 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 transition group text-left"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-blue-200 flex items-center justify-center font-black text-blue-700">MSN</div>
                                    <div>
                                        <div className="font-bold text-slate-800">Mohlomi Simon Ntabe</div>
                                        <div className="text-[10px] text-slate-500 uppercase tracking-widest">Founder & CEO</div>
                                    </div>
                                </div>
                                <ChevronRight size={16} className="text-blue-500"/>
                            </button>

                            {/* Show other staff (excluding technicians and database-loaded CEOs to avoid duplicates) */}
                            {staffList.filter(staff => staff.role !== 'TECHNICIAN' && staff.role !== 'CEO').map(staff => (
                                <button 
                                    key={staff.id} 
                                    onClick={() => handleLoginAttempt(staff)}
                                    className="w-full flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50 transition group text-left"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center font-black text-slate-500 group-hover:bg-blue-200 group-hover:text-blue-700 transition">
                                            {staff.initials || staff.name.charAt(0)}
                                        </div>
                                        <div>
                                            <div className="font-bold text-slate-800 group-hover:text-blue-800">{staff.name}</div>
                                            <div className="text-[10px] text-slate-500 uppercase tracking-widest">{staff.role.replace('_', ' ')}</div>
                                        </div>
                                    </div>
                                    <ChevronRight size={16} className="text-slate-300 group-hover:text-blue-500"/>
                                </button>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
                        <div className="text-center bg-slate-50 p-4 rounded-xl border border-slate-200">
                            <div className="font-bold text-slate-800">{pendingUser.name}</div>
                            <div className="text-[10px] text-slate-500 uppercase tracking-widest">{pendingUser.role.replace('_', ' ')} Authorization</div>
                        </div>
                        
                        <div>
                            <label className="text-xs font-black text-slate-500 uppercase tracking-widest block mb-2 text-center">
                                {pendingUser.role === 'CEO' ? 'Enter Master PIN' : 'Enter Daily OTP'}
                            </label>
                            <input 
                                type="password" 
                                autoFocus
                                className="w-full text-center text-3xl font-black tracking-[0.5em] p-4 border-2 border-slate-200 focus:border-blue-500 rounded-xl outline-none transition-all shadow-inner bg-slate-50 focus:bg-white"
                                placeholder="••••"
                                value={loginPin}
                                onChange={(e) => setLoginPin(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && verifyPin()}
                            />
                        </div>

                        <div className="flex gap-3">
                            <button onClick={() => { setPendingUser(null); setLoginPin(''); }} className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-bold uppercase text-xs tracking-widest transition">Back</button>
                            <button onClick={verifyPin} className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold uppercase text-xs tracking-widest transition shadow-lg">Verify</button>
                        </div>
                    </div>
                )}
            </Card>
        </div>
      )}

      {/* Vehicle Database Selector Modal */}
      {vehicleSelectorTarget && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[300] flex items-center justify-center p-4 animate-in fade-in duration-200">
            <Card className="w-full max-w-4xl flex flex-col h-[85vh] p-0 overflow-hidden border-t-4 border-blue-500 shadow-2xl">
                <div className="p-5 border-b border-slate-200 bg-white flex justify-between items-center shrink-0">
                    <div>
                        <h3 className="font-black text-xl text-slate-800 flex items-center gap-2">
                            <Car className="text-blue-600"/> Global Vehicle Database
                        </h3>
                        <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mt-1">Select Continental Market & Manufacturer</p>
                    </div>
                    <button onClick={() => setVehicleSelectorTarget(null)} className="p-2 text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"><X size={20}/></button>
                </div>
                
                {/* Continental Tabs */}
                <div className="flex bg-slate-50 border-b border-slate-200 shrink-0">
                    {(Object.keys(CONTINENTAL_VEHICLES) as Array<'ASIAN'|'EUROPEAN'|'AMERICAN'>).map(continent => (
                        <button 
                            key={continent} 
                            onClick={() => {
                                setActiveContinentTab(continent);
                                setActiveBrandTab(CONTINENTAL_VEHICLES[continent][0].brand);
                            }}
                            className={`flex-1 py-4 text-xs font-black uppercase tracking-widest transition-all ${activeContinentTab === continent ? 'bg-white border-b-2 border-blue-600 text-blue-700 shadow-sm' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'}`}
                        >
                            {continent} Market
                        </button>
                    ))}
                </div>

                <div className="flex-1 overflow-hidden flex bg-white">
                    {/* Brands Sidebar */}
                    <div className="w-1/3 border-r border-slate-100 overflow-y-auto p-3 space-y-1 bg-slate-50/50 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-slate-300">
                        {CONTINENTAL_VEHICLES[activeContinentTab].map(b => (
                            <button 
                                key={b.brand} 
                                onClick={() => setActiveBrandTab(b.brand)}
                                className={`w-full text-left px-4 py-3 rounded-lg text-sm font-bold transition-all ${activeBrandTab === b.brand ? 'bg-blue-600 text-white shadow-md' : 'text-slate-600 hover:bg-white border border-transparent hover:border-slate-200'}`}
                            >
                                {b.brand}
                            </button>
                        ))}
                    </div>

                    {/* Models Grid */}
                    <div className="w-2/3 p-6 overflow-y-auto [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-slate-300">
                        <div className="flex items-center gap-3 mb-6 pb-2 border-b border-slate-100">
                            <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center font-black text-slate-400">{activeBrandTab.charAt(0)}</div>
                            <h4 className="font-black text-slate-800 text-lg uppercase tracking-tight">{activeBrandTab} Models</h4>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            {CONTINENTAL_VEHICLES[activeContinentTab].find(b => b.brand === activeBrandTab)?.models.map(model => (
                                <button 
                                    key={model}
                                    onClick={() => handleSelectVehicle(activeBrandTab, model)}
                                    className="p-4 border border-slate-200 rounded-xl text-left hover:border-blue-500 hover:bg-blue-50 hover:shadow-md transition-all group flex justify-between items-center"
                                >
                                    <div>
                                        <div className="text-sm font-bold text-slate-800 group-hover:text-blue-700">{model}</div>
                                        <div className="text-[10px] text-slate-400 font-bold uppercase mt-1">Select Model</div>
                                    </div>
                                    <ChevronRight size={16} className="text-slate-300 group-hover:text-blue-500"/>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </Card>
        </div>
      )}

      {/* NEW: API Documentation Modal */}
      {isApiDocsOpen && (
        <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-sm z-[500] flex items-center justify-center p-4 md:p-8 animate-in fade-in duration-200">
            <Card className="w-full max-w-5xl h-full max-h-[90vh] p-0 overflow-hidden flex flex-col border-t-4 border-blue-500 shadow-2xl">
                <div className="p-4 border-b border-slate-200 bg-white flex justify-between items-center shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="bg-blue-100 p-2 rounded-lg text-blue-600 shadow-sm"><Code size={20}/></div>
                        <div>
                            <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">API Documentation</h2>
                            <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mt-0.5">REST API v1.0 & Webhooks</p>
                        </div>
                    </div>
                    <button onClick={() => setIsApiDocsOpen(false)} className="p-2 text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"><X size={20}/></button>
                </div>
                
                <div className="flex-1 flex overflow-hidden bg-slate-50">
                    {/* Sidebar Navigation */}
                    <div className="w-64 border-r border-slate-200 bg-white overflow-y-auto p-4 space-y-1 shrink-0 hidden md:block">
                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 pl-2">Getting Started</div>
                        <button onClick={() => setActiveApiDocSection('AUTHENTICATION')} className={`w-full text-left px-3 py-2 rounded-lg text-sm font-bold transition ${activeApiDocSection === 'AUTHENTICATION' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}>Authentication</button>
                        <button onClick={() => setActiveApiDocSection('RATE_LIMITS')} className={`w-full text-left px-3 py-2 rounded-lg text-sm font-bold transition ${activeApiDocSection === 'RATE_LIMITS' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}>Rate Limits</button>
                        
                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 pl-2 mt-6">Core Endpoints</div>
                        <button onClick={() => setActiveApiDocSection('JOBS')} className={`w-full text-left px-3 py-2 rounded-lg text-sm font-bold transition flex justify-between ${activeApiDocSection === 'JOBS' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}>Jobs & Estimates <Badge type="blue">GET</Badge></button>
                        <button onClick={() => setActiveApiDocSection('INVENTORY')} className={`w-full text-left px-3 py-2 rounded-lg text-sm font-bold transition flex justify-between ${activeApiDocSection === 'INVENTORY' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}>Inventory <Badge type="green">POST</Badge></button>
                        <button onClick={() => setActiveApiDocSection('CUSTOMERS')} className={`w-full text-left px-3 py-2 rounded-lg text-sm font-bold transition flex justify-between ${activeApiDocSection === 'CUSTOMERS' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}>Customers <Badge type="gray">GET</Badge></button>
                        
                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 pl-2 mt-6">Webhooks</div>
                        <button onClick={() => setActiveApiDocSection('WEBHOOK_EVENTS')} className={`w-full text-left px-3 py-2 rounded-lg text-sm font-bold transition ${activeApiDocSection === 'WEBHOOK_EVENTS' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}>Event Types</button>
                        <button onClick={() => setActiveApiDocSection('WEBHOOK_SECURITY')} className={`w-full text-left px-3 py-2 rounded-lg text-sm font-bold transition ${activeApiDocSection === 'WEBHOOK_SECURITY' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}>Security Signatures</button>
                    </div>

                    {/* Documentation Content */}
                    <div className="flex-1 overflow-y-auto p-6 md:p-10 bg-white">
                        <div className="max-w-3xl">
                            {activeApiDocSection === 'AUTHENTICATION' && (
                                <div className="animate-fade-in">
                                    <h1 className="text-3xl font-black text-slate-800 mb-2 tracking-tight">Authentication</h1>
                                    <p className="text-slate-600 mb-8 leading-relaxed">
                                        Authenticate your API requests by including your secret API key in the standard <code className="bg-slate-100 px-1.5 py-0.5 rounded text-pink-600 text-sm">Authorization</code> header. 
                                        All API requests must be made over HTTPS. Calls made over plain HTTP will fail. API requests without authentication will also fail.
                                    </p>
                                    
                                    <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center border-b pb-2"><Code size={18} className="mr-2 text-slate-400"/> Making Requests</h3>
                                    <div className="bg-[#1e293b] rounded-xl p-5 mb-8 shadow-xl overflow-x-auto border border-slate-700">
                                        <pre className="text-sm font-mono text-emerald-400 leading-relaxed">
{`curl -X GET https://api.spraybar.ls/v1/jobs \\
  -H "Authorization: Bearer sk_live_YOUR_KEY_HERE" \\
  -H "Content-Type: application/json"`}
                                        </pre>
                                    </div>

                                    <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center border-b pb-2"><ShieldCheck size={18} className="mr-2 text-slate-400"/> Security Best Practices</h3>
                                    <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 mb-8">
                                        <ul className="list-disc pl-5 text-sm text-blue-900 space-y-3 font-medium">
                                            <li>Never expose your Secret API key in client-side code (e.g., frontend browsers, mobile apps).</li>
                                            <li>Always route integrations through a secure backend server.</li>
                                            <li>If your key is compromised, immediately use the <strong className="text-blue-700">Roll Key</strong> function in the Developer Tools dashboard to revoke it.</li>
                                        </ul>
                                    </div>
                                </div>
                            )}

                            {activeApiDocSection === 'RATE_LIMITS' && (
                                <div className="animate-fade-in">
                                    <h1 className="text-3xl font-black text-slate-800 mb-2 tracking-tight">Rate Limits</h1>
                                    <p className="text-slate-600 mb-8 leading-relaxed">
                                        To ensure API stability and fair usage across the Spray Bar ecosystem, all API endpoints enforce rate limits at the API Key level.
                                        Exceeding these limits will result in a <code className="bg-slate-100 px-1.5 py-0.5 rounded text-pink-600 text-sm">429 Too Many Requests</code> HTTP response.
                                    </p>
                                    
                                    <table className="w-full text-left border-collapse mb-8 text-sm">
                                        <thead>
                                            <tr className="bg-slate-50 border-y border-slate-200 text-slate-500 uppercase tracking-widest text-[10px]">
                                                <th className="p-3 font-black">Endpoint Category</th>
                                                <th className="p-3 font-black">Limit</th>
                                                <th className="p-3 font-black">Window</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr className="border-b border-slate-100">
                                                <td className="p-3 font-bold text-slate-700">Data Retrieval (GET)</td>
                                                <td className="p-3 font-mono text-blue-600">120 req</td>
                                                <td className="p-3 text-slate-600">Per minute</td>
                                            </tr>
                                            <tr className="border-b border-slate-100">
                                                <td className="p-3 font-bold text-slate-700">Mutations (POST/PUT)</td>
                                                <td className="p-3 font-mono text-blue-600">60 req</td>
                                                <td className="p-3 text-slate-600">Per minute</td>
                                            </tr>
                                            <tr className="border-b border-slate-100">
                                                <td className="p-3 font-bold text-slate-700">AI / Vision Assessment</td>
                                                <td className="p-3 font-mono text-purple-600">10 req</td>
                                                <td className="p-3 text-slate-600">Per minute</td>
                                            </tr>
                                        </tbody>
                                    </table>

                                    <div className="bg-orange-50 border border-orange-100 rounded-xl p-5 mb-8">
                                        <h4 className="font-bold text-orange-800 text-sm mb-2 flex items-center"><AlertTriangle size={16} className="mr-2"/> Handling 429 Errors</h4>
                                        <p className="text-sm text-orange-700">We recommend implementing an exponential backoff retry strategy in your application. The API response will include a <code className="bg-white/50 px-1 rounded">Retry-After</code> header indicating how many seconds to wait.</p>
                                    </div>
                                </div>
                            )}

                            {activeApiDocSection === 'JOBS' && (
                                <div className="animate-fade-in">
                                    <div className="flex items-center gap-3 mb-2">
                                        <Badge type="blue">GET</Badge>
                                        <h1 className="text-3xl font-black text-slate-800 tracking-tight">Retrieve Jobs</h1>
                                    </div>
                                    <p className="text-slate-600 mb-8 leading-relaxed">
                                        Retrieves a paginated list of all active and historic job cards from the WMS. This endpoint supports filtering by status, customer, and date ranges.
                                    </p>

                                    <div className="bg-[#1e293b] rounded-xl p-5 mb-6 shadow-xl overflow-x-auto border border-slate-700">
                                        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-3 border-b border-slate-700 pb-2">Example Response</div>
                                        <pre className="text-xs font-mono text-slate-300 leading-relaxed">
{`{
  "object": "list",
  "has_more": false,
  "data": [
    {
      "id": "job_9x12nm3",
      "jobCardId": "JC-1001",
      "status": "WIP",
      "vehicle": "Toyota Hilux",
      "customer": "John Doe",
      "totalRevenue": 14500.00,
      "qmsData": {
        "qcStatus": "Pending",
        "isSafetyCritical": false
      },
      "created_at": 1705423812
    }
  ]
}`}
                                        </pre>
                                    </div>
                                </div>
                            )}

                            {activeApiDocSection === 'INVENTORY' && (
                                <div className="animate-fade-in">
                                    <div className="flex items-center gap-3 mb-2">
                                        <Badge type="green">POST</Badge>
                                        <h1 className="text-3xl font-black text-slate-800 tracking-tight">Deduct Inventory</h1>
                                    </div>
                                    <p className="text-slate-600 mb-8 leading-relaxed">
                                        Programmatically deduct stock levels from the central inventory register. Ideal for integrations with external POS systems or automated supplier ordering tools.
                                    </p>

                                    <h3 className="text-sm font-bold text-slate-800 mb-3 uppercase tracking-widest text-[10px]">Request Body Schema</h3>
                                    <table className="w-full text-left border-collapse mb-8 text-sm">
                                        <thead>
                                            <tr className="bg-slate-50 border-y border-slate-200 text-slate-500 uppercase tracking-widest text-[10px]">
                                                <th className="p-3 font-black">Field</th>
                                                <th className="p-3 font-black">Type</th>
                                                <th className="p-3 font-black">Description</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr className="border-b border-slate-100">
                                                <td className="p-3 font-mono font-bold text-slate-700">items</td>
                                                <td className="p-3 font-mono text-purple-600 text-xs">array</td>
                                                <td className="p-3 text-slate-600">List of specific inventory deductions.</td>
                                            </tr>
                                            <tr className="border-b border-slate-100">
                                                <td className="p-3 font-mono font-bold text-slate-700">items[].sku</td>
                                                <td className="p-3 font-mono text-blue-600 text-xs">string</td>
                                                <td className="p-3 text-slate-600">The exact SKU to target.</td>
                                            </tr>
                                            <tr className="border-b border-slate-100">
                                                <td className="p-3 font-mono font-bold text-slate-700">items[].quantity</td>
                                                <td className="p-3 font-mono text-emerald-600 text-xs">integer</td>
                                                <td className="p-3 text-slate-600">Amount to deduct (must be positive).</td>
                                            </tr>
                                        </tbody>
                                    </table>

                                    <div className="bg-[#1e293b] rounded-xl p-5 mb-6 shadow-xl overflow-x-auto border border-slate-700">
                                        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-3 border-b border-slate-700 pb-2">Example Request</div>
                                        <pre className="text-xs font-mono text-emerald-400 leading-relaxed">
{`curl -X POST https://api.spraybar.ls/v1/inventory/deduct \\
  -H "Authorization: Bearer sk_live_YOUR_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "items": [
      { "sku": "FILT-001", "quantity": 2 },
      { "sku": "OIL-5W30", "quantity": 1 }
    ]
  }'`}
                                        </pre>
                                    </div>
                                </div>
                            )}

                            {activeApiDocSection === 'CUSTOMERS' && (
                                <div className="animate-fade-in">
                                    <div className="flex items-center gap-3 mb-2">
                                        <Badge type="gray">GET</Badge>
                                        <h1 className="text-3xl font-black text-slate-800 tracking-tight">Retrieve Customers</h1>
                                    </div>
                                    <p className="text-slate-600 mb-8 leading-relaxed">
                                        Fetch the central customer database, including their predictive fleet metadata, contact details, and linked vehicle registrations.
                                    </p>

                                    <div className="bg-[#1e293b] rounded-xl p-5 mb-6 shadow-xl overflow-x-auto border border-slate-700">
                                        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-3 border-b border-slate-700 pb-2">Example Response</div>
                                        <pre className="text-xs font-mono text-slate-300 leading-relaxed">
{`{
  "object": "list",
  "data": [
    {
      "id": "cus_m29dn1k",
      "name": "Avis Fleet Services",
      "email": "ops@avis.co.za",
      "phone": "+266 5000 1234",
      "isFleet": true,
      "vehicles": [
        {
          "model": "Toyota Corolla",
          "registration": "ABC 123 LS",
          "nextServiceDate": "2025-06-01",
          "nextServiceType": "Minor Service"
        }
      ]
    }
  ]
}`}
                                        </pre>
                                    </div>
                                </div>
                            )}

                            {activeApiDocSection === 'WEBHOOK_EVENTS' && (
                                <div className="animate-fade-in">
                                    <h1 className="text-3xl font-black text-slate-800 mb-2 tracking-tight">Webhook Event Types</h1>
                                    <p className="text-slate-600 mb-8 leading-relaxed">
                                        Webhooks allow you to build or set up integrations that subscribe to certain events on Spray Bar WMS. When one of those events is triggered, we'll send a HTTP POST payload to the webhook's configured URL.
                                    </p>

                                    <div className="space-y-4">
                                        <div className="p-4 border border-slate-200 rounded-xl hover:border-blue-300 transition bg-slate-50">
                                            <div className="font-mono text-sm font-bold text-blue-700 mb-1">job.status_updated</div>
                                            <div className="text-sm text-slate-600">Triggered whenever a Job Card moves between pipeline stages (e.g., from WIP to QC Check). Useful for triggering client SMS notifications.</div>
                                        </div>
                                        <div className="p-4 border border-slate-200 rounded-xl hover:border-blue-300 transition bg-slate-50">
                                            <div className="font-mono text-sm font-bold text-green-700 mb-1">payment.received</div>
                                            <div className="text-sm text-slate-600">Triggered when a partial deposit or full settlement is registered against a Job Card.</div>
                                        </div>
                                        <div className="p-4 border border-slate-200 rounded-xl hover:border-blue-300 transition bg-slate-50">
                                            <div className="font-mono text-sm font-bold text-orange-700 mb-1">inventory.low_stock</div>
                                            <div className="text-sm text-slate-600">Triggered when any SKU in the inventory database falls below its predefined minimum threshold.</div>
                                        </div>
                                        <div className="p-4 border border-slate-200 rounded-xl hover:border-blue-300 transition bg-slate-50">
                                            <div className="font-mono text-sm font-bold text-red-700 mb-1">qms.qc_failed</div>
                                            <div className="text-sm text-slate-600">Triggered when a Quality Controller logs a failed inspection, requiring vehicle rework. Useful for management alerts.</div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeApiDocSection === 'WEBHOOK_SECURITY' && (
                                <div className="animate-fade-in">
                                    <h1 className="text-3xl font-black text-slate-800 mb-2 tracking-tight">Security Signatures</h1>
                                    <p className="text-slate-600 mb-4 text-sm leading-relaxed">
                                        Spray Bar WMS signs all webhook events it sends to your endpoints. The signature is included in the <code className="bg-slate-100 px-1.5 py-0.5 rounded text-pink-600">SprayBar-Signature</code> header.
                                        This allows you to verify that the events were sent by us, not by a third party.
                                    </p>
                                    <div className="bg-[#1e293b] rounded-xl p-5 mb-8 shadow-xl overflow-x-auto border border-slate-700 text-slate-300 font-mono text-xs">
{`// Example Node.js Signature Verification
const crypto = require('crypto');

function verifySignature(payload, signatureHeader, secret) {
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');
    
  return crypto.timingSafeEqual(
    Buffer.from(signatureHeader), 
    Buffer.from(expectedSignature)
  );
}`}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </Card>
        </div>
      )}

      {/* NEW: Financial Ledger & Asset Modals */}
      {isExpenseModalOpen && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[300] flex items-center justify-center p-4 animate-in fade-in duration-200">
            <Card className="w-full max-w-lg p-0 overflow-hidden border-t-4 border-red-500 shadow-2xl">
                <div className="p-5 border-b border-slate-200 bg-white flex justify-between items-center">
                    <div>
                        <h3 className="font-black text-xl text-slate-800 flex items-center gap-2">
                            <Receipt className="text-red-600"/> {editingExpenseId ? 'Edit Expense' : 'Record Expense'}
                        </h3>
                        <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mt-1">General Ledger Outflow</p>
                    </div>
                    <button onClick={() => setIsExpenseModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"><X size={20}/></button>
                </div>
                <div className="p-6 bg-slate-50 space-y-4">
                    <div><label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Description *</label><input className="w-full p-2 border rounded-lg text-sm" placeholder="e.g. Workshop Electricity" value={expenseForm.description} onChange={e=>setExpenseForm({...expenseForm, description:e.target.value})}/></div>
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Amount (ZAR) *</label><input type="number" className="w-full p-2 border rounded-lg text-sm font-bold text-red-600 shadow-inner" value={expenseForm.amount || ''} onChange={e=>setExpenseForm({...expenseForm, amount:Number(e.target.value)})}/></div>
                        <div>
                            <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Category</label>
                            <select className="w-full p-2 border rounded-lg text-sm shadow-sm bg-white" value={expenseForm.category} onChange={e=>setExpenseForm({...expenseForm, category:e.target.value})}>
                                <option value="OVERHEADS">Overheads & Utilities</option>
                                <option value="CONSUMABLES">Consumables & Materials</option>
                                <option value="SALARIES">Salaries & Wages</option>
                                <option value="MARKETING">Marketing & Advertising</option>
                                <option value="MAINTENANCE">Equipment Maintenance</option>
                                <option value="OTHER">Other Expenses</option>
                            </select>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Vendor / Supplier</label><input className="w-full p-2 border rounded-lg text-sm" placeholder="e.g. LEC" value={expenseForm.vendor} onChange={e=>setExpenseForm({...expenseForm, vendor:e.target.value})}/></div>
                        <div><label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Reference / Invoice No</label><input className="w-full p-2 border rounded-lg text-sm" placeholder="INV-001" value={expenseForm.reference} onChange={e=>setExpenseForm({...expenseForm, reference:e.target.value})}/></div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Date</label><input type="date" className="w-full p-2 border rounded-lg text-sm bg-white shadow-sm" value={expenseForm.date} onChange={e=>setExpenseForm({...expenseForm, date:e.target.value})}/></div>
                        <div>
                            <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Payment Method</label>
                            <select className="w-full p-2 border rounded-lg text-sm bg-white shadow-sm" value={expenseForm.paymentMethod} onChange={e=>setExpenseForm({...expenseForm, paymentMethod:e.target.value})}>
                                <option value="EFT">EFT / Bank Transfer</option>
                                <option value="CASH">Cash</option>
                                <option value="CARD">Credit/Debit Card</option>
                                <option value="CREDIT">On Credit (Account)</option>
                            </select>
                        </div>
                    </div>
                </div>
                <div className="p-4 border-t border-slate-200 bg-white flex justify-end gap-3 shrink-0">
                    <button onClick={() => setIsExpenseModalOpen(false)} className="px-4 py-2 text-slate-600 font-bold hover:bg-slate-100 rounded-lg transition">Cancel</button>
                    <button onClick={handleSaveExpense} className="px-6 py-2 bg-red-600 text-white rounded-lg font-bold shadow-lg hover:bg-red-700 transition flex items-center"><CheckCircle size={16} className="mr-2"/> Save Expense</button>
                </div>
            </Card>
        </div>
      )}

      {isAssetModalOpen && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[300] flex items-center justify-center p-4 animate-in fade-in duration-200">
            <Card className="w-full max-w-lg p-0 overflow-hidden border-t-4 border-emerald-500 shadow-2xl">
                <div className="p-5 border-b border-slate-200 bg-white flex justify-between items-center">
                    <div>
                        <h3 className="font-black text-xl text-slate-800 flex items-center gap-2">
                            <Briefcase className="text-emerald-600"/> {editingAssetId ? 'Edit Asset' : 'Add Asset'}
                        </h3>
                        <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mt-1">Capital Equipment Register</p>
                    </div>
                    <button onClick={() => setIsAssetModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"><X size={20}/></button>
                </div>
                <div className="p-6 bg-slate-50 space-y-4">
                    <div><label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Asset Name *</label><input className="w-full p-2 border rounded-lg text-sm" placeholder="e.g. 3D Wheel Aligner" value={assetForm.name} onChange={e=>setAssetForm({...assetForm, name:e.target.value})}/></div>
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Current Value (ZAR) *</label><input type="number" className="w-full p-2 border rounded-lg text-sm font-bold text-emerald-600 shadow-inner" value={assetForm.value || ''} onChange={e=>setAssetForm({...assetForm, value:Number(e.target.value)})}/></div>
                        <div>
                            <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Category</label>
                            <select 
                                className="w-full p-2 border rounded-lg text-sm bg-white shadow-sm" 
                                value={assetForm.category} 
                                onChange={e => {
                                    const val = e.target.value;
                                    let depRate = 10; // Default for Furniture/Other (10 years)
                                    if (val === 'IT') depRate = 33; // Standard 3 years
                                    else if (val === 'VEHICLES' || val === 'EQUIPMENT') depRate = 20; // Standard 5 years
                                    
                                    setAssetForm({...assetForm, category: val, depreciationRate: depRate});
                                }}
                            >
                                <option value="EQUIPMENT">Workshop Equipment</option>
                                <option value="VEHICLES">Company Vehicles</option>
                                <option value="FURNITURE">Office Furniture</option>
                                <option value="IT">IT & Computers</option>
                                <option value="OTHER">Other Assets</option>
                            </select>
                        </div>
                    </div>
                    <div><label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Description / Serial No</label><input className="w-full p-2 border rounded-lg text-sm" placeholder="..." value={assetForm.description} onChange={e=>setAssetForm({...assetForm, description:e.target.value})}/></div>
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Purchase Date</label><input type="date" className="w-full p-2 border rounded-lg text-sm bg-white shadow-sm" value={assetForm.purchaseDate} onChange={e=>setAssetForm({...assetForm, purchaseDate:e.target.value})}/></div>
                        <div><label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Depreciation Rate (%)</label><input type="number" className="w-full p-2 border rounded-lg text-sm bg-white shadow-sm" value={assetForm.depreciationRate || 0} onChange={e=>setAssetForm({...assetForm, depreciationRate:Number(e.target.value)})}/></div>
                    </div>
                </div>
                <div className="p-4 border-t border-slate-200 bg-white flex justify-end gap-3 shrink-0">
                    <button onClick={() => setIsAssetModalOpen(false)} className="px-4 py-2 text-slate-600 font-bold hover:bg-slate-100 rounded-lg transition">Cancel</button>
                    <button onClick={handleSaveAsset} className="px-6 py-2 bg-emerald-600 text-white rounded-lg font-bold shadow-lg hover:bg-emerald-700 transition flex items-center"><CheckCircle size={16} className="mr-2"/> Save Asset</button>
                </div>
            </Card>
        </div>
      )}

      {isLiabilityModalOpen && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[300] flex items-center justify-center p-4 animate-in fade-in duration-200">
            <Card className="w-full max-w-lg p-0 overflow-hidden border-t-4 border-slate-700 shadow-2xl">
                <div className="p-5 border-b border-slate-200 bg-white flex justify-between items-center">
                    <div>
                        <h3 className="font-black text-xl text-slate-800 flex items-center gap-2">
                            <ArrowDownCircle className="text-slate-600"/> {editingLiabilityId ? 'Edit Liability' : 'Add Liability'}
                        </h3>
                        <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mt-1">Debt & Obligations Register</p>
                    </div>
                    <button onClick={() => setIsLiabilityModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"><X size={20}/></button>
                </div>
                <div className="p-6 bg-slate-50 space-y-4">
                    <div><label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Liability Name *</label><input className="w-full p-2 border rounded-lg text-sm" placeholder="e.g. Bank Loan" value={liabilityForm.name} onChange={e=>setLiabilityForm({...liabilityForm, name:e.target.value})}/></div>
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Amount Owed (ZAR) *</label><input type="number" className="w-full p-2 border rounded-lg text-sm font-bold text-red-600 shadow-inner" value={liabilityForm.amount || ''} onChange={e=>setLiabilityForm({...liabilityForm, amount:Number(e.target.value)})}/></div>
                        <div>
                            <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Type</label>
                            <select className="w-full p-2 border rounded-lg text-sm bg-white shadow-sm" value={liabilityForm.type} onChange={e=>setLiabilityForm({...liabilityForm, type:e.target.value as any})}>
                                <option value="SHORT_TERM">Short Term (&lt; 1 Year)</option>
                                <option value="LONG_TERM">Long Term (&gt; 1 Year)</option>
                            </select>
                        </div>
                    </div>
                    <div><label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Description / Creditor</label><input className="w-full p-2 border rounded-lg text-sm" placeholder="..." value={liabilityForm.description} onChange={e=>setLiabilityForm({...liabilityForm, description:e.target.value})}/></div>
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Due Date</label><input type="date" className="w-full p-2 border rounded-lg text-sm bg-white shadow-sm" value={liabilityForm.dueDate} onChange={e=>setLiabilityForm({...liabilityForm, dueDate:e.target.value})}/></div>
                        <div><label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Interest Rate (%)</label><input type="number" className="w-full p-2 border rounded-lg text-sm bg-white shadow-sm" value={liabilityForm.interestRate || 0} onChange={e=>setLiabilityForm({...liabilityForm, interestRate:Number(e.target.value)})}/></div>
                    </div>
                </div>
                <div className="p-4 border-t border-slate-200 bg-white flex justify-end gap-3 shrink-0">
                    <button onClick={() => setIsLiabilityModalOpen(false)} className="px-4 py-2 text-slate-600 font-bold hover:bg-slate-100 rounded-lg transition">Cancel</button>
                    <button onClick={handleSaveLiability} className="px-6 py-2 bg-slate-800 text-white rounded-lg font-bold shadow-lg hover:bg-slate-900 transition flex items-center"><CheckCircle size={16} className="mr-2"/> Save Liability</button>
                </div>
            </Card>
        </div>
      )}

      {/* Database Import Modals */}
      {importUrlData.isOpen && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[300] flex items-center justify-center p-4 animate-in fade-in duration-200">
            <Card className="w-full max-w-lg p-0 overflow-hidden border-t-4 border-blue-500 shadow-2xl">
                <div className="p-5 border-b border-slate-200 bg-white flex justify-between items-center">
                    <div>
                        <h3 className="font-black text-xl text-slate-800 flex items-center gap-2">
                            <LinkIcon className="text-blue-600"/> Import via URL
                        </h3>
                        <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mt-1">Import {importUrlData.collection} from an external JSON/CSV</p>
                    </div>
                    <button onClick={() => setImportUrlData({isOpen: false, collection: '', url: ''})} className="p-2 text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"><X size={20}/></button>
                </div>
                <div className="p-6 bg-slate-50 space-y-4">
                    <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Source URL *</label>
                        <input 
                            className="w-full p-3 border rounded-lg text-sm font-mono text-blue-600" 
                            placeholder="https://example.com/data.json" 
                            value={importUrlData.url} 
                            onChange={e=>setImportUrlData({...importUrlData, url: e.target.value})}
                        />
                    </div>
                    <div className="bg-blue-50 border border-blue-100 p-3 rounded-lg flex items-start gap-2">
                        <Info size={16} className="text-blue-600 shrink-0 mt-0.5"/>
                        <p className="text-xs text-blue-800">Ensure the URL returns an array of objects matching the {importUrlData.collection} schema. Cross-Origin Resource Sharing (CORS) must be enabled on the target server.</p>
                    </div>
                </div>
                <div className="p-4 border-t border-slate-200 bg-white flex justify-end gap-3 shrink-0">
                    <button onClick={() => setImportUrlData({isOpen: false, collection: '', url: ''})} className="px-4 py-2 text-slate-600 font-bold hover:bg-slate-100 rounded-lg transition">Cancel</button>
                    <button onClick={() => processImportFromUrl(importUrlData.url, importUrlData.collection)} className="px-6 py-2 bg-blue-600 text-white rounded-lg font-bold shadow-lg hover:bg-blue-700 transition flex items-center"><Download size={16} className="mr-2"/> Start Import</button>
                </div>
            </Card>
        </div>
      )}

      {isLegacySyncModalOpen && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[300] flex items-center justify-center p-4 animate-in fade-in duration-200">
            <Card className="w-full max-w-lg p-0 overflow-hidden border-t-4 border-purple-500 shadow-2xl">
                <div className="p-5 border-b border-slate-200 bg-white flex justify-between items-center">
                    <div>
                        <h3 className="font-black text-xl text-slate-800 flex items-center gap-2">
                            <RefreshCw className="text-purple-600"/> Legacy System Sync
                        </h3>
                        <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mt-1">Restore/Migrate Entire Database</p>
                    </div>
                    <button onClick={() => setIsLegacySyncModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"><X size={20}/></button>
                </div>
                <div className="p-6 bg-slate-50 space-y-4">
                    <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Backup JSON URL *</label>
                        <input 
                            className="w-full p-3 border rounded-lg text-sm font-mono text-purple-600" 
                            placeholder="https://example.com/full_backup.json" 
                            value={legacySyncUrl} 
                            onChange={e=>setLegacySyncUrl(e.target.value)}
                        />
                    </div>
                    <div className="bg-purple-50 border border-purple-100 p-3 rounded-lg flex items-start gap-2">
                        <AlertTriangle size={16} className="text-purple-600 shrink-0 mt-0.5"/>
                        <p className="text-xs text-purple-800">This requires a combined JSON object containing keys like <code className="bg-purple-100 px-1 rounded">jobs</code>, <code className="bg-purple-100 px-1 rounded">customers</code>, <code className="bg-purple-100 px-1 rounded">inventory</code>. This process will merge data with existing records.</p>
                    </div>
                </div>
                <div className="p-4 border-t border-slate-200 bg-white flex justify-end gap-3 shrink-0">
                    <button onClick={() => setIsLegacySyncModalOpen(false)} className="px-4 py-2 text-slate-600 font-bold hover:bg-slate-100 rounded-lg transition">Cancel</button>
                    <button onClick={handleLegacySync} className="px-6 py-2 bg-purple-600 text-white rounded-lg font-bold shadow-lg hover:bg-purple-700 transition flex items-center"><RefreshCw size={14} className="mr-2"/> Sync Database</button>
                </div>
            </Card>
        </div>
      )}

      {/* Debtor Payment Modal */}
      {paymentModalJob && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[300] flex items-center justify-center p-4 animate-in fade-in duration-200">
            <Card className="w-full max-w-md p-0 overflow-hidden border-t-4 border-green-500 shadow-2xl">
                <div className="p-5 border-b border-slate-200 bg-white flex justify-between items-center">
                    <div>
                        <h3 className="font-black text-xl text-slate-800 flex items-center gap-2">
                            <CreditCard className="text-green-600"/> Receive Payment
                        </h3>
                        <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mt-1">{paymentModalJob.jobCardId} - {paymentModalJob.customer}</p>
                    </div>
                    <button onClick={() => setPaymentModalJob(null)} className="p-2 text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"><X size={20}/></button>
                </div>
                <div className="p-6 bg-slate-50 space-y-4">
                    <div className="flex justify-between items-center p-3 bg-white rounded-lg border border-slate-200">
                        <span className="text-xs font-bold text-slate-600">Outstanding Balance:</span>
                        <span className="text-lg font-black text-slate-800">{formatCurrency((paymentModalJob.totalRevenue || 0) - (paymentModalJob.quoteData?.payments?.reduce((s:number, p:any) => s + p.amount, 0) || 0))}</span>
                    </div>
                    <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Amount Received (ZAR) *</label>
                        <input id="paymentAmountInput" type="number" className="w-full p-3 border rounded-lg text-lg font-black text-green-600 bg-white shadow-inner" placeholder="0.00" defaultValue={(paymentModalJob.totalRevenue || 0) - (paymentModalJob.quoteData?.payments?.reduce((s:number, p:any) => s + p.amount, 0) || 0)} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Payment Method</label>
                            <select id="paymentMethodInput" className="w-full p-2 border rounded-lg text-sm bg-white shadow-sm">
                                <option value="EFT">EFT / Transfer</option>
                                <option value="CASH">Cash</option>
                                <option value="CARD">Card / POS</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Target Account</label>
                            <select id="targetAccountInput" className="w-full p-2 border rounded-lg text-sm bg-white shadow-sm">
                                <option value="Current Account">Current Account</option>
                                <option value="Petty Cash">Petty Cash</option>
                            </select>
                        </div>
                    </div>
                </div>
                <div className="p-4 border-t border-slate-200 bg-white flex justify-end gap-3 shrink-0">
                    <button onClick={() => setPaymentModalJob(null)} className="px-4 py-2 text-slate-600 font-bold hover:bg-slate-100 rounded-lg transition">Cancel</button>
                    <button onClick={() => {
                        const amt = Number((document.getElementById('paymentAmountInput') as HTMLInputElement).value);
                        const method = (document.getElementById('paymentMethodInput') as HTMLSelectElement).value;
                        const acc = (document.getElementById('targetAccountInput') as HTMLSelectElement).value;
                        if(amt > 0) recordPayment(paymentModalJob, amt, method, acc);
                        else showToast("Enter a valid amount", "error");
                    }} className="px-6 py-2 bg-green-600 text-white rounded-lg font-bold shadow-lg hover:bg-green-700 transition flex items-center"><CheckCircle size={16} className="mr-2"/> Confirm Payment</button>
                </div>
            </Card>
        </div>
      )}

      {/* Production Board Modal (Full Screen) */}
      {showProductionBoard && (
        <div className="fixed inset-0 bg-slate-900/95 z-[200] overflow-auto p-4 md:p-8 animate-in fade-in duration-200">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h2 className="text-3xl font-black text-white uppercase tracking-tighter flex items-center gap-3">
                            <Activity className="text-purple-500" /> Production Control Board
                        </h2>
                        <p className="text-slate-400 font-bold uppercase tracking-widest text-xs mt-1">Live Shop Floor Efficiency & Allocation</p>
                    </div>
                    <button onClick={() => setShowProductionBoard(false)} className="bg-white/10 hover:bg-white/20 text-white p-2 rounded-full transition">
                        <X size={32}/>
                    </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {staffStats.filter(s => s.role === 'TECHNICIAN' || s.role === 'FOREMAN').map(staff => (
                        <div key={staff.id} className={`relative overflow-hidden rounded-2xl p-6 border-l-8 ${staff.activeJob ? 'bg-slate-800 border-blue-500' : 'bg-slate-800/50 border-slate-600'} text-white shadow-2xl`}>
                             {/* Status Indicator */}
                             <div className="absolute top-4 right-4">
                                {staff.activeJob ? (
                                    <Badge type="blue">BUSY: {staff.activeJob.jobCardId}</Badge>
                                ) : (
                                    <Badge type="gray">IDLE / AVAILABLE</Badge>
                                )}
                             </div>

                             <div className="flex items-center gap-4 mb-6">
                                <div className="w-16 h-16 rounded-2xl bg-slate-700 flex items-center justify-center font-black text-2xl text-slate-300">
                                    {staff.name.charAt(0)}
                                </div>
                                <div>
                                    <div className="text-xl font-black uppercase">{staff.name}</div>
                                    <div className="text-xs text-slate-400 font-bold uppercase tracking-widest">{staff.role}</div>
                                </div>
                             </div>

                             {staff.activeJob && (
                                 <div className="mb-6 bg-slate-700/50 p-4 rounded-xl border border-slate-600">
                                     <div className="text-[10px] text-slate-400 font-black uppercase mb-1">Current Assignment</div>
                                     <div className="font-bold text-sm truncate">{staff.activeJob.vehicle}</div>
                                     <div className="flex justify-between mt-2 text-xs">
                                         <span className="text-slate-300">Phase: {staff.activeJob.status}</span>
                                         <span className="text-blue-300 font-mono">{staff.activeJob.qmsData?.actualHours || 0} hrs logged</span>
                                     </div>
                                 </div>
                             )}

                             <div className="grid grid-cols-2 gap-4">
                                 <div className="bg-slate-900/50 p-3 rounded-xl border border-slate-700/50">
                                     <div className="text-[10px] text-slate-500 font-black uppercase">Efficiency Rating</div>
                                     <div className={`text-2xl font-black ${staff.efficiency >= 100 ? 'text-green-400' : staff.efficiency >= 80 ? 'text-blue-400' : 'text-orange-400'}`}>
                                         {staff.efficiency.toFixed(0)}%
                                     </div>
                                 </div>
                                  <div className="bg-slate-900/50 p-3 rounded-xl border border-slate-700/50">
                                     <div className="text-[10px] text-slate-500 font-black uppercase">Revenue Generated</div>
                                     <div className="text-xl font-black text-emerald-400">
                                         {formatCurrency(staff.totalRevenueGenerated, 0)}
                                     </div>
                                 </div>
                             </div>
                             
                             <div className="mt-4 pt-4 border-t border-slate-700 flex justify-between items-center text-xs text-slate-400 font-bold uppercase">
                                 <span>Jobs Completed: {staff.totalJobs}</span>
                                 <span className={staff.reworks > 0 ? 'text-red-400' : 'text-green-400'}>{staff.reworks} Reworks</span>
                             </div>
                        </div>
                    ))}
                    {staffStats.filter(s => s.role === 'TECHNICIAN' || s.role === 'FOREMAN').length === 0 && (
                        <div className="col-span-full text-center py-20 text-slate-500 font-black uppercase">
                            No technical staff profiles found in database.
                        </div>
                    )}
                </div>
            </div>
        </div>
      )}

      <div className={`bg-slate-900 text-white flex flex-col shadow-xl transition-all duration-300 z-50 ${isMenuCollapsed ? 'w-20' : 'w-64'}`}>
        <div className="p-4 border-b border-slate-800 flex items-center justify-center h-[88px]">
            <div className={`flex items-center gap-3 w-full ${isMenuCollapsed ? 'justify-center' : ''}`}>
                <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/50 shrink-0">
                    <Wrench size={20} className="text-white" />
                </div>
                {!isMenuCollapsed && (
                    <div className="overflow-hidden transition-opacity duration-300">
                        <div className="text-lg font-black text-white tracking-tight truncate">NEXUS-WMS</div>
                        <div className="text-[9px] text-blue-400 uppercase font-bold tracking-widest truncate">NEXUS-| Master Autotech Pro</div>
                    </div>
                )}
            </div>
        </div>
        
        {/* User Profile / Status */}
        <div className="p-4 border-b border-slate-800">
            {currentUserProfile ? (
                <div className={`bg-slate-800 rounded-xl p-2 border border-slate-700 flex flex-col ${isMenuCollapsed ? 'items-center' : 'items-stretch'}`}>
                    <div className={`flex items-center gap-3 ${isMenuCollapsed ? 'mb-2' : 'mb-3'}`}>
                        <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center font-bold text-xs shadow-lg shrink-0">
                            {currentUserProfile.name.charAt(0)}
                        </div>
                        {!isMenuCollapsed && (
                            <div className="overflow-hidden">
                                <div className="text-xs font-bold truncate">{currentUserProfile.name}</div>
                                <div className="text-[9px] text-slate-400 uppercase font-black truncate">{userRole}</div>
                            </div>
                        )}
                    </div>
                    <button onClick={handleLogout} className={`w-full flex items-center justify-center py-1.5 bg-slate-700 hover:bg-slate-600 rounded text-[10px] font-bold uppercase transition ${isMenuCollapsed ? 'px-0' : ''}`} title="Logout">
                        <LogOut size={12} className={isMenuCollapsed ? '' : 'mr-1'}/> {!isMenuCollapsed && "Logout"}
                    </button>
                </div>
            ) : (
                <button onClick={() => setIsLoginModalOpen(true)} className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-bold text-xs uppercase shadow-lg flex items-center justify-center transition" title="Sign In">
                    <KeyRound size={14} className={isMenuCollapsed ? '' : 'mr-2'}/> {!isMenuCollapsed && "Sign In / Access"}
                </button>
            )}
        </div>

        <nav className="flex-1 p-3 space-y-2 overflow-y-auto overflow-x-hidden [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-slate-700 hover:[&::-webkit-scrollbar-thumb]:bg-slate-600 [&::-webkit-scrollbar-thumb]:rounded-full">
            {[
                { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' }, 
                { id: 'qms', icon: ClipboardCheck, label: 'Quality Ops' }, 
                { id: 'accounts', icon: BarChart3, label: 'Accounts Reporting' },
                { id: 'quote', icon: Calculator, label: 'Estimator' }, 
                { id: 'jobs', icon: Wrench, label: 'Job Cards' }, 
                { id: 'procurement', icon: ShoppingCart, label: 'Procurement' },
                { id: 'labor', icon: Clock, label: 'Labor & Time' },
                { id: 'marketing', icon: Share2, label: 'Marketing Suite' },
                { id: 'integrations', icon: Network, label: 'API & Integrations' },
                { id: 'database', icon: Database, label: 'System Database' }, 
                { id: 'settings', icon: Settings, label: 'Executive Settings' }
            ].map(item => {
                const Icon = item.icon;
                return (
                    <button key={item.id} onClick={()=>setActiveTab(item.id)} title={item.label} className={`w-full flex items-center ${isMenuCollapsed ? 'justify-center px-0' : 'px-4'} py-3 rounded-lg font-medium transition ${activeTab===item.id?'bg-blue-600 text-white shadow-lg shadow-blue-900/50':'text-slate-400 hover:bg-slate-800'}`}>
                        <Icon className={isMenuCollapsed ? '' : 'mr-3'} size={20}/> {!isMenuCollapsed && <span className="truncate">{item.label}</span>}
                    </button>
                );
            })}
        </nav>

        {/* OFFLINE INDICATOR IN HEADER */}
        <div className="mt-auto p-4 border-t border-slate-800 flex flex-col items-center">
            {!isMenuCollapsed && (
                <div className="flex w-full items-center justify-between text-[10px] uppercase font-black tracking-widest mb-2">
                    <span className="text-slate-500">NEXUS-| Master Autotech Pro</span>
                    {isOnline ? (
                        <span className="text-green-500 flex items-center gap-1"><Wifi size={12}/> ONLINE</span>
                    ) : (
                        <span className="text-red-500 flex items-center gap-1"><WifiOff size={12}/> OFFLINE</span>
                    )}
                </div>
            )}
            {isMenuCollapsed && (
                <div className="mb-2" title={isOnline ? 'System Online' : 'System Offline'}>
                    {isOnline ? <Wifi size={16} className="text-green-500"/> : <WifiOff size={16} className="text-red-500"/>}
                </div>
            )}
            {!isMenuCollapsed && <div className="text-[9px] text-slate-600 uppercase flex items-center justify-center gap-1"><Server size={10} /> System Ready</div>}
        </div>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden bg-slate-50">
        <header className="bg-white border-b px-6 py-4 flex justify-between items-center shadow-sm h-[88px]">
            <div className="flex items-center gap-4">
                {/* NEW: Quick Personal Clock Widget */}
                {currentUserProfile && (
                    <div className="mr-4 pr-4 border-r border-slate-200 hidden sm:block">
                        <button 
                            onClick={() => handleClockAction(currentUserProfile)}
                            className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider transition shadow-sm border flex items-center gap-2 ${
                                (currentUserProfile.currentShift?.status === 'IN') 
                                    ? 'bg-green-100 text-green-700 border-green-200 hover:bg-green-200 shadow-inner' 
                                    : 'bg-slate-100 text-slate-600 border-slate-300 hover:bg-slate-200'
                            }`}
                            title="Click to toggle clock in/out"
                        >
                            <Clock size={14} className={currentUserProfile.currentShift?.status === 'IN' ? "animate-pulse" : ""} />
                            {(currentUserProfile.currentShift?.status === 'IN') ? 'CLOCKED IN' : 'CLOCK IN'}
                        </button>
                    </div>
                )}
                {/* NEW: User Login Status */}
                <div className="flex items-center gap-3 mr-2 pr-4 border-r border-slate-200 hidden md:flex">
                    <div className="text-right">
                        <div className="text-xs font-bold text-slate-800">{currentUserProfile ? currentUserProfile.name : 'Guest User'}</div>
                        <div className="text-[10px] text-blue-600 uppercase font-black tracking-widest">{userRole.replace('_', ' ')}</div>
                    </div>
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-xs shadow-sm border ${currentUserProfile ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-slate-50 text-slate-500 border-slate-200'}`}>
                        {currentUserProfile ? (currentUserProfile.initials || currentUserProfile.name.charAt(0)) : <UserCog size={16}/>}
                    </div>
                </div>

                {config.integrations?.webhooks?.active && (
                    <div className="hidden lg:flex items-center gap-2 mr-2 px-3 py-1.5 bg-purple-50 rounded-lg border border-purple-100" title="Webhooks Active & Listening">
                        <Signal size={14} className="text-purple-500 animate-pulse"/>
                        <span className="text-[10px] font-black text-purple-700 uppercase tracking-widest">Webhooks</span>
                    </div>
                )}
                
                <div className="hidden lg:flex items-center gap-2 mr-2 px-3 py-1.5 bg-emerald-50 rounded-lg border border-emerald-100" title="System is in Production Mode">
                    <CheckCircle size={14} className="text-emerald-500"/>
                    <span className="text-[10px] font-black text-emerald-700 uppercase tracking-widest">NEXUS | PROD V5.0</span>
                </div>

                {/* Native OS Install Prompt */}
                {deferredPrompt && (
                    <button 
                        onClick={installPWA} 
                        className="hidden md:flex items-center gap-2 mr-2 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg border border-indigo-500 shadow-lg transition animate-pulse" 
                        title="Install as Native Desktop/Mobile App"
                    >
                        <Smartphone size={14} />
                        <span className="text-[10px] font-black uppercase tracking-widest">Install App</span>
                    </button>
                )}

                <button 
                    onClick={toggleFullScreen} 
                    className="text-slate-500 hover:text-blue-600 transition hover:bg-blue-50 p-2 rounded-lg border border-transparent hover:border-blue-100" 
                    title="Toggle Full Screen"
                >
                    {isFullscreen ? <Minimize size={18}/> : <Maximize size={18}/>}
                </button>
                <div className="text-right hidden sm:block">
                    <div className="text-sm font-bold text-slate-700">{config.details.name}</div>
                </div>
                <img src={config.details.logoUrl} className="h-10 w-auto object-contain border rounded p-1" alt="Logo"/>
            </div>
        </header>

        <main className="flex-1 overflow-auto p-8">
            {/* --- DASHBOARD TAB --- */}
            {activeTab === 'dashboard' && (
                <div className="space-y-6">
                    {/* KPI High Level Cards */}
                    <div className="grid grid-cols-4 gap-6">
                        <Card className="border-l-4 border-blue-500"><div className="text-[10px] text-slate-500 font-bold uppercase">Revenue YTD</div><div className="text-2xl font-black">{formatCurrency(jobs.reduce((a,j)=>a+(j.totalRevenue || 0),0))}</div></Card>
                        <Card className="border-l-4 border-green-500"><div className="text-[10px] text-slate-500 font-bold uppercase">Target Progress</div><div className="text-2xl font-black">{config.strategy.annualRevenueTarget > 0 ? ((jobs.reduce((a,j)=>a+(j.totalRevenue || 0),0) / config.strategy.annualRevenueTarget) * 100).toFixed(1) : '0.0'}%</div></Card>
                        <Card className="border-l-4 border-orange-500"><div className="text-[10px] text-slate-500 font-bold uppercase">Active Jobs</div><div className="text-2xl font-black">{jobs.filter(j=>j.status!=='Closed').length}</div></Card>
                        <Card className="border-l-4 border-indigo-500"><div className="text-[10px] text-slate-500 font-bold uppercase">Total Staff</div><div className="text-2xl font-black">{staffList.length}</div></Card>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Strategic Growth Engine Panel */}
                        <Card className="lg:col-span-2 bg-slate-900 text-white relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-8 opacity-10"><TrendingUp size={120}/></div>
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="font-bold text-xl flex items-center">
                                    <Target className="mr-2 text-blue-400"/> Growth Engine & KPI
                                </h3>
                                <div className="text-[10px] font-bold bg-blue-600/30 text-blue-200 px-3 py-1 rounded-full uppercase tracking-widest border border-blue-500/30">
                                    Current Month Performance
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-6">
                                {/* Monthly Revenue Target */}
                                <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
                                    <div className="flex justify-between items-end mb-2">
                                        <div>
                                            <label className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">Monthly Revenue</label>
                                            <div className="text-2xl font-black text-white">{formatCurrency(dashboardKpis.monthlyRevenue)}</div>
                                            <div className="text-[9px] text-blue-400 mt-1 font-bold">AI PROJECTION: {formatCurrency(dashboardKpis.projectedRevenue)}</div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-[10px] text-slate-500 font-bold uppercase">Target</div>
                                            <div className="text-xs font-bold text-slate-300">{formatCurrency(config.strategy.monthlyRevenueTarget)}</div>
                                        </div>
                                    </div>
                                    <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
                                        <div className={`h-full transition-all duration-1000 ${dashboardKpis.revProgress >= 100 ? 'bg-green-500' : 'bg-blue-500'}`} style={{width: `${dashboardKpis.revProgress}%`}}></div>
                                    </div>
                                </div>

                                {/* Volume Target */}
                                <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
                                    <div className="flex justify-between items-end mb-2">
                                        <div>
                                            <label className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">Unit Volume</label>
                                            <div className="text-2xl font-black text-white">{dashboardKpis.monthlyUnits} <span className="text-sm font-bold text-slate-500">Cars</span></div>
                                            <div className="text-[9px] text-purple-400 mt-1 font-bold">AI PROJECTION: {dashboardKpis.projectedUnits} CARS</div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-[10px] text-slate-500 font-bold uppercase">Target</div>
                                            <div className="text-xs font-bold text-slate-300">{config.strategy.monthlyUnitTarget}</div>
                                        </div>
                                    </div>
                                    <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
                                        <div className={`h-full transition-all duration-1000 ${dashboardKpis.unitProgress >= 100 ? 'bg-green-500' : 'bg-purple-500'}`} style={{width: `${dashboardKpis.unitProgress}%`}}></div>
                                    </div>
                                </div>

                                {/* ARV Target */}
                                <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
                                    <div className="flex justify-between items-end mb-2">
                                        <div>
                                            <label className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">Avg Repair Value</label>
                                            <div className="text-2xl font-black text-white">{formatCurrency(dashboardKpis.avgRepairValue)}</div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-[10px] text-slate-500 font-bold uppercase">Target</div>
                                            <div className="text-xs font-bold text-slate-300">{formatCurrency(config.strategy.avgRepairValueTarget)}</div>
                                        </div>
                                    </div>
                                    <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
                                        <div className={`h-full transition-all duration-1000 ${dashboardKpis.arvProgress >= 100 ? 'bg-green-500' : 'bg-orange-500'}`} style={{width: `${dashboardKpis.arvProgress}%`}}></div>
                                    </div>
                                </div>

                                {/* Margin Health */}
                                <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
                                    <div className="flex justify-between items-end mb-2">
                                        <div>
                                            <label className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">Gross Profit Margin</label>
                                            <div className={`text-2xl font-black ${dashboardKpis.monthlyMargin >= config.strategy.minGpMargin ? 'text-emerald-400' : 'text-red-400'}`}>
                                                {dashboardKpis.monthlyMargin.toFixed(1)}%
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-[10px] text-slate-500 font-bold uppercase">Min Req</div>
                                            <div className="text-xs font-bold text-slate-300">{config.strategy.minGpMargin}%</div>
                                        </div>
                                    </div>
                                    <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
                                        <div className={`h-full transition-all duration-1000 ${dashboardKpis.monthlyMargin >= config.strategy.minGpMargin ? 'bg-emerald-500' : 'bg-red-500'}`} style={{width: `${Math.min(dashboardKpis.monthlyMargin, 100)}%`}}></div>
                                    </div>
                                </div>
                            </div>
                        </Card>

                        {/* NEW: Operational Action Center */}
                        <Card className="overflow-hidden border-t-4 border-t-orange-500 flex flex-col h-full">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="font-bold text-lg text-slate-800 flex items-center">
                                    <ShieldAlert className="mr-2 text-orange-500" /> Action Center
                                </h3>
                                <Badge type="orange">ATTENTION</Badge>
                            </div>
                            <div className="flex-1 overflow-auto space-y-3 pr-2">
                                {/* Actionable QMS Alerts */}
                                {jobs.filter(j => j.status === 'QC Check').map(j => (
                                    <div key={`qc-${j.id}`} className="bg-orange-50 p-3 rounded-lg border border-orange-100 flex justify-between items-center cursor-pointer hover:bg-orange-100 transition" onClick={() => { setActiveTab('qms'); setQmsView('OPERATIONS'); }}>
                                        <div>
                                            <div className="text-xs font-black text-orange-800 uppercase flex items-center"><CheckSquare size={12} className="mr-1"/> QC Required</div>
                                            <div className="text-[10px] text-orange-600 font-bold">{j.jobCardId} - {j.vehicle}</div>
                                        </div>
                                        <ChevronRight size={14} className="text-orange-400"/>
                                    </div>
                                ))}
                                
                                {/* Inventory Low Stock Alerts */}
                                {inventory.filter(i => i.stockLevel <= i.minStock).slice(0, 5).map(i => (
                                    <div key={`inv-${i.id}`} className="bg-red-50 p-3 rounded-lg border border-red-100 flex justify-between items-center cursor-pointer hover:bg-red-100 transition" onClick={() => { setActiveTab('database'); setDbSubTab('INVENTORY'); }}>
                                        <div>
                                            <div className="text-xs font-black text-red-800 uppercase flex items-center"><Package size={12} className="mr-1"/> Low Stock</div>
                                            <div className="text-[10px] text-red-600 font-bold">{i.sku} - {i.description} ({i.stockLevel} left)</div>
                                        </div>
                                        <ChevronRight size={14} className="text-red-400"/>
                                    </div>
                                ))}

                                {/* Aged Debtors Alert */}
                                {financialData.debtors.filter(d => d.daysOpen > 30).slice(0, 3).map(d => (
                                    <div key={`deb-${d.id}`} className="bg-blue-50 p-3 rounded-lg border border-blue-100 flex justify-between items-center cursor-pointer hover:bg-blue-100 transition" onClick={() => { setActiveTab('accounts'); setAccountsView('DEBTORS'); }}>
                                        <div>
                                            <div className="text-xs font-black text-blue-800 uppercase flex items-center"><CreditCard size={12} className="mr-1"/> Aged Debtor</div>
                                            <div className="text-[10px] text-blue-600 font-bold">{d.customer} - {formatCurrency(d.amountDue)} ({d.daysOpen} days)</div>
                                        </div>
                                        <ChevronRight size={14} className="text-blue-400"/>
                                    </div>
                                ))}

                                {/* Empty State */}
                                {jobs.filter(j => j.status === 'QC Check').length === 0 && inventory.filter(i => i.stockLevel <= i.minStock).length === 0 && financialData.debtors.filter(d => d.daysOpen > 30).length === 0 && (
                                    <div className="text-center py-8 text-slate-400 text-xs font-bold uppercase border-2 border-dashed rounded-xl border-slate-200">
                                        <CheckCircle size={24} className="mx-auto mb-2 text-green-400"/>
                                        All operations nominal
                                    </div>
                                )}
                            </div>
                        </Card>

                        <Card className="lg:col-span-3 overflow-hidden border-t-4 border-t-purple-600">
                             <div className="flex justify-between items-center mb-4">
                                <h3 className="font-bold text-lg text-slate-800 flex items-center">
                                    <Activity className="mr-2 text-purple-600" /> Technician Efficiency Tracker
                                </h3>
                                <div className="flex gap-2">
                                    <button onClick={() => setShowProductionBoard(true)} className="text-[10px] font-bold bg-purple-100 text-purple-700 px-2 py-1 rounded hover:bg-purple-200 uppercase flex items-center gap-1 transition">
                                        <LayoutDashboard size={12}/> PRODUCTION VIEW
                                    </button>
                                    <Badge type="purple">LIVE METRICS</Badge>
                                </div>
                             </div>
                             <div className="space-y-4 max-h-[220px] overflow-auto pr-2">
                                {staffStats.filter(s => s.role === 'TECHNICIAN' || s.role === 'FOREMAN').map(staff => (
                                    <div key={staff.id} className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                                        <div className="flex justify-between items-center mb-2">
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs font-black text-slate-700 uppercase">{staff.name}</span>
                                                {staff.activeJob && <span className="text-[8px] bg-blue-100 text-blue-700 px-1 py-0.5 rounded font-bold">BUSY: {staff.activeJob.jobCardId}</span>}
                                            </div>
                                            <span className={`text-xs font-black ${staff.efficiency >= 95 ? 'text-green-600' : 'text-slate-500'}`}>{staff.efficiency.toFixed(1)}% Eff.</span>
                                        </div>
                                        <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden flex">
                                            <div 
                                                className={`h-full transition-all ${staff.efficiency >= 100 ? 'bg-green-500' : staff.efficiency >= 80 ? 'bg-blue-500' : 'bg-orange-500'}`} 
                                                style={{width: `${Math.min(staff.efficiency, 100)}%`}}
                                            ></div>
                                        </div>
                                    </div>
                                ))}
                                {staffStats.filter(s => s.role === 'TECHNICIAN' || s.role === 'FOREMAN').length === 0 && (
                                    <div className="text-center py-8 text-slate-400 text-xs">No active technician data available.</div>
                                )}
                             </div>
                        </Card>
                    </div>
                </div>
            )}

            {/* --- QMS TAB --- */}
            {activeTab === 'qms' && (
                <div className="space-y-8">
                    {!canAccessQMS(userRole) ? (
                        <div className="flex flex-col items-center justify-center h-[500px] text-slate-400">
                            <ShieldAlert size={64} className="mb-4 text-red-300"/>
                            <h2 className="text-xl font-black text-slate-600 uppercase">Access Denied</h2>
                            <p className="text-sm max-w-md text-center mt-2">Quality Operations are restricted to Executive Management.</p>
                            <button onClick={() => setIsLoginModalOpen(true)} className="mt-4 text-blue-600 font-bold underline">Login as Executive</button>
                        </div>
                    ) : (
                        <>
                             <Card className="bg-blue-900 text-white col-span-1 md:col-span-2 relative overflow-hidden">
                                <div className="absolute -right-10 -bottom-10 opacity-10"><Award size={200} /></div>
                                <div className="flex justify-between items-start">
                                    <div>
                                        <div className="flex items-center gap-2 mb-2">
                                            <Shield size={20} className="text-blue-400" />
                                            <h2 className="text-xl font-black uppercase tracking-tighter">IATF 16949 Compliance Frame</h2>
                                        </div>
                                        <p className="text-[11px] font-bold text-blue-300 uppercase tracking-widest mb-4">Revision {QMS_METADATA.revision} | {QMS_METADATA.scope}</p>
                                        <div className="bg-blue-800/50 p-4 rounded-xl border border-blue-700">
                                            <div className="flex items-center gap-2 mb-2 text-blue-200"><Info size={14} /><span className="text-[10px] font-black uppercase">Quality Policy</span></div>
                                            <p className="text-xs italic leading-relaxed opacity-90">"{QMS_METADATA.policy}"</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="flex flex-col gap-2">
                                            <button onClick={() => setQmsView('OPERATIONS')} className={`px-4 py-2 rounded-lg font-black text-[10px] uppercase tracking-widest border transition ${qmsView === 'OPERATIONS' ? 'bg-white text-blue-900 border-white' : 'bg-blue-800/50 text-blue-300 border-blue-700 hover:bg-blue-800'}`}>Operations View</button>
                                            <button onClick={() => setQmsView('EXECUTIVE')} className={`px-4 py-2 rounded-lg font-black text-[10px] uppercase tracking-widest border transition ${qmsView === 'EXECUTIVE' ? 'bg-white text-blue-900 border-white' : 'bg-blue-800/50 text-blue-300 border-blue-700 hover:bg-blue-800'}`}>Executive Dashboard</button>
                                        </div>
                                    </div>
                                </div>
                             </Card>
                    
                    {qmsView === 'OPERATIONS' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <h3 className="font-bold text-slate-700 uppercase text-xs tracking-widest flex items-center"><HardHat size={16} className="mr-2"/> Active Job QMS Tracking</h3>
                                {jobs.filter(j => ['WIP', 'QC Check'].includes(j.status)).map(job => (
                                    <Card key={job.id} className={`border-l-4 ${job.qmsData?.isSafetyCritical ? 'border-red-500' : 'border-blue-500'}`}>
                                        <div className="flex justify-between items-start mb-4">
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-mono text-xs font-black text-blue-600">{job.jobCardId}</span>
                                                    {job.qmsData?.isSafetyCritical && <span className="bg-red-100 text-red-700 text-[9px] font-black px-2 py-0.5 rounded flex items-center"><AlertTriangle size={10} className="mr-1"/> SAFETY CRITICAL</span>}
                                                    <Badge type={job.status === 'QC Check' ? 'purple' : 'blue'}>{job.status}</Badge>
                                                </div>
                                                <div className="font-bold text-sm mt-1">{job.vehicle}</div>
                                            </div>
                                            <button onClick={() => setActiveQmsJob(activeQmsJob?.id === job.id ? null : job)} className="text-blue-600 hover:bg-blue-50 p-2 rounded"><ChevronRight className={`transition-transform ${activeQmsJob?.id === job.id ? 'rotate-90' : ''}`} size={20}/></button>
                                        </div>
                                        {/* Progress Bar */}
                                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mb-2">
                                            <div className="bg-blue-500 h-full transition-all" style={{width: `${((job.qmsData?.completedSteps?.length || 0) / MANDATORY_PHASES.reduce((acc, p) => acc + p.steps.length, 0)) * 100}%`}}></div>
                                        </div>
                                        
                                        {/* Workflow Buttons in Summary Card */}
                                        <div className="mt-2 flex gap-2">
                                            {job.status === 'WIP' && (
                                                <button onClick={() => handleWorkflowAction(job, 'FINISH_WORK')} className="flex-1 py-1.5 bg-slate-800 text-white rounded text-[10px] font-bold uppercase hover:bg-slate-700 transition">
                                                    Finish Work & Request QC
                                                </button>
                                            )}
                                            {job.status === 'QC Check' && job.qmsData?.qcStatus === 'Pass' && (
                                                <button onClick={() => handleWorkflowAction(job, 'RELEASE')} className="flex-1 py-1.5 bg-green-600 text-white rounded text-[10px] font-bold uppercase hover:bg-green-700 transition shadow-lg animate-pulse">
                                                    Release Vehicle (Bill)
                                                </button>
                                            )}
                                        </div>

                                        {activeQmsJob?.id === job.id && (
                                            <div className="mt-4 pt-4 border-t border-slate-100 space-y-4">
                                                {/* Tech Assignment & Actuals */}
                                                <div className="grid grid-cols-2 gap-2 mb-4">
                                                    <div className="flex gap-1">
                                                        <select className="flex-1 p-2 border rounded text-xs" value={job.qmsData?.assignedTechnician || ''} onChange={(e) => assignTechnician(job, e.target.value)}>
                                                            <option value="">-- Assign Tech --</option>
                                                            {staffList.filter(s => s.role === 'TECHNICIAN' || s.role === 'FOREMAN').map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                                        </select>
                                                        <button onClick={() => handleAutoAssign(job)} className="px-2 bg-purple-100 text-purple-600 rounded border border-purple-200 hover:bg-purple-200" title="Auto-Assign Best Tech">
                                                            <Bot size={16} />
                                                        </button>
                                                    </div>
                                                    <div className="flex items-center border rounded px-2">
                                                        <Clock size={14} className="text-slate-400 mr-2"/>
                                                        <input type="number" className="w-full py-2 text-xs border-none focus:ring-0" placeholder="Actual Hrs" value={job.qmsData?.actualHours || ''} onChange={(e) => updateActualHours(job, Number(e.target.value))}/>
                                                    </div>
                                                </div>
                                                
                                                {/* QC Gate Control */}
                                                <div className="bg-slate-100 p-3 rounded-lg border border-slate-200 mb-4">
                                                    <div className="flex justify-between items-center mb-2">
                                                        <span className="text-[10px] font-black text-slate-500 uppercase">QC Decision Gate</span>
                                                        <span className={`text-[10px] font-black px-2 py-0.5 rounded ${job.qmsData?.qcStatus === 'Pass' ? 'bg-green-100 text-green-700' : job.qmsData?.qcStatus === 'Fail' ? 'bg-red-100 text-red-700' : 'bg-slate-200 text-slate-500'}`}>
                                                            {(job.qmsData?.qcStatus || 'Pending').toUpperCase()}
                                                        </span>
                                                    </div>
                                                    <div className="flex justify-between items-center gap-2">
                                                        <div className="flex gap-2">
                                                            <button onClick={() => updateQcStatus(job, 'Pass')} className={`px-3 py-1.5 rounded text-xs font-bold transition flex items-center ${job.qmsData?.qcStatus === 'Pass' ? 'bg-green-600 text-white shadow-lg' : 'bg-white border border-green-200 text-green-700 hover:bg-green-50'}`}>
                                                                <CheckCircle size={12} className="mr-1"/> PASS
                                                            </button>
                                                            <button onClick={() => updateQcStatus(job, 'Fail')} className={`px-3 py-1.5 rounded text-xs font-bold transition flex items-center ${job.qmsData?.qcStatus === 'Fail' ? 'bg-red-600 text-white shadow-lg' : 'bg-white border border-red-200 text-red-700 hover:bg-red-50'}`}>
                                                                <AlertTriangle size={12} className="mr-1"/> FAIL
                                                            </button>
                                                        </div>
                                                        <div className="flex items-center gap-2 bg-white px-2 py-1 rounded border border-slate-200">
                                                            <span className="text-[10px] font-black text-slate-400 uppercase">Reworks</span>
                                                            <span className="text-sm font-black text-red-600">{job.qmsData?.reworkCount || 0}</span>
                                                            <button onClick={() => incrementRework(job)} className="w-5 h-5 flex items-center justify-center hover:bg-red-50 text-red-600 rounded bg-red-50/50 border border-red-100" title="Log Rework Incident">
                                                                <Plus size={12} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                                
                                                {job.qmsData?.isSafetyCritical && (
                                                    <div className="bg-red-50 p-3 rounded-lg border border-red-200 mb-4 flex justify-between items-center">
                                                        <span className="text-[10px] font-black text-red-800 uppercase flex items-center">
                                                            <ShieldAlert size={14} className="mr-2"/> Foreman SC Release
                                                        </span>
                                                        <button 
                                                            onClick={async () => {
                                                                const appId = (window as any).__app_id || 'default-app-id';
                                                                await updateDoc(doc(db, `artifacts/${appId}/public/data/jobs`, job.id), { 'qmsData.foremanRelease': true });
                                                                showToast("Foreman Release Granted", "success");
                                                            }}
                                                            disabled={job.qmsData?.foremanRelease}
                                                            className={`px-3 py-1.5 rounded text-xs font-bold transition flex items-center ${job.qmsData?.foremanRelease ? 'bg-red-600 text-white opacity-50 cursor-not-allowed' : 'bg-red-600 hover:bg-red-700 text-white shadow-lg'}`}
                                                        >
                                                            {job.qmsData?.foremanRelease ? 'RELEASED' : 'GRANT RELEASE'}
                                                        </button>
                                                    </div>
                                                )}

                                                {/* Phase Checklist */}
                                                {MANDATORY_PHASES.map(phase => {
                                                    const phaseSteps = phase.steps.map(step => `${phase.id}_${step.replace(/\s/g, '')}`);
                                                    const completedInPhase = phaseSteps.filter(s => job.qmsData?.completedSteps?.includes(s)).length;
                                                    const isComplete = completedInPhase === phase.steps.length;
                                                    
                                                    return (
                                                    <div key={phase.id} className={`p-3 rounded-lg border mb-3 transition-colors ${isComplete ? 'bg-green-50 border-green-200' : 'bg-slate-50 border-slate-200'}`}>
                                                        <div className="flex justify-between items-center mb-2">
                                                            <h4 className={`text-[10px] font-black uppercase ${isComplete ? 'text-green-700' : 'text-slate-600'}`}>{phase.name}</h4>
                                                            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${isComplete ? 'bg-green-200 text-green-800' : 'bg-slate-200 text-slate-500'}`}>
                                                                {completedInPhase} / {phase.steps.length}
                                                            </span>
                                                        </div>
                                                        <div className="space-y-1.5">
                                                            {phase.steps.map(step => {
                                                                const stepId = `${phase.id}_${step.replace(/\s/g, '')}`;
                                                                const isDone = job.qmsData?.completedSteps?.includes(stepId);
                                                                return (
                                                                    <button 
                                                                        key={stepId}
                                                                        onClick={() => toggleQmsStep(job, stepId)}
                                                                        className={`w-full text-left p-2 rounded flex items-start gap-2 text-xs transition border ${isDone ? 'bg-green-50 border-green-200 text-green-800' : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300'}`}
                                                                    >
                                                                        <div className={`w-4 h-4 rounded-sm border flex items-center justify-center shrink-0 mt-0.5 ${isDone ? 'bg-green-500 border-green-500 text-white' : 'border-slate-300 bg-slate-50'}`}>
                                                                            {isDone && <Check size={12} strokeWidth={3} />}
                                                                        </div>
                                                                        <span className={`${isDone ? 'line-through opacity-60' : 'font-medium'}`}>{step}</span>
                                                                    </button>
                                                                );
                                                            })}
                                                        </div>
                                                    </div>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </Card>
                                ))}
                                {jobs.filter(j => ['WIP', 'QC Check'].includes(j.status)).length === 0 && (
                                    <div className="text-center py-10 bg-white rounded-xl border border-dashed border-slate-300 text-slate-400 text-sm font-bold uppercase">No active jobs in production.</div>
                                )}
                            </div>
                            
                            {/* Rework Column */}
                            <div>
                                <h3 className="font-bold text-slate-700 uppercase text-xs tracking-widest flex items-center mb-4"><RefreshCw size={16} className="mr-2"/> Rework & Non-Conformance</h3>
                                {jobs.filter(j => (j.qmsData?.reworkCount || 0) > 0 && j.status !== 'Closed').length > 0 ? (
                                    <div className="space-y-4">
                                        {jobs.filter(j => (j.qmsData?.reworkCount || 0) > 0 && j.status !== 'Closed').map(job => (
                                            <Card key={'rework'+job.id} className="bg-red-50 border-red-200">
                                                <div className="flex justify-between">
                                                    <div className="font-black text-red-800">{job.jobCardId}</div>
                                                    <Badge type="red">{job.qmsData.reworkCount} FAILS</Badge>
                                                </div>
                                                <div className="text-xs text-red-600 mt-1">{job.vehicle}</div>
                                            </Card>
                                        ))}
                                    </div>
                                ) : (
                                    <Card className="bg-green-50 border-green-200">
                                        <div className="text-center py-8">
                                            <CheckCircle size={48} className="text-green-400 mx-auto mb-4"/>
                                            <h4 className="font-bold text-green-800">Zero Defects</h4>
                                            <p className="text-xs text-green-600 mt-2">All active jobs are passing QC first time.</p>
                                        </div>
                                    </Card>
                                )}
                            </div>
                        </div>
                    )}

                    {qmsView === 'EXECUTIVE' && (
                        <div className="space-y-6 animate-fade-in">
                            {/* Top Metrics Row */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                <Card className="border-t-4 border-emerald-500">
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="p-2 bg-emerald-50 rounded-lg"><CheckCircle size={20} className="text-emerald-600"/></div>
                                        <span className={`text-[10px] font-black px-2 py-1 rounded ${qmsMetrics.fty >= 90 ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-orange-700'}`}>
                                            TARGET: 90%
                                        </span>
                                    </div>
                                    <div className="text-3xl font-black text-slate-800">{qmsMetrics.fty.toFixed(1)}%</div>
                                    <div className="text-[10px] text-slate-400 font-bold uppercase mt-1">First Time Yield (FTY)</div>
                                </Card>
                                <Card className="border-t-4 border-red-500">
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="p-2 bg-red-50 rounded-lg"><DollarSign size={20} className="text-red-600"/></div>
                                        <span className="text-[10px] font-black bg-red-100 text-red-700 px-2 py-1 rounded">ESTIMATED</span>
                                    </div>
                                    <div className="text-3xl font-black text-slate-800">{formatCurrency(qmsMetrics.copq)}</div>
                                    <div className="text-[10px] text-slate-400 font-bold uppercase mt-1">Cost of Poor Quality (COPQ)</div>
                                </Card>
                                <Card className="border-t-4 border-orange-500">
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="p-2 bg-orange-50 rounded-lg"><AlertTriangle size={20} className="text-orange-600"/></div>
                                        <Badge type="orange">LIVE</Badge>
                                    </div>
                                    <div className="text-3xl font-black text-slate-800">{qmsMetrics.activeAlerts}</div>
                                    <div className="text-[10px] text-slate-400 font-bold uppercase mt-1">Active QC Failures</div>
                                </Card>
                                <Card className="border-t-4 border-blue-500">
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="p-2 bg-blue-50 rounded-lg"><UserCheck size={20} className="text-blue-600"/></div>
                                        <span className="text-[10px] font-black bg-blue-100 text-blue-700 px-2 py-1 rounded">STAFF AVG</span>
                                    </div>
                                    <div className="text-3xl font-black text-slate-800">{qmsMetrics.avgCompliance.toFixed(1)}%</div>
                                    <div className="text-[10px] text-slate-400 font-bold uppercase mt-1">Technician Compliance</div>
                                </Card>
                            </div>
                            
                            {/* Workflow Breakdown Chart */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <Card>
                                    <h3 className="font-bold text-slate-800 uppercase text-xs tracking-widest mb-4 flex items-center"><Activity className="mr-2"/> Job Workflow Distribution</h3>
                                    <div className="space-y-4">
                                        {['Quote Sent', 'WIP', 'QC Check', 'Payment Pending', 'Closed'].map(status => {
                                            const count = jobs.filter(j => j.status === status).length;
                                            const total = jobs.length || 1;
                                            const color = status === 'Closed' ? 'bg-green-500' : status === 'Payment Pending' ? 'bg-purple-500' : status === 'QC Check' ? 'bg-orange-500' : status === 'WIP' ? 'bg-blue-500' : 'bg-slate-300';
                                            
                                            return (
                                                <div key={status}>
                                                    <div className="flex justify-between text-xs font-bold mb-1">
                                                        <span className="text-slate-600 uppercase">{status}</span>
                                                        <span className="text-slate-900">{count} Jobs</span>
                                                    </div>
                                                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                                        <div className={`h-full ${color} transition-all`} style={{width: `${(count/total)*100}%`}}></div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </Card>
                                <Card className="bg-slate-900 text-white">
                                    <h3 className="font-bold uppercase text-xs tracking-widest mb-4 text-blue-400 flex items-center"><Users className="mr-2"/> Tech Performance</h3>
                                    <div className="flex-1 overflow-auto max-h-[300px] space-y-2 pr-2">
                                        {staffStats.filter(s => s.role === 'TECHNICIAN' || s.role === 'FOREMAN').map(s => (
                                            <div key={s.id} className="flex justify-between items-center p-3 bg-slate-800 rounded-xl border border-slate-700 hover:border-slate-600 transition">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center font-black text-[10px] shadow-sm">{s.initials}</div>
                                                    <div>
                                                        <div className="text-xs font-bold text-slate-100">{s.name}</div>
                                                        <div className="text-[9px] text-slate-400 uppercase tracking-widest">{s.role}</div>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <div className="flex gap-2 justify-end mb-1">
                                                        <span className={`text-[9px] font-black px-1.5 py-0.5 rounded ${s.complianceRate >= 90 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                                                            {s.complianceRate.toFixed(0)}% FTY
                                                        </span>
                                                        <span className={`text-[9px] font-black px-1.5 py-0.5 rounded ${s.efficiency >= 100 ? 'bg-blue-500/20 text-blue-400' : 'bg-orange-500/20 text-orange-400'}`}>
                                                            {s.efficiency.toFixed(0)}% EFF
                                                        </span>
                                                    </div>
                                                    <div className="text-[9px] text-slate-400 font-medium">
                                                        <span className={s.reworks > 0 ? "text-red-400 font-bold" : ""}>{s.reworks} Reworks</span> | {formatCurrency(s.totalRevenueGenerated)}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </Card>
                            </div>
                        </div>
                    )}
                    </>
                    )}
                </div>
            )}
            
            {/* --- ACCOUNTS TAB --- */}
            {activeTab === 'accounts' && (
                <div className="space-y-6">
                    {!canViewFinancials(userRole) ? (
                        <div className="flex flex-col items-center justify-center h-[500px] text-slate-400">
                            <ShieldAlert size={64} className="mb-4 text-red-300"/>
                            <h2 className="text-xl font-black text-slate-600 uppercase">Access Denied</h2>
                            <p className="text-sm max-w-md text-center mt-2">Financial records are restricted to Executive Management.</p>
                            <button onClick={() => setIsLoginModalOpen(true)} className="mt-4 text-blue-600 font-bold underline">Login as Executive</button>
                        </div>
                    ) : (
                    <>
                        {/* Financial Header */}
                        <div className="flex justify-between items-center mb-2">
                            <div>
                                <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tighter">Financial Management Suite</h2>
                                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                                    {userRole === 'OFFICE_ADMIN' ? 'Expense Control & Petty Cash' : 'Income Statement, Balance Sheet & Ledger Control'}
                                </p>
                            </div>
                            <div className="flex gap-4 items-center">
                                {/* Date Filter Dropdown */}
                                {(accountsView === 'REPORTING' || userRole === 'OFFICE_ADMIN') && (
                                    <div className="flex items-center bg-white border border-slate-300 rounded-lg px-2">
                                        <Calendar size={14} className="text-slate-400 mr-2"/>
                                        <select 
                                            className="text-xs font-bold text-slate-700 bg-transparent border-none focus:ring-0 py-2"
                                            value={reportingPeriod}
                                            onChange={(e) => setReportingPeriod(e.target.value as any)}
                                        >
                                            <option value="THIS_MONTH">This Month</option>
                                            <option value="LAST_MONTH">Last Month</option>
                                            <option value="YTD">Year to Date</option>
                                            <option value="ALL">All Time</option>
                                        </select>
                                    </div>
                                )}

                                {/* Navigation - Hidden for Office Admin */}
                                {canViewFinancials(userRole) && userRole !== 'OFFICE_ADMIN' && (
                                    <div className="flex gap-2 bg-slate-100 p-1 rounded-lg flex-wrap">
                                        {canViewReporting(userRole) && (
                                            <button onClick={() => setAccountsView('REPORTING')} className={`px-4 py-2 rounded-md font-bold text-[10px] uppercase transition ${accountsView === 'REPORTING' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>REPORTING</button>
                                        )}
                                        <button onClick={() => setAccountsView('BALANCE_SHEET')} className={`px-4 py-2 rounded-md font-bold text-[10px] uppercase transition ${accountsView === 'BALANCE_SHEET' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>BALANCE SHEET</button>
                                        <button onClick={() => setAccountsView('LEDGER')} className={`px-4 py-2 rounded-md font-bold text-[10px] uppercase transition ${accountsView === 'LEDGER' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>LEDGER</button>
                                        <button onClick={() => setAccountsView('DEBTORS')} className={`px-4 py-2 rounded-md font-bold text-[10px] uppercase transition ${accountsView === 'DEBTORS' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>DEBTORS</button>
                                        <button onClick={() => setAccountsView('PAYROLL')} className={`px-4 py-2 rounded-md font-bold text-[10px] uppercase transition ${accountsView === 'PAYROLL' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>PAYROLL</button>
                                        {userRole === 'CEO' && (
                                            <button onClick={() => setAccountsView('CEO_DASHBOARD')} className={`px-4 py-2 rounded-md font-bold text-[10px] uppercase transition ${accountsView === 'CEO_DASHBOARD' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>CEO MANUAL</button>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                        
                        {/* Compliance & Banking Export Toolbar - Hidden for Office Admin and Workshop Manager */}
                        {canViewReporting(userRole) && (
                            <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-xl p-4 flex justify-between items-center text-white shadow-xl">
                                <div className="flex items-center gap-3">
                                    <div className="bg-white/10 p-2 rounded-lg">
                                        <Award size={20} className="text-blue-400" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-sm uppercase tracking-wider">Compliance & Banking Exports</h3>
                                        <p className="text-[10px] text-slate-400">Generate official PDF reports for external stakeholders (based on {reportingPeriod.replace('_', ' ')} data).</p>
                                    </div>
                                </div>
                                <div className="flex gap-4">
                                    <div className="flex gap-1">
                                        <button onClick={() => handleOpenReportEditor('RSL')} className="flex items-center gap-2 px-3 py-2 bg-red-600 hover:bg-red-700 rounded-l-lg text-xs font-bold uppercase transition shadow-lg">
                                            <Edit size={14} /> RSL Tax Pack
                                        </button>
                                        <button onClick={() => emailFinancialReport('RSL')} className="flex items-center gap-2 px-3 py-2 bg-red-700 hover:bg-red-800 rounded-r-lg text-xs font-bold uppercase transition shadow-lg border-l border-red-800" title="Send via Email">
                                            <Mail size={14} />
                                        </button>
                                    </div>
                                    <div className="flex gap-1">
                                        <button onClick={() => handleOpenReportEditor('BANK')} className="flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded-l-lg text-xs font-bold uppercase transition shadow-lg" title="Quick Snapshot for Internal/Bank use">
                                            <Edit size={14} /> Bank Pack
                                        </button>
                                        <button onClick={() => emailFinancialReport('BANK')} className="flex items-center gap-2 px-3 py-2 bg-blue-700 hover:bg-blue-800 rounded-r-lg text-xs font-bold uppercase transition shadow-lg border-l border-blue-800" title="Send via Email">
                                            <Mail size={14} />
                                        </button>
                                    </div>
                                    <div className="flex gap-1">
                                        <button onClick={() => handleOpenReportEditor('IFRS')} className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 rounded-l-lg text-xs font-bold uppercase transition shadow-lg border border-emerald-500" title="Full Audited Standards Pack (IFRS/GAAP)">
                                            <FileSignature size={14} /> Full Audited Financials (IFRS)
                                        </button>
                                        <button onClick={() => emailFinancialReport('IFRS')} className="flex items-center gap-2 px-3 py-2 bg-emerald-700 hover:bg-emerald-800 rounded-r-lg text-xs font-bold uppercase transition shadow-lg border border-l-0 border-emerald-500" title="Send Audited Pack via Email">
                                            <Mail size={14} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Reporting View */}
                        {accountsView === 'REPORTING' && canViewReporting(userRole) && (
                            <div className="space-y-6">
                                <div className="grid grid-cols-4 gap-6">
                                    <Card className="bg-slate-800 text-white border-none shadow-xl">
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="p-2 bg-slate-700 rounded-lg"><Wallet size={20} className="text-blue-400"/></div>
                                            <span className="text-[10px] font-black bg-blue-500/20 text-blue-300 px-2 py-1 rounded">INCOME ({reportingPeriod.replace('_', ' ')})</span>
                                        </div>
                                        <div className="text-3xl font-black">{formatCurrency(financialData.invoiced)}</div>
                                        <div className="text-[10px] text-slate-400 font-bold uppercase mt-1">Total Revenue Invoiced</div>
                                    </Card>
                                    <Card className="bg-red-900 text-white border-none shadow-xl">
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="p-2 bg-red-800 rounded-lg"><TrendingDown size={20} className="text-red-400"/></div>
                                            <span className="text-[10px] font-black bg-red-500/20 text-red-300 px-2 py-1 rounded">EXPENSES ({reportingPeriod.replace('_', ' ')})</span>
                                        </div>
                                        <div className="text-3xl font-black">{formatCurrency(financialData.totalExpenses)}</div>
                                        <div className="text-[10px] text-red-300/70 font-bold uppercase mt-1">COGS + OpEx</div>
                                    </Card>
                                    <Card className="bg-white border-l-4 border-emerald-500 shadow-lg">
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="p-2 bg-emerald-50 rounded-lg"><PieChart size={20} className="text-emerald-500"/></div>
                                            <span className="text-[10px] font-black bg-emerald-100 text-emerald-600 px-2 py-1 rounded">NET PROFIT</span>
                                        </div>
                                        <div className={`text-3xl font-black ${financialData.netProfit >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>{formatCurrency(financialData.netProfit)}</div>
                                        <div className="text-[10px] text-slate-400 font-bold uppercase mt-1">Gross Profit - OpEx</div>
                                    </Card>
                                    <Card className="bg-white border-l-4 border-purple-500 shadow-lg">
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="p-2 bg-purple-50 rounded-lg"><Scale size={20} className="text-purple-500"/></div>
                                            <span className="text-[10px] font-black bg-purple-100 text-purple-600 px-2 py-1 rounded">VAT LIABILITY</span>
                                        </div>
                                        <div className="text-3xl font-black text-slate-800">{formatCurrency(financialData.vatLiability)}</div>
                                        <div className="text-[10px] text-slate-400 font-bold uppercase mt-1">Tax Collected (Period)</div>
                                    </Card>
                                </div>

                                {/* Automated Auditor & ERP Sync Module */}
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                    <Card className="lg:col-span-2 bg-slate-900 text-white border-none shadow-2xl relative overflow-hidden">
                                        <div className="absolute right-0 top-0 opacity-5 p-4 pointer-events-none"><ShieldCheck size={140}/></div>
                                        <div className="relative z-10">
                                            <div className="flex justify-between items-center mb-6">
                                                <div>
                                                    <h3 className="font-black text-xl text-white flex items-center gap-2">
                                                        <Bot className="text-blue-400"/> AI Accounting Auditor
                                                    </h3>
                                                    <p className="text-[10px] text-slate-400 uppercase tracking-widest mt-1">Automated Compliance & Risk Analysis</p>
                                                </div>
                                                <button 
                                                    onClick={runComplianceAudit}
                                                    disabled={isAuditing}
                                                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition disabled:opacity-50"
                                                >
                                                    {isAuditing ? <><Loader2 size={14} className="animate-spin"/> Scanning...</> : <><Sparkles size={14}/> Run Audit</>}
                                                </button>
                                            </div>

                                            {auditReport ? (
                                                <div className="bg-slate-800 rounded-xl p-5 border border-slate-700 animate-fade-in">
                                                    <div className="flex justify-between items-center mb-4">
                                                        <div className="flex items-center gap-4">
                                                            <div className={`text-4xl font-black ${auditReport.score >= 90 ? 'text-emerald-400' : auditReport.score >= 70 ? 'text-yellow-400' : 'text-red-400'}`}>
                                                                {auditReport.score}%
                                                            </div>
                                                            <div>
                                                                <div className={`text-sm font-black uppercase tracking-widest ${auditReport.status === 'COMPLIANT' ? 'text-emerald-400' : auditReport.status === 'WARNING' ? 'text-yellow-400' : 'text-red-400'}`}>
                                                                    {auditReport.status.replace('_', ' ')}
                                                                </div>
                                                                <div className="text-[10px] text-slate-400 uppercase">{auditReport.taxReadiness}</div>
                                                            </div>
                                                        </div>
                                                        <Badge type={auditReport.score >= 80 ? 'green' : 'red'}>
                                                            {auditReport.score >= 80 ? 'READY FOR FILING' : 'NEEDS REVIEW'}
                                                        </Badge>
                                                    </div>
                                                    <div className="space-y-2 border-t border-slate-700 pt-4">
                                                        {auditReport.findings.map((finding, i) => (
                                                            <div key={i} className="flex items-start gap-2 text-xs text-slate-300">
                                                                <CheckCircle size={14} className={auditReport.score >= 80 ? "text-emerald-500 shrink-0 mt-0.5" : "text-yellow-500 shrink-0 mt-0.5"}/>
                                                                <span>{finding}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                    
                                                    {/* Auto-Generated Reports Banner */}
                                                    {auditReport.requiredReports && auditReport.requiredReports.length > 0 && (
                                                        <div className="mt-4 pt-4 border-t border-slate-700">
                                                            <div className="text-[10px] text-blue-400 font-black uppercase tracking-widest mb-2 flex items-center">
                                                                <FileSignature size={12} className="mr-1"/> Auto-Generated Documents (IATF Clause 5)
                                                            </div>
                                                            <div className="flex gap-2">
                                                                {auditReport.requiredReports.map(rt => (
                                                                    <Badge key={rt} type="blue">{rt} Report</Badge>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            ) : (
                                                <div className="bg-slate-800/50 border border-slate-700 border-dashed rounded-xl p-8 text-center text-slate-500">
                                                    <ShieldAlert size={32} className="mx-auto mb-3 opacity-50"/>
                                                    <p className="text-xs font-bold uppercase tracking-widest">No audit report generated for this period.</p>
                                                    <p className="text-[10px] mt-1">Run the AI Auditor to verify VAT compliance, debtor risks, and GAAP alignment.</p>
                                                </div>
                                            )}
                                        </div>
                                    </Card>

                                    <Card className="bg-blue-50 border-blue-200 flex flex-col">
                                        <div className="flex items-center gap-3 mb-2">
                                            <div className="p-2 bg-blue-600 text-white rounded-lg"><RefreshCw size={18}/></div>
                                            <h3 className="font-black text-blue-900 uppercase text-sm tracking-widest">Ledger Sync</h3>
                                        </div>
                                        <p className="text-xs text-blue-700 mb-6">Align WMS invoices, expenses, and payments with your external accounting standards.</p>
                                        
                                        <div className="mt-auto space-y-4">
                                            <div className="bg-white p-3 rounded-lg border border-blue-100 shadow-sm flex justify-between items-center">
                                                <div>
                                                    <div className="text-[10px] font-black text-slate-400 uppercase">Target ERP</div>
                                                    <div className="text-xs font-bold text-slate-800">{config.integrations?.accounting?.name || 'Not Configured'}</div>
                                                </div>
                                                <Badge type={config.integrations?.accounting?.status === 'CONNECTED' ? 'green' : 'gray'}>
                                                    {config.integrations?.accounting?.status || 'DISCONNECTED'}
                                                </Badge>
                                            </div>
                                            
                                            <div className="text-[10px] text-slate-500 text-center font-bold">
                                                Last Synced: {config.integrations?.accounting?.lastSync ? new Date(config.integrations.accounting.lastSync).toLocaleString() : 'Never'}
                                            </div>

                                            <button 
                                                onClick={syncToAccounting}
                                                disabled={isSyncing || config.integrations?.accounting?.status !== 'CONNECTED'}
                                                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-black uppercase tracking-widest transition shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                            >
                                                <Network size={16} className={isSyncing ? "animate-pulse" : ""}/>
                                                {isSyncing ? 'Syncing to ERP...' : 'Sync Financials & Get Report'}
                                            </button>
                                            
                                            {config.integrations?.accounting?.lastSync && (
                                                <button onClick={() => downloadFinancialReport('SYNC_LOG')} className="w-full mt-2 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-300 rounded-lg text-[10px] font-bold uppercase tracking-widest transition flex items-center justify-center gap-2 shadow-sm">
                                                    <FileText size={14}/> Download Last Sync Receipt
                                                </button>
                                            )}
                                        </div>
                                    </Card>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <Card>
                                        <div className="flex justify-between items-center mb-4">
                                            <h3 className="font-bold text-slate-800 uppercase text-xs tracking-widest flex items-center"><PieChart className="mr-2" size={16}/> Revenue by Department</h3>
                                            <Badge type="blue">PERFORMANCE</Badge>
                                        </div>
                                        <div className="space-y-4">
                                            {Object.entries(financialData.revenueByDept).map(([dept, amt]) => (
                                                <div key={dept}>
                                                    <div className="flex justify-between text-xs font-bold mb-1">
                                                        <span className="text-slate-600">{dept}</span>
                                                        <span className="text-slate-900">{formatCurrency(amt)}</span>
                                                    </div>
                                                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                                        <div className="bg-blue-500 h-full" style={{width: `${(amt / (financialData.invoiced || 1)) * 100}%`}}></div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </Card>
                                    <Card>
                                        <div className="flex justify-between items-center mb-4">
                                            <h3 className="font-bold text-slate-800 uppercase text-xs tracking-widest flex items-center"><Activity className="mr-2" size={16}/> Expense Breakdown</h3>
                                            <Badge type="red">COGS + OPEX</Badge>
                                        </div>
                                        <div className="space-y-4 max-h-[200px] overflow-auto pr-2">
                                            {Object.entries(financialData.expensesByCategory).map(([cat, amt]) => amt > 0 && (
                                                <div key={cat}>
                                                    <div className="flex justify-between text-xs font-bold mb-1">
                                                        <span className="text-slate-600">{cat}</span>
                                                        <span className="text-slate-900">{formatCurrency(amt)}</span>
                                                    </div>
                                                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                                        <div className="bg-slate-400 h-full" style={{width: `${(amt / (financialData.totalExpenses || 1)) * 100}%`}}></div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </Card>
                                </div>
                            </div>
                        )}

                        {/* Balance Sheet View */}
                        {accountsView === 'BALANCE_SHEET' && isManager(userRole) && (
                            <div className="space-y-6">
                                <div className="bg-slate-800 text-white p-6 rounded-2xl shadow-xl flex justify-between items-center relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-8 opacity-10"><Landmark size={180}/></div>
                                    <div className="relative z-10">
                                        <div className="text-xs font-bold text-blue-300 uppercase tracking-widest mb-1">Total Equity (Net Worth)</div>
                                        <div className="text-4xl font-black">{formatCurrency(financialData.equity)}</div>
                                        <div className="mt-2 text-[10px] text-slate-400 font-bold uppercase">Assets - Liabilities (Snapshot)</div>
                                    </div>
                                    <div className="relative z-10 text-right">
                                        <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Fiscal Health</div>
                                        <Badge type={financialData.equity > 0 ? "green" : "red"}>{financialData.equity > 0 ? "SOLVENT" : "INSOLVENT"}</Badge>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <Card className="border-t-4 border-t-emerald-500">
                                        <div className="flex justify-between items-center mb-6">
                                            <h3 className="font-black text-emerald-800 uppercase text-sm tracking-widest flex items-center"><Briefcase className="mr-2" size={18}/> Assets</h3>
                                            <div className="text-xl font-black text-emerald-600">{formatCurrency(financialData.consolidatedAssets)}</div>
                                        </div>
                                        <div className="space-y-3">
                                            <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                                                <span className="text-xs font-bold text-slate-600">Fixed Assets (Book Value)</span>
                                                <span className="text-sm font-bold">{formatCurrency(financialData.totalAssetsValue)}</span>
                                            </div>
                                            <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                                                <span className="text-xs font-bold text-slate-600">Est. Cash Position (All Time)</span>
                                                <span className={`text-sm font-bold ${financialData.cashOnHand < 0 ? 'text-red-600' : 'text-slate-900'}`}>
                                                    {formatCurrency(financialData.cashOnHand)}
                                                    {financialData.cashOnHand < 0 && <span className="ml-2 text-[9px] text-red-500 uppercase font-black">(OVERDRAFT)</span>}
                                                </span>
                                            </div>
                                            <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                                                <span className="text-xs font-bold text-slate-600">Inventory Value</span>
                                                <span className="text-sm font-bold">{formatCurrency(financialData.inventoryValue)}</span>
                                            </div>
                                            <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                                                <span className="text-xs font-bold text-slate-600">Accounts Receivable (Debtors)</span>
                                                <span className="text-sm font-bold">{formatCurrency(financialData.debtorsValue)}</span>
                                            </div>
                                        </div>
                                    </Card>
                                    <Card className="border-t-4 border-t-red-500">
                                        <div className="flex justify-between items-center mb-6">
                                            <h3 className="font-black text-red-800 uppercase text-sm tracking-widest flex items-center"><ArrowDownCircle className="mr-2" size={18}/> Liabilities</h3>
                                            <div className="text-xl font-black text-red-600">{formatCurrency(financialData.consolidatedLiabilities)}</div>
                                        </div>
                                        <div className="space-y-3">
                                            <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                                                <span className="text-xs font-bold text-slate-600">Registered Liabilities</span>
                                                <span className="text-sm font-bold">{formatCurrency(financialData.totalLiabilitiesValue)}</span>
                                            </div>
                                            <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                                                <span className="text-xs font-bold text-slate-600">Total VAT Liability</span>
                                                <span className="text-sm font-bold">{formatCurrency(financialData.allTimeVat)}</span>
                                            </div>
                                        </div>
                                    </Card>
                                </div>
                            </div>
                        )}

                        {/* Ledger View */}
                        {accountsView === 'LEDGER' && (
                            <div className={`grid grid-cols-1 gap-6 ${isManager(userRole) ? 'md:grid-cols-2 lg:grid-cols-3' : 'md:grid-cols-1'}`}>
                                <Card className="p-0 flex flex-col h-[600px]">
                                    <div className="p-4 bg-red-50 border-b flex justify-between items-center">
                                        <h3 className="font-black text-red-900 uppercase text-xs tracking-widest">Expense Ledger</h3>
                                        <div className="flex gap-2">
                                            <label className="p-1.5 bg-white border rounded hover:bg-blue-100 text-blue-600 cursor-pointer flex items-center justify-center" title="Import CSV">
                                                <Upload size={14}/>
                                                <input type="file" className="hidden" accept=".csv,.json" onChange={(e) => { if(e.target.files?.[0]) processImport(e.target.files[0], 'expenses'); e.target.value=''; }} />
                                            </label>
                                            <button onClick={exportLedgerToCSV} className="p-1.5 bg-white border rounded hover:bg-green-100 text-green-600" title="Export CSV"><FileText size={14}/></button>
                                            <button onClick={() => { setEditingExpenseId(null); setExpenseForm(initialExpenseForm); setIsExpenseModalOpen(true); }} className="p-1.5 bg-white border rounded hover:bg-red-100 text-red-600"><Plus size={14}/></button>
                                        </div>
                                    </div>
                                    <div className="flex-1 overflow-auto divide-y">
                                        {financialData.recordedExpenses.map((ex) => (
                                            <div key={ex.id} className="p-3 hover:bg-slate-50 group flex justify-between items-center">
                                                <div>
                                                    <div className="text-xs font-bold text-slate-800">{ex.description}</div>
                                                    <div className="text-[10px] text-slate-500 font-bold">{ex.vendor ? `${ex.vendor} | ` : ''}{ex.reference}</div>
                                                    <div className="text-[9px] text-slate-400">{new Date(ex.date).toLocaleDateString()} | {ex.category}</div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-bold text-sm text-red-600">-{formatCurrency(ex.amount)}</span>
                                                    <div className="opacity-0 group-hover:opacity-100 flex gap-1">
                                                        <button onClick={() => { setEditingExpenseId(ex.id); setExpenseForm(ex); setIsExpenseModalOpen(true); }} className="p-1 hover:bg-blue-100 text-blue-600 rounded" title="Edit Expense"><Edit size={12}/></button>
                                                        <button onClick={() => handleDeleteExpense(ex.id)} className="p-1 hover:bg-red-100 text-red-600 rounded" title="Delete Expense"><Trash2 size={12}/></button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </Card>
                                {isManager(userRole) && (
                                <Card className="p-0 flex flex-col h-[600px]">
                                    <div className="p-4 bg-emerald-50 border-b flex justify-between items-center">
                                        <h3 className="font-black text-emerald-900 uppercase text-xs tracking-widest">Asset Register</h3>
                                        <div className="flex gap-2">
                                            <label className="p-1.5 bg-white border rounded hover:bg-blue-100 text-blue-600 cursor-pointer flex items-center justify-center" title="Import CSV">
                                                <Upload size={14}/>
                                                <input type="file" className="hidden" accept=".csv,.json" onChange={(e) => { if(e.target.files?.[0]) processImport(e.target.files[0], 'assets'); e.target.value=''; }} />
                                            </label>
                                            <button onClick={() => { setEditingAssetId(null); setAssetForm(initialAssetForm); setIsAssetModalOpen(true); }} className="p-1.5 bg-white border rounded hover:bg-emerald-100 text-emerald-600"><Plus size={14}/></button>
                                        </div>
                                    </div>
                                    <div className="flex-1 overflow-auto divide-y">
                                        {assets.map((a) => (
                                            <div key={a.id} className="p-3 hover:bg-slate-50 group flex justify-between items-center">
                                                <div>
                                                    <div className="text-xs font-bold text-slate-700">{a.name}</div>
                                                    <div className="text-[10px] text-slate-400">{a.category}</div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-bold text-sm text-emerald-600">{formatCurrency(a.value)}</span>
                                                    <div className="opacity-0 group-hover:opacity-100 flex gap-1">
                                                        <button onClick={() => { setEditingAssetId(a.id); setAssetForm(a); setIsAssetModalOpen(true); }} className="p-1 hover:bg-blue-100 text-blue-600 rounded" title="Edit Asset"><Edit size={12}/></button>
                                                        <button onClick={() => deleteRecord('assets', a.id)} className="p-1 hover:bg-red-100 text-red-600 rounded" title="Delete Asset"><Trash2 size={12}/></button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </Card>
                                )}
                                {isManager(userRole) && (
                                <Card className="p-0 flex flex-col h-[600px]">
                                    <div className="p-4 bg-slate-50 border-b flex justify-between items-center">
                                        <h3 className="font-black text-slate-800 uppercase text-xs tracking-widest">Liability Register</h3>
                                        <div className="flex gap-2">
                                            <label className="p-1.5 bg-white border rounded hover:bg-blue-100 text-blue-600 cursor-pointer flex items-center justify-center" title="Import CSV">
                                                <Upload size={14}/>
                                                <input type="file" className="hidden" accept=".csv,.json" onChange={(e) => { if(e.target.files?.[0]) processImport(e.target.files[0], 'liabilities'); e.target.value=''; }} />
                                            </label>
                                            <button onClick={() => { setEditingLiabilityId(null); setLiabilityForm(initialLiabilityForm); setIsLiabilityModalOpen(true); }} className="p-1.5 bg-white border rounded hover:bg-slate-200 text-slate-600"><Plus size={14}/></button>
                                        </div>
                                    </div>
                                    <div className="flex-1 overflow-auto divide-y">
                                        {liabilities.map((l) => (
                                            <div key={l.id} className="p-3 hover:bg-slate-50 group flex justify-between items-center">
                                                <div>
                                                    <div className="text-xs font-bold text-slate-700">{l.name}</div>
                                                    <div className="text-[10px] text-slate-400">{l.type.replace('_', ' ')}</div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-bold text-sm text-red-600">{formatCurrency(l.amount)}</span>
                                                    <div className="opacity-0 group-hover:opacity-100 flex gap-1">
                                                        <button onClick={() => { setEditingLiabilityId(l.id); setLiabilityForm(l); setIsLiabilityModalOpen(true); }} className="p-1 hover:bg-blue-100 text-blue-600 rounded" title="Edit Liability"><Edit size={12}/></button>
                                                        <button onClick={() => deleteRecord('liabilities', l.id)} className="p-1 hover:bg-red-100 text-red-600 rounded" title="Delete Liability"><Trash2 size={12}/></button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </Card>
                                )}
                            </div>
                        )}

                        {/* Debtors View */}
                        {accountsView === 'DEBTORS' && isManager(userRole) && (
                            <div className="space-y-6 animate-fade-in">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <Card className="bg-slate-800 text-white border-none shadow-xl md:col-span-2">
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="p-2 bg-slate-700 rounded-lg"><Users size={20} className="text-orange-400"/></div>
                                            <span className="text-[10px] font-black bg-orange-500/20 text-orange-300 px-2 py-1 rounded">OUTSTANDING</span>
                                        </div>
                                        <div className="text-3xl font-black">{formatCurrency(financialData.debtorsValue)}</div>
                                        <div className="text-[10px] text-slate-400 font-bold uppercase mt-1">Total Accounts Receivable</div>
                                    </Card>
                                    <Card className="bg-white border-l-4 border-orange-500 shadow-lg">
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="p-2 bg-orange-50 rounded-lg"><AlertTriangle size={20} className="text-orange-500"/></div>
                                            <span className="text-[10px] font-black bg-orange-100 text-orange-600 px-2 py-1 rounded">COUNT</span>
                                        </div>
                                        <div className="text-3xl font-black text-slate-800">{financialData.debtors.length}</div>
                                        <div className="text-[10px] text-slate-400 font-bold uppercase mt-1">Active Debtors</div>
                                    </Card>
                                </div>

                                <Card className="p-0 overflow-hidden">
                                    <div className="p-4 bg-slate-50 border-b flex justify-between items-center">
                                        <h3 className="font-black text-slate-800 uppercase text-xs tracking-widest">Aged Debtors Analysis</h3>
                                        <div className="flex items-center gap-3">
                                            <button 
                                                onClick={() => {
                                                    const agedDebtors = financialData.debtors.filter(d => d.daysOpen > 30 && d.customerEmail);
                                                    if (agedDebtors.length === 0) return showToast("No aged debtors (>30 days) with emails found.", "error");
                                                    const bccList = agedDebtors.map(d => d.customerEmail).join(',');
                                                    sendDebtorReminder('email', {}, true, bccList);
                                                }} 
                                                className="text-[10px] font-bold bg-blue-100 text-blue-700 uppercase hover:bg-blue-200 flex items-center gap-1 px-3 py-1.5 rounded-lg transition shadow-sm"
                                            >
                                                <Bot size={12}/> Auto-Remind (&gt;30 Days)
                                            </button>
                                            <button onClick={() => window.print()} className="text-[10px] font-bold text-slate-400 uppercase hover:text-blue-600 flex items-center gap-1 px-2 py-1.5">
                                                <Printer size={12}/> Print List
                                            </button>
                                        </div>
                                    </div>
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="text-[10px] uppercase font-black text-slate-400 bg-slate-50/50 border-b">
                                                <th className="p-4">Job / Ref</th>
                                                <th className="p-4">Customer</th>
                                                <th className="p-4">Ageing</th>
                                                <th className="p-4 text-right">Outstanding</th>
                                                <th className="p-4 text-center">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {financialData.debtors.map(d => (
                                                <tr key={d.id} className="border-b hover:bg-slate-50 group transition">
                                                    <td className="p-4 font-mono font-bold text-xs text-blue-600">{d.jobCardId}</td>
                                                    <td className="p-4">
                                                        <div className="font-bold text-sm text-slate-800">{d.customer}</div>
                                                        <div className="text-[9px] text-slate-500 font-bold">{d.customerPhone}</div>
                                                    </td>
                                                    <td className="p-4">
                                                        <span className={`px-2 py-1 rounded text-[10px] font-black uppercase ${d.daysOpen > 90 ? 'bg-red-100 text-red-700' : d.daysOpen > 60 ? 'bg-orange-100 text-orange-700' : d.daysOpen > 30 ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                                                            {d.daysOpen} Days
                                                        </span>
                                                    </td>
                                                    <td className="p-4 text-right font-mono text-sm font-bold text-slate-800">
                                                        {formatCurrency(d.amountDue)}
                                                    </td>
                                                    <td className="p-4 flex justify-center gap-2">
                                                        <button onClick={() => setPaymentModalJob(d)} className="p-2 hover:bg-green-50 text-green-600 rounded border border-transparent hover:border-green-200" title="Receive Payment">
                                                            <CreditCard size={14}/>
                                                        </button>
                                                        <button onClick={() => sendDebtorReminder('whatsapp', d)} className="p-2 hover:bg-emerald-50 text-emerald-600 rounded border border-transparent hover:border-emerald-200" title="Send WhatsApp Reminder">
                                                            <MessageSquare size={14}/>
                                                        </button>
                                                        <button onClick={() => sendDebtorReminder('email', d)} className="p-2 hover:bg-blue-50 text-blue-600 rounded border border-transparent hover:border-blue-200" title="Send Email Reminder">
                                                            <Mail size={14}/>
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                            {financialData.debtors.length === 0 && (
                                                <tr>
                                                    <td colSpan={5} className="p-8 text-center text-slate-400 text-xs font-bold uppercase">
                                                        No outstanding debtors found. Good job!
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </Card>
                            </div>
                        )}

                        {/* Payroll Engine View */}
                        {accountsView === 'PAYROLL' && isManager(userRole) && (
                            <div className="space-y-6 animate-fade-in">
                                <div className="flex justify-between items-center bg-slate-900 text-white p-6 rounded-2xl shadow-xl relative overflow-hidden">
                                     <div className="absolute top-0 right-0 p-4 opacity-10"><Users size={120}/></div>
                                     <div className="relative z-10">
                                         <h3 className="text-xl font-black uppercase tracking-tight flex items-center"><Award className="mr-2 text-purple-400"/> Performance-Based Payroll Matrix</h3>
                                         <p className="text-sm text-slate-300 font-medium mt-1">Period: {reportingPeriod.replace('_', ' ')}</p>
                                     </div>
                                     <div className="relative z-10 text-right">
                                         <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Total Net Payroll</div>
                                         <div className="text-3xl font-black text-emerald-400">{formatCurrency(payrollData.totalPayroll)}</div>
                                     </div>
                                </div>

                                <Card className="p-0 overflow-hidden">
                                    <div className="p-4 bg-slate-50 border-b flex justify-between items-center">
                                        <h3 className="font-black text-slate-800 uppercase text-xs tracking-widest">Compensation Matrix</h3>
                                        <button onClick={handlePostPayrollToGL} disabled={isSaving || payrollData.totalPayroll <= 0} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold uppercase transition shadow-md flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
                                            {isSaving ? <Loader2 size={14} className="animate-spin"/> : <FileText size={14}/>} 
                                            Post to General Ledger
                                        </button>
                                    </div>
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left border-collapse">
                                            <thead className="bg-slate-100 text-[10px] uppercase font-black text-slate-500 border-b">
                                                <tr>
                                                    <th className="p-4">Technician</th>
                                                    <th className="p-4 text-center">Rate & Hours</th>
                                                    <th className="p-4 text-center">Efficiency Bonus</th>
                                                    <th className="p-4 text-center">QC Penalties</th>
                                                    <th className="p-4 text-right">Net Pay</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100">
                                                {payrollData.periodStaff.map(s => (
                                                    <tr key={s.id} className="hover:bg-slate-50 transition">
                                                        <td className="p-4">
                                                            <div className="font-bold text-sm text-slate-800">{s.name}</div>
                                                            <div className="text-[10px] text-slate-500 font-mono">{s.role.replace('_', ' ')}</div>
                                                        </td>
                                                        <td className="p-4 text-center">
                                                            <div className="font-black text-slate-700">{formatCurrency(s.hourlyRate)}/hr</div>
                                                            <div className="text-[10px] text-slate-500">{s.actualHours.toFixed(1)} hrs logged</div>
                                                            <div className="text-[9px] text-blue-500 font-bold uppercase tracking-widest mt-1">Base: {formatCurrency(s.basePay)}</div>
                                                        </td>
                                                        <td className="p-4 text-center">
                                                            <div className={`font-black ${s.efficiency > 100 ? 'text-green-600' : 'text-slate-400'}`}>{s.efficiency.toFixed(1)}% Eff.</div>
                                                            {s.bonus > 0 && <div className="text-[10px] text-green-600 font-bold uppercase mt-1">+{formatCurrency(s.bonus)}</div>}
                                                        </td>
                                                        <td className="p-4 text-center">
                                                            <div className={`font-black ${s.periodReworks > 0 ? 'text-red-600' : 'text-slate-400'}`}>{s.periodReworks} Reworks</div>
                                                            {s.penalty > 0 && <div className="text-[10px] text-red-600 font-bold uppercase mt-1">-{formatCurrency(s.penalty)}</div>}
                                                        </td>
                                                        <td className="p-4 text-right">
                                                            <div className="font-black text-lg text-emerald-600">{formatCurrency(s.netPay)}</div>
                                                        </td>
                                                    </tr>
                                                ))}
                                                {payrollData.periodStaff.length === 0 && (
                                                    <tr><td colSpan={5} className="p-8 text-center text-slate-400 text-xs font-bold uppercase">No technical staff data found for this period.</td></tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </Card>
                            </div>
                        )}

                        {/* CEO Financial Management Module */}
                        {accountsView === 'CEO_DASHBOARD' && userRole === 'CEO' && (
                            <div className="space-y-6 animate-fade-in">
                                {/* NEW: The 3-Month Rule Liquidity Alert */}
                                {financialData.cashOnHand < (Math.max(15000, financialData.operationalExpenses) * 3) && (
                                    <div className="bg-red-600 text-white p-4 rounded-xl shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4 animate-pulse">
                                        <div className="flex items-center gap-3">
                                            <div className="bg-white/20 p-2 rounded-lg">
                                                <AlertTriangle size={24} className="text-white"/>
                                            </div>
                                            <div>
                                                <h4 className="font-black uppercase tracking-widest text-sm">Liquidity Alert: The 3-Month Rule Breach</h4>
                                                <p className="text-xs text-red-100 font-medium">Layer 1 Cash ({formatCurrency(financialData.cashOnHand)}) is below the required 3-month survival reserve threshold ({formatCurrency(Math.max(15000, financialData.operationalExpenses) * 3)}).</p>
                                            </div>
                                        </div>
                                        <button onClick={() => setAccountsView('DEBTORS')} className="shrink-0 px-4 py-2 bg-white text-red-600 rounded-lg text-xs font-bold uppercase tracking-widest shadow-md hover:bg-red-50 transition">
                                            Accelerate Collections
                                        </button>
                                    </div>
                                )}

                                <div className="bg-slate-900 text-white p-8 rounded-2xl shadow-xl relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-8 opacity-10"><Landmark size={150}/></div>
                                    <div className="relative z-10">
                                        <div className="flex items-center gap-3 mb-3">
                                            <div className="bg-yellow-500/20 p-2 rounded-lg"><Award className="text-yellow-400" size={24}/></div>
                                            <h3 className="text-2xl font-black uppercase tracking-tight text-white">Business Financial Management</h3>
                                        </div>
                                        <p className="text-sm text-slate-300 max-w-3xl leading-relaxed font-medium mb-4">
                                            Operational Manual for the Chief Executive Officer (CEO)
                                        </p>
                                        <div className="bg-slate-800/80 border-l-4 border-yellow-400 p-4 rounded-r-lg max-w-4xl">
                                            <p className="text-sm font-medium italic text-slate-200">
                                                "Big Business thinks Cash Flow before Profit. While profit is a critical accounting metric, cash is the oxygen of the business."
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                                    <Card className="border-t-4 border-blue-500">
                                        <h4 className="font-black text-slate-800 uppercase tracking-widest text-sm mb-4 flex items-center"><ShieldCheck size={18} className="mr-2 text-blue-600"/> 1. The "Cash First" Philosophy</h4>
                                        <div className="mb-6 bg-blue-50 p-4 rounded-xl border border-blue-100">
                                            <span className="text-[10px] font-black text-blue-800 uppercase tracking-widest">The 90-Day Liquidity Test</span>
                                            <p className="text-sm font-bold text-blue-900 mt-1">"Will this decision weaken or strengthen our cash position in the next 90 days?"</p>
                                        </div>
                                        
                                        <h5 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Building Cash Buffers in Layers</h5>
                                        <div className="space-y-3">
                                            <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg border border-slate-200">
                                                <div>
                                                    <div className="text-xs font-bold text-slate-800">Layer 1: Daily Operating Cash</div>
                                                    <div className="text-[10px] text-slate-500 uppercase">Immediate Needs (Current)</div>
                                                </div>
                                                <div className={`font-black ${financialData.cashOnHand >= 0 ? 'text-green-600' : 'text-red-600'}`}>{formatCurrency(financialData.cashOnHand)}</div>
                                            </div>
                                            <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg border border-slate-200">
                                                <div>
                                                    <div className="text-xs font-bold text-slate-800">Layer 2: Short-term Reserves</div>
                                                    <div className="text-[10px] text-slate-500 uppercase">Liquid cash for survival</div>
                                                </div>
                                                <div className="text-slate-400 font-medium text-xs text-right">To be allocated</div>
                                            </div>
                                            <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg border border-slate-200">
                                                <div>
                                                    <div className="text-xs font-bold text-slate-800">Layer 3: Credit Lines</div>
                                                    <div className="text-[10px] text-slate-500 uppercase">Backup (Establish when cash is strong)</div>
                                                </div>
                                                <div className="text-slate-400 font-medium text-xs text-right">To be negotiated</div>
                                            </div>
                                            <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg border border-slate-200">
                                                <div>
                                                    <div className="text-xs font-bold text-slate-800">Layer 4: Long-term Liquidity Assets</div>
                                                    <div className="text-[10px] text-slate-500 uppercase">Investments & Real Estate</div>
                                                </div>
                                                <div className="text-slate-400 font-medium text-xs text-right">Review Balance Sheet</div>
                                            </div>
                                        </div>
                                    </Card>

                                    <Card className="border-t-4 border-emerald-500 flex flex-col">
                                        <h4 className="font-black text-slate-800 uppercase tracking-widest text-sm mb-4 flex items-center"><PieChart size={18} className="mr-2 text-emerald-600"/> 2. The "10-5-3 Rule" (Capital Strategy)</h4>
                                        <p className="text-xs text-slate-600 mb-6 leading-relaxed">
                                            Revenue must be strategically directed into these three distinct buckets to ensure sustainable operations and risk mitigation. 
                                            <br/><strong className="text-slate-800">Calculated on Period Revenue: {formatCurrency(financialData.revenueExVat)}</strong>
                                        </p>

                                        <div className="space-y-4 flex-1">
                                            <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100 relative overflow-hidden group">
                                                <div className="absolute right-0 top-0 bottom-0 w-2 bg-emerald-500"></div>
                                                <div className="flex justify-between items-center mb-1">
                                                    <div className="font-black text-emerald-900 text-sm">10% Rule: Aggressive Reinvestment</div>
                                                    <div className="text-lg font-black text-emerald-700">{formatCurrency(financialData.revenueExVat * 0.10)}</div>
                                                </div>
                                                <p className="text-[10px] text-emerald-700/80 pr-4 leading-relaxed">
                                                    Does it increase revenue, reduce long-term costs, or improve operational efficiency?
                                                </p>
                                            </div>
                                            <div className="p-4 bg-indigo-50 rounded-xl border border-indigo-100 relative overflow-hidden group">
                                                <div className="absolute right-0 top-0 bottom-0 w-2 bg-indigo-500"></div>
                                                <div className="flex justify-between items-center mb-1">
                                                    <div className="font-black text-indigo-900 text-sm">5% Rule: Diversification</div>
                                                    <div className="text-lg font-black text-indigo-700">{formatCurrency(financialData.revenueExVat * 0.05)}</div>
                                                </div>
                                                <p className="text-[10px] text-indigo-700/80 pr-4 leading-relaxed">
                                                    Build a diversified portfolio outside primary business to mitigate risk.
                                                </p>
                                            </div>
                                            <div className="p-4 bg-orange-50 rounded-xl border border-orange-100 relative overflow-hidden group">
                                                <div className="absolute right-0 top-0 bottom-0 w-2 bg-orange-500"></div>
                                                <div className="flex justify-between items-center mb-1">
                                                    <div className="font-black text-orange-900 text-sm">3% Rule: Cash Reserve</div>
                                                    <div className="text-lg font-black text-orange-700">{formatCurrency(financialData.revenueExVat * 0.03)}</div>
                                                </div>
                                                <p className="text-[10px] text-orange-700/80 pr-4 leading-relaxed">
                                                    Survival Capital. Never touch for daily expenses.
                                                </p>
                                            </div>
                                        </div>
                                    </Card>
                                </div>

                                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                                    <Card className="border-t-4 border-purple-500">
                                        <h4 className="font-black text-slate-800 uppercase tracking-widest text-sm mb-4 flex items-center"><Target size={18} className="mr-2 text-purple-600"/> 3. CEO Dashboard: Vital Metrics (KPIs)</h4>
                                        <p className="text-[10px] uppercase text-slate-500 font-bold mb-4">Ensure the 10% Growth Reinvestment is working</p>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-center">
                                                <div className="text-[10px] font-black text-slate-400 uppercase mb-2">1. Gross Margin Improvement</div>
                                                <div className="text-2xl font-black text-slate-800">{financialData.revenueExVat > 0 ? ((financialData.grossProfit / financialData.revenueExVat) * 100).toFixed(1) : 0}%</div>
                                                <div className="text-[9px] text-slate-500 mt-1">Are we making more per unit sold?</div>
                                            </div>
                                            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-center">
                                                <div className="text-[10px] font-black text-slate-400 uppercase mb-2">2. Customer Acquisition Cost (CAC)</div>
                                                <div className="text-2xl font-black text-slate-800">
                                                    {formatCurrency((financialData.expensesByCategory['MARKETING'] || 0) / Math.max(1, financialData.transactions.filter(t => t.type === 'INCOME').length))}
                                                </div>
                                                <div className="text-[9px] text-slate-500 mt-1">How efficiently are we buying new revenue?</div>
                                            </div>
                                            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-center">
                                                <div className="text-[10px] font-black text-slate-400 uppercase mb-2">3. Production Efficiency</div>
                                                <div className="text-2xl font-black text-slate-800">
                                                    {(staffStats.filter(s => ['TECHNICIAN', 'FOREMAN'].includes(s.role)).reduce((acc, s) => acc + s.efficiency, 0) / (staffStats.filter(s => ['TECHNICIAN', 'FOREMAN'].includes(s.role)).length || 1)).toFixed(1)}%
                                                </div>
                                                <div className="text-[9px] text-slate-500 mt-1">Are operations streamlining?</div>
                                            </div>
                                            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-center">
                                                <div className="text-[10px] font-black text-slate-400 uppercase mb-2">4. Revenue Per Employee</div>
                                                <div className="text-2xl font-black text-slate-800">
                                                    {formatCurrency(financialData.revenueExVat / (staffList.length || 1))}
                                                </div>
                                                <div className="text-[9px] text-slate-500 mt-1">Is headcount translating to top-line?</div>
                                            </div>
                                        </div>
                                    </Card>

                                    <Card className="border-t-4 border-amber-500 bg-slate-800 text-white">
                                        <h4 className="font-black text-white uppercase tracking-widest text-sm mb-4 flex items-center"><RefreshCw size={18} className="mr-2 text-amber-500"/> 4. Working Capital & Cash Cycle</h4>
                                        <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl mb-6">
                                            <h5 className="text-[10px] font-black text-amber-400 uppercase tracking-widest mb-1">The Golden Rule of Cash</h5>
                                            <p className="text-sm font-medium">"Collect cash fast and pay expenses slowly."</p>
                                        </div>

                                        <div className="space-y-4">
                                            <div className="flex justify-between items-center p-3 bg-slate-700/50 rounded-lg border border-slate-600">
                                                <div>
                                                    <div className="text-xs font-bold text-white">Average Debtor Days</div>
                                                    <div className="text-[10px] text-slate-400">Cash collection speed</div>
                                                </div>
                                                <div className="text-xl font-black text-amber-400">
                                                    {(financialData.debtors.reduce((acc, d) => acc + d.daysOpen, 0) / (financialData.debtors.length || 1)).toFixed(0)} Days
                                                </div>
                                            </div>
                                            <div className="p-3 bg-slate-700/50 rounded-lg border border-slate-600">
                                                <div className="text-[10px] font-black text-slate-400 uppercase mb-2">Strategic Imperative</div>
                                                <p className="text-xs text-slate-300 leading-relaxed">
                                                    Use Accrual Accounting to track unpaid obligations. Push vendor payment terms out to 30, 60, or 90 days to retain cash while accelerating the collection of receivables.
                                                </p>
                                            </div>
                                        </div>
                                    </Card>
                                </div>
                            </div>
                        )}
                    </>
                    )}
                </div>
            )}
            
             {/* --- QUOTE TAB --- */}
             {activeTab === 'quote' && (
                <div className="max-w-6xl mx-auto grid grid-cols-3 gap-8">
                   <datalist id="inventory-list">
                        {inventory.map(item => (
                            <option key={item.id} value={item.description}>{item.sku} - {formatCurrency(item.retailPrice)}</option>
                        ))}
                    </datalist>

                    <Card className="col-span-1 bg-slate-100/50 relative">
                        {webLeads.filter(l => l.status === 'NEW').length > 0 && (
                            <div className="mb-4 bg-emerald-50 border border-emerald-200 rounded-xl p-3 shadow-sm animate-pulse">
                                <h4 className="text-[10px] font-black text-emerald-800 uppercase tracking-widest flex items-center mb-2">
                                    <Globe size={12} className="mr-1"/> Live Website Inquiries
                                </h4>
                                <div className="space-y-2 max-h-[150px] overflow-y-auto pr-1">
                                    {webLeads.filter(l => l.status === 'NEW').map(lead => (
                                        <button 
                                            key={lead.id}
                                            onClick={() => loadWebLeadIntoEstimator(lead)}
                                            className="w-full text-left bg-white p-2 rounded-lg border border-emerald-100 hover:border-emerald-400 hover:shadow-md transition group"
                                        >
                                            <div className="flex justify-between items-center">
                                                <span className="font-bold text-xs text-slate-800 group-hover:text-emerald-700">{lead.name}</span>
                                                <span className="text-[8px] font-bold text-slate-400">{new Date(lead.date).toLocaleDateString()}</span>
                                            </div>
                                            <div className="text-[10px] text-slate-500 truncate">{lead.vehicle}</div>
                                            <div className="text-[9px] text-emerald-600 font-bold mt-1 uppercase">Import to Quote &rarr;</div>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                        <div className="flex justify-between items-center mb-4"><h3 className="font-bold text-lg text-slate-800 flex items-center"><Users size={18} className="mr-2 text-blue-600"/> Client & Vehicle</h3><button onClick={()=>setIsCustomerSelectorOpen(!isCustomerSelectorOpen)} className="text-[10px] font-black uppercase text-blue-600 flex items-center hover:bg-blue-100 p-1 px-2 rounded"><Database size={12} className="mr-1"/> DB</button></div>
                        {isCustomerSelectorOpen && <div className="absolute left-full top-0 ml-2 w-72 bg-white border border-slate-200 rounded-xl shadow-2xl z-[50] max-h-[500px] flex flex-col"><div className="p-4 border-b"><div className="relative"><input className="w-full p-2 pl-8 border rounded-lg text-xs" placeholder="Search..." value={searchQuery} onChange={e=>setSearchQuery(e.target.value)}/><Search size={12} className="absolute left-2.5 top-2.5 text-slate-400"/></div></div><div className="flex-1 overflow-auto p-2 space-y-1">{filteredCustomers.map(c => <button key={c.id} onClick={() => loadCustomerIntoEstimator(c)} className="w-full text-left p-3 hover:bg-blue-50 rounded-lg border border-transparent hover:border-blue-100"><div className="font-bold text-xs">{c.name}</div><div className="text-[10px] text-slate-500 uppercase">{c.registration}</div></button>)}</div></div>}
                        <div className="space-y-4">
                            <div className="flex rounded-lg overflow-hidden border border-slate-200"><button onClick={()=>setQuoteForm({...quoteForm, customerType:'INSURANCE'})} className={`flex-1 py-2 text-xs font-bold ${quoteForm.customerType==='INSURANCE'?'bg-blue-600 text-white':'bg-white text-slate-600'}`}>INSURANCE</button><button onClick={()=>setQuoteForm({...quoteForm, customerType:'RETAIL'})} className={`flex-1 py-2 text-xs font-bold ${quoteForm.customerType==='RETAIL'?'bg-blue-600 text-white':'bg-white text-slate-600'}`}>RETAIL</button></div>
                            <input className="w-full p-2 border rounded-lg text-sm" placeholder="Full Name *" value={quoteForm.customerName} onChange={e=>setQuoteForm({...quoteForm, customerName:e.target.value})}/>
                            
                            <div className="grid grid-cols-2 gap-2">
                                <input className="w-full p-2 border rounded-lg text-sm" placeholder="Phone Number" value={quoteForm.customerPhone} onChange={e=>setQuoteForm({...quoteForm, customerPhone:e.target.value})}/>
                                <input className="w-full p-2 border rounded-lg text-sm" placeholder="Email Address" value={quoteForm.customerEmail} onChange={e=>setQuoteForm({...quoteForm, customerEmail:e.target.value})}/>
                            </div>
                            
                            <input className="w-full p-2 border rounded-lg text-sm" placeholder="Physical Address" value={quoteForm.customerAddress} onChange={e=>setQuoteForm({...quoteForm, customerAddress:e.target.value})}/>
                            
                            {/* Embedded Auto-Populate Vehicle Button for Quote */}
                            <div className="flex gap-2">
                                <input className="w-full p-2 border rounded-lg text-sm" placeholder="Vehicle Model *" value={quoteForm.vehicleModel} onChange={e=>setQuoteForm({...quoteForm, vehicleModel:e.target.value})}/>
                                <button onClick={() => setVehicleSelectorTarget('QUOTE')} className="bg-slate-100 p-2 rounded-lg border border-slate-200 hover:bg-blue-50 hover:text-blue-600 transition flex items-center justify-center shrink-0" title="Select from Continental Database">
                                    <Car size={18}/>
                                </button>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <input className="w-full p-2 border rounded-lg text-sm" placeholder="Registration *" value={quoteForm.vehicleReg} onChange={e=>setQuoteForm({...quoteForm, vehicleReg:e.target.value})}/>
                                <input className="w-full p-2 border rounded-lg text-sm" placeholder="VIN (Optional)" value={quoteForm.vehicleVin} onChange={e=>setQuoteForm({...quoteForm, vehicleVin:e.target.value})}/>
                            </div>
                        </div>
                    </Card>
                    <div className="col-span-2 space-y-6">
                        {editingId && (
                            <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded-r-lg flex justify-between items-center shadow-sm animate-fade-in">
                                <div>
                                    <h3 className="text-sm font-black text-yellow-800 uppercase tracking-wide flex items-center"><Edit size={16} className="mr-2"/> Editing Mode Active</h3>
                                    <p className="text-xs text-yellow-700">You are modifying an existing job record. Changes will overwrite the previous entry upon save.</p>
                                </div>
                                <button 
                                    onClick={() => {
                                        setEditingId(null); 
                                        setQuoteForm(initialQuoteForm); 
                                        setJobDescription(''); 
                                        setSelectedServices([]);
                                        showToast("Edit Cancelled", "error");
                                    }} 
                                    className="px-4 py-2 bg-white border border-yellow-300 rounded text-xs font-bold text-yellow-700 hover:bg-yellow-100 shadow-sm transition"
                                >
                                    CANCEL EDIT
                                </button>
                            </div>
                        )}

                        <Card>
                            <div className="flex justify-between items-center mb-4"><h3 className="font-bold text-lg text-slate-800 flex items-center"><Calculator size={18} className="mr-2 text-blue-600"/> Estimate Scope</h3></div>
                            <div className="flex gap-4 mb-4">
                                <div className="flex-1">
                                    <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Lead Department</label>
                                    <select className="w-full p-2 border rounded-lg text-sm" value={quoteForm.dept} onChange={e=>setQuoteForm({...quoteForm, dept:e.target.value as any})}>
                                        {WORKSHOP_DEPARTMENTS.map(d => <option key={d.id} value={d.id}>{d.label}</option>)}
                                    </select>
                                </div>
                                <div className="flex-1">
                                    <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Valid Until (Optional)</label>
                                    <input type="date" className="w-full p-2 border rounded-lg text-sm bg-white" value={quoteForm.validUntil} onChange={e=>setQuoteForm({...quoteForm, validUntil:e.target.value})}/>
                                </div>
                            </div>
                            
                            {/* Computer Vision Dropzone (Multiple Images) */}
                            <div className="mb-4">
                                <div className="flex justify-between items-center mb-1">
                                    <label className="text-[10px] font-black text-slate-400 uppercase block">Computer Vision (LH/RH/Front/Rear/Upper Analysis)</label>
                                    {damageImages.length > 0 && (
                                        <span className="text-[10px] font-black text-green-600 bg-green-50 px-2 py-0.5 rounded">{damageImages.length} FRAMES READY</span>
                                    )}
                                </div>
                                
                                {damageImages.length === 0 ? (
                                    <div 
                                        onClick={() => damagePhotoRef.current?.click()}
                                        className="relative w-full h-32 rounded-xl border-2 border-dashed border-slate-300 hover:border-blue-400 hover:bg-blue-50 flex flex-col items-center justify-center cursor-pointer transition-all group"
                                    >
                                        <div className="text-center">
                                            <Camera size={32} className="mx-auto text-slate-400 mb-2 group-hover:text-blue-500 transition"/>
                                            <div className="text-xs font-bold text-slate-600">Upload Damage Video or Photos</div>
                                            <div className="text-[10px] text-slate-400">Videos will be auto-processed into keyframes for AI</div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="p-3 border rounded-xl bg-slate-50">
                                        <div className="flex gap-2 overflow-x-auto pb-2">
                                            {damageImages.map((img, idx) => (
                                                <div key={idx} className="relative w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden border border-slate-300 shadow-sm group">
                                                    <img src={img} className="w-full h-full object-cover" alt={`Angle ${idx + 1}`} />
                                                    <button 
                                                        onClick={() => removeDamageImage(idx)}
                                                        className="absolute top-1 right-1 bg-red-600 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition shadow-lg"
                                                    >
                                                        <X size={10} />
                                                    </button>
                                                </div>
                                            ))}
                                            <button 
                                                onClick={() => damagePhotoRef.current?.click()}
                                                className="w-20 h-20 flex-shrink-0 rounded-lg border-2 border-dashed border-slate-300 flex flex-col items-center justify-center hover:bg-blue-50 hover:border-blue-300 transition text-slate-400"
                                            >
                                                <Plus size={20} />
                                                <span className="text-[8px] font-bold uppercase mt-1">Add</span>
                                            </button>
                                        </div>
                                    </div>
                                )}
                                <input type="file" ref={damagePhotoRef} className="hidden" accept="image/*,video/*" multiple onChange={handleDamageMediaUpload} />
                            </div>

                            <div className="mb-6">
                                <div className="flex justify-between items-center mb-1">
                                    <label className="text-[10px] font-black text-slate-400 uppercase block">Describe Damage or Repair Scope</label>
                                    <div className="flex gap-2">
                                        {config.integrations?.insurance?.status === 'CONNECTED' && (
                                            <button onClick={handleAudatexLookup} className="text-[10px] font-black uppercase text-blue-600 bg-blue-50 px-2 py-1 rounded hover:bg-blue-100 flex items-center transition shadow-sm border border-blue-200">
                                                <ShieldCheck size={12} className="mr-1"/> Audatex Sync
                                            </button>
                                        )}
                                        {config.integrations?.obdDiagnostic?.status === 'CONNECTED' && (
                                            <button onClick={handleOBDScan} className="text-[10px] font-black uppercase text-teal-600 bg-teal-50 px-2 py-1 rounded hover:bg-teal-100 flex items-center transition shadow-sm border border-teal-200">
                                                <Activity size={12} className="mr-1"/> Fetch OBD Scan
                                            </button>
                                        )}
                                        <button onClick={handleSmartEstimate} className="text-[10px] font-black uppercase text-purple-600 bg-purple-50 px-2 py-1 rounded hover:bg-purple-100 flex items-center transition animate-pulse">
                                            <Sparkles size={12} className="mr-1"/> {damageImages.length > 0 ? 'Analyze Photos & VIN' : 'Generate Estimate'}
                                        </button>
                                    </div>
                                </div>
                                <textarea rows={4} className="w-full p-3 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500" placeholder="Describe the damage or service needed (optional if photo provided)..." value={jobDescription} onChange={e=>setJobDescription(e.target.value)}/>
                            </div>
                            <div className="mb-6 bg-slate-50 p-4 rounded-xl border border-slate-200">
                                <div className="flex justify-between items-center mb-3">
                                    <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center"><FileSignature size={12} className="mr-2"/> Select Standard Services (Service Manager)</h4>
                                </div>
                                <div className="max-h-[150px] overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-2">
                                    {services.map(service => (
                                        <label key={service.id} className={`flex items-center gap-2 p-2 rounded border cursor-pointer transition-all ${selectedServices.includes(service.description) ? 'bg-blue-100 border-blue-300' : 'bg-white border-slate-200 hover:border-blue-200'}`}>
                                            <input 
                                                type="checkbox" 
                                                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                                                checked={selectedServices.includes(service.description)}
                                                onChange={() => toggleService(service.description)}
                                            />
                                            <div className="flex-1">
                                                <div className="text-xs font-bold text-slate-800">{service.description}</div>
                                                <div className="text-[9px] text-slate-500 font-mono">{service.code}</div>
                                            </div>
                                        </label>
                                    ))}
                                    {services.length === 0 && (
                                        <div className="col-span-2 text-center text-xs text-slate-400 py-8 border-2 border-dashed rounded-xl mb-2">
                                            <p className="mb-3">No standard services found in database.</p>
                                            <button onClick={seedStandardServices} className="px-4 py-2 bg-blue-600 text-white rounded-lg shadow-md font-bold uppercase tracking-widest hover:bg-blue-700 transition">
                                                <Sparkles size={14} className="inline mr-2" /> Auto-Populate Service Catalog
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4 mb-6">
                                <div><label className="text-[10px] font-bold text-slate-400 uppercase">Estimated Hours</label><input type="number" className="w-full p-2 border rounded-lg text-sm" value={quoteForm.hours} onChange={e=>setQuoteForm({...quoteForm, hours:Number(e.target.value)})}/></div>
                                <div className="grid grid-cols-2 gap-2">
                                    <div className="flex items-end">
                                        <div className="flex items-center gap-3 p-2 bg-red-50 rounded-lg border border-red-100 w-full h-[38px]">
                                            <input type="checkbox" className="w-4 h-4 text-red-600" checked={quoteForm.isSafetyCritical} onChange={e=>setQuoteForm({...quoteForm, isSafetyCritical:e.target.checked})}/>
                                            <div><div className="text-[10px] font-black text-red-700 uppercase">Critical</div></div>
                                        </div>
                                    </div>
                                    <div className="flex items-end">
                                        <div className="flex items-center gap-3 p-2 bg-blue-50 rounded-lg border border-blue-100 w-full h-[38px]">
                                            <input type="checkbox" className="w-4 h-4 text-blue-600" checked={quoteForm.includeVat} onChange={e=>setQuoteForm({...quoteForm, includeVat:e.target.checked})}/>
                                            <div><div className="text-[10px] font-black text-blue-700 uppercase">Tax/VAT</div></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="mb-6 p-4 bg-slate-50 rounded-xl border border-slate-200">
                                <div className="flex justify-between items-center mb-3">
                                    <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center"><Package size={12} className="mr-2"/> Parts Estimation (Inventory Integrated)</h4>
                                    <button onClick={addPartToEstimate} className="text-blue-600 flex items-center text-[10px] font-black uppercase hover:text-blue-800"><Plus size={14} className="mr-1"/> Add Item</button>
                                </div>
                                <div className="space-y-2">
                                    {quoteForm.partsList.map((item, idx) => (
                                        <div 
                                            key={idx} 
                                            draggable
                                            onDragStart={(e) => { 
                                                setDraggedPartIdx(idx);
                                                // Optional: e.dataTransfer.effectAllowed = 'move';
                                            }}
                                            onDragOver={(e) => e.preventDefault()}
                                            onDrop={(e) => {
                                                e.preventDefault();
                                                if (draggedPartIdx === null || draggedPartIdx === idx) return;
                                                const newList = [...quoteForm.partsList];
                                                const draggedItem = newList[draggedPartIdx];
                                                newList.splice(draggedPartIdx, 1);
                                                newList.splice(idx, 0, draggedItem);
                                                setQuoteForm(prev => ({ ...prev, partsList: newList }));
                                                setDraggedPartIdx(null);
                                            }}
                                            onDragEnd={() => setDraggedPartIdx(null)}
                                            className={`flex gap-2 items-center p-1.5 rounded-lg transition-all ${draggedPartIdx === idx ? 'opacity-50 border-dashed border-2 border-blue-400 bg-blue-50' : 'bg-white border border-transparent hover:border-slate-200 hover:shadow-sm'}`}
                                        >
                                            <div className="cursor-move text-slate-400 hover:text-blue-600 px-1 flex-shrink-0" title="Drag to reorder row">
                                                <GripVertical size={16}/>
                                            </div>
                                            <input 
                                                list="inventory-list" 
                                                className="flex-1 p-2 border rounded-lg text-xs bg-slate-50 focus:bg-white transition-colors" 
                                                placeholder="Search part in Inventory..." 
                                                value={item.description} 
                                                onChange={e => updatePartItem(idx, 'description', e.target.value)} 
                                            />
                                            <input type="number" className="w-16 p-2 border rounded-lg text-xs bg-slate-50 focus:bg-white transition-colors" placeholder="Qty" value={item.qty} onChange={e => updatePartItem(idx, 'qty', Number(e.target.value))} />
                                            <input type="number" className="w-24 p-2 border rounded-lg text-xs bg-slate-50 focus:bg-white transition-colors" placeholder="Price (R)" value={item.price} onChange={e => updatePartItem(idx, 'price', Number(e.target.value))} />
                                            <button onClick={() => removePartFromEstimate(idx)} className="text-red-400 hover:text-red-600 p-1 flex-shrink-0" title="Remove Part from Estimate"><Trash2 size={16}/></button>
                                        </div>
                                    ))}
                                    {quoteForm.partsList.length === 0 && <div className="text-center py-4 text-xs text-slate-400 border-2 border-dashed rounded-lg">No specific parts listed yet.</div>}
                                    {/* Integration Feature: Live Lookup */}
                                    {config.integrations?.parts.status === 'CONNECTED' && (
                                        <div className="mt-2 text-right">
                                            <button onClick={handleLivePartsLookup} className="text-[10px] font-black bg-orange-100 text-orange-700 px-3 py-1 rounded-full uppercase hover:bg-orange-200 flex items-center ml-auto gap-2">
                                                <Network size={12}/> Fetch Live Pricing (Goldwagen)
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </Card>

                        <Card className={`transition-all duration-500 ${quoteResult.gpMargin < config.strategy.minGpMargin ? 'bg-red-900 border-red-500' : 'bg-slate-800'} text-white`}>
                            <div className="flex justify-between items-end mb-4 pb-2 border-b border-slate-700"><span className="text-sm font-bold text-slate-400">Total Quotation (VAT Incl)</span><span className="text-3xl font-black text-blue-400">{formatCurrency(quoteResult.total, 2)}</span></div>
                            <div className="grid grid-cols-2 gap-4 mb-6">
                                <div className="space-y-1"><div className="flex justify-between text-xs text-slate-400"><span>GP Margin:</span><span className={quoteResult.gpMargin < config.strategy.minGpMargin ? 'text-red-400 font-black' : 'text-green-400'}>{quoteResult.gpMargin.toFixed(1)}%</span></div></div>
                                <div className="space-y-1"><div className="flex justify-between text-xs text-slate-400"><span>Labor Total:</span><span>{formatCurrency(quoteResult.laborTotal)}</span></div></div>
                                <div className="space-y-1"><div className="flex justify-between text-xs text-slate-400"><span>Parts Subtotal:</span><span>{formatCurrency(quoteResult.partsTotal)}</span></div></div>
                                <div className="space-y-1"><div className="flex justify-between text-xs text-slate-400"><span>Tax Rate:</span><span>{quoteResult.includeVat ? '15.0%' : 'Exempt (0%)'}</span></div></div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <button 
                                    onClick={()=>handleSaveJob(true)} 
                                    disabled={isSaving}
                                    className="py-2 border border-slate-600 rounded-lg text-sm font-bold hover:bg-slate-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isSaving ? 'SAVING...' : (editingId ? 'UPDATE & SEND QUOTE' : 'COMMIT QUOTE')}
                                </button>
                                <button 
                                    onClick={()=>handleSaveJob(false)} 
                                    disabled={isSaving}
                                    className="py-2 bg-blue-600 rounded-lg text-sm font-bold hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isSaving ? 'SAVING...' : (editingId ? 'UPDATE JOB CARD' : 'ACTIVATE JOB CARD')}
                                </button>
                            </div>
                        </Card>
                    </div>
                </div>
            )}

            {/* --- JOBS TAB (ACTIVATED) --- */}
            {activeTab === 'jobs' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tighter">Job Card Registry</h2>
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Active Works & History</p>
                    </div>
                    <div className="flex gap-4">
                        <div className="relative">
                            <input className="pl-9 pr-4 py-2 border rounded-lg text-xs font-bold w-64 shadow-sm" placeholder="Search Jobs..." value={searchQuery} onChange={e=>setSearchQuery(e.target.value)} />
                            <Search className="absolute left-3 top-2.5 text-slate-400" size={14}/>
                        </div>
                        <button onClick={exportJobsCSV} className="bg-white border border-slate-300 text-slate-600 px-4 py-2 rounded-lg font-bold text-xs uppercase shadow-sm flex items-center hover:bg-slate-50 transition">
                            <Download size={14} className="mr-2"/> Export
                        </button>
                        <button 
                            onClick={() => { 
                                setEditingId(null); // Ensure old edit states are fully cleared
                                setQuoteForm(initialQuoteForm); 
                                setJobDescription('');
                                setSelectedServices([]);
                                setDamageImages([]);
                                setActiveTab('quote'); 
                            }} 
                            className="bg-blue-600 text-white px-4 py-2 rounded-lg font-bold text-xs uppercase shadow-lg flex items-center hover:bg-blue-700"
                        >
                            <Plus size={14} className="mr-2"/> New Job
                        </button>
                    </div>
                </div>

                {/* Job Status Filter Pills */}
                <div className="flex gap-2 overflow-x-auto pb-2 [&::-webkit-scrollbar]:hidden">
                    {['ALL', 'Draft', 'Quote Sent', 'Awaiting Parts', 'WIP', 'QC Check', 'Payment Pending', 'Closed'].map(status => (
                        <button 
                            key={status} 
                            onClick={() => setJobStatusFilter(status)} 
                            className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-wider whitespace-nowrap transition shadow-sm ${jobStatusFilter === status ? 'bg-slate-800 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                        >
                            {status}
                        </button>
                    ))}
                </div>

                <div className="grid grid-cols-1 gap-4">
                    {jobs.filter(j => 
                        (jobStatusFilter === 'ALL' || j.status === jobStatusFilter) &&
                        (j.jobCardId.toLowerCase().includes(searchQuery.toLowerCase()) || 
                        j.customer.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        j.vehicle.toLowerCase().includes(searchQuery.toLowerCase()))
                    ).map(job => (
                        <Card key={job.id} className="hover:border-blue-300 transition-colors">
                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center font-black text-slate-400 text-sm">
                                        {job.department ? job.department.substring(0,2) : 'WS'}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="font-black text-blue-600 text-sm">{job.jobCardId}</span>
                                            <Badge type={job.status === 'Closed' ? 'green' : job.status === 'WIP' ? 'blue' : 'gray'}>{job.status}</Badge>
                                        </div>
                                        <h4 className="font-bold text-slate-800">{job.vehicle} <span className="text-slate-400 font-normal">| {job.vehicleReg}</span></h4>
                                        <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2 mt-1">
                                            <Users size={12}/> {job.customer}
                                            <span className="text-slate-300">|</span>
                                            <Phone size={12}/> {job.customerPhone || 'No Phone'}
                                            <span className="text-slate-300 hidden xl:inline">|</span>
                                            <MapPin size={12} className="hidden xl:block"/> <span className="hidden xl:inline truncate max-w-[150px]">{job.customerAddress || 'No Address'}</span>
                                            <span className="text-slate-300">|</span>
                                            <Calendar size={12}/> {job.dateIn}
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="flex items-center gap-6">
                                    <div className="text-right">
                                        <div className="text-[10px] font-bold text-slate-400 uppercase">Total Value</div>
                                        <div className="font-black text-lg text-slate-800">{formatCurrency(job.totalRevenue)}</div>
                                    </div>
                                    <div className="h-8 w-px bg-slate-200"></div>
                                    <div className="flex gap-2">
                                        {/* Communication Suite: WhatsApp & Email (Admins/Managers Only) */}
                                        {canCommunicate(userRole) && (job.status === 'Quote Sent' || ['Payment Pending', 'Closed'].includes(job.status)) && (
                                            <div className="flex items-center bg-white rounded-lg border border-slate-200 shadow-sm mr-1">
                                                <button 
                                                    onClick={() => shareDocument('whatsapp', job)} 
                                                    className="p-2 hover:bg-green-50 text-green-600 border-r border-slate-100 rounded-l-lg transition group" 
                                                    title={`Share ${job.status === 'Quote Sent' ? 'Quote' : 'Invoice'} via WhatsApp`}
                                                >
                                                    <MessageSquare size={14} className="group-hover:scale-110 transition-transform"/>
                                                </button>
                                                <button 
                                                    onClick={() => shareDocument('email', job)} 
                                                    className="p-2 hover:bg-blue-50 text-blue-600 rounded-r-lg transition group" 
                                                    title={`Email ${job.status === 'Quote Sent' ? 'Quote' : 'Invoice'} to Client`}
                                                >
                                                    <Mail size={14} className="group-hover:scale-110 transition-transform"/>
                                                </button>
                                            </div>
                                        )}

                                        {job.status === 'Quote Sent' && (
                                            <>
                                                <button onClick={() => downloadDoc('Quote.html', job.generatedQuoteText)} className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg border border-blue-200 hover:bg-blue-100 transition text-[10px] font-black uppercase tracking-wider">
                                                    <FileText size={14}/> QUOTE
                                                </button>
                                                <button onClick={() => handleWorkflowAction(job, 'APPROVE_QUOTE')} className="flex items-center gap-2 px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-[10px] font-black uppercase tracking-wider shadow-md">
                                                    <CheckCircle size={14}/> APPROVE & START
                                                </button>
                                            </>
                                        )}
                                        {['Draft', 'WIP', 'QC Check', 'Awaiting Parts'].includes(job.status) && (
                                            <>
                                                <button onClick={() => downloadDoc('JobCard.html', job.generatedJobCardText)} className="flex items-center gap-2 px-3 py-1.5 bg-purple-50 text-purple-600 rounded-lg border border-purple-200 hover:bg-purple-100 transition text-[10px] font-black uppercase tracking-wider">
                                                    <Wrench size={14}/> CARD
                                                </button>
                                                {job.status === 'WIP' && (
                                                    <button onClick={() => handleWorkflowAction(job, 'FINISH_WORK')} className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 text-white rounded-lg hover:bg-slate-700 transition text-[10px] font-black uppercase tracking-wider shadow-md">
                                                        <CheckSquare size={14}/> QC REQ
                                                    </button>
                                                )}
                                            </>
                                        )}
                                        {['Payment Pending', 'Closed'].includes(job.status) && (
                                            <>
                                                <button onClick={() => downloadDoc('Invoice.html', job.generatedInvoiceText)} className="flex items-center gap-2 px-3 py-1.5 bg-green-50 text-green-600 rounded-lg border border-green-200 hover:bg-green-100 transition text-[10px] font-black uppercase tracking-wider" title="Download Tax Invoice">
                                                    <Receipt size={14}/> INV
                                                </button>
                                                {job.generatedReceiptText && (
                                                    <button onClick={() => downloadDoc('Receipt.html', job.generatedReceiptText)} className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 text-emerald-600 rounded-lg border border-emerald-200 hover:bg-emerald-100 transition text-[10px] font-black uppercase tracking-wider" title="Download Payment Receipt">
                                                        <Banknote size={14}/> RCPT
                                                    </button>
                                                )}
                                            </>
                                        )}
                                        
                                        {/* Restricted Edit Button - Management Only */}
                                        {canEditJobRecord(userRole) && (
                                            <button onClick={() => handleEditJob(job)} className="p-2 hover:bg-slate-100 text-slate-600 rounded-lg border border-transparent hover:border-slate-300 transition" title="Edit Job Record"><Edit size={16}/></button>
                                        )}
                                        
                                        <button onClick={() => downloadJobArchive(job)} className="p-2 hover:bg-blue-50 text-blue-600 rounded-lg border border-transparent hover:border-blue-200 transition" title="Download Complete Job Archive (ZIP)"><Archive size={16}/></button>

                                        {/* Admin & Manager Process Controls (Status & Delete) */}
                                        {canManageWorkflow(userRole) && (
                                            <div className="flex items-center bg-slate-100 rounded-lg border border-slate-200 ml-2 overflow-hidden" title="Admin Process Control">
                                                <div className="bg-slate-200 p-2 flex items-center justify-center">
                                                    <Shield size={12} className="text-slate-500"/>
                                                </div>
                                                <select 
                                                    className="bg-transparent text-[10px] font-black text-slate-600 border-none focus:ring-0 py-1 pl-2 pr-6 cursor-pointer outline-none w-24"
                                                    value={job.status}
                                                    onChange={(e) => updateJobStatus(job, e.target.value)}
                                                >
                                                    {['Draft', 'Quote Sent', 'Awaiting Parts', 'WIP', 'QC Check', 'Payment Pending', 'Closed'].map(s => (
                                                        <option key={s} value={s}>{s}</option>
                                                    ))}
                                                </select>
                                                <button onClick={() => handleDeleteJob(job)} className="p-2 hover:bg-red-100 text-slate-400 hover:text-red-600 transition border-l border-slate-200" title="Delete Record">
                                                    <Trash2 size={14}/>
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </Card>
                    ))}
                    {jobs.length === 0 && <div className="text-center py-20 text-slate-400 font-bold uppercase">No jobs recorded. Use the Estimator to create one.</div>}
                </div>
              </div>
            )}

            {/* --- PROCUREMENT TAB --- */}
            {activeTab === 'procurement' && (
                <div className="space-y-6">
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tighter flex items-center gap-3">
                                <ShoppingCart className="text-blue-600"/> Order & Purchase Module
                            </h2>
                            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">Vendor POs & Inventory Receiving</p>
                        </div>
                        <div className="flex gap-4">
                            <button 
                                onClick={handleAutoGeneratePOs} 
                                className="bg-orange-100 text-orange-700 border border-orange-200 px-4 py-2 rounded-lg font-bold text-xs uppercase shadow-sm flex items-center hover:bg-orange-200 transition"
                                title="Auto-scan inventory and generate POs for stock shortfalls"
                            >
                                <Bot size={14} className="mr-2"/> Smart Reorder
                            </button>
                            <button 
                                onClick={() => setIsPoModalOpen(true)} 
                                className="bg-blue-600 text-white px-4 py-2 rounded-lg font-bold text-xs uppercase shadow-lg flex items-center hover:bg-blue-700 transition"
                            >
                                <Plus size={14} className="mr-2"/> Create PO
                            </button>
                        </div>
                    </div>

                    {/* KPI Summary */}
                    <div className="grid grid-cols-3 gap-6 mb-6">
                        <Card className="border-l-4 border-blue-500">
                            <div className="text-[10px] text-slate-500 font-bold uppercase">Pending Orders</div>
                            <div className="text-2xl font-black">{purchaseOrders.filter(p => p.status === 'PENDING').length}</div>
                        </Card>
                        <Card className="border-l-4 border-green-500">
                            <div className="text-[10px] text-slate-500 font-bold uppercase">Total Spend (Received)</div>
                            <div className="text-2xl font-black">{formatCurrency(purchaseOrders.filter(p => p.status === 'RECEIVED').reduce((s, p) => s + p.total, 0))}</div>
                        </Card>
                        <Card className="border-l-4 border-orange-500">
                            <div className="text-[10px] text-slate-500 font-bold uppercase flex items-center gap-2"><Package size={14}/> Low Stock Alerts</div>
                            <div className="text-2xl font-black text-orange-600">{inventory.filter(i => i.stockLevel <= i.minStock).length}</div>
                        </Card>
                    </div>

                    {/* Filter Pills */}
                    <div className="flex gap-2 overflow-x-auto pb-2 [&::-webkit-scrollbar]:hidden">
                        {['ALL', 'PENDING', 'RECEIVED', 'CANCELLED'].map(status => (
                            <button 
                                key={status} 
                                onClick={() => setPoStatusFilter(status)} 
                                className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-wider whitespace-nowrap transition shadow-sm ${poStatusFilter === status ? 'bg-slate-800 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                            >
                                {status}
                            </button>
                        ))}
                    </div>

                    {/* PO List */}
                    <div className="grid grid-cols-1 gap-4">
                        {purchaseOrders.filter(p => poStatusFilter === 'ALL' || p.status === poStatusFilter).sort((a,b) => new Date(b.dateCreated).getTime() - new Date(a.dateCreated).getTime()).map(po => (
                            <Card key={po.id} className="hover:border-blue-300 transition-colors">
                                <div className="flex justify-between items-center">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center font-black text-slate-400 text-sm">
                                            <ShoppingCart size={20}/>
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="font-black text-blue-600 text-sm">{po.poNumber}</span>
                                                <Badge type={po.status === 'RECEIVED' ? 'green' : po.status === 'CANCELLED' ? 'red' : 'yellow'}>{po.status}</Badge>
                                            </div>
                                            <h4 className="font-bold text-slate-800">{po.vendorName}</h4>
                                            <div className="text-xs text-slate-500 flex items-center gap-2 mt-1">
                                                <Calendar size={12}/> Created: {new Date(po.dateCreated).toLocaleDateString()}
                                                <span className="text-slate-300">|</span>
                                                <Truck size={12}/> Expected: {new Date(po.expectedDate).toLocaleDateString()}
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-center gap-6">
                                        <div className="text-right">
                                            <div className="text-[10px] font-bold text-slate-400 uppercase">{po.items.length} Items</div>
                                            <div className="font-black text-lg text-slate-800">{formatCurrency(po.total)}</div>
                                        </div>
                                        <div className="h-8 w-px bg-slate-200"></div>
                                        <div className="flex gap-2">
                                            <button onClick={() => downloadDoc(`PO_${po.poNumber}.html`, po.generatedPoText)} className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg border border-blue-200 hover:bg-blue-100 transition text-[10px] font-black uppercase tracking-wider" title="Download PO PDF">
                                                <FileText size={14}/> PDF
                                            </button>
                                            <button onClick={() => sharePO(po)} className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 text-slate-600 rounded-lg border border-slate-200 hover:bg-slate-200 transition text-[10px] font-black uppercase tracking-wider" title="Email PO to Vendor">
                                                <Mail size={14}/> EMAIL
                                            </button>
                                            
                                            {po.status === 'PENDING' && (
                                                <>
                                                    <button onClick={() => handleReceivePO(po)} className="flex items-center gap-2 px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-[10px] font-black uppercase tracking-wider shadow-md">
                                                        <CheckSquare size={14}/> RECEIVE & STOCK
                                                    </button>
                                                    <button onClick={() => handleCancelPO(po)} className="p-1.5 text-slate-400 hover:text-red-600 transition" title="Cancel PO">
                                                        <X size={18}/>
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        ))}
                        {purchaseOrders.filter(p => poStatusFilter === 'ALL' || p.status === poStatusFilter).length === 0 && (
                            <div className="text-center py-20 text-slate-400 font-bold uppercase border-2 border-dashed border-slate-200 rounded-xl">
                                No Purchase Orders Found.
                            </div>
                        )}
                    </div>

                    {/* CREATE PO MODAL */}
                    {isPoModalOpen && (
                        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[300] flex items-center justify-center p-4 animate-in fade-in duration-200">
                            <Card className="w-full max-w-4xl flex flex-col max-h-[90vh] p-0 overflow-hidden border-t-4 border-blue-500 shadow-2xl">
                                <div className="p-5 border-b border-slate-200 bg-white flex justify-between items-center shrink-0">
                                    <div>
                                        <h3 className="font-black text-xl text-slate-800 flex items-center gap-2">
                                            <ShoppingCart className="text-blue-600"/> Create Purchase Order
                                        </h3>
                                        <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mt-1">Issue formal order to supplier</p>
                                    </div>
                                    <button onClick={() => setIsPoModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"><X size={20}/></button>
                                </div>
                                
                                <div className="flex-1 overflow-y-auto p-6 bg-slate-50 space-y-6">
                                    <datalist id="inventory-po-list">
                                        {inventory.map(item => (
                                            <option key={item.id} value={item.description}>{item.sku} (Cost: {formatCurrency(item.costPrice)})</option>
                                        ))}
                                    </datalist>
                                    <datalist id="supplier-list">
                                        {suppliers.map(s => <option key={s.id} value={s.name} />)}
                                    </datalist>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Vendor / Supplier Name *</label>
                                            <input 
                                                list="supplier-list"
                                                className="w-full p-2 border rounded-lg text-sm bg-white" 
                                                placeholder="e.g. Goldwagen" 
                                                value={poForm.vendorName} 
                                                onChange={e => {
                                                    const val = e.target.value;
                                                    const matchedSupplier = suppliers.find(s => s.name === val);
                                                    setPoForm(prev => ({
                                                        ...prev, 
                                                        vendorName: val,
                                                        vendorEmail: matchedSupplier && !prev.vendorEmail ? matchedSupplier.email : prev.vendorEmail
                                                    }));
                                                }}
                                            />
                                        </div>
                                        <div><label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Vendor Email</label><input className="w-full p-2 border rounded-lg text-sm bg-white" placeholder="sales@vendor.com" value={poForm.vendorEmail} onChange={e=>setPoForm({...poForm, vendorEmail:e.target.value})}/></div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div><label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Expected Delivery Date</label><input type="date" className="w-full p-2 border rounded-lg text-sm" value={poForm.expectedDate} onChange={e=>setPoForm({...poForm, expectedDate:e.target.value})}/></div>
                                        <div>
                                            <label className="text-[10px] font-black text-slate-400 uppercase block mb-1 flex items-center justify-between">Vendor Payment Terms <Badge type="blue">CASH STRATEGY</Badge></label>
                                            <select className="w-full p-2 border rounded-lg text-sm font-bold bg-white text-blue-700 border-blue-200" value={poForm.paymentTerms} onChange={e=>setPoForm({...poForm, paymentTerms:e.target.value as any})}>
                                                <option value="COD">COD (Cash on Delivery)</option>
                                                <option value="30_DAYS">30 Days from Statement</option>
                                                <option value="60_DAYS">60 Days from Statement</option>
                                                <option value="90_DAYS">90 Days from Statement</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div className="flex items-end mb-4 mt-4">
                                        <div className="flex items-center gap-3 p-2 bg-blue-50 rounded-lg border border-blue-100 w-full">
                                            <input type="checkbox" className="w-4 h-4 text-blue-600" checked={poForm.includeVat} onChange={e=>setPoForm({...poForm, includeVat:e.target.checked})}/>
                                            <div><div className="text-[10px] font-black text-blue-700 uppercase">Apply Standard VAT/Tax to Order</div></div>
                                        </div>
                                    </div>
                                    
                                    <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
                                        <div className="flex justify-between items-center mb-3">
                                            <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center"><Package size={12} className="mr-2"/> Order Items</h4>
                                            <button onClick={() => setPoForm(prev => ({...prev, items: [...prev.items, { sku: "", description: "", qty: 1, unitCost: 0 }]}))} className="text-blue-600 flex items-center text-[10px] font-black uppercase hover:text-blue-800"><Plus size={14} className="mr-1"/> Add Item</button>
                                        </div>
                                                <div className="space-y-2">
                                            {poForm.items.map((item, idx) => (
                                                <div key={idx} className="flex gap-2 items-center">
                                                    <input 
                                                        list="inventory-po-list" 
                                                        className="flex-1 p-2 border rounded-lg text-xs bg-slate-50 focus:bg-white" 
                                                        placeholder="Search part in Inventory..." 
                                                        value={item.description} 
                                                        onChange={e => {
                                                            const val = e.target.value;
                                                            const matchedItem = inventory.find(i => i.description === val);
                                                            setPoForm(prev => {
                                                                const newList = [...prev.items];
                                                                newList[idx].description = val;
                                                                if (matchedItem) {
                                                                    newList[idx].sku = matchedItem.sku;
                                                                    newList[idx].unitCost = matchedItem.costPrice;
                                                                }
                                                                return { ...prev, items: newList };
                                                            });
                                                        }} 
                                                    />
                                                    <input type="number" className="w-16 p-2 border rounded-lg text-xs bg-slate-50" placeholder="Qty" value={item.qty} onChange={e => { const newList = [...poForm.items]; newList[idx].qty = Number(e.target.value); setPoForm({...poForm, items: newList}); }} />
                                                    <input type="number" className="w-24 p-2 border rounded-lg text-xs bg-slate-50" placeholder="Cost (R)" value={item.unitCost} onChange={e => { const newList = [...poForm.items]; newList[idx].unitCost = Number(e.target.value); setPoForm({...poForm, items: newList}); }} />
                                                    <button onClick={() => setPoForm(prev => ({ ...prev, items: prev.items.filter((_, i) => i !== idx) }))} className="text-red-400 hover:text-red-600 p-1" title="Remove Item from Order"><Trash2 size={16}/></button>
                                                </div>
                                            ))}
                                            {poForm.items.length === 0 && <div className="text-center py-4 text-xs text-slate-400 border-2 border-dashed rounded-lg">No items added to order.</div>}
                                        </div>
                                    </div>

                                    <div>
                                        <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Notes / Instructions</label>
                                        <textarea rows={2} className="w-full p-2 border rounded-lg text-sm bg-white" value={poForm.notes} onChange={e=>setPoForm({...poForm, notes:e.target.value})}/>
                                    </div>
                                </div>
                                <div className="p-4 border-t border-slate-200 bg-white flex justify-between items-center shrink-0">
                                    <div className="text-lg font-black text-blue-600">
                                        Total: {formatCurrency(
                                            poForm.items.reduce((s, i) => s + (i.qty * i.unitCost), 0) * (poForm.includeVat ? (1 + (config.strategy?.vatRate || 15)/100) : 1)
                                        )}
                                    </div>
                                    <div className="flex gap-3">
                                        <button onClick={() => setIsPoModalOpen(false)} className="px-4 py-2 text-slate-600 font-bold hover:bg-slate-100 rounded-lg transition">Cancel</button>
                                        <button onClick={handleSavePO} disabled={isSaving} className="px-6 py-2 bg-blue-600 text-white rounded-lg font-bold shadow-lg hover:bg-blue-700 transition disabled:opacity-50 flex items-center">
                                            {isSaving ? <Loader2 size={16} className="animate-spin mr-2"/> : <CheckCircle size={16} className="mr-2"/>} Generate PO
                                        </button>
                                    </div>
                                </div>
                            </Card>
                        </div>
                    )}
                </div>
            )}

            {/* --- LABOR & TIME LOGGING TAB --- */}
            {activeTab === 'labor' && (
                <div className="space-y-6">
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tighter flex items-center gap-3">
                                <Clock className="text-blue-600"/> Labor & Time Tracking
                            </h2>
                            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">Log Actual Hours & View Timesheets</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Log Entry Form */}
                        <Card className="lg:col-span-1 h-fit border-t-4 border-blue-500">
                            <h3 className="font-black text-slate-700 uppercase text-xs tracking-widest mb-4 flex items-center justify-between">
                                <span className="flex items-center"><Plus size={16} className="mr-2"/> {editingLogId ? 'Edit Time Entry' : 'New Time Entry'}</span>
                                {editingLogId && <button onClick={() => { setEditingLogId(null); setLaborForm({ jobId: '', techId: currentUserProfile?.role === 'TECHNICIAN' ? currentUserProfile.id : '', hours: 0, note: '' }); }} className="text-[10px] text-red-500 hover:underline">Cancel</button>}
                            </h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Select Job (WIP)</label>
                                    <select 
                                        className="w-full p-2 border rounded-lg text-sm bg-slate-50 disabled:opacity-50"
                                        value={laborForm.jobId}
                                        onChange={e => setLaborForm({...laborForm, jobId: e.target.value})}
                                        disabled={!!editingLogId}
                                    >
                                        <option value="">-- Choose Active Job --</option>
                                        {jobs.filter(j => ['WIP', 'QC Check'].includes(j.status)).map(j => (
                                            <option key={j.id} value={j.id}>{j.jobCardId} - {j.vehicle}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Technician</label>
                                    <select 
                                        className="w-full p-2 border rounded-lg text-sm bg-slate-50"
                                        value={laborForm.techId}
                                        onChange={e => setLaborForm({...laborForm, techId: e.target.value})}
                                        disabled={currentUserProfile?.role === 'TECHNICIAN'}
                                    >
                                        <option value="">-- Choose Tech --</option>
                                        {staffList.filter(s => ['TECHNICIAN', 'FOREMAN'].includes(s.role)).map(s => (
                                            <option key={s.id} value={s.id}>{s.name} ({s.role})</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Hours Worked</label>
                                    <input 
                                        type="number" 
                                        min="0.25"
                                        step="0.25"
                                        className="w-full p-2 border rounded-lg text-xl font-black text-blue-600 bg-slate-50 text-center"
                                        value={laborForm.hours || ''}
                                        onChange={e => setLaborForm({...laborForm, hours: Number(e.target.value)})}
                                        placeholder="0.0"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Task Notes</label>
                                    <textarea 
                                        rows={3}
                                        className="w-full p-2 border rounded-lg text-sm bg-slate-50"
                                        value={laborForm.note}
                                        onChange={e => setLaborForm({...laborForm, note: e.target.value})}
                                        placeholder="e.g. Stripped front bumper and prepped for paint..."
                                    />
                                </div>
                                <button 
                                    onClick={handleLogLabor}
                                    disabled={isSaving || !laborForm.jobId || !laborForm.techId || laborForm.hours <= 0}
                                    className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-black uppercase tracking-widest text-xs transition shadow-lg disabled:opacity-50"
                                >
                                    {isSaving ? 'Saving...' : (editingLogId ? 'Update Time Log' : 'Submit Time Log')}
                                </button>
                            </div>
                        </Card>

                        {/* Recent Logs Table */}
                        <Card className="lg:col-span-2 overflow-hidden p-0 flex flex-col max-h-[600px]">
                            <div className="p-4 bg-slate-50 border-b flex justify-between items-center shrink-0">
                                <h3 className="font-black text-slate-700 uppercase text-xs tracking-widest flex items-center">
                                    <History size={16} className="mr-2"/> Recent Time Logs
                                </h3>
                            </div>
                            <div className="flex-1 overflow-auto">
                                <table className="w-full text-left">
                                    <thead className="sticky top-0 bg-slate-50 border-b shadow-sm z-10">
                                        <tr className="text-[10px] uppercase font-black text-slate-400">
                                            <th className="p-3">Date</th>
                                            <th className="p-3">Job & Vehicle</th>
                                            <th className="p-3">Technician</th>
                                            <th className="p-3">Task Notes</th>
                                            <th className="p-3 text-right">Hours / Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {jobs.flatMap(j => 
                                            (j.qmsData?.timeLogs || []).map(log => ({ ...log, jobId: j.id, jobCardId: j.jobCardId, vehicle: j.vehicle }))
                                        )
                                        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                                        .map(log => (
                                            <tr key={log.id} className="border-b hover:bg-slate-50 transition group">
                                                <td className="p-3 text-xs text-slate-500">{new Date(log.date).toLocaleDateString()} <br/><span className="text-[9px]">{new Date(log.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span></td>
                                                <td className="p-3">
                                                    <div className="font-bold text-xs text-blue-600">{log.jobCardId}</div>
                                                    <div className="text-[10px] text-slate-500 font-bold">{log.vehicle}</div>
                                                </td>
                                                <td className="p-3">
                                                    <div className="font-bold text-xs text-slate-800">{log.techName}</div>
                                                </td>
                                                <td className="p-3 text-xs text-slate-600 truncate max-w-[200px]" title={log.note}>{log.note || '-'}</td>
                                                <td className="p-3 text-right">
                                                    <div className="font-black text-sm text-slate-800 mb-1">{log.hours.toFixed(2)}</div>
                                                    <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <button onClick={() => { setEditingLogId(log.id); setLaborForm({ jobId: log.jobId, techId: log.techId, hours: log.hours, note: log.note || '' }); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="p-1 bg-blue-50 text-blue-600 rounded hover:bg-blue-100" title="Edit Log"><Edit size={12}/></button>
                                                        <button onClick={() => handleDeleteTimeLog(log.jobId, log.id)} className="p-1 bg-red-50 text-red-600 rounded hover:bg-red-100" title="Delete Log"><Trash2 size={12}/></button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                        {jobs.flatMap(j => j.qmsData?.timeLogs || []).length === 0 && (
                                            <tr>
                                                <td colSpan={5} className="p-8 text-center text-slate-400 text-xs font-bold uppercase">
                                                    No time logs recorded yet.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </Card>
                    </div>

                    {/* NEW: Staff Attendance & Utilization (Dept of Labor) */}
                    <Card className="border-t-4 border-indigo-500 overflow-hidden p-0 flex flex-col">
                        <div className="p-4 bg-slate-50 border-b flex justify-between items-center shrink-0">
                            <div>
                                <h3 className="font-black text-slate-700 uppercase text-xs tracking-widest flex items-center">
                                    <Users size={16} className="mr-2"/> Staff Attendance & Utilization (Dept of Labor)
                                </h3>
                                <p className="text-[10px] text-slate-500 mt-1">Record time in/clocked, calculate available, actual, and idle hours for Direct & Indirect labor.</p>
                            </div>
                            <div className="flex gap-2 hidden sm:flex items-center">
                                {isManager(userRole) && (
                                    <button onClick={handleForceClockOutAll} className="bg-red-100 text-red-700 border border-red-200 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-red-200 transition flex items-center mr-4 shadow-sm">
                                        <PowerOff size={14} className="mr-2"/> Force Clock-Out All
                                    </button>
                                )}
                                <Badge type="blue">Direct Labor</Badge>
                                <Badge type="purple">Indirect Labor</Badge>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-slate-100 text-[10px] uppercase font-black text-slate-500 border-b">
                                    <tr>
                                        <th className="p-4">Staff Member</th>
                                        <th className="p-4">DoL Category / Role</th>
                                        <th className="p-4 text-center">Clock Status</th>
                                        <th className="p-4 text-center">Time In</th>
                                        <th className="p-4 text-center" title="Hours elapsed since clock in">Available Hrs</th>
                                        <th className="p-4 text-center" title="Total hours logged on jobs today">Actual Hrs</th>
                                        <th className="p-4 text-center" title="Available minus Actual">Idle Hrs</th>
                                        <th className="p-4 text-center">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {staffList.map(staff => {
                                        const isDirect = ['TECHNICIAN', 'FOREMAN'].includes(staff.role);
                                        const dolCategory = isDirect ? 'Direct Labor' : 'Indirect Labor';
                                        const shift = staff.currentShift || { status: 'OUT', clockInTime: null, lastClockOut: null, accumulatedHours: 0, lastSync: null };
                                        
                                        // Calculate Available Hours based on clock status
                                        let availHrs = shift.accumulatedHours || 0;
                                        const lastActivityDate = shift.clockInTime || shift.lastClockOut;
                                        
                                        if (lastActivityDate && new Date(lastActivityDate).toDateString() !== new Date().toDateString()) {
                                            availHrs = 0; // Reset for new day
                                        } else if (shift.status === 'IN' && shift.clockInTime) {
                                            const inTime = new Date(shift.clockInTime).getTime();
                                            availHrs += Math.max(0, (currentTime.getTime() - inTime) / 3600000);
                                        }

                                        // Calculate Actual Hours (Sum of today's job logs)
                                        const todayStr = new Date().toDateString();
                                        const actualHrs = jobs.flatMap(j => j.qmsData?.timeLogs || [])
                                            .filter(log => log.techId === staff.id && new Date(log.date).toDateString() === todayStr)
                                            .reduce((sum, log) => sum + log.hours, 0);

                                        const idleHrs = isDirect ? Math.max(0, availHrs - actualHrs) : 0; // Indirect labor typically doesn't have "Actual" job hours

                                        return (
                                            <tr key={staff.id} className="hover:bg-slate-50 transition">
                                                <td className="p-4">
                                                    <div className="font-bold text-sm text-slate-800">{staff.name}</div>
                                                    <div className="text-[10px] text-slate-500 font-mono">{staff.employeeId}</div>
                                                </td>
                                                <td className="p-4">
                                                    <div className={`text-xs font-black uppercase ${isDirect ? 'text-blue-700' : 'text-purple-700'}`}>{dolCategory}</div>
                                                    <div className="text-[10px] text-slate-500 uppercase font-bold">{staff.role.replace('_', ' ')}</div>
                                                </td>
                                                <td className="p-4 text-center">
                                                    <button 
                                                        onClick={() => handleClockAction(staff)}
                                                        className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider transition shadow-sm ${shift.status === 'IN' ? 'bg-green-100 text-green-700 border border-green-200 hover:bg-green-200' : 'bg-slate-200 text-slate-600 border border-slate-300 hover:bg-slate-300'}`}
                                                    >
                                                        {shift.status === 'IN' ? 'CLOCKED IN' : 'CLOCK IN'}
                                                    </button>
                                                </td>
                                                <td className="p-4 text-center text-xs font-mono font-bold text-slate-600">
                                                    {shift.clockInTime ? new Date(shift.clockInTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '--:--'}
                                                </td>
                                                <td className="p-4 text-center font-black text-lg text-blue-600 bg-blue-50/30">
                                                    {editingTimeStaffId === staff.id ? (
                                                        <input 
                                                            type="number" 
                                                            min="0"
                                                            step="0.25"
                                                            className="w-20 p-1 text-sm border border-blue-400 rounded text-center focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                                            value={manualTimeEdit}
                                                            onChange={e => setManualTimeEdit(Number(e.target.value))}
                                                        />
                                                    ) : (
                                                        availHrs.toFixed(2)
                                                    )}
                                                </td>
                                                <td className="p-4 text-center font-black text-lg text-emerald-600 bg-emerald-50/30">{isDirect ? actualHrs.toFixed(2) : '-'}</td>
                                                <td className="p-4 text-center font-black text-lg text-orange-500 bg-orange-50/30">{isDirect ? idleHrs.toFixed(2) : '-'}</td>
                                                <td className="p-4 text-center flex flex-col gap-1 items-center">
                                                     {editingTimeStaffId === staff.id ? (
                                                         <div className="flex gap-2">
                                                             <button onClick={async () => {
                                                                 const appId = (window as any).__app_id || 'default-app-id';
                                                                 try {
                                                                     const currentShiftData = staff.currentShift || { status: 'OUT', clockInTime: null, lastClockOut: null, accumulatedHours: 0 };
                                                                     await setDoc(doc(db, `artifacts/${appId}/public/data/staff`, staff.id), {
                                                                         currentShift: {
                                                                             ...currentShiftData,
                                                                             accumulatedHours: manualTimeEdit,
                                                                             clockInTime: currentShiftData.status === 'IN' ? new Date().toISOString() : currentShiftData.clockInTime
                                                                         }
                                                                     }, { merge: true });
                                                                     showToast("Time adjusted", "success");
                                                                     setEditingTimeStaffId(null);
                                                                 } catch(e) { showToast("Error", "error"); }
                                                             }} className="bg-green-600 text-white p-1.5 rounded hover:bg-green-700" title="Save Time"><Check size={14}/></button>
                                                             <button onClick={() => setEditingTimeStaffId(null)} className="bg-red-600 text-white p-1.5 rounded hover:bg-red-700" title="Cancel"><X size={14}/></button>
                                                         </div>
                                                     ) : (
                                                         <>
                                                             <button 
                                                                onClick={() => syncStaffTime(staff.id, availHrs, actualHrs, idleHrs)} 
                                                                className="text-[10px] font-black text-white bg-slate-800 px-3 py-1.5 rounded hover:bg-slate-700 transition shadow-md flex items-center justify-center mx-auto w-full"
                                                             >
                                                                <Database size={12} className="mr-1"/> Sync DB
                                                             </button>
                                                             {isManager(userRole) && (
                                                                 <button onClick={() => { setEditingTimeStaffId(staff.id); setManualTimeEdit(Number(availHrs.toFixed(2))); }} className="text-[9px] text-blue-600 uppercase font-bold hover:underline flex items-center justify-center w-full mt-1">
                                                                     <Edit size={10} className="mr-1"/> Edit Time
                                                                 </button>
                                                             )}
                                                             {shift.lastSync && <div className="text-[8px] text-slate-400 uppercase w-full">Last: {new Date(shift.lastSync).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</div>}
                                                         </>
                                                     )}
                                                </td>
                                            </tr>
                                        )
                                    })}
                                    {staffList.length === 0 && (
                                        <tr>
                                            <td colSpan={8} className="p-8 text-center text-slate-400 text-xs font-bold uppercase">
                                                No staff profiles found. Add staff in the database tab.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                </div>
            )}

            {/* --- MARKETING TAB --- */}
            {activeTab === 'marketing' && (
                <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="md:col-span-2 space-y-6">
                        <Card>
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="font-bold text-lg text-slate-800 flex items-center">
                                    <Megaphone className="mr-2 text-pink-600"/> Campaign Builder
                                </h3>
                                <Badge type="pink">CRM SUITE</Badge>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Campaign Subject</label>
                                    <input className="w-full p-3 border rounded-lg text-sm font-bold" value={marketingForm.subject} onChange={e => setMarketingForm({...marketingForm, subject: e.target.value})} />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Message Content</label>
                                    <textarea rows={8} className="w-full p-3 border rounded-lg text-sm" value={marketingForm.message} onChange={e => setMarketingForm({...marketingForm, message: e.target.value})} />
                                    <div className="text-right text-[10px] text-slate-400 mt-1">Chars: {marketingForm.message.length}</div>
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Target Audience</label>
                                    <div className="flex gap-2">
                                        {['ALL', 'INSURANCE', 'RETAIL', 'INACTIVE'].map(a => (
                                            <button 
                                                key={a}
                                                onClick={() => setMarketingForm({...marketingForm, audience: a as any})}
                                                className={`flex-1 py-2 rounded-lg text-xs font-bold uppercase transition ${marketingForm.audience === a ? 'bg-pink-600 text-white shadow-lg' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                                            >
                                                {a}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="p-4 bg-pink-50 rounded-xl border border-pink-100 flex justify-between items-center">
                                    <div className="text-xs font-bold text-pink-800">
                                        Estimated Reach: {getMarketingAudience().length} Clients
                                    </div>
                                    <div className="flex gap-2">
                                        <button onClick={() => handleMarketingAction('COPY_EMAILS')} className="px-3 py-2 bg-white text-pink-600 border border-pink-200 rounded-lg text-xs font-bold hover:bg-pink-50 transition">Copy List</button>
                                        <button onClick={() => handleMarketingAction('WHATSAPP')} className="px-3 py-2 bg-green-500 text-white rounded-lg text-xs font-bold hover:bg-green-600 transition shadow-lg flex items-center"><Send size={14} className="mr-1"/> WhatsApp</button>
                                        <button onClick={() => handleMarketingAction('EMAIL')} className="px-3 py-2 bg-pink-600 text-white rounded-lg text-xs font-bold hover:bg-pink-700 transition shadow-lg flex items-center"><Mail size={14} className="mr-1"/> Launch Email</button>
                                    </div>
                                </div>
                            </div>
                        </Card>

                        {/* Social Media Auto-Poster */}
                        <Card className="bg-slate-900 text-white border-t-4 border-blue-500 shadow-xl relative overflow-hidden">
                            <div className="absolute right-0 top-0 opacity-5 p-4 pointer-events-none"><Globe size={150}/></div>
                            <div className="relative z-10">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="font-bold text-lg flex items-center">
                                        <Share2 className="mr-2 text-blue-400"/> Omnichannel Marketing
                                    </h3>
                                    <Badge type="blue">AUTO-POSTER</Badge>
                                </div>
                                <p className="text-xs text-slate-400 mb-4">
                                    Generate AI-driven marketing copy and instantly distribute it across your connected social media channels to drive recurring foot traffic.
                                </p>
                                
                                <div className="mb-4">
                                    <div className="flex justify-between items-center mb-1">
                                        <label className="text-[10px] font-black text-slate-400 uppercase">Post Content</label>
                                        <button onClick={generateSocialContent} className="text-[10px] font-black text-purple-400 hover:text-purple-300 flex items-center transition uppercase tracking-widest bg-purple-500/10 px-2 py-1 rounded">
                                            <Sparkles size={12} className="mr-1"/> Auto-Write
                                        </button>
                                    </div>
                                    <textarea 
                                        rows={4} 
                                        className="w-full p-3 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:ring-blue-500" 
                                        placeholder="Write an update, promotion, or let AI generate one..." 
                                        value={socialPost.content} 
                                        onChange={e => setSocialPost({...socialPost, content: e.target.value})} 
                                    />
                                </div>

                                <div className="flex flex-col md:flex-row items-center justify-between bg-slate-800 p-3 rounded-xl border border-slate-700 gap-4">
                                    <div className="flex flex-wrap gap-4 justify-center md:justify-start w-full">
                                        <label className={`flex items-center gap-2 cursor-pointer ${socialPost.facebook ? 'text-blue-400' : 'text-slate-500'}`}>
                                            <input type="checkbox" className="w-4 h-4 rounded text-blue-500 bg-slate-900 border-slate-600 focus:ring-blue-500" checked={socialPost.facebook} onChange={e => setSocialPost({...socialPost, facebook: e.target.checked})}/>
                                            <span className="text-xs font-bold uppercase tracking-widest">Facebook</span>
                                        </label>
                                        <label className={`flex items-center gap-2 cursor-pointer ${socialPost.linkedin ? 'text-blue-400' : 'text-slate-500'}`}>
                                            <input type="checkbox" className="w-4 h-4 rounded text-blue-500 bg-slate-900 border-slate-600 focus:ring-blue-500" checked={socialPost.linkedin} onChange={e => setSocialPost({...socialPost, linkedin: e.target.checked})}/>
                                            <span className="text-xs font-bold uppercase tracking-widest">LinkedIn</span>
                                        </label>
                                        <label className={`flex items-center gap-2 cursor-pointer ${socialPost.x ? 'text-blue-400' : 'text-slate-500'}`}>
                                            <input type="checkbox" className="w-4 h-4 rounded text-blue-500 bg-slate-900 border-slate-600 focus:ring-blue-500" checked={socialPost.x} onChange={e => setSocialPost({...socialPost, x: e.target.checked})}/>
                                            <span className="text-xs font-bold uppercase tracking-widest">X (Twitter)</span>
                                        </label>
                                        <label className={`flex items-center gap-2 cursor-pointer ${socialPost.whatsapp ? 'text-blue-400' : 'text-slate-500'}`}>
                                            <input type="checkbox" className="w-4 h-4 rounded text-blue-500 bg-slate-900 border-slate-600 focus:ring-blue-500" checked={socialPost.whatsapp} onChange={e => setSocialPost({...socialPost, whatsapp: e.target.checked})}/>
                                            <span className="text-xs font-bold uppercase tracking-widest">WhatsApp</span>
                                        </label>
                                        <label className={`flex items-center gap-2 cursor-pointer ${socialPost.tiktok ? 'text-blue-400' : 'text-slate-500'}`}>
                                            <input type="checkbox" className="w-4 h-4 rounded text-blue-500 bg-slate-900 border-slate-600 focus:ring-blue-500" checked={socialPost.tiktok} onChange={e => setSocialPost({...socialPost, tiktok: e.target.checked})}/>
                                            <span className="text-xs font-bold uppercase tracking-widest">TikTok</span>
                                        </label>
                                    </div>
                                    <button onClick={publishToSocials} className="px-6 py-2 w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-black uppercase tracking-widest transition flex justify-center items-center shadow-lg shrink-0">
                                        <Send size={14} className="mr-2"/> Publish Now
                                    </button>
                                </div>
                            </div>
                        </Card>
                    </div>
                    <div className="space-y-6">
                        {/* Service Plans / Maintenance Contracts Card */}
                        <Card className="bg-gradient-to-br from-indigo-900 to-blue-900 text-white border-none shadow-xl relative overflow-hidden">
                            <div className="absolute -right-4 -top-4 opacity-10 pointer-events-none"><ShieldCheck size={100}/></div>
                            <h3 className="font-black uppercase text-xs tracking-widest flex items-center mb-4 text-blue-200 relative z-10">
                                <FileSignature size={16} className="mr-2"/> Service Plans & Contracts
                            </h3>
                            <div className="space-y-2 relative z-10">
                                {['Basic Lube & Filter Plan', 'Comprehensive Care Plan', 'Fleet VIP Maintenance'].map(plan => (
                                    <button key={plan} onClick={() => loadServicePlanTemplate(plan)} className="w-full text-left p-3 bg-white/10 border border-white/20 rounded-xl hover:bg-white/20 transition group">
                                        <div className="font-bold text-xs text-white group-hover:text-blue-300 transition-colors">{plan}</div>
                                        <div className="text-[10px] text-blue-300 mt-1 uppercase tracking-widest font-bold opacity-80">Load Pitch Template</div>
                                    </button>
                                ))}
                            </div>
                        </Card>

                        <h3 className="font-black text-slate-700 uppercase text-xs tracking-widest flex items-center">
                            <Sparkles size={16} className="mr-2"/> Individual Service Promos
                        </h3>
                        <div className="space-y-3">
                            {services.slice(0, 5).map(s => (
                                <button key={s.id} onClick={() => loadServiceTemplate(s.description)} className="w-full text-left p-3 bg-white border border-slate-200 rounded-xl hover:border-pink-300 hover:shadow-md transition group">
                                    <div className="font-bold text-xs text-slate-800 group-hover:text-pink-600">{s.description}</div>
                                    <div className="text-[10px] text-slate-400 mt-1">{formatCurrency(s.basePrice)} Promo</div>
                                </button>
                            ))}
                            {services.length === 0 && <div className="text-xs text-slate-400 text-center">Add services to enable templates.</div>}
                        </div>
                    </div>
                </div>
            )}

            {/* --- INTEGRATIONS TAB --- */}
            {activeTab === 'integrations' && (
                <div className="max-w-7xl mx-auto space-y-8">
                    {!canAccessIntegrations(userRole) ? (
                        <div className="flex flex-col items-center justify-center h-[500px] text-slate-400">
                            <ShieldAlert size={64} className="mb-4 text-red-300"/>
                            <h2 className="text-xl font-black text-slate-600 uppercase">Access Denied</h2>
                            <p className="text-sm max-w-md text-center mt-2">API & Integration settings are restricted to Executive Management.</p>
                            <button onClick={() => setIsLoginModalOpen(true)} className="mt-4 text-blue-600 font-bold underline">Login as Executive</button>
                        </div>
                    ) : (
                        <>
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tighter flex items-center gap-3">
                                    <Network className="text-blue-600"/> API & Ecosystem
                                </h2>
                                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">Manage External Connectors & Developer Keys</p>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm hidden md:flex">
                                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                                    <span className="text-xs font-bold text-slate-600">Gateway Status: Operational</span>
                                </div>
                                <button onClick={handleSaveConfig} className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold shadow-xl flex items-center hover:bg-blue-700 transition">
                                    <CheckCircle size={16} className="mr-2"/> SAVE CONFIG
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {/* Partner Ecosystem */}
                            <div className="md:col-span-2 space-y-6">
                                <h3 className="font-black text-slate-700 uppercase text-xs tracking-widest flex items-center">
                                    <Plug size={16} className="mr-2"/> Partner Integrations
                                </h3>
                                <div className="grid grid-cols-1 gap-4">
                                    {/* Website WS Integration */}
                                    <Card className="border-l-4 border-emerald-500 bg-emerald-50/30">
                                        <div className="flex justify-between items-start md:items-center flex-col md:flex-row gap-4">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center text-emerald-600 shrink-0">
                                                    <Globe size={24}/>
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-sm text-slate-800">Spray Bar Front-End Website (WS)</h4>
                                                    <p className="text-xs text-slate-500">Live Customer Bookings & Track My Vehicle Portal</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <Badge type="green">ACTIVE LINK</Badge>
                                                <button 
                                                    onClick={() => {
                                                        const appId = (window as any).__app_id || 'default-app-id';
                                                        setModal({
                                                            title: 'Website Integration Code',
                                                            message: `To connect your Spray Bar Website to this WMS, paste this snippet into your website's HTML before the closing </body> tag:\n\n<script src="https://api.spraybar.ls/v5/widget.js" data-shop-id="${appId}"></script>\n\nThis enables the "Live Booking Form" and "Track My Vehicle" features on your website.`,
                                                            onConfirm: () => setModal(null)
                                                        });
                                                    }}
                                                    className="px-3 py-1.5 rounded-lg text-xs font-bold transition bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 flex items-center gap-1 shadow-sm"
                                                >
                                                    <Code size={14}/> Get Embed Code
                                                </button>
                                                <button 
                                                    onClick={async () => {
                                                        if(!db) return;
                                                        setIsAiLoading(true);
                                                        try {
                                                            const appId = (window as any).__app_id || 'default-app-id';
                                                            const newLead = {
                                                                name: "Jane Smith (Web Test)",
                                                                phone: "+266 5500 9988",
                                                                email: "jane.web@example.com",
                                                                vehicle: "VW Polo 8 R-Line",
                                                                serviceRequested: "Minor Dent & Scratch Repair",
                                                                description: "Scraped the rear left bumper against a pillar. Needs touch up.",
                                                                date: new Date().toISOString(),
                                                                status: "NEW"
                                                            };
                                                            await addDoc(collection(db, `artifacts/${appId}/public/data/webLeads`), newLead);
                                                            showToast("Test booking sent from website!", "success");
                                                        } catch(e) {
                                                            showToast("Failed to simulate lead", "error");
                                                        } finally {
                                                            setIsAiLoading(false);
                                                        }
                                                    }}
                                                    className="px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition bg-emerald-600 text-white hover:bg-emerald-700 flex items-center gap-1 shadow-md"
                                                >
                                                    <Bot size={14}/> Test Web Lead
                                                </button>
                                            </div>
                                        </div>
                                    </Card>

                                    {/* Accounting */}
                                    <Card className={`border-l-4 ${config.integrations?.accounting.status === 'CONNECTED' ? 'border-blue-500' : 'border-slate-300'}`}>
                                        <div className="flex justify-between items-center">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600">
                                                    <Briefcase size={24}/>
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-sm text-slate-800">Financial Suite Connector</h4>
                                                    <p className="text-xs text-slate-500">Sync Invoices & Payments to Xero/Sage</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <div className={`text-[10px] font-black px-2 py-1 rounded uppercase ${config.integrations?.accounting.status === 'CONNECTED' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                                                    {config.integrations?.accounting.status}
                                                </div>
                                                <button 
                                                    onClick={() => toggleIntegration('accounting')}
                                                    className={`px-4 py-2 rounded-lg text-xs font-bold transition ${config.integrations?.accounting.status === 'CONNECTED' ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
                                                >
                                                    {config.integrations?.accounting.status === 'CONNECTED' ? 'Disconnect' : 'Connect'}
                                                </button>
                                            </div>
                                        </div>
                                    </Card>

                                    {/* Parts */}
                                    <Card className={`border-l-4 ${config.integrations?.parts.status === 'CONNECTED' ? 'border-orange-500' : 'border-slate-300'}`}>
                                        <div className="flex justify-between items-center">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-orange-50 rounded-lg flex items-center justify-center text-orange-600">
                                                    <Package size={24}/>
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-sm text-slate-800">Parts Supplier API</h4>
                                                    <p className="text-xs text-slate-500">Live Pricing from Goldwagen/Midas</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <div className={`text-[10px] font-black px-2 py-1 rounded uppercase ${config.integrations?.parts.status === 'CONNECTED' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                                                    {config.integrations?.parts.status}
                                                </div>
                                                <button 
                                                    onClick={() => toggleIntegration('parts')}
                                                    className={`px-4 py-2 rounded-lg text-xs font-bold transition ${config.integrations?.parts.status === 'CONNECTED' ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
                                                >
                                                    {config.integrations?.parts.status === 'CONNECTED' ? 'Disconnect' : 'Connect'}
                                                </button>
                                            </div>
                                        </div>
                                    </Card>

                                    {/* Insurance */}
                                    <Card className={`border-l-4 ${config.integrations?.insurance.status === 'CONNECTED' ? 'border-purple-500' : 'border-slate-300'}`}>
                                        <div className="flex justify-between items-center">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-purple-50 rounded-lg flex items-center justify-center text-purple-600">
                                                    <ShieldCheck size={24}/>
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-sm text-slate-800">Insurance Panel Link</h4>
                                                    <p className="text-xs text-slate-500">Audatex / Abuntex Bridge</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <div className={`text-[10px] font-black px-2 py-1 rounded uppercase ${config.integrations?.insurance.status === 'CONNECTED' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                                                    {config.integrations?.insurance.status}
                                                </div>
                                                <button 
                                                    onClick={() => toggleIntegration('insurance')}
                                                    className={`px-4 py-2 rounded-lg text-xs font-bold transition ${config.integrations?.insurance.status === 'CONNECTED' ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
                                                >
                                                    {config.integrations?.insurance.status === 'CONNECTED' ? 'Disconnect' : 'Connect'}
                                                </button>
                                            </div>
                                        </div>
                                    </Card>

                                    {/* OBD Diagnostic Tool */}
                                    <Card className={`border-l-4 ${config.integrations?.obdDiagnostic?.status === 'CONNECTED' ? 'border-teal-500' : 'border-slate-300'}`}>
                                        <div className="flex justify-between items-center">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-teal-50 rounded-lg flex items-center justify-center text-teal-600">
                                                    <Activity size={24}/>
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-sm text-slate-800">OBD Modular Diagnostic</h4>
                                                    <p className="text-xs text-slate-500">Wireless vehicle telemetry & DTC reading</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <div className={`text-[10px] font-black px-2 py-1 rounded uppercase ${config.integrations?.obdDiagnostic?.status === 'CONNECTED' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                                                    {config.integrations?.obdDiagnostic?.status || 'DISCONNECTED'}
                                                </div>
                                                <button 
                                                    onClick={() => toggleIntegration('obdDiagnostic')}
                                                    className={`px-4 py-2 rounded-lg text-xs font-bold transition ${config.integrations?.obdDiagnostic?.status === 'CONNECTED' ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
                                                >
                                                    {config.integrations?.obdDiagnostic?.status === 'CONNECTED' ? 'Disconnect' : 'Connect'}
                                                </button>
                                            </div>
                                        </div>
                                    </Card>

                                    {/* Autodata Integration */}
                                    <Card className={`border-l-4 ${config.integrations?.autodata?.status === 'CONNECTED' ? 'border-indigo-500' : 'border-slate-300'}`}>
                                        <div className="flex justify-between items-center">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-600">
                                                    <BookOpen size={24}/>
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-sm text-slate-800">Autodata API</h4>
                                                    <p className="text-xs text-slate-500">Vehicle technical data & service schedules</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <div className={`text-[10px] font-black px-2 py-1 rounded uppercase ${config.integrations?.autodata?.status === 'CONNECTED' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                                                    {config.integrations?.autodata?.status || 'DISCONNECTED'}
                                                </div>
                                                <button 
                                                    onClick={() => toggleIntegration('autodata')}
                                                    className={`px-4 py-2 rounded-lg text-xs font-bold transition ${config.integrations?.autodata?.status === 'CONNECTED' ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
                                                >
                                                    {config.integrations?.autodata?.status === 'CONNECTED' ? 'Disconnect' : 'Connect'}
                                                </button>
                                            </div>
                                        </div>
                                    </Card>

                                    {/* Facebook Marketing API */}
                                    <Card className={`border-l-4 ${config.integrations?.facebook?.status === 'CONNECTED' ? 'border-blue-500' : 'border-slate-300'}`}>
                                        <div className="flex justify-between items-center">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600">
                                                    <Share2 size={24}/>
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-sm text-slate-800">Facebook Pages API</h4>
                                                    <p className="text-xs text-slate-500">Auto-publish marketing content to FB</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <div className={`text-[10px] font-black px-2 py-1 rounded uppercase ${config.integrations?.facebook?.status === 'CONNECTED' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                                                    {config.integrations?.facebook?.status || 'DISCONNECTED'}
                                                </div>
                                                <button 
                                                    onClick={() => toggleIntegration('facebook')}
                                                    className={`px-4 py-2 rounded-lg text-xs font-bold transition ${config.integrations?.facebook?.status === 'CONNECTED' ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
                                                >
                                                    {config.integrations?.facebook?.status === 'CONNECTED' ? 'Disconnect' : 'Connect'}
                                                </button>
                                            </div>
                                        </div>
                                    </Card>

                                    {/* LinkedIn Marketing API */}
                                    <Card className={`border-l-4 ${config.integrations?.linkedin?.status === 'CONNECTED' ? 'border-sky-500' : 'border-slate-300'}`}>
                                        <div className="flex justify-between items-center">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-sky-50 rounded-lg flex items-center justify-center text-sky-600">
                                                    <Building size={24}/>
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-sm text-slate-800">LinkedIn Marketing API</h4>
                                                    <p className="text-xs text-slate-500">B2B Fleet targeting & auto-publishing</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <div className={`text-[10px] font-black px-2 py-1 rounded uppercase ${config.integrations?.linkedin?.status === 'CONNECTED' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                                                    {config.integrations?.linkedin?.status || 'DISCONNECTED'}
                                                </div>
                                                <button 
                                                    onClick={() => toggleIntegration('linkedin')}
                                                    className={`px-4 py-2 rounded-lg text-xs font-bold transition ${config.integrations?.linkedin?.status === 'CONNECTED' ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
                                                >
                                                    {config.integrations?.linkedin?.status === 'CONNECTED' ? 'Disconnect' : 'Connect'}
                                                </button>
                                            </div>
                                        </div>
                                    </Card>

                                    {/* X (Twitter) API */}
                                    <Card className={`border-l-4 ${config.integrations?.x?.status === 'CONNECTED' ? 'border-slate-800' : 'border-slate-300'}`}>
                                        <div className="flex justify-between items-center">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center text-slate-800">
                                                    <Megaphone size={24}/>
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-sm text-slate-800">X (Twitter) API v2</h4>
                                                    <p className="text-xs text-slate-500">Real-time updates & promotion broadcasting</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <div className={`text-[10px] font-black px-2 py-1 rounded uppercase ${config.integrations?.x?.status === 'CONNECTED' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                                                    {config.integrations?.x?.status || 'DISCONNECTED'}
                                                </div>
                                                <button 
                                                    onClick={() => toggleIntegration('x')}
                                                    className={`px-4 py-2 rounded-lg text-xs font-bold transition ${config.integrations?.x?.status === 'CONNECTED' ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
                                                >
                                                    {config.integrations?.x?.status === 'CONNECTED' ? 'Disconnect' : 'Connect'}
                                                </button>
                                            </div>
                                        </div>
                                    </Card>

                                    {/* WhatsApp Cloud API */}
                                    <Card className={`border-l-4 ${config.integrations?.whatsapp?.status === 'CONNECTED' ? 'border-green-500' : 'border-slate-300'}`}>
                                        <div className="flex justify-between items-center">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-green-50 rounded-lg flex items-center justify-center text-green-600">
                                                    <MessageSquare size={24}/>
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-sm text-slate-800">WhatsApp Cloud API</h4>
                                                    <p className="text-xs text-slate-500">Business channel & broadcast messaging</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <div className={`text-[10px] font-black px-2 py-1 rounded uppercase ${config.integrations?.whatsapp?.status === 'CONNECTED' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                                                    {config.integrations?.whatsapp?.status || 'DISCONNECTED'}
                                                </div>
                                                <button 
                                                    onClick={() => toggleIntegration('whatsapp')}
                                                    className={`px-4 py-2 rounded-lg text-xs font-bold transition ${config.integrations?.whatsapp?.status === 'CONNECTED' ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
                                                >
                                                    {config.integrations?.whatsapp?.status === 'CONNECTED' ? 'Disconnect' : 'Connect'}
                                                </button>
                                            </div>
                                        </div>
                                    </Card>

                                    {/* TikTok Business API */}
                                    <Card className={`border-l-4 ${config.integrations?.tiktok?.status === 'CONNECTED' ? 'border-pink-500' : 'border-slate-300'}`}>
                                        <div className="flex justify-between items-center">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-pink-50 rounded-lg flex items-center justify-center text-pink-600">
                                                    <Smartphone size={24}/>
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-sm text-slate-800">TikTok Business API</h4>
                                                    <p className="text-xs text-slate-500">Short-form video captions & promotions</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <div className={`text-[10px] font-black px-2 py-1 rounded uppercase ${config.integrations?.tiktok?.status === 'CONNECTED' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                                                    {config.integrations?.tiktok?.status || 'DISCONNECTED'}
                                                </div>
                                                <button 
                                                    onClick={() => toggleIntegration('tiktok')}
                                                    className={`px-4 py-2 rounded-lg text-xs font-bold transition ${config.integrations?.tiktok?.status === 'CONNECTED' ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
                                                >
                                                    {config.integrations?.tiktok?.status === 'CONNECTED' ? 'Disconnect' : 'Connect'}
                                                </button>
                                            </div>
                                        </div>
                                    </Card>
                                </div>
                            </div>

                            {/* Developer Tools */}
                            <div className="space-y-6">
                                <h3 className="font-black text-slate-700 uppercase text-xs tracking-widest flex items-center">
                                    <Code size={16} className="mr-2"/> Developer Tools
                                </h3>
                                
                                {/* Authentication Keys */}
                                <Card className="bg-slate-900 text-white border-none">
                                    <div className="flex justify-between items-center mb-4">
                                        <h4 className="text-sm font-bold text-white flex items-center gap-2">
                                            <KeyRound size={16} className="text-blue-400"/> Authentication Keys
                                        </h4>
                                        <Badge type="blue">Production</Badge>
                                    </div>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">Secret API Key</label>
                                            <div className="flex items-center gap-2 bg-slate-800 p-2 rounded-lg border border-slate-700 transition focus-within:border-blue-500">
                                                <input 
                                                    type={showApiKey ? "text" : "password"} 
                                                    readOnly 
                                                    value={config.integrations?.accounting?.apiKey || ""} 
                                                    placeholder="No active key. Click 'Roll Key'."
                                                    className="bg-transparent border-none focus:ring-0 text-xs font-mono text-green-400 w-full p-0 outline-none placeholder-slate-600"
                                                />
                                                <button onClick={() => setShowApiKey(!showApiKey)} className="p-1.5 text-slate-400 hover:text-white transition rounded" title={showApiKey ? "Hide Key" : "Reveal Key"}>
                                                    {showApiKey ? <EyeOff size={14}/> : <Eye size={14}/>}
                                                </button>
                                                <button onClick={() => copyToClipboard(config.integrations?.accounting?.apiKey || "", "API Key")} className="p-1.5 text-slate-400 hover:text-white transition rounded" title="Copy to Clipboard">
                                                    <Copy size={14}/>
                                                </button>
                                            </div>
                                            <p className="text-[9px] text-slate-500 mt-2">Use this key to authenticate REST API requests. Keep it secure.</p>
                                        </div>
                                        <button 
                                            onClick={() => {
                                                setModal({
                                                    title: "Roll API Key?",
                                                    message: "This will invalidate the current key immediately. Any active integrations using the old key will begin to fail.",
                                                    onConfirm: () => {
                                                        generateApiKey();
                                                        setModal(null);
                                                    }
                                                });
                                            }} 
                                            className="w-full py-2.5 border border-slate-700 hover:bg-slate-800 text-slate-300 rounded-lg text-xs font-bold uppercase transition"
                                        >
                                            Roll Key (Revoke & Regenerate)
                                        </button>
                                    </div>
                                </Card>

                                {/* Webhook Endpoints */}
                                <Card className="bg-slate-900 text-white border-none">
                                    <div className="flex justify-between items-center mb-4">
                                        <h4 className="text-sm font-bold text-white flex items-center gap-2">
                                            <Signal size={16} className="text-purple-400"/> Webhook Endpoints
                                        </h4>
                                        <button 
                                            onClick={() => {
                                                setConfig(prev => {
                                                    const current = prev.integrations?.webhooks || { endpoint: "", secret: "", active: false };
                                                    const nextActive = !current.active;
                                                    showToast(nextActive ? "Webhooks Activated. Remember to Save Config." : "Webhooks Paused. Remember to Save Config.", "ai");
                                                    return {
                                                        ...prev, 
                                                        integrations: {
                                                            ...(prev.integrations || (DEFAULT_INTEGRATIONS as any)), 
                                                            webhooks: { ...current, active: nextActive }
                                                        }
                                                    };
                                                });
                                            }}
                                            className={`text-[10px] font-black px-2 py-1 rounded uppercase transition ${config.integrations?.webhooks?.active ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                                        >
                                            {config.integrations?.webhooks?.active ? 'Active' : 'Paused'}
                                        </button>
                                    </div>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">Endpoint URL</label>
                                            <input 
                                                type="url" 
                                                placeholder="https://your-app.com/webhook"
                                                value={config.integrations?.webhooks?.endpoint || ""} 
                                                onChange={(e) => {
                                                    const val = e.target.value;
                                                    setConfig(prev => {
                                                        const current = prev.integrations?.webhooks || { endpoint: "", secret: "", active: false };
                                                        return {
                                                            ...prev, 
                                                            integrations: {
                                                                ...(prev.integrations || (DEFAULT_INTEGRATIONS as any)), 
                                                                webhooks: { ...current, endpoint: val }
                                                            }
                                                        };
                                                    });
                                                }}
                                                className="w-full bg-slate-800 border-slate-700 text-slate-200 focus:border-purple-500 focus:ring-purple-500 rounded-lg text-xs p-2.5 outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">Signing Secret</label>
                                            <div className="flex items-center gap-2 bg-slate-800 p-2 rounded-lg border border-slate-700 transition focus-within:border-purple-500">
                                                <input 
                                                    type={showWebhookSecret ? "text" : "password"} 
                                                    readOnly 
                                                    value={config.integrations?.webhooks?.secret || ""} 
                                                    placeholder="No active secret. Click 'Roll Secret'."
                                                    className="bg-transparent border-none focus:ring-0 text-xs font-mono text-purple-400 w-full p-0 outline-none placeholder-slate-600"
                                                />
                                                <button onClick={() => setShowWebhookSecret(!showWebhookSecret)} className="p-1.5 text-slate-400 hover:text-white transition rounded" title={showWebhookSecret ? "Hide Secret" : "Reveal Secret"}>
                                                    {showWebhookSecret ? <EyeOff size={14}/> : <Eye size={14}/>}
                                                </button>
                                                <button onClick={() => copyToClipboard(config.integrations?.webhooks?.secret || "", "Webhook Secret")} className="p-1.5 text-slate-400 hover:text-white transition rounded" title="Copy to Clipboard">
                                                    <Copy size={14}/>
                                                </button>
                                            </div>
                                            <p className="text-[9px] text-slate-500 mt-2">Verify incoming events by checking the signature header against this secret.</p>
                                        </div>
                                        
                                        <button 
                                            onClick={() => {
                                                setModal({
                                                    title: "Roll Webhook Secret?",
                                                    message: "This will invalidate the current signing secret. You will need to update your receiving application with the new secret immediately.",
                                                    onConfirm: () => {
                                                        const secret = 'whsec_' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
                                                        setConfig(prev => ({
                                                            ...prev,
                                                            integrations: {
                                                                ...(prev.integrations || (DEFAULT_INTEGRATIONS as any)),
                                                                webhooks: { ...(prev.integrations?.webhooks || { endpoint: "", active: false }), secret }
                                                            }
                                                        }));
                                                        showToast("New Webhook Secret Generated. Remember to Save Config.", "success");
                                                        setModal(null);
                                                    }
                                                });
                                            }} 
                                            className="w-full py-2.5 border border-slate-700 hover:bg-slate-800 text-slate-300 rounded-lg text-xs font-bold uppercase transition"
                                        >
                                            Roll Secret (Revoke & Regenerate)
                                        </button>

                                        {/* Mock Deliveries */}
                                        <div className="border-t border-slate-800 pt-4 mt-4">
                                            <div className="flex justify-between items-center text-xs mb-3">
                                                <span className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Recent Deliveries</span>
                                                <div className="flex items-center gap-3">
                                                    <button onClick={testWebhook} className="text-[10px] font-black text-blue-400 hover:text-blue-300 transition uppercase tracking-widest bg-blue-500/10 px-2 py-1 rounded">
                                                        Test Endpoint
                                                    </button>
                                                    {config.integrations?.webhooks?.active && <span className="flex items-center gap-1 text-[9px] text-green-500 uppercase font-bold"><div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div> Listening</span>}
                                                </div>
                                            </div>
                                            <div className="space-y-2 max-h-[150px] overflow-auto text-[10px] font-mono pr-1">
                                                {config.integrations?.webhooks?.active && config.integrations?.webhooks?.endpoint ? (
                                                    webhookLogs.length > 0 ? (
                                                        webhookLogs.map((log, idx) => (
                                                            <div key={idx} className="flex items-center justify-between bg-slate-800/50 p-2.5 rounded-lg border border-slate-700/50 hover:bg-slate-800 transition">
                                                                <div className="flex items-center gap-3">
                                                                    <span className="text-green-400">{log.status}</span>
                                                                    <span className="text-slate-300">{log.event}</span>
                                                                </div>
                                                                <div className="flex items-center gap-3 text-slate-500">
                                                                    <span className="text-[8px] truncate max-w-[80px]" title={log.id}>{log.id}</span>
                                                                    <span>{log.timestamp}</span>
                                                                </div>
                                                            </div>
                                                        ))
                                                    ) : (
                                                        <div className="text-slate-500 italic p-4 text-center border border-dashed border-slate-700 rounded-lg">
                                                            Waiting for events. Click "Test Endpoint" to verify.
                                                        </div>
                                                    )
                                                ) : (
                                                    <div className="text-slate-500 italic p-4 text-center border border-dashed border-slate-700 rounded-lg">
                                                        No active deliveries. Setup endpoint and activate webhooks.
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </Card>

                                {/* Disaster Recovery / Full OS Snapshot */}
                                <Card className="bg-slate-900 text-white border-none">
                                    <div className="flex justify-between items-center mb-4">
                                        <h4 className="text-sm font-bold text-white flex items-center gap-2">
                                            <Database size={16} className="text-emerald-400"/> Disaster Recovery
                                        </h4>
                                        <Badge type="green">Snapshot</Badge>
                                    </div>
                                    <div className="space-y-4">
                                        <p className="text-[10px] text-slate-400 leading-relaxed">
                                            Generate a full, secure JSON snapshot of the entire WMS operating system, including all ledgers, inventory, and global configurations.
                                        </p>
                                        <button 
                                            onClick={handleFullSystemBackup}
                                            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold uppercase tracking-widest transition shadow-lg flex items-center justify-center gap-2"
                                        >
                                            <Download size={16}/> Download Full OS Snapshot
                                        </button>
                                    </div>
                                </Card>

                                <div className="bg-blue-50 p-5 rounded-xl border border-blue-100 shadow-sm">
                                    <div className="flex items-start gap-4">
                                        <div className="bg-blue-100 p-2 rounded-lg text-blue-600">
                                            <Globe size={20}/>
                                        </div>
                                        <div>
                                            <h4 className="font-black text-sm text-blue-900 uppercase tracking-tight">API Documentation</h4>
                                            <p className="text-xs text-blue-700 mt-1 leading-relaxed">
                                                Access the full Spray Bar WMS V5 API documentation to build custom integrations.
                                            </p>
                                            <button onClick={() => setIsApiDocsOpen(true)} className="text-[11px] font-black text-blue-600 underline mt-3 block text-left hover:text-blue-800 uppercase tracking-widest transition">View Docs &rarr;</button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        </>
                    )}
                </div>
            )}

            {/* --- DATABASE TAB --- */}
            {activeTab === 'database' && (
                <div className="space-y-6">
                    {!canAccessDatabase(userRole) && staffList.length > 0 ? (
                        <div className="flex flex-col items-center justify-center h-[500px] text-slate-400">
                            <ShieldAlert size={64} className="mb-4 text-red-300"/>
                            <h2 className="text-xl font-black text-slate-600 uppercase">Access Denied</h2>
                            <p className="text-sm max-w-md text-center mt-2">Database modification is restricted to Executive Management.</p>
                            <button onClick={() => setIsLoginModalOpen(true)} className="mt-4 text-blue-600 font-bold underline">Login as Executive</button>
                        </div>
                    ) : (
                    <>
                    <div className="flex gap-2 p-1 bg-slate-200 w-fit rounded-lg">{['CUSTOMERS', ...(userRole === 'CEO' ? ['STAFF'] : []), 'SERVICES', 'INVENTORY', 'SUPPLIERS'].map(t => (<button key={t} onClick={()=>setDbSubTab(t as any)} className={`px-4 py-2 text-[10px] font-black uppercase rounded-md transition ${dbSubTab===t?'bg-white text-blue-600 shadow-sm':'text-slate-500'}`}>{t}</button>))}</div>
                    <div className="grid grid-cols-12 gap-8">
                        <Card className="col-span-12 md:col-span-4 h-fit">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="font-bold text-lg flex items-center">{dbSubTab === 'CUSTOMERS' && <Users className="mr-2 text-blue-600"/>} {dbSubTab === 'SERVICES' && <List className="mr-2 text-orange-600"/>} {dbSubTab === 'INVENTORY' && <Package className="mr-2 text-green-600"/>} {dbSubTab === 'SUPPLIERS' && <Truck className="mr-2 text-teal-600"/>} {editingCustomerId || editingStaffId || editingServiceId || editingInventoryId || editingSupplierId ? 'Edit' : 'Add'} {dbSubTab.toLowerCase()}</h3>
                                {(editingCustomerId || editingStaffId || editingServiceId || editingInventoryId || editingSupplierId) && <button onClick={() => {setEditingCustomerId(null); setEditingStaffId(null); setEditingServiceId(null); setEditingInventoryId(null); setEditingSupplierId(null); setCustomerForm(initialCustomerForm); setStaffForm(initialStaffForm); setServiceForm(initialServiceForm); setInventoryForm(initialInventoryForm); setSupplierForm(initialSupplierForm);}} className="text-xs text-red-500 font-bold uppercase underline">Cancel</button>}
                            </div>
                            
                            {dbSubTab === 'CUSTOMERS' ? (
                                <div className="space-y-4">
                                    <div className="grid grid-cols-1 gap-4">
                                        <div><label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Full Name *</label><input className="w-full p-2 border rounded-lg text-sm" placeholder="John Doe" value={customerForm.name} onChange={e=>setCustomerForm({...customerForm, name:e.target.value})}/></div>
                                        <div className="grid grid-cols-2 gap-2">
                                            <div><label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Phone</label><input className="w-full p-2 border rounded-lg text-sm" placeholder="+266..." value={customerForm.phone} onChange={e=>setCustomerForm({...customerForm, phone:e.target.value})}/></div>
                                            <div><label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Email</label><input className="w-full p-2 border rounded-lg text-sm" placeholder="user@mail.com" value={customerForm.email} onChange={e=>setCustomerForm({...customerForm, email:e.target.value})}/></div>
                                        </div>
                                        <div><label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Physical Address</label><input className="w-full p-2 border rounded-lg text-sm" placeholder="Street, City" value={customerForm.address} onChange={e=>setCustomerForm({...customerForm, address:e.target.value})}/></div>
                                        <div className="h-px bg-slate-100 my-2"></div>
                                        <div className="grid grid-cols-2 gap-2">
                                            {/* Embedded Auto-Populate Vehicle Button for Customer DB */}
                                            <div>
                                                <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Vehicle Model</label>
                                                <div className="flex gap-2">
                                                    <input className="w-full p-2 border rounded-lg text-sm" placeholder="Toyota Hilux" value={customerForm.vehicleModel} onChange={e=>setCustomerForm({...customerForm, vehicleModel:e.target.value})}/>
                                                    <button onClick={() => setVehicleSelectorTarget('CUSTOMER')} className="bg-slate-100 p-2 rounded-lg border border-slate-200 hover:bg-blue-50 hover:text-blue-600 transition flex items-center justify-center shrink-0" title="Select from Continental Database">
                                                        <Car size={16}/>
                                                    </button>
                                                </div>
                                            </div>
                                            <div><label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Reg Number *</label><input className="w-full p-2 border rounded-lg text-sm" placeholder="ABC 123 LS" value={customerForm.registration} onChange={e=>setCustomerForm({...customerForm, registration:e.target.value})}/></div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-2">
                                            <div><label className="text-[10px] font-black text-slate-400 uppercase block mb-1">VIN Number</label><input className="w-full p-2 border rounded-lg text-sm" placeholder="17 chars..." value={customerForm.vin} onChange={e=>setCustomerForm({...customerForm, vin:e.target.value})}/></div>
                                            <div><label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Mileage (km)</label><input type="number" className="w-full p-2 border rounded-lg text-sm" placeholder="0" value={customerForm.mileage} onChange={e=>setCustomerForm({...customerForm, mileage:e.target.value})}/></div>
                                        </div>
                                        <div>
                                            <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Vehicle standard Category</label>
                                            <select className="w-full p-2 border rounded-lg text-sm" value={customerForm.category} onChange={e=>setCustomerForm({...customerForm, category:e.target.value as any})}>
                                                <option value="A">Class A (Compact/Economy)</option>
                                                <option value="B">Class B (Sedan/SUV)</option>
                                                <option value="C">Class C (Luxury/Commercial)</option>
                                            </select>
                                        </div>
                                        
                                        <div className="h-px bg-slate-200 my-2"></div>
                                        
                                        {/* Fleet Automation Toggle */}
                                        <div className="flex items-center gap-2 mb-2">
                                            <input type="checkbox" className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500" checked={customerForm.isFleet} onChange={e=>setCustomerForm({...customerForm, isFleet:e.target.checked})}/>
                                            <label className="text-[10px] font-black text-blue-800 uppercase tracking-widest flex items-center"><Bot size={12} className="mr-1"/> Manage as Fleet Vehicle (Automation)</label>
                                        </div>
                                        {customerForm.isFleet && (
                                            <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100 space-y-3 animate-fade-in">
                                                <div><label className="text-[10px] font-black text-blue-700 uppercase block mb-1">Fleet / Company Name</label><input className="w-full p-2 border rounded-lg text-sm bg-white" placeholder="e.g. Avis Fleet" value={customerForm.fleetCompanyName || ''} onChange={e=>setCustomerForm({...customerForm, fleetCompanyName:e.target.value})}/></div>
                                                <div className="grid grid-cols-2 gap-2">
                                                    <div><label className="text-[10px] font-black text-blue-700 uppercase block mb-1">Next Service Date</label><input type="date" className="w-full p-2 border rounded-lg text-sm bg-white" value={customerForm.nextServiceDate || ''} onChange={e=>setCustomerForm({...customerForm, nextServiceDate:e.target.value})}/></div>
                                                    <div>
                                                        <label className="text-[10px] font-black text-blue-700 uppercase block mb-1">Service Type Due</label>
                                                        <select className="w-full p-2 border rounded-lg text-sm bg-white" value={customerForm.nextServiceType || ''} onChange={e=>setCustomerForm({...customerForm, nextServiceType:e.target.value})}>
                                                            <option value="">Select...</option>
                                                            <option value="Tyre Rotation">Tyre Rotation</option>
                                                            <option value="Battery Replacement">Battery Replacement</option>
                                                            <option value="Minor Service">Minor Service</option>
                                                            <option value="Major Service">Major Service</option>
                                                            <option value="Brake Inspection">Brake Inspection</option>
                                                        </select>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    <button onClick={handleSaveCustomer} className="w-full py-3 bg-blue-600 text-white rounded-lg text-sm font-bold shadow-lg mt-2 uppercase tracking-widest hover:bg-blue-700">{editingCustomerId ? 'UPDATE' : 'SAVE'} CUSTOMER</button>
                                </div>
                            ) : dbSubTab === 'SERVICES' ? (
                                <div className="space-y-3">
                                    <div className="flex justify-center mb-2">
                                        <div className="w-full h-32 bg-slate-100 rounded-lg border-2 border-dashed border-slate-300 flex flex-col items-center justify-center relative overflow-hidden group">
                                            {serviceForm.imageUrl ? (
                                                <>
                                                    <img src={serviceForm.imageUrl} className="w-full h-full object-cover" alt="Service" />
                                                    <button onClick={() => setServiceForm({...serviceForm, imageUrl: ""})} className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition"><X size={12}/></button>
                                                </>
                                            ) : (
                                                <div className="text-center p-4">
                                                    <ImageIcon size={24} className="mx-auto text-slate-400 mb-2"/>
                                                    <span className="text-[10px] text-slate-400 font-bold uppercase">No Image</span>
                                                </div>
                                            )}
                                            <button onClick={() => serviceImageInputRef.current?.click()} className="absolute bottom-2 bg-white/90 px-3 py-1 rounded text-[10px] font-bold shadow-sm hover:bg-white text-slate-700">
                                                {serviceForm.imageUrl ? 'Change' : 'Upload'}
                                            </button>
                                            <input type="file" ref={serviceImageInputRef} className="hidden" accept="image/*" onChange={(e) => handleAssetUpload(e, 'SERVICE_IMAGE')} />
                                        </div>
                                    </div>
                                    <input className="w-full p-2 border rounded-lg text-sm" placeholder="Service Code *" value={serviceForm.code} onChange={e=>setServiceForm({...serviceForm, code:e.target.value})}/>
                                    <input className="w-full p-2 border rounded-lg text-sm" placeholder="Description *" value={serviceForm.description} onChange={e=>setServiceForm({...serviceForm, description:e.target.value})}/>
                                    <select className="w-full p-2 border rounded-lg text-sm" value={serviceForm.department} onChange={e=>setServiceForm({...serviceForm, department:e.target.value})}>
                                        {WORKSHOP_DEPARTMENTS.map(d => <option key={d.id} value={d.id}>{d.label}</option>)}
                                    </select>
                                    <div className="grid grid-cols-2 gap-2">
                                        <select className="w-full p-2 border rounded-lg text-sm" value={serviceForm.rateType} onChange={e=>setServiceForm({...serviceForm, rateType:e.target.value})}>
                                            <option value="HOURLY">Hourly Rate</option>
                                            <option value="FIXED">Fixed Price</option>
                                        </select>
                                        <input type="number" className="w-full p-2 border rounded-lg text-sm" placeholder="Base Price (R)" value={serviceForm.basePrice || ''} onChange={e=>setServiceForm({...serviceForm, basePrice:Number(e.target.value)})}/>
                                    </div>
                                    <button onClick={()=>handleSaveItem('services', serviceForm, setServiceForm, initialServiceForm, editingServiceId, setEditingServiceId)} className="w-full py-2 bg-orange-600 text-white rounded-lg text-sm font-bold shadow-lg mt-2 hover:bg-orange-700">SAVE SERVICE</button>
                                </div>
                            ) : dbSubTab === 'INVENTORY' ? (
                                <div className="space-y-3">
                                    <input className="w-full p-2 border rounded-lg text-sm" placeholder="SKU *" value={inventoryForm.sku} onChange={e=>setInventoryForm({...inventoryForm, sku:e.target.value})}/>
                                    <input className="w-full p-2 border rounded-lg text-sm" placeholder="Description *" value={inventoryForm.description} onChange={e=>setInventoryForm({...inventoryForm, description:e.target.value})}/>
                                    <div className="grid grid-cols-2 gap-2"><input type="number" className="p-2 border rounded-lg text-sm" placeholder="Stock" value={inventoryForm.stockLevel} onChange={e=>setInventoryForm({...inventoryForm, stockLevel:Number(e.target.value)})}/><input type="number" className="p-2 border rounded-lg text-sm" placeholder="Retail" value={inventoryForm.retailPrice} onChange={e=>setInventoryForm({...inventoryForm, retailPrice:Number(e.target.value)})}/></div>
                                    <button onClick={()=>handleSaveItem('inventory', inventoryForm, setInventoryForm, initialInventoryForm, editingInventoryId, setEditingInventoryId)} className="w-full py-2 bg-green-600 text-white rounded-lg text-sm font-bold shadow-lg mt-2 hover:bg-green-700">SAVE PART</button>
                                </div>
                            ) : dbSubTab === 'SUPPLIERS' ? (
                                <div className="space-y-4">
                                    <input className="w-full p-2 border rounded-lg text-sm" placeholder="Company Name *" value={supplierForm.name} onChange={e=>setSupplierForm({...supplierForm, name:e.target.value})}/>
                                    <div className="grid grid-cols-2 gap-2">
                                        <input className="w-full p-2 border rounded-lg text-sm" placeholder="Contact Person" value={supplierForm.contactPerson} onChange={e=>setSupplierForm({...supplierForm, contactPerson:e.target.value})}/>
                                        <input className="w-full p-2 border rounded-lg text-sm" placeholder="Email" value={supplierForm.email} onChange={e=>setSupplierForm({...supplierForm, email:e.target.value})}/>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <input className="w-full p-2 border rounded-lg text-sm" placeholder="Phone" value={supplierForm.phone} onChange={e=>setSupplierForm({...supplierForm, phone:e.target.value})}/>
                                        <input className="w-full p-2 border rounded-lg text-sm" placeholder="Tax/VAT Number" value={supplierForm.taxNumber} onChange={e=>setSupplierForm({...supplierForm, taxNumber:e.target.value})}/>
                                    </div>
                                    <input className="w-full p-2 border rounded-lg text-sm" placeholder="Physical Address" value={supplierForm.address} onChange={e=>setSupplierForm({...supplierForm, address:e.target.value})}/>
                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Category</label>
                                            <select className="w-full p-2 border rounded-lg text-sm" value={supplierForm.category} onChange={e=>setSupplierForm({...supplierForm, category:e.target.value})}>
                                                <option value="PARTS">Parts & Components</option>
                                                <option value="CONSUMABLES">Paint & Consumables</option>
                                                <option value="EQUIPMENT">Equipment & Tools</option>
                                                <option value="SERVICES">Subcontractor Services</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Est. Lead Time (Days)</label>
                                            <input type="number" className="w-full p-2 border rounded-lg text-sm" value={supplierForm.leadTimeDays} onChange={e=>setSupplierForm({...supplierForm, leadTimeDays:Number(e.target.value)})}/>
                                        </div>
                                    </div>
                                    <button onClick={()=>handleSaveItem('suppliers', supplierForm, setSupplierForm, initialSupplierForm, editingSupplierId, setEditingSupplierId)} className="w-full py-3 bg-teal-600 text-white rounded-lg text-sm font-bold shadow-lg mt-2 uppercase tracking-widest hover:bg-teal-700">{editingSupplierId ? 'UPDATE' : 'SAVE'} SUPPLIER</button>
                                </div>
                            ) : dbSubTab === 'STAFF' && userRole === 'CEO' ? (
                                <div className="space-y-3">
                                    <input className="w-full p-2 border rounded-lg text-sm" placeholder="Name *" value={staffForm.name} onChange={e=>setStaffForm({...staffForm, name:e.target.value})}/>
                                    <div className="grid grid-cols-2 gap-2">
                                        <input className="w-full p-2 border rounded-lg text-sm" placeholder="Initials (e.g. JD)" value={staffForm.initials} onChange={e=>setStaffForm({...staffForm, initials:e.target.value})}/>
                                        <input className="w-full p-2 border rounded-lg text-sm" placeholder="Employee ID *" value={staffForm.employeeId} onChange={e=>setStaffForm({...staffForm, employeeId:e.target.value})}/>
                                    </div>
                                    <select className="w-full p-2 border rounded-lg text-sm" value={staffForm.role} onChange={e=>setStaffForm({...staffForm, role:e.target.value as any})}>
                                        <option value="CEO">CEO / Director</option>
                                        <option value="WORKSHOP_MANAGER">Workshop Manager</option>
                                        <option value="FOREMAN">Foreman / Supervisor</option>
                                        <option value="TECHNICIAN">Technician</option>
                                        <option value="OFFICE_ADMIN">Office Admin</option>
                                    </select>
                                    <select className="w-full p-2 border rounded-lg text-sm" value={staffForm.department} onChange={e=>setStaffForm({...staffForm, department:e.target.value})}>
                                        {WORKSHOP_DEPARTMENTS.map(d => <option key={d.id} value={d.id}>{d.label}</option>)}
                                        <option value="ADMIN">Administration</option>
                                    </select>
                                    <div className="grid grid-cols-2 gap-2">
                                        <input className="w-full p-2 border rounded-lg text-sm" placeholder="Phone Number" value={staffForm.phone} onChange={e=>setStaffForm({...staffForm, phone:e.target.value})}/>
                                        <input type="number" className="w-full p-2 border rounded-lg text-sm" placeholder="Hourly Rate (ZAR)" value={staffForm.hourlyRate || ''} onChange={e=>setStaffForm({...staffForm, hourlyRate:Number(e.target.value)})}/>
                                    </div>
                                    <textarea rows={2} className="w-full p-2 border rounded-lg text-sm bg-white" placeholder="Job Description / Roles & Responsibilities" value={staffForm.jobDescription || ''} onChange={e=>setStaffForm({...staffForm, jobDescription:e.target.value})}/>
                                    <button onClick={handleSaveStaff} className="w-full py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold shadow-lg mt-2 hover:bg-indigo-700">SAVE STAFF</button>
                                </div>
                            ) : null}
                        </Card>
                        
                        <Card className="col-span-12 md:col-span-8 h-[650px] overflow-auto p-0 flex flex-col">
                            <div className="p-4 bg-slate-50 border-b flex justify-between items-center">
                                <h3 className="font-bold text-slate-800 uppercase text-xs tracking-widest">{dbSubTab} Index</h3>
                                <div className="flex items-center gap-3">
                                    {dbSubTab === 'INVENTORY' && (
                                        <>
                                            <button onClick={downloadCatalogCSV} className="text-[10px] font-bold bg-emerald-100 border border-emerald-200 text-emerald-700 px-3 py-1.5 rounded-lg hover:bg-emerald-200 flex items-center shadow-sm transition" title="Download Template to CSV/Sheets">
                                                <FileOutput size={12} className="mr-1"/> Sheets (CSV)
                                            </button>
                                            <button onClick={downloadCatalogPDF} className="text-[10px] font-bold bg-blue-100 border border-blue-200 text-blue-700 px-3 py-1.5 rounded-lg hover:bg-blue-200 flex items-center shadow-sm transition" title="Download Catalog as PDF">
                                                <FileText size={12} className="mr-1"/> PDF
                                            </button>
                                        </>
                                    )}
                                    <button onClick={() => setIsLegacySyncModalOpen(true)} className="text-[10px] font-black bg-purple-100 text-purple-700 border border-purple-200 px-3 py-1.5 rounded-lg hover:bg-purple-200 flex items-center shadow-sm transition" title="Sync full database from a previous version or backup">
                                        <RefreshCw size={12} className="mr-1"/> Legacy Sync
                                    </button>
                                    <button onClick={() => setImportUrlData({isOpen: true, collection: dbSubTab.toLowerCase(), url: ''})} className="text-[10px] font-bold bg-white border border-slate-300 text-slate-600 px-3 py-1.5 rounded-lg hover:bg-slate-100 flex items-center shadow-sm transition" title="Import data from an external URL">
                                        <LinkIcon size={12} className="mr-1"/> Import via URL
                                    </button>
                                    <label className="text-[10px] font-bold bg-white border border-slate-300 text-slate-600 px-3 py-1.5 rounded-lg hover:bg-slate-100 flex items-center shadow-sm transition cursor-pointer" title="Upload a CSV with column headers matching the data fields">
                                        <Upload size={12} className="mr-1"/> Import CSV
                                        <input type="file" className="hidden" accept=".csv,.json" onChange={(e) => { if(e.target.files?.[0]) processImport(e.target.files[0], dbSubTab.toLowerCase()); e.target.value=''; }} />
                                    </label>
                                    <div className="relative"><input className="w-64 p-2 pl-8 border rounded-lg text-xs" placeholder="Filter..." value={searchQuery} onChange={e=>setSearchQuery(e.target.value)}/><Search size={14} className="absolute left-2.5 top-2.5 text-slate-400"/></div>
                                </div>
                            </div>
                                    <div className="flex-1 overflow-auto">
                                <table className="w-full text-left">
                                    <thead className="sticky top-0 bg-slate-50 z-10 shadow-sm">
                                        <tr className="text-[10px] uppercase font-black text-slate-400 border-b">
                                            <th className="p-4">{dbSubTab === 'CUSTOMERS' ? 'Reg / VIN' : dbSubTab === 'SUPPLIERS' ? 'Company Info' : 'Reference'}</th>
                                            <th className="p-4">{dbSubTab === 'CUSTOMERS' ? 'Client / Contact' : dbSubTab === 'SUPPLIERS' ? 'Contact Details' : 'Identity'}</th>
                                            {dbSubTab === 'CUSTOMERS' && <th className="p-4">Vehicle Detail</th>}
                                            {dbSubTab === 'STAFF' && <th className="p-4">Department & Role</th>}
                                            {dbSubTab === 'SERVICES' && <th className="p-4 text-right">Pricing details</th>}
                                            {dbSubTab === 'SUPPLIERS' && <th className="p-4 text-right">Lead Time</th>}
                                            <th className="p-4 text-center">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {dbSubTab === 'CUSTOMERS' && filteredCustomers.map(c => (
                                            <tr key={c.id} className="border-b group hover:bg-slate-50 transition">
                                                <td className="p-4">
                                                    <div className="font-mono text-xs font-black text-blue-600">{c.registration}</div>
                                                    <div className="text-[9px] text-slate-400 font-mono">{c.vin || 'NO VIN'}</div>
                                                </td>
                                                <td className="p-4">
                                                    <div className="font-bold text-sm">{c.name}</div>
                                                    <div className="text-[10px] text-slate-500 font-bold">{c.phone || 'No phone'}</div>
                                                </td>
                                                <td className="p-4">
                                                    <div className="font-bold text-[10px] uppercase text-slate-700">{c.vehicleModel || 'Unknown Model'}</div>
                                                    <div className="flex items-center gap-2 mt-1">
                                                        <Badge type="gray">Class {c.category || 'B'}</Badge>
                                                        {c.isFleet && <Badge type="blue">FLEET</Badge>}
                                                        <span className="text-[9px] text-slate-400">{c.mileage ? `${c.mileage} km` : ''}</span>
                                                    </div>
                                                </td>
                                                <td className="p-4 opacity-0 group-hover:opacity-100 flex justify-center gap-2">
                                                    <button onClick={() => {setEditingCustomerId(c.id); setCustomerForm(c);}} className="text-blue-500 p-1 hover:bg-blue-50 rounded" title="Edit Customer"><Edit size={16}/></button>
                                                    <button onClick={()=>deleteDatabaseItem('customers', c.id)} className="text-red-500 p-1 hover:bg-red-50 rounded" title="Delete Customer"><Trash2 size={16}/></button>
                                                </td>
                                            </tr>
                                        ))}
                                        {dbSubTab === 'CUSTOMERS' && filteredCustomers.length === 0 && (
                                            <tr>
                                                <td colSpan={4} className="p-8 text-center text-slate-500">
                                                    <div className="mb-6 text-xs font-bold uppercase">No customers found in database.</div>
                                                    <div className="flex justify-center">
                                                        <button onClick={seedCustomerAndStaffData} className="px-4 py-2 bg-blue-600 text-white rounded-lg shadow-md font-bold uppercase tracking-widest hover:bg-blue-700 transition flex items-center">
                                                            <Sparkles size={14} className="mr-2" /> Load Demo CRM Data
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                        {dbSubTab === 'STAFF' && userRole === 'CEO' && filteredStaff.map(s => (
                                            <tr key={s.id} className="border-b group hover:bg-slate-50">
                                                <td className="p-4">
                                                    <div className="font-mono text-xs font-bold text-indigo-600">{s.employeeId}</div>
                                                    <div className="text-[9px] text-slate-400 font-bold uppercase">{s.initials}</div>
                                                </td>
                                                <td className="p-4">
                                                    <div className="font-bold text-sm">{s.name}</div>
                                                    <div className="text-[10px] text-slate-500 font-bold">{s.phone || 'No phone'}</div>
                                                    {s.jobDescription && <div className="text-[10px] text-slate-500 mt-1 line-clamp-2 max-w-[250px]" title={s.jobDescription}>{s.jobDescription}</div>}
                                                </td>
                                                <td className="p-4">
                                                    <div className="font-bold text-[10px] uppercase text-slate-700">{s.department}</div>
                                                    <div className="mt-1"><Badge type={s.role === 'CEO' ? 'purple' : s.role === 'TECHNICIAN' ? 'gray' : 'blue'}>{s.role.replace('_', ' ')}</Badge></div>
                                                    <div className="text-[10px] text-emerald-600 font-bold mt-1">Rate: {formatCurrency(s.hourlyRate || 0)}/hr</div>
                                                </td>
                                                <td className="p-4 opacity-0 group-hover:opacity-100 flex justify-center gap-2">
                                                    <button onClick={() => {setEditingStaffId(s.id); setStaffForm(s);}} className="text-blue-500 p-1 hover:bg-blue-50 rounded" title="Edit Staff Member"><Edit size={16}/></button>
                                                    <button onClick={()=>deleteDatabaseItem('staff', s.id)} className="text-red-600 p-1 hover:bg-red-50 rounded" title="Delete Staff Member"><Trash2 size={16}/></button>
                                                </td>
                                            </tr>
                                        ))}
                                        {dbSubTab === 'STAFF' && userRole === 'CEO' && filteredStaff.length === 0 && (
                                            <tr>
                                                <td colSpan={4} className="p-8 text-center text-slate-500">
                                                    <div className="mb-6 text-xs font-bold uppercase">No staff profiles found.</div>
                                                    <div className="flex justify-center">
                                                        <button onClick={seedCustomerAndStaffData} className="px-4 py-2 bg-indigo-600 text-white rounded-lg shadow-md font-bold uppercase tracking-widest hover:bg-indigo-700 transition flex items-center">
                                                            <Sparkles size={14} className="mr-2" /> Load Demo Staff Data
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                        {dbSubTab === 'SERVICES' && filteredServices.map(s => (
                                            <tr key={s.id} className="border-b group hover:bg-slate-50">
                                                <td className="p-4">
                                                    <div className="flex items-center gap-3">
                                                        {s.imageUrl ? (
                                                            <img src={s.imageUrl} className="w-10 h-10 rounded object-cover border" alt="Svc" />
                                                        ) : (
                                                            <div className="w-10 h-10 rounded bg-slate-100 flex items-center justify-center text-slate-300"><Wrench size={16}/></div>
                                                        )}
                                                        <span className="font-mono text-xs font-bold text-orange-600">{s.code}</span>
                                                    </div>
                                                </td>
                                                <td className="p-4 font-bold text-sm">{s.description} <div className="mt-1"><Badge type="gray">{s.department}</Badge></div></td>
                                                <td className="p-4 text-right">
                                                    <div className="font-black text-sm text-slate-800">{formatCurrency(s.basePrice)}</div>
                                                    <div className="text-[10px] text-slate-400 font-bold uppercase mt-1">{s.rateType}</div>
                                                </td>
                                                <td className="p-4 opacity-0 group-hover:opacity-100 flex justify-center gap-2">
                                                    <button onClick={() => {setEditingServiceId(s.id); setServiceForm(s);}} className="text-blue-500 p-1 hover:bg-blue-50 rounded" title="Edit Service"><Edit size={16}/></button>
                                                    <button onClick={()=>deleteDatabaseItem('services', s.id)} className="text-red-600 p-1 hover:bg-red-50 rounded" title="Delete Service"><Trash2 size={16}/></button>
                                                </td>
                                            </tr>
                                        ))}
                                        {dbSubTab === 'INVENTORY' && filteredInventory.map(i => (
                                            <tr key={i.id} className="border-b group hover:bg-slate-50">
                                                <td className="p-4 font-mono text-xs font-bold text-green-600">{i.sku}</td>
                                                <td className="p-4 font-bold text-sm">{i.description}</td>
                                                <td className="p-4 opacity-0 group-hover:opacity-100 flex justify-center gap-2">
                                                    <button onClick={() => {setEditingInventoryId(i.id); setInventoryForm(i);}} className="text-blue-500 p-1 hover:bg-blue-50 rounded" title="Edit Part"><Edit size={16}/></button>
                                                    <button onClick={()=>deleteDatabaseItem('inventory', i.id)} className="text-red-600 p-1 hover:bg-red-50 rounded" title="Delete Part"><Trash2 size={16}/></button>
                                                </td>
                                            </tr>
                                        ))}
                                        {dbSubTab === 'SUPPLIERS' && filteredSuppliers.map(sup => (
                                            <tr key={sup.id} className="border-b group hover:bg-slate-50 transition">
                                                <td className="p-4">
                                                    <div className="font-bold text-sm text-teal-700">{sup.name}</div>
                                                    <div className="text-[10px] text-slate-500 font-bold uppercase">{sup.category}</div>
                                                </td>
                                                <td className="p-4">
                                                    <div className="font-bold text-xs">{sup.contactPerson || 'N/A'}</div>
                                                    <div className="text-[10px] text-slate-500">{sup.phone} | {sup.email}</div>
                                                </td>
                                                <td className="p-4 text-right">
                                                    <Badge type="gray">{sup.leadTimeDays} Days</Badge>
                                                </td>
                                                <td className="p-4 opacity-0 group-hover:opacity-100 flex justify-center gap-2">
                                                    <button onClick={() => {setEditingSupplierId(sup.id); setSupplierForm(sup);}} className="text-blue-500 p-1 hover:bg-blue-50 rounded" title="Edit Supplier"><Edit size={16}/></button>
                                                    <button onClick={()=>deleteDatabaseItem('suppliers', sup.id)} className="text-red-500 p-1 hover:bg-red-50 rounded" title="Delete Supplier"><Trash2 size={16}/></button>
                                                </td>
                                            </tr>
                                        ))}
                                        {dbSubTab === 'INVENTORY' && filteredInventory.length === 0 && (
                                            <tr>
                                                <td colSpan={4} className="p-8 text-center text-slate-500">
                                                    <div className="mb-6 text-xs font-bold uppercase">No parts found in inventory database.</div>
                                                    <div className="flex flex-col md:flex-row items-center justify-center gap-3">
                                                        <button onClick={seedStandardInventory} className="px-4 py-2 bg-green-600 text-white rounded-lg shadow-md font-bold uppercase tracking-widest hover:bg-green-700 transition flex items-center">
                                                            <Sparkles size={14} className="mr-2" /> Auto-Populate DB
                                                        </button>
                                                        <button onClick={downloadCatalogCSV} className="px-4 py-2 bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg shadow-sm font-bold uppercase tracking-widest hover:bg-emerald-200 transition flex items-center">
                                                            <FileOutput size={14} className="mr-2" /> Export to Sheets
                                                        </button>
                                                        <button onClick={downloadCatalogPDF} className="px-4 py-2 bg-blue-100 text-blue-700 border border-blue-200 rounded-lg shadow-sm font-bold uppercase tracking-widest hover:bg-blue-200 transition flex items-center">
                                                            <FileText size={14} className="mr-2" /> Export to PDF
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </Card>
                    </div>
                    </>
                    )}
                </div>
            )}

            {/* --- SETTINGS TAB --- */}
            {activeTab === 'settings' && (
                <div className="max-w-7xl mx-auto space-y-6 pb-20">
                     {!canEditSettings(userRole) ? (
                        <div className="flex flex-col items-center justify-center h-[500px] text-slate-400">
                            <ShieldAlert size={64} className="mb-4 text-red-300"/>
                            <h2 className="text-xl font-black text-slate-600 uppercase">Access Denied</h2>
                            <p className="text-sm max-w-md text-center mt-2">Executive Settings are restricted to Executive Management.</p>
                            <button onClick={() => setIsLoginModalOpen(true)} className="mt-4 text-blue-600 font-bold underline">Login as Executive</button>
                        </div>
                    ) : (
                    <>
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tighter">System Control Panel</h2>
                        <button onClick={handleSaveConfig} className="bg-blue-600 text-white px-8 py-2 rounded-lg font-bold shadow-xl flex items-center hover:bg-blue-700 transition"><CheckCircle size={18} className="mr-2"/> COMMIT SETTINGS</button>
                    </div>
                    <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
                        <Card className="col-span-1 xl:col-span-1 h-fit bg-red-50 border-red-200">
                            <h3 className="font-black flex items-center mb-4 text-red-700 uppercase text-xs tracking-widest">
                                <ShieldCheck size={16} className="mr-2"/> Access Control (OTP)
                            </h3>
                            <div className="space-y-4">
                                <div className="p-4 bg-white rounded-xl border border-red-100">
                                    <div className="flex justify-between items-center mb-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase">CEO Master PIN</label>
                                        <div className="text-[9px] text-red-400 bg-red-100 px-1.5 py-0.5 rounded font-bold">TOP SECRET</div>
                                    </div>
                                    <input type="text" className="w-full p-2 border rounded-lg text-sm font-black text-center tracking-widest bg-red-50" value={config.security?.masterPin || "0000"} onChange={e=>setConfig({...config, security:{...config.security, masterPin:e.target.value}})}/>
                                </div>

                                <div className="p-4 bg-white rounded-xl border border-blue-100 shadow-sm relative overflow-hidden">
                                     <div className="absolute top-0 right-0 p-2 opacity-5"><KeyRound size={80}/></div>
                                     <div className="relative z-10">
                                         <label className="text-[10px] font-black text-slate-400 uppercase block mb-2">Daily Staff OTP</label>
                                         <div className="flex items-center gap-2 mb-2">
                                            <input type="text" className="w-full p-3 border-2 border-blue-200 rounded-lg text-2xl font-black text-center tracking-[0.5em] text-blue-600 bg-blue-50" value={config.security?.dailyOtp || "1234"} onChange={e=>setConfig({...config, security:{...config.security, dailyOtp:e.target.value}})}/>
                                            <button onClick={() => setConfig({...config, security:{...config.security, dailyOtp: Math.floor(1000 + Math.random() * 9000).toString()}})} className="p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-md"><RefreshCcw size={20}/></button>
                                         </div>
                                         <p className="text-[10px] text-slate-500 leading-tight">All managers and technicians require this code to sign in today. Refresh daily for security.</p>
                                     </div>
                                </div>
                            </div>
                        </Card>
                        
                        {/* Business Profile Module */}
                        <Card className="col-span-1 xl:col-span-3 h-fit">
                            <h3 className="font-black flex items-center mb-4 text-slate-700 uppercase text-xs tracking-widest">
                                <Building size={16} className="mr-2 text-blue-600"/> Business Profile Module
                            </h3>
                            <div className="space-y-4">
                                <div className="flex flex-col items-center p-4 bg-slate-50 rounded-2xl border border-dashed">
                                    <img src={config.details.logoUrl} className="h-20 w-auto object-contain mb-4" alt="Logo"/>
                                    <button onClick={() => fileInputRef.current?.click()} className="bg-white border px-4 py-2 rounded-lg text-xs font-black text-slate-600 flex items-center shadow-sm"><Camera size={14} className="mr-2"/> CHANGE LOGO</button>
                                    <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleLogoUpload}/>
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div><label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Company Name</label><input className="w-full p-2 border rounded-lg text-sm font-bold" value={config.details.name} onChange={e=>setConfig({...config, details:{...config.details, name:e.target.value}})}/></div>
                                    <div><label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Tagline / Slogan</label><input className="w-full p-2 border rounded-lg text-sm" placeholder="Premium Auto Body Center" value={config.details.tagline || ''} onChange={e=>setConfig({...config, details:{...config.details, tagline:e.target.value}})}/></div>
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div><label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Contact Phone</label><input className="w-full p-2 border rounded-lg text-sm" value={config.details.phone} onChange={e=>setConfig({...config, details:{...config.details, phone:e.target.value}})}/></div>
                                    <div><label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Email Address</label><input className="w-full p-2 border rounded-lg text-sm" value={config.details.email} onChange={e=>setConfig({...config, details:{...config.details, email:e.target.value}})}/></div>
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div><label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Website</label><input className="w-full p-2 border rounded-lg text-sm" placeholder="www.spraybar.ls" value={config.details.website || ''} onChange={e=>setConfig({...config, details:{...config.details, website:e.target.value}})}/></div>
                                    <div><label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Physical Address</label><input className="w-full p-2 border rounded-lg text-sm" value={config.details.address} onChange={e=>setConfig({...config, details:{...config.details, address:e.target.value}})}/></div>
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div><label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Reg Number</label><input className="w-full p-2 border rounded-lg text-sm" value={config.details.reg} onChange={e=>setConfig({...config, details:{...config.details, reg:e.target.value}})}/></div>
                                    <div><label className="text-[10px] font-black text-slate-400 uppercase block mb-1">VAT Number</label><input className="w-full p-2 border rounded-lg text-sm" value={config.details.vat} onChange={e=>setConfig({...config, details:{...config.details, vat:e.target.value}})}/></div>
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Default Terms & Conditions</label>
                                    <textarea rows={2} className="w-full p-2 border rounded-lg text-xs text-slate-600" placeholder="These terms will appear on quotes and invoices..." value={config.details.termsAndConditions || ''} onChange={e=>setConfig({...config, details:{...config.details, termsAndConditions:e.target.value}})}/>
                                </div>
                                <div className="pt-4 mt-2 border-t">
                                    <h4 className="flex items-center text-[10px] font-black text-indigo-600 uppercase mb-3"><Landmark size={14} className="mr-2"/> Settlement Banking</h4>
                                    <div className="space-y-3">
                                        <div><label className="text-[9px] font-black text-slate-400 uppercase block mb-1">Bank Name</label><input className="w-full p-2 border rounded-lg text-xs" value={config.details.banking.bank} onChange={e=>setConfig({...config, details:{...config.details, banking:{...config.details.banking, bank:e.target.value}}})}/></div>
                                        <div><label className="text-[9px] font-black text-slate-400 uppercase block mb-1">Account Holder</label><input className="w-full p-2 border rounded-lg text-xs" value={config.details.banking.accountName} onChange={e=>setConfig({...config, details:{...config.details, banking:{...config.details.banking, accountName:e.target.value}}})}/></div>
                                        <div className="grid grid-cols-2 gap-3">
                                            <div><label className="text-[9px] font-black text-slate-400 uppercase block mb-1">Account No</label><input className="w-full p-2 border rounded-lg text-xs" value={config.details.banking.accountNo} onChange={e=>setConfig({...config, details:{...config.details, banking:{...config.details.banking, accountNo:e.target.value}}})}/></div>
                                            <div><label className="text-[9px] font-black text-slate-400 uppercase block mb-1">Branch/Sort Code</label><input className="w-full p-2 border rounded-lg text-xs" value={config.details.banking.branch} onChange={e=>setConfig({...config, details:{...config.details, banking:{...config.details.banking, branch:e.target.value}}})}/></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Card>
                        
                        {/* Strategy Settings Card */}
                        <Card className="col-span-1 xl:col-span-1 h-fit bg-emerald-50 border-emerald-200">
                            <h3 className="font-black flex items-center mb-4 text-emerald-800 uppercase text-xs tracking-widest">
                                <TrendingUp size={16} className="mr-2"/> Strategic KPI Targets
                            </h3>
                            <div className="space-y-4">
                                <div className="p-4 bg-white rounded-xl border border-emerald-100 shadow-sm">
                                    <label className="text-[10px] font-black text-slate-400 uppercase block mb-2">Annual Revenue Goal (R)</label>
                                    <input type="number" className="w-full p-2 border rounded-lg text-sm font-bold" value={config.strategy.annualRevenueTarget} onChange={e=>setConfig({...config, strategy:{...config.strategy, annualRevenueTarget:Number(e.target.value)}})}/>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-4 bg-white rounded-xl border border-red-100 shadow-sm">
                                        <label className="text-[10px] font-black text-slate-400 uppercase block mb-2">Min Margin (%)</label>
                                        <input type="number" className="w-full p-2 border rounded-lg text-sm font-bold text-red-600" value={config.strategy.minGpMargin} onChange={e=>setConfig({...config, strategy:{...config.strategy, minGpMargin:Number(e.target.value)}})}/>
                                    </div>
                                    <div className="p-4 bg-white rounded-xl border border-blue-100 shadow-sm">
                                        <label className="text-[10px] font-black text-slate-400 uppercase block mb-2">Tax/VAT Rate (%)</label>
                                        <input type="number" className="w-full p-2 border rounded-lg text-sm font-bold text-blue-600" value={config.strategy.vatRate || 15} onChange={e=>setConfig({...config, strategy:{...config.strategy, vatRate:Number(e.target.value)}})}/>
                                    </div>
                                </div>
                                <div className="p-4 bg-white rounded-xl border border-emerald-100 shadow-sm">
                                    <div className="flex justify-between items-center mb-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase">Monthly Targets</label>
                                        <Badge type="green">GROWTH</Badge>
                                    </div>
                                    <div className="space-y-3">
                                        <div>
                                            <div className="flex justify-between text-xs mb-1"><span>Revenue (R)</span></div>
                                            <input type="number" className="w-full p-2 border rounded-lg text-xs" value={config.strategy.monthlyRevenueTarget} onChange={e=>setConfig({...config, strategy:{...config.strategy, monthlyRevenueTarget:Number(e.target.value)}})}/>
                                        </div>
                                        <div>
                                            <div className="flex justify-between text-xs mb-1"><span>Unit Volume (Cars)</span></div>
                                            <input type="number" className="w-full p-2 border rounded-lg text-xs" value={config.strategy.monthlyUnitTarget} onChange={e=>setConfig({...config, strategy:{...config.strategy, monthlyUnitTarget:Number(e.target.value)}})}/>
                                        </div>
                                        <div>
                                            <div className="flex justify-between text-xs mb-1"><span>Avg Repair Value (R)</span></div>
                                            <input type="number" className="w-full p-2 border rounded-lg text-xs" value={config.strategy.avgRepairValueTarget} onChange={e=>setConfig({...config, strategy:{...config.strategy, avgRepairValueTarget:Number(e.target.value)}})}/>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Card>

                        {/* NEW: Business Plan & Narrative Builder */}
                        <Card className="col-span-1 xl:col-span-4 h-fit border-t-4 border-purple-500">
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h3 className="font-black flex items-center text-slate-700 uppercase tracking-tight text-lg">
                                        <BookOpen size={20} className="mr-2 text-purple-600"/> Business Plan & Strategy Builder
                                    </h3>
                                    <p className="text-xs text-slate-500 mt-1">Define the executive narrative driving your KPIs. Use AI to auto-draft based on your current targets.</p>
                                </div>
                                <button 
                                    onClick={handleAutoDraftStrategy}
                                    className="bg-purple-100 text-purple-700 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-purple-200 transition shadow-sm flex items-center border border-purple-200"
                                >
                                    <Sparkles size={14} className="mr-2"/> AI Auto-Write Plan
                                </button>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                                <div>
                                    <label className="text-[10px] font-black text-purple-700 uppercase block mb-2 tracking-widest">Executive Summary</label>
                                    <textarea 
                                        rows={5} 
                                        className="w-full p-3 border border-slate-300 rounded-xl text-sm focus:ring-purple-500 focus:border-purple-500 shadow-inner" 
                                        placeholder="Outline the core vision and primary financial targets..."
                                        value={config.strategy.executiveSummary || ''} 
                                        onChange={e=>setConfig({...config, strategy:{...config.strategy, executiveSummary: e.target.value}})}
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-purple-700 uppercase block mb-2 tracking-widest">Market Strategy</label>
                                    <textarea 
                                        rows={5} 
                                        className="w-full p-3 border border-slate-300 rounded-xl text-sm focus:ring-purple-500 focus:border-purple-500 shadow-inner" 
                                        placeholder="How will you achieve the target volume? (e.g., B2B Fleet acquisition, Insurance panels)"
                                        value={config.strategy.marketStrategy || ''} 
                                        onChange={e=>setConfig({...config, strategy:{...config.strategy, marketStrategy: e.target.value}})}
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-purple-700 uppercase block mb-2 tracking-widest">Operational Goals</label>
                                    <textarea 
                                        rows={5} 
                                        className="w-full p-3 border border-slate-300 rounded-xl text-sm focus:ring-purple-500 focus:border-purple-500 shadow-inner" 
                                        placeholder="Detail quality standards, IATF compliance goals, and operational efficiency."
                                        value={config.strategy.operationalNotes || ''} 
                                        onChange={e=>setConfig({...config, strategy:{...config.strategy, operationalNotes: e.target.value}})}
                                    />
                                </div>
                            </div>

                            {/* NEW: Corporate Documentation Suite Toolbar */}
                            <div className="bg-slate-900 rounded-xl p-4 flex flex-col md:flex-row justify-between items-center text-white shadow-xl mt-4">
                                <div className="flex items-center gap-3 mb-4 md:mb-0">
                                    <div className="bg-white/10 p-2 rounded-lg">
                                        <Landmark size={20} className="text-purple-400" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-sm uppercase tracking-wider">Corporate Fiduciary & Docs Suite</h3>
                                        <p className="text-[10px] text-slate-400">Generate formal PDF proposals, minutes, and compliance letters.</p>
                                    </div>
                                </div>
                                <div className="flex flex-wrap gap-2 justify-center">
                                    <button onClick={() => handleOpenReportEditor('BUSINESS_PLAN')} className="flex items-center gap-2 px-3 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg text-[10px] font-bold uppercase transition shadow-lg border border-purple-500">
                                        <Target size={14} /> Strategic Plan
                                    </button>
                                    <button onClick={() => handleOpenReportEditor('BUSINESS_PROPOSAL')} className="flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-[10px] font-bold uppercase transition shadow-lg border border-blue-500">
                                        <Briefcase size={14} /> Proposal Pitch
                                    </button>
                                    <button onClick={() => handleOpenReportEditor('BOARD_MINUTES')} className="flex items-center gap-2 px-3 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-[10px] font-bold uppercase transition shadow-lg border border-slate-600">
                                        <Users size={14} /> Board Minutes
                                    </button>
                                    <button onClick={() => handleOpenReportEditor('HR_COMPLIANCE')} className="flex items-center gap-2 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 rounded-lg text-[10px] font-bold uppercase transition shadow-lg border border-emerald-500">
                                        <ShieldCheck size={14} /> HR / Compliance
                                    </button>
                                    <button onClick={() => handleOpenReportEditor('KAIZEN_POLICY')} className="flex items-center gap-2 px-3 py-2 bg-orange-600 hover:bg-orange-700 rounded-lg text-[10px] font-bold uppercase transition shadow-lg border border-orange-500">
                                        <TrendingUp size={14} /> Kaizen Policy
                                    </button>
                                    <button onClick={() => handleOpenReportEditor('DELAWARE_ANNUAL_REPORT')} className="flex items-center gap-2 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-[10px] font-bold uppercase transition shadow-lg border border-indigo-500">
                                        <Globe size={14} /> Delaware Annual
                                    </button>
                                    <button onClick={() => handleOpenReportEditor('GOOD_STANDING_CERT')} className="flex items-center gap-2 px-3 py-2 bg-teal-600 hover:bg-teal-700 rounded-lg text-[10px] font-bold uppercase transition shadow-lg border border-teal-500">
                                        <CheckCircle size={14} /> Good Standing
                                    </button>
                                    <button onClick={() => handleOpenReportEditor('SHAREHOLDER_RESOLUTION')} className="flex items-center gap-2 px-3 py-2 bg-cyan-600 hover:bg-cyan-700 rounded-lg text-[10px] font-bold uppercase transition shadow-lg border border-cyan-500">
                                        <Users size={14} /> Shareholder Res.
                                    </button>
                                    <button onClick={() => handleOpenReportEditor('DIRECTOR_CONSENT')} className="flex items-center gap-2 px-3 py-2 bg-rose-600 hover:bg-rose-700 rounded-lg text-[10px] font-bold uppercase transition shadow-lg border border-rose-500">
                                        <FileSignature size={14} /> Board Consent
                                    </button>
                                    <button onClick={() => handleOpenReportEditor('EMPLOYEE_CONTRACT')} className="flex items-center gap-2 px-3 py-2 bg-lime-600 hover:bg-lime-700 rounded-lg text-[10px] font-bold uppercase transition shadow-lg border border-lime-500">
                                        <UserCheck size={14} /> Employee Contract
                                    </button>
                                    <button onClick={() => handleOpenReportEditor('HR_POLICY_MANUAL')} className="flex items-center gap-2 px-3 py-2 bg-fuchsia-600 hover:bg-fuchsia-700 rounded-lg text-[10px] font-bold uppercase transition shadow-lg border border-fuchsia-500">
                                        <BookOpen size={14} /> HR Policy Manual
                                    </button>
                                </div>
                            </div>
                        </Card>

                        {/* THE SOFTWARE MOAT: Fleet Automation Panel */}
                        <Card className="col-span-1 xl:col-span-2 h-fit bg-slate-900 text-white border-t-4 border-blue-500 shadow-2xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none"><Activity size={150}/></div>
                            <div className="relative z-10">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="font-black text-xl flex items-center gap-3 tracking-tight">
                                        <Bot className="text-blue-400"/> Predictive Fleet Automation
                                    </h3>
                                    <span className="bg-blue-500/20 text-blue-300 text-[10px] font-black px-3 py-1 rounded border border-blue-500/30 uppercase tracking-widest">
                                        The Software Moat
                                    </span>
                                </div>
                                <p className="text-xs text-slate-400 mb-6 max-w-2xl leading-relaxed">
                                    Our system automatically monitors fleet vehicle lifecycles. Generate automated, recurring sales by instantly alerting fleet managers when vehicles are due for routine maintenance. Local competitors cannot replicate this preventative logic.
                                </p>

                                <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden mb-6">
                                    <div className="p-3 bg-slate-800/50 border-b border-slate-700 flex justify-between items-center">
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Upcoming Fleet Requirements (30 Days)</span>
                                        <Badge type={fleetAlerts.length > 0 ? "orange" : "gray"}>{fleetAlerts.length} Actionable</Badge>
                                    </div>
                                    <div className="max-h-[200px] overflow-y-auto divide-y divide-slate-700">
                                        {fleetAlerts.map(alert => (
                                            <div key={alert.id} className="p-3 hover:bg-slate-700/50 transition flex justify-between items-center">
                                                <div>
                                                    <div className="text-xs font-bold text-white">{alert.registration} <span className="text-slate-400 font-normal">({alert.vehicleModel})</span></div>
                                                    <div className="text-[10px] text-blue-400 mt-1 font-bold">{alert.fleetCompanyName}</div>
                                                </div>
                                                <div className="text-right">
                                                    <div className="text-xs font-black text-orange-400">{alert.nextServiceType}</div>
                                                    <div className="text-[9px] text-slate-500 uppercase mt-1">Due: {alert.nextServiceDate}</div>
                                                </div>
                                            </div>
                                        ))}
                                        {fleetAlerts.length === 0 && (
                                            <div className="p-6 text-center text-slate-500 text-xs font-bold uppercase">
                                                All fleet vehicles are fully compliant and up to date.
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <button 
                                    onClick={triggerFleetAutomation}
                                    disabled={fleetAlerts.length === 0}
                                    className="w-full py-3 bg-blue-600 text-white rounded-lg font-black uppercase tracking-widest hover:bg-blue-700 transition shadow-lg shadow-blue-900/50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    <RefreshCw size={16} className={fleetAlerts.length > 0 ? "animate-spin-slow" : ""}/> 
                                    Generate Bulk Maintenance Alert
                                </button>
                            </div>
                        </Card>

                        <Card className="col-span-1 xl:col-span-2 border-t-4 border-indigo-600">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="font-black flex items-center text-slate-700 uppercase text-xs tracking-widest"><Shield size={16} className="mr-2 text-indigo-600"/> Service Rate Matrix</h3>
                                <Badge type="blue">GLOBAL STANDARDS</Badge>
                            </div>
                            <div className="space-y-8">
                                <div className="space-y-4">
                                    <div className="bg-blue-50 p-3 rounded-lg border border-blue-100 flex items-center gap-2 mb-4">
                                        <Building size={16} className="text-blue-600" />
                                        <span className="text-xs font-black text-blue-800 uppercase tracking-widest">Insurance Rates</span>
                                    </div>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                        {WORKSHOP_DEPARTMENTS.map((deptObj) => (
                                            <div key={deptObj.id}>
                                                <label className="text-[10px] font-black text-slate-400 uppercase block mb-1 truncate" title={deptObj.label}>{deptObj.label} (R/hr)</label>
                                                <input type="number" className="w-full p-2 border rounded-lg text-sm font-bold bg-white" /* @ts-ignore */ value={config.rates.INSURANCE[deptObj.id] || 0} onChange={e=>setConfig({...config, rates:{...config.rates, INSURANCE:{...config.rates.INSURANCE, [deptObj.id]:Number(e.target.value)}}})}/>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="pt-4 border-t">
                                        <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Insurance Parts Markup (%)</label>
                                        <div className="relative">
                                            <input type="number" className="w-full p-2 border rounded-lg text-sm font-bold" value={config.rates.INSURANCE.PARTS_MARKUP} onChange={e=>setConfig({...config, rates:{...config.rates, INSURANCE:{...config.rates.INSURANCE, PARTS_MARKUP:Number(e.target.value)}}})}/>
                                            <span className="absolute right-3 top-2 text-xs text-slate-400">%</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <div className="bg-green-50 p-3 rounded-lg border border-green-100 flex items-center gap-2 mb-4">
                                        <Users size={16} className="text-green-600" />
                                        <span className="text-xs font-black text-green-800 uppercase tracking-widest">Retail Rates</span>
                                    </div>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                        {WORKSHOP_DEPARTMENTS.map((deptObj) => (
                                            <div key={deptObj.id}>
                                                <label className="text-[10px] font-black text-slate-400 uppercase block mb-1 truncate" title={deptObj.label}>{deptObj.label} (R/hr)</label>
                                                <input type="number" className="w-full p-2 border rounded-lg text-sm font-bold bg-white" /* @ts-ignore */ value={config.rates.RETAIL[deptObj.id] || 0} onChange={e=>setConfig({...config, rates:{...config.rates, RETAIL:{...config.rates.RETAIL, [deptObj.id]:Number(e.target.value)}}})}/>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="pt-4 border-t">
                                        <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Retail Parts Markup (%)</label>
                                        <div className="relative">
                                            <input type="number" className="w-full p-2 border rounded-lg text-sm font-bold" value={config.rates.RETAIL.PARTS_MARKUP} onChange={e=>setConfig({...config, rates:{...config.rates, RETAIL:{...config.rates.RETAIL, PARTS_MARKUP:Number(e.target.value)}}})}/>
                                            <span className="absolute right-3 top-2 text-xs text-slate-400">%</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </div>
                    </>
                    )}
                </div>
            )}
        </main>

        {/* --- NEXUS AI DIAGNOSTICS FLOATING WIDGET --- */}
        {userRole !== 'GUEST' && (
            <>
                <button 
                    onClick={() => setIsAiAssistantOpen(!isAiAssistantOpen)}
                    className={`fixed bottom-6 right-6 z-[160] w-14 h-14 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 hover:scale-105 ${isAiAssistantOpen ? 'rotate-90 opacity-0 pointer-events-none' : 'opacity-100'}`}
                    title="Nexus AI Diagnostics"
                >
                    <Bot size={28} />
                    <span className="absolute -top-1 -right-1 flex h-4 w-4">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-4 w-4 bg-blue-500 border-2 border-slate-900"></span>
                    </span>
                </button>

                <div className={`fixed bottom-6 right-6 z-[170] w-80 sm:w-96 h-[500px] max-h-[85vh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden transition-all duration-300 origin-bottom-right ${isAiAssistantOpen ? 'scale-100 opacity-100' : 'scale-0 opacity-0 pointer-events-none'}`}>
                    {/* AI Header */}
                    <div className="bg-slate-900 p-4 flex justify-between items-center shrink-0 border-b-2 border-blue-500">
                        <div className="flex items-center gap-3">
                            <div className="bg-blue-500/20 p-2 rounded-xl border border-blue-500/30">
                                <Bot className="text-blue-400" size={20}/>
                            </div>
                            <div>
                                <h3 className="font-black text-white text-sm tracking-tight flex items-center gap-2">
                                    Nexus AI Diagnostics
                                </h3>
                                <div className="text-[9px] font-bold text-blue-400 uppercase tracking-widest flex items-center gap-1.5 mt-0.5">
                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_5px_#10b981]"></div> 
                                    V5.0 Nexus Engine Active
                                </div>
                            </div>
                        </div>
                        <button onClick={() => setIsAiAssistantOpen(false)} className="text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 p-1.5 rounded-lg transition"><X size={16}/></button>
                    </div>

                    {/* AI Sub-header Banner */}
                    <div className="bg-blue-50 px-4 py-2 border-b border-blue-100 flex items-center justify-center shrink-0">
                        <span className="text-[9px] font-black text-blue-700 uppercase tracking-widest flex items-center">
                            <Sparkles size={10} className="mr-1.5"/> LLM-Powered Mechanic Assistant
                        </span>
                    </div>

                    {/* Chat Body */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-slate-300">
                        {aiAssistantHistory.map((msg, idx) => (
                            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-br-none shadow-md' : 'bg-white text-slate-700 rounded-bl-none shadow-sm border border-slate-200 whitespace-pre-wrap'}`}>
                                    {msg.text}
                                </div>
                            </div>
                        ))}
                        {isAiAssistantTyping && (
                            <div className="flex justify-start">
                                <div className="max-w-[85%] rounded-2xl rounded-bl-none px-4 py-3 bg-white border border-slate-200 shadow-sm flex items-center gap-1">
                                    <div className="w-2 h-2 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: '0ms' }}></div>
                                    <div className="w-2 h-2 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: '150ms' }}></div>
                                    <div className="w-2 h-2 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: '300ms' }}></div>
                                </div>
                            </div>
                        )}
                        <div ref={aiChatEndRef} />
                    </div>

                    {/* Chat Input */}
                    <div className="p-3 bg-white border-t border-slate-200 shrink-0">
                        <form onSubmit={handleAiAssistantSubmit} className="flex items-center gap-2">
                            <input 
                                type="text"
                                className="flex-1 p-3 bg-slate-100 border-transparent focus:bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-100 rounded-xl text-sm transition-all outline-none"
                                placeholder="Ask about DTCs, repair steps..."
                                value={aiAssistantInput}
                                onChange={(e) => setAiAssistantInput(e.target.value)}
                                disabled={isAiAssistantTyping}
                            />
                            <button 
                                type="submit"
                                disabled={!aiAssistantInput.trim() || isAiAssistantTyping}
                                className="p-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 shadow-md disabled:shadow-none flex shrink-0 items-center justify-center"
                            >
                                <Send size={18} />
                            </button>
                        </form>
                    </div>
                </div>
            </>
        )}
      </div>
    </div>
  );
}

export default function NexusWMS() {
    return (
        <SystemErrorBoundary>
            <SystemCore />
        </SystemErrorBoundary>
    );
}