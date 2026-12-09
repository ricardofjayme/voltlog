export interface EvModelSpec {
  model: string;
  batteryCapacityKwh: number;
  note?: string;
}

export interface EvBrandCatalog {
  brand: string;
  models: EvModelSpec[];
}

export const EV_CATALOG: EvBrandCatalog[] = [
  {
    brand: 'BYD',
    models: [
      { model: 'Dolphin Mini', batteryCapacityKwh: 38.0, note: '38 kWh Blade' },
      { model: 'Dolphin GS', batteryCapacityKwh: 44.9, note: '44,9 kWh Blade' },
      { model: 'Dolphin Plus', batteryCapacityKwh: 60.5, note: '60,5 kWh Blade' },
      { model: 'Yuan Pro', batteryCapacityKwh: 45.1, note: '45,1 kWh Blade' },
      { model: 'Yuan Plus', batteryCapacityKwh: 60.5, note: '60,5 kWh Blade' },
      { model: 'Seal', batteryCapacityKwh: 82.5, note: '82,5 kWh Blade' },
      { model: 'Han EV', batteryCapacityKwh: 85.4, note: '85,4 kWh Blade' },
      { model: 'Tan EV', batteryCapacityKwh: 108.8, note: '108,8 kWh Blade' },
    ],
  },
  {
    brand: 'GWM',
    models: [
      { model: 'Ora 03 Skin', batteryCapacityKwh: 48.0, note: '48 kWh' },
      { model: 'Ora 03 GT', batteryCapacityKwh: 63.0, note: '63 kWh' },
    ],
  },
  {
    brand: 'Volvo',
    models: [
      { model: 'EX30 Core / Plus (Standard)', batteryCapacityKwh: 51.0, note: '51 kWh LFP' },
      { model: 'EX30 Extended Range / Ultra', batteryCapacityKwh: 69.0, note: '69 kWh NMC' },
      { model: 'EX40 / XC40 Recharge', batteryCapacityKwh: 78.0, note: '78 kWh útil' },
      { model: 'EC40 / C40 Recharge', batteryCapacityKwh: 78.0, note: '78 kWh útil' },
      { model: 'EX90', batteryCapacityKwh: 111.0, note: '111 kWh' },
    ],
  },
  {
    brand: 'Tesla',
    models: [
      { model: 'Model 3 RWD (Standard)', batteryCapacityKwh: 60.0, note: '60 kWh LFP' },
      { model: 'Model 3 Long Range', batteryCapacityKwh: 75.0, note: '75 kWh útil' },
      { model: 'Model Y RWD', batteryCapacityKwh: 60.0, note: '60 kWh LFP' },
      { model: 'Model Y Long Range', batteryCapacityKwh: 75.0, note: '75 kWh útil' },
      { model: 'Model S / Model X', batteryCapacityKwh: 100.0, note: '100 kWh' },
    ],
  },
  {
    brand: 'Renault',
    models: [
      { model: 'Kwid E-Tech', batteryCapacityKwh: 26.8, note: '26,8 kWh' },
      { model: 'Megane E-Tech', batteryCapacityKwh: 60.0, note: '60 kWh útil' },
      { model: 'Zoe E-Tech', batteryCapacityKwh: 52.0, note: '52 kWh' },
    ],
  },
  {
    brand: 'Caoa Chery',
    models: [
      { model: 'iCar', batteryCapacityKwh: 30.8, note: '30,8 kWh' },
      { model: 'Arrizo 5e', batteryCapacityKwh: 53.5, note: '53,5 kWh' },
    ],
  },
  {
    brand: 'Chevrolet',
    models: [
      { model: 'Bolt EV', batteryCapacityKwh: 66.0, note: '66 kWh' },
      { model: 'Bolt EUV', batteryCapacityKwh: 65.0, note: '65 kWh' },
      { model: 'Blazer EV RS', batteryCapacityKwh: 85.0, note: '85 kWh' },
      { model: 'Equinox EV', batteryCapacityKwh: 85.0, note: '85 kWh' },
    ],
  },
  {
    brand: 'Hyundai',
    models: [
      { model: 'Kona Electric', batteryCapacityKwh: 64.0, note: '64 kWh' },
      { model: 'Ioniq 5', batteryCapacityKwh: 77.4, note: '77,4 kWh' },
      { model: 'Ioniq 6', batteryCapacityKwh: 77.4, note: '77,4 kWh' },
    ],
  },
  {
    brand: 'Kia',
    models: [
      { model: 'Niro EV', batteryCapacityKwh: 64.8, note: '64,8 kWh' },
      { model: 'EV5 Standard', batteryCapacityKwh: 64.2, note: '64,2 kWh' },
      { model: 'EV5 Long Range', batteryCapacityKwh: 88.1, note: '88,1 kWh' },
      { model: 'EV6', batteryCapacityKwh: 77.4, note: '77,4 kWh' },
      { model: 'EV9', batteryCapacityKwh: 99.8, note: '99,8 kWh' },
    ],
  },
  {
    brand: 'JAC',
    models: [
      { model: 'E-JS1', batteryCapacityKwh: 30.2, note: '30,2 kWh' },
      { model: 'E-JS4', batteryCapacityKwh: 55.0, note: '55 kWh' },
      { model: 'E-J7', batteryCapacityKwh: 50.1, note: '50,1 kWh' },
    ],
  },
  {
    brand: 'Peugeot',
    models: [
      { model: 'e-208 GT', batteryCapacityKwh: 50.0, note: '50 kWh' },
      { model: 'e-2008', batteryCapacityKwh: 50.0, note: '50 kWh' },
    ],
  },
  {
    brand: 'Fiat',
    models: [
      { model: '500e', batteryCapacityKwh: 42.0, note: '42 kWh' },
    ],
  },
  {
    brand: 'BMW',
    models: [
      { model: 'iX1 eDrive20 / xDrive30', batteryCapacityKwh: 64.7, note: '64,7 kWh útil' },
      { model: 'i4 eDrive35', batteryCapacityKwh: 67.0, note: '67 kWh útil' },
      { model: 'i4 eDrive40', batteryCapacityKwh: 80.7, note: '80,7 kWh útil' },
      { model: 'iX xDrive40', batteryCapacityKwh: 71.0, note: '71 kWh útil' },
      { model: 'iX xDrive50', batteryCapacityKwh: 105.2, note: '105,2 kWh útil' },
    ],
  },
  {
    brand: 'Mini',
    models: [
      { model: 'Cooper SE (2020–2023)', batteryCapacityKwh: 32.6, note: '32,6 kWh' },
      { model: 'Cooper SE (2024+)', batteryCapacityKwh: 54.2, note: '54,2 kWh' },
    ],
  },
  {
    brand: 'Mercedes-Benz',
    models: [
      { model: 'EQA 250', batteryCapacityKwh: 66.5, note: '66,5 kWh útil' },
      { model: 'EQB 250+', batteryCapacityKwh: 70.5, note: '70,5 kWh útil' },
      { model: 'EQE 300 / 350', batteryCapacityKwh: 90.6, note: '90,6 kWh útil' },
    ],
  },
  {
    brand: 'Nissan',
    models: [
      { model: 'Leaf', batteryCapacityKwh: 40.0, note: '40 kWh' },
      { model: 'Leaf e+', batteryCapacityKwh: 62.0, note: '62 kWh' },
    ],
  },
  {
    brand: 'Audi',
    models: [
      { model: 'Q4 e-tron', batteryCapacityKwh: 77.0, note: '77 kWh útil' },
      { model: 'Q8 e-tron', batteryCapacityKwh: 106.0, note: '106 kWh útil' },
      { model: 'e-tron GT', batteryCapacityKwh: 83.7, note: '83,7 kWh útil' },
    ],
  },
  {
    brand: 'Porsche',
    models: [
      { model: 'Taycan (Standard)', batteryCapacityKwh: 79.2, note: '79,2 kWh útil' },
      { model: 'Taycan Performance Plus', batteryCapacityKwh: 97.0, note: '97 kWh útil' },
      { model: 'Macan Electric', batteryCapacityKwh: 95.0, note: '95 kWh útil' },
    ],
  },
  {
    brand: 'Volkswagen',
    models: [
      { model: 'ID.4 Pro', batteryCapacityKwh: 77.0, note: '77 kWh útil' },
      { model: 'ID.Buzz', batteryCapacityKwh: 77.0, note: '77 kWh útil' },
    ],
  },
  {
    brand: 'Zeekr',
    models: [
      { model: 'Zeekr X', batteryCapacityKwh: 66.0, note: '66 kWh' },
      { model: 'Zeekr 001', batteryCapacityKwh: 100.0, note: '100 kWh' },
    ],
  },
];
