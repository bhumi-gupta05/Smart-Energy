import dotenv from 'dotenv';
import { Configuration, OpenAIApi } from 'openai';
import { db } from '../config/firebase.js';
dotenv.config();
console.log("🔑 API KEY:", process.env.OPENAI_API_KEY);

// Initialize OpenAI
let openai = null;
try {
  if (process.env.OPENAI_API_KEY) {
    const configuration = new Configuration({
      apiKey: process.env.OPENAI_API_KEY,
    });
    openai = new OpenAIApi(configuration);
    console.log("✅ OpenAI API initialized successfully");
  } else {
    console.warn("⚠️ OpenAI API key not found - chatbot will use fallback responses");
  }
} catch (error) {
  console.error("❌ Error initializing OpenAI:", error);
}

// Add a check to verify the API key is set
if (!process.env.OPENAI_API_KEY) {
  console.error('Error: OPENAI_API_KEY is not set in environment variables');
  throw new Error('OpenAI API key is not configured');
}

// Energy-related keywords for validation
const ENERGY_KEYWORDS = [
  "energy",
  "power",
  "electricity",
  "consumption",
  "bill",
  "usage",
  "watts",
  "kwh",
  "solar",
  "renewable",
  "saving",
  "efficient",
  "conservation",
  "temperature",
  "hot",
  "cold",
  "heat",
  "cool",
  "ac",
  "air conditioning",
  "thermostat",
  "fan",
  "appliance",
  "light"
];

// Predefined energy-saving tips for fallback
const FALLBACK_TIPS = [
  "Turn off lights and appliances when not in use",
  "Use LED bulbs instead of traditional ones",
  "Set your thermostat a few degrees lower in winter and higher in summer",
  "Seal windows and doors to prevent drafts",
  "Use natural light when possible",
  "Run full loads in washing machines and dishwashers",
  "Unplug chargers and electronics when not in use",
  "Use power strips to easily turn off multiple devices",
  "Regular maintenance of HVAC systems",
  "Install a programmable thermostat"
];

// Topic-specific energy tips
const TOPIC_TIPS = {
  heating: [
    "Set your thermostat to 68°F (20°C) in winter when you're home",
    "Use draft stoppers under doors to prevent heat escape",
    "Open curtains during the day to let in natural heat",
    "Reverse ceiling fans to clockwise in winter to push warm air down",
    "Add insulation to your attic and walls"
  ],
  cooling: [
    "Set your thermostat to 78°F (26°C) in summer when you're home",
    "Use ceiling fans to create a cooling breeze",
    "Close curtains during peak sunlight hours",
    "Use portable fans to create cross-ventilation",
    "Consider installing window films to reduce heat gain"
  ],
  appliances: [
    "Use energy-efficient appliances with ENERGY STAR ratings",
    "Run dishwashers and washing machines only when full",
    "Use cold water for laundry when possible",
    "Clean or replace HVAC filters monthly",
    "Keep your refrigerator coils clean and well-ventilated"
  ],
  lighting: [
    "Replace all bulbs with LED alternatives",
    "Use natural light whenever possible",
    "Install motion sensors for outdoor lights",
    "Use task lighting instead of lighting entire rooms",
    "Clean light fixtures regularly for maximum efficiency"
  ]
};

// Predefined energy-saving tips
const energySavingTips = [
  "💡 Switch to LED bulbs - they use 75% less energy than traditional bulbs",
  "🌡️ Set your thermostat to 68°F (20°C) in winter and 78°F (26°C) in summer",
  "🚰 Fix leaky faucets - one drip per second can waste 1,661 gallons of water per year",
  "🪟 Use weather stripping to seal windows and doors",
  "🧹 Clean or replace air filters monthly",
  "🌞 Use natural light during the day",
  "🔌 Unplug electronics when not in use",
  "👕 Wash clothes in cold water",
  "🍳 Use lids on pots when cooking",
  "🌳 Plant trees for natural shade"
];

// Rename the local function to avoid conflict
const getTopicSpecificTips = (query) => {
  const q = query.toLowerCase();
  if (q.includes('hot') || q.includes('cool') || q.includes('ac') || q.includes('air') || q.includes('temperature')) {
    return q.includes('hot') ? TOPIC_TIPS.cooling : TOPIC_TIPS.heating;
  }
  if (q.includes('light') || q.includes('bright')) {
    return TOPIC_TIPS.lighting;
  }
  if (q.includes('appliance') || q.includes('dishwasher') || q.includes('washer') || q.includes('dryer')) {
    return TOPIC_TIPS.appliances;
  }
  return FALLBACK_TIPS;
};

