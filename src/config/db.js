const mongoose = require("mongoose")
//connects the mongodb database to the server
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI)
        console.log("MongoDB connected")
    } catch (error) {
        console.error("MongoDB connection failed:", error)
        process.exit(1)
        // console.log(error)
    }
}

module.exports = connectDB