import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export interface Road {
  id: string;
  name: string;
  talukaName: string;
  districtName: string;
  length: number;
  contractorName: string;
  contractorCompany: string;
  contractorPhone: string;
  warrantyStart: string;
  warrantyEnd: string;
  buildYear: number;
  latitude: number;
  longitude: number;
  pmgsyCode: string;
}

export interface DamageReport {
  id: string;
  roadId: string;
  roadName: string;
  type: "crack" | "pothole" | "waterlogging" | "drain" | "other";
  description: string;
  photoUri: string | null;
  latitude: number | null;
  longitude: number | null;
  timestamp: string;
  status: "pending" | "reviewed" | "resolved";
}

export interface RoadWithHealth extends Road {
  healthScore: number;
  recentReports: DamageReport[];
  healthLabel: "Healthy" | "Fair" | "Poor" | "Critical";
}

const SEED_ROADS: Road[] = [
  {
    id: "road_001",
    name: "Madikeri – Bhagamandala Road",
    talukaName: "Madikeri",
    districtName: "Kodagu",
    length: 12.4,
    contractorName: "K. Suresh Kumar",
    contractorCompany: "M/s Suresh Infrastructure Pvt Ltd",
    contractorPhone: "+91 98441 23456",
    warrantyStart: "2023-06-15",
    warrantyEnd: "2028-06-14",
    buildYear: 2023,
    latitude: 12.4244,
    longitude: 75.7382,
    pmgsyCode: "KA-KDG-001-2023",
  },
  {
    id: "road_002",
    name: "Kushalnagar – Somwarpet Village Road",
    talukaName: "Somwarpet",
    districtName: "Kodagu",
    length: 8.3,
    contractorName: "R. Manjunath",
    contractorCompany: "M/s Kaveri Constructions",
    contractorPhone: "+91 97312 88901",
    warrantyStart: "2022-03-10",
    warrantyEnd: "2027-03-09",
    buildYear: 2022,
    latitude: 12.4651,
    longitude: 75.9571,
    pmgsyCode: "KA-KDG-002-2022",
  },
  {
    id: "road_003",
    name: "Gonikoppal – Ponnampet Link Road",
    talukaName: "Virajpet",
    districtName: "Kodagu",
    length: 6.7,
    contractorName: "M. Prakash Gowda",
    contractorCompany: "M/s Western Ghats Builders",
    contractorPhone: "+91 96323 45678",
    warrantyStart: "2021-11-01",
    warrantyEnd: "2026-10-31",
    buildYear: 2021,
    latitude: 12.2461,
    longitude: 75.9386,
    pmgsyCode: "KA-KDG-003-2021",
  },
  {
    id: "road_004",
    name: "Hassan – Belur Gram Panchayat Road",
    talukaName: "Hassan",
    districtName: "Hassan",
    length: 9.1,
    contractorName: "S. Nagendra Prasad",
    contractorCompany: "M/s Hassan Road Works",
    contractorPhone: "+91 94480 11223",
    warrantyStart: "2023-01-20",
    warrantyEnd: "2028-01-19",
    buildYear: 2023,
    latitude: 13.0068,
    longitude: 76.1004,
    pmgsyCode: "KA-HSN-001-2023",
  },
  {
    id: "road_005",
    name: "Arasikere – Channarayapatna Road",
    talukaName: "Arasikere",
    districtName: "Hassan",
    length: 15.2,
    contractorName: "B. Ravindra Reddy",
    contractorCompany: "M/s Deccan Infrastructure Ltd",
    contractorPhone: "+91 98453 67890",
    warrantyStart: "2020-08-15",
    warrantyEnd: "2025-08-14",
    buildYear: 2020,
    latitude: 13.3151,
    longitude: 76.2573,
    pmgsyCode: "KA-HSN-002-2020",
  },
  {
    id: "road_006",
    name: "Sakleshpur – Alur Habitation Road",
    talukaName: "Sakleshpur",
    districtName: "Hassan",
    length: 4.8,
    contractorName: "P. Girish Hegde",
    contractorCompany: "M/s Malnad Constructions",
    contractorPhone: "+91 93433 22110",
    warrantyStart: "2024-02-01",
    warrantyEnd: "2029-01-31",
    buildYear: 2024,
    latitude: 12.9414,
    longitude: 75.7869,
    pmgsyCode: "KA-HSN-003-2024",
  },
  {
    id: "road_007",
    name: "Mysuru – T. Narasipura Rural Road",
    talukaName: "T. Narasipura",
    districtName: "Mysuru",
    length: 11.6,
    contractorName: "V. Srinivasa Murthy",
    contractorCompany: "M/s Chamundi Road Builders",
    contractorPhone: "+91 99453 78901",
    warrantyStart: "2022-07-04",
    warrantyEnd: "2027-07-03",
    buildYear: 2022,
    latitude: 12.2151,
    longitude: 76.9013,
    pmgsyCode: "KA-MYS-001-2022",
  },
  {
    id: "road_008",
    name: "Hunsur – Piriyapatna Link Road",
    talukaName: "Hunsur",
    districtName: "Mysuru",
    length: 7.4,
    contractorName: "A. Krishnappa",
    contractorCompany: "M/s Nagarhole Infratech",
    contractorPhone: "+91 95351 44556",
    warrantyStart: "2023-09-12",
    warrantyEnd: "2028-09-11",
    buildYear: 2023,
    latitude: 12.3014,
    longitude: 76.2932,
    pmgsyCode: "KA-MYS-002-2023",
  },
  {
    id: "road_009",
    name: "Kollegal – Hanur Village Road",
    talukaName: "Kollegal",
    districtName: "Chamarajanagar",
    length: 18.5,
    contractorName: "D. Basavaraju",
    contractorCompany: "M/s Southern Builders Corp",
    contractorPhone: "+91 98801 33445",
    warrantyStart: "2021-04-20",
    warrantyEnd: "2026-04-19",
    buildYear: 2021,
    latitude: 12.1551,
    longitude: 77.1128,
    pmgsyCode: "KA-CMJ-001-2021",
  },
  {
    id: "road_010",
    name: "Chikkamagaluru – Mudigere Feeder Road",
    talukaName: "Mudigere",
    districtName: "Chikkamagaluru",
    length: 5.9,
    contractorName: "H. Mohan Gowda",
    contractorCompany: "M/s CoffeeLand Road Works",
    contractorPhone: "+91 96201 55667",
    warrantyStart: "2024-01-05",
    warrantyEnd: "2029-01-04",
    buildYear: 2024,
    latitude: 13.1343,
    longitude: 75.6382,
    pmgsyCode: "KA-CKM-001-2024",
  },
  {
    id: "road_011",
    name: "Tiptur – Tumkur Gram Road",
    talukaName: "Tiptur",
    districtName: "Tumkur",
    length: 13.7,
    contractorName: "N. Jayarama",
    contractorCompany: "M/s Siddaganga Constructions",
    contractorPhone: "+91 97407 99001",
    warrantyStart: "2022-11-28",
    warrantyEnd: "2027-11-27",
    buildYear: 2022,
    latitude: 13.2627,
    longitude: 76.4768,
    pmgsyCode: "KA-TMK-001-2022",
  },
  {
    id: "road_012",
    name: "Shimoga – Sagar Rural Connector",
    talukaName: "Sagar",
    districtName: "Shivamogga",
    length: 10.3,
    contractorName: "L. Venkatesh Rao",
    contractorCompany: "M/s Tungabhadra Infratech",
    contractorPhone: "+91 94822 77889",
    warrantyStart: "2023-05-15",
    warrantyEnd: "2028-05-14",
    buildYear: 2023,
    latitude: 14.1663,
    longitude: 75.0356,
    pmgsyCode: "KA-SMG-001-2023",
  },
];

function generateId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

function daysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

const SEED_REPORTS: DamageReport[] = [
  {
    id: "rep_001",
    roadId: "road_003",
    roadName: "Gonikoppal – Ponnampet Link Road",
    type: "waterlogging",
    description: "Water pools on road after rain, causing slippery conditions",
    photoUri: null,
    latitude: 12.2461,
    longitude: 75.9386,
    timestamp: daysAgo(2),
    status: "pending",
  },
  {
    id: "rep_002",
    roadId: "road_003",
    roadName: "Gonikoppal – Ponnampet Link Road",
    type: "pothole",
    description: "Large pothole near 3km mark, at least 30cm diameter",
    photoUri: null,
    latitude: 12.248,
    longitude: 75.941,
    timestamp: daysAgo(5),
    status: "pending",
  },
  {
    id: "rep_003",
    roadId: "road_003",
    roadName: "Gonikoppal – Ponnampet Link Road",
    type: "crack",
    description: "Longitudinal cracks visible across 200m stretch",
    photoUri: null,
    latitude: 12.249,
    longitude: 75.942,
    timestamp: daysAgo(8),
    status: "reviewed",
  },
  {
    id: "rep_004",
    roadId: "road_005",
    roadName: "Arasikere – Channarayapatna Road",
    type: "pothole",
    description: "Multiple potholes in row, trucks causing further damage",
    photoUri: null,
    latitude: 13.315,
    longitude: 76.258,
    timestamp: daysAgo(3),
    status: "pending",
  },
  {
    id: "rep_005",
    roadId: "road_005",
    roadName: "Arasikere – Channarayapatna Road",
    type: "drain",
    description: "Roadside drain completely blocked by silt and debris",
    photoUri: null,
    latitude: 13.316,
    longitude: 76.26,
    timestamp: daysAgo(10),
    status: "pending",
  },
  {
    id: "rep_006",
    roadId: "road_009",
    roadName: "Kollegal – Hanur Village Road",
    type: "crack",
    description: "Shoulder erosion and surface cracking across 500m",
    photoUri: null,
    latitude: 12.156,
    longitude: 77.113,
    timestamp: daysAgo(1),
    status: "pending",
  },
  {
    id: "rep_007",
    roadId: "road_009",
    roadName: "Kollegal – Hanur Village Road",
    type: "waterlogging",
    description: "Standing water causes road to be impassable for 2-wheelers",
    photoUri: null,
    latitude: 12.157,
    longitude: 77.115,
    timestamp: daysAgo(4),
    status: "pending",
  },
  {
    id: "rep_008",
    roadId: "road_009",
    roadName: "Kollegal – Hanur Village Road",
    type: "pothole",
    description: "Deep pothole near school zone",
    photoUri: null,
    latitude: 12.158,
    longitude: 77.116,
    timestamp: daysAgo(7),
    status: "reviewed",
  },
  {
    id: "rep_009",
    roadId: "road_002",
    roadName: "Kushalnagar – Somwarpet Village Road",
    type: "crack",
    description: "Edge cracking, road shoulder is widening",
    photoUri: null,
    latitude: 12.466,
    longitude: 75.958,
    timestamp: daysAgo(15),
    status: "resolved",
  },
  {
    id: "rep_010",
    roadId: "road_007",
    roadName: "Mysuru – T. Narasipura Rural Road",
    type: "drain",
    description: "Culvert opening blocked, causing water to overflow on road",
    photoUri: null,
    latitude: 12.216,
    longitude: 76.902,
    timestamp: daysAgo(6),
    status: "pending",
  },
];

export function getHealthLabel(
  score: number
): "Healthy" | "Fair" | "Poor" | "Critical" {
  if (score >= 75) return "Healthy";
  if (score >= 50) return "Fair";
  if (score >= 25) return "Poor";
  return "Critical";
}

export function calculateHealthScore(
  road: Road,
  reports: DamageReport[]
): number {
  const now = Date.now();
  const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;
  const recentReports = reports.filter(
    (r) =>
      r.roadId === road.id && new Date(r.timestamp).getTime() > thirtyDaysAgo
  );
  const reportsPerKm = recentReports.length / road.length;
  return Math.max(0, Math.round(100 - reportsPerKm * 15));
}

interface AppContextType {
  roads: RoadWithHealth[];
  reports: DamageReport[];
  addReport: (
    report: Omit<DamageReport, "id" | "timestamp" | "status">
  ) => Promise<void>;
  getRoadById: (id: string) => RoadWithHealth | undefined;
  getReportsForRoad: (roadId: string) => DamageReport[];
  isLoading: boolean;
}

const AppContext = createContext<AppContextType | null>(null);

const STORAGE_KEY_REPORTS = "@namma_raste_reports";

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [reports, setReports] = useState<DamageReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY_REPORTS);
        if (stored) {
          const parsed = JSON.parse(stored) as DamageReport[];
          setReports([...SEED_REPORTS, ...parsed]);
        } else {
          setReports(SEED_REPORTS);
        }
      } catch {
        setReports(SEED_REPORTS);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const roads: RoadWithHealth[] = SEED_ROADS.map((road) => {
    const now = Date.now();
    const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;
    const recentReports = reports.filter(
      (r) =>
        r.roadId === road.id && new Date(r.timestamp).getTime() > thirtyDaysAgo
    );
    const score = calculateHealthScore(road, reports);
    return {
      ...road,
      healthScore: score,
      recentReports,
      healthLabel: getHealthLabel(score),
    };
  });

  const addReport = useCallback(
    async (report: Omit<DamageReport, "id" | "timestamp" | "status">) => {
      const newReport: DamageReport = {
        ...report,
        id: generateId(),
        timestamp: new Date().toISOString(),
        status: "pending",
      };
      setReports((prev) => {
        const userReports = prev.filter(
          (r) => !SEED_REPORTS.find((s) => s.id === r.id)
        );
        const updated = [...userReports, newReport];
        AsyncStorage.setItem(STORAGE_KEY_REPORTS, JSON.stringify(updated));
        return [...SEED_REPORTS, ...updated];
      });
    },
    []
  );

  const getRoadById = useCallback(
    (id: string) => roads.find((r) => r.id === id),
    [roads]
  );

  const getReportsForRoad = useCallback(
    (roadId: string) => reports.filter((r) => r.roadId === roadId),
    [reports]
  );

  return (
    <AppContext.Provider
      value={{
        roads,
        reports,
        addReport,
        getRoadById,
        getReportsForRoad,
        isLoading,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
