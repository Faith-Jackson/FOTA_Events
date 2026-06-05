import http from 'http';

const data = JSON.stringify({
    title: "CASTRATED GENERATION",
    description: "Foundation Truth Assembly & ManCave present Castrated Generation. Powered by KingsMen (FOTA Men's Fellowship). Main Speaker: Rev. Yomi Kasali.",
    date: "2026-06-20",
    time: "10:00",
    endDate: "2026-06-21",
    location: "40/42 Imam Dauda Str., Off Eric Moore Road, Surulere, Lagos.",
    imageUrl: "https://drive.google.com/uc?export=view&id=1t_7XnrHVJeh0RDiU2yLdroAeTHK7Mprt",
    galleryImages: [
      "https://drive.google.com/uc?export=view&id=1ylQ-UI6-OufyNRBrjP5Ac_RsjwEFMWNA"
    ],
    tags: ["Conference", "Men", "Fellowship"]
});

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/events',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(data),
    'Authorization': 'Bearer pastorfota123'
  }
};

const req = http.request(options, res => {
  let responseData = '';
  res.on('data', chunk => responseData += chunk);
  res.on('end', () => console.log('Response:', responseData));
});

req.on('error', e => console.error('Error:', e.message));
req.write(data);
req.end();
