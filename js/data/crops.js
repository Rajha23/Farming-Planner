// ============================================================
// Farming Planner — Crop Database
// Real Indian crop data for algorithmic optimization
// ============================================================

const SEASONS = {
  KHARIF: 'Kharif',    // June–October (Monsoon)
  RABI: 'Rabi',        // November–March (Winter)
  ZAID: 'Zaid',        // March–June (Summer)
};

const SOIL_TYPES = {
  ALLUVIAL: 'Alluvial',
  BLACK: 'Black Cotton',
  RED: 'Red',
  LATERITE: 'Laterite',
  SANDY: 'Sandy',
  CLAY: 'Clay',
};

// Each crop entry:
// - name: Common name
// - emoji: Visual icon
// - season: Primary growing season
// - growingDays: Days from sowing to harvest
// - waterPerDay: Water requirement (liters per acre per day)
// - costPerAcre: Total cultivation cost (₹)
// - yieldPerAcre: Expected yield (kg per acre)
// - pricePerKg: Market price (₹ per kg)
// - profitPerAcre: Calculated net profit
// - soilTypes: Compatible soil types
// - successors: Crops that can follow in rotation (for soil health)
// - color: UI color for charts

const CROPS_DATABASE = [
  {
    id: 1,
    name: 'Rice (Paddy)',
    emoji: '🌾',
    season: SEASONS.KHARIF,
    growingDays: 120,
    waterPerDay: 8000,
    costPerAcre: 25000,
    yieldPerAcre: 2500,
    pricePerKg: 22,
    soilTypes: [SOIL_TYPES.ALLUVIAL, SOIL_TYPES.CLAY],
    successors: [3, 5, 7, 10],
    color: '#4CAF50',
  },
  {
    id: 2,
    name: 'Wheat',
    emoji: '🌿',
    season: SEASONS.RABI,
    growingDays: 135,
    waterPerDay: 4000,
    costPerAcre: 18000,
    yieldPerAcre: 2000,
    pricePerKg: 25,
    soilTypes: [SOIL_TYPES.ALLUVIAL, SOIL_TYPES.BLACK],
    successors: [1, 4, 6, 8],
    color: '#FFC107',
  },
  {
    id: 3,
    name: 'Mustard',
    emoji: '🌻',
    season: SEASONS.RABI,
    growingDays: 110,
    waterPerDay: 2500,
    costPerAcre: 12000,
    yieldPerAcre: 600,
    pricePerKg: 55,
    soilTypes: [SOIL_TYPES.ALLUVIAL, SOIL_TYPES.SANDY],
    successors: [1, 4, 6],
    color: '#FF9800',
  },
  {
    id: 4,
    name: 'Maize (Corn)',
    emoji: '🌽',
    season: SEASONS.KHARIF,
    growingDays: 95,
    waterPerDay: 5000,
    costPerAcre: 15000,
    yieldPerAcre: 2800,
    pricePerKg: 20,
    soilTypes: [SOIL_TYPES.ALLUVIAL, SOIL_TYPES.RED, SOIL_TYPES.BLACK],
    successors: [2, 3, 5, 7],
    color: '#FFEB3B',
  },
  {
    id: 5,
    name: 'Chickpea (Chana)',
    emoji: '🫘',
    season: SEASONS.RABI,
    growingDays: 100,
    waterPerDay: 2000,
    costPerAcre: 14000,
    yieldPerAcre: 800,
    pricePerKg: 60,
    soilTypes: [SOIL_TYPES.BLACK, SOIL_TYPES.ALLUVIAL],
    successors: [1, 4, 6, 8],
    color: '#795548',
  },
  {
    id: 6,
    name: 'Cotton',
    emoji: '☁️',
    season: SEASONS.KHARIF,
    growingDays: 160,
    waterPerDay: 6000,
    costPerAcre: 30000,
    yieldPerAcre: 500,
    pricePerKg: 70,
    soilTypes: [SOIL_TYPES.BLACK, SOIL_TYPES.ALLUVIAL],
    successors: [2, 5, 7, 10],
    color: '#E0E0E0',
  },
  {
    id: 7,
    name: 'Groundnut',
    emoji: '🥜',
    season: SEASONS.KHARIF,
    growingDays: 105,
    waterPerDay: 4500,
    costPerAcre: 20000,
    yieldPerAcre: 1200,
    pricePerKg: 55,
    soilTypes: [SOIL_TYPES.SANDY, SOIL_TYPES.RED],
    successors: [2, 3, 5, 9],
    color: '#D4A574',
  },
  {
    id: 8,
    name: 'Sugarcane',
    emoji: '🎋',
    season: SEASONS.KHARIF,
    growingDays: 330,
    waterPerDay: 10000,
    costPerAcre: 45000,
    yieldPerAcre: 30000,
    pricePerKg: 3.5,
    soilTypes: [SOIL_TYPES.ALLUVIAL, SOIL_TYPES.BLACK],
    successors: [2, 3, 5],
    color: '#66BB6A',
  },
  {
    id: 9,
    name: 'Tomato',
    emoji: '🍅',
    season: SEASONS.RABI,
    growingDays: 75,
    waterPerDay: 5500,
    costPerAcre: 35000,
    yieldPerAcre: 8000,
    pricePerKg: 15,
    soilTypes: [SOIL_TYPES.ALLUVIAL, SOIL_TYPES.RED, SOIL_TYPES.SANDY],
    successors: [1, 4, 7, 11],
    color: '#F44336',
  },
  {
    id: 10,
    name: 'Potato',
    emoji: '🥔',
    season: SEASONS.RABI,
    growingDays: 90,
    waterPerDay: 4000,
    costPerAcre: 40000,
    yieldPerAcre: 10000,
    pricePerKg: 12,
    soilTypes: [SOIL_TYPES.ALLUVIAL, SOIL_TYPES.SANDY],
    successors: [1, 4, 6, 8],
    color: '#A1887F',
  },
  {
    id: 11,
    name: 'Onion',
    emoji: '🧅',
    season: SEASONS.RABI,
    growingDays: 95,
    waterPerDay: 3500,
    costPerAcre: 30000,
    yieldPerAcre: 7000,
    pricePerKg: 18,
    soilTypes: [SOIL_TYPES.ALLUVIAL, SOIL_TYPES.RED],
    successors: [1, 4, 6, 7],
    color: '#CE93D8',
  },
  {
    id: 12,
    name: 'Soybean',
    emoji: '🌱',
    season: SEASONS.KHARIF,
    growingDays: 100,
    waterPerDay: 4500,
    costPerAcre: 16000,
    yieldPerAcre: 1000,
    pricePerKg: 45,
    soilTypes: [SOIL_TYPES.BLACK, SOIL_TYPES.ALLUVIAL],
    successors: [2, 3, 9, 10],
    color: '#8BC34A',
  },
  {
    id: 13,
    name: 'Sunflower',
    emoji: '🌻',
    season: SEASONS.KHARIF,
    growingDays: 90,
    waterPerDay: 3500,
    costPerAcre: 14000,
    yieldPerAcre: 700,
    pricePerKg: 50,
    soilTypes: [SOIL_TYPES.BLACK, SOIL_TYPES.RED, SOIL_TYPES.ALLUVIAL],
    successors: [2, 5, 7, 10],
    color: '#FFD54F',
  },
  {
    id: 14,
    name: 'Green Gram (Moong)',
    emoji: '🌿',
    season: SEASONS.ZAID,
    growingDays: 65,
    waterPerDay: 3000,
    costPerAcre: 10000,
    yieldPerAcre: 500,
    pricePerKg: 75,
    soilTypes: [SOIL_TYPES.ALLUVIAL, SOIL_TYPES.SANDY, SOIL_TYPES.RED],
    successors: [1, 4, 6, 8],
    color: '#81C784',
  },
  {
    id: 15,
    name: 'Watermelon',
    emoji: '🍉',
    season: SEASONS.ZAID,
    growingDays: 80,
    waterPerDay: 6000,
    costPerAcre: 25000,
    yieldPerAcre: 12000,
    pricePerKg: 8,
    soilTypes: [SOIL_TYPES.SANDY, SOIL_TYPES.ALLUVIAL],
    successors: [1, 2, 5, 7],
    color: '#EF5350',
  },
  {
    id: 16,
    name: 'Cucumber',
    emoji: '🥒',
    season: SEASONS.ZAID,
    growingDays: 55,
    waterPerDay: 5000,
    costPerAcre: 20000,
    yieldPerAcre: 6000,
    pricePerKg: 15,
    soilTypes: [SOIL_TYPES.ALLUVIAL, SOIL_TYPES.SANDY],
    successors: [1, 4, 5, 12],
    color: '#66BB6A',
  },
  {
    id: 17,
    name: 'Millet (Bajra)',
    emoji: '🌾',
    season: SEASONS.KHARIF,
    growingDays: 80,
    waterPerDay: 2500,
    costPerAcre: 8000,
    yieldPerAcre: 1200,
    pricePerKg: 25,
    soilTypes: [SOIL_TYPES.SANDY, SOIL_TYPES.RED, SOIL_TYPES.LATERITE],
    successors: [2, 3, 5, 9],
    color: '#BCAAA4',
  },
  {
    id: 18,
    name: 'Turmeric',
    emoji: '🟡',
    season: SEASONS.KHARIF,
    growingDays: 240,
    waterPerDay: 5000,
    costPerAcre: 50000,
    yieldPerAcre: 2500,
    pricePerKg: 80,
    soilTypes: [SOIL_TYPES.ALLUVIAL, SOIL_TYPES.RED, SOIL_TYPES.CLAY],
    successors: [2, 3, 14, 16],
    color: '#FFA000',
  },
  {
    id: 19,
    name: 'Chili Pepper',
    emoji: '🌶️',
    season: SEASONS.KHARIF,
    growingDays: 120,
    waterPerDay: 4000,
    costPerAcre: 28000,
    yieldPerAcre: 1500,
    pricePerKg: 60,
    soilTypes: [SOIL_TYPES.BLACK, SOIL_TYPES.RED, SOIL_TYPES.ALLUVIAL],
    successors: [2, 5, 10, 11],
    color: '#D32F2F',
  },
  {
    id: 20,
    name: 'Pumpkin',
    emoji: '🎃',
    season: SEASONS.ZAID,
    growingDays: 100,
    waterPerDay: 4500,
    costPerAcre: 15000,
    yieldPerAcre: 8000,
    pricePerKg: 10,
    soilTypes: [SOIL_TYPES.ALLUVIAL, SOIL_TYPES.SANDY],
    successors: [1, 2, 5, 12],
    color: '#E65100',
  },
  {
    id: 21,
    name: 'Barley',
    emoji: '🌾',
    season: SEASONS.RABI,
    growingDays: 120,
    waterPerDay: 3000,
    costPerAcre: 12000,
    yieldPerAcre: 1500,
    pricePerKg: 22,
    soilTypes: [SOIL_TYPES.ALLUVIAL, SOIL_TYPES.SANDY],
    successors: [1, 4, 6, 14],
    color: '#D7CCC8',
  },
  {
    id: 22,
    name: 'Lentil (Masoor)',
    emoji: '🫘',
    season: SEASONS.RABI,
    growingDays: 110,
    waterPerDay: 2000,
    costPerAcre: 11000,
    yieldPerAcre: 600,
    pricePerKg: 65,
    soilTypes: [SOIL_TYPES.ALLUVIAL, SOIL_TYPES.BLACK],
    successors: [1, 4, 6, 8],
    color: '#FF7043',
  },
  {
    id: 23,
    name: 'Bitter Gourd',
    emoji: '🥒',
    season: SEASONS.ZAID,
    growingDays: 60,
    waterPerDay: 4000,
    costPerAcre: 22000,
    yieldPerAcre: 5000,
    pricePerKg: 25,
    soilTypes: [SOIL_TYPES.ALLUVIAL, SOIL_TYPES.SANDY, SOIL_TYPES.RED],
    successors: [1, 2, 5, 12],
    color: '#388E3C',
  },
  {
    id: 24,
    name: 'Sesame (Til)',
    emoji: '🌾',
    season: SEASONS.KHARIF,
    growingDays: 85,
    waterPerDay: 2500,
    costPerAcre: 10000,
    yieldPerAcre: 400,
    pricePerKg: 120,
    soilTypes: [SOIL_TYPES.SANDY, SOIL_TYPES.RED, SOIL_TYPES.ALLUVIAL],
    successors: [2, 5, 9, 10],
    color: '#FFE0B2',
  },
];

// Calculate profitPerAcre for each crop
CROPS_DATABASE.forEach(crop => {
  crop.profitPerAcre = (crop.yieldPerAcre * crop.pricePerKg) - crop.costPerAcre;
  crop.profitRatio = crop.profitPerAcre / crop.costPerAcre;
  crop.totalWater = crop.waterPerDay * crop.growingDays;
});

// Helper functions
function getCropById(id) {
  return CROPS_DATABASE.find(c => c.id === id);
}

function getCropsBySeason(season) {
  return CROPS_DATABASE.filter(c => c.season === season);
}

function getCropsBySoil(soilType) {
  return CROPS_DATABASE.filter(c => c.soilTypes.includes(soilType));
}

function getFilteredCrops(season, soilType) {
  return CROPS_DATABASE.filter(c => {
    const seasonMatch = !season || c.season === season;
    const soilMatch = !soilType || c.soilTypes.includes(soilType);
    return seasonMatch && soilMatch;
  });
}

function formatCurrency(amount) {
  return '₹' + amount.toLocaleString('en-IN');
}

function formatWeight(kg) {
  if (kg >= 1000) return (kg / 1000).toFixed(1) + ' tons';
  return kg + ' kg';
}
