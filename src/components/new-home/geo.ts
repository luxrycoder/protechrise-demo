/** Map data for the reach scenes: rough country centres, and the continents as simple outlines (longitude, latitude),
 *  good enough to draw the world as a field of dots. */

/** Rough centres of the countries applicants come from (latitude, longitude). */
export const AT: Record<string, [number, number]> = {
  // Africa
  Nigeria: [9.1, 8.7], Ghana: [7.9, -1.0], Kenya: [0.0, 37.9], "South Africa": [-30.6, 22.9], Egypt: [26.8, 30.8], Cameroon: [7.4, 12.4],
  Uganda: [1.4, 32.3], Tanzania: [-6.4, 34.9], Rwanda: [-1.9, 29.9], Zambia: [-13.1, 27.8], Ethiopia: [9.1, 40.5], Senegal: [14.5, -14.5],
  "Ivory Coast": [7.5, -5.5], "Cote d'Ivoire": [7.5, -5.5], "Côte d'Ivoire": [7.5, -5.5], Togo: [8.6, 0.8], Benin: [9.3, 2.3], "Sierra Leone": [8.5, -11.8],
  Liberia: [6.4, -9.4], Zimbabwe: [-19.0, 29.2], Malawi: [-13.3, 34.3], Botswana: [-22.3, 24.7], Namibia: [-22.9, 18.5], Gambia: [13.4, -15.3],
  "The Gambia": [13.4, -15.3], Somalia: [5.2, 46.2], Sudan: [12.9, 30.2], "South Sudan": [7.9, 30.0], Morocco: [31.8, -7.1], Algeria: [28.0, 1.7],
  Tunisia: [33.9, 9.5], Libya: [26.3, 17.2], Mali: [17.6, -4.0], Niger: [17.6, 8.1], Chad: [15.5, 18.7], "Burkina Faso": [12.2, -1.6],
  Guinea: [9.9, -9.7], "Guinea-Bissau": [11.8, -15.2], Mauritania: [21.0, -10.9], "Cape Verde": [16.0, -24.0], "Cabo Verde": [16.0, -24.0],
  Gabon: [-0.8, 11.6], Congo: [-0.2, 15.8], "Republic of the Congo": [-0.2, 15.8], "DR Congo": [-4.0, 21.8], "Democratic Republic of the Congo": [-4.0, 21.8],
  "Central African Republic": [6.6, 20.9], "Equatorial Guinea": [1.6, 10.3], Angola: [-11.2, 17.9], Mozambique: [-18.7, 35.5], Madagascar: [-18.8, 46.9],
  Mauritius: [-20.3, 57.6], Eritrea: [15.2, 39.8], Djibouti: [11.8, 42.6], Burundi: [-3.4, 29.9], Lesotho: [-29.6, 28.2], Eswatini: [-26.5, 31.5],
  Swaziland: [-26.5, 31.5], Seychelles: [-4.7, 55.5], Comoros: [-11.9, 43.9], "Sao Tome and Principe": [0.2, 6.6],
  // the rest of the world
  "United States": [39.8, -98.6], USA: [39.8, -98.6], Canada: [56.1, -106.3], Mexico: [23.6, -102.6], Brazil: [-14.2, -51.9], Argentina: [-38.4, -63.6],
  Colombia: [4.6, -74.3], Chile: [-35.7, -71.5], Peru: [-9.2, -75.0], Jamaica: [18.1, -77.3], "Trinidad and Tobago": [10.7, -61.2],
  "United Kingdom": [54.0, -2.0], UK: [54.0, -2.0], Ireland: [53.4, -8.2], France: [46.2, 2.2], Germany: [51.2, 10.4], Netherlands: [52.1, 5.3],
  Belgium: [50.5, 4.5], Spain: [40.5, -3.7], Portugal: [39.4, -8.2], Italy: [41.9, 12.6], Switzerland: [46.8, 8.2], Austria: [47.5, 14.6],
  Sweden: [60.1, 18.6], Norway: [60.5, 8.5], Denmark: [56.3, 9.5], Finland: [61.9, 25.7], Poland: [51.9, 19.1], Ukraine: [48.4, 31.2],
  Russia: [61.5, 105.3], Turkey: [39.0, 35.2], Greece: [39.1, 21.8], Romania: [45.9, 25.0], Hungary: [47.2, 19.5], "Czech Republic": [49.8, 15.5],
  "United Arab Emirates": [23.4, 53.8], UAE: [23.4, 53.8], "Saudi Arabia": [23.9, 45.1], Qatar: [25.4, 51.2], Kuwait: [29.3, 47.5], Oman: [21.5, 55.9],
  Bahrain: [26.0, 50.6], Israel: [31.0, 34.9], Jordan: [30.6, 36.2], Lebanon: [33.9, 35.9], Iran: [32.4, 53.7], Iraq: [33.2, 43.7], Pakistan: [30.4, 69.3],
  India: [20.6, 78.9], Bangladesh: [23.7, 90.4], "Sri Lanka": [7.9, 80.8], Nepal: [28.4, 84.1], China: [35.9, 104.2], Japan: [36.2, 138.3],
  "South Korea": [35.9, 127.8], Singapore: [1.35, 103.8], Malaysia: [4.2, 101.9], Indonesia: [-0.8, 113.9], Philippines: [12.9, 121.8],
  Thailand: [15.9, 100.9], Vietnam: [14.1, 108.3], Australia: [-25.3, 133.8], "New Zealand": [-40.9, 174.9],
};

