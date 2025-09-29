// test-google-maps-key.js
import fetch from "node-fetch";
import dotenv from "dotenv";

dotenv.config();

const API_KEY = process.env.GOOGLE_MAPS_API_KEY || "";
const ADVANCED = process.argv.includes("--advanced");
const VERBOSE = process.argv.includes("--verbose");
const OUTPUT_JSON = process.argv.includes("--json");

if (!API_KEY) {
  console.error("❌ No API key found. Please set GOOGLE_MAPS_API_KEY in .env");
  process.exit(1);
}

const tests = [
  { name: "Maps JavaScript API", url: `https://maps.googleapis.com/maps/api/js?key=${API_KEY}` },
  { name: "Geocoding API", url: `https://maps.googleapis.com/maps/api/geocode/json?address=Karachi&key=${API_KEY}` },
  { name: "Places API (Nearby Search)", url: `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=24.8607,67.0011&radius=1000&keyword=restaurant&key=${API_KEY}` },
  { name: "Directions API", url: `https://maps.googleapis.com/maps/api/directions/json?origin=Karachi&destination=Lahore&key=${API_KEY}` },
  { name: "Distance Matrix API", url: `https://maps.googleapis.com/maps/api/distancematrix/json?origins=Karachi&destinations=Lahore&key=${API_KEY}` },
  { name: "Time Zone API", url: `https://maps.googleapis.com/maps/api/timezone/json?location=24.8607,67.0011&timestamp=1331161200&key=${API_KEY}` }
];

if (ADVANCED) {
  tests.push(
    { name: "Elevation API", url: `https://maps.googleapis.com/maps/api/elevation/json?locations=24.8607,67.0011&key=${API_KEY}` },
    { name: "Roads API (Snap to Roads)", url: `https://roads.googleapis.com/v1/snapToRoads?path=24.8607,67.0011|24.8610,67.0020&key=${API_KEY}` },
    { name: "Street View API", url: `https://maps.googleapis.com/maps/api/streetview?size=400x400&location=Karachi&key=${API_KEY}` },
    {
      name: "Geolocation API",
      url: `https://www.googleapis.com/geolocation/v1/geolocate?key=${API_KEY}`,
      method: "POST",
      body: JSON.stringify({ considerIp: true }),
      headers: { "Content-Type": "application/json" }
    },
    { name: "Static Maps API", url: `https://maps.googleapis.com/maps/api/staticmap?center=Karachi&zoom=13&size=600x300&key=${API_KEY}` }
  );
}

function classifyResponse(responseText, statusCode) {
  try {
    const data = JSON.parse(responseText);
    if (data.error) {
      const reason = data.error.details?.[0]?.reason || "";
      if (reason === "SERVICE_DISABLED") return "DISABLED";
      if (reason === "API_KEY_HTTP_REFERRER_BLOCKED") return "RESTRICTED";
      if (reason === "API_KEY_INVALID") return "INVALID_KEY";
      if (reason === "BILLING_NOT_ENABLED") return "BILLING_REQUIRED";
      if (data.error.message?.toLowerCase().includes("over quota")) return "QUOTA_EXCEEDED";
      return "ERROR";
    }

    if (data.error_message) {
      if (data.error_message.includes("API key")) return "INVALID_KEY";
      if (data.error_message.includes("Requests from referer")) return "RESTRICTED";
      if (data.error_message.includes("not authorized")) return "DISABLED";
      if (data.error_message.includes("over quota")) return "QUOTA_EXCEEDED";
      return "ERROR";
    }

    if (data.status === "OK") return "WORKING";
    if (data.status === "OVER_QUERY_LIMIT") return "QUOTA_EXCEEDED";
    if (data.status === "REQUEST_DENIED") return "RESTRICTED";
  } catch {
    if (statusCode === 404) return "NOT_FOUND";
  }

  return statusCode === 200 ? "WORKING" : "ERROR";
}

const results = [];

async function testKey() {
  console.log(`🔑 Testing Google Maps API key: ${API_KEY.slice(0, 10)}...\n`);

  for (const test of tests) {
    try {
      const res = await fetch(test.url, {
        method: test.method || "GET",
        headers: test.headers,
        body: test.body,
        timeout: 5000 // avoid hanging
      });

      const text = await res.text();
      const status = classifyResponse(text, res.status);
      results.push({ name: test.name, status, response: text });

      if (!OUTPUT_JSON) printResult(test.name, status, VERBOSE ? text : null);
    } catch (err) {
      results.push({ name: test.name, status: "ERROR", response: err.message });
      if (!OUTPUT_JSON) printResult(test.name, "ERROR", err.message);
    }
  }

  if (OUTPUT_JSON) {
    console.log(JSON.stringify(results, null, 2));
  } else {
    summarizeResults();
  }
}

function printResult(name, status, details) {
  const colors = {
    WORKING: "\x1b[32m", // green
    DISABLED: "\x1b[33m", // yellow
    RESTRICTED: "\x1b[33m", // yellow
    QUOTA_EXCEEDED: "\x1b[35m", // magenta
    BILLING_REQUIRED: "\x1b[31m", // red
    INVALID_KEY: "\x1b[31m", // red
    ERROR: "\x1b[31m" // red
  };
  const reset = "\x1b[0m";
  console.log(`${colors[status] || ""}${status.padEnd(15)}${reset} - ${name}`);
  if (VERBOSE && details) console.log("   ↳", details.slice(0, 300) + (details.length > 300 ? "...": ""));
}

function summarizeResults() {
  const counts = results.reduce((acc, r) => {
    acc[r.status] = (acc[r.status] || 0) + 1;
    return acc;
  }, {});
  console.log("\n📊 Summary:");
  Object.entries(counts).forEach(([status, count]) => {
    console.log(`  ${status}: ${count}`);
  });
}

testKey();