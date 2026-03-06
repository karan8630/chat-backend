const User = require("../models/User")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")

exports.signup = async (req, res) => {

    try {

        const { username, email, password } = req.body
        console.log("Signup request received with data:", { username, email })
        const hashedPassword = await bcrypt.hash(password, 10)

        const user = await User.create({
            username,
            email,
            password: hashedPassword
        })

        res.json(user)

    } catch (error) {
        res.status(500).json({ message: "Error creating user", error: error.message })
    }

}


exports.login = async (req, res) => {

    try {
        const { email, password } = req.body

        // find user
        const user = await User.findOne({ email })

        if (!user) {
            return res.status(400).json({ message: "User not found" })
        }

        // compare password
        const isMatch = await bcrypt.compare(password, user.password)

        if (!isMatch) {
            return res.status(400).json({ message: "Invalid password" })
        }

        // generate token
        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        )

        res.json({
            message: "Login successful",
            token,
            user
        })

    } catch (error) {
        console.error("Login error:", error)
        return res.status(500).json({ message: "Login error", error: error.message })
    }

}