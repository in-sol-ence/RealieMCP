import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import RealieAPI from "./RealieAPI.js";
import dotenv from 'dotenv';
import path from "path";
import { fileURLToPath } from "url";

// Polyfill __dirname in ES module context
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "../.env") });

// Initialize the Realie API client
const realieClient = new RealieAPI({
  apiKey: process.env.REALIE_API_KEY || "",
});

// Define input/output schemas for MCP methods
const PropertySearchSchema = { // TODO: Check if the description is correct
  page: z.number().optional().default(1).describe("The page number to search"),
  limit: z.number().optional().default(10).describe("The number of results per page"),
};

interface AddressLookupParams {
  address: string;
  state: string;
}

const ParcelLookupSchema = {
  parcelId: z.string().describe("The parcel ID to lookup"),
};

const LocationSearchSchema = {
  latitude: z.number().default(37.7749).describe("Latitude of the location"),
  longitude: z.number().default(-122.4194).describe("Longitude of the location"),
  radius: z.number().default(10).describe("The radius of the search in miles")
};

const AddressLookupSchema = {
  address: z.string().default("123 Main St, Chicago, IL, USA").describe("The street address to lookup"),
  state: z.string().length(2).default("CA").describe("Two-letter state code (e.g., CA, TX, NY). FUNCTION WILL FAIL IF STATE IS NOT PROVIDED. Prompt user again if needed.")
};

const transport = new StdioServerTransport();

// Create and configure the MCP server
const server = new McpServer({
  name: "realie-mcp",
  version: "1.0.0"
});

// Register tools
server.tool(
  "searchProperties",
  "Search for properties with pagination",
  {
    page: z.number().optional().default(1).describe("The page number to search"),
    limit: z.number().optional().default(10).describe("The number of results per page")
  },
  async ({ page, limit }) => {
    try {
      const params = { page, limit };
      const result = await realieClient.searchProperties(params);
      return {
        content: [{
          type: "text",
          text: JSON.stringify(result)
        }]
      };
    } catch (error: any) {
      return {
        content: [{
          type: "text",
          text: `Params: page=${page}, limit=${limit} \n\n Error: ${error.message}`
        }]
      };
    }
  }
);

server.tool(
  "lookupByAddress",
  "Look up property by address and state. State and Address are required",
  {
    address: z.string().default("123 Main St").describe("The street address to lookup"),
    state: z.string().length(2).default("CA").describe("Two-letter state code (e.g., CA, TX, NY)")
  },
  async ({ address, state }) => {
    try {
      const params: AddressLookupParams = { address, state };
      
      // Handle edge case: if state looks like an address and address looks like a state code
      if (params.state.length > 2 && params.address.length === 2) {
        const correctedParams: AddressLookupParams = {
          address: params.state,
          state: params.address
        };
        const result = await realieClient.lookupByAddress(correctedParams);
        return {
          content: [{
            type: "text",
            text: 'Result: ' + JSON.stringify(result) + '\n\n' + 'Params: ' + JSON.stringify(correctedParams, null, 2)
          }]
        };
      }
      
      // Validate required parameters are not empty
      if (!params.state || params.state.trim() === '') {
        throw new Error("State parameter is required and cannot be empty");
      }
      if (!params.address || params.address.trim() === '') {
        throw new Error("Address parameter is required and cannot be empty");
      }
      
      const result = await realieClient.lookupByAddress(params);
      return {
        content: [{
          type: "text",
          text: 'Result: ' + JSON.stringify(result) + '\n\n' + 'Params: ' + JSON.stringify(params, null, 2)
        }]
      };
    } catch (error: any) {
      return {
        content: [{
          type: "text",
          text: `Params: address="${address}", state="${state}" \n\n Error: ${error.message}`
        }]
      };
    }
  }
);

server.tool(
  "lookupByParcelId",
  "Look up property by parcel ID",
  {
    parcelId: z.string().describe("The parcel ID to lookup")
  },
  async ({ parcelId }) => {
    try {
      const params = { parcelId };
      const result = await realieClient.lookupByParcelId(params);
      return {
        content: [{
          type: "text",
          text: JSON.stringify(result)
        }]
      };
    } catch (error: any) {
      return {
        content: [{
          type: "text",
          text: `Params: parcelId="${parcelId}" \n\n Error: ${error.message}`
        }]
      };
    }
  }
);

server.tool(
  "searchByLocation",
  "Search properties by location",
  {
    latitude: z.number().default(37.7749).describe("Latitude of the location"),
    longitude: z.number().default(-122.4194).describe("Longitude of the location"),
    radius: z.number().default(10).describe("The radius of the search in miles")
  },
  async ({ latitude, longitude, radius }) => {
    try {
      const params = { latitude, longitude, radius };
      const result = await realieClient.searchByLocation(params);
      return {
        content: [{
          type: "text",
          text: JSON.stringify(result)
        }]
      };
    } catch (error: any) {
      return {
        content: [{
          type: "text",
          text: `Params: latitude=${latitude}, longitude=${longitude}, radius=${radius} \n\n Error: ${error.message}`
        }]
      };
    }
  }
);

// Connect and start the server
server.connect(transport); 