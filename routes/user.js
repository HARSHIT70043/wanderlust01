const express= require("express");
const router=express.Router({mergeParams :true});
const User=require("../model/user");
const passport = require("passport");
const{saveRedirectUrl}=require("../middleware");
router.get("/signup",(req,res)=>{
res.render("users/signup.ejs");
});

router.post("/signup", async(req,res,next)=>{
    try {
        let{username,email,password}=req.body;
        const newUser =new User({email,username});
         const registerdUser= await User.register(newUser,password);
         console.log(registerdUser);
         req.login(registerdUser, (err)=>{
            if(err) return next(err);
            req.flash("success","Welcome to Wander Lust !");
            res.redirect("/listings");
         });
    } catch(e) {
        req.flash("error", e.message);
        res.redirect("/signup");
    }
});
router.get("/login",(req,res)=>{
    res.render("users/login.ejs");
})
;

router.post("/login", passport.authenticate("local", { failureRedirect: "/login", failureFlash: true }), async (req, res) => {
    req.flash("success", "Welcome back to Wanderlust!");
    const redirectUrl = req.session.redirectUrl || "/listings";
    delete req.session.redirectUrl;
    res.redirect(redirectUrl);
});

router.get("/logout",(req,res,next)=>{
    req.logout((err)=>{
        if(err){
            return next(err);
        }
        req.flash("success","You are logged out!");
        res.redirect("/listings");
    });
});

module.exports=router;