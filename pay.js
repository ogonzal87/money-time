// Yearly pay for each job: the 25th percentile, the median and the 75th percentile, in dollars.
// Source: U.S. Bureau of Labor Statistics, Occupational Employment and Wage Statistics, May 2025. Retrieved December 30, 2026.
// They come once a year, so they are saved here and the page never has to ask for them. To update them, send the series below to
// https://api.bls.gov/publicAPI/v1/timeseries/data/ (free, no key, 25 series a request). A series is OEU + area + 000000 + job + 12, 13 or 14.
export const SOURCE = { period: 'May 2025', retrieved: 'December 30, 2026' };

// How well paid someone is, in the order of the three numbers below. The survey has no Senior or Staff.
export const levels = ['low', 'medium', 'high'], USUAL = 1;

// `official`: what BLS calls the job, where that is not the same. `short`: what fits on them. `ink`: its color.
export const jobs = {
  151255: { name: 'Designer', short: 'Designer', official: 'Web and digital interface designers', ink: '#ff3d9e' },
  151252: { name: 'Engineer', short: 'Engineer', official: 'Software developers', ink: '#9b4dff' },
  131082: { name: 'Project manager', short: 'PM', official: 'Project management specialists', ink: '#ffcf0a' },
  113021: { name: 'Engineering manager', short: 'EM', official: 'Computer and information systems managers', ink: '#ff6a14' },
  112021: { name: 'Marketing manager', short: 'Marketing', official: 'Marketing managers', ink: '#14d169' },
  152051: { name: 'Data scientist', short: 'Data', official: 'Data scientists', ink: '#12bdff' },
  131161: { name: 'Market researcher', short: 'Research', official: 'Market research analysts and marketing specialists', ink: '#cf70ff' },
  111021: { name: 'Operations manager', short: 'Ops', official: 'General and operations managers', ink: '#ff3d4a' },
  231011: { name: 'Lawyer', short: 'Lawyer', official: 'Lawyers', ink: '#0cc4b0' },
  111011: { name: 'Chief executive', short: 'CEO', official: 'Chief executives', ink: '#4a70ff' },
};

export const places = {
  M0041860: { name: 'San Francisco', pay: { 111011: [172900, 288690, 425680], 111021: [98890, 149990, 220200], 112021: [174750, 220480, 309110], 113021: [203840, 232890, 313220], 131082: [102510, 135040, 167410], 131161: [82510, 123250, 170560], 151252: [163500, 186640, 219670], 151255: [110100, 163810, 211120], 152051: [130430, 170110, 212970], 231011: [137380, 212500, 320510] } },
  M0035620: { name: 'New York', pay: { 111011: [208320, 301440, 462490], 111021: [100040, 157000, 226350], 112021: [156020, 192840, 246000], 113021: [171950, 215300, 285570], 131082: [96370, 126660, 164800], 131161: [76510, 100520, 130700], 151252: [130650, 166830, 205970], 151255: [96100, 119190, 167660], 152051: [101320, 135980, 173160], 231011: [131240, 208880, 324310] } },      // the whole metro area, with Newark and Jersey City
  M0041940: { name: 'San Jose', pay: { 111021: [102330, 163860, 245630], 112021: [184390, 231370, 318910], 113021: [219860, 291660, 319540], 131082: [102160, 135120, 172820], 131161: [97510, 141960, 212330], 151252: [173650, 213110, 226080], 151255: [161970, 201260, 218450], 152051: [149570, 185080, 219460], 231011: [176840, 301320, 375400] } },      // BLS did not release chief executives here
};

// The order they stand in line. (Numbers as keys would be sorted.)
export const line = [151255, 151252, 131082, 113021, 152051, 112021, 131161, 111021, 231011, 111011];
