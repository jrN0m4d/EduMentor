const express = require('express');
const router = express.Router();
const { getCarreras } = require('../controllers/carrerasController');

router.get('/', getCarreras);

module.exports = router;