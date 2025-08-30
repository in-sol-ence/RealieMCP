import dotenv from "dotenv";
import RealieAPI from "./RealieAPI.js";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from .env file
dotenv.config({ path: path.resolve(__dirname, "../.env") });

// Ensure API key is present
const API_KEY = process.env.REALIE_API_KEY;
if (!API_KEY) {
  console.error("REALIE_API_KEY not found in environment variables. Please set it in your .env file.");
  process.exit(1);
}

const realieClient = new RealieAPI({ apiKey: API_KEY });

async function runTests() {
  try {
    console.log("\n=== Running RealieAPI Tests ===\n");

    // Test 1: searchProperties
    console.log("Test 1: searchProperties({ page: 1, limit: 5 })");
    const searchProps = await realieClient.searchProperties({ page: 1, limit: 5 });
    console.log("Result:", JSON.stringify(searchProps, null, 2));

    // Test 2: lookupByAddress
    console.log("\nTest 2: lookupByAddress({ address: '1605 Uhland Drive', state: 'TX' })");
    const addressLookup = await realieClient.lookupByAddress({ address: "1605 Uhland Drive", state: "TX" });
    console.log("Result:", JSON.stringify(addressLookup, null, 2));

    // Test 3: lookupByParcelId (example parcelId)
    console.log("\nTest 3: lookupByParcelId({ parcelId: '123-456-789' })");
    try {
      const parcelLookup = await realieClient.lookupByParcelId({ parcelId: "123-456-789" });
      console.log("Result:", JSON.stringify(parcelLookup, null, 2));
    } catch (err) {
      console.warn("Parcel lookup failed:", err.message);
    }

    // Test 4: searchByLocation (example coordinates)
    console.log("\nTest 4: searchByLocation({ latitude: 29.4241, longitude: -98.4936, radius: 5 })");
    const locationSearch = await realieClient.searchByLocation({ latitude: 29.4241, longitude: -98.4936, radius: 5 });
    console.log("Result:", JSON.stringify(locationSearch, null, 2));

    console.log("\n=== Tests Completed ===\n");
  } catch (error: any) {
    console.error("Error during tests:", error.message);
  }
}

runTests(); 