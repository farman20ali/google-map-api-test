# Google Map API Test

This project demonstrates usage of the Google Maps API in a Node.js environment. It tests your API key against multiple Google Maps endpoints, including advanced features.

## Files
- `test-google-maps-key.js`: Script to test your Google Maps API key and supported endpoints.
- `package.json`: Project dependencies and scripts.

## Supported APIs
- Maps JavaScript API
- Geocoding API
- Places API (Nearby Search)
- Directions API
- Distance Matrix API
- Time Zone API

**Advanced APIs** (run with `--advanced` flag):
- Elevation API
- Roads API (Snap to Roads)
- Street View API
- Geolocation API
- Static Maps API
- Geospatial API (Beta)

## Setup
1. Clone the repository.
2. Run `npm install` to install dependencies.
3. Add your Google Maps API key to the `API_KEY` variable in `test-google-maps-key.js` or use a `.env` file (not tracked by git).

## Usage
Run basic tests:
```bash
node test-google-maps-key.js
```

Run advanced tests:
```bash
node test-google-maps-key.js --advanced
```

## Recommendations
- Enable all required APIs in your Google Cloud Console.
- For advanced features, ensure your API key has access to Elevation, Roads, Street View, Geolocation, Static Maps, and Geospatial APIs.
- Check API quotas and billing status if you encounter errors.

## Troubleshooting
- If you see errors like "The Google Maps Platform server rejected your request. This functionality is only available if an API key or a client ID is provided:", make sure your API key is set and valid.
- For Geolocation API, you may need to use a POST request and provide a valid API key.
- The Geospatial API (Beta) may not be available or may require special access; a 404 error means the endpoint is not public or not enabled for your project.
- Some APIs require billing to be enabled on your Google Cloud account.
- Double-check that your API key is unrestricted or properly configured for the requested services.

## Notes
- Sensitive files like `.env` are ignored by git.
- Some APIs (e.g., Geospatial) may be in beta, require special access, or may not be available for all accounts.
- You can extend the script to test additional endpoints as needed.

## Missing Features
- Automated .env loading for API key (recommended for production).
- Unit tests for response validation.
- Error handling for quota limits and API restrictions.

Feel free to request more features or endpoints!
