const mongoose= require("mongoose");
const review = require("./review");
const { ref } = require("joi");
const Schema= mongoose.Schema;

const listingSchema= new Schema({
title : {
    type:String,
    required: true,
},
description :{ 
    type: String,
},
image:{
    
    filename:{
        type:String,
        default:"listingimage"
    },
    url:{
        type:String,
        default:"https://unsplash.com/photos/coconut-tree-near-sea-during-sunset-ijxZ8fdvkPk",
        set:(v)=>v==="" 
            ? "https://unsplash.com/photos/coconut-tree-near-sea-during-sunset-ijxZ8fdvkPk"
            : v,
    }
},
price:Number,
location:String,
country: {
    type: String,
},

review:[{
    type: Schema.Types.ObjectId,
    ref:"Review",
},
],
owner :{
    type :Schema.Types.ObjectId,
    ref:"User",
},

geometry: {
    type: {
      type: String, // Don't do `{ location: { type: String } }`
      enum: ['Point'], // 'location.type' must be 'Point'
      required: false
    },
    coordinates: {
      type: [Number],
      required: false
    }
  }
}); 

listingSchema.post("findOneAndDelete",async(listing)=>{  //for the purposre of deletion of many from the data base as well as form the listings we have to deal with that
if(listing){
    await review.deleteMany({_id:{$in:listing.review}});
}
});

const listing=  mongoose.model("listing",listingSchema);
module.exports=listing;