// Get random tips from any tips array
const getRandomTips = (tipsArray, count = 3) => {
  const shuffled = [...tipsArray].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};

// Get a single random tip from any tips array
const getRandomTip = (tipsArray = energySavingTips) => {
  return tipsArray[Math.floor(Math.random() * tipsArray.length)];
};

// Add new constants for help system
const HELP_REQUEST_LIMIT = 3;
const HELP_REQUEST_TIMEOUT = 60000; // 1 minute
const helpRequestCount = new Map();
const lastHelpRequest = new Map();

// Add key metrics definitions
const KEY_METRICS = {
  'kwh': 'Kilowatt-hour (kWh): Unit of energy equal to 1,000 watts used for one hour',
  'peak': 'Peak Hours: High-demand periods (typically 10am-10pm) with higher electricity rates',
  'carbon': 'Carbon Footprint: Amount of CO2 emissions from your energy consumption'
};

// Add billing guidance
const BILLING_GUIDE = `
Understanding Your Bill:
1. Total Usage (kWh): Your total energy consumption
2. Peak vs Off-Peak: Usage during different rate periods
3. Carbon Impact: Environmental impact of your usage
4. Cost Breakdown: Detailed charges and taxes
`;

// Add threshold-related constants
const MIN_THRESHOLD = 50; // Minimum reasonable threshold in kWh
const MAX_THRESHOLD = 10000; // Maximum reasonable threshold in kWh
const thresholdStore = new Map(); // Temporary storage for thresholds (replace with database in production)
const pendingConfirmations = new Map(); // Store pending threshold confirmations

// Add helper functions for threshold management
const getAverageUsage = (userId) => {
  // TODO: Implement actual usage calculation from database
  return 600; // Mock average monthly usage of 600 kWh
};

const getCurrentThreshold = (userId, type = 'electricity') => {
  const userThresholds = thresholdStore.get(userId) || {};
  return userThresholds[type];
};

const setThreshold = (userId, value, type = 'electricity') => {
  const userThresholds = thresholdStore.get(userId) || {};
  userThresholds[type] = value;
  thresholdStore.set(userId, userThresholds);
};

// Add report-related constants and helpers
const MONTHS_ALLOWED = 6;
const validMonths = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];

const getMonthIndex = (month) => validMonths.findIndex(m => m.toLowerCase() === month.toLowerCase());

const isWithinLastSixMonths = (month) => {
  const currentDate = new Date();
  const currentMonth = currentDate.getMonth();
  const requestedMonthIndex = getMonthIndex(month);

  if (requestedMonthIndex === -1) return false;

  // Calculate months difference
  let diff = currentMonth - requestedMonthIndex;
  if (diff < 0) diff += 12; // Adjust for year wrap

  return diff < MONTHS_ALLOWED;
};

const formatCurrency = (amount) => `$${amount.toFixed(2)}`;

const getMonthlyEnergyData = async (userId, month) => {
  try {
    // TODO: Replace with actual database query
    // Mock data for demonstration
    const mockData = {
      totalUsage: 450,
      peakUsage: 150,
      offPeakUsage: 300,
      cost: 90,
      carbonFootprint: 180,
      previousMonth: {
        totalUsage: 480,
        cost: 96
      },
      breakdown: {
        generation: 45,
        transmission: 20,
        taxes: 25
      }
    };

    return mockData;
  } catch (error) {
    console.error('Error fetching energy data:', error);
    return null;
  }
};

// Add state management for goal setting
const goalSettingState = new Map(); // Store user's goal setting state

// Add goal setting stages
const GOAL_SETTING_STAGES = {
  SELECT_HOME: 'select_home',
  SELECT_UTILITY: 'select_utility',
  SET_VALUE: 'set_value'
};

// Add report stages
const REPORT_STAGES = {
  SELECT_HOME: 'select_home'
};

// Add state management for report generation
const reportState = new Map();

// Update predefinedResponses
const predefinedResponses = {
  '/help': `Available Commands:
------------------
/help → Show all available commands

/setGoal → Set usage goals for electricity and gas

/ask [question] → Ask any question related to their energy consumption

/report → View your current energy consumption and trends

/suggest → Get personalized energy-saving advice


Key Metrics Explained:
--------------------
• Kilowatt-hour (kWh): 
  Unit of energy equal to 1,000 watts used for one hour

• Peak Hours: 
  High-demand periods (typically 10am-10pm) with higher electricity rates

• Carbon Footprint: 
  Amount of CO2 emissions from your energy consumption


Usage Tips:
----------
• Type a command exactly as shown
• One command at a time
• English language only
• Text commands only (no emojis/voice)`,

  '/setGoal': `Please select a home by typing its number:
[Loading your homes...]`,

  'welcome': `👋 Welcome to Smart Energy Assistant!

I'm here to help you manage your energy consumption efficiently.

Type /help to see what I can do for you!

💡 Quick Tip: ${getRandomTip()}`
};

// Add helper functions for exception handling
const isValidHelpCommand = (command) => {
  // Handle typos and variations
  const helpVariations = ['/help', '/hlep', '/Help', '/HELP', '/help!'];
  return helpVariations.some(v => command.toLowerCase().startsWith(v));
};

const checkHelpRateLimit = (userId) => {
  const now = Date.now();
  const count = helpRequestCount.get(userId) || 0;
  const lastRequest = lastHelpRequest.get(userId) || 0;

  // Reset if last request was more than timeout ago
  if (now - lastRequest > HELP_REQUEST_TIMEOUT) {
    helpRequestCount.set(userId, 1);
    lastHelpRequest.set(userId, now);
    return true;
  }

  // Check if exceeded limit
  if (count >= HELP_REQUEST_LIMIT) {
    return false;
  }

  // Increment counter
  helpRequestCount.set(userId, count + 1);
  lastHelpRequest.set(userId, now);
  return true;
};

// Update the OpenAI prompt template
const ENERGY_PROMPT_TEMPLATE = {
  role: "system",
  content: "You are an energy efficiency expert assistant. Provide helpful, accurate, and concise responses focusing on practical advice and scientific facts. Include specific numbers or percentages when relevant to support your answers."
};

// UPDATED: Add goal setting helper functions with improved error handling
const handleGoalSetting = async (userId, command) => {
  try {
    // Validate userId
    if (!userId || userId === 'default') {
      console.error("Invalid userId for goal setting:", userId);
      return "❌ You need to be logged in to set goals. Please sign in and try again.";
    }

    let state = goalSettingState.get(userId) || { stage: GOAL_SETTING_STAGES.SELECT_HOME };

    // Log debugging information
    console.log(`Processing goal setting for user: ${userId}, command: ${command}, stage: ${state.stage}`);

    try {
      // Get user's homes with error handling
      const homesRef = db.collection('users').doc(userId).collection('homes');
      console.log(`Looking for homes at path: users/${userId}/homes`);

      const homesSnapshot = await homesRef.get();

      // Debug log the homes query result
      console.log(`Retrieved ${homesSnapshot.size} homes for user ${userId}`);

      const homes = homesSnapshot.docs.map(doc => ({
        id: doc.id,
        name: doc.data().residence || `Home ${doc.id}`,
      }));

      console.log(`Homes found:`, homes);

      if (homes.length === 0) {
        console.log(`No homes found for user ${userId}`);
        return "❌ No homes found. Please add a home first in the settings.";
      }

      switch (state.stage) {
        case GOAL_SETTING_STAGES.SELECT_HOME:
          // If command is /setGoal (any case), display homes list
          if (command.toLowerCase() === '/setgoal') {
            state.homes = homes;
            goalSettingState.set(userId, state);
            return `Choose the number for which home you want to set goal for:\n${homes.map((home, idx) => `${idx + 1}) ${home.name}`).join('\n')}`;
          }

          // Process home selection
          const homeIndex = parseInt(command) - 1;
          if (isNaN(homeIndex) || homeIndex < 0 || homeIndex >= homes.length) {
            return `❌ Invalid selection. Please choose a number between 1 and ${homes.length}.`;
          }

          state.selectedHome = homes[homeIndex];
          state.stage = GOAL_SETTING_STAGES.SELECT_UTILITY;
          goalSettingState.set(userId, state);
          return `For ${state.selectedHome.name}, would you like to set goal for:\n1) Electricity (kWh/month)\n2) Gas (m³/month)\n\nEnter 1 or 2:`;

        case GOAL_SETTING_STAGES.SELECT_UTILITY:
          if (command !== "1" && command !== "2") {
            return "❌ Invalid selection. Please choose:\n1) Electricity\n2) Gas";
          }

          state.utilityType = command === "1" ? "electricity" : "gas";
          state.stage = GOAL_SETTING_STAGES.SET_VALUE;
          goalSettingState.set(userId, state);
          const range = state.utilityType === "electricity" ? "0-5000 kWh/month" : "0-500 m³/month";
          return `Setting ${state.utilityType} goal for ${state.selectedHome.name}.\nPlease enter a value (${range}):`;

        case GOAL_SETTING_STAGES.SET_VALUE:
          const value = parseInt(command);
          const maxValue = state.utilityType === "electricity" ? 5000 : 500;

          if (isNaN(value) || value < 0 || value > maxValue) {
            return `❌ Invalid value. Please enter a number between 0 and ${maxValue}.`;
          }

          try {
            console.log(`Saving goal: ${state.utilityType}Goal = ${value} for home ${state.selectedHome.id}`);

            // Save goal to Firestore
            const goalsRef = db.collection('users')
              .doc(userId)
              .collection('homes')
              .doc(state.selectedHome.id)
              .collection('goals')
              .doc('energyGoals');

            await goalsRef.set({
              [`${state.utilityType}Goal`]: value,
              updatedAt: new Date()
            }, { merge: true });

            // Clear state
            goalSettingState.delete(userId);

            return `✅ Successfully set ${state.utilityType} goal to ${value} ${state.utilityType === "electricity" ? "kWh" : "m³"}/month for ${state.selectedHome.name}.\n\nType /setGoal to set another goal, or /help to see other commands.`;
          } catch (error) {
            console.error("Error saving goal:", error);
            return "❌ Failed to save goal. Please try again.";
          }
      }
    } catch (error) {
      console.error("Error in homes retrieval:", error);
      return "❌ Failed to retrieve homes. Please try again later.";
    }
  } catch (error) {
    console.error("Error in handleGoalSetting:", error);
    return "❌ An error occurred. Please try again later.";
  }
};

