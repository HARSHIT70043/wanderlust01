const { response } = require("express");
const Listing=require("../model/listing")
const ExpressError=require("../utils/ExpressError")
const mbxGeocoding= require('@mapbox/mapbox-sdk/services/geocoding');
const maptoken=process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: maptoken });




module.exports.index=async(req,res)=>{
 const alllisting=await Listing.find({});
 res.render("listing/index",{alllisting});
};
module.exports.renderNewForm=(req ,res)=>{
    console.log(req.user);
    res.render("listing/new.ejs");
}

module.exports.showListing = async (req, res) => {
    const { id } = req.params;
    const listingData = await Listing.findById(id).populate("review").populate("owner");
    if (!listingData) {
        req.flash("error", "Listing you requested for does not exist");
        return res.redirect("/listings");
    }
    res.render("listing/show", { listing: listingData, maptoken: process.env.MAP_TOKEN || '' });
};

module.exports.createListing=async(req,res)=>{
    let listing = req.body.listing;

    if (!listing) {
        throw new ExpressError(400, "Sending invalid data for listings");
    }

    let response;
    // Geocode the provided location (if any) and attach geometry to listing
    if (listing.location) {
        response = await geocodingClient.forwardGeocode({
            query: listing.location,
            limit: 1,
        }).send();
    }

    if (req.file) {
        listing.image = {
            url: req.file.path,
            filename: req.file.filename,
        };
    }

    const newListing = new Listing(listing);
    newListing.owner = req.user && req.user._id;
    
    // Attach geometry if geocoding succeeded
    if (response && response.body && response.body.features && response.body.features.length) {
        newListing.geometry = response.body.features[0].geometry;
    }

    const saveListings = await newListing.save();
    console.log(saveListings);
    req.flash("success", "New Listings Created");
    res.redirect("/listings");
}

module.exports.renderEditForm=  (async(req,res)=>{
let {id}=req.params;
const listing=await Listing.findById(id);
if(!listing){
    req.flash("error","Listings you requested for does not exits");
    res.redirect("/listings");
}
if (!listing) {
    return res.status(404).send("Listing not found");
}
res.render("listing/edit.ejs",{listing});
});

//update route
 module.exports.updateListing=async(req,res)=>{
    let {id}=req.params;
    if(!req.body.listing){
        throw new ExpressError(404,"SEnding  invalid data for listings ");
    }
    const updatedData = req.body.listing;
    await Listing.findByIdAndUpdate(id, updatedData, { runValidators: true, new: true });
     req.flash("success","Listings Updated !");
    res.redirect("/listings");
}

module.exports.destroyListing=async(req,res)=>{
    let {id}=req.params;
    const deletedListing = await Listing.findByIdAndDelete(id);
    if (!deletedListing) {
        return res.status(404).send("Listing not found");
    }
     req.flash("success"," Listings Deleted");
    res.redirect("/listings");
};