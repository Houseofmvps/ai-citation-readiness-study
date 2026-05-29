// Sample frame: 28 US metros, deliberately mixing tier 1 (large, dense
// provider markets) and tier 2 (mid-size, where AI answers tend to be
// sparser and more volatile). Tier is recorded so the report can show
// whether citation behavior differs by market size.

export interface City {
  name: string;
  state: string;
  tier: 1 | 2;
}

export const CITIES: City[] = [
  // Tier 1
  { name: 'New York', state: 'NY', tier: 1 },
  { name: 'Los Angeles', state: 'CA', tier: 1 },
  { name: 'Chicago', state: 'IL', tier: 1 },
  { name: 'Houston', state: 'TX', tier: 1 },
  { name: 'Phoenix', state: 'AZ', tier: 1 },
  { name: 'Dallas', state: 'TX', tier: 1 },
  { name: 'Miami', state: 'FL', tier: 1 },
  { name: 'Atlanta', state: 'GA', tier: 1 },
  { name: 'Boston', state: 'MA', tier: 1 },
  { name: 'San Francisco', state: 'CA', tier: 1 },
  { name: 'Seattle', state: 'WA', tier: 1 },
  { name: 'Washington', state: 'DC', tier: 1 },
  { name: 'San Diego', state: 'CA', tier: 1 },
  { name: 'Philadelphia', state: 'PA', tier: 1 },

  // Tier 2
  { name: 'Austin', state: 'TX', tier: 2 },
  { name: 'Nashville', state: 'TN', tier: 2 },
  { name: 'Charlotte', state: 'NC', tier: 2 },
  { name: 'Denver', state: 'CO', tier: 2 },
  { name: 'Tampa', state: 'FL', tier: 2 },
  { name: 'Orlando', state: 'FL', tier: 2 },
  { name: 'Columbus', state: 'OH', tier: 2 },
  { name: 'Indianapolis', state: 'IN', tier: 2 },
  { name: 'Kansas City', state: 'MO', tier: 2 },
  { name: 'Salt Lake City', state: 'UT', tier: 2 },
  { name: 'Raleigh', state: 'NC', tier: 2 },
  { name: 'Scottsdale', state: 'AZ', tier: 2 },
  { name: 'Minneapolis', state: 'MN', tier: 2 },
  { name: 'Las Vegas', state: 'NV', tier: 2 },
];
