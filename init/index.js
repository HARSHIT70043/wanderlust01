const mongoose=require("mongoose");
const initdata= require("./data.js");
const listing=require("../model/listing.js");
const { insertMany } = require("../model/user.js");

const MONGO_URL = process.env.ATLASDB_URL;

main().then(()=>{
    console.log("connected to DB");
}).catch((err)=>{
    console.log(err);
});


async function main(){
    if (!MONGO_URL) {
        throw new Error("ATLASDB_URL is required in environment variables.");
    }
    await mongoose.connect(MONGO_URL);
}

const initDB =async ()=>{
    await listing.deleteMany({});
    initdata.data=initdata.data.map((obj)=>({...obj,owner :"69ebb371c887ed2aaee5c6af"}))
    await listing.insertMany(initdata.data);

    console.log("Data was Initialized");
};

initDB();