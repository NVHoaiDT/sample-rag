const express = require('express');
const router = express.Router();

router.route('/chat').get(ChatController.getChat);

module.exports = router;
