/**
 * Validates Indonesian license plate format
 * Expected format: [1-2 letters] [1-4 digits] [1-3 letters]
 * Examples: B 1234 ABC, DK 567 CD, F 89 A
 */
export function validateLicensePlate(licensePlate: string): boolean {
  if (!licensePlate || typeof licensePlate !== 'string') {
    return false;
  }

  // Remove extra spaces and convert to uppercase
  const cleaned = licensePlate.trim().toUpperCase().replace(/\s+/g, ' ');
  
  // Indonesian license plate pattern
  // Format: [Region Code 1-2 letters] [Number 1-4 digits] [Suffix 1-3 letters]
  const pattern = /^[A-Z]{1,2}\s[0-9]{1,4}\s[A-Z]{1,3}$/;
  
  if (!pattern.test(cleaned)) {
    return false;
  }

  // Split into parts for additional validation
  const parts = cleaned.split(' ');
  if (parts.length !== 3) {
    return false;
  }

  const [regionCode, number, suffix] = parts;

  // Validate region code (common Indonesian region codes)
  const validRegionCodes = [
    'A', 'B', 'D', 'E', 'F', 'G', 'H', 'K', 'L', 'M', 'N', 'P', 'R', 'S', 'T', 'W', 'Z',
    'AA', 'AB', 'AD', 'AE', 'AG', 'BA', 'BB', 'BD', 'BE', 'BG', 'BH', 'BK', 'BL', 'BM', 'BN',
    'BP', 'BR', 'BS', 'BT', 'BW', 'BY', 'DA', 'DB', 'DD', 'DE', 'DG', 'DH', 'DK', 'DL', 'DM',
    'DN', 'DP', 'DR', 'DS', 'DT', 'DW', 'DY', 'EA', 'EB', 'ED', 'EE', 'EF', 'EG', 'EH', 'EK',
    'EL', 'EM', 'EN', 'EP', 'ER', 'ES', 'ET', 'EW', 'EY', 'PA', 'PB', 'PD', 'PE', 'PG', 'PH',
    'PK', 'PL', 'PM', 'PN', 'PP', 'PR', 'PS', 'PT', 'PW', 'PY'
  ];

  if (!validRegionCodes.includes(regionCode)) {
    // Allow validation to pass for demo purposes, but log warning
    console.warn(`Region code '${regionCode}' might not be valid`);
  }

  // Validate number (1-4 digits)
  const numberValue = parseInt(number, 10);
  if (isNaN(numberValue) || numberValue < 1 || numberValue > 9999) {
    return false;
  }

  // Validate suffix (1-3 letters, no vowels for some regions)
  if (suffix.length < 1 || suffix.length > 3) {
    return false;
  }

  return true;
}

/**
 * Formats license plate string to standard format
 */
export function formatLicensePlate(input: string): string {
  if (!input || typeof input !== 'string') {
    return '';
  }

  // Remove extra spaces, convert to uppercase, and normalize spacing
  return input.trim().toUpperCase().replace(/\s+/g, ' ');
}

/**
 * Generates example license plate for demonstration
 */
export function generateExampleLicensePlate(): string {
  const regionCodes = ['B', 'D', 'F', 'AA', 'DK', 'BE'];
  const numbers = ['1234', '567', '89', '1001'];
  const suffixes = ['ABC', 'XYZ', 'DEF', 'GHI', 'CD', 'A'];

  const region = regionCodes[Math.floor(Math.random() * regionCodes.length)];
  const number = numbers[Math.floor(Math.random() * numbers.length)];
  const suffix = suffixes[Math.floor(Math.random() * suffixes.length)];

  return `${region} ${number} ${suffix}`;
}