/** Two-letter country codes, for flags (the same way protechrise.com draws them). */
const ISO: Record<string, string> = {
  Nigeria: "NG",
  Ghana: "GH",
  Kenya: "KE",
  "South Africa": "ZA",
  Egypt: "EG",
  Cameroon: "CM",
  Uganda: "UG",
  Tanzania: "TZ",
  Rwanda: "RW",
  Zambia: "ZM",
  Ethiopia: "ET",
  Senegal: "SN",
  "Ivory Coast": "CI",
  "Cote d'Ivoire": "CI",
  "Côte d'Ivoire": "CI",
  Togo: "TG",
  Benin: "BJ",
  "Sierra Leone": "SL",
  Liberia: "LR",
  Zimbabwe: "ZW",
  Malawi: "MW",
  Botswana: "BW",
  Namibia: "NA",
  Gambia: "GM",
  "The Gambia": "GM",
  Somalia: "SO",
  Sudan: "SD",
  "South Sudan": "SS",
  Morocco: "MA",
  Algeria: "DZ",
  Tunisia: "TN",
  Libya: "LY",
  Mali: "ML",
  Niger: "NE",
  Chad: "TD",
  "Burkina Faso": "BF",
  Guinea: "GN",
  "Guinea-Bissau": "GW",
  Mauritania: "MR",
  "Cape Verde": "CV",
  "Cabo Verde": "CV",
  Gabon: "GA",
  Congo: "CG",
  "Republic of the Congo": "CG",
  "DR Congo": "CD",
  "Democratic Republic of the Congo": "CD",
  "Central African Republic": "CF",
  "Equatorial Guinea": "GQ",
  Angola: "AO",
  Mozambique: "MZ",
  Madagascar: "MG",
  Mauritius: "MU",
  Eritrea: "ER",
  Djibouti: "DJ",
  Burundi: "BI",
  Lesotho: "LS",
  Eswatini: "SZ",
  Swaziland: "SZ",
  Seychelles: "SC",
  Comoros: "KM",
  "Sao Tome and Principe": "ST",
  "United States": "US",
  USA: "US",
  Canada: "CA",
  Mexico: "MX",
  Brazil: "BR",
  Argentina: "AR",
  Colombia: "CO",
  Chile: "CL",
  Peru: "PE",
  Jamaica: "JM",
  "Trinidad and Tobago": "TT",
  "United Kingdom": "GB",
  UK: "GB",
  Ireland: "IE",
  France: "FR",
  Germany: "DE",
  Netherlands: "NL",
  Belgium: "BE",
  Spain: "ES",
  Portugal: "PT",
  Italy: "IT",
  Switzerland: "CH",
  Austria: "AT",
  Sweden: "SE",
  Norway: "NO",
  Denmark: "DK",
  Finland: "FI",
  Poland: "PL",
  Ukraine: "UA",
  Russia: "RU",
  Turkey: "TR",
  Greece: "GR",
  Romania: "RO",
  Hungary: "HU",
  "Czech Republic": "CZ",
  "United Arab Emirates": "AE",
  UAE: "AE",
  "Saudi Arabia": "SA",
  Qatar: "QA",
  Kuwait: "KW",
  Oman: "OM",
  Bahrain: "BH",
  Israel: "IL",
  Jordan: "JO",
  Lebanon: "LB",
  Iran: "IR",
  Iraq: "IQ",
  Pakistan: "PK",
  India: "IN",
  Bangladesh: "BD",
  "Sri Lanka": "LK",
  Nepal: "NP",
  China: "CN",
  Japan: "JP",
  "South Korea": "KR",
  Singapore: "SG",
  Malaysia: "MY",
  Indonesia: "ID",
  Philippines: "PH",
  Thailand: "TH",
  Vietnam: "VN",
  Australia: "AU",
  "New Zealand": "NZ",
};
/** The country's flag image (self-hosted SVG in /flags), or null when it isn't known. */
export const flagSrc = (name: string) => { const c = ISO[name]; return c ? `/flags/${c.toLowerCase()}.svg` : null; };
/** The country's flag emoji, or a globe when it isn't known. */
export const flagFor = (name: string) => { const c = ISO[name]; return c ? String.fromCodePoint(...[...c].map((ch) => ch.charCodeAt(0) + 127397)) : "🌍"; };

