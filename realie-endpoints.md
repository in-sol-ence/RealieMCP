# Realie API Endpoints

Base URL: `https://app.realie.ai/api`

## Authentication
All endpoints require an API key in the Authorization header:
```
Authorization: <your-api-key>
```

## Public Property Endpoints

### Property Search
**GET** `/public/property/search/`

Search for properties with flexible filtering options. Supports pagination for large datasets.

**Parameters:**
- `state` (string) - Two-letter state code (e.g., "CA")
- `county` (string) - County name (requires state)
- `city` (string) - City name (requires state)
- `zipCode` (string) - ZIP code (requires state)
- `address` (string) - Property address
- `limit` (integer) - Max results per request (1-100, default: 10)
- `offset` (integer) - Number of records to skip (default: 0)
- `residential` (boolean) - Filter for residential properties only
- `transferedSince` (string) - Days to look back for transfers
- `useCode` (integer) - Property use code (requires state)

---

### Address Lookup
**GET** `/public/property/address/`

Retrieve detailed property information by address. Optimized for low latency.

**Parameters:**
- `state` (string, required) - Two-letter state code
- `address` (string, required) - Street address
- `county` (string, optional) - County name
- `city` (string, optional) - City name

---

### Parcel ID Lookup
**GET** `/public/property/parcel/`

Access property data using official parcel identifiers.

**Parameters:**
- `parcelId` (string, required) - Official parcel identifier

---

### Owner Search
**GET** `/public/property/owner/`

Find properties by owner name or related details.

**Parameters:**
- `ownerName` (string, required) - Name of property owner

---

### Location Search
**GET** `/public/property/location/`

Perform geospatial queries using coordinates and radius.

**Parameters:**
- `latitude` (number, required) - Latitude coordinate
- `longitude` (number, required) - Longitude coordinate
- `radius` (number, required) - Search radius in miles

---

## Premium Endpoints

### Premium Owner Search
**GET** `/public/property/premium/owner/`

Advanced owner search powered by Apache Lucene with flexible matching capabilities.

**Parameters:**
- `ownerName` (string, required) - Owner name (supports partial matches)

---

### Premium Comparables Search
**GET** `/public/property/premium/comparables/`

Identify and compare similar properties for market analysis and valuations.

**Parameters:**
- `propertyId` (string, required) - Reference property ID

---

## API Limits & Performance

- **Rate Limit:** 1,200 requests per minute
- **Max Results:** 100 properties per request
- **Average Latency:** ~10ms
- **Best Performance:** Include state, county, and address for fastest lookups

## Response Format

All endpoints return JSON with this structure:

```json
{
  "data": [
    // Array of property objects
  ],
  "metadata": {
    "limit": 10,
    "offset": 0,
    "count": 25
  }
}
```

## Tips for Best Performance

1. **Address Lookup:** Use for single address queries (fastest)
2. **Property Search:** Use for pagination and bulk data collection
3. **Include State + County:** Significantly improves lookup accuracy
4. **Normalize Unit Numbers:** Remove prefixes like "APT" (e.g., "APT 103B" → "103B")

## Support

For questions or enterprise rate limits, contact: support@realie.ai 