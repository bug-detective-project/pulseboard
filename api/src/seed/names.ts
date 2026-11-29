/**
 * The names of the sample data of Harbor & Pine Supply, an office and breakroom supplier of
 * Portland, Oregon. sample.sql builds the company from these lists; the first sellers of each
 * region and the first customers are the ones of the approved screens.
 */
export const SAMPLE_NAMES = {
  regions: ['West', 'Mountain', 'Midwest', 'Northeast'],

  /** The sellers of each region. The first of a region looks after the most customers. */
  sellers: {
    West: ['Marisol Vega', 'Tobias Engel', 'Priya Raman', 'Caleb Whitaker', 'Sofía Delgado', 'Grant Holloway', 'Leilani Kahale', 'Owen Brandt', 'Naomi Sato', 'Diego Fuentes', 'Hannah Lindgren'],
    Mountain: ['José Ramírez', 'Kenji Watanabe', 'Lucía Morales', 'Wyatt Calloway', 'Amara Okafor', 'Brooke Jensen', 'Mateo Castillo', 'Sierra Begay', 'Colton Reyes'],
    Midwest: ['Zoë Lindqvist', 'Fatima Haddad', 'Erik Johansson', 'Danielle Brooks', 'Marcus Webb', 'Ingrid Olsen', 'Tyrone Mitchell', 'Katie Novak', 'Samuel Kowalski', 'Rosa Jiménez'],
    Northeast: ['Renée Dubois', 'Aaliyah Monroe', "Patrick O'Connell", 'Chloé Martin', 'Victor Esposito', 'Meredith Kane', 'Darnell Price', 'Yuki Tanaka', 'Liam Gallagher', 'Bianca Rossi'],
  },

  /** How many customers each region has, the customers of the screens included. */
  customersByRegion: { West: 640, Mountain: 380, Midwest: 520, Northeast: 460 },

  /** The customers of the approved screens, with their contacts and owners. */
  mockCustomers: [
    { company: 'Café Añejo Roasters', contact: 'José Álvarez', city: 'Santa Fe', state: 'NM', owner: 'José Ramírez' },
    { company: 'Peña & Sons Dental', contact: 'Inés Peña', city: 'Tucson', state: 'AZ', owner: 'José Ramírez' },
    { company: 'Brontë Bookkeeping', contact: 'Zoë Hart', city: 'Boston', state: 'MA', owner: 'Renée Dubois' },
    { company: 'Noël Design Studio', contact: 'Noël Bergström', city: 'Portland', state: 'OR', owner: 'Marisol Vega' },
    { company: 'San José Print Shop', contact: 'Marcus Lee', city: 'San Jose', state: 'CA', owner: 'Marisol Vega' },
    { company: "Josefina's Bakery Supply", contact: 'Carla Nuñez', city: 'El Paso', state: 'TX', owner: 'Kenji Watanabe' },
    { company: 'Blue Mesa Brewing', contact: 'Tomás Ortega', city: 'Albuquerque', state: 'NM', owner: 'José Ramírez' },
    { company: 'Cedar Ridge Clinic', contact: 'Hélène Marchand', city: 'Boise', state: 'ID', owner: 'Tobias Engel' },
    { company: 'Harper Logistics', contact: 'Andre Coleman', city: 'Pittsburgh', state: 'PA', owner: 'Aaliyah Monroe' },
    { company: 'Lakeshore Legal Group', contact: 'Mei-Ling Zhou', city: 'Chicago', state: 'IL', owner: 'Zoë Lindqvist' },
  ],

  /** The cities of each region; a customer is in a city of its owner's region. */
  cities: {
    West: [['Portland', 'OR'], ['San Jose', 'CA'], ['Boise', 'ID'], ['Seattle', 'WA'], ['Sacramento', 'CA'], ['Eugene', 'OR'], ['Spokane', 'WA'], ['Reno', 'NV'], ['Fresno', 'CA'], ['Tacoma', 'WA'], ['Oakland', 'CA'], ['Salem', 'OR']],
    Mountain: [['Albuquerque', 'NM'], ['Santa Fe', 'NM'], ['Tucson', 'AZ'], ['El Paso', 'TX'], ['Denver', 'CO'], ['Salt Lake City', 'UT'], ['Phoenix', 'AZ'], ['Colorado Springs', 'CO'], ['Las Cruces', 'NM'], ['Provo', 'UT'], ['Flagstaff', 'AZ'], ['Boulder', 'CO']],
    Midwest: [['Chicago', 'IL'], ['Minneapolis', 'MN'], ['Columbus', 'OH'], ['Detroit', 'MI'], ['Milwaukee', 'WI'], ['Indianapolis', 'IN'], ['St. Louis', 'MO'], ['Madison', 'WI'], ['Des Moines', 'IA'], ['Cleveland', 'OH'], ['Ann Arbor', 'MI'], ['Omaha', 'NE']],
    Northeast: [['Boston', 'MA'], ['Pittsburgh', 'PA'], ['Philadelphia', 'PA'], ['Hartford', 'CT'], ['Providence', 'RI'], ['Albany', 'NY'], ['Buffalo', 'NY'], ['Newark', 'NJ'], ['Portland', 'ME'], ['Burlington', 'VT'], ['Worcester', 'MA'], ['Rochester', 'NY']],
  },

  /**
   * Company names are a first part and a second part. With 50 first parts and 40 second parts,
   * sample.sql gives each customer a different pair.
   */
  companyPrefixes: [
    'Alder', 'Aspen Grove', 'Bayside', 'Beacon Hill', 'Birchwood', 'Bluebird', 'Brightwater', 'Canyon', 'Cascade', 'Cobalt',
    'Copperline', 'Crescent', 'Driftwood', 'Elm Street', 'Evergreen', 'Fairview', 'Foxglove', 'Granite Peak', 'Greenleaf', 'Harborview',
    'Hawthorne', 'Highland', 'Ironwood', 'Juniper', 'Keystone', 'Lakeview', 'Larkspur', 'Meadowbrook', 'Millstone', 'Northgate',
    'Oakmont', 'Old Mill', 'Pinecrest', 'Prairie', 'Redwood', 'Riverbend', 'Rosewood', 'Saguaro', 'Sandstone', 'Stonebridge',
    'Summit', 'Timberline', 'Westbrook', 'Willow Creek', "O'Brien", 'Château', 'Müller', 'Nuñez', 'Peñasco', 'Ramírez',
  ],
  companySuffixes: [
    'Dental', 'Legal Group', 'Print Shop', 'Roasters', 'Bookkeeping', 'Clinic', 'Logistics', 'Design Studio', 'Brewing', 'Bakery',
    'Insurance', 'Realty', 'Pediatrics', 'Veterinary', 'Accounting', 'Architects', 'Auto Body', 'Café', 'Catering', 'Chiropractic',
    'Construction', 'Consulting', 'Credit Union', 'Dance Studio', 'Distillery', 'Engineering', 'Florist', 'Fitness', 'Hardware', 'Hotel',
    'Law Office', 'Marketing', 'Montessori', 'Optometry', 'Pharmacy', 'Physical Therapy', 'Plumbing', 'Tax Services', 'Title Company', 'Coworking',
  ],

  /** The contacts' names, with and without accents, so a search for one finds the other. */
  firstNames: [
    'José', 'Jose', 'Zoë', 'Zoe', 'Renée', 'Rene', 'Inés', 'Ines', 'Tomás', 'Tomas', 'Noël', 'Noel', 'María', 'Maria', 'André', 'Andre',
    'Chloé', 'Chloe', 'Josefina', 'Luis', 'James', 'Emily', 'Michael', 'Sarah', 'David', 'Jessica', 'Robert', 'Ashley', 'Daniel', 'Megan',
    'Kevin', 'Laura', 'Brian', 'Rachel', 'Anthony', 'Nicole', 'Mark', 'Olivia', 'Steven', 'Grace',
  ],
  lastNames: [
    'García', 'Garcia', 'Martínez', 'Martinez', 'López', 'Lopez', 'Hernández', 'Hernandez', 'Peña', 'Pena', 'Núñez', 'Nunez', 'Müller', 'Muller',
    'Bergström', 'Bergstrom', "O'Neil", 'Smith', 'Johnson', 'Lee', 'Nguyen', 'Brown', 'Davis', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore',
    'Jackson', 'Martin', 'Kowalski', 'Okafor', 'Rossi', 'Silva', 'Cohen', 'Kim', 'Patel', 'Shah', 'Novak', 'Dubois',
  ],

  /** The catalog: each item in every product line, around its list price. */
  products: [
    { name: 'Copy paper, 10 reams', priceCents: 5499 },
    { name: 'Ballpoint pens, box of 12', priceCents: 899 },
    { name: 'Sticky notes, 12 pads', priceCents: 1299 },
    { name: 'Stapler', priceCents: 1849 },
    { name: 'Staples, 5,000', priceCents: 449 },
    { name: 'File folders, 100', priceCents: 1999 },
    { name: 'Binder clips, 48', priceCents: 699 },
    { name: 'Highlighters, 6', priceCents: 749 },
    { name: 'Whiteboard markers, 8', priceCents: 1199 },
    { name: 'Notebooks, 5 pack', priceCents: 1499 },
    { name: 'Envelopes, 500', priceCents: 2899 },
    { name: 'Packing tape, 6 rolls', priceCents: 1899 },
    { name: 'Shipping boxes, 25', priceCents: 3499 },
    { name: 'Printer toner', priceCents: 7999 },
    { name: 'Ink cartridge', priceCents: 3299 },
    { name: 'Desk organizer', priceCents: 2499 },
    { name: 'Paper towels, 12 rolls', priceCents: 2799 },
    { name: 'Coffee, 2 lb bag', priceCents: 2199 },
    { name: 'Coffee filters, 500', priceCents: 899 },
    { name: 'Paper cups, 300', priceCents: 2399 },
    { name: 'Hand soap, 4 pack', priceCents: 1599 },
    { name: 'Disinfecting wipes, 3 pack', priceCents: 1299 },
    { name: 'Trash bags, 100', priceCents: 2199 },
    { name: 'Bottled water, 24', priceCents: 699 },
    { name: 'Snack mix, 30 packs', priceCents: 2499 },
    { name: 'Tea assortment, 100', priceCents: 1899 },
    { name: 'Sugar packets, 1,000', priceCents: 1599 },
    { name: 'Creamer, 200 cups', priceCents: 1399 },
    { name: 'AA batteries, 24', priceCents: 1999 },
    { name: 'Label maker tape', priceCents: 1299 },
  ],
  productLines: ['Harbor', 'Pine', 'Everyday', 'ProLine', 'EcoChoice', 'Summit', 'Basics', 'Crestwood', 'Northstar', 'Lakeside'],
};