/** Each outline as a flat list: lon, lat, lon, lat, … */
const LAND: number[][] = [
  // Africa
  [-17.5, 14.7, -16.7, 19.5, -13, 27.7, -9.8, 30, -5.9, 35.8, -1, 35.2, 10, 37.2, 11, 33.5, 20, 32.2, 25, 31.8, 32.3, 31.3, 34.5, 28, 37, 22, 39, 15.5,
    43.3, 12.5, 51.2, 11.8, 51, 10.4, 47, 5, 41.5, -1.7, 39.5, -5, 40.5, -10.5, 40.5, -15, 35.5, -23.5, 32.6, -26, 31, -29.5, 27.5, -33.5, 20, -34.8,
    18.4, -34, 17, -29, 14.5, -22.5, 11.8, -17, 13.5, -11.5, 12, -5, 9.5, -1, 9.8, 3.5, 8.5, 4.5, 4.5, 6.3, 1, 6, -2, 4.8, -7.5, 4.4, -11.5, 6.9,
    -13.5, 9.5, -16.7, 12.5],
  [44, -25, 47, -25, 50.5, -15.5, 49.3, -12, 47, -14.5, 44, -17],   // Madagascar
  // Europe and Asia
  [-9.5, 37, -9, 43, -1.5, 43.5, -1.3, 46.5, -4.5, 48.5, 1.5, 50.8, 4, 51.5, 8.5, 54, 8.3, 57, 10.5, 57.7, 12.5, 56, 14, 55.5, 18, 54.8, 21, 55,
    21, 57, 24, 57.5, 24, 59.5, 29, 60, 22.5, 60.5, 21.5, 63, 25, 65.5, 22, 65.8, 18, 62.5, 17.5, 60.5, 19, 59.5, 16.5, 56.5, 12.8, 56.3, 11, 58.8,
    8, 58, 5, 59, 5, 62, 10, 64, 14, 67.5, 18, 69.5, 24, 71, 31, 70.5, 41, 67, 44, 68.5, 55, 68.5, 60, 69, 68, 69, 73, 72.5, 80, 73.5, 90, 75.5,
    100, 77, 105, 77.5, 113, 73.5, 130, 71, 140, 72.5, 150, 71, 160, 69.5, 170, 70, 180, 68.5, 180, 65, 172, 64.5, 178, 62.5, 170, 60, 163, 59.5,
    162, 56, 156, 51, 155.5, 57.5, 150, 59.5, 142, 59, 137, 54, 141, 52, 140, 48, 133, 43, 130, 42.5, 129, 35.5, 126.5, 34.5, 126, 37.5, 124.5, 40,
    121, 40.5, 122, 37, 119, 35, 121.5, 31.5, 121.5, 28, 117, 23.5, 110.5, 21, 108, 21.5, 106.5, 18.5, 109, 13, 109, 11.5, 105, 8.6, 103, 10.5,
    100.5, 13.5, 100, 10, 103.3, 4, 104, 1.3, 101, 2.8, 98.3, 7.8, 98.5, 13, 97.5, 16.5, 94.3, 16, 94, 19, 92, 21.5, 90, 22, 87, 21.5, 86.5, 20,
    84, 18, 80.2, 15.5, 80, 10, 77.5, 8, 76.5, 9, 73, 17, 72.5, 21, 70, 22.5, 68.5, 23.5, 66.5, 25.4, 61.5, 25.2, 57.3, 25.8, 56.4, 27, 54.5, 26.5,
    52, 27.8, 50.2, 30, 48, 30, 50, 26.5, 51.5, 24.5, 54, 24.2, 56.2, 26.3, 56.5, 24.5, 59.8, 22.5, 58.5, 20.5, 55.5, 17.8, 52, 16, 45, 13, 43.3, 12.7,
    42.7, 16.5, 39, 21.5, 36.5, 26, 34.6, 28, 32.6, 30, 34.3, 31.3, 35, 33, 36, 35.8, 33, 36.2, 30.5, 36.3, 28, 36.8, 26.5, 39.5, 26.2, 40.6, 28, 41,
    24, 40.8, 22.5, 40, 23.5, 38, 22.5, 36.5, 21.2, 37.8, 20, 39.5, 19.5, 41.8, 16, 43.5, 13.5, 45.6, 12.3, 45, 14, 42, 16, 41.4, 18.5, 40.2, 16, 38,
    15.7, 40, 12.5, 41.8, 10.5, 43, 8.5, 44.3, 6.5, 43.1, 3, 43.3, 3.2, 41.9, 0, 39.5, -0.5, 38, -2, 36.7, -5.5, 36, -6.5, 36.9, -7.5, 37.2],
  [-5.7, 50, 1.7, 51, 1.7, 52.8, 0, 53.5, -1.5, 55.5, -2, 57.5, -3.5, 58.6, -5, 58.6, -6.2, 57, -5, 55, -3, 54.5, -3.2, 53.3, -4.5, 52, -5.2, 51.7],   // Great Britain
  [-10, 51.6, -6, 52.2, -6, 54.5, -8, 55.3, -10, 54],   // Ireland
  [-24, 65.5, -18, 66.3, -13.5, 65.2, -18.5, 63.4, -22.5, 63.8],   // Iceland
  [130, 31, 131.5, 31.5, 135, 34, 140, 35, 141, 38.5, 142, 41.5, 141.5, 45.5, 144.5, 43.5, 140, 41, 139.8, 38, 137, 36.5, 133, 35.5, 130, 33.8],   // Japan
  [79.8, 6, 81.8, 7, 80.2, 9.8],   // Sri Lanka
  [95.3, 5.5, 98, 4, 104, -2, 106, -6, 102, -4, 97, 1],   // Sumatra
  [109, 1.5, 110, -2.5, 116, -4, 117.5, 0.5, 119, 5, 116.5, 7, 113, 3],   // Borneo
  [105.5, -6.8, 114.5, -8.7, 114.5, -7.5, 108, -6.2],   // Java
  [131, -1, 141, -2.6, 150, -10.5, 143, -9, 138, -8.3, 132.5, -4],   // New Guinea
  // Australia and New Zealand
  [114, -22, 114.5, -26.5, 115, -34, 118, -35, 123.5, -34, 129, -31.5, 132, -32, 135, -34.8, 138, -35.5, 140, -38, 144, -38.5, 146.5, -39,
    150, -37.5, 153, -31, 153.5, -25, 150, -22, 146, -18.5, 145.3, -15, 143.5, -14, 142.5, -10.7, 141.5, -13.5, 141.5, -17, 140, -17.5, 136.5, -15.5,
    136.8, -12, 132.5, -11.5, 130, -13, 129.5, -15, 126, -14, 122.5, -17, 121, -19.5],
  [172.7, -34.5, 178.5, -37.5, 177, -39.5, 174.8, -41.5, 171, -44.5, 166.5, -46, 168.5, -44, 172, -41],
  // North America
  [-168, 65.5, -162, 70, -156, 71.3, -140, 69.7, -128, 70, -117, 68.5, -108, 68, -95, 68, -90, 69, -82, 68, -85, 66, -87, 64.5, -93, 61, -94.5, 59,
    -92, 57, -85, 55.3, -82, 53, -79.5, 54.5, -78, 58, -77, 60.5, -78, 62.5, -73, 62, -69, 59, -65, 60.3, -61.5, 56.5, -57, 53, -55.5, 51.5, -60, 50,
    -66, 49.2, -64.5, 48, -61, 45.5, -66, 44.5, -70, 43.5, -70.5, 41.8, -74, 40.5, -76, 38, -75.5, 35.5, -78, 33.8, -81, 32, -80.2, 27, -80.5, 25.2,
    -81.8, 26.5, -83, 29.5, -85.5, 30, -89.5, 30.2, -94, 29.6, -97.3, 27.5, -97.5, 24, -97.5, 21.5, -96, 19, -94.5, 18.2, -91, 18.7, -90.5, 21, -87, 21.5,
    -87.8, 18.3, -88.3, 16, -84, 15.8, -83.2, 14.5, -83.7, 11, -81.5, 9, -79.5, 9.5, -77.5, 8.5, -78.5, 7.5, -80.5, 7.3, -81.8, 8.2, -83.6, 8.4,
    -85.8, 11, -87.5, 13, -91.5, 14, -94.5, 16, -96.5, 15.7, -101, 17.5, -105.5, 20.5, -105.2, 22.5, -109, 26, -112.5, 29.5, -114.7, 31.5, -112, 28.5,
    -110, 24, -112, 24.8, -114, 28, -115.8, 30.4, -117.2, 32.7, -120.6, 34.6, -122.5, 37.5, -124.3, 40.4, -124, 46.2, -124.7, 48.4, -123, 49,
    -127.5, 50.5, -130, 54, -133, 57, -137.5, 58.5, -140, 59.8, -146, 60.5, -151.5, 59.2, -154, 57, -158, 56, -163, 55, -159, 57.5, -157.5, 58.7,
    -162, 60, -165, 61.5, -165, 63.5, -161, 64.5, -166.5, 65.2],
  [-62, 67, -68, 70.5, -78, 72.5, -90, 73, -84, 69.7, -75, 68.5, -66, 62.5],   // Baffin Island
  [-73, 78, -60, 82, -35, 83.5, -20, 82, -18, 77, -22, 70.5, -32, 68, -40, 65, -43, 60, -48, 61, -51.5, 64.5, -54, 68, -55, 71, -58, 75.5, -68, 77],   // Greenland
  [-85, 21.8, -80, 23.2, -74.2, 20.2, -77.5, 19.8, -80.5, 21.7],   // Cuba
  // South America
  [-77.3, 8.5, -75.5, 10.7, -72, 12, -68, 10.5, -62, 10.7, -60, 8.3, -57, 6, -52, 4.8, -50, 1.8, -48.5, -1, -44.5, -2.5, -40, -2.8, -35, -5.3, -35, -9,
    -37, -12.8, -39, -17.7, -40, -20.5, -41.8, -22.8, -44.7, -23.3, -48.5, -26, -48.8, -28.6, -53, -33.7, -55.5, -35, -57.5, -36.5, -57.8, -38.3,
    -62, -39, -65, -41, -63.8, -42.5, -65.5, -45, -67.5, -46.5, -66, -48, -69, -51, -68.5, -52.6, -71, -54, -74.5, -52, -75.5, -46.5, -73.5, -42,
    -73.5, -37, -71.5, -32, -71.4, -27, -70.2, -18.5, -75.5, -15, -78.5, -9.5, -81.2, -5.8, -80.5, -1, -80, 1, -78.8, 1.8, -77.5, 4, -77.5, 7],
];

/** Is the point on land? (an even–odd test against each outline) */
function onLand(lon: number, lat: number) {
  return LAND.some((p) => {
    let inside = false;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      const [xi, yi, xj, yj] = [p[i]!, p[i + 1]!, p[j]!, p[j + 1]!];
      if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  });
}

/** The land as a grid of dots, every `step` degrees: [lon, lat, lon, lat, …]. */
export function landDots(step = 2) {
  const out: number[] = [];
  for (let lat = -56; lat <= 80; lat += step) {
    for (let lon = -180; lon < 180; lon += step) {
      // stagger alternate rows, like a halftone print
      const x = lon + ((Math.round((lat + 56) / step) % 2) * step) / 2;
      if (onLand(x, lat)) out.push(x, lat);
    }
  }
  return out;
}
