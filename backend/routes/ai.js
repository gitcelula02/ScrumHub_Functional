const express = require('express');
const router = express.Router();
const AIController = require('../controllers/aiController');

router.post('/chat', AIController.chat);
router.get('/history', AIController.getHistory);
router.post('/check-alerts', AIController.checkAlerts);
router.post('/suggest-tasks', AIController.suggestTasks);
router.post('/suggest-epics', AIController.suggestEpics);

module.exports = router;
