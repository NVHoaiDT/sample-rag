const express = require('express');
const router = express.Router();

const ChatController = require('../controllers/chat.controller');

router.route('/getChat').get(ChatController.getChat);

module.exports = router;
