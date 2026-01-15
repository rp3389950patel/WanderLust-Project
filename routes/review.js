const express = require("express");
const router = express.Router({ mergeParams: true });
const wrapAsync = require("../utils/wrapAsync.js");
const Review = require("../models/review.js");
const Listing = require("../models/listing.js");
const { validateReview, isLoggedIn, isreviewAuthor } = require("../middelware.js")
const reviewController = require("../controllers/reviews.js")
const review = require("../models/review.js")
// post review route

router.post("/", isLoggedIn, validateReview, wrapAsync(reviewController.createReview)
);
//delete review route
router.delete("/:reviewId", isLoggedIn, isreviewAuthor, wrapAsync(reviewController.destroyReview)
);

module.exports = router;