const express=require("express");
const router=express.Router({mergeParams:true});
const wrapAsync= require("../utils/wrapAsync");
const ExpressError=require("../utils/ExpressError");
const {listingSchema, reviewSchema}=require("../schema.js");
const Listing = require("../model/listing");
const {isLoggedIn,isowner}=require("../middleware.js")
const ListingController=require("../controllers/listings.js")


const multer  = require('multer')
const {storage}=require("../cloudconfig.js");
const upload = multer({ storage });

const validateListing=(req,res,next)=>{
     let {error}=listingSchema.validate(req.body);
     if(error){
        throw new ExpressError(400,error);
     }else{
        next();
     }
};





//index Router

router.get("/", isLoggedIn, wrapAsync(ListingController.index)

);


//new Route
router.get("/new", isLoggedIn,ListingController.renderNewForm);


//show route
router.get("/:id", wrapAsync(ListingController.showListing));


//create routes
router.post("/", isLoggedIn, upload.single('image'), validateListing, wrapAsync(ListingController.createListing) ,(req,res)=>{
   res.send(req.file);
});



//edit route
router.get("/:id/edit",  isLoggedIn,isowner, wrapAsync());

//update 
router.put("/:id" ,  isLoggedIn,isowner, validateListing,wrapAsync(ListingController.updateListing)
);
//Delete Route
router.delete("/:id",isowner,isLoggedIn, wrapAsync(ListingController.destroyListing ));

module.exports=router;