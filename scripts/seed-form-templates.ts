const API_URL = 'http://localhost:5001/api';
const ADMIN_EMAIL = 'admin@demo.alftekpro.com';
const ADMIN_PASSWORD = 'Demo@123';

const SCHEMAS = {
  UAE: {
    type: 'object',
    properties: {
      emiratesId: {
        type: 'string',
        title: 'Emirates ID',
        pattern: '^784-[0-9]{4}-[0-9]{7}-[0-9]{1}$',
        description: 'Format: 784-YYYY-1234567-1'
      },
      visaNumber: {
        type: 'string',
        title: 'Visa Number'
      },
      sponsorName: {
        type: 'string',
        title: 'Sponsor Name'
      }
    },
    required: ['emiratesId']
  },
  USA: {
    type: 'object',
    properties: {
      ssn: {
        type: 'string',
        title: 'Social Security Number',
        pattern: '^[0-9]{3}-[0-9]{2}-[0-9]{4}$',
        description: 'Format: XXX-XX-XXXX'
      },
      workPermitType: {
        type: 'string',
        title: 'Work Permit Type',
        enum: ['H1B', 'Green Card', 'Citizen']
      }
    },
    required: ['ssn']
  },
  India: {
    type: 'object',
    properties: {
      pan: {
        type: 'string',
        title: 'PAN Number',
        pattern: '^[A-Z]{5}[0-9]{4}[A-Z]{1}$',
        description: 'Format: ABCDE1234F'
      },
      aadhar: {
        type: 'string',
        title: 'Aadhar Number',
        pattern: '^[0-9]{12}$'
      }
    },
    required: ['pan']
  }
};

async function main() {
  console.log(`Connecting to ${API_URL}...`);

  try {
    // 1. Login
    console.log('Logging in...');
    const loginRes = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD })
    });

    if (!loginRes.ok) {
        const text = await loginRes.text();
        throw new Error(`Login failed: ${loginRes.status} ${text}`);
    }

    const loginData = await loginRes.json();
    const token = loginData.data?.token; // Adjust based on actual response structure: wrapper.data.token?
    // Check wrapper: usually data.data if accessing via axios, but fetch returns raw response body.
    // Spec says: { success, message, data: { token, ... } }
    
    if (!token) throw new Error('No token received');
    console.log('Login successful.');

    // 2. Get Regions
    console.log('Fetching regions...');
    const regionsRes = await fetch(`${API_URL}/regions`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    if (!regionsRes.ok) throw new Error(`Failed to fetch regions: ${regionsRes.status}`);
    
    const regionsData = await regionsRes.json();
    const regions = regionsData.data || [];
    console.log(`Found ${regions.length} regions.`);

    // 3. Post Templates
    for (const region of regions) {
      console.log(`Processing region: ${region.name} (${region.code})`);
      const regionCode = region.code; 
      
      let schema = null;
      if (regionCode === 'UAE') schema = SCHEMAS.UAE;
      else if (regionCode === 'USA') schema = SCHEMAS.USA;
      else if (regionCode === 'IND') schema = SCHEMAS.India; // Note: DataSeeder uses IND, SCHEMAS key is India but logic below needs to map it

      // Map IND to India schema for now or reuse India schema
      if (regionCode === 'IND') schema = SCHEMAS.India;

      if (!schema) {
        console.log(`Skipping region ${region.name} (${regionCode}) - no schema defined`);
        continue;
      }

      console.log(`Creating template for ${region.name}...`);
      
      const templatePayload = {
        regionId: region.id,
        module: 'ONBOARDING',
        schemaJson: JSON.stringify(schema),
        isActive: true
      };

      const createRes = await fetch(`${API_URL}/formtemplates`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(templatePayload)
      });

      if (createRes.ok) {
        console.log(`✅ Template created for ${region.name}`);
      } else {
        const err = await createRes.text();
        console.error(`❌ Failed to create template for ${region.name} (${createRes.status}): ${err}`);
      }
    }

  } catch (error) {
    console.error('Error:', error);
  }
}

main();
