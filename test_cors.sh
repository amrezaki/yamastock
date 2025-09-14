#!/bin/bash

echo "=== Test CORS pour l'ajout de produits ==="
echo

echo "1. Test OPTIONS (preflight request):"
curl -X OPTIONS https://admin.yama-sn.com/api/public/products \
  -H 'Origin: https://admin.yama-sn.com' \
  -H 'Access-Control-Request-Method: POST' \
  -H 'Access-Control-Request-Headers: Content-Type' \
  -v 2>&1 | grep -E "(HTTP|Access-Control|Origin)"

echo
echo "2. Test POST (ajout de produit):"
curl -X POST https://admin.yama-sn.com/api/public/products \
  -H 'Content-Type: application/json' \
  -H 'Origin: https://admin.yama-sn.com' \
  -d '{"name":"Test CORS Fix","description":"Test","price":100,"stockQuantity":1,"minQuantity":1,"category":"Test","active":true}' \
  -v 2>&1 | grep -E "(HTTP|Access-Control|Origin|Invalid CORS)"

echo
echo "3. Test avec curl simple:"
curl -X POST https://admin.yama-sn.com/api/public/products \
  -H 'Content-Type: application/json' \
  -d '{"name":"Test Simple","description":"Test","price":100,"stockQuantity":1,"minQuantity":1,"category":"Test","active":true}'
