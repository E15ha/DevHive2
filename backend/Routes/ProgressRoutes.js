const express = require("express");
const { startLearning } = require("../Controllers/ProgressController");
const router = express.Router();

router.post("/start-learning", startLearning);

module.exports = router;
