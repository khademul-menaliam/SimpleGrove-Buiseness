export interface DistrictLocations {
  district: string;
  thanas: string[];
}

export const BD_DISTRICTS: DistrictLocations[] = [
  {
    district: "Dhaka",
    thanas: [
      "Dhanmondi",
      "Mohammadpur",
      "Mirpur",
      "Gulshan",
      "Banani",
      "Uttara",
      "Badda",
      "Motijheel",
      "Rampura",
      "Bashundhara R/A",
      "Tejgaon",
      "Farmgate",
      "Shahbagh",
      "Jatrabari",
      "Khilgaon",
      "Moghbazar",
      "Old Dhaka / Lalbagh",
      "Savar",
      "Keraniganj",
      "Other Dhaka Area",
    ],
  },
  {
    district: "Gazipur",
    thanas: ["Gazipur Sadar", "Tongi", "Kaliakair", "Kaliganj", "Kapasia", "Sreepur"],
  },
  {
    district: "Narayanganj",
    thanas: ["Narayanganj Sadar", "Fatullah", "Siddhirganj", "Bandar", "Rupganj", "Sonargaon"],
  },
  {
    district: "Chattogram",
    thanas: ["Kotwali", "Panchlaish", "Halishahar", "Agrabad / Double Mooring", "Nasirabad", "Patenga", "Pahartali", "Hathazari", "Other Chattogram Area"],
  },
  {
    district: "Sylhet",
    thanas: ["Sylhet Sadar", "Zindabazar", "Amberkhana", "South Surma", "Beanibazar", "Moulvibazar", "Other Sylhet Area"],
  },
  {
    district: "Rajshahi",
    thanas: ["Boalia", "Motihar", "Rajpara", "Shah Makhdum", "Paba", "Other Rajshahi Area"],
  },
  {
    district: "Khulna",
    thanas: ["Khulna Sadar", "Sonadanga", "Khalishpur", "Daulatpur", "Khan Jahan Ali", "Other Khulna Area"],
  },
  {
    district: "Cumilla",
    thanas: ["Cumilla Sadar", "Kotbari", "Daudkandi", "Chandina", "Laksam", "Other Cumilla Area"],
  },
  {
    district: "Rangpur",
    thanas: ["Rangpur Sadar", "Kotwali", "Mithapukur", "Pirganj", "Other Rangpur Area"],
  },
  {
    district: "Mymensingh",
    thanas: ["Mymensingh Sadar", "Muktagachha", "Trishal", "Bhaluka", "Other Mymensingh Area"],
  },
  {
    district: "Barishal",
    thanas: ["Barishal Sadar", "Kotwali", "Airport", "Bakerganj", "Other Barishal Area"],
  },
  {
    district: "Bogura",
    thanas: ["Bogura Sadar", "Sherpur", "Shibganj", "Other Bogura Area"],
  },
  {
    district: "Other District",
    thanas: ["District Sadar", "Upazila / Pourashava"],
  },
];

