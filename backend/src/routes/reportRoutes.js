const express = require('express');
const { getDashboardSummary, getCategoryBreakdown, exportReportExcel, exportReportPdf } = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.get('/summary', getDashboardSummary);
router.get('/category-breakdown', getCategoryBreakdown);
router.get('/export/excel', exportReportExcel);
router.get('/export/pdf', exportReportPdf);

module.exports = router;