// UPDATED: Add report helper function with improved error handling
const handleReport = async (userId, command) => {
  try {
    // Validate userId
    if (!userId || userId === 'default') {
      console.error("Invalid userId for report:", userId);
      return "❌ You need to be logged in to view reports. Please sign in and try again.";
    }

    let state = reportState.get(userId) || { stage: REPORT_STAGES.SELECT_HOME };

    // Log debugging information
    console.log(`Processing report for user: ${userId}, command: ${command}, stage: ${state.stage}`);

    try {
      // Get user's homes with error handling
      const homesRef = db.collection('users').doc(userId).collection('homes');
      console.log(`Looking for homes at path: users/${userId}/homes`);

      const homesSnapshot = await homesRef.get();

      // Debug log the homes query result
      console.log(`Retrieved ${homesSnapshot.size} homes for user ${userId}`);

      const homes = homesSnapshot.docs.map(doc => ({
        id: doc.id,
        name: doc.data().residence || `Home ${doc.id}`,
      }));

      console.log(`Homes found:`, homes);

      if (homes.length === 0) {
        console.log(`No homes found for user ${userId}`);
        return "❌ No homes found. Please add a home first in the settings.";
      }

      switch (state.stage) {
        case REPORT_STAGES.SELECT_HOME:
          // If command is /report (any case), display homes list
          if (command.toLowerCase() === '/report') {
            state.homes = homes;
            reportState.set(userId, state);
            return `Choose the number for which home you want to view the report:\n${homes.map((home, idx) => `${idx + 1}) ${home.name}`).join('\n')}`;
          }

          // Process home selection
          const homeIndex = parseInt(command) - 1;
          if (isNaN(homeIndex) || homeIndex < 0 || homeIndex >= homes.length) {
            return `❌ Invalid selection. Please choose a number between 1 and ${homes.length}.`;
          }

          const selectedHome = homes[homeIndex];
          console.log(`Selected home for report: ${selectedHome.id} - ${selectedHome.name}`);

          try {
            // Get all energy usage documents for the selected home
            const energyUsagePath = `users/${userId}/homes/${selectedHome.id}/energyUsage`;
            console.log(`Looking for energy usage at path: ${energyUsagePath}`);

            const energyUsageRef = db.collection('users')
              .doc(userId)
              .collection('homes')
              .doc(selectedHome.id)
              .collection('energyUsage');

            const energySnapshot = await energyUsageRef.get();
            console.log(`Retrieved ${energySnapshot.size} energy usage records`);

            if (energySnapshot.empty) {
              reportState.delete(userId);
              return `❌ No energy consumption data found for ${selectedHome.name}. Please add consumption data first.`;
            }

            let totalElectricity = 0;
            let totalGas = 0;
            const monthlyData = [];

            // Process each month's data
            energySnapshot.forEach(doc => {
              const data = doc.data();
              console.log(`Processing energy data for ${doc.id}:`, data);

              const electricity = data.electricity || 0;
              const gas = data.gas || 0;

              totalElectricity += electricity;
              totalGas += gas;

              monthlyData.push({
                month: doc.id,
                electricity,
                gas
              });
            });

            // Sort months chronologically
            const monthOrder = ['January', 'February', 'March', 'April', 'May', 'June',
              'July', 'August', 'September', 'October', 'November', 'December'];
            monthlyData.sort((a, b) => {
              const monthA = a.month.split('_')[1];
              const monthB = b.month.split('_')[1];
              return monthOrder.indexOf(monthA) - monthOrder.indexOf(monthB);
            });

            // Calculate environmental impact
            const GRID_EMISSION_FACTOR = 0.412; // kg CO2 per kWh
            const co2Emissions = totalElectricity * GRID_EMISSION_FACTOR;
            const treesNeeded = Math.ceil(co2Emissions / 21); // Average tree absorbs 21kg CO2 per year

            // Generate monthly breakdown
            const monthlyBreakdown = monthlyData.map(data =>
              `${data.month.split('_')[1]}:
   Electricity: ${data.electricity} kWh
   Gas: ${data.gas} m³`
            ).join('\n\n');

            // Generate report
            const report = `📊 Energy Report for ${selectedHome.name}

Monthly Usage Breakdown:
----------------------
${monthlyBreakdown}

Total Usage Summary:
------------------
Total Electricity: ${totalElectricity} kWh
Total Gas: ${totalGas} m³

Environmental Impact:
------------------
Carbon Footprint: ${co2Emissions.toFixed(2)} kg CO2
Trees needed to offset: ${treesNeeded} trees/year

💡 Tips:
- Monitor your daily usage through the dashboard
- Set goals using /setGoal to track your progress
- Compare your monthly trends in the web interface

Type /setGoal to set new consumption goals, or /help to see other commands.`;

            // Clear state
            reportState.delete(userId);
            return report;

          } catch (error) {
            console.error("Error retrieving energy usage data:", error);
            reportState.delete(userId);
            return "❌ Failed to retrieve energy data. Please try again later.";
          }
      }
    } catch (error) {
      console.error("Error in homes retrieval:", error);
      return "❌ Failed to retrieve homes. Please try again later.";
    }
  } catch (error) {
    console.error("Error in handleReport:", error);
    reportState.delete(userId);
    return "❌ An error occurred while generating the report. Please try again later.";
  }
};

// UPDATED: Add suggest helper function with improved error handling
const handleSuggest = async (userId, command) => {
  try {
    // Validate userId
    if (!userId || userId === 'default') {
      console.error("Invalid userId for suggest:", userId);
      return "❌ You need to be logged in to get personalized suggestions. Please sign in and try again.";
    }

    console.log(`Processing suggestions for user: ${userId}`);

    try {
      // Get user's homes
      const homesRef = db.collection('users').doc(userId).collection('homes');
      console.log(`Looking for homes at path: users/${userId}/homes`);

      const homesSnapshot = await homesRef.get();
      console.log(`Retrieved ${homesSnapshot.size} homes for user ${userId}`);

      const homes = homesSnapshot.docs.map(doc => ({
        id: doc.id,
        name: doc.data().residence || `Home ${doc.id}`,
      }));

      if (homes.length === 0) {
        console.log(`No homes found for user ${userId}`);
        return "❌ No homes found. Please add a home first in the settings.";
      }

      let allHomesData = [];

      // Collect data for each home
      for (const home of homes) {
        console.log(`Processing home: ${home.id} - ${home.name}`);

        // Get energy usage data
        const energyUsagePath = `users/${userId}/homes/${home.id}/energyUsage`;
        console.log(`Looking for energy usage at path: ${energyUsagePath}`);

        const energyUsageRef = db.collection('users')
          .doc(userId)
          .collection('homes')
          .doc(home.id)
          .collection('energyUsage');

        const energySnapshot = await energyUsageRef.get();
        console.log(`Retrieved ${energySnapshot.size} energy usage records for home ${home.id}`);

        // Get goals data
        const goalsPath = `users/${userId}/homes/${home.id}/goals/energyGoals`;
        console.log(`Looking for goals at path: ${goalsPath}`);

        const goalsRef = db.collection('users')
          .doc(userId)
          .collection('homes')
          .doc(home.id)
          .collection('goals')
          .doc('energyGoals');

        const goalsSnapshot = await goalsRef.get();
        const goals = goalsSnapshot.exists ? goalsSnapshot.data() : { electricityGoal: null, gasGoal: null };
        console.log(`Goals for home ${home.id}:`, goals);

        if (!energySnapshot.empty) {
          let totalElectricity = 0;
          let totalGas = 0;
          const monthlyData = [];

          // Process each month's data
          energySnapshot.forEach(doc => {
            const data = doc.data();
            console.log(`Processing energy data for ${doc.id}:`, data);

            const electricity = data.electricity || 0;
            const gas = data.gas || 0;

            totalElectricity += electricity;
            totalGas += gas;

            monthlyData.push({
              month: doc.id.split('_')[1],
              electricity,
              gas
            });
          });

          // Calculate averages
          const numMonths = monthlyData.length;
          const avgElectricity = totalElectricity / numMonths;
          const avgGas = totalGas / numMonths;
          console.log(`Average for home ${home.id}: Electricity=${avgElectricity}, Gas=${avgGas}`);

          allHomesData.push({
            name: home.name,
            monthlyData,
            averages: {
              electricity: avgElectricity,
              gas: avgGas
            },
            goals: {
              electricity: goals.electricityGoal,
              gas: goals.gasGoal
            }
          });
        }
      }

      if (allHomesData.length === 0) {
        return "❌ No consumption data found. Please add consumption data first.";
      }

      // Prepare the context for ChatGPT
      let contextPrompt = `Analyze the following energy consumption data and provide advice in this format:

1. First, summarize the user's current consumption and goals for each home
2. Then, provide detailed, personalized energy-saving recommendations
3. Include specific potential savings estimates where possible

Here is the consumption data:

`;

      allHomesData.forEach(home => {
        contextPrompt += `${home.name}:\n`;
        contextPrompt += `- Average Monthly Electricity: ${home.averages.electricity.toFixed(2)} kWh\n`;
        contextPrompt += `- Average Monthly Gas: ${home.averages.gas.toFixed(2)} m³\n`;

        if (home.goals.electricity || home.goals.gas) {
          contextPrompt += "Goals:\n";
          if (home.goals.electricity) {
            const electricityDiff = ((home.averages.electricity - home.goals.electricity) / home.goals.electricity * 100).toFixed(1);
            contextPrompt += `- Electricity Goal: ${home.goals.electricity} kWh (${electricityDiff}% from goal)\n`;
          }
          if (home.goals.gas) {
            const gasDiff = ((home.averages.gas - home.goals.gas) / home.goals.gas * 100).toFixed(1);
            contextPrompt += `- Gas Goal: ${home.goals.gas} m³ (${gasDiff}% from goal)\n`;
          }
        }
        contextPrompt += "\n";
      });

      console.log("Prepared context for OpenAI:", contextPrompt);

      // Update the system message to be more specific about the response format
      const systemPrompt = {
        role: "system",
        content: `You are an energy efficiency expert assistant. Structure your response in this format:

1. DATA SUMMARY
- List each home's current consumption and goals
- Highlight if they are above or below their goals

2. PERSONALIZED RECOMMENDATIONS
- Provide specific, actionable advice based on their usage patterns
- Focus on areas where they are furthest from their goals
- Include estimated savings in kWh, m³, or percentage terms

Keep the tone professional but friendly, and ensure all recommendations are practical and achievable.`
      };

      // Use ChatGPT to generate personalized advice
      if (openai) {
        try {
          console.log("Sending request to OpenAI...");
          const completion = await openai.createChatCompletion({
            model: "gpt-3.5-turbo",
            messages: [
              systemPrompt,
              {
                role: "user",
                content: contextPrompt
              }
            ],
            max_tokens: 500,
            temperature: 0.7,
          });

          const response = completion.data.choices[0].message.content.trim();
          if (response) {
            return response;
          }
        } catch (error) {
          console.error('OpenAI Error:', error);
          return "❌ Failed to generate personalized advice. Here's a general tip instead:\n\n💡 " + getRandomTip();
        }
      }

      // Fallback to random tip if OpenAI is not available
      return "💡 " + getRandomTip();
    } catch (error) {
      console.error("Error in data retrieval:", error);
      return "❌ Failed to retrieve energy data. Please try again later.";
    }
  } catch (error) {
    console.error('Error in handleSuggest:', error);
    return "❌ An error occurred while generating suggestions. Please try again later.";
  }
};

