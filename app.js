require('dotenv').config();
const atlasDbUrl = process.env.ATLASDB_URL;



const express= require("express");
const app= express();
const mongoose = require("mongoose");
const dns = require("dns");
const Listing = require("./model/listing");
const path=require("path");
app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.urlencoded({extended :true}));
const methodOverride=require("method-override");
app.use(methodOverride("_method"));
const ejsMate= require("ejs-mate");

if (!atlasDbUrl) {
    throw new Error("ATLASDB_URL is required. Set it in .env or environment variables.");
}
const atlasClusterHost = atlasDbUrl.match(/@([^/]+)\//)?.[1];
console.log(`Using Atlas host: ${atlasClusterHost || 'unknown'}`);
// Prefer a direct connection string that avoids SRV resolution issues in this environment.
const atlasConnectionOptions = {
    serverSelectionTimeoutMS: 10000,
    connectTimeoutMS: 10000,
    socketTimeoutMS: 20000,
    family: 4,
    tls: true,
    retryWrites: false,
    tlsAllowInvalidCertificates: true,
};

try {
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
    console.log("Using DNS servers:", dns.getServers());
} catch (err) {
    console.warn("Could not configure DNS servers:", err);
}
app.engine('ejs',ejsMate);
app.use(express.static(path.join(__dirname,"/public")));
app.locals.currUser = null;
app.locals.success = [];
app.locals.error = [];
const wrapAsync= require("./utils/wrapAsync");
const ExpressError=require("./utils/ExpressError");
const {listingSchema, reviewSchema}=require("./schema.js");
const Review = require("./model/review.js");
const listingsRouter= require("./routes/listing.js");
const reviewRouter=require("./routes/review.js");


const session=require("express-session");
const flash =require("connect-flash");
const { fork } = require("cluster");
const passport=require("passport");
const LocalStrategy=require("passport-local");
const User= require("./model/user.js");
const userRouter= require("./routes/user.js");



// Line ~60 - fix the import
// const session = require("express-session");

// Replace the entire MongoStore section with this:
const store = new session.MemoryStore();

store.on("error", (err) => {
    console.error("Session store error:", err);
});


const sessionOptions={
    store,
    secret :process.env.SECRET,
    resave:false,
    saveUninitialized:true,
    cookie:{
        expires: Date.now() + 7*24*60*60*1000,
        maxAge:7*24*60*60*1000,
        httpOnly:true,
    },
}




app.use(session(sessionOptions));
app.use(flash());


app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req,res,next)=>{
    const successMessages = req.flash("success") || [];
    const errorMessages = req.flash("error") || [];

    res.locals.success = successMessages;
    res.locals.error = errorMessages;
    res.locals.currUser = req.user || null;
    app.locals.currUser = req.user || null;
    app.locals.success = successMessages;
    app.locals.error = errorMessages;
    next();
});




async function main(){
    try {
        await mongoose.connect(atlasDbUrl, {
            tls: true,
            tlsAllowInvalidCertificates: true,
            serverSelectionTimeoutMS: 10000,
            connectTimeoutMS: 10000,
            socketTimeoutMS: 20000,
            family: 4,
        });
        console.log("MongoDB connected to Atlas");
    } catch (err) {
        console.error("MongoDB connection failed:", err);
        process.exit(1);
    }

    app.listen(8080, () => {
        console.log("Server is listening on port 8080");
    });
}

main();



app.get("/",(req,res)=>{
res.redirect("/listings");
});

// app.get("/testlisting", async (req,res)=>{
//     let samplelisting= new listing({
//         title:"my new Villa",
//         descripition:"By the beach",
//         image:"String",
//         price:1200,
//         location:"Calangute, Goa",
//         countary:"india",
//     });

//    await samplelisting.save();
//    console.log("Sample was saved");
//    res.send("Successful testing");
// });


// const validateListing=(req,res,next)=>{
//      let {error}=listingSchema.validate(req.body);
//      if(error){
//         throw new ExpressError(400,error);
//      }else{
//         next();
//      }
// }

// const validateReview=(req,res,next)=>{
//      let {error}=reviewSchema.validate(req.body);
//      if(error){
//         throw new ExpressError(400,error);
//      }else{
//         next();
//      }
// }


// app.get("/listings", async(req,res)=>{
//  const alllisting=await Listing.find({});
//  res.render("listing/index",{alllisting});
// });


// //new Route
// app.get("/listings/new", (req ,res)=>{
//     res.render("listing/new.ejs");
// });


// //show route
// app.get("/listings/:id", wrapAsync(async(req,res)=>{
//     let {id}=req.params;
//     const listingData = await Listing.findById(id).populate("review");
   
//     res.render("listing/show",{listing: listingData});
// }));

// //create Route error Handlieng wusing try and catch block
// // app.post("/listings" ,async(req,res)=>{
// //     try{ let listing = req.body.listing;
// //     if (!listing) {
// //         return res.status(400).send("Missing listing payload");
// //     }
// //     const newListing = new Listing(listing);
// //     await newListing.save();
// //     res.redirect("/listings");
// //     }catch(err){
// //         next(err);
// //     }
   
// // });

// // Error Handling in the WrapAsync Function
// //creating a Route in the computer ;

// app.post("/listings" ,validateListing, wrapAsync(async(req,res)=>{

   

//     let listing = req.body.listing;

//     if(!req.body.listing){
//         throw new ExpressError(404,"SEnding  invalid data for listings ");
//     }
//     const newListing = new Listing(listing);
//     // if (!newListing.description){
//     //     throw new ExpressError(404,"Description is missing");
//     // }

//     // if (!newListing.title){
//     //     throw new ExpressError(404,"title  is missing");
//     // }

//     // if (!newListing.location){
//     //     throw new ExpressError(404,"location is missing");
//     // }


//     await newListing.save();
//     res.redirect("/listings");
    
// }));

// //edit route
// app.get("/listings/:id/edit",wrapAsync(async(req,res)=>{
// let {id}=req.params;
// const listing=await Listing.findById(id);
// if (!listing) {
//     return res.status(404).send("Listing not found");
// }
// res.render("listing/edit.ejs",{listing});
// }));

// //update route
// app.put("/listings/:id" , validateListing,wrapAsync( async(req,res)=>{
//     let {id}=req.params;
//     if(!req.body.listing){
//         throw new ExpressError(404,"SEnding  invalid data for listings ");
//     }
//     const updatedData = req.body.listing;
//     await Listing.findByIdAndUpdate(id, updatedData, { runValidators: true, new: true });
//     res.redirect("/listings");
// }));

// //Delete Route
// app.delete("/listings/:id", wrapAsync( async(req,res)=>{
//     let {id}=req.params;
//     const deletedListing = await Listing.findByIdAndDelete(id);
//     if (!deletedListing) {
//         return res.status(404).send("Listing not found");
//     }
//     res.redirect("/listings");
// }));

app.get("/demouser",async(req,res)=>{
    let fakeUser=new User({
        email:"student@gmail.com",
        username:"delta-student"
    });

    let registerdUser= await User.register(fakeUser,"helloworld");
    res.send(registerdUser);
})


app.use("/listings",listingsRouter);
app.use("/listings/:id",reviewRouter);
app.use("/",userRouter);

//Reviews
//POST route
// app.post("/listings/:id/reviews",validateReview, wrapAsync(async(req,res)=>{
//     let listing =await Listing.findById(req.params.id);
//     let newReview =new Review(req.body.review);

//     listing.review.push(newReview);

//     await newReview.save();
//     await listing.save();

//     console.log("New review saved");
//     res.redirect(`/listings/${listing._id}`);
// }));


// //Delte Route
// app.delete("/listings/:id/review/:reviewId",wrapAsync(async(req,res)=>{
// let {id,reviewId}=req.params;
// await Listing.findByIdAndUpdate(id,{$pull:{review:reviewId}});

// await Review.findByIdAndDelete(reviewId);
// res.redirect(`/listings/${id}`);
// }));

// Catch-all for unmatched routes (avoid path-to-regexp '*' issue)
app.use((req,res,next)=>{
    next(new ExpressError(404,"page not found"));
});
// makeing a Error Handling using express
app.use((err,req,res,next)=>{
    const { statusCode = 500, message = "Something went wrong" } = err;
    // res.status(statusCode).send(message);
    res.status(statusCode).render("error.ejs",{err});
});