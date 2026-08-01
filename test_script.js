const http = require('http');

const options = {
  hostname: 'localhost',
  port: 8081,
  path: '/api/auth/login',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  }
};

const req = http.request(options, (res) => {
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  res.on('end', () => {
    const token = JSON.parse(data).token;
    console.log('Token received');
    
    const options2 = {
      hostname: 'localhost',
      port: 8081,
      path: '/api/reviews',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + token
      }
    };
    
    const req2 = http.request(options2, (res2) => {
      let data2 = '';
      res2.on('data', (chunk) => {
        data2 += chunk;
      });
      res2.on('end', () => {
        console.log('Response Status:', res2.statusCode);
        console.log('Response Body:', data2);
      });
    });
    
    req2.write(JSON.stringify({title: 'Test', language: 'Java', source_code: 'class Test {}'}));
    req2.end();
  });
});

req.write(JSON.stringify({email: 'test1@coderev.ai', password: 'password123'}));
req.end();
