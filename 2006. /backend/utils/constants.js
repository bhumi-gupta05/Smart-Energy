// Carbon Constants
export const GRID_EMISSION_FACTOR = 0.412; // kg of CO₂ per kWh
export const TREE_CO2_ABSORPTION = 1.75; // kg CO₂ absorbed per tree per month

// API and Bin Configuration
export const API_CONFIG = {
  BIN_ID: '67e574fe8561e97a50f40bac',
  API_KEY: '$2a$10$kHKp03H1O5xv2qw0PUOQqOrEOyxoPpRe47GWaxaH1lIVvGtTFxwXi',
  JSONBIN_URL: 'https://api.jsonbin.io/v3/b/67e574fe8561e97a50f40bac/latest',

  // Electricity API configuration
  ELECTRICITY_BIN_ID: '67e506f98a456b79667d848e',
  ELECTRICITY_API_KEY: '$2a$10$kHKp03H1O5xv2qw0PUOQqOrEOyxoPpRe47GWaxaH1lIVvGtTFxwXi',
  ELECTRICITY_JSONBIN_URL: 'https://api.jsonbin.io/v3/b/67e506f98a456b79667d848e/latest',
};

// Electricity Rates
export const ELECTRICITY_RATES = {
  STANDARD_RATE: 0.25, // SGD per kWh
  GAS_RATE: 0.18 // SGD per m³
};
//
// Flat Types and Energy Consumption Ranges
export const FLAT_TYPES = {
  '1-room / 2-room': { min: 150, max: 200 },
  '3-room': { min: 250, max: 300 },
  '4-room': { min: 350, max: 400 },
  '5-room and Executive': { min: 400, max: 500 },
  'Private Apartments and Condominiums': { min: 500, max: 800 },
  'Landed Properties': { min: 800, max: 1400 },
};

export const FLAT_TYPES_ENERGY = {
  '1-room / 2-room': { min: 30, max: 45 },
  '3-room': { min: 45, max: 65 },
  '4-room': { min: 60, max: 80 },
  '5-room and Executive': { min: 70, max: 90 },
  'Private Apartments and Condominiums': { min: 80, max: 100 },
  'Landed Properties': { min: 120, max: 160 },
};

// National Averages
export const NATIONAL_AVERAGES = {
  '1-room / 2-room': 172,
  '3-room': 277,
  '4-room': 383,
  '5-room and Executive': 448,
  'Landed Properties': 1170,
  'Private Apartments and Condominiums': 568.8,
};

export const NATIONAL_AVERAGES_ENERGY = {
  '1-room / 2-room': 37.8,
  '3-room': 55.9,
  '4-room': 68.7,
  '5-room and Executive': 75.5,
  'Private Apartments and Condominiums': 93.4,
  'Landed Properties': 138.6,
};

// Regions
export const REGIONS = {
  'Central Region': ['Bishan', 'Rochor', 'Tanglin', 'Toa Payoh'],
  'East Region': ['Bedok', 'Pasir Ris', 'Tampines'],
  'North East Region': [
    'Ang Mo Kio', 'Hougang', 'Punggol', 'Sengkang', 'Serangoon',
  ],
  'North Region': ['Sembawang', 'Woodlands', 'Yishun'],
  'West Region': [
    'Bukit Batok', 'Bukit Panjang', 'Choa Chu Kang', 'Clementi', 'Jurong East',
  ],
};
export const GAS_ENERGY_SAVING_TIPS = {
  low: [
    'Your gas consumption is excellent! Continue your sustainable cooking practices.',
    'Consider using energy-efficient cookware and cooking methods.',
    'Explore ways to further optimize your gas usage in the kitchen.',
    'Share your gas-saving techniques with friends and family.'
  ],
  average: [
    'Use lids when cooking to retain heat and reduce gas consumption.',
    'Regularly maintain your gas stove and cooking appliances.',
    'Batch cook or use one-pot meals to minimize gas usage.',
    'Clean burners regularly to ensure optimal gas efficiency.'
  ],
  high: [
    'Review and optimize your cooking and heating practices.',
    'Use pressure cookers to reduce cooking time and gas consumption.',
    'Ensure proper maintenance of gas appliances.',
    'Consider using slow cookers or microwave for some meals.',
    'Check for and fix any gas leaks or inefficient connections.',
    'Use the right size of cookware for your burners to improve efficiency.',
    'Preheat ovens only when necessary and avoid opening oven doors frequently.'
  ]
};

// Energy Saving Tips
export const ENERGY_SAVING_TIPS = {
  high: [
    'Adjust water heater temperature: Lower it to 50°C to reduce gas consumption.',
    'Take shorter showers: Reduce shower time by 2-3 minutes to save significant gas.',
    'Check for gas leaks: Inspect gas connections and appliances for any inefficiencies.',
    'Use lids while cooking: This reduces cooking time and gas usage.',
    'Consider energy-efficient appliances: Replace old gas stoves with newer, more efficient models.',
    'Insulate water pipes: Reduce heat loss and lower gas needed for heating.',
  ],
  moderate: [
    'Use smaller burners for smaller pots to optimize gas usage.',
    'Run full loads in gas-powered appliances like dryers.',
    'Use warm water instead of hot water when possible.',
    'Regularly maintain gas appliances for optimal efficiency.',
  ],
  low: [
    'Great job! Continue your energy-efficient practices.',
    'Consider sharing your energy-saving techniques with neighbors.',
    'Track your monthly consumption to maintain low usage.',
  ],
};

// General Energy Saving Tips
export const GENERAL_ENERGY_SAVING_TIPS = [
  'Switch to energy-efficient appliances like LED lighting and low-energy air conditioners.',
  'Turn off devices when not in use to reduce standby power consumption.',
  'Use smart power strips to easily manage and reduce energy usage.',
  'Consider installing solar panels to reduce reliance on non-renewable energy.',
];

export const CARBON_SAVING_TIPS = {
  high: [
    'Switch to energy-efficient appliances like LED lighting and low-energy air conditioners.',
    'Turn off devices when not in use to reduce standby power consumption.',
    'Consider installing solar panels to reduce reliance on non-renewable energy.',
    'Use smart power strips to easily manage and reduce energy usage.',
    'Replace old refrigerators with energy-efficient models (can save up to 40% energy).',
    'Install motion sensor lights in less frequently used areas.'
  ],
  moderate: [
    'Unplug electronics when not in use to eliminate "phantom" energy use.',
    'Keep your air conditioning at 25°C, which is both comfortable and energy-efficient.',
    'Use ceiling fans instead of air conditioning when possible.',
    'Clean or replace air conditioner filters regularly for better efficiency.'
  ],
  low: [
    'Great job! Continue your energy-efficient practices.',
    'Consider sharing your energy-saving techniques with neighbors.',
    'Track your monthly consumption to maintain low usage.',
    'Look into carbon offset programs to become carbon negative.'
  ]
};

// List of potential impacts of high carbon footprint
export const CARBON_IMPACTS = [
  'Increased contribution to global greenhouse gas emissions',
  'Higher electricity bills due to inefficient energy usage',
  'Greater strain on local power grid systems during peak hours',
  'Missed opportunity for cost savings through energy efficiency',
  'Larger environmental impact from energy production'
];