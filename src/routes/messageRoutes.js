const express = require("express")
const router = express.Router()

const { getMessages } = require("../controllers/messageController")

router.get("/:user1/:user2", getMessages)

module.exports = router