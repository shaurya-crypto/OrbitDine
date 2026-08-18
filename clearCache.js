const mongoose = require("mongoose");

const MONGO_URI = "mongodb+srv://orbitdine:ICheANSTY0i7otHU@orbitdibe.wut7ui4.mongodb.net/orbitdine?retryWrites=true&w=majority";

async function clearCache() {
  await mongoose.connect(MONGO_URI);
  console.log("Connected to MongoDB.");
  
  const collections = [
    "restaurantdashboardcaches",
    "customerdashboardcaches",
    "adminplatformcaches",
    "analyticshealths",
    "recommendationcaches"
  ];

  for (const coll of collections) {
    try {
      await mongoose.connection.collection(coll).deleteMany({});
      console.log(`Cleared ${coll}`);
    } catch (e) {
      console.log(`Error clearing ${coll}:`, e.message);
    }
  }

  console.log("Done.");
  process.exit(0);
}

clearCache();
