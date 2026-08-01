const http = require('https');
const apiKey = 'YOUR_API_KEY_HERE';
const options = {
  hostname: 'generativelanguage.googleapis.com',
  path: '/v1beta/models?key=' + apiKey,
  method: 'GET'
};

const req = http.request(options, (res) => {
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  res.on('end', () => {
    const models = JSON.parse(data).models;
    if (models) {
        console.log(models.map(m => m.name));
    } else {
        console.log(data);
    }
  });
});
req.end();