async function handleCommand(command, userId = 'default', context = {}) {
  try {
    console.log(`Received command "${command}" from userId "${userId}"`);

    // Validate user ID for protected commands
    if ((command.toLowerCase().startsWith('/setgoal') ||
        command.toLowerCase().startsWith('/report') ||
        command.toLowerCase().startsWith('/suggest')) &&
      (userId === 'default' || !userId)) {
      return "❌ You need to be logged in to use this command. Please sign in and try again.";
    }

    // Check if user is in goal setting process
    if (goalSettingState.has(userId) && !command.startsWith('/')) {
      return await handleGoalSetting(userId, command);
    }

    // Check if user is in report process
    if (reportState.has(userId) && !command.startsWith('/')) {
      return await handleReport(userId, command);
    }

    // Handle /setGoal command and its variations
    if (command.toLowerCase().match(/^\/setgoal$/i)) {
      return await handleGoalSetting(userId, '/setGoal');
    }

    // Handle /report command and its variations
    if (command.toLowerCase().match(/^\/report$/i)) {
      return await handleReport(userId, '/report');
    }

    // Handle welcome message
    if (command === 'welcome') {
      return predefinedResponses['welcome'];
    }

    // Handle predefined responses first
    if (predefinedResponses[command]) {
      return predefinedResponses[command];
    }

    // Handle /help command with improved error handling
    if (isValidHelpCommand(command)) {
      if (!checkHelpRateLimit(userId)) {
        return "⚠️ Help command rate limited. Please wait a minute before trying again.";
      }
      return predefinedResponses['/help'];
    }

    // Handle /ask command
    if (command.toLowerCase().startsWith('/ask')) {
      // Extract the question (remove /ask from the command)
      const question = command.substring(4).trim();

      if (!question) {
        return "❓ Please type your question after /ask. For example: /ask how can I save energy?";
      }

      // Check if the question is energy-related
      const isEnergyRelated = ENERGY_KEYWORDS.some(keyword =>
        question.toLowerCase().includes(keyword.toLowerCase())
      );

      if (!isEnergyRelated) {
        return `❌ Please ask an energy-related question. For example:

• "How can I reduce my electricity bill?"
• "What appliances use the most energy?"
• "How does weather affect energy consumption?"
• "What are some energy saving tips for summer?"
• "How can I make my home more energy efficient?"`;
      }

      // For energy-related questions, use OpenAI to generate a response
      if (openai) {
        try {
          console.log("Sending energy question to OpenAI:", question);
          const completion = await openai.createChatCompletion({
            model: "gpt-3.5-turbo",
            messages: [
              ENERGY_PROMPT_TEMPLATE,
              {
                role: "user",
                content: question
              }
            ],
            max_tokens: 150,
            temperature: 0.7,
          });

          const response = completion.data.choices[0].message.content.trim();
          if (response) {
            return response;
          }
        } catch (error) {
          console.error('OpenAI Error:', error);
          // If OpenAI fails, return a random energy saving tip
          return `💡 Energy Saving Tip: ${getRandomTip()}`;
        }
      }
      // If OpenAI is not available, return a random energy saving tip
      return `💡 Energy Saving Tip: ${getRandomTip()}`;
    }

    // Handle /suggest command and its variations
    if (command.toLowerCase().match(/^\/suggest$/i)) {
      return await handleSuggest(userId, command);
    }

    // For any other input, guide users to use /ask
    return "❓ Please use /ask followed by your energy-related question. For example: /ask how can I save energy?";
  } catch (error) {
    console.error('Error in handleCommand:', error);
    return "❌ An error occurred while processing your command. Please try again.";
  }
}

// Export the functions
export default {
  handleCommand,
  getRandomTips,
  getRandomTip,
  getTopicTips: getTopicSpecificTips
};