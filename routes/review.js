const express=require("express");
const router=express.Router({mergeParams:true});
const wrapAsync= require("../utils/wrapAsync");
const ExpressError=require("../utils/ExpressError");
const {listingSchema, reviewSchema}=require("../schema.js");
const Listing = require("../model/listing");
const Review = require("../model/review.js");

// const router = express.Router({ mergeParams: true });

const reviewController=require("../controllers/reviews.js");
const validateReview=(req,res,next)=>{
     let {error}=reviewSchema.validate(req.body);
     if(error){
        throw new ExpressError(400,error);
     }else{
        next();
     }
}

// psot reveis Routes
router.post("/reviews",validateReview, wrapAsync(reviewController.createReview));


//Delte Route
router.delete("/review/:reviewId",wrapAsync(reviewController.destroyReview));

module.exports=router;