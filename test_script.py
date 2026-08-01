import urllib.request
import json

try:
    req = urllib.request.Request('http://localhost:8081/api/auth/login', data=b'{"email":"test1@coderev.ai","password":"password123"}', headers={'Content-Type': 'application/json'})
    token = json.loads(urllib.request.urlopen(req).read())['token']
    
    req2 = urllib.request.Request('http://localhost:8081/api/reviews', data=b'{"title":"Test","language":"Java","source_code":"class Test {}"}', headers={'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token})
    urllib.request.urlopen(req2)
except urllib.error.HTTPError as e:
    print('HTTP', e.code, e.read().decode())
