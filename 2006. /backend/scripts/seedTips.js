const { db } = require('../config/firebase'); 

async function seedTips() {
  await db.collection('tips').add({
    text: "Use fans instead of air conditioning.",
    tags: ['hot', 'general'],
  });

  await db.collection('tips').add({
    text: "Unplug devices when not in use.",
    tags: ['standby', 'general'],
  });

  console.log("Tips seeded");
}

seedTips